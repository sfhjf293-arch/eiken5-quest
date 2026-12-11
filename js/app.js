// えいけん5きゅう クエスト — メインアプリケーション
(function () {
  const STORAGE_KEY = "eiken5_quest_save_v1";
  const DATA = window.EIKEN5_DATA;
  const SOUND = window.SoundEngine;
  const ASSETS = window.EIKEN5_ASSETS || { appIcon: "", mascotCheer: "" };

  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function defaultState() {
    return {
      xp: 0,
      stars: 0,
      streakDays: 1,
      lastStudyDate: getTodayKey(),
      totalSolved: 0,
      totalCorrect: 0,
      bestCombo: 0,
      mockPassed: 0,
      perfectClears: 0,
      stageRecords: {}, // stageId -> { stars: 1..3, bestPct: 0..100, cleared: true }
      wrongIds: [], // ["vocab:vocab_1:v001", ...]
      unlockedBadges: [],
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
        listeningPlayed: 0,
        claimed: {}
      },
      settings: {
        sfx: true,
        tts: true,
        questionsPerRun: 5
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
        categoryStats: { ...base.categoryStats, ...(parsed.categoryStats || {}) },
        settings: { ...base.settings, ...(parsed.settings || {}) },
        daily: parsed.daily && parsed.daily.date === getTodayKey() ? parsed.daily : base.daily
      };
      // 連続学習日の更新チェック
      const today = getTodayKey();
      if (merged.lastStudyDate !== today) {
        const prev = new Date(merged.lastStudyDate + "T00:00:00");
        const now = new Date(today + "T00:00:00");
        const diffDays = Math.round((now - prev) / 86400000);
        if (diffDays === 1) {
          merged.streakDays = (merged.streakDays || 1) + 1;
        } else if (diffDays > 1) {
          merged.streakDays = 1;
        }
        merged.lastStudyDate = today;
      }
      return merged;
    } catch (e) {
      return base;
    }
  }

  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch (e) {}
  }

  let save = loadSave();
  SOUND.sfxEnabled = save.settings.sfx;
  SOUND.ttsEnabled = save.settings.tts;

  // UI状態
  const ui = {
    tab: "home", // home | stages | review | collection | settings
    stageCategory: "vocab", // vocab | grammar | reorder | listening
    screen: "tabs", // tabs | game | result
    modalBadge: null,
    confirmReset: false,
    session: null,
    lastResult: null
  };

  // --- ユーティリティ ---
  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getRankInfo(xp) {
    let current = DATA.ranks[0];
    let next = DATA.ranks[1] || null;
    for (let i = 0; i < DATA.ranks.length; i++) {
      if (xp >= DATA.ranks[i].xp) {
        current = DATA.ranks[i];
        next = DATA.ranks[i + 1] || null;
      }
    }
    const pct = next
      ? Math.min(100, Math.round(((xp - current.xp) / (next.xp - current.xp)) * 100))
      : 100;
    return { current, next, pct };
  }

  function getDailyMissions() {
    return [
      { id: "m_solve5", label: "きょう 5もん とこう", cur: save.daily.solved, goal: 5, rewardXp: 30 },
      { id: "m_combo3", label: "3もん れんぞく せいかい", cur: save.daily.bestCombo, goal: 3, rewardXp: 30 },
      { id: "m_listen1", label: "リスニングを 1もん やろう", cur: save.daily.listeningPlayed, goal: 1, rewardXp: 40 }
    ];
  }

  function checkAndClaimMissions() {
    let bonus = 0;
    getDailyMissions().forEach((m) => {
      if (m.cur >= m.goal && !save.daily.claimed[m.id]) {
        save.daily.claimed[m.id] = true;
        save.xp += m.rewardXp;
        bonus += m.rewardXp;
      }
    });
    return bonus;
  }

  function evaluateNewBadges() {
    const clearedStageIds = Object.keys(save.stageRecords).filter((k) => save.stageRecords[k]?.cleared);
    const newlyUnlocked = [];
    DATA.collectionItems.forEach((item) => {
      if (save.unlockedBadges.includes(item.id)) return;
      let ok = false;
      if (item.unlockType === "totalSolved") ok = save.totalSolved >= item.value;
      if (item.unlockType === "stagesCleared") ok = clearedStageIds.length >= item.value;
      if (item.unlockType === "bestStreak") ok = save.bestCombo >= item.value;
      if (item.unlockType === "stageId") ok = clearedStageIds.includes(item.value);
      if (item.unlockType === "mockPassed") ok = save.mockPassed >= item.value;
      if (item.unlockType === "perfectClear") ok = save.perfectClears >= item.value;
      if (ok) {
        save.unlockedBadges.push(item.id);
        newlyUnlocked.push(item);
      }
    });
    return newlyUnlocked;
  }

  // --- 問題ビルダー ---
  const allVocabWords = DATA.vocabStages.flatMap((s) => s.words.map((w) => ({ ...w, stageId: s.id })));

  function buildVocabQuestion(wordObj, stageId) {
    const pool = allVocabWords.filter((w) => w.id !== wordObj.id && w.ja !== wordObj.ja);
    const distractors = shuffle(pool).slice(0, 3).map((w) => w.ja);
    const choices = shuffle([wordObj.ja, ...distractors]);
    return {
      key: `vocab:${stageId}:${wordObj.id}`,
      type: "vocab",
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
    // すでに正解順になっていたらもう一度シャッフル
    if (tiles.map((t) => t.word).join(" ") === q.words.join(" ") && tiles.length > 1) {
      tiles = tiles.reverse();
    }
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
    if (type === "vocab") {
      const st = DATA.vocabStages.find((s) => s.id === stageId);
      const w = st?.words.find((x) => x.id === qid);
      return w ? buildVocabQuestion(w, stageId) : null;
    }
    if (type === "grammar") {
      const st = DATA.grammarStages.find((s) => s.id === stageId);
      const q = st?.questions.find((x) => x.id === qid);
      return q ? buildGrammarQuestion(q, stageId) : null;
    }
    if (type === "reorder") {
      const st = DATA.reorderStages.find((s) => s.id === stageId);
      const q = st?.questions.find((x) => x.id === qid);
      return q ? buildReorderQuestion(q, stageId) : null;
    }
    if (type === "listening") {
      const st = DATA.listeningStages.find((s) => s.id === stageId);
      const q = st?.questions.find((x) => x.id === qid);
      return q ? buildListeningQuestion(q, stageId) : null;
    }
    return null;
  }

  // --- セッション開始 ---
  function startStage(category, stageId) {
    SOUND.unlock();
    SOUND.pop();
    const count = save.settings.questionsPerRun || 5;
    let questions = [];
    let title = "";

    if (category === "vocab") {
      const st = DATA.vocabStages.find((s) => s.id === stageId);
      if (!st) return;
      title = st.title;
      questions = shuffle(st.words).slice(0, count).map((w) => buildVocabQuestion(w, stageId));
    } else if (category === "grammar") {
      const st = DATA.grammarStages.find((s) => s.id === stageId);
      if (!st) return;
      title = st.title;
      questions = shuffle(st.questions).slice(0, count).map((q) => buildGrammarQuestion(q, stageId));
    } else if (category === "reorder") {
      const st = DATA.reorderStages.find((s) => s.id === stageId);
      if (!st) return;
      title = st.title;
      questions = shuffle(st.questions).slice(0, count).map((q) => buildReorderQuestion(q, stageId));
    } else if (category === "listening") {
      const st = DATA.listeningStages.find((s) => s.id === stageId);
      if (!st) return;
      title = st.title;
      questions = shuffle(st.questions).slice(0, count).map((q) => buildListeningQuestion(q, stageId));
    }

    launchSession({
      mode: category,
      stageId,
      title,
      questions,
      isMock: false,
      isReview: false
    });
  }

  function startMockExam() {
    SOUND.unlock();
    SOUND.pop();
    const vPick = shuffle(allVocabWords).slice(0, 3).map((w) => buildVocabQuestion(w, w.stageId));
    const allGram = DATA.grammarStages.flatMap((s) => s.questions.map((q) => ({ q, sid: s.id })));
    const gPick = shuffle(allGram).slice(0, 3).map((x) => buildGrammarQuestion(x.q, x.sid));
    const allReo = DATA.reorderStages.flatMap((s) => s.questions.map((q) => ({ q, sid: s.id })));
    const rPick = shuffle(allReo).slice(0, 2).map((x) => buildReorderQuestion(x.q, x.sid));
    const allLis = DATA.listeningStages.flatMap((s) => s.questions.map((q) => ({ q, sid: s.id })));
    const lPick = shuffle(allLis).slice(0, 2).map((x) => buildListeningQuestion(x.q, x.sid));

    launchSession({
      mode: "mock",
      stageId: "mock_exam",
      title: "ほんばんミニもし (10もん)",
      questions: [...vPick, ...gPick, ...rPick, ...lPick],
      isMock: true,
      isReview: false
    });
  }

  function startReviewMode() {
    SOUND.unlock();
    SOUND.pop();
    const qs = shuffle(save.wrongIds).slice(0, 10).map(findQuestionByKey).filter(Boolean);
    if (!qs.length) return;
    launchSession({
      mode: "review",
      stageId: "review_mode",
      title: "にがて リベンジどうじょう",
      questions: qs,
      isMock: false,
      isReview: true
    });
  }

  function launchSession(config) {
    ui.session = {
      ...config,
      idx: 0,
      correctCount: 0,
      combo: 0,
      maxCombo: 0,
      answered: false,
      isCorrect: false,
      selectedChoice: null,
      reorderSelected: [], // indexes into q.tiles
      showScriptHint: false,
      isSpeaking: false,
      earnedXp: 0,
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
    if (q.type === "vocab" && save.settings.tts) {
      setTimeout(() => SOUND.speak(q.en, { rate: 0.9 }), 180);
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

  // --- 解答処理 ---
  function recordAnswer(q, isCorrect) {
    const s = ui.session;
    s.answered = true;
    s.isCorrect = isCorrect;

    save.totalSolved += 1;
    save.daily.solved += 1;
    if (save.categoryStats[q.type]) {
      save.categoryStats[q.type].solved += 1;
    }
    if (q.type === "listening") {
      save.daily.listeningPlayed += 1;
    }

    if (isCorrect) {
      s.correctCount += 1;
      s.combo += 1;
      if (s.combo > s.maxCombo) s.maxCombo = s.combo;
      if (s.combo > save.bestCombo) save.bestCombo = s.combo;
      if (s.combo > save.daily.bestCombo) save.daily.bestCombo = s.combo;

      save.totalCorrect += 1;
      if (save.categoryStats[q.type]) {
        save.categoryStats[q.type].correct += 1;
      }

      const gain = 12 + Math.min(s.combo - 1, 5) * 3;
      s.earnedXp += gain;
      save.xp += gain;

      // にがてリストから卒業！
      if (save.wrongIds.includes(q.key)) {
        save.wrongIds = save.wrongIds.filter((k) => k !== q.key);
        s.graduatedCount += 1;
      }

      SOUND.correct(s.combo);
      if (q.type === "grammar" || q.type === "reorder") {
        if (save.settings.tts && q.speakText) {
          setTimeout(() => SOUND.speak(q.speakText, { rate: 0.92 }), 380);
        }
      }
    } else {
      s.combo = 0;
      if (!save.wrongIds.includes(q.key)) {
        save.wrongIds.push(q.key);
      }
      SOUND.wrong();
    }

    persistSave();
    render();
  }

  function handleChoiceClick(choiceIdx) {
    const s = ui.session;
    if (!s || s.answered) return;
    SOUND.unlock();
    const q = s.questions[s.idx];
    s.selectedChoice = choiceIdx;
    recordAnswer(q, choiceIdx === q.answer);
  }

  function handleReorderTilePick(tileIdx) {
    const s = ui.session;
    if (!s || s.answered) return;
    SOUND.unlock();
    if (s.reorderSelected.includes(tileIdx)) return;
    SOUND.tap();
    s.reorderSelected.push(tileIdx);
    render();
  }

  function handleReorderRemove(posIdx) {
    const s = ui.session;
    if (!s || s.answered) return;
    SOUND.tap();
    s.reorderSelected.splice(posIdx, 1);
    render();
  }

  function handleReorderClear() {
    const s = ui.session;
    if (!s || s.answered) return;
    SOUND.tap();
    s.reorderSelected = [];
    render();
  }

  function handleReorderSubmit() {
    const s = ui.session;
    if (!s || s.answered) return;
    const q = s.questions[s.idx];
    if (s.reorderSelected.length !== q.words.length) return;
    const built = s.reorderSelected.map((i) => q.tiles[i].word).join(" ");
    const target = q.words.join(" ");
    recordAnswer(q, built === target);
  }

  function nextQuestion() {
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
      render();
      autoSpeakCurrent();
    } else {
      finishSession();
    }
  }

  function finishSession() {
    const s = ui.session;
    const total = s.questions.length;
    const pct = Math.round((s.correctCount / total) * 100);
    const starsEarned = pct === 100 ? 3 : pct >= 80 ? 2 : pct >= 60 ? 1 : 0;

    let starDelta = 0;
    if (!s.isMock && !s.isReview && s.stageId) {
      const prev = save.stageRecords[s.stageId] || { stars: 0, bestPct: 0, cleared: false };
      if (starsEarned > prev.stars) {
        starDelta = starsEarned - prev.stars;
        save.stars += starDelta;
      }
      save.stageRecords[s.stageId] = {
        stars: Math.max(prev.stars, starsEarned),
        bestPct: Math.max(prev.bestPct, pct),
        cleared: prev.cleared || starsEarned >= 1
      };
    } else if (s.isMock && pct >= 60) {
      save.mockPassed += 1;
      save.stars += starsEarned;
      starDelta = starsEarned;
    }

    if (pct === 100) {
      save.perfectClears += 1;
    }

    const missionBonus = checkAndClaimMissions();
    const newBadges = evaluateNewBadges();
    persistSave();

    ui.lastResult = {
      title: s.title,
      mode: s.mode,
      stageId: s.stageId,
      isMock: s.isMock,
      isReview: s.isReview,
      correctCount: s.correctCount,
      total,
      pct,
      starsEarned,
      starDelta,
      maxCombo: s.maxCombo,
      earnedXp: s.earnedXp + missionBonus,
      missionBonus,
      graduatedCount: s.graduatedCount,
      newBadges
    };

    ui.screen = "result";
    render();

    if (pct >= 60) {
      SOUND.fanfare();
      launchConfetti();
    }
  }

  // --- 紙吹雪パーティクル ---
  function launchConfetti() {
    const canvas = document.getElementById("confetti-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ["#FF8A2B", "#2DA8FF", "#22C55E", "#F59E0B", "#EC4899", "#8B5CF6"];
    const pieces = Array.from({ length: 75 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 140,
      w: 7 + Math.random() * 6,
      h: 10 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 4,
      vy: 3 + Math.random() * 4.5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.2,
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
      frame++;
      if (frame < 120) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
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
            <span class="brand-rank">Lv.${rank.current.level} ${esc(rank.current.title)}</span>
          </div>
        </div>
        <div class="top-stats">
          <div class="stat-chip streak" title="れんぞく にっすう">🔥 ${save.streakDays}</div>
          <div class="stat-chip stars" title="あつめた ほし">⭐ ${save.stars}</div>
          <button id="btn-toggle-sfx" class="icon-btn" aria-label="おとのきりかえ" title="おとのオン/オフ">
            ${save.settings.sfx ? "🔊" : "🔇"}
          </button>
        </div>
      </header>
    `;
  }

  function getMascotGreeting() {
    if (save.daily.solved === 0) {
      return "おはよう！きょうも いっしょに えいけん5きゅうの ぼうけんへ でかけよう！";
    }
    if (save.wrongIds.length >= 3) {
      return `にがてが ${save.wrongIds.length}もん あるよ！リベンジどうじょうで やっつけよう！`;
    }
    if (save.daily.solved >= 5) {
      return `きょうは ${save.daily.solved}もんも がんばったね！すごく じょうずだよ！`;
    }
    return "いいちょうし！えいごを ききながら タップして どんどん すすめよう！";
  }

  function countCleared(stages) {
    return stages.filter((s) => save.stageRecords[s.id]?.cleared).length;
  }

  function renderHome() {
    const rank = getRankInfo(save.xp);
    const missions = getDailyMissions();
    const vocabCleared = countCleared(DATA.vocabStages);
    const gramCleared = countCleared(DATA.grammarStages);
    const reoCleared = countCleared(DATA.reorderStages);
    const lisCleared = countCleared(DATA.listeningStages);

    return `
      <section class="hero-card">
        <div class="hero-top">
          <img class="mascot-avatar" src="${ASSETS.mascotCheer}" alt="ホーくん" />
          <div class="speech-bubble">
            <div class="speech-name">ホーくん（ナビゲーター）</div>
            <p class="speech-text">${esc(getMascotGreeting())}</p>
          </div>
        </div>
        <div class="xp-box">
          <div class="xp-row">
            <span>${rank.current.badge} Lv.${rank.current.level} ${esc(rank.current.title)}</span>
            <span>${rank.next ? `つぎまで ${rank.next.xp - save.xp} XP` : "さいこうランク！"}</span>
          </div>
          <div class="xp-track">
            <div class="xp-fill" style="width:${rank.pct}%"></div>
          </div>
        </div>
      </section>

      <section>
        <div class="section-header">
          <h1 class="section-title">🎯 きょうの ミッション</h1>
          <span class="section-sub">きょう ${save.daily.solved}もん クリア</span>
        </div>
        <div class="mission-card">
          ${missions.map((m) => {
            const done = m.cur >= m.goal;
            const pct = Math.min(100, Math.round((m.cur / m.goal) * 100));
            return `
              <div class="mission-item ${done ? "done" : ""}">
                <div class="mission-check">${done ? "✓" : ""}</div>
                <div class="mission-body">
                  <div class="mission-label">${esc(m.label)} <span style="color:var(--orange-dark);font-size:11px;">+${m.rewardXp}XP</span></div>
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

      <section>
        <div class="section-header">
          <h2 class="section-title">🗺️ ぼうけんを えらぼう</h2>
          <span class="section-sub">ぜん225もん</span>
        </div>
        <div class="mode-grid">
          <button id="mode-vocab" class="mode-card theme-orange" data-open-cat="vocab">
            <div class="mode-emoji">🦁</div>
            <div class="mode-name">たんごバトル</div>
            <div class="mode-desc">120ごの えいたんごを おとと いっしょに おぼえよう！</div>
            <div class="mode-progress">クリア ${vocabCleared}/${DATA.vocabStages.length}</div>
          </button>
          <button id="mode-grammar" class="mode-card theme-blue" data-open-cat="grammar">
            <div class="mode-emoji">💬</div>
            <div class="mode-name">かいわ・くうらん</div>
            <div class="mode-desc">大問1・2の あいさつと ぶんぽう 4たくクイズ！</div>
            <div class="mode-progress">クリア ${gramCleared}/${DATA.grammarStages.length}</div>
          </button>
          <button id="mode-reorder" class="mode-card theme-purple" data-open-cat="reorder">
            <div class="mode-emoji">🧱</div>
            <div class="mode-name">ならべかえパズル</div>
            <div class="mode-desc">大問3！ブロックを タップして えいぶんを つくろう！</div>
            <div class="mode-progress">クリア ${reoCleared}/${DATA.reorderStages.length}</div>
          </button>
          <button id="mode-listening" class="mode-card theme-green" data-open-cat="listening">
            <div class="mode-emoji">🎧</div>
            <div class="mode-name">みみトレ・リスニング</div>
            <div class="mode-desc">えいごを きいて こたえよう！ゆっくり再生も あるよ！</div>
            <div class="mode-progress">クリア ${lisCleared}/${DATA.listeningStages.length}</div>
          </button>
        </div>
      </section>

      <section>
        <button id="btn-start-mock" class="mock-banner">
          <div>
            <div class="mock-title">🎓 ほんばん ミニもし（10もん）</div>
            <div class="mock-sub">たんご・かいわ・ならべかえ・リスニングの ぜんぶミックス！60%いじょうで ごうかく！</div>
          </div>
          <div class="mock-badge">ちょうせん ▶</div>
        </button>
      </section>
    `;
  }

  function renderStages() {
    const cats = [
      { id: "vocab", label: "🦁 たんご", list: DATA.vocabStages },
      { id: "grammar", label: "💬 かいわ", list: DATA.grammarStages },
      { id: "reorder", label: "🧱 ならべかえ", list: DATA.reorderStages },
      { id: "listening", label: "🎧 リスニング", list: DATA.listeningStages }
    ];
    const active = cats.find((c) => c.id === ui.stageCategory) || cats[0];

    return `
      <div>
        <div class="section-header">
          <h1 class="section-title">🗺️ ステージを えらぼう</h1>
          <span class="section-sub">1かい ${save.settings.questionsPerRun}もん</span>
        </div>
        <div class="pill-tabs" role="tablist">
          ${cats.map((c) => `
            <button class="pill-tab ${c.id === active.id ? "active" : ""}" data-stage-cat="${c.id}">
              ${c.label}
            </button>
          `).join("")}
        </div>
      </div>

      <div class="stage-list">
        ${active.list.map((st) => {
          const rec = save.stageRecords[st.id];
          const stars = rec?.stars || 0;
          const totalInStage = st.words ? st.words.length : st.questions.length;
          return `
            <button class="stage-card" data-start-cat="${active.id}" data-start-stage="${st.id}">
              <div class="stage-icon" style="background:${st.color}">${st.icon}</div>
              <div class="stage-info">
                <div class="stage-title">${esc(st.title)}</div>
                <div class="stage-sub">${esc(st.subtitle)}・${totalInStage}もん収録</div>
              </div>
              <div class="stage-stars">
                <div class="stars-row">${"⭐".repeat(stars)}${"☆".repeat(3 - stars)}</div>
                <div class="best-score">${rec ? `さいこう ${rec.bestPct}%` : "みちょうせん"}</div>
              </div>
            </button>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderReview() {
    const count = save.wrongIds.length;
    if (count === 0) {
      return `
        <div class="section-header">
          <h1 class="section-title">🔥 にがて リベンジどうじょう</h1>
        </div>
        <div class="empty-state">
          <div style="font-size:56px;">🎉</div>
          <div style="font-size:18px;font-weight:900;">にがてな もんだいは ゼロ！</div>
          <p style="font-size:13.5px;font-weight:700;color:var(--text-sub);margin:0;line-height:1.5;">
            まちがえた もんだいは じどうで ここに あつまるよ。<br />
            いまは ばっちり！つぎの ステージに ちょうせんしよう！
          </p>
          <button id="btn-go-stages" class="btn-3d btn-orange" style="margin-top:8px;">ステージへ いく ▶</button>
        </div>
      `;
    }

    const previewItems = save.wrongIds.slice(0, 8).map(findQuestionByKey).filter(Boolean);
    return `
      <div class="section-header">
        <h1 class="section-title">🔥 にがて リベンジどうじょう</h1>
        <span class="section-sub">のこり ${count}もん</span>
      </div>
      <div class="panel-card">
        <div style="font-size:14px;font-weight:800;line-height:1.5;">
          まちがえた もんだいを もういちど といて せいかいすると、にがてリストから そつぎょう できるよ！
        </div>
        <button id="btn-start-review" class="btn-3d btn-orange">🔥 にがてを とっくんする（さいだい10もん）</button>
      </div>
      <div class="panel-card">
        <div style="font-size:13.5px;font-weight:800;color:var(--text-sub);">たまっている もんだい（いちぶ）</div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${previewItems.map((q) => {
            const label = q.type === "vocab" ? `${q.emoji} ${q.en}（${q.ja}）`
              : q.type === "reorder" ? `🧱 ${q.ja}`
              : q.type === "listening" ? `🎧 ${q.questionJa}`
              : `💬 ${q.prompt}`;
            return `<div style="background:var(--surface-soft);padding:10px 12px;border-radius:12px;font-size:13px;font-weight:700;">${esc(label)}</div>`;
          }).join("")}
        </div>
      </div>
    `;
  }

  function renderCollection() {
    const unlockedCount = save.unlockedBadges.length;
    return `
      <div class="section-header">
        <h1 class="section-title">🏆 ごほうび ずかん</h1>
        <span class="section-sub">${unlockedCount} / ${DATA.collectionItems.length} ゲット</span>
      </div>
      <div class="collection-grid">
        ${DATA.collectionItems.map((item) => {
          const unlocked = save.unlockedBadges.includes(item.id);
          return `
            <button class="badge-tile ${unlocked ? "" : "locked"}" data-badge-id="${item.id}">
              <div class="badge-emoji">${item.emoji}</div>
              <div class="badge-name">${unlocked ? esc(item.name) : "？？？"}</div>
            </button>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderSettings() {
    const totalAcc = save.totalSolved ? Math.round((save.totalCorrect / save.totalSolved) * 100) : 0;
    const catMeta = [
      { key: "vocab", label: "🦁 たんご", color: "#FF8A2B" },
      { key: "grammar", label: "💬 かいわ・ぶんぽう", color: "#2DA8FF" },
      { key: "reorder", label: "🧱 ならべかえ", color: "#8B5CF6" },
      { key: "listening", label: "🎧 リスニング", color: "#22C55E" }
    ];

    return `
      <div class="section-header">
        <h1 class="section-title">⚙️ せってい・ほごしゃレポート</h1>
      </div>

      <div class="panel-card">
        <div class="section-title" style="font-size:15px;">📱 iPhoneの ホーム画面に アプリとして追加</div>
        <div class="icon-preview-box">
          <img class="ios-icon-mockup" src="${ASSETS.appIcon}" alt="iPhoneアプリアイコン" />
          <div>
            <div style="font-size:14px;font-weight:900;">えいけん5級</div>
            <div style="font-size:12px;font-weight:700;color:var(--text-sub);margin-top:2px;">
              ホーム画面に ホーくんのアイコンで 追加して、アプリみたいに フル画面で 遊べます！
            </div>
          </div>
        </div>
        <div class="ios-guide-steps">
          <div class="ios-step"><span class="ios-step-num">1</span><span>iPhoneの <strong>Safari</strong> で このアプリのURLを ひらきます。</span></div>
          <div class="ios-step"><span class="ios-step-num">2</span><span>画面したの <strong>共有ボタン（□に↑）</strong> をタップします。</span></div>
          <div class="ios-step"><span class="ios-step-num">3</span><span>下にスクロールして <strong>「ホーム画面に追加」</strong> → 右上の <strong>「追加」</strong> をタップ！</span></div>
        </div>
      </div>

      <div class="panel-card">
        <div class="section-title" style="font-size:15px;">📊 おこさまの がくしゅうレポート</div>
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
            <div class="result-stat-val">${save.mockPassed}</div>
            <div class="result-stat-lbl">ミニ模試合格</div>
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
              <div class="report-track">
                <div class="report-fill" style="width:${pct}%;background:${c.color};"></div>
              </div>
            </div>
          `;
        }).join("")}
      </div>

      <div class="panel-card">
        <div class="section-title" style="font-size:15px;">🎛️ アプリの せってい</div>
        <div class="setting-row">
          <div>
            <div class="setting-label">効果音（ピンポーンなど）</div>
            <div class="setting-sub">せいかい音や ファンファーレ</div>
          </div>
          <button id="set-sfx" class="toggle-switch ${save.settings.sfx ? "on" : ""}" aria-label="効果音"></button>
        </div>
        <div class="setting-row">
          <div>
            <div class="setting-label">えいごの 自動よみあげ</div>
            <div class="setting-sub">たんごや 正解の英文を よみあげます</div>
          </div>
          <button id="set-tts" class="toggle-switch ${save.settings.tts ? "on" : ""}" aria-label="英語読み上げ"></button>
        </div>
        <div class="setting-row">
          <div>
            <div class="setting-label">1ステージの 問題数</div>
            <div class="setting-sub">サクッと5問 / しっかり10問</div>
          </div>
          <div class="segmented">
            <button data-qcount="5" class="${save.settings.questionsPerRun === 5 ? "active" : ""}">5もん</button>
            <button data-qcount="10" class="${save.settings.questionsPerRun === 10 ? "active" : ""}">10もん</button>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <button id="btn-reset-ask" class="btn-3d btn-white" style="color:var(--red-dark);border-color:#F5C2C2;">
          🗑️ がくしゅうデータを リセットする
        </button>
      </div>
    `;
  }

  function renderGame() {
    const s = ui.session;
    const q = s.questions[s.idx];
    const progressPct = Math.round(((s.idx + (s.answered ? 1 : 0)) / s.questions.length) * 100);
    const numLabels = ["A", "B", "C", "D"];

    let questionBody = "";
    let answerArea = "";

    if (q.type === "vocab") {
      questionBody = `
        <div class="vocab-emoji">${q.emoji}</div>
        <div class="vocab-word">${esc(q.en)}</div>
        <div class="vocab-kana">${esc(q.kana)}</div>
        <div class="audio-controls">
          <button id="btn-speak-normal" class="audio-btn">🔊 はつおんを きく</button>
          <button id="btn-speak-slow" class="audio-btn slow">🐢 ゆっくり</button>
        </div>
      `;
      answerArea = `
        <div class="choices-grid-2">
          ${q.choices.map((ch, idx) => {
            let cls = "";
            if (s.answered) {
              if (idx === q.answer) cls = "is-correct";
              else if (idx === s.selectedChoice) cls = "is-wrong";
            }
            return `
              <button class="choice-btn ${cls}" data-choice="${idx}" ${s.answered ? "disabled" : ""}>
                ${esc(ch)}
              </button>
            `;
          }).join("")}
        </div>
      `;
    } else if (q.type === "grammar") {
      const filledWord = s.answered ? q.choices[q.answer] : "   ?   ";
      const slotCls = s.answered ? (s.isCorrect ? "filled-correct" : "filled-wrong") : "";
      const promptHtml = esc(q.prompt).replace(
        /\(\s+\)/,
        `<span class="blank-slot ${slotCls}">${esc(filledWord)}</span>`
      );
      questionBody = `
        <div class="dialog-box">
          ${q.speakerA ? `<div class="dialog-line">${esc(q.speakerA)}</div>` : ""}
          <div class="dialog-line prompt-line">${promptHtml}</div>
        </div>
        <div class="ja-hint">💡 ${esc(q.ja)}</div>
        ${s.answered ? `
          <div class="audio-controls">
            <button id="btn-speak-normal" class="audio-btn">🔊 ぜんぶ きく</button>
            <button id="btn-speak-slow" class="audio-btn slow">🐢 ゆっくり</button>
          </div>
        ` : ""}
      `;
      answerArea = `
        <div class="choices-list">
          ${q.choices.map((ch, idx) => {
            let cls = "";
            if (s.answered) {
              if (idx === q.answer) cls = "is-correct";
              else if (idx === s.selectedChoice) cls = "is-wrong";
            }
            return `
              <button class="choice-btn ${cls}" data-choice="${idx}" ${s.answered ? "disabled" : ""}>
                <span class="choice-num">${numLabels[idx]}</span>
                <span>${esc(ch)}</span>
              </button>
            `;
          }).join("")}
        </div>
      `;
    } else if (q.type === "reorder") {
      const zoneCls = s.answered ? (s.isCorrect ? "correct" : "wrong") : "";
      questionBody = `
        <div style="font-size:13px;font-weight:800;color:var(--purple-dark);">ことばを じゅんばんに タップしてね！</div>
        <div style="font-size:18px;font-weight:900;line-height:1.45;">「${esc(q.ja)}」</div>
        <div class="reorder-answer-zone ${zoneCls}">
          ${s.reorderSelected.length === 0
            ? `<span class="reorder-placeholder">したの カードを タップして ならべよう！</span>`
            : s.reorderSelected.map((tileIdx, pos) => `
                <button class="word-tile placed" data-reorder-remove="${pos}" ${s.answered ? "disabled" : ""}>
                  ${esc(q.tiles[tileIdx].word)}
                </button>
              `).join("") + `<span style="font-size:20px;font-weight:900;color:var(--text-sub);">${esc(q.endMark)}</span>`
          }
        </div>
        ${s.answered && !s.isCorrect ? `
          <div class="ja-hint" style="background:var(--green-soft);color:var(--green-dark);">
            せいかい：<strong>${esc(q.words.join(" ") + q.endMark)}</strong>
          </div>
        ` : ""}
        ${s.answered ? `
          <div class="audio-controls">
            <button id="btn-speak-normal" class="audio-btn">🔊 よみあげる</button>
          </div>
        ` : ""}
      `;
      answerArea = `
        <div class="word-bank">
          ${q.tiles.map((t, idx) => {
            const used = s.reorderSelected.includes(idx);
            return `
              <button class="word-tile ${used ? "used" : ""}" data-reorder-pick="${idx}" ${s.answered || used ? "disabled" : ""}>
                ${esc(t.word)}
              </button>
            `;
          }).join("")}
        </div>
        ${!s.answered ? `
          <div class="reorder-actions">
            <button id="btn-reorder-clear" class="btn-3d btn-white" ${s.reorderSelected.length === 0 ? "disabled" : ""}>やりなおし</button>
            <button id="btn-reorder-submit" class="btn-3d btn-purple" ${s.reorderSelected.length !== q.words.length ? "disabled" : ""}>こたえあわせ！</button>
          </div>
        ` : ""}
      `;
    } else if (q.type === "listening") {
      questionBody = `
        <div class="listen-speaker-wrap">
          <div style="font-size:14px;font-weight:800;color:var(--text-sub);">${esc(q.questionJa)}</div>
          <button id="btn-listen-play" class="big-play-btn ${s.isSpeaking ? "playing" : ""}" aria-label="おんせいをきく">
            ${s.isSpeaking ? "🎵" : "🔊"}
          </button>
          <div class="audio-controls">
            <button id="btn-listen-again" class="audio-btn">🔊 もういちど</button>
            <button id="btn-listen-slow" class="audio-btn slow">🐢 ゆっくり</button>
            <button id="btn-listen-hint" class="audio-btn hint">${s.showScriptHint ? "🙈 ヒントをかくす" : "👀 えいごを見る"}</button>
          </div>
          ${(s.showScriptHint || s.answered) ? `
            <div class="script-reveal">
              ${q.audioLines.map((l) => `<div><strong>${esc(l.speaker)}:</strong> ${esc(l.text)}</div>`).join("")}
              ${s.answered ? `<div style="margin-top:6px;color:var(--text-sub);font-size:12.5px;">和訳：${esc(q.scriptJa)}</div>` : ""}
            </div>
          ` : ""}
        </div>
      `;
      answerArea = `
        <div class="choices-list">
          ${q.choices.map((ch, idx) => {
            let cls = "";
            if (s.answered) {
              if (idx === q.answer) cls = "is-correct";
              else if (idx === s.selectedChoice) cls = "is-wrong";
            }
            return `
              <button class="choice-btn ${cls}" data-choice="${idx}" ${s.answered ? "disabled" : ""}>
                <span class="choice-num">${numLabels[idx]}</span>
                <span>${esc(ch)}</span>
              </button>
            `;
          }).join("")}
        </div>
      `;
    }

    const feedbackHtml = s.answered ? `
      <div class="feedback-panel ${s.isCorrect ? "correct" : "wrong"}">
        <div class="feedback-title">
          ${s.isCorrect ? `🎉 せいかい！ ${s.combo >= 2 ? `(${s.combo}コンボ!)` : ""}` : "💡 おしい！つぎは できるよ！"}
        </div>
        <div class="feedback-explain">${esc(q.explain)}</div>
        ${q.type === "vocab" ? `
          <div class="feedback-example">
            <div>
              <div style="font-weight:800;color:var(--text);">${esc(q.exEn)}</div>
              <div style="font-size:12px;">${esc(q.exJa)}</div>
            </div>
            <button id="btn-speak-example" class="icon-btn" title="れいぶんをきく">🔊</button>
          </div>
        ` : ""}
        <button id="btn-next-q" class="btn-3d ${s.isCorrect ? "btn-green" : "btn-orange"}">
          ${s.idx + 1 < s.questions.length ? "つぎのもんだいへ ▶" : "けっかを みる！ 🎉"}
        </button>
      </div>
    ` : "";

    return `
      <div class="game-hud">
        <button id="btn-exit-game" class="icon-btn" aria-label="もどる">✕</button>
        <div class="progress-track">
          <div class="progress-fill" style="width:${progressPct}%"></div>
        </div>
        <div class="hud-counter">${s.idx + 1} / ${s.questions.length}</div>
      </div>

      <div class="combo-strip">
        <span class="mode-pill">${esc(s.title)}</span>
        ${s.combo >= 2 ? `<span class="combo-badge">🔥 ${s.combo} COMBO!</span>` : ""}
      </div>

      <div class="question-card">
        ${questionBody}
      </div>

      ${answerArea}
      ${feedbackHtml}
    `;
  }

  function renderResult() {
    const r = ui.lastResult;
    const headline = r.pct === 100
      ? "パーフェクト！てんさい！！"
      : r.pct >= 80
      ? "すごい！ばっちり クリア！"
      : r.pct >= 60
      ? "やったね！クリアだよ！"
      : "おつかれさま！もう1かい チャレンジ！";

    return `
      <section class="result-card">
        <img class="result-mascot" src="${ASSETS.mascotCheer}" alt="およろこびホーくん" />
        <div class="result-stars">${"⭐".repeat(r.starsEarned)}${"☆".repeat(3 - r.starsEarned)}</div>
        <h1 class="result-title">${esc(headline)}</h1>
        ${r.isMock ? `
          <div class="result-pass-badge">
            ${r.pct >= 60 ? "🎓 えいけん5きゅう ミニもし ごうかく！" : "あとすこし！60%いじょうで ごうかく！"}
          </div>
        ` : `<div style="font-size:13px;font-weight:800;color:var(--text-sub);">${esc(r.title)}</div>`}

        <div class="result-stats">
          <div class="result-stat-box">
            <div class="result-stat-val">${r.correctCount}/${r.total}</div>
            <div class="result-stat-lbl">せいかい (${r.pct}%)</div>
          </div>
          <div class="result-stat-box">
            <div class="result-stat-val">+${r.earnedXp}</div>
            <div class="result-stat-lbl">ゲット XP</div>
          </div>
          <div class="result-stat-box">
            <div class="result-stat-val">${r.maxCombo}</div>
            <div class="result-stat-lbl">さいだいコンボ</div>
          </div>
        </div>

        ${r.graduatedCount > 0 ? `
          <div style="width:100%;background:var(--green-soft);color:var(--green-dark);padding:10px 12px;border-radius:14px;font-size:13px;font-weight:800;">
            ✨ にがてを ${r.graduatedCount}もん コクフクしたよ！
          </div>
        ` : ""}

        ${r.missionBonus > 0 ? `
          <div style="width:100%;background:var(--orange-soft);color:var(--orange-dark);padding:10px 12px;border-radius:14px;font-size:13px;font-weight:800;">
            🎯 ミッションたっせい ボーナス +${r.missionBonus} XP！
          </div>
        ` : ""}

        ${r.newBadges.length > 0 ? `
          <div class="new-badges-box">
            <div style="font-size:13.5px;font-weight:900;color:var(--gold-dark);">🏆 あたらしい バッジを ゲット！</div>
            ${r.newBadges.map((b) => `
              <div class="new-badge-row">
                <span style="font-size:28px;">${b.emoji}</span>
                <div>
                  <div style="font-size:13.5px;font-weight:900;">${esc(b.name)}</div>
                  <div style="font-size:11.5px;font-weight:700;color:var(--text-sub);">${esc(b.desc)}</div>
                </div>
              </div>
            `).join("")}
          </div>
        ` : ""}

        <div style="width:100%;display:flex;flex-direction:column;gap:10px;margin-top:4px;">
          <button id="btn-retry-stage" class="btn-3d btn-orange">🔄 もういちど あそぶ</button>
          <button id="btn-result-home" class="btn-3d btn-white">🏠 ホームへ もどる</button>
        </div>
      </section>
    `;
  }

  function renderBottomNav() {
    const items = [
      { id: "home", ico: "🏠", label: "ホーム" },
      { id: "stages", ico: "🗺️", label: "ステージ" },
      { id: "review", ico: "🔥", label: "にがて", badge: save.wrongIds.length },
      { id: "collection", ico: "🏆", label: "ずかん" },
      { id: "settings", ico: "⚙️", label: "せってい" }
    ];
    return `
      <nav class="bottom-nav" aria-label="メインナビゲーション">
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
    if (ui.modalBadge) {
      const b = ui.modalBadge;
      const unlocked = save.unlockedBadges.includes(b.id);
      return `
        <div class="modal-backdrop" id="modal-close-bg">
          <div class="modal-card">
            <div style="font-size:64px;${unlocked ? "" : "filter:grayscale(1) opacity(0.35);"}">${b.emoji}</div>
            <div style="font-size:20px;font-weight:900;">${unlocked ? esc(b.name) : "まだ ロックちゅう"}</div>
            ${unlocked ? `<div style="font-size:14px;font-weight:800;color:var(--blue-dark);">${esc(b.en)}</div>` : ""}
            <div style="font-size:13.5px;font-weight:700;color:var(--text-sub);line-height:1.5;">${esc(b.desc)}</div>
            ${unlocked ? `<button id="btn-badge-speak" class="audio-btn">🔊 えいごを きく</button>` : ""}
            <button id="btn-modal-ok" class="btn-3d btn-orange" style="margin-top:6px;">とじる</button>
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
            <div style="font-size:13px;font-weight:700;color:var(--text-sub);line-height:1.5;">
              レベル・ほし・バッジ・きろくが すべて さいしょに もどります。
            </div>
            <div style="width:100%;display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px;">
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

    let bodyHtml = "";
    if (ui.screen === "game") {
      bodyHtml = renderGame();
    } else if (ui.screen === "result") {
      bodyHtml = renderResult();
    } else {
      if (ui.tab === "home") bodyHtml = renderHome();
      else if (ui.tab === "stages") bodyHtml = renderStages();
      else if (ui.tab === "review") bodyHtml = renderReview();
      else if (ui.tab === "collection") bodyHtml = renderCollection();
      else if (ui.tab === "settings") bodyHtml = renderSettings();
    }

    root.innerHTML = `
      ${renderTopBar()}
      <main class="main-content ${ui.screen !== "tabs" ? "in-game" : ""}">
        ${bodyHtml}
      </main>
      ${ui.screen === "tabs" ? renderBottomNav() : ""}
      ${renderModals()}
    `;

    bindEvents();
  }

  function bindEvents() {
    const sfxBtn = document.getElementById("btn-toggle-sfx");
    if (sfxBtn) {
      sfxBtn.onclick = () => {
        save.settings.sfx = !save.settings.sfx;
        SOUND.sfxEnabled = save.settings.sfx;
        if (save.settings.sfx) SOUND.pop();
        persistSave();
        render();
      };
    }

    document.querySelectorAll("[data-nav]").forEach((el) => {
      el.onclick = () => {
        SOUND.stopSpeech();
        SOUND.tap();
        ui.tab = el.getAttribute("data-nav");
        ui.screen = "tabs";
        render();
        window.scrollTo({ top: 0, behavior: "instant" });
      };
    });

    document.querySelectorAll("[data-open-cat]").forEach((el) => {
      el.onclick = () => {
        SOUND.pop();
        ui.stageCategory = el.getAttribute("data-open-cat");
        ui.tab = "stages";
        ui.screen = "tabs";
        render();
        window.scrollTo({ top: 0, behavior: "instant" });
      };
    });

    document.querySelectorAll("[data-stage-cat]").forEach((el) => {
      el.onclick = () => {
        SOUND.tap();
        ui.stageCategory = el.getAttribute("data-stage-cat");
        render();
      };
    });

    document.querySelectorAll("[data-start-stage]").forEach((el) => {
      el.onclick = () => {
        startStage(el.getAttribute("data-start-cat"), el.getAttribute("data-start-stage"));
      };
    });

    const mockBtn = document.getElementById("btn-start-mock");
    if (mockBtn) mockBtn.onclick = startMockExam;

    const revBtn = document.getElementById("btn-start-review");
    if (revBtn) revBtn.onclick = startReviewMode;

    const goStages = document.getElementById("btn-go-stages");
    if (goStages) {
      goStages.onclick = () => {
        SOUND.tap();
        ui.tab = "stages";
        render();
      };
    }

    // ゲーム中操作
    const exitBtn = document.getElementById("btn-exit-game");
    if (exitBtn) {
      exitBtn.onclick = () => {
        SOUND.stopSpeech();
        SOUND.tap();
        ui.screen = "tabs";
        ui.session = null;
        render();
      };
    }

    document.querySelectorAll("[data-choice]").forEach((el) => {
      el.onclick = () => handleChoiceClick(Number(el.getAttribute("data-choice")));
    });

    document.querySelectorAll("[data-reorder-pick]").forEach((el) => {
      el.onclick = () => handleReorderTilePick(Number(el.getAttribute("data-reorder-pick")));
    });

    document.querySelectorAll("[data-reorder-remove]").forEach((el) => {
      el.onclick = () => handleReorderRemove(Number(el.getAttribute("data-reorder-remove")));
    });

    const reoClear = document.getElementById("btn-reorder-clear");
    if (reoClear) reoClear.onclick = handleReorderClear;

    const reoSubmit = document.getElementById("btn-reorder-submit");
    if (reoSubmit) reoSubmit.onclick = handleReorderSubmit;

    const speakNorm = document.getElementById("btn-speak-normal");
    if (speakNorm) {
      speakNorm.onclick = () => {
        const q = ui.session?.questions[ui.session.idx];
        if (q?.speakText) SOUND.speak(q.speakText, { rate: 0.92, force: true });
      };
    }

    const speakSlow = document.getElementById("btn-speak-slow");
    if (speakSlow) {
      speakSlow.onclick = () => {
        const q = ui.session?.questions[ui.session.idx];
        if (q?.speakText) SOUND.speak(q.speakText, { rate: 0.68, force: true });
      };
    }

    const speakEx = document.getElementById("btn-speak-example");
    if (speakEx) {
      speakEx.onclick = () => {
        const q = ui.session?.questions[ui.session.idx];
        if (q?.exEn) SOUND.speak(q.exEn, { rate: 0.9, force: true });
      };
    }

    const listenPlay = document.getElementById("btn-listen-play");
    if (listenPlay) listenPlay.onclick = () => playListeningAudio(0.9);

    const listenAgain = document.getElementById("btn-listen-again");
    if (listenAgain) listenAgain.onclick = () => playListeningAudio(0.9);

    const listenSlow = document.getElementById("btn-listen-slow");
    if (listenSlow) listenSlow.onclick = () => playListeningAudio(0.7);

    const listenHint = document.getElementById("btn-listen-hint");
    if (listenHint) {
      listenHint.onclick = () => {
        SOUND.tap();
        ui.session.showScriptHint = !ui.session.showScriptHint;
        render();
      };
    }

    const nextBtn = document.getElementById("btn-next-q");
    if (nextBtn) nextBtn.onclick = nextQuestion;

    // リザルト操作
    const retryBtn = document.getElementById("btn-retry-stage");
    if (retryBtn) {
      retryBtn.onclick = () => {
        const r = ui.lastResult;
        if (!r) return;
        if (r.isMock) startMockExam();
        else if (r.isReview) {
          if (save.wrongIds.length) startReviewMode();
          else { ui.screen = "tabs"; ui.tab = "home"; render(); }
        } else {
          startStage(r.mode, r.stageId);
        }
      };
    }

    const resHome = document.getElementById("btn-result-home");
    if (resHome) {
      resHome.onclick = () => {
        SOUND.tap();
        ui.screen = "tabs";
        ui.tab = "home";
        render();
      };
    }

    // ずかんバッジモーダル
    document.querySelectorAll("[data-badge-id]").forEach((el) => {
      el.onclick = () => {
        SOUND.tap();
        const id = el.getAttribute("data-badge-id");
        ui.modalBadge = DATA.collectionItems.find((b) => b.id === id) || null;
        render();
      };
    });

    const badgeSpeak = document.getElementById("btn-badge-speak");
    if (badgeSpeak && ui.modalBadge) {
      badgeSpeak.onclick = () => SOUND.speak(ui.modalBadge.en, { rate: 0.9, force: true });
    }

    const modalOk = document.getElementById("btn-modal-ok");
    if (modalOk) {
      modalOk.onclick = () => {
        SOUND.tap();
        ui.modalBadge = null;
        render();
      };
    }

    const modalBg = document.getElementById("modal-close-bg");
    if (modalBg) {
      modalBg.onclick = (e) => {
        if (e.target === modalBg) {
          ui.modalBadge = null;
          ui.confirmReset = false;
          render();
        }
      };
    }

    // 設定画面
    const setSfx = document.getElementById("set-sfx");
    if (setSfx) {
      setSfx.onclick = () => {
        save.settings.sfx = !save.settings.sfx;
        SOUND.sfxEnabled = save.settings.sfx;
        if (save.settings.sfx) SOUND.pop();
        persistSave();
        render();
      };
    }

    const setTts = document.getElementById("set-tts");
    if (setTts) {
      setTts.onclick = () => {
        save.settings.tts = !save.settings.tts;
        SOUND.ttsEnabled = save.settings.tts;
        SOUND.tap();
        persistSave();
        render();
      };
    }

    document.querySelectorAll("[data-qcount]").forEach((el) => {
      el.onclick = () => {
        SOUND.tap();
        save.settings.questionsPerRun = Number(el.getAttribute("data-qcount"));
        persistSave();
        render();
      };
    });

    const resetAsk = document.getElementById("btn-reset-ask");
    if (resetAsk) {
      resetAsk.onclick = () => {
        SOUND.tap();
        ui.confirmReset = true;
        render();
      };
    }

    const resetCancel = document.getElementById("btn-reset-cancel");
    if (resetCancel) {
      resetCancel.onclick = () => {
        SOUND.tap();
        ui.confirmReset = false;
        render();
      };
    }

    const resetConfirm = document.getElementById("btn-reset-confirm");
    if (resetConfirm) {
      resetConfirm.onclick = () => {
        save = defaultState();
        SOUND.sfxEnabled = save.settings.sfx;
        SOUND.ttsEnabled = save.settings.tts;
        persistSave();
        ui.confirmReset = false;
        ui.tab = "home";
        ui.screen = "tabs";
        render();
      };
    }
  }

  // 初期レンダリング
  render();
})();
