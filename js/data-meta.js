// 英検5級 クエスト DX — ワールドマップ・ランク・きせかえショップ・ガチャカード36種・じっせき
window.EIKEN5_META = {
  islands: [
    { id: "forest", name: "はじまりの森", sub: "きほん たんご", emoji: "🌲", x: 20, y: 68, color: "#22C55E", crystal: "💚 みどりのクリスタル" },
    { id: "village", name: "もぐもぐ村", sub: "まいにち たんご", emoji: "🏡", x: 59, y: 74, color: "#FF8A2B", crystal: "🧡 ほのおのクリスタル" },
    { id: "castle", name: "まなびの城", sub: "かいわ・ぶんぽう", emoji: "🏰", x: 52, y: 30, color: "#2DA8FF", crystal: "💙 そらのクリスタル" },
    { id: "ruins", name: "パズル遺跡", sub: "ならべかえ", emoji: "🏛️", x: 83, y: 44, color: "#8B5CF6", crystal: "💜 まほうのクリスタル" },
    { id: "sky", name: "天空の島", sub: "リスニング", emoji: "☁️", x: 25, y: 23, color: "#F59E0B", crystal: "💛 ひかりのクリスタル" }
  ],

  ranks: [
    { level: 1, xp: 0, title: "たまご ぼうけんか", badge: "🥚", atk: 20 },
    { level: 2, xp: 80, title: "ひよこ チャレンジャー", badge: "🐣", atk: 24 },
    { level: 3, xp: 180, title: "ことり リーダー", badge: "🐤", atk: 28 },
    { level: 4, xp: 320, title: "ふくろう たんけんたい", badge: "🦉", atk: 32 },
    { level: 5, xp: 500, title: "もりの スカウト", badge: "🧭", atk: 36 },
    { level: 6, xp: 720, title: "ワード ナイト", badge: "🛡️", atk: 40 },
    { level: 7, xp: 980, title: "かいわ レンジャー", badge: "🏹", atk: 44 },
    { level: 8, xp: 1280, title: "パズル まほうつかい", badge: "🪄", atk: 48 },
    { level: 9, xp: 1620, title: "リスニング ヒーロー", badge: "🎧", atk: 52 },
    { level: 10, xp: 2000, title: "スター チャンピオン", badge: "🌟", atk: 58 },
    { level: 11, xp: 2450, title: "ドラゴン バスター", badge: "🐉", atk: 64 },
    { level: 12, xp: 2950, title: "クリスタル ガーディアン", badge: "💎", atk: 70 },
    { level: 13, xp: 3500, title: "スカイ キャプテン", badge: "🚀", atk: 76 },
    { level: 14, xp: 4100, title: "ロイヤル グラマー", badge: "⚜️", atk: 84 },
    { level: 15, xp: 4800, title: "えいけん5きゅう マスター", badge: "👑", atk: 95 }
  ],

  // きせかえ＆そうびショップ（装備するとホーくんに装飾＋バトル攻撃力UP！）
  shopItems: [
    // ぼうし (hat)
    { id: "hat_none", slot: "hat", name: "いつもの ホーくん", emoji: "🦉", price: 0, atkBonus: 0, desc: "あかいスカーフが トレードマーク！" },
    { id: "hat_cap", slot: "hat", name: "あおいろ キャップ", emoji: "🧢", price: 80, atkBonus: 4, desc: "げんき いっぱい！こうげき力 +4" },
    { id: "hat_ribbon", slot: "hat", name: "きらきら リボン", emoji: "🎀", price: 90, atkBonus: 5, desc: "とっても かわいい！こうげき力 +5" },
    { id: "hat_wizard", slot: "hat", name: "まほうつかいの ぼうし", emoji: "🧙", price: 180, atkBonus: 10, desc: "えいごまほうが つよくなる！こうげき力 +10" },
    { id: "hat_grad", slot: "hat", name: "はかせの ぼうし", emoji: "🎓", price: 240, atkBonus: 14, desc: "かしこさ アップ！こうげき力 +14" },
    { id: "hat_chameleon", slot: "hat", name: "カメレオン ぼうし", emoji: "🦎", price: 320, atkBonus: 18, desc: "いろが かわる！？こうげき力 +18" },
    { id: "hat_crown", slot: "hat", name: "でんせつの おうかん", emoji: "👑", price: 450, atkBonus: 25, desc: "えいけんマスターの あかし！こうげき力 +25" },
    // もちもの (weapon)
    { id: "wp_none", slot: "weapon", name: "すで（なし）", emoji: "✨", price: 0, atkBonus: 0, desc: "きほんの スタイル！" },
    { id: "wp_pencil", slot: "weapon", name: "ひかりの えんぴつ", emoji: "✏️", price: 70, atkBonus: 4, desc: "すらすら とける！こうげき力 +4" },
    { id: "wp_sword", slot: "weapon", name: "ゆうしゃの つるぎ", emoji: "⚔️", price: 160, atkBonus: 10, desc: "モンスターに つよい！こうげき力 +10" },
    { id: "wp_wand", slot: "weapon", name: "スターワンド", emoji: "🪄", price: 250, atkBonus: 15, desc: "ほしの まほうを はなつ！こうげき力 +15" },
    { id: "wp_trident", slot: "weapon", name: "うみの トライデント", emoji: "🔱", price: 320, atkBonus: 20, desc: "おおなみ アタック！こうげき力 +20" },
    { id: "wp_rocket", slot: "weapon", name: "ぎんが スターロケット", emoji: "🚀", price: 500, atkBonus: 30, desc: "さいきょうの そうび！こうげき力 +30" },
    // オーラ (aura)
    { id: "au_none", slot: "aura", name: "オーラなし", emoji: "☁️", price: 0, atkBonus: 0, desc: "ふつうの はいけい" },
    { id: "au_leaf", slot: "aura", name: "もりの そよかぜ", emoji: "🍃", price: 100, atkBonus: 5, desc: "さわやかな みどりの ひかり！こうげき力 +5" },
    { id: "au_fire", slot: "aura", name: "もえる ほのお", emoji: "🔥", price: 200, atkBonus: 12, desc: "あつい こんじょう！こうげき力 +12" },
    { id: "au_thunder", slot: "aura", name: "いなずま スパーク", emoji: "⚡", price: 280, atkBonus: 18, desc: "スピード ばつぐん！こうげき力 +18" },
    { id: "au_chameleon", slot: "aura", name: "カメレオン へんしんオーラ", emoji: "🦎", price: 350, atkBonus: 22, desc: "ジャングルの ぎたいパワー！こうげき力 +22" },
    { id: "au_rainbow", slot: "aura", name: "にじいろ オーラ", emoji: "🌈", price: 420, atkBonus: 26, desc: "7いろに かがやく！こうげき力 +26" },
    { id: "au_galaxy", slot: "aura", name: "でんせつの ぎんが", emoji: "🌌", price: 600, atkBonus: 35, desc: "うちゅうレベルの かがやき！こうげき力 +35" }
  ],

  bossDifficulties: [
    { id: "easy", label: "やさしい", emoji: "🐣", hpMult: 0.7, enemyAtk: 12, rewardMult: 1.0, desc: "HPひくめ・サクサク たおせる" },
    { id: "normal", label: "ふつう", emoji: "⚔️", hpMult: 1.0, enemyAtk: 20, rewardMult: 1.0, desc: "ちょうどいい バランス" },
    { id: "hard", label: "つよい", emoji: "🔥", hpMult: 1.5, enemyAtk: 30, rewardMult: 1.4, desc: "HP1.5倍！ほうしゅう 1.4倍" },
    { id: "extreme", label: "げきむず", emoji: "💀", hpMult: 2.2, enemyAtk: 42, rewardMult: 2.0, desc: "HP2.2倍!! ほうしゅう 2倍!!" }
  ],

  coinMultipliers: [
    { value: 1, label: "1倍 (ふつう)" },
    { value: 2, label: "2倍 (おおめ)" },
    { value: 3, label: "3倍 (ざくざく)" },
    { value: 5, label: "5倍 (おまつり!)" }
  ],

  // おたからガチャカード（全37種：N 16 / R 10 / SR 6 / UR 5 — 各カードに英検5級フレーズ＆発音付き！）
  gachaCards: [
    // N (16)
    { id: "gc01", rarity: "N", emoji: "🐶", name: "げんきな コイヌ", en: "Good morning!", ja: "おはよう！" },
    { id: "gc02", rarity: "N", emoji: "🐱", name: "おひるね ネコ", en: "How are you?", ja: "げんきですか？" },
    { id: "gc03", rarity: "N", emoji: "🐰", name: "ぴょんぴょん ウサギ", en: "I'm fine, thank you.", ja: "げんきです、ありがとう。" },
    { id: "gc04", rarity: "N", emoji: "🍎", name: "まっかな リンゴ", en: "I like apples.", ja: "りんごが すきです。" },
    { id: "gc05", rarity: "N", emoji: "🍌", name: "あまい バナナ", en: "Do you want one?", ja: "ひとつ ほしい？" },
    { id: "gc06", rarity: "N", emoji: "✏️", name: "まほうの エンピツ", en: "This is my pencil.", ja: "これは わたしの えんぴつです。" },
    { id: "gc07", rarity: "N", emoji: "⚽", name: "シュート ボール", en: "Let's play soccer!", ja: "サッカーを しよう！" },
    { id: "gc08", rarity: "N", emoji: "🚌", name: "まちの バス", en: "I go by bus.", ja: "バスで いきます。" },
    { id: "gc09", rarity: "N", emoji: "☀️", name: "にこにこ タイヨウ", en: "It is sunny today.", ja: "きょうは はれだよ。" },
    { id: "gc10", rarity: "N", emoji: "🌙", name: "みかづき ムーン", en: "Good night!", ja: "おやすみなさい！" },
    { id: "gc11", rarity: "N", emoji: "🎂", name: "お祝い ケーキ", en: "Happy birthday!", ja: "おたんじょうび おめでとう！" },
    { id: "gc12", rarity: "N", emoji: "🎒", name: "ぼうけん リュック", en: "See you tomorrow!", ja: "また あしたね！" },
    { id: "gc13", rarity: "N", emoji: "🌸", name: "はるの サクラ", en: "I like spring best.", ja: "はるが いちばん すき。" },
    { id: "gc14", rarity: "N", emoji: "⛄", name: "ゆきだるまクン", en: "It is very cold.", ja: "とても さむいよ。" },
    { id: "gc15", rarity: "N", emoji: "🎹", name: "メロディ ピアノ", en: "I can play the piano.", ja: "ピアノを ひけるよ。" },
    { id: "gc16", rarity: "N", emoji: "📚", name: "ものしり ずかん", en: "I study English.", ja: "えいごを べんきょうします。" },
    // R (10)
    { id: "gc17", rarity: "R", emoji: "🐼", name: "にんきもの パンダ", en: "Nice to meet you!", ja: "はじめまして！" },
    { id: "gc18", rarity: "R", emoji: "🦒", name: "のっぽの キリン", en: "He is very tall.", ja: "かれは とても せがたかい。" },
    { id: "gc19", rarity: "R", emoji: "🐬", name: "ジャンプ イルカ", en: "Can you swim fast?", ja: "はやく およげる？" },
    { id: "gc20", rarity: "R", emoji: "🚄", name: "ちょうそく トレイン", en: "What time is it now?", ja: "いま なんじですか？" },
    { id: "gc21", rarity: "R", emoji: "🧭", name: "きんの コンパス", en: "Where are you from?", ja: "どこ しゅっしんですか？" },
    { id: "gc22", rarity: "R", emoji: "🎸", name: "ロック ギター", en: "That's a great idea!", ja: "それは すばらしい アイデアだ！" },
    { id: "gc23", rarity: "R", emoji: "🎁", name: "サプライズ ボックス", en: "Here you are!", ja: "はい、どうぞ！" },
    { id: "gc24", rarity: "R", emoji: "🦋", name: "にじの チョウチョ", en: "Have a nice day!", ja: "よい 1にちを！" },
    { id: "gc25", rarity: "R", emoji: "🛸", name: "スペース ユーフォー", en: "What are you doing?", ja: "いま なにを しているの？" },
    { id: "gc26", rarity: "R", emoji: "🏆", name: "かがやく トロフィー", en: "You are amazing!", ja: "きみは すごいよ！" },
    // SR (6)
    { id: "gc27", rarity: "SR", emoji: "💧", name: "スライムキングの しずく", en: "Never give up!", ja: "けっして あきらめない！" },
    { id: "gc28", rarity: "SR", emoji: "🐉", name: "ほのおの ベビードラゴン", en: "Let's do our best!", ja: "いっしょに ぜんりょくで がんばろう！" },
    { id: "gc29", rarity: "SR", emoji: "🤖", name: "クリスタル ゴーレム", en: "Practice makes perfect!", ja: "れんしゅうすれば かならず じょうずになる！" },
    { id: "gc30", rarity: "SR", emoji: "🦄", name: "スター ユニコーン", en: "Believe in yourself!", ja: "じぶんを しんじて！" },
    { id: "gc31", rarity: "SR", emoji: "🏰", name: "まほうの おしろ", en: "Welcome to our castle!", ja: "わたしたちの おしろへ ようこそ！" },
    { id: "gc32", rarity: "SR", emoji: "🌟", name: "ながれぼしの かけら", en: "Dreams come true!", ja: "ゆめは かなうよ！" },
    // UR (5)
    { id: "gc33", rarity: "UR", emoji: "🦉", name: "でんせつの 勇者ホーくん", en: "I am an Eiken Grade 5 Hero!", ja: "ぼくは えいけん5きゅう ヒーローだ！" },
    { id: "gc34", rarity: "UR", emoji: "🔥", name: "キング ファイアドラゴン", en: "Nothing is impossible!", ja: "ふかのうな ことなんて ない！" },
    { id: "gc35", rarity: "UR", emoji: "🦅", name: "てんくうの サンダーフェニックス", en: "Fly high into the sky!", ja: "おおぞらへ たかく はばたけ！" },
    { id: "gc36", rarity: "UR", emoji: "👑", name: "えいけん5きゅう グランドクラウン", en: "Congratulations! You passed!", ja: "おめでとう！ごうかくだ！" },
    { id: "gc37", rarity: "UR", emoji: "🦎", name: "レインボー カメレオン王", en: "Change your colors and shine!", ja: "じぶんの いろに かわって かがやけ！" }
  ],

  // じっせき（達成するとコイン報酬！）
  achievements: [
    { id: "a01", emoji: "🌱", name: "はじめての 1もん", desc: "クイズを 1もん とく", reward: 30, check: (s) => s.totalSolved >= 1 },
    { id: "a02", emoji: "⭐", name: "ステージ はつクリア", desc: "ステージを 1つ クリア", reward: 50, check: (s) => Object.values(s.stageRecords).filter((r) => r.cleared).length >= 1 },
    { id: "a03", emoji: "🔥", name: "5れんぞく コンボ", desc: "5もん れんぞく せいかい", reward: 60, check: (s) => s.bestCombo >= 5 },
    { id: "a04", emoji: "⚡", name: "10れんぞく コンボ", desc: "10もん れんぞく せいかい", reward: 120, check: (s) => s.bestCombo >= 10 },
    { id: "a05", emoji: "💎", name: "パーフェクト！", desc: "ステージで 100% せいかい", reward: 80, check: (s) => s.perfectClears >= 1 },
    { id: "a25", emoji: "🦎", name: "カメレオン ハンター", desc: "カメレオン・キャッチで 600てん いじょう", reward: 90, check: (s) => (s.highScores?.chameleon || 0) >= 600 },
    { id: "a26", emoji: "🌈", name: "カメレオン マスター", desc: "カメレオン・キャッチで 1800てん いじょう", reward: 200, check: (s) => (s.highScores?.chameleon || 0) >= 1800 },
    { id: "a06", emoji: "🫧", name: "バブル ハンター", desc: "バブルアクションで 500てん いじょう", reward: 80, check: (s) => (s.highScores?.bubble || 0) >= 500 },
    { id: "a07", emoji: "🫧", name: "バブル マスター", desc: "バブルアクションで 1500てん いじょう", reward: 160, check: (s) => (s.highScores?.bubble || 0) >= 1500 },
    { id: "a08", emoji: "⏱️", name: "スピード ランナー", desc: "60びょうアタックで 8もん いじょう せいかい", reward: 90, check: (s) => (s.highScores?.speed || 0) >= 8 },
    { id: "a09", emoji: "⏱️", name: "おんそく ヒーロー", desc: "60びょうアタックで 15もん いじょう せいかい", reward: 180, check: (s) => (s.highScores?.speed || 0) >= 15 },
    { id: "a10", emoji: "🎁", name: "はじめての ガチャ", desc: "おたからガチャを 1かい まわす", reward: 50, check: (s) => (s.gachaPulls || 0) >= 1 },
    { id: "a11", emoji: "🃏", name: "カード コレクター", desc: "ガチャカードを 10しゅるい あつめる", reward: 150, check: (s) => (s.ownedCards || []).length >= 10 },
    { id: "a12", emoji: "🌈", name: "UR でんせつゲット！", desc: "レア度 UR の カードを てにいれる", reward: 200, check: (s) => (s.ownedCards || []).some((id) => ["gc33", "gc34", "gc35", "gc36", "gc37"].includes(id)) },
    { id: "a13", emoji: "🎩", name: "おしゃれ デビュー", desc: "ショップで そうびを 1つ かう", reward: 60, check: (s) => (s.ownedShop || []).length >= 4 },
    { id: "a14", emoji: "🎓", name: "ミニもし ごうかく", desc: "ほんばんミニもしで ごうかくする", reward: 120, check: (s) => s.mockPassed >= 1 },
    { id: "a15", emoji: "👑", name: "グランドもし ごうかく", desc: "20もん グランドもしで ごうかくする", reward: 250, check: (s) => (s.grandMockPassed || 0) >= 1 },
    { id: "a16", emoji: "💚", name: "はじまりの森 せいは", desc: "スライムキングを たおす", reward: 120, check: (s) => Boolean(s.stageRecords?.vocab_4?.cleared) },
    { id: "a17", emoji: "🧡", name: "もぐもぐ村 せいは", desc: "スポーツドラゴンを たおす", reward: 150, check: (s) => Boolean(s.stageRecords?.vocab_9?.cleared) },
    { id: "a18", emoji: "💙", name: "まなびの城 せいは", desc: "かいわ・ぶんぽうの ボスを たおす", reward: 150, check: (s) => Boolean(s.stageRecords?.gram_6?.cleared) },
    { id: "a19", emoji: "💜", name: "パズル遺跡 せいは", desc: "ならべかえの ボスを たおす", reward: 150, check: (s) => Boolean(s.stageRecords?.reorder_4?.cleared) },
    { id: "a20", emoji: "💛", name: "天空の島 せいは", desc: "リスニングの ボスを たおす", reward: 180, check: (s) => Boolean(s.stageRecords?.listen_4?.cleared) },
    { id: "a21", emoji: "📚", name: "50もん げきは", desc: "ぜんぶで 50もん とく", reward: 100, check: (s) => s.totalSolved >= 50 },
    { id: "a22", emoji: "🚀", name: "150もん げきは", desc: "ぜんぶで 150もん とく", reward: 200, check: (s) => s.totalSolved >= 150 },
    { id: "a23", emoji: "🌍", name: "300もん げきは", desc: "ぜんぶで 300もん とく", reward: 350, check: (s) => s.totalSolved >= 300 },
    { id: "a24", emoji: "🏅", name: "10ステージ クリア", desc: "10この ステージを クリア", reward: 200, check: (s) => Object.values(s.stageRecords).filter((r) => r.cleared).length >= 10 }
  ]
};
