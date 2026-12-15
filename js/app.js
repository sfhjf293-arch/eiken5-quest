// えいけん5きゅう クエスト DX — メインゲームエンジン（RPGバトル・アクション・ガチャ・きせかえ・ワールドマップ）
(function () {
  const STORAGE_KEY = "eiken5_quest_save_v1";
  const VOCAB = window.EIKEN5_VOCAB || [];
  const GRAMMAR = window.EIKEN5_GRAMMAR || [];
  const REORDER = window.EIKEN5_REORDER || [];
  const LISTENING = window.EIKEN5_LISTENING || [];
  const META = window.EIKEN5_META;
  const SOUND = window.SoundEngine;
  const ASSETS = window.EIKEN5_ASSETS || {};
  const BUBBLE = window.BubbleActionGame;
  const CHAMELEON = window.ChameleonActionGame;

  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function defaultState() {
    return {
      xp: 0,
      coins: 150, // 初回・アプデ記念プレゼントでガチャやショップをすぐ体験できる！
      stars: 0,
      streakDays: 1,
      lastStudyDate: getTodayKey(),
      totalSolved: 0,
      totalCorrect: 0,
      bestCombo: 0,
      mockPassed: 0,
      grandMockPassed: 0,
      perfectClears: 0,
      gachaPulls: 0,
      highScores: { bubble: 0, speed: 0, chameleon: 0 },
      stageRecords: {},
      wrongIds: [],
      ownedShop: ["hat_none", "wp_none", "au_none"],
      equipped: { hat: "hat_none", weapon: "wp_none", aura: "au_none" },
      ownedCards: [],
      claimedAchievements: [],
      categoryStats: {
        vocab: { solved: 0, correct: 0 },
        grammar: { solved: 0, correct: 0 },
        reorder: { solved: 0, correct: 0 },
        listening: { solved: 0, correct: 0 }
      },
      daily: {
        date: getTodayKey(),
        solved: 0,
        bestCombo: 0,
        actionPlayed: 0,
        claimed: {}
      },
      settings: {
        sfx: true,
        tts: true,
        questionsPerRun: 6,
        bossDifficulty: "normal",
        coinMultiplier: 1
      }
    };
  }

  function loadSave() {
    const base = defaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      const merged = {
        ...base,
        ...parsed,
        coins: typeof parsed.coins === "number" ? parsed.coins : 150,
        highScores: { ...base.highScores, ...(parsed.highScores || {}) },
        equipped: { ...base.equipped, ...(parsed.equipped || {}) },
        ownedShop: Array.isArray(parsed.ownedShop) && parsed.ownedShop.length ? parsed.ownedShop : base.ownedShop,
        ownedCards: Array.isArray(parsed.ownedCards) ? parsed.ownedCards : [],
        claimedAchievements: Array.isArray(parsed.claimedAchievements) ? parsed.claimedAchievements : [],
        categoryStats: { ...base.categoryStats, ...(parsed.categoryStats || {}) },
        settings: { ...base.settings, ...(parsed.settings || {}) },
        daily: parsed.daily && parsed.daily.date === getTodayKey()
          ? { ...base.daily, ...parsed.daily }
          : base.daily
      };
      const today = getTodayKey();
      if (merged.lastStudyDate !== today) {
        const diff = Math.round((new Date(today + "T00:00:00") - new Date(merged.lastStudyDate + "T00:00:00")) / 86400000);
        merged.streakDays = diff === 1 ? (merged.streakDays || 1) + 1 : 1;
        merged.lastStudyDate = today;
      }
      return merged;
    } catch (e) {
      return base;
    }
  }

  function persistSave() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(save)); } catch (e) {}
  }

  let save = loadSave();
  SOUND.sfxEnabled = save.settings.sfx;
  SOUND.ttsEnabled = save.settings.tts;

  // 全ステージ統合インデックス
  const ALL_STAGES = [
    ...VOCAB.map((s) => ({ ...s, category: "vocab" })),
    ...GRAMMAR.map((s) => ({ ...s, category: "grammar" })),
    ...REORDER.map((s) => ({ ...s, category: "reorder" })),
    ...LISTENING.map((s) => ({ ...s, category: "listening" }))
  ];
  const ALL_VOCAB_WORDS = VOCAB.flatMap((s) => s.words.map((w) => ({ ...w, stageId: s.id })));

  // UI状態
  const ui = {
    tab: "adventure", // adventure | action | gacha | shop | settings
    selectedIsland: "forest",
    shopSubTab: "equip", // equip | achieve
    shopSlot: "hat", // hat | weapon | aura
    gachaSubTab: "pull", // pull | cards
    screen: "tabs", // tabs | game | bubble | chameleon | speed | result
    session: null,
    speedState: null,
    bubblePrompt: null,
    bubbleHud: { score: 0, coins: 0, combo: 0, lives: 3, timeLeft: 45, fever: false },
    lastResult: null,
    gachaResultCards: null,
    gachaSpinning: false,
    modalCard: null,
    balanceModal: false,
    confirmReset: false
  };

  let speedTimerId = null;

  function stopAllTimers() {
    if (speedTimerId) {
      clearInterval(speedTimerId);
      speedTimerId = null;
    }
    if (BUBBLE) BUBBLE.stop();
    if (CHAMELEON) CHAMELEON.stop();
    SOUND.stopSpeech();
  }

  function getBossDiff() {
    return (META.bossDifficulties || []).find((d) => d.id === save.settings.bossDifficulty)
      || META.bossDifficulties[1];
  }

  function getCoinMult() {
    return Number(save.settings.coinMultiplier) || 1;
  }

  // --- ユーティリティ ---
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getRankInfo(xp) {
    let cur = META.ranks[0];
    let next = META.ranks[1] || null;
    for (let i = 0; i < META.ranks.length; i++) {
      if (xp >= META.ranks[i].xp) {
        cur = META.ranks[i];
        next = META.ranks[i + 1] || null;
      }
    }
    const pct = next ? Math.min(100, Math.round(((xp - cur.xp) / (next.xp - cur.xp)) * 100)) : 100;
    return { cur, next, pct };
  }

  function getShopItem(id) {
    return META.shopItems.find((x) => x.id === id) || META.shopItems[0];
  }

  function getPlayerAtk() {
    const rank = getRankInfo(save.xp).cur;
    const hat = getShopItem(save.equipped.hat);
    const wp = getShopItem(save.equipped.weapon);
    const au = getShopItem(save.equipped.aura);
    return rank.atk + (hat?.atkBonus || 0) + (wp?.atkBonus || 0) + (au?.atkBonus || 0);
  }

  function getDailyMissions() {
    return [
      { id: "m_solve6", label: "きょう 6もん とこう", cur: save.daily.solved, goal: 6, rewardCoins: 40 },
      { id: "m_combo4", label: "4れんぞく せいかい しよう", cur: save.daily.bestCombo, goal: 4, rewardCoins: 50 },
      { id: "m_action1", label: "アクションゲームで あそぼう", cur: save.daily.actionPlayed || 0, goal: 1, rewardCoins: 60 }
    ];
  }

  function checkDailyMissions() {
    let bonusCoins = 0;
    const mult = getCoinMult();
    getDailyMissions().forEach((m) => {
      if (m.cur >= m.goal && !save.daily.claimed[m.id]) {
        save.daily.claimed[m.id] = true;
        const gain = Math.round(m.rewardCoins * mult);
        save.coins += gain;
        bonusCoins += gain;
      }
    });
    return bonusCoins;
  }

  function getClaimableAchievementCount() {
    return META.achievements.filter((a) => !save.claimedAchievements.includes(a.id) && a.check(save)).length;
  }

  function renderOwlAvatar(large = false) {
    const hat = getShopItem(save.equipped.hat);
    const wp = getShopItem(save.equipped.weapon);
    const auraId = save.equipped.aura || "au_none";
    return `
      <div class="owl-stage-avatar ${large ? "large" : ""}">
        ${auraId !== "au_none" ? `<div class="owl-aura-ring aura-${esc(auraId)}"></div>` : ""}
        <img class="owl-img" src="${ASSETS.mascotCheer}" alt="ホーくん" />
        ${hat && hat.id !== "hat_none" ? `<div class="owl-hat-badge">${hat.emoji}</div>` : ""}
        ${wp && wp.id !== "wp_none" ? `<div class="owl-weapon-badge">${wp.emoji}</div>` : ""}
      </div>
    `;
  }

  // --- 問題ビルダー（単語は3バリエーション！） ---
  function buildVocabQuestion(wordObj, stageId, variant = "auto") {
    const mode = variant === "auto"
      ? (Math.random() < 0.6 ? "en2ja" : Math.random() < 0.65 ? "ja2en" : "audio2ja")
      : variant;
    const pool = ALL_VOCAB_WORDS.filter((w) => w.id !== wordObj.id && w.ja !== wordObj.ja && w.en !== wordObj.en);
    const others = shuffle(pool).slice(0, 3);

    if (mode === "ja2en") {
      const choices = shuffle([wordObj.en, ...others.map((o) => o.en)]);
      return {
        key: `vocab:${stageId}:${wordObj.id}`,
        type: "vocab",
        subMode: "ja2en",
        stageId,
        emoji: wordObj.emoji,
        en: wordObj.en,
        kana: wordObj.kana,
        ja: wordObj.ja,
        exEn: wordObj.exEn,
        exJa: wordObj.exJa,
        choices,
        answer: choices.indexOf(wordObj.en),
        speakText: wordObj.en,
        explain: `「${wordObj.ja}」は えいごで ${wordObj.en}（${wordObj.kana}）だよ！`
      };
    }

    const choices = shuffle([wordObj.ja, ...others.map((o) => o.ja)]);
    return {
      key: `vocab:${stageId}:${wordObj.id}`,
      type: "vocab",
      subMode: mode, // en2ja or audio2ja
      stageId,
      emoji: wordObj.emoji,
      en: wordObj.en,
      kana: wordObj.kana,
      ja: wordObj.ja,
      exEn: wordObj.exEn,
      exJa: wordObj.exJa,
      choices,
      answer: choices.indexOf(wordObj.ja),
      speakText: wordObj.en,
      explain: `${wordObj.en}（${wordObj.kana}）は「${wordObj.ja}」だよ！`
    };
  }

  function buildGrammarQuestion(q, stageId) {
    return {
      key: `grammar:${stageId}:${q.id}`,
      type: "grammar",
      stageId,
      speakerA: q.speakerA || "",
      prompt: q.prompt,
      ja: q.ja,
      choices: q.choices,
      answer: q.answer,
      speakText: q.speakText,
      explain: q.explain
    };
  }

  function buildReorderQuestion(q, stageId) {
    let tiles = shuffle(q.words.map((w, idx) => ({ word: w, origIdx: idx })));
    if (tiles.map((t) => t.word).join(" ") === q.words.join(" ") && tiles.length > 1) tiles.reverse();
    return {
      key: `reorder:${stageId}:${q.id}`,
      type: "reorder",
      stageId,
      ja: q.ja,
      words: q.words,
      endMark: q.endMark,
      tiles,
      speakText: q.words.join(" ") + q.endMark,
      explain: q.explain
    };
  }

  function buildListeningQuestion(q, stageId) {
    return {
      key: `listening:${stageId}:${q.id}`,
      type: "listening",
      stageId,
      part: q.part,
      audioLines: q.audioLines,
      questionJa: q.questionJa,
      choices: q.choices,
      answer: q.answer,
      scriptJa: q.scriptJa,
      explain: q.explain
    };
  }

  function findQuestionByKey(key) {
    const [type, stageId, qid] = key.split(":");
    const st = ALL_STAGES.find((s) => s.id === stageId);
    if (!st) return null;
    if (type === "vocab") {
      const w = st.words.find((x) => x.id === qid);
      return w ? buildVocabQuestion(w, stageId, "en2ja") : null;
    }
    const q = st.questions?.find((x) => x.id === qid);
    if (!q) return null;
    if (type === "grammar") return buildGrammarQuestion(q, stageId);
    if (type === "reorder") return buildReorderQuestion(q, stageId);
    if (type === "listening") return buildListeningQuestion(q, stageId);
    return null;
  }

  // --- RPG バトルセッション開始 ---
  function startStage(stageId) {
    stopAllTimers();
    SOUND.unlock();
    SOUND.pop();
    const st = ALL_STAGES.find((s) => s.id === stageId);
    if (!st) return;
    const count = save.settings.questionsPerRun || 6;
    let questions = [];

    if (st.category === "vocab") {
      questions = shuffle(st.words).slice(0, count).map((w, i) => buildVocabQuestion(w, stageId, i === 0 ? "en2ja" : "auto"));
    } else if (st.category === "grammar") {
      questions = shuffle(st.questions).slice(0, count).map((q) => buildGrammarQuestion(q, stageId));
    } else if (st.category === "reorder") {
      questions = shuffle(st.questions).slice(0, count).map((q) => buildReorderQuestion(q, stageId));
    } else if (st.category === "listening") {
      questions = shuffle(st.questions).slice(0, count).map((q) => buildListeningQuestion(q, stageId));
    }

    const diff = getBossDiff();
    const bossInfo = st.boss || { name: "えいごスライム", hp: 120, img: "bossSlime", quote: "しょうぶだ！" };
    const baseHp = Math.max(bossInfo.hp, Math.round(getPlayerAtk() * count * 0.85));
    const scaledHp = Math.round(baseHp * diff.hpMult);

    launchRpgSession({
      mode: st.category,
      stageId,
      title: st.title,
      questions,
      boss: { ...bossInfo, maxHp: scaledHp, hp: scaledHp },
      diff,
      isMock: false,
      isGrandMock: false,
      isReview: false
    });
  }

  function startMockExam(isGrand = false) {
    stopAllTimers();
    SOUND.unlock();
    SOUND.pop();
    const vN = isGrand ? 6 : 3;
    const gN = isGrand ? 6 : 3;
    const rN = isGrand ? 4 : 2;
    const lN = isGrand ? 4 : 2;

    const vPick = shuffle(ALL_VOCAB_WORDS).slice(0, vN).map((w) => buildVocabQuestion(w, w.stageId, "en2ja"));
    const gPick = shuffle(GRAMMAR.flatMap((s) => s.questions.map((q) => ({ q, sid: s.id })))).slice(0, gN).map((x) => buildGrammarQuestion(x.q, x.sid));
    const rPick = shuffle(REORDER.flatMap((s) => s.questions.map((q) => ({ q, sid: s.id })))).slice(0, rN).map((x) => buildReorderQuestion(x.q, x.sid));
    const lPick = shuffle(LISTENING.flatMap((s) => s.questions.map((q) => ({ q, sid: s.id })))).slice(0, lN).map((x) => buildListeningQuestion(x.q, x.sid));

    const diff = getBossDiff();
    const total = vN + gN + rN + lN;
    const hp = Math.round(getPlayerAtk() * total * 0.72 * diff.hpMult);
    launchRpgSession({
      mode: "mock",
      stageId: isGrand ? "grand_mock" : "mini_mock",
      title: isGrand ? "👑 グランドもし (20もん)" : "🎓 ほんばんミニもし (10もん)",
      questions: [...vPick, ...gPick, ...rPick, ...lPick],
      boss: {
        name: isGrand ? "でんせつの えいけん王" : "しけんかん ドラゴン",
        img: isGrand ? "bossPhoenix" : "bossDragon",
        maxHp: hp,
        hp,
        quote: isGrand ? "えいけん5きゅう ごうかくの ちからを みせろ！" : "60%いじょうで ごうかくだ！"
      },
      diff,
      isMock: true,
      isGrandMock: isGrand,
      isReview: false
    });
  }

  function startReviewMode() {
    stopAllTimers();
    SOUND.unlock();
    SOUND.pop();
    const qs = shuffle(save.wrongIds).slice(0, 10).map(findQuestionByKey).filter(Boolean);
    if (!qs.length) return;
    const diff = getBossDiff();
    const hp = Math.round(getPlayerAtk() * qs.length * 0.8 * diff.hpMult);
    launchRpgSession({
      mode: "review",
      stageId: "review_mode",
      title: "🔥 にがて リベンジ道場",
      questions: qs,
      boss: { name: "にがて ゴースト", img: "bossGolem", maxHp: hp, hp, quote: "にがてを ぜんぶ やっつけろ！" },
      diff,
      isMock: false,
      isGrandMock: false,
      isReview: true
    });
  }

  function launchRpgSession(config) {
    ui.session = {
      ...config,
      idx: 0,
      correctCount: 0,
      combo: 0,
      maxCombo: 0,
      playerHp: 100,
      playerMaxHp: 100,
      skillCharge: 0, // 0..100
      skillActive: false,
      eliminatedChoices: [],
      lastDmg: null,
      lastCrit: false,
      arenaShake: false,
      monsterHit: false,
      answered: false,
      isCorrect: false,
      selectedChoice: null,
      reorderSelected: [],
      showScriptHint: false,
      isSpeaking: false,
      earnedXp: 0,
      earnedCoins: 0,
      graduatedCount: 0
    };
    ui.screen = "game";
    render();
    autoSpeakCurrent();
  }

  function autoSpeakCurrent() {
    const s = ui.session;
    if (!s || ui.screen !== "game") return;
    const q = s.questions[s.idx];
    if (!q) return;
    if (q.type === "vocab" && (q.subMode === "audio2ja" || (q.subMode === "en2ja" && save.settings.tts))) {
      setTimeout(() => SOUND.speak(q.en, { rate: 0.92, force: q.subMode === "audio2ja" }), 180);
    } else if (q.type === "listening") {
      setTimeout(() => playListeningAudio(0.9), 220);
    }
  }

  function playListeningAudio(rate = 0.9) {
    const s = ui.session;
    if (!s) return;
    const q = s.questions[s.idx];
    if (!q || q.type !== "listening") return;
    s.isSpeaking = true;
    render();
    SOUND.speakDialogue(q.audioLines, {
      rate,
      onEnd: () => {
        if (ui.session === s) {
          s.isSpeaking = false;
          render();
        }
      }
    });
  }

  // 必殺スキル「スターバースト」発動！
  function activateStarSkill() {
    const s = ui.session;
    if (!s || s.answered || s.skillCharge < 100 || s.skillActive) return;
    SOUND.unlock();
    SOUND.skill();
    s.skillCharge = 0;
    s.skillActive = true;
    const q = s.questions[s.idx];

    if (q.choices && q.choices.length === 4) {
      const wrongIndices = [0, 1, 2, 3].filter((i) => i !== q.answer);
      s.eliminatedChoices = shuffle(wrongIndices).slice(0, 2);
    } else if (q.type === "reorder") {
      // 最初の1語を自動でセット！
      const firstIdx = q.tiles.findIndex((t) => t.word === q.words[0]);
      if (firstIdx >= 0) {
        s.reorderSelected = [firstIdx];
      }
    }
    render();
  }

  function recordRpgAnswer(q, isCorrect) {
    const s = ui.session;
    const diff = s.diff || getBossDiff();
    const coinMult = getCoinMult();
    s.answered = true;
    s.isCorrect = isCorrect;

    save.totalSolved += 1;
    save.daily.solved += 1;
    if (save.categoryStats[q.type]) save.categoryStats[q.type].solved += 1;

    if (isCorrect) {
      s.correctCount += 1;
      s.combo += 1;
      if (s.combo > s.maxCombo) s.maxCombo = s.combo;
      if (s.combo > save.bestCombo) save.bestCombo = s.combo;
      if (s.combo > save.daily.bestCombo) save.daily.bestCombo = s.combo;

      save.totalCorrect += 1;
      if (save.categoryStats[q.type]) save.categoryStats[q.type].correct += 1;

      // RPGダメージ計算
      const baseAtk = getPlayerAtk();
      const comboMult = 1 + Math.min(s.combo - 1, 6) * 0.14;
      const isCrit = s.skillActive || Math.random() < 0.25;
      const dmg = Math.round(baseAtk * comboMult * (s.skillActive ? 1.85 : isCrit ? 1.4 : 1.0));
      s.boss.hp = Math.max(0, s.boss.hp - dmg);
      s.lastDmg = dmg;
      s.lastCrit = isCrit;
      s.monsterHit = true;
      s.arenaShake = true;

      if (!s.skillActive) {
        s.skillCharge = Math.min(100, s.skillCharge + 34);
      }

      const xpGain = Math.round((14 + Math.min(s.combo - 1, 5) * 4) * diff.rewardMult);
      const baseCoins = (isCrit ? 14 : 9) + Math.min(s.combo - 1, 5) * 2;
      const coinGain = Math.round(baseCoins * coinMult * diff.rewardMult);
      s.earnedXp += xpGain;
      s.earnedCoins += coinGain;
      save.xp += xpGain;
      save.coins += coinGain;

      if (save.wrongIds.includes(q.key)) {
        save.wrongIds = save.wrongIds.filter((k) => k !== q.key);
        s.graduatedCount += 1;
      }

      if (isCrit) SOUND.critical();
      else SOUND.attack(s.combo);

      if ((q.type === "grammar" || q.type === "reorder" || (q.type === "vocab" && q.subMode === "ja2en")) && save.settings.tts && q.speakText) {
        setTimeout(() => SOUND.speak(q.speakText, { rate: 0.92 }), 360);
      }
    } else {
      s.combo = 0;
      s.lastDmg = null;
      s.arenaShake = true;
      s.playerHp = Math.max(5, s.playerHp - diff.enemyAtk);
      if (!save.wrongIds.includes(q.key)) save.wrongIds.push(q.key);
      SOUND.wrong();
    }

    persistSave();
    render();
    setTimeout(() => {
      if (ui.session === s) {
        s.arenaShake = false;
        s.monsterHit = false;
      }
    }, 450);
  }

  function nextRpgQuestion() {
    const s = ui.session;
    if (!s) return;
    SOUND.stopSpeech();
    SOUND.tap();
    if (s.idx + 1 < s.questions.length) {
      s.idx += 1;
      s.answered = false;
      s.isCorrect = false;
      s.selectedChoice = null;
      s.reorderSelected = [];
      s.showScriptHint = false;
      s.isSpeaking = false;
      s.skillActive = false;
      s.eliminatedChoices = [];
      s.lastDmg = null;
      render();
      autoSpeakCurrent();
    } else {
      finishRpgSession();
    }
  }

  function finishRpgSession() {
    const s = ui.session;
    const diff = s.diff || getBossDiff();
    const coinMult = getCoinMult();
    const total = s.questions.length;
    const pct = Math.round((s.correctCount / total) * 100);
    const starsEarned = pct === 100 ? 3 : pct >= 80 ? 2 : pct >= 60 ? 1 : 0;
    const bossDefeated = s.boss.hp <= 0 || (diff.id === "easy" && pct >= 60) || (diff.id === "normal" && pct >= 60);

    let clearBonusCoins = 0;
    if (bossDefeated) {
      const baseClear = s.isGrandMock ? 180 : s.isMock ? 90 : s.boss.isAreaBoss ? 80 : 35;
      clearBonusCoins = Math.round(baseClear * coinMult * diff.rewardMult);
      save.coins += clearBonusCoins;
    }

    if (!s.isMock && !s.isReview && s.stageId) {
      const prev = save.stageRecords[s.stageId] || { stars: 0, bestPct: 0, cleared: false };
      if (starsEarned > prev.stars) save.stars += starsEarned - prev.stars;
      save.stageRecords[s.stageId] = {
        stars: Math.max(prev.stars, starsEarned),
        bestPct: Math.max(prev.bestPct, pct),
        cleared: prev.cleared || starsEarned >= 1
      };
    } else if (s.isMock && pct >= 60) {
      if (s.isGrandMock) save.grandMockPassed = (save.grandMockPassed || 0) + 1;
      else save.mockPassed += 1;
      save.stars += starsEarned;
    }

    if (pct === 100) save.perfectClears += 1;
    const missionCoins = checkDailyMissions();
    persistSave();

    ui.lastResult = {
      kind: "rpg",
      title: s.title,
      stageId: s.stageId,
      isMock: s.isMock,
      isGrandMock: s.isGrandMock,
      isReview: s.isReview,
      bossName: s.boss.name,
      bossDefeated,
      correctCount: s.correctCount,
      total,
      pct,
      starsEarned,
      maxCombo: s.maxCombo,
      earnedXp: s.earnedXp,
      earnedCoins: s.earnedCoins + clearBonusCoins + missionCoins,
      missionCoins,
      graduatedCount: s.graduatedCount
    };

    ui.screen = "result";
    render();
    if (pct >= 60) {
      SOUND.fanfare();
      launchConfetti();
    }
  }

  // --- アクション①：🫧 えいごバブルポップ ---
  function startBubbleAction() {
    stopAllTimers();
    SOUND.unlock();
    SOUND.pop();
    ui.screen = "bubble";
    ui.bubblePrompt = null;
    ui.bubbleHud = { score: 0, coins: 0, combo: 0, lives: 3, timeLeft: 45, fever: false };
    render();

    setTimeout(() => {
      const canvas = document.getElementById("bubble-canvas");
      if (!canvas) return;
      const mult = getCoinMult();
      BUBBLE.start({
        canvas,
        words: ALL_VOCAB_WORDS,
        coinMult: mult,
        sound: SOUND,
        onPromptUpdate: (target) => {
          ui.bubblePrompt = target;
          const el = document.getElementById("bubble-target-box");
          if (el && target) {
            el.innerHTML = `
              <div style="display:flex;align-items:center;gap:10px;">
                <span style="font-size:34px;">${target.emoji}</span>
                <div>
                  <div style="font-size:11px;font-weight:800;color:var(--text-sub);">この えいたんごの アワを われ！</div>
                  <div style="font-size:20px;font-weight:900;color:var(--text);">${esc(target.ja)}</div>
                </div>
              </div>
              <button id="btn-bubble-speak" class="audio-btn">🔊 きく</button>
            `;
            const sp = document.getElementById("btn-bubble-speak");
            if (sp) sp.onclick = () => SOUND.speak(target.en, { rate: 0.92, force: true });
          }
        },
        onHudUpdate: (st) => {
          ui.bubbleHud = {
            score: st.score,
            coins: st.coins,
            combo: st.combo,
            lives: st.lives,
            timeLeft: Math.ceil(st.timeLeft),
            fever: performance.now() < st.feverUntil
          };
          const hudEl = document.getElementById("bubble-hud-strip");
          if (hudEl) {
            hudEl.innerHTML = `
              <span class="stat-chip">⏱️ ${ui.bubbleHud.timeLeft}秒</span>
              <span class="stat-chip stars">🏆 ${ui.bubbleHud.score}</span>
              <span class="stat-chip coins">🪙 +${ui.bubbleHud.coins}</span>
              <span class="stat-chip">${"❤️".repeat(Math.max(0, ui.bubbleHud.lives))}${"🤍".repeat(Math.max(0, 3 - ui.bubbleHud.lives))}</span>
            `;
          }
        },
        onFinish: (res) => {
          const isNewBest = res.score > (save.highScores.bubble || 0);
          if (isNewBest) save.highScores.bubble = res.score;
          const bonusXp = Math.round(res.score / 12) + 20;
          const totalCoins = res.coins + Math.round((res.score / 40) * mult);
          save.xp += bonusXp;
          save.coins += totalCoins;
          save.daily.actionPlayed = (save.daily.actionPlayed || 0) + 1;
          if (res.maxCombo > save.bestCombo) save.bestCombo = res.maxCombo;
          const missionCoins = checkDailyMissions();
          persistSave();

          const rank = res.score >= 1600 ? "S" : res.score >= 1000 ? "A" : res.score >= 500 ? "B" : "C";
          ui.lastResult = {
            kind: "bubble",
            title: "🫧 えいごバブルポップ",
            score: res.score,
            rank,
            isNewBest,
            popped: res.popped,
            maxCombo: res.maxCombo,
            earnedXp: bonusXp,
            earnedCoins: totalCoins + missionCoins,
            missionCoins,
            starsEarned: rank === "S" ? 3 : rank === "A" ? 2 : 1
          };
          ui.screen = "result";
          render();
          SOUND.fanfare();
          launchConfetti();
        }
      });
    }, 60);
  }

  // --- アクション①-B：🦎 えいご カメレオン・キャッチ！ ---
  function startChameleonAction() {
    stopAllTimers();
    SOUND.unlock();
    SOUND.pop();
    ui.screen = "chameleon";
    render();

    setTimeout(() => {
      const canvas = document.getElementById("chameleon-canvas");
      if (!canvas || !CHAMELEON) return;
      const mult = getCoinMult();
      CHAMELEON.start({
        canvas,
        words: ALL_VOCAB_WORDS,
        coinMult: mult,
        sound: SOUND,
        onPromptUpdate: (target) => {
          const el = document.getElementById("chameleon-target-box");
          if (el && target) {
            el.innerHTML = `
              <div style="display:flex;align-items:center;gap:10px;">
                <span style="font-size:34px;">${target.emoji}</span>
                <div>
                  <div style="font-size:11px;font-weight:800;color:var(--green-dark);">この えいたんごの ムシを シタで キャッチ！</div>
                  <div style="font-size:20px;font-weight:900;color:var(--text);">${esc(target.ja)}</div>
                </div>
              </div>
              <button id="btn-cham-speak" class="audio-btn">🔊 きく</button>
            `;
            const sp = document.getElementById("btn-cham-speak");
            if (sp) sp.onclick = () => SOUND.speak(target.en, { rate: 0.92, force: true });
          }
        },
        onHudUpdate: (st) => {
          const hudEl = document.getElementById("chameleon-hud-strip");
          if (hudEl) {
            const isFev = performance.now() < st.feverUntil;
            hudEl.innerHTML = `
              <span class="stat-chip">⏱️ ${Math.ceil(st.timeLeft)}秒</span>
              <span class="stat-chip stars">${isFev ? "🌈" : "🏆"} ${st.score}</span>
              <span class="stat-chip coins">🪙 +${st.coins}</span>
              <span class="stat-chip">${"❤️".repeat(Math.max(0, st.lives))}${"🤍".repeat(Math.max(0, 3 - st.lives))}</span>
            `;
          }
        },
        onFinish: (res) => {
          const isNewBest = res.score > (save.highScores.chameleon || 0);
          if (isNewBest) save.highScores.chameleon = res.score;
          const bonusXp = Math.round(res.score / 10) + 25;
          const totalCoins = res.coins + Math.round((res.score / 35) * mult);
          save.xp += bonusXp;
          save.coins += totalCoins;
          save.daily.actionPlayed = (save.daily.actionPlayed || 0) + 1;
          if (res.maxCombo > save.bestCombo) save.bestCombo = res.maxCombo;
          const missionCoins = checkDailyMissions();
          persistSave();

          const rank = res.score >= 1800 ? "S" : res.score >= 1100 ? "A" : res.score >= 600 ? "B" : "C";
          ui.lastResult = {
            kind: "chameleon",
            title: "🦎 えいご カメレオン・キャッチ",
            score: res.score,
            rank,
            isNewBest,
            caught: res.caught,
            maxCombo: res.maxCombo,
            earnedXp: bonusXp,
            earnedCoins: totalCoins + missionCoins,
            missionCoins,
            starsEarned: rank === "S" ? 3 : rank === "A" ? 2 : 1
          };
          ui.screen = "result";
          render();
          SOUND.fanfare();
          launchConfetti();
        }
      });
    }, 60);
  }

  // --- アクション②：⏱️ 60秒スピードサバイバル ---
  function nextSpeedQuestion() {
    const pool = Math.random() < 0.65 ? "vocab" : "grammar";
    if (pool === "vocab") {
      const w = ALL_VOCAB_WORDS[Math.floor(Math.random() * ALL_VOCAB_WORDS.length)];
      return buildVocabQuestion(w, w.stageId, Math.random() < 0.65 ? "en2ja" : "ja2en");
    }
    const allG = GRAMMAR.flatMap((s) => s.questions.map((q) => ({ q, sid: s.id })));
    const pick = allG[Math.floor(Math.random() * allG.length)];
    return buildGrammarQuestion(pick.q, pick.sid);
  }

  function startSpeedAttack() {
    stopAllTimers();
    SOUND.unlock();
    SOUND.pop();
    ui.speedState = {
      timeLeft: 60,
      score: 0,
      correct: 0,
      combo: 0,
      maxCombo: 0,
      feverUntil: 0,
      q: nextSpeedQuestion(),
      flash: null // "ok" | "ng"
    };
    ui.screen = "speed";
    render();
    if (ui.speedState.q.type === "vocab" && save.settings.tts) {
      SOUND.speak(ui.speedState.q.en, { rate: 1.0 });
    }

    speedTimerId = setInterval(() => {
      if (!ui.speedState || ui.screen !== "speed") {
        stopAllTimers();
        return;
      }
      ui.speedState.timeLeft -= 1;
      const tEl = document.getElementById("speed-timer-num");
      const bEl = document.getElementById("speed-timer-bar");
      if (tEl) tEl.textContent = `${ui.speedState.timeLeft}秒`;
      if (bEl) bEl.style.width = `${Math.max(0, Math.min(100, (ui.speedState.timeLeft / 60) * 100))}%`;
      if (ui.speedState.timeLeft <= 0) {
        finishSpeedAttack();
      }
    }, 1000);
  }

  function handleSpeedChoice(idx) {
    const sp = ui.speedState;
    if (!sp) return;
    SOUND.unlock();
    const ok = idx === sp.q.answer;
    save.totalSolved += 1;
    save.daily.solved += 1;

    if (ok) {
      sp.correct += 1;
      sp.combo += 1;
      if (sp.combo > sp.maxCombo) sp.maxCombo = sp.combo;
      if (sp.combo > save.bestCombo) save.bestCombo = sp.combo;
      if (sp.combo > save.daily.bestCombo) save.daily.bestCombo = sp.combo;
      save.totalCorrect += 1;

      const isFever = Date.now() < sp.feverUntil;
      sp.score += (100 + Math.min(sp.combo, 10) * 20) * (isFever ? 2 : 1);
      sp.flash = "ok";

      if (sp.combo % 4 === 0) {
        sp.feverUntil = Date.now() + 8000;
        sp.timeLeft = Math.min(60, sp.timeLeft + 3);
        SOUND.fever();
      } else {
        SOUND.attack(sp.combo);
      }
    } else {
      sp.combo = 0;
      sp.timeLeft = Math.max(1, sp.timeLeft - 2);
      sp.flash = "ng";
      SOUND.wrong();
    }

    sp.q = nextSpeedQuestion();
    render();
    if (sp.q.type === "vocab" && save.settings.tts) {
      SOUND.speak(sp.q.en, { rate: 1.0 });
    }
  }

  function finishSpeedAttack() {
    stopAllTimers();
    const sp = ui.speedState;
    if (!sp) return;
    const isNewBest = sp.correct > (save.highScores.speed || 0);
    if (isNewBest) save.highScores.speed = sp.correct;

    const coins = Math.round(Math.max(15, sp.correct * 8 + Math.round(sp.score / 80)) * getCoinMult());
    const xp = Math.max(20, sp.correct * 10);
    save.coins += coins;
    save.xp += xp;
    save.daily.actionPlayed = (save.daily.actionPlayed || 0) + 1;
    const missionCoins = checkDailyMissions();
    persistSave();

    const rank = sp.correct >= 16 ? "S" : sp.correct >= 11 ? "A" : sp.correct >= 6 ? "B" : "C";
    ui.lastResult = {
      kind: "speed",
      title: "⏱️ 60びょう スピードサバイバル",
      score: sp.score,
      correct: sp.correct,
      rank,
      isNewBest,
      maxCombo: sp.maxCombo,
      earnedXp: xp,
      earnedCoins: coins + missionCoins,
      missionCoins,
      starsEarned: rank === "S" ? 3 : rank === "A" ? 2 : 1
    };
    ui.screen = "result";
    render();
    SOUND.fanfare();
    launchConfetti();
  }

  // --- ガチャ抽選（N 54% / R 28% / SR 13% / UR 5%） ---
  function drawOneCard(guaranteeRare = false) {
    const r = Math.random();
    let rarity = "N";
    if (r < 0.06) rarity = "UR";
    else if (r < 0.20) rarity = "SR";
    else if (r < 0.50 || guaranteeRare) rarity = "R";
    const pool = META.gachaCards.filter((c) => c.rarity === rarity);
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function pullGacha(times) {
    const cost = times === 5 ? 450 : 100;
    if (save.coins < cost || ui.gachaSpinning) return;
    SOUND.unlock();
    save.coins -= cost;
    save.gachaPulls = (save.gachaPulls || 0) + times;
    ui.gachaSpinning = true;
    SOUND.gachaSpin();
    render();

    setTimeout(() => {
      const results = [];
      for (let i = 0; i < times; i++) {
        const card = drawOneCard(times === 5 && i === times - 1);
        const isNew = !save.ownedCards.includes(card.id);
        if (isNew) save.ownedCards.push(card.id);
        else save.coins += card.rarity === "UR" ? 60 : card.rarity === "SR" ? 30 : 15; // かぶりコイン還元！
        results.push({ ...card, isNew });
      }
      persistSave();
      ui.gachaSpinning = false;
      ui.gachaResultCards = results;

      const bestRarity = results.some((c) => c.rarity === "UR") ? "UR"
        : results.some((c) => c.rarity === "SR") ? "SR" : "R";
      SOUND.gachaReveal(bestRarity);
      if (bestRarity === "UR" || bestRarity === "SR") launchConfetti();
      render();
    }, 620);
  }

  // --- 紙吹雪 ---
  function launchConfetti() {
    const canvas = document.getElementById("confetti-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ["#FF8A2B", "#2DA8FF", "#22C55E", "#F59E0B", "#EC4899", "#8B5CF6"];
    const pieces = Array.from({ length: 85 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 160,
      w: 7 + Math.random() * 6,
      h: 10 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 4.5,
      vy: 3.2 + Math.random() * 4.8,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.22,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    let frame = 0;
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (++frame < 120) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    requestAnimationFrame(tick);
  }

  // --- 画面描画 ---
  function renderTopBar() {
    const rank = getRankInfo(save.xp);
    return `
      <header class="top-bar">
        <div class="brand-mini">
          <img class="brand-icon" src="${ASSETS.appIcon}" alt="えいけん5級アイコン" />
          <div class="brand-text">
            <span class="brand-title">えいけん5きゅう クエスト</span>
            <span class="brand-rank">Lv.${rank.cur.level} ${esc(rank.cur.title)}</span>
          </div>
        </div>
        <div class="top-stats">
          <div class="stat-chip coins" title="ゴールドコイン">🪙 ${save.coins}</div>
          <div class="stat-chip stars" title="あつめた ほし">⭐ ${save.stars}</div>
          <button id="btn-toggle-sfx" class="icon-btn" aria-label="おとのきりかえ">${save.settings.sfx ? "🔊" : "🔇"}</button>
        </div>
      </header>
    `;
  }

  function renderBalanceControlsInner() {
    const curDiff = getBossDiff();
    const curMult = getCoinMult();
    return `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <div>
          <div style="font-size:13px;font-weight:900;margin-bottom:6px;">👾 ボスの つよさ（いま：${curDiff.emoji} ${esc(curDiff.label)}）</div>
          <div class="choice-pill-grid">
            ${META.bossDifficulties.map((d) => `
              <button class="choice-pill-btn ${d.id === curDiff.id ? "active" : ""}" data-boss-diff="${d.id}">
                <span style="font-size:14px;font-weight:900;">${d.emoji} ${esc(d.label)}</span>
                <span style="font-size:10px;font-weight:700;opacity:0.85;">${esc(d.desc)}</span>
              </button>
            `).join("")}
          </div>
        </div>
        <div>
          <div style="font-size:13px;font-weight:900;margin-bottom:6px;">🪙 コインの もらえる量（いま：${curMult}倍）</div>
          <div class="choice-pill-grid">
            ${META.coinMultipliers.map((m) => `
              <button class="choice-pill-btn ${m.value === curMult ? "coin-active" : ""}" data-coin-mult="${m.value}">
                <span style="font-size:13.5px;font-weight:900;">🪙 ${esc(m.label)}</span>
              </button>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function renderAdventureTab() {
    const rank = getRankInfo(save.xp);
    const atk = getPlayerAtk();
    const curDiff = getBossDiff();
    const curMult = getCoinMult();
    const missions = getDailyMissions();
    const curIsland = META.islands.find((i) => i.id === ui.selectedIsland) || META.islands[0];
    const islandStages = ALL_STAGES.filter((s) => s.island === curIsland.id);

    const crystalStatus = META.islands.map((isl) => {
      const bossSt = ALL_STAGES.find((s) => s.island === isl.id && s.boss?.isAreaBoss);
      return { isl, got: Boolean(bossSt && save.stageRecords[bossSt.id]?.cleared) };
    });

    const greeting = save.daily.solved === 0
      ? "さあ 5つの しまを だいぼうけん！新ゲーム「カメレオン・キャッチ」も あそんでみてね！"
      : `すごい！きょう ${save.daily.solved}もん げきは！こうげき力 ${atk} で ボスに いどもう！`;

    return `
      <section class="hero-card">
        <div class="hero-top">
          ${renderOwlAvatar(false)}
          <div class="speech-bubble">
            <div class="speech-name">
              <span>ホーくん</span>
              <span>⚔️ こうげき力 ${atk}</span>
            </div>
            <p class="speech-text">${esc(greeting)}</p>
          </div>
        </div>
        <div class="xp-box">
          <div class="xp-row">
            <span>${rank.cur.badge} Lv.${rank.cur.level} ${esc(rank.cur.title)}</span>
            <span>${rank.next ? `つぎまで ${rank.next.xp - save.xp} XP` : "さいこうランク！"}</span>
          </div>
          <div class="xp-track"><div class="xp-fill" style="width:${rank.pct}%"></div></div>
        </div>
      </section>

      <button id="btn-open-balance" class="balance-bar">
        <span>⚖️ ボス：<strong>${curDiff.emoji} ${esc(curDiff.label)}</strong> ／ コイン：<strong>🪙 ${curMult}倍</strong></span>
        <span style="color:var(--orange-dark);white-space:nowrap;">ちょうせい ▶</span>
      </button>

      <button id="btn-home-chameleon" class="arcade-card arcade-chameleon" style="padding:12px 14px;">
        <img class="arcade-thumb" src="${ASSETS.chameleonHero}" alt="カメレオン" />
        <div>
          <div class="arcade-title" style="font-size:15px;">🦎 NEW! カメレオン・キャッチ</div>
          <div class="arcade-desc">シタを ビヨーンと のばして えいたんごのムシを 食べよう！色が変わるよ！</div>
        </div>
      </button>

      <section>
        <div class="section-header">
          <h1 class="section-title">🗺️ ぼうけんワールドマップ</h1>
          <span class="section-sub">しまを タップ！</span>
        </div>
        <div class="world-map-card">
          <img class="world-map-img" src="${ASSETS.worldMap}" alt="ぼうけんワールドマップ" />
          ${META.islands.map((isl) => {
            const sts = ALL_STAGES.filter((s) => s.island === isl.id);
            const cleared = sts.filter((s) => save.stageRecords[s.id]?.cleared).length;
            return `
              <button class="map-pin ${isl.id === curIsland.id ? "active" : ""}" style="left:${isl.x}%;top:${isl.y}%;" data-island="${isl.id}">
                <span class="map-pin-name">${isl.emoji} ${esc(isl.name)}</span>
                <span class="map-pin-prog">${cleared}/${sts.length}</span>
              </button>
            `;
          }).join("")}
          <div class="crystal-bar">
            <span>あつめた クリスタル</span>
            <div class="crystal-dots">
              ${crystalStatus.map((c) => `<span title="${esc(c.isl.crystal)}" style="${c.got ? "" : "filter:grayscale(1) opacity(0.28);"}">${c.isl.crystal.slice(0, 2)}</span>`).join("")}
            </div>
          </div>
        </div>
      </section>

      <section>
        <div class="section-header">
          <h2 class="section-title">${curIsland.emoji} ${esc(curIsland.name)}の ステージ</h2>
          <span class="section-sub">${esc(curIsland.sub)}</span>
        </div>
        <div class="stage-list">
          ${islandStages.map((st) => {
            const rec = save.stageRecords[st.id];
            const stars = rec?.stars || 0;
            const totalQ = st.words ? st.words.length : st.questions.length;
            const isBoss = Boolean(st.boss?.isAreaBoss);
            return `
              <button class="stage-card ${isBoss ? "is-boss" : ""}" data-start-stage="${st.id}">
                <div class="stage-icon" style="background:${st.color}">${st.icon}</div>
                <div class="stage-info">
                  <div class="stage-title">
                    <span>${esc(st.title)}</span>
                    ${isBoss ? `<span class="boss-tag">AREA BOSS</span>` : ""}
                  </div>
                  <div class="stage-sub">👾 ${esc(st.boss.name)} ・ 収録 ${totalQ}もん</div>
                </div>
                <div class="stage-stars">
                  <div class="stars-row">${"⭐".repeat(stars)}${"☆".repeat(3 - stars)}</div>
                  <div class="best-score">${rec ? `最高 ${rec.bestPct}%` : "みちょうせん"}</div>
                </div>
              </button>
            `;
          }).join("")}
        </div>
      </section>

      <section>
        <div class="section-header">
          <h2 class="section-title">🎯 きょうの ミッション</h2>
          <span class="section-sub">コインが もらえる！</span>
        </div>
        <div class="mission-card">
          ${missions.map((m) => {
            const done = m.cur >= m.goal;
            const pct = Math.min(100, Math.round((m.cur / m.goal) * 100));
            return `
              <div class="mission-item ${done ? "done" : ""}">
                <div class="mission-check">${done ? "✓" : ""}</div>
                <div class="mission-body">
                  <div class="mission-label">${esc(m.label)} <span style="color:var(--gold-dark);font-size:11px;">+${Math.round(m.rewardCoins * curMult)}🪙</span></div>
                  <div class="mission-bar-wrap">
                    <div class="mission-track"><div class="mission-fill" style="width:${pct}%"></div></div>
                    <span class="mission-count">${Math.min(m.cur, m.goal)}/${m.goal}</span>
                  </div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </section>
    `;
  }

  function renderActionTab() {
    const curMult = getCoinMult();
    return `
      <div class="section-header">
        <h1 class="section-title">⚡ アクション & チャレンジ</h1>
        <span class="section-sub">コイン ${curMult}倍ちゅう！</span>
      </div>

      <button id="btn-start-chameleon" class="arcade-card arcade-chameleon">
        <img class="arcade-thumb" src="${ASSETS.chameleonHero}" alt="カメレオン" />
        <div>
          <div class="arcade-title">🦎 えいご カメレオン・キャッチ</div>
          <div class="arcade-desc">とびまわるムシを シタで パシッ！食べると体の色がへんしん！5コンボで虹色FEVER！</div>
          <div class="arcade-meta">🏆 ハイスコア：${save.highScores.chameleon || 0} てん</div>
        </div>
      </button>

      <button id="btn-start-bubble" class="arcade-card arcade-bubble">
        <div class="arcade-ico">🫧</div>
        <div>
          <div class="arcade-title">えいご バブルポップ</div>
          <div class="arcade-desc">そらから おちてくる えいたんごのアワを ゆびで タップして われ！5コンボで FEVER！</div>
          <div class="arcade-meta">🏆 ハイスコア：${save.highScores.bubble || 0} てん</div>
        </div>
      </button>

      <button id="btn-start-speed" class="arcade-card arcade-speed">
        <div class="arcade-ico">⏱️</div>
        <div>
          <div class="arcade-title">60びょう スピードサバイバル</div>
          <div class="arcade-desc">60びょうで なんもん げきは できるかな？4コンボで +3びょう & 2ばい FEVER！</div>
          <div class="arcade-meta">🏆 ベストきろく：${save.highScores.speed || 0} もん</div>
        </div>
      </button>

      <div class="section-header" style="margin-top:4px;">
        <h2 class="section-title">🎓 ほんばん テスト</h2>
        <span class="section-sub">全520もんから 出題</span>
      </div>

      <button id="btn-start-mock" class="arcade-card arcade-mock">
        <div class="arcade-ico">🎓</div>
        <div>
          <div class="arcade-title">ほんばん ミニもし（10もん）</div>
          <div class="arcade-desc">たんご・かいわ・ならべかえ・リスニングの 4ぶんやミックス！60%で ごうかく！</div>
          <div class="arcade-meta">ごうかく回数：${save.mockPassed} かい</div>
        </div>
      </button>

      <button id="btn-start-grand" class="arcade-card arcade-grand">
        <div class="arcade-ico">👑</div>
        <div>
          <div class="arcade-title">でんせつの グランドもし（20もん）</div>
          <div class="arcade-desc">えいけん5きゅう 総しあげバトル！ごうかくで 大量 ${180 * curMult}🪙 ゲット！</div>
          <div class="arcade-meta">ごうかく回数：${save.grandMockPassed || 0} かい</div>
        </div>
      </button>

      <div class="panel-card" style="margin-top:4px;">
        <div class="section-header" style="margin:0;">
          <h2 class="section-title">🔥 にがて リベンジ道場</h2>
          <span class="section-sub">のこり ${save.wrongIds.length}もん</span>
        </div>
        ${save.wrongIds.length > 0 ? `
          <div style="font-size:13px;font-weight:700;color:var(--text-sub);">
            まちがえた もんだいを やっつけて そつぎょう しよう！
          </div>
          <button id="btn-start-review" class="btn-3d btn-orange">🔥 リベンジ道場に いどむ！</button>
        ` : `
          <div style="font-size:13px;font-weight:700;color:var(--green-dark);">
            🎉 いま にがてな もんだいは ゼロ！ばっちりだよ！
          </div>
        `}
      </div>
    `;
  }

  function renderGachaTab() {
    const ownedCount = save.ownedCards.length;
    const totalCards = META.gachaCards.length;
    return `
      <div class="section-header">
        <h1 class="section-title">🎁 おたから ガチャ & ずかん</h1>
        <span class="section-sub">カード ${ownedCount}/${totalCards}</span>
      </div>

      <div class="pill-tabs">
        <button class="pill-tab ${ui.gachaSubTab === "pull" ? "active" : ""}" data-gacha-tab="pull">🎁 ガチャを まわす</button>
        <button class="pill-tab ${ui.gachaSubTab === "cards" ? "active" : ""}" data-gacha-tab="cards">🃏 カードずかん (${ownedCount}/${totalCards})</button>
      </div>

      ${ui.gachaSubTab === "pull" ? `
        <div class="gacha-stage">
          <img class="gacha-chest-img ${ui.gachaSpinning ? "spinning" : ""}" src="${ASSETS.gachaChest}" alt="おたからばこ" />
          <div style="font-size:17px;font-weight:900;">✨ でんせつの えいごおたからガチャ ✨</div>
          <div style="font-size:12.5px;font-weight:700;color:var(--text-sub);line-height:1.45;">
            全${totalCards}しゅるいの えいごフレーズカード（URレインボーカメレオン王も！）<br />
            かぶったカードは コインに かんげん されます🪙
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;">
            <span class="rarity-pill">N 50%</span>
            <span class="rarity-pill r-R">R 30%</span>
            <span class="rarity-pill r-SR">SR 14%</span>
            <span class="rarity-pill r-UR">UR 6%</span>
          </div>
          <div style="width:100%;display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:4px;">
            <button id="btn-gacha-1" class="btn-3d btn-blue" ${save.coins < 100 || ui.gachaSpinning ? "disabled" : ""}>
              1かい (100🪙)
            </button>
            <button id="btn-gacha-5" class="btn-3d btn-gold" ${save.coins < 450 || ui.gachaSpinning ? "disabled" : ""}>
              5れん (450🪙)
            </button>
          </div>
          <div style="font-size:11.5px;font-weight:800;color:var(--gold-dark);">
            いまの コイン：🪙 ${save.coins}（5れんは Rいじょう 1まい確定！）
          </div>
        </div>
      ` : `
        <div class="card-grid">
          ${META.gachaCards.map((c) => {
            const owned = save.ownedCards.includes(c.id);
            return `
              <button class="gacha-card-tile ${owned ? "r-" + c.rarity : "locked"}" data-card-id="${c.id}">
                <span class="rarity-pill r-${c.rarity}">${c.rarity}</span>
                <div style="font-size:32px;line-height:1.1;${owned ? "" : "filter:grayscale(1) opacity(0.3);"}">${c.emoji}</div>
                <div style="font-size:11px;font-weight:900;line-height:1.2;">${owned ? esc(c.name) : "？？？"}</div>
              </button>
            `;
          }).join("")}
        </div>
      `}
    `;
  }

  function renderShopTab() {
    const claimable = getClaimableAchievementCount();
    const items = META.shopItems.filter((x) => x.slot === ui.shopSlot);
    const curMult = getCoinMult();
    return `
      <div class="section-header">
        <h1 class="section-title">🎩 きせかえショップ & じっせき</h1>
        <span class="section-sub">🪙 ${save.coins}</span>
      </div>

      <div class="pill-tabs">
        <button class="pill-tab ${ui.shopSubTab === "equip" ? "active" : ""}" data-shop-sub="equip">🎩 きせかえ＆そうび</button>
        <button class="pill-tab ${ui.shopSubTab === "achieve" ? "active" : ""}" data-shop-sub="achieve">🏆 じっせき ${claimable ? `(+${claimable})` : ""}</button>
      </div>

      ${ui.shopSubTab === "equip" ? `
        <div class="panel-card" style="align-items:center;text-align:center;background:linear-gradient(135deg,#FFF7E4,#F0F9FF);">
          ${renderOwlAvatar(true)}
          <div style="font-size:15px;font-weight:900;">ホーくんの こうげき力：⚔️ ${getPlayerAtk()}</div>
          <div style="font-size:12px;font-weight:700;color:var(--text-sub);">そうびを かって パワーアップ！つよいボスにも かてるよ！</div>
        </div>

        <div class="pill-tabs">
          <button class="pill-tab ${ui.shopSlot === "hat" ? "active" : ""}" data-shop-slot="hat">👒 ぼうし</button>
          <button class="pill-tab ${ui.shopSlot === "weapon" ? "active" : ""}" data-shop-slot="weapon">⚔️ もちもの</button>
          <button class="pill-tab ${ui.shopSlot === "aura" ? "active" : ""}" data-shop-slot="aura">✨ オーラ</button>
        </div>

        <div class="shop-grid">
          ${items.map((it) => {
            const owned = save.ownedShop.includes(it.id);
            const eq = save.equipped[it.slot] === it.id;
            return `
              <div class="shop-item ${eq ? "equipped" : ""}">
                <div style="font-size:34px;line-height:1;">${it.emoji}</div>
                <div style="font-size:13px;font-weight:900;">${esc(it.name)}</div>
                <div style="font-size:11px;font-weight:700;color:var(--text-sub);min-height:28px;">${esc(it.desc)}</div>
                ${eq ? `
                  <button class="btn-3d btn-green" style="padding:8px;font-size:12px;" disabled>そうびちゅう ✓</button>
                ` : owned ? `
                  <button class="btn-3d btn-blue" style="padding:8px;font-size:12px;" data-equip-item="${it.id}">そうびする</button>
                ` : `
                  <button class="btn-3d btn-gold" style="padding:8px;font-size:12px;" data-buy-item="${it.id}" ${save.coins < it.price ? "disabled" : ""}>🪙 ${it.price} で かう</button>
                `}
              </div>
            `;
          }).join("")}
        </div>
      ` : `
        <div class="stage-list">
          ${META.achievements.map((a) => {
            const done = a.check(save);
            const claimed = save.claimedAchievements.includes(a.id);
            const rew = Math.round(a.reward * curMult);
            return `
              <div class="panel-card" style="flex-direction:row;align-items:center;padding:12px;${claimed ? "opacity:0.72;" : ""}">
                <div style="font-size:30px;flex-shrink:0;">${a.emoji}</div>
                <div style="flex:1;min-width:0;">
                  <div style="font-size:13.5px;font-weight:900;">${esc(a.name)}</div>
                  <div style="font-size:11.5px;font-weight:700;color:var(--text-sub);">${esc(a.desc)}</div>
                </div>
                ${claimed ? `
                  <span style="font-size:11.5px;font-weight:900;color:var(--green-dark);white-space:nowrap;">ゲット済 ✓</span>
                ` : done ? `
                  <button class="btn-3d btn-gold" style="width:auto;padding:8px 12px;font-size:12px;white-space:nowrap;" data-claim-ach="${a.id}">+${rew}🪙 うけとる</button>
                ` : `
                  <span style="font-size:11.5px;font-weight:800;color:var(--text-muted);white-space:nowrap;">+${rew}🪙</span>
                `}
              </div>
            `;
          }).join("")}
        </div>
      `}
    `;
  }

  function renderSettingsTab() {
    const totalAcc = save.totalSolved ? Math.round((save.totalCorrect / save.totalSolved) * 100) : 0;
    const catMeta = [
      { key: "vocab", label: "🦁 たんご（240語）", color: "#FF8A2B" },
      { key: "grammar", label: "💬 かいわ・ぶんぽう（120問）", color: "#2DA8FF" },
      { key: "reorder", label: "🧱 ならべかえ（80問）", color: "#8B5CF6" },
      { key: "listening", label: "🎧 リスニング（80問）", color: "#22C55E" }
    ];

    return `
      <div class="section-header">
        <h1 class="section-title">📊 ほごしゃレポート & せってい</h1>
      </div>

      <div class="panel-card" style="background:linear-gradient(135deg,#FFFBEB,#FFFFFF);border-color:#F5D491;">
        <div class="section-title" style="font-size:15px;">⚖️ ボスの つよさ・コイン量 ちょうせい</div>
        <div style="font-size:12px;font-weight:700;color:var(--text-sub);">
          おこさまの ペースに あわせて いつでも じゆうに 変えられます！
        </div>
        ${renderBalanceControlsInner()}
      </div>

      <div class="panel-card">
        <div class="section-title" style="font-size:14.5px;">📈 おこさまの がくしゅうきろく</div>
        <div class="result-stats">
          <div class="result-stat-box">
            <div class="result-stat-val">${save.totalSolved}</div>
            <div class="result-stat-lbl">といた数</div>
          </div>
          <div class="result-stat-box">
            <div class="result-stat-val">${totalAcc}%</div>
            <div class="result-stat-lbl">せいかい率</div>
          </div>
          <div class="result-stat-box">
            <div class="result-stat-val">${save.streakDays}日</div>
            <div class="result-stat-lbl">れんぞく学習</div>
          </div>
        </div>
        ${catMeta.map((c) => {
          const st = save.categoryStats[c.key] || { solved: 0, correct: 0 };
          const pct = st.solved ? Math.round((st.correct / st.solved) * 100) : 0;
          return `
            <div class="report-bar-row">
              <div class="report-bar-head">
                <span>${c.label}</span>
                <span>${st.solved ? `${pct}%（${st.correct}/${st.solved}）` : "まだ 0もん"}</span>
              </div>
              <div class="report-track"><div class="report-fill" style="width:${pct}%;background:${c.color};"></div></div>
            </div>
          `;
        }).join("")}
      </div>

      <div class="panel-card">
        <div class="section-title" style="font-size:14.5px;">🎛️ アプリの せってい</div>
        <div class="setting-row">
          <div>
            <div class="setting-label">効果音（バトル・ガチャ音など）</div>
            <div class="setting-sub">こうげき音・ファンファーレ</div>
          </div>
          <button id="set-sfx" class="toggle-switch ${save.settings.sfx ? "on" : ""}"></button>
        </div>
        <div class="setting-row">
          <div>
            <div class="setting-label">えいごの 自動よみあげ</div>
            <div class="setting-sub">たんごや 正解の英文を よみあげ</div>
          </div>
          <button id="set-tts" class="toggle-switch ${save.settings.tts ? "on" : ""}"></button>
        </div>
        <div class="setting-row">
          <div>
            <div class="setting-label">1ステージの もんだい数</div>
            <div class="setting-sub">サクッと6問 / しっかり10問</div>
          </div>
          <div class="segmented">
            <button data-qcount="6" class="${save.settings.questionsPerRun === 6 ? "active" : ""}">6もん</button>
            <button data-qcount="10" class="${save.settings.questionsPerRun === 10 ? "active" : ""}">10もん</button>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="section-title" style="font-size:14.5px;">📱 iPhoneホーム画面への追加（最新iOS対応）</div>
        <div class="ios-guide-steps">
          <div class="ios-step"><span class="ios-step-num">1</span><span>iPhone の <strong>Safari</strong> で開き、画面右下の <strong>「…」→「共有」</strong>（または <strong>□↑</strong>）をタップ。</span></div>
          <div class="ios-step"><span class="ios-step-num">2</span><span>下から出たパネルを <strong>上にスワイプ</strong>（必要なら「さらに表示」や「アクションを編集」）。</span></div>
          <div class="ios-step"><span class="ios-step-num">3</span><span><strong>「ホーム画面に追加」</strong>→「ウェブアプリとして開く」オン→<strong>「追加」</strong>！</span></div>
        </div>
      </div>

      <div class="panel-card">
        <button id="btn-reset-ask" class="btn-3d btn-white" style="color:var(--red-dark);border-color:#F5C2C2;">
          🗑️ がくしゅうデータを リセットする
        </button>
      </div>
    `;
  }

  // --- RPG バトル画面 ---
  function renderGameScreen() {
    const s = ui.session;
    const q = s.questions[s.idx];
    const progressPct = Math.round(((s.idx + (s.answered ? 1 : 0)) / s.questions.length) * 100);
    const enemyHpPct = Math.max(0, Math.round((s.boss.hp / s.boss.maxHp) * 100));
    const playerHpPct = Math.max(0, Math.round((s.playerHp / s.playerMaxHp) * 100));
    const monsterSrc = ASSETS[s.boss.img] || ASSETS.bossSlime;
    const numLabels = ["A", "B", "C", "D"];

    let questionBody = "";
    let answerArea = "";

    if (q.type === "vocab") {
      if (q.subMode === "ja2en") {
        questionBody = `
          <div style="font-size:11.5px;font-weight:900;color:var(--orange-dark);">えいごで なんていう？</div>
          <div class="vocab-emoji">${q.emoji}</div>
          <div class="vocab-word" style="font-size:24px;">${esc(q.ja)}</div>
        `;
      } else if (q.subMode === "audio2ja") {
        questionBody = `
          <div style="font-size:11.5px;font-weight:900;color:var(--blue-dark);">🎧 おとを きいて あてよう！</div>
          <div class="vocab-emoji">${s.answered ? q.emoji : "🔊"}</div>
          ${s.answered ? `<div class="vocab-word">${esc(q.en)}</div>` : ""}
          <div class="audio-controls">
            <button id="btn-speak-normal" class="audio-btn">🔊 はつおんを きく</button>
            <button id="btn-speak-slow" class="audio-btn slow">🐢 ゆっくり</button>
          </div>
        `;
      } else {
        questionBody = `
          <div class="vocab-emoji">${q.emoji}</div>
          <div class="vocab-word">${esc(q.en)}</div>
          <div class="vocab-kana">${esc(q.kana)}</div>
          <div class="audio-controls">
            <button id="btn-speak-normal" class="audio-btn">🔊 きく</button>
            <button id="btn-speak-slow" class="audio-btn slow">🐢 ゆっくり</button>
          </div>
        `;
      }
      answerArea = `
        <div class="choices-grid-2">
          ${q.choices.map((ch, idx) => {
            const elim = s.eliminatedChoices.includes(idx);
            let cls = elim ? "eliminated" : "";
            if (s.answered) {
              if (idx === q.answer) cls = "is-correct";
              else if (idx === s.selectedChoice) cls = "is-wrong";
            }
            return `<button class="choice-btn ${cls}" data-choice="${idx}" ${s.answered || elim ? "disabled" : ""}>${esc(ch)}</button>`;
          }).join("")}
        </div>
      `;
    } else if (q.type === "grammar") {
      const filledWord = s.answered ? q.choices[q.answer] : "   ?   ";
      const slotCls = s.answered ? (s.isCorrect ? "filled-correct" : "filled-wrong") : "";
      const promptHtml = esc(q.prompt).replace(/\(\s+\)/, `<span class="blank-slot ${slotCls}">${esc(filledWord)}</span>`);
      questionBody = `
        <div class="dialog-box">
          ${q.speakerA ? `<div class="dialog-line">${esc(q.speakerA)}</div>` : ""}
          <div class="dialog-line prompt-line">${promptHtml}</div>
        </div>
        <div class="ja-hint">💡 ${esc(q.ja)}</div>
        ${s.answered ? `<div class="audio-controls"><button id="btn-speak-normal" class="audio-btn">🔊 ぜんぶ きく</button></div>` : ""}
      `;
      answerArea = `
        <div class="choices-list">
          ${q.choices.map((ch, idx) => {
            const elim = s.eliminatedChoices.includes(idx);
            let cls = elim ? "eliminated" : "";
            if (s.answered) {
              if (idx === q.answer) cls = "is-correct";
              else if (idx === s.selectedChoice) cls = "is-wrong";
            }
            return `<button class="choice-btn ${cls}" data-choice="${idx}" ${s.answered || elim ? "disabled" : ""}><span class="choice-num">${numLabels[idx]}</span><span>${esc(ch)}</span></button>`;
          }).join("")}
        </div>
      `;
    } else if (q.type === "reorder") {
      const zoneCls = s.answered ? (s.isCorrect ? "correct" : "wrong") : "";
      questionBody = `
        <div style="font-size:12px;font-weight:800;color:var(--purple-dark);">ブロックを じゅんばんに タップしよう！</div>
        <div style="font-size:17px;font-weight:900;line-height:1.4;">「${esc(q.ja)}」</div>
        <div class="reorder-answer-zone ${zoneCls}">
          ${s.reorderSelected.length === 0
            ? `<span style="font-size:12.5px;font-weight:700;color:var(--text-muted);">したの カードを タップ！</span>`
            : s.reorderSelected.map((tileIdx, pos) => `<button class="word-tile placed" data-reorder-remove="${pos}" ${s.answered ? "disabled" : ""}>${esc(q.tiles[tileIdx].word)}</button>`).join("") + `<span style="font-size:19px;font-weight:900;">${esc(q.endMark)}</span>`
          }
        </div>
        ${s.answered && !s.isCorrect ? `<div class="ja-hint" style="background:var(--green-soft);color:var(--green-dark);">せいかい：<strong>${esc(q.words.join(" ") + q.endMark)}</strong></div>` : ""}
        ${s.answered ? `<div class="audio-controls"><button id="btn-speak-normal" class="audio-btn">🔊 よみあげる</button></div>` : ""}
      `;
      answerArea = `
        <div class="word-bank">
          ${q.tiles.map((t, idx) => {
            const used = s.reorderSelected.includes(idx);
            return `<button class="word-tile ${used ? "used" : ""}" data-reorder-pick="${idx}" ${s.answered || used ? "disabled" : ""}>${esc(t.word)}</button>`;
          }).join("")}
        </div>
        ${!s.answered ? `
          <div class="reorder-actions">
            <button id="btn-reorder-clear" class="btn-3d btn-white" ${s.reorderSelected.length === 0 ? "disabled" : ""}>やりなおし</button>
            <button id="btn-reorder-submit" class="btn-3d btn-purple" ${s.reorderSelected.length !== q.words.length ? "disabled" : ""}>こうげき！⚔️</button>
          </div>
        ` : ""}
      `;
    } else if (q.type === "listening") {
      questionBody = `
        <div style="font-size:13px;font-weight:800;color:var(--text-sub);">${esc(q.questionJa)}</div>
        <button id="btn-listen-play" class="big-play-btn ${s.isSpeaking ? "playing" : ""}">${s.isSpeaking ? "🎵" : "🔊"}</button>
        <div class="audio-controls">
          <button id="btn-listen-again" class="audio-btn">🔊 もういちど</button>
          <button id="btn-listen-slow" class="audio-btn slow">🐢 ゆっくり</button>
          <button id="btn-listen-hint" class="audio-btn hint">${s.showScriptHint ? "🙈 かくす" : "👀 えいごを見る"}</button>
        </div>
        ${(s.showScriptHint || s.answered) ? `
          <div class="script-reveal">
            ${q.audioLines.map((l) => `<div><strong>${esc(l.speaker)}:</strong> ${esc(l.text)}</div>`).join("")}
            ${s.answered ? `<div style="margin-top:5px;color:var(--text-sub);font-size:12px;">和訳：${esc(q.scriptJa)}</div>` : ""}
          </div>
        ` : ""}
      `;
      answerArea = `
        <div class="choices-list">
          ${q.choices.map((ch, idx) => {
            const elim = s.eliminatedChoices.includes(idx);
            let cls = elim ? "eliminated" : "";
            if (s.answered) {
              if (idx === q.answer) cls = "is-correct";
              else if (idx === s.selectedChoice) cls = "is-wrong";
            }
            return `<button class="choice-btn ${cls}" data-choice="${idx}" ${s.answered || elim ? "disabled" : ""}><span class="choice-num">${numLabels[idx]}</span><span>${esc(ch)}</span></button>`;
          }).join("")}
        </div>
      `;
    }

    const feedbackHtml = s.answered ? `
      <div class="feedback-panel ${s.isCorrect ? "correct" : "wrong"}">
        <div class="feedback-title">
          ${s.isCorrect
            ? `💥 ${s.lastCrit ? "クリティカルヒット！" : "こうげき せいこう！"} (-${s.lastDmg} ダメージ)`
            : "🛡️ モンスターの はんげき！つぎは きめよう！"}
        </div>
        <div class="feedback-explain">${esc(q.explain)}</div>
        ${q.type === "vocab" ? `
          <div class="feedback-example">
            <div><div style="font-weight:800;color:var(--text);">${esc(q.exEn)}</div><div style="font-size:11.5px;">${esc(q.exJa)}</div></div>
            <button id="btn-speak-example" class="icon-btn">🔊</button>
          </div>
        ` : ""}
        <button id="btn-next-q" class="btn-3d ${s.isCorrect ? "btn-green" : "btn-orange"}">
          ${s.idx + 1 < s.questions.length ? "つぎの ターンへ ▶" : "バトル けっかを みる！ 🏆"}
        </button>
      </div>
    ` : "";

    return `
      <div class="game-hud">
        <button id="btn-exit-game" class="icon-btn" aria-label="もどる">✕</button>
        <div class="progress-track"><div class="progress-fill" style="width:${progressPct}%"></div></div>
        <div class="hud-counter">${s.idx + 1} / ${s.questions.length}</div>
      </div>

      <section class="battle-arena ${s.skillActive ? "fever-bg" : ""} ${s.arenaShake ? "shake" : ""}">
        <div class="battle-fighters">
          <div class="fighter-side">
            ${renderOwlAvatar(false)}
            <div class="fighter-name">ホーくん HP ${s.playerHp}</div>
            <div class="hp-bar-wrap"><div class="hp-bar-fill player" style="width:${playerHpPct}%"></div></div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:center;gap:2px;">
            <span style="font-size:19px;font-weight:900;color:var(--orange-dark);">VS</span>
            <span style="font-size:10px;font-weight:900;background:#FFFFFF;padding:2px 6px;border-radius:99px;border:1px solid var(--border);">${(s.diff || getBossDiff()).emoji} ${esc((s.diff || getBossDiff()).label)}</span>
          </div>
          <div class="fighter-side">
            <img class="monster-img ${s.monsterHit ? "hit" : ""}" src="${monsterSrc}" alt="${esc(s.boss.name)}" />
            ${s.lastDmg ? `<div class="damage-pop ${s.lastCrit ? "crit" : ""}">${s.lastCrit ? "CRIT! " : ""}-${s.lastDmg}</div>` : ""}
            <div class="fighter-name">${esc(s.boss.name)}</div>
            <div style="font-size:10px;font-weight:800;color:var(--red-dark);">HP ${s.boss.hp} / ${s.boss.maxHp}</div>
            <div class="hp-bar-wrap"><div class="hp-bar-fill enemy" style="width:${enemyHpPct}%"></div></div>
          </div>
        </div>
        <div class="skill-bar-row">
          <div style="flex:1;">
            <div style="font-size:10.5px;font-weight:900;color:var(--text-sub);margin-bottom:3px;">
              🌟 ひっさつゲージ ${s.skillActive ? "はつどうちゅう!! (ダメージ2倍)" : `${s.skillCharge}%`}
            </div>
            <div class="mission-track"><div class="mission-fill" style="width:${s.skillActive ? 100 : s.skillCharge}%;background:linear-gradient(90deg,#F59E0B,#EC4899);"></div></div>
          </div>
          <button id="btn-star-skill" class="skill-btn ${s.skillCharge >= 100 && !s.answered ? "ready" : ""}" ${s.skillCharge < 100 || s.answered || s.skillActive ? "disabled" : ""}>
            🌟 スターバースト
          </button>
        </div>
      </section>

      <div class="combo-strip">
        <span class="mode-pill">${esc(s.title)}</span>
        ${s.combo >= 2 ? `<span class="combo-badge">🔥 ${s.combo} COMBO!</span>` : `<span style="font-size:11.5px;font-weight:800;color:var(--gold-dark);">🪙 +${s.earnedCoins}</span>`}
      </div>

      <div class="question-card">${questionBody}</div>
      ${answerArea}
      ${feedbackHtml}
    `;
  }

  // --- バブルアクション画面 ---
  function renderBubbleScreen() {
    return `
      <div class="game-hud">
        <button id="btn-exit-game" class="icon-btn">✕</button>
        <div style="font-size:15px;font-weight:900;flex:1;">🫧 えいご バブルポップ</div>
      </div>
      <div id="bubble-hud-strip" style="display:flex;justify-content:space-between;gap:5px;flex-wrap:wrap;">
        <span class="stat-chip">⏱️ 45秒</span>
        <span class="stat-chip stars">🏆 0</span>
        <span class="stat-chip coins">🪙 +0</span>
        <span class="stat-chip">❤️❤️❤️</span>
      </div>
      <div id="bubble-target-box" class="bubble-prompt-bar">
        <div style="font-size:14px;font-weight:800;">じゅんびちゅう...</div>
      </div>
      <div class="bubble-canvas-wrap">
        <canvas id="bubble-canvas"></canvas>
      </div>
      <div style="text-align:center;font-size:12px;font-weight:700;color:var(--text-sub);">
        💡 正解のえいたんごのアワを ゆびで タップして わろう！🌟は ボーナスコイン！
      </div>
    `;
  }

  // --- 🦎 カメレオン・キャッチ画面 ---
  function renderChameleonScreen() {
    return `
      <div class="game-hud">
        <button id="btn-exit-game" class="icon-btn">✕</button>
        <div style="font-size:15px;font-weight:900;flex:1;">🦎 えいご カメレオン・キャッチ</div>
        <span class="stat-chip coins">🪙 ${getCoinMult()}倍</span>
      </div>
      <div id="chameleon-hud-strip" style="display:flex;justify-content:space-between;gap:5px;flex-wrap:wrap;">
        <span class="stat-chip">⏱️ 50秒</span>
        <span class="stat-chip stars">🏆 0</span>
        <span class="stat-chip coins">🪙 +0</span>
        <span class="stat-chip">❤️❤️❤️</span>
      </div>
      <div id="chameleon-target-box" class="bubble-prompt-bar" style="border-color:#86EFAC;background:#F0FDF4;">
        <div style="font-size:14px;font-weight:800;">ジャングルへ むかっています...</div>
      </div>
      <div class="bubble-canvas-wrap" style="border-color:#4ADE80;background:#DCFCE7;">
        <canvas id="chameleon-canvas"></canvas>
      </div>
      <div style="text-align:center;font-size:12px;font-weight:700;color:var(--text-sub);">
        💡 とびまわるムシを タップすると シタが ビヨーン！🪲ゴールドムシも ねらおう！
      </div>
    `;
  }

  // --- 60秒スピードサバイバル画面 ---
  function renderSpeedScreen() {
    const sp = ui.speedState;
    const q = sp.q;
    const isFever = Date.now() < sp.feverUntil;
    return `
      <div class="game-hud">
        <button id="btn-exit-game" class="icon-btn">✕</button>
        <div class="progress-track">
          <div id="speed-timer-bar" class="progress-fill" style="width:${(sp.timeLeft / 60) * 100}%;background:${sp.timeLeft <= 10 ? "var(--red)" : "linear-gradient(90deg,#F59E0B,#EF4444)"};"></div>
        </div>
        <div id="speed-timer-num" class="hud-counter">${sp.timeLeft}秒</div>
      </div>

      <div class="combo-strip">
        <span class="stat-chip stars">🏆 ${sp.score}てん (${sp.correct}もん)</span>
        ${isFever ? `<span class="combo-badge">🔥 FEVER 2倍!!</span>` : sp.combo >= 2 ? `<span class="combo-badge">⚡ ${sp.combo} COMBO</span>` : ""}
      </div>

      <div class="question-card" style="${isFever ? "background:linear-gradient(135deg,#FEF9C3,#FFEDD5);border-color:#F59E0B;" : ""}">
        ${q.type === "vocab" ? (
          q.subMode === "ja2en"
            ? `<div class="vocab-emoji">${q.emoji}</div><div class="vocab-word" style="font-size:24px;">${esc(q.ja)}</div>`
            : `<div class="vocab-emoji">${q.emoji}</div><div class="vocab-word">${esc(q.en)}</div>`
        ) : `
          <div class="dialog-box">
            ${q.speakerA ? `<div class="dialog-line">${esc(q.speakerA)}</div>` : ""}
            <div class="dialog-line prompt-line">${esc(q.prompt)}</div>
          </div>
          <div class="ja-hint">💡 ${esc(q.ja)}</div>
        `}
      </div>

      <div class="${q.type === "vocab" ? "choices-grid-2" : "choices-list"}">
        ${q.choices.map((ch, idx) => `<button class="choice-btn" data-speed-choice="${idx}">${esc(ch)}</button>`).join("")}
      </div>
    `;
  }

  // --- リザルト画面 ---
  function renderResultScreen() {
    const r = ui.lastResult;
    const isAction = r.kind === "bubble" || r.kind === "speed" || r.kind === "chameleon";
    const headline = isAction
      ? `ランク ${r.rank}！すごいぞ！！`
      : r.pct === 100
      ? "パーフェクト しょうり！！"
      : r.bossDefeated
      ? `🎉 ${r.bossName}を たおした！`
      : "おつかれさま！もう1かい いどもう！";

    return `
      <section class="result-card">
        ${r.kind === "chameleon"
          ? `<img class="owl-img" style="width:124px;height:124px;border-radius:26px;" src="${ASSETS.chameleonHero}" alt="カメレオン" />`
          : renderOwlAvatar(true)}
        <div class="result-stars">${"⭐".repeat(r.starsEarned)}${"☆".repeat(3 - r.starsEarned)}</div>
        <h1 class="result-title">${esc(headline)}</h1>
        ${r.isNewBest ? `<div class="result-pass-badge">🏆 NEW RECORD！ハイスコアこうしん！</div>` : ""}
        ${r.isMock ? `<div class="result-pass-badge">${r.pct >= 60 ? "🎓 えいけん5きゅう もし ごうかく！" : "あとすこし！60%いじょうで ごうかく！"}</div>` : ""}

        <div class="result-stats">
          <div class="result-stat-box">
            <div class="result-stat-val">${isAction ? r.score : `${r.correctCount}/${r.total}`}</div>
            <div class="result-stat-lbl">${isAction ? "スコア" : `せいかい(${r.pct}%)`}</div>
          </div>
          <div class="result-stat-box">
            <div class="result-stat-val" style="color:var(--gold-dark);">+${r.earnedCoins}🪙</div>
            <div class="result-stat-lbl">ゲットコイン</div>
          </div>
          <div class="result-stat-box">
            <div class="result-stat-val">+${r.earnedXp}</div>
            <div class="result-stat-lbl">ゲット XP</div>
          </div>
        </div>

        ${r.graduatedCount > 0 ? `<div style="width:100%;background:var(--green-soft);color:var(--green-dark);padding:9px;border-radius:12px;font-size:12.5px;font-weight:800;">✨ にがてを ${r.graduatedCount}もん コクフク！</div>` : ""}
        ${r.missionCoins > 0 ? `<div style="width:100%;background:var(--gold-soft);color:var(--gold-dark);padding:9px;border-radius:12px;font-size:12.5px;font-weight:800;">🎯 デイリーミッション ボーナス +${r.missionCoins}🪙！</div>` : ""}

        <div style="width:100%;display:flex;flex-direction:column;gap:9px;margin-top:4px;">
          <button id="btn-retry-last" class="btn-3d btn-orange">🔄 もういちど あそぶ</button>
          <button id="btn-result-gacha" class="btn-3d btn-gold">🎁 コインで ガチャを まわす (🪙 ${save.coins})</button>
          <button id="btn-result-home" class="btn-3d btn-white">🗺️ ぼうけんへ もどる</button>
        </div>
      </section>
    `;
  }

  function renderBottomNav() {
    const achCount = getClaimableAchievementCount();
    const items = [
      { id: "adventure", ico: "🗺️", label: "ぼうけん" },
      { id: "action", ico: "⚡", label: "アクション", badge: save.wrongIds.length || 0 },
      { id: "gacha", ico: "🎁", label: "ガチャ", badge: save.coins >= 100 ? "!" : 0 },
      { id: "shop", ico: "🎩", label: "ショップ", badge: achCount || 0 },
      { id: "settings", ico: "📊", label: "レポート" }
    ];
    return `
      <nav class="bottom-nav">
        ${items.map((it) => `
          <button class="nav-item ${ui.tab === it.id ? "active" : ""}" data-nav="${it.id}">
            <span class="nav-ico">${it.ico}</span>
            <span>${it.label}</span>
            ${it.badge ? `<span class="nav-badge">${it.badge}</span>` : ""}
          </button>
        `).join("")}
      </nav>
    `;
  }

  function renderModals() {
    if (ui.balanceModal) {
      return `
        <div class="modal-backdrop" id="modal-close-bg">
          <div class="modal-card" style="text-align:left;align-items:stretch;">
            <div style="font-size:17px;font-weight:900;text-align:center;">⚖️ ボスの つよさ・コイン量</div>
            ${renderBalanceControlsInner()}
            <button id="btn-modal-ok" class="btn-3d btn-orange" style="margin-top:6px;">これで けってい！</button>
          </div>
        </div>
      `;
    }
    if (ui.gachaResultCards) {
      return `
        <div class="modal-backdrop" id="modal-close-bg">
          <div class="modal-card">
            <div style="font-size:18px;font-weight:900;">🎉 おたから カード ゲット！</div>
            <div style="width:100%;display:flex;flex-direction:column;gap:8px;">
              ${ui.gachaResultCards.map((c) => `
                <div class="gacha-card-tile r-${c.rarity}" style="flex-direction:row;text-align:left;padding:10px 12px;gap:10px;">
                  <div style="font-size:34px;">${c.emoji}</div>
                  <div style="flex:1;min-width:0;">
                    <div style="display:flex;align-items:center;gap:5px;">
                      <span class="rarity-pill r-${c.rarity}">${c.rarity}</span>
                      <span style="font-size:13px;font-weight:900;">${esc(c.name)}</span>
                      ${c.isNew ? `<span style="font-size:10px;font-weight:900;color:var(--red);">NEW!</span>` : `<span style="font-size:10px;font-weight:800;color:var(--gold-dark);">+コイン還元</span>`}
                    </div>
                    <div style="font-size:12.5px;font-weight:800;color:var(--blue-dark);margin-top:2px;">${esc(c.en)}</div>
                    <div style="font-size:11px;font-weight:700;color:var(--text-sub);">${esc(c.ja)}</div>
                  </div>
                </div>
              `).join("")}
            </div>
            <button id="btn-modal-ok" class="btn-3d btn-orange" style="margin-top:6px;">やったね！</button>
          </div>
        </div>
      `;
    }
    if (ui.modalCard) {
      const c = ui.modalCard;
      const owned = save.ownedCards.includes(c.id);
      return `
        <div class="modal-backdrop" id="modal-close-bg">
          <div class="modal-card">
            <span class="rarity-pill r-${c.rarity}" style="font-size:12px;padding:3px 10px;">${c.rarity}</span>
            <div style="font-size:60px;${owned ? "" : "filter:grayscale(1) opacity(0.3);"}">${c.emoji}</div>
            <div style="font-size:19px;font-weight:900;">${owned ? esc(c.name) : "まだ もっていない カード"}</div>
            ${owned ? `
              <div style="background:var(--blue-soft);padding:10px 12px;border-radius:14px;width:100%;">
                <div style="font-size:16px;font-weight:900;color:var(--blue-dark);">${esc(c.en)}</div>
                <div style="font-size:12.5px;font-weight:700;color:var(--text-sub);margin-top:3px;">${esc(c.ja)}</div>
              </div>
              <button id="btn-card-speak" class="audio-btn">🔊 フレーズを きく</button>
            ` : `<div style="font-size:13px;font-weight:700;color:var(--text-sub);">おたからガチャを まわして てにいれよう！</div>`}
            <button id="btn-modal-ok" class="btn-3d btn-orange" style="margin-top:4px;">とじる</button>
          </div>
        </div>
      `;
    }
    if (ui.confirmReset) {
      return `
        <div class="modal-backdrop" id="modal-close-bg">
          <div class="modal-card">
            <div style="font-size:44px;">⚠️</div>
            <div style="font-size:18px;font-weight:900;">データを リセットしますか？</div>
            <div style="font-size:13px;font-weight:700;color:var(--text-sub);">レベル・コイン・カード・そうびが すべて さいしょに もどります。</div>
            <div style="width:100%;display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <button id="btn-reset-cancel" class="btn-3d btn-white">やめる</button>
              <button id="btn-reset-confirm" class="btn-3d btn-orange" style="background:var(--red);box-shadow:0 5px 0 var(--red-dark);">リセット</button>
            </div>
          </div>
        </div>
      `;
    }
    return "";
  }

  function render() {
    const root = document.getElementById("app");
    if (!root) return;
    let body = "";
    if (ui.screen === "game") body = renderGameScreen();
    else if (ui.screen === "bubble") body = renderBubbleScreen();
    else if (ui.screen === "chameleon") body = renderChameleonScreen();
    else if (ui.screen === "speed") body = renderSpeedScreen();
    else if (ui.screen === "result") body = renderResultScreen();
    else {
      if (ui.tab === "adventure") body = renderAdventureTab();
      else if (ui.tab === "action") body = renderActionTab();
      else if (ui.tab === "gacha") body = renderGachaTab();
      else if (ui.tab === "shop") body = renderShopTab();
      else if (ui.tab === "settings") body = renderSettingsTab();
    }

    root.innerHTML = `
      ${renderTopBar()}
      <main class="main-content ${ui.screen !== "tabs" ? "in-game" : ""}">${body}</main>
      ${ui.screen === "tabs" ? renderBottomNav() : ""}
      ${renderModals()}
    `;
    bindEvents();
  }

  function bindEvents() {
    const sfxBtn = document.getElementById("btn-toggle-sfx");
    if (sfxBtn) sfxBtn.onclick = () => {
      save.settings.sfx = !save.settings.sfx;
      SOUND.sfxEnabled = save.settings.sfx;
      if (save.settings.sfx) SOUND.pop();
      persistSave();
      render();
    };

    document.querySelectorAll("[data-nav]").forEach((el) => {
      el.onclick = () => {
        stopAllTimers();
        SOUND.tap();
        ui.tab = el.getAttribute("data-nav");
        ui.screen = "tabs";
        render();
        window.scrollTo({ top: 0, behavior: "instant" });
      };
    });

    document.querySelectorAll("[data-island]").forEach((el) => {
      el.onclick = () => {
        SOUND.pop();
        ui.selectedIsland = el.getAttribute("data-island");
        render();
      };
    });

    document.querySelectorAll("[data-start-stage]").forEach((el) => {
      el.onclick = () => startStage(el.getAttribute("data-start-stage"));
    });

    const openBal = document.getElementById("btn-open-balance");
    if (openBal) openBal.onclick = () => { SOUND.tap(); ui.balanceModal = true; render(); };

    const homeCham = document.getElementById("btn-home-chameleon");
    if (homeCham) homeCham.onclick = startChameleonAction;
    const bCham = document.getElementById("btn-start-chameleon");
    if (bCham) bCham.onclick = startChameleonAction;
    const bBubble = document.getElementById("btn-start-bubble");
    if (bBubble) bBubble.onclick = startBubbleAction;
    const bSpeed = document.getElementById("btn-start-speed");
    if (bSpeed) bSpeed.onclick = startSpeedAttack;
    const bMock = document.getElementById("btn-start-mock");
    if (bMock) bMock.onclick = () => startMockExam(false);
    const bGrand = document.getElementById("btn-start-grand");
    if (bGrand) bGrand.onclick = () => startMockExam(true);
    const bRev = document.getElementById("btn-start-review");
    if (bRev) bRev.onclick = startReviewMode;

    // ボス強さ・コイン倍率調整
    document.querySelectorAll("[data-boss-diff]").forEach((el) => {
      el.onclick = () => {
        SOUND.pop();
        save.settings.bossDifficulty = el.getAttribute("data-boss-diff");
        persistSave();
        render();
      };
    });
    document.querySelectorAll("[data-coin-mult]").forEach((el) => {
      el.onclick = () => {
        SOUND.coin();
        save.settings.coinMultiplier = Number(el.getAttribute("data-coin-mult")) || 1;
        persistSave();
        render();
      };
    });

    // ガチャ
    document.querySelectorAll("[data-gacha-tab]").forEach((el) => {
      el.onclick = () => { SOUND.tap(); ui.gachaSubTab = el.getAttribute("data-gacha-tab"); render(); };
    });
    const g1 = document.getElementById("btn-gacha-1");
    if (g1) g1.onclick = () => pullGacha(1);
    const g5 = document.getElementById("btn-gacha-5");
    if (g5) g5.onclick = () => pullGacha(5);
    document.querySelectorAll("[data-card-id]").forEach((el) => {
      el.onclick = () => {
        SOUND.tap();
        ui.modalCard = META.gachaCards.find((c) => c.id === el.getAttribute("data-card-id")) || null;
        render();
      };
    });

    // ショップ＆じっせき
    document.querySelectorAll("[data-shop-sub]").forEach((el) => {
      el.onclick = () => { SOUND.tap(); ui.shopSubTab = el.getAttribute("data-shop-sub"); render(); };
    });
    document.querySelectorAll("[data-shop-slot]").forEach((el) => {
      el.onclick = () => { SOUND.tap(); ui.shopSlot = el.getAttribute("data-shop-slot"); render(); };
    });
    document.querySelectorAll("[data-buy-item]").forEach((el) => {
      el.onclick = () => {
        const it = getShopItem(el.getAttribute("data-buy-item"));
        if (!it || save.coins < it.price) return;
        SOUND.unlock();
        save.coins -= it.price;
        if (!save.ownedShop.includes(it.id)) save.ownedShop.push(it.id);
        save.equipped[it.slot] = it.id;
        SOUND.coin();
        persistSave();
        render();
      };
    });
    document.querySelectorAll("[data-equip-item]").forEach((el) => {
      el.onclick = () => {
        const it = getShopItem(el.getAttribute("data-equip-item"));
        if (!it) return;
        SOUND.pop();
        save.equipped[it.slot] = it.id;
        persistSave();
        render();
      };
    });
    document.querySelectorAll("[data-claim-ach]").forEach((el) => {
      el.onclick = () => {
        const id = el.getAttribute("data-claim-ach");
        const a = META.achievements.find((x) => x.id === id);
        if (!a || save.claimedAchievements.includes(id) || !a.check(save)) return;
        SOUND.unlock();
        save.claimedAchievements.push(id);
        save.coins += Math.round(a.reward * getCoinMult());
        SOUND.coin();
        persistSave();
        render();
      };
    });

    // ゲーム中共通
    const exitBtn = document.getElementById("btn-exit-game");
    if (exitBtn) exitBtn.onclick = () => {
      stopAllTimers();
      SOUND.tap();
      ui.screen = "tabs";
      ui.session = null;
      ui.speedState = null;
      render();
    };

    const starSkill = document.getElementById("btn-star-skill");
    if (starSkill) starSkill.onclick = activateStarSkill;

    document.querySelectorAll("[data-choice]").forEach((el) => {
      el.onclick = () => {
        const s = ui.session;
        if (!s || s.answered) return;
        SOUND.unlock();
        const idx = Number(el.getAttribute("data-choice"));
        s.selectedChoice = idx;
        recordRpgAnswer(s.questions[s.idx], idx === s.questions[s.idx].answer);
      };
    });

    document.querySelectorAll("[data-speed-choice]").forEach((el) => {
      el.onclick = () => handleSpeedChoice(Number(el.getAttribute("data-speed-choice")));
    });

    document.querySelectorAll("[data-reorder-pick]").forEach((el) => {
      el.onclick = () => {
        const s = ui.session;
        if (!s || s.answered) return;
        const idx = Number(el.getAttribute("data-reorder-pick"));
        if (s.reorderSelected.includes(idx)) return;
        SOUND.tap();
        s.reorderSelected.push(idx);
        render();
      };
    });
    document.querySelectorAll("[data-reorder-remove]").forEach((el) => {
      el.onclick = () => {
        const s = ui.session;
        if (!s || s.answered) return;
        SOUND.tap();
        s.reorderSelected.splice(Number(el.getAttribute("data-reorder-remove")), 1);
        render();
      };
    });
    const rClear = document.getElementById("btn-reorder-clear");
    if (rClear) rClear.onclick = () => { SOUND.tap(); ui.session.reorderSelected = []; render(); };
    const rSub = document.getElementById("btn-reorder-submit");
    if (rSub) rSub.onclick = () => {
      const s = ui.session;
      const q = s.questions[s.idx];
      const built = s.reorderSelected.map((i) => q.tiles[i].word).join(" ");
      recordRpgAnswer(q, built === q.words.join(" "));
    };

    const spN = document.getElementById("btn-speak-normal");
    if (spN) spN.onclick = () => { const q = ui.session?.questions[ui.session.idx]; if (q?.speakText) SOUND.speak(q.speakText, { rate: 0.92, force: true }); };
    const spS = document.getElementById("btn-speak-slow");
    if (spS) spS.onclick = () => { const q = ui.session?.questions[ui.session.idx]; if (q?.speakText) SOUND.speak(q.speakText, { rate: 0.68, force: true }); };
    const spE = document.getElementById("btn-speak-example");
    if (spE) spE.onclick = () => { const q = ui.session?.questions[ui.session.idx]; if (q?.exEn) SOUND.speak(q.exEn, { rate: 0.9, force: true }); };

    const lPlay = document.getElementById("btn-listen-play");
    if (lPlay) lPlay.onclick = () => playListeningAudio(0.9);
    const lAg = document.getElementById("btn-listen-again");
    if (lAg) lAg.onclick = () => playListeningAudio(0.9);
    const lSl = document.getElementById("btn-listen-slow");
    if (lSl) lSl.onclick = () => playListeningAudio(0.7);
    const lHi = document.getElementById("btn-listen-hint");
    if (lHi) lHi.onclick = () => { SOUND.tap(); ui.session.showScriptHint = !ui.session.showScriptHint; render(); };

    const nextQ = document.getElementById("btn-next-q");
    if (nextQ) nextQ.onclick = nextRpgQuestion;

    // リザルト
    const retryBtn = document.getElementById("btn-retry-last");
    if (retryBtn) retryBtn.onclick = () => {
      const r = ui.lastResult;
      if (!r) return;
      if (r.kind === "chameleon") startChameleonAction();
      else if (r.kind === "bubble") startBubbleAction();
      else if (r.kind === "speed") startSpeedAttack();
      else if (r.isMock) startMockExam(r.isGrandMock);
      else if (r.isReview) { if (save.wrongIds.length) startReviewMode(); else { ui.screen = "tabs"; render(); } }
      else startStage(r.stageId);
    };
    const rGacha = document.getElementById("btn-result-gacha");
    if (rGacha) rGacha.onclick = () => { SOUND.pop(); ui.screen = "tabs"; ui.tab = "gacha"; ui.gachaSubTab = "pull"; render(); };
    const rHome = document.getElementById("btn-result-home");
    if (rHome) rHome.onclick = () => { SOUND.tap(); ui.screen = "tabs"; ui.tab = "adventure"; render(); };

    // モーダル
    const cSpeak = document.getElementById("btn-card-speak");
    if (cSpeak && ui.modalCard) cSpeak.onclick = () => SOUND.speak(ui.modalCard.en, { rate: 0.9, force: true });
    const mOk = document.getElementById("btn-modal-ok");
    if (mOk) mOk.onclick = () => { SOUND.tap(); ui.modalCard = null; ui.gachaResultCards = null; ui.balanceModal = false; render(); };
    const mBg = document.getElementById("modal-close-bg");
    if (mBg) mBg.onclick = (e) => { if (e.target === mBg) { ui.modalCard = null; ui.gachaResultCards = null; ui.balanceModal = false; ui.confirmReset = false; render(); } };

    // 設定
    const setSfx = document.getElementById("set-sfx");
    if (setSfx) setSfx.onclick = () => { save.settings.sfx = !save.settings.sfx; SOUND.sfxEnabled = save.settings.sfx; persistSave(); render(); };
    const setTts = document.getElementById("set-tts");
    if (setTts) setTts.onclick = () => { save.settings.tts = !save.settings.tts; SOUND.ttsEnabled = save.settings.tts; persistSave(); render(); };
    document.querySelectorAll("[data-qcount]").forEach((el) => {
      el.onclick = () => { SOUND.tap(); save.settings.questionsPerRun = Number(el.getAttribute("data-qcount")); persistSave(); render(); };
    });
    const rAsk = document.getElementById("btn-reset-ask");
    if (rAsk) rAsk.onclick = () => { ui.confirmReset = true; render(); };
    const rCan = document.getElementById("btn-reset-cancel");
    if (rCan) rCan.onclick = () => { ui.confirmReset = false; render(); };
    const rConf = document.getElementById("btn-reset-confirm");
    if (rConf) rConf.onclick = () => { save = defaultState(); persistSave(); ui.confirmReset = false; ui.tab = "adventure"; ui.screen = "tabs"; render(); };
  }

  render();
})();
