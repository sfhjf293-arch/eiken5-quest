// 英検5級 クエスト — 厳選225問 学習データベース
// 英検5級公式出題範囲（単語・会話・空欄補充・語句整序・リスニング）完全準拠

window.EIKEN5_DATA = {
  ranks: [
    { level: 1, xp: 0, title: "たまご ぼうけんか", badge: "🥚" },
    { level: 2, xp: 80, title: "ひよこ チャレンジャー", badge: "🐣" },
    { level: 3, xp: 200, title: "ことり リーダー", badge: "🐤" },
    { level: 4, xp: 360, title: "ふくろう たんけんたい", badge: "🦉" },
    { level: 5, xp: 560, title: "えいご スカウト", badge: "🧭" },
    { level: 6, xp: 820, title: "ワード ナイト", badge: "🛡️" },
    { level: 7, xp: 1120, title: "リスニング ヒーロー", badge: "🎧" },
    { level: 8, xp: 1480, title: "スター チャンピオン", badge: "🌟" },
    { level: 9, xp: 1900, title: "グランド エクスプローラー", badge: "🚀" },
    { level: 10, xp: 2400, title: "えいけん5きゅう マスター", badge: "👑" }
  ],

  vocabStages: [
    {
      id: "vocab_1",
      title: "どうぶつ・しぜん",
      subtitle: "Animals & Nature",
      icon: "🦁",
      color: "#FF8A2B",
      words: [
        { id: "v001", en: "dog", ja: "いぬ", kana: "ドッグ", emoji: "🐶", exEn: "I have a cute dog.", exJa: "わたしは かわいい いぬを かっています。" },
        { id: "v002", en: "cat", ja: "ねこ", kana: "キャット", emoji: "🐱", exEn: "This cat is white.", exJa: "この ねこは しろいです。" },
        { id: "v003", en: "bird", ja: "とり", kana: "バード", emoji: "🐦", exEn: "Look at that small bird.", exJa: "あの ちいさな とりを みて。" },
        { id: "v004", en: "fish", ja: "さかな", kana: "フィッシュ", emoji: "🐟", exEn: "I like fish very much.", exJa: "わたしは さかなが とても すきです。" },
        { id: "v005", en: "rabbit", ja: "うさぎ", kana: "ラビット", emoji: "🐰", exEn: "The rabbit has long ears.", exJa: "その うさぎは ながい みみを もっています。" },
        { id: "v006", en: "bear", ja: "くま", kana: "ベアー", emoji: "🐻", exEn: "That big bear is brown.", exJa: "あの おおきな くまは ちゃいろです。" },
        { id: "v007", en: "monkey", ja: "さる", kana: "モンキー", emoji: "🐵", exEn: "The monkey likes bananas.", exJa: "その さるは バナナが すきです。" },
        { id: "v008", en: "flower", ja: "はな", kana: "フラワー", emoji: "🌸", exEn: "This flower is very pretty.", exJa: "この はなは とても きれいです。" },
        { id: "v009", en: "tree", ja: "き", kana: "ツリー", emoji: "🌳", exEn: "There is a tall tree in the park.", exJa: "こうえんに たかい きが あります。" },
        { id: "v010", en: "river", ja: "かわ", kana: "リバー", emoji: "🏞️", exEn: "We walk by the river.", exJa: "わたしたちは かわの そばを あるきます。" },
        { id: "v011", en: "mountain", ja: "やま", kana: "マウンテン", emoji: "⛰️", exEn: "Mt. Fuji is a high mountain.", exJa: "ふじさんは たかい やまです。" },
        { id: "v012", en: "sun", ja: "たいよう", kana: "サン", emoji: "☀️", exEn: "The sun is very bright today.", exJa: "きょうは たいようが とても まぶしいです。" },
        { id: "v013", en: "moon", ja: "つき", kana: "ムーン", emoji: "🌙", exEn: "The moon is round tonight.", exJa: "こんやの つきは まるいです。" },
        { id: "v014", en: "rain", ja: "あめ", kana: "レイン", emoji: "🌧️", exEn: "I like the sound of rain.", exJa: "わたしは あめの おとが すきです。" },
        { id: "v015", en: "snow", ja: "ゆき", kana: "スノウ", emoji: "❄️", exEn: "Children love white snow.", exJa: "こどもたちは しろい ゆきが だいすきです。" }
      ]
    },
    {
      id: "vocab_2",
      title: "たべもの・のみもの",
      subtitle: "Food & Drinks",
      icon: "🍎",
      color: "#EF4444",
      words: [
        { id: "v016", en: "apple", ja: "りんご", kana: "アップル", emoji: "🍎", exEn: "I eat an apple every morning.", exJa: "わたしは まいあさ りんごを たべます。" },
        { id: "v017", en: "orange", ja: "オレンジ・みかん", kana: "オレンジ", emoji: "🍊", exEn: "This orange is sweet.", exJa: "この オレンジは あまいです。" },
        { id: "v018", en: "banana", ja: "バナナ", kana: "バナナ", emoji: "🍌", exEn: "Do you want a banana?", exJa: "バナナは ほしいですか？" },
        { id: "v019", en: "bread", ja: "パン", kana: "ブレッド", emoji: "🍞", exEn: "I have bread for breakfast.", exJa: "あさごはんに パンを たべます。" },
        { id: "v020", en: "rice", ja: "ごはん・こめ", kana: "ライス", emoji: "🍚", exEn: "Japanese rice is delicious.", exJa: "にほんの ごはんは おいしいです。" },
        { id: "v021", en: "egg", ja: "たまご", kana: "エッグ", emoji: "🥚", exEn: "My mother cooks eggs.", exJa: "おかあさんは たまごを りょうりします。" },
        { id: "v022", en: "cake", ja: "ケーキ", kana: "ケイク", emoji: "🎂", exEn: "This birthday cake is yummy.", exJa: "この たんじょうびケーキは おいしいです。" },
        { id: "v023", en: "milk", ja: "ぎゅうにゅう", kana: "ミルク", emoji: "🥛", exEn: "I drink milk every day.", exJa: "わたしは まいにち ぎゅうにゅうを のみます。" },
        { id: "v024", en: "water", ja: "みず", kana: "ウォーター", emoji: "💧", exEn: "Can I have some water?", exJa: "おみずを いただけますか？" },
        { id: "v025", en: "tea", ja: "おちゃ・こうちゃ", kana: "ティー", emoji: "🍵", exEn: "My grandmother drinks green tea.", exJa: "おばあちゃんは りょくちゃを のみます。" },
        { id: "v026", en: "juice", ja: "ジュース", kana: "ジュース", emoji: "🧃", exEn: "I like apple juice.", exJa: "わたしは りんごジュースが すきです。" },
        { id: "v027", en: "breakfast", ja: "あさごはん", kana: "ブレックファスト", emoji: "🍳", exEn: "I eat breakfast at seven.", exJa: "7じに あさごはんを たべます。" },
        { id: "v028", en: "lunch", ja: "ひるごはん", kana: "ランチ", emoji: "🍱", exEn: "Let's eat lunch together.", exJa: "いっしょに ひるごはんを たべよう。" },
        { id: "v029", en: "dinner", ja: "ばんごはん", kana: "ディナー", emoji: "🍛", exEn: "What is for dinner today?", exJa: "きょうの ばんごはんは なに？" },
        { id: "v030", en: "hungry", ja: "おなかがすいた", kana: "ハングリー", emoji: "😋", exEn: "I am very hungry now.", exJa: "いま とても おなかが すいています。" }
      ]
    },
    {
      id: "vocab_3",
      title: "がっこう・べんきょう",
      subtitle: "School & Study",
      icon: "🏫",
      color: "#2DA8FF",
      words: [
        { id: "v031", en: "school", ja: "がっこう", kana: "スクール", emoji: "🏫", exEn: "I go to school by bus.", exJa: "わたしは バスで がっこうに いきます。" },
        { id: "v032", en: "teacher", ja: "せんせい", kana: "ティーチャー", emoji: "👩‍🏫", exEn: "Ms. Sato is our English teacher.", exJa: "さとうせんせいは わたしたちの えいごの せんせいです。" },
        { id: "v033", en: "student", ja: "せいと", kana: "スチューデント", emoji: "🎒", exEn: "Ken is a good student.", exJa: "ケンは よい せいとです。" },
        { id: "v034", en: "classroom", ja: "きょうしつ", kana: "クラスルーム", emoji: "🧑‍🎓", exEn: "Our classroom is clean.", exJa: "わたしたちの きょうしつは きれいです。" },
        { id: "v035", en: "desk", ja: "つくえ", kana: "デスク", emoji: "🪑", exEn: "My book is on the desk.", exJa: "わたしの ほんは つくえの うえに あります。" },
        { id: "v036", en: "chair", ja: "いす", kana: "チェアー", emoji: "💺", exEn: "Please sit on this chair.", exJa: "この いすに すわって ください。" },
        { id: "v037", en: "notebook", ja: "ノート", kana: "ノートブック", emoji: "📓", exEn: "Open your notebook, please.", exJa: "ノートを ひらいて ください。" },
        { id: "v038", en: "pencil", ja: "えんぴつ", kana: "ペンシル", emoji: "✏️", exEn: "I have three pencils.", exJa: "わたしは えんぴつを 3ぼん もっています。" },
        { id: "v039", en: "ruler", ja: "じょうぎ", kana: "ルーラー", emoji: "📏", exEn: "Can I use your ruler?", exJa: "あなたの じょうぎを つかっても いいですか？" },
        { id: "v040", en: "library", ja: "としょかん", kana: "ライブラリー", emoji: "📚", exEn: "I read books in the library.", exJa: "としょかんで ほんを よみます。" },
        { id: "v041", en: "homework", ja: "しゅくだい", kana: "ホームワーク", emoji: "📝", exEn: "I do my homework after dinner.", exJa: "ばんごはんの あとに しゅくだいを します。" },
        { id: "v042", en: "music", ja: "おんがく", kana: "ミュージック", emoji: "🎵", exEn: "I like music class.", exJa: "おんがくの じゅぎょうが すきです。" },
        { id: "v043", en: "math", ja: "さんすう・すうがく", kana: "マス", emoji: "🔢", exEn: "Math is fun for me.", exJa: "さんすうは わたしにとって たのしいです。" },
        { id: "v044", en: "science", ja: "りか・かがく", kana: "サイエンス", emoji: "🔬", exEn: "We study science on Tuesday.", exJa: "かようびに りかを べんきょうします。" },
        { id: "v045", en: "English", ja: "えいご", kana: "イングリッシュ", emoji: "🔤", exEn: "Let's speak English together!", exJa: "いっしょに えいごを はなそう！" }
      ]
    },
    {
      id: "vocab_4",
      title: "かぞく・ひと",
      subtitle: "Family & People",
      icon: "👨‍👩‍👧‍👦",
      color: "#EC4899",
      words: [
        { id: "v046", en: "father", ja: "おとうさん・ちち", kana: "ファーザー", emoji: "👨", exEn: "My father cooks very well.", exJa: "おとうさんは りょうりが とても じょうずです。" },
        { id: "v047", en: "mother", ja: "おかあさん・はは", kana: "マザー", emoji: "👩", exEn: "My mother likes flowers.", exJa: "おかあさんは はなが すきです。" },
        { id: "v048", en: "brother", ja: "あに・おとうと", kana: "ブラザー", emoji: "👦", exEn: "My brother plays soccer.", exJa: "おにいちゃん（おとうと）は サッカーを します。" },
        { id: "v049", en: "sister", ja: "あね・いもうと", kana: "シスター", emoji: "👧", exEn: "My sister is eight years old.", exJa: "いもうとは 8さいです。" },
        { id: "v050", en: "grandfather", ja: "おじいさん", kana: "グランドファーザー", emoji: "👴", exEn: "My grandfather lives in Kyoto.", exJa: "おじいさんは きょうとに すんでいます。" },
        { id: "v051", en: "grandmother", ja: "おばあさん", kana: "グランドマザー", emoji: "👵", exEn: "My grandmother makes nice cakes.", exJa: "おばあちゃんは おいしい ケーキを つくります。" },
        { id: "v052", en: "friend", ja: "ともだち", kana: "フレンド", emoji: "🤝", exEn: "Tom is my best friend.", exJa: "トムは わたしの いちばんの ともだちです。" },
        { id: "v053", en: "boy", ja: "おとこのこ", kana: "ボーイ", emoji: "🧑", exEn: "Who is that boy?", exJa: "あの おとこのこは だれですか？" },
        { id: "v054", en: "girl", ja: "おんなのこ", kana: "ガール", emoji: "👧", exEn: "That girl is my cousin.", exJa: "あの おんなのこは わたしの いとこです。" },
        { id: "v055", en: "baby", ja: "あかちゃん", kana: "ベイビー", emoji: "👶", exEn: "The baby is sleeping now.", exJa: "あかちゃんは いま ねています。" },
        { id: "v056", en: "doctor", ja: "おいしゃさん", kana: "ドクター", emoji: "🩺", exEn: "My uncle is a kind doctor.", exJa: "おじは やさしい おいしゃさんです。" },
        { id: "v057", en: "singer", ja: "かしゅ", kana: "シンガー", emoji: "🎤", exEn: "She is a famous singer.", exJa: "かのじょは ゆうめいな かしゅです。" },
        { id: "v058", en: "cook", ja: "りょうりにん・コック", kana: "クック", emoji: "👨‍🍳", exEn: "He wants to be a cook.", exJa: "かれは コックさんに なりたいです。" },
        { id: "v059", en: "driver", ja: "うんてんしゅ", kana: "ドライバー", emoji: "🚌", exEn: "That bus driver is very friendly.", exJa: "あの バスの うんてんしゅは とても しんせつです。" },
        { id: "v060", en: "family", ja: "かぞく", kana: "ファミリー", emoji: "🏡", exEn: "I love my family.", exJa: "わたしは かぞくが だいすきです。" }
      ]
    },
    {
      id: "vocab_5",
      title: "まいにちの うごき",
      subtitle: "Daily Actions",
      icon: "🏃",
      color: "#22C55E",
      words: [
        { id: "v061", en: "play", ja: "あそぶ・ひく・する", kana: "プレイ", emoji: "⚽", exEn: "I play tennis after school.", exJa: "ほうかご テニスを します。" },
        { id: "v062", en: "study", ja: "べんきょうする", kana: "スタディ", emoji: "📖", exEn: "I study English every day.", exJa: "まいにち えいごを べんきょうします。" },
        { id: "v063", en: "watch", ja: "みる（テレビなど）", kana: "ウォッチ", emoji: "📺", exEn: "We watch TV at night.", exJa: "よるに テレビを みます。" },
        { id: "v064", en: "read", ja: "よむ", kana: "リード", emoji: "📕", exEn: "She reads a comic book.", exJa: "かのじょは まんがを よみます。" },
        { id: "v065", en: "write", ja: "かく", kana: "ライト", emoji: "✍️", exEn: "Please write your name here.", exJa: "ここに なまえを かいて ください。" },
        { id: "v066", en: "listen", ja: "きく", kana: "リスン", emoji: "👂", exEn: "I listen to music every morning.", exJa: "まいあさ おんがくを ききます。" },
        { id: "v067", en: "speak", ja: "はなす", kana: "スピーク", emoji: "🗣️", exEn: "Can you speak Japanese?", exJa: "にほんごを はなせますか？" },
        { id: "v068", en: "eat", ja: "たべる", kana: "イート", emoji: "🍽️", exEn: "Let's eat ice cream!", exJa: "アイスクリームを たべよう！" },
        { id: "v069", en: "drink", ja: "のむ", kana: "ドリンク", emoji: "🥤", exEn: "I drink orange juice.", exJa: "オレンジジュースを のみます。" },
        { id: "v070", en: "walk", ja: "あるく", kana: "ウォーク", emoji: "🚶", exEn: "I walk to school with Ken.", exJa: "ケンと がっこうまで あるきます。" },
        { id: "v071", en: "run", ja: "はしる", kana: "ラン", emoji: "🏃", exEn: "My dog can run very fast.", exJa: "わたしの いぬは とても はやく はしれます。" },
        { id: "v072", en: "swim", ja: "およぐ", kana: "スイム", emoji: "🏊", exEn: "I swim in the pool in summer.", exJa: "なつは プールで およぎます。" },
        { id: "v073", en: "sleep", ja: "ねむる・ねる", kana: "スリープ", emoji: "😴", exEn: "Cats sleep for many hours.", exJa: "ねこは ながい じかん ねます。" },
        { id: "v074", en: "open", ja: "あける・ひらく", kana: "オープン", emoji: "🚪", exEn: "Open the door, please.", exJa: "ドアを あけて ください。" },
        { id: "v075", en: "help", ja: "てつだう・たすける", kana: "ヘルプ", emoji: "🤲", exEn: "I help my mother on Sunday.", exJa: "にちようびに おかあさんを てつだいます。" }
      ]
    },
    {
      id: "vocab_6",
      title: "ようび・つき・きせつ",
      subtitle: "Calendar & Seasons",
      icon: "📅",
      color: "#8B5CF6",
      words: [
        { id: "v076", en: "Sunday", ja: "にちようび", kana: "サンデイ", emoji: "☀️", exEn: "I go to the park on Sunday.", exJa: "にちようびに こうえんへ いきます。" },
        { id: "v077", en: "Monday", ja: "げつようび", kana: "マンデイ", emoji: "🌙", exEn: "School starts on Monday.", exJa: "げつようびに がっこうが はじまります。" },
        { id: "v078", en: "Wednesday", ja: "すいようび", kana: "ウェンズデイ", emoji: "💧", exEn: "We have music on Wednesday.", exJa: "すいようびに おんがくが あります。" },
        { id: "v079", en: "Friday", ja: "きんようび", kana: "フライデイ", emoji: "✨", exEn: "Friday is my favorite day.", exJa: "きんようびは いちばん すきな ようびです。" },
        { id: "v080", en: "Saturday", ja: "どようび", kana: "サタデイ", emoji: "🎉", exEn: "What do you do on Saturday?", exJa: "どようびは なにを しますか？" },
        { id: "v081", en: "January", ja: "1がつ", kana: "ジャニュアリー", emoji: "🎍", exEn: "January is very cold.", exJa: "1がつは とても さむいです。" },
        { id: "v082", en: "April", ja: "4がつ", kana: "エイプリル", emoji: "🌷", exEn: "My birthday is in April.", exJa: "わたしの たんじょうびは 4がつです。" },
        { id: "v083", en: "August", ja: "8がつ", kana: "オーガスト", emoji: "🌻", exEn: "August is hot in Japan.", exJa: "にほんの 8がつは あついです。" },
        { id: "v084", en: "December", ja: "12がつ", kana: "ディセンバー", emoji: "🎄", exEn: "Christmas is in December.", exJa: "クリスマスは 12がつに あります。" },
        { id: "v085", en: "spring", ja: "はる", kana: "スプリング", emoji: "🌸", exEn: "I like spring best.", exJa: "はるが いちばん すきです。" },
        { id: "v086", en: "summer", ja: "なつ", kana: "サマー", emoji: "🏖️", exEn: "We go to the sea in summer.", exJa: "なつに うみへ いきます。" },
        { id: "v087", en: "autumn", ja: "あき", kana: "オータム", emoji: "🍁", exEn: "Leaves turn red in autumn.", exJa: "あきに はっぱが あかく なります。" },
        { id: "v088", en: "winter", ja: "ふゆ", kana: "ウィンター", emoji: "⛄", exEn: "It snows a lot in winter.", exJa: "ふゆは ゆきが たくさん ふります。" },
        { id: "v089", en: "today", ja: "きょう", kana: "トゥデイ", emoji: "📆", exEn: "It is sunny today.", exJa: "きょうは はれです。" },
        { id: "v090", en: "tomorrow", ja: "あした", kana: "トゥモロウ", emoji: "🌅", exEn: "See you tomorrow!", exJa: "また あしたね！" }
      ]
    },
    {
      id: "vocab_7",
      title: "ばしょ・のりもの",
      subtitle: "Places & Vehicles",
      icon: "🚃",
      color: "#0EA5E9",
      words: [
        { id: "v091", en: "park", ja: "こうえん", kana: "パーク", emoji: "🌳", exEn: "Let's play in the park.", exJa: "こうえんで あそぼう。" },
        { id: "v092", en: "station", ja: "えき", kana: "ステーション", emoji: "🚉", exEn: "Where is the station?", exJa: "えきは どこですか？" },
        { id: "v093", en: "hospital", ja: "びょういん", kana: "ホスピタル", emoji: "🏥", exEn: "The hospital is near here.", exJa: "びょういんは この ちかくに あります。" },
        { id: "v094", en: "store", ja: "おみせ", kana: "ストアー", emoji: "🏪", exEn: "I buy snacks at the store.", exJa: "おみせで おかしを かいます。" },
        { id: "v095", en: "zoo", ja: "どうぶつえん", kana: "ズー", emoji: "🦒", exEn: "We see pandas at the zoo.", exJa: "どうぶつえんで パンダを みます。" },
        { id: "v096", en: "museum", ja: "はくぶつかん", kana: "ミュージアム", emoji: "🏛️", exEn: "This museum has dinosaur bones.", exJa: "この はくぶつかんには きょうりゅうの ほねが あります。" },
        { id: "v097", en: "house", ja: "いえ", kana: "ハウス", emoji: "🏠", exEn: "Welcome to my house!", exJa: "わたしの いえへ ようこそ！" },
        { id: "v098", en: "room", ja: "へや", kana: "ルーム", emoji: "🛏️", exEn: "Clean your room, please.", exJa: "へやを そうじして ください。" },
        { id: "v099", en: "kitchen", ja: "だいどころ", kana: "キッチン", emoji: "🍳", exEn: "Mom is in the kitchen.", exJa: "おかあさんは だいどころに います。" },
        { id: "v100", en: "garden", ja: "にわ", kana: "ガーデン", emoji: "🌻", exEn: "Flowers bloom in the garden.", exJa: "にわに はなが さきます。" },
        { id: "v101", en: "bus", ja: "バス", kana: "バス", emoji: "🚌", exEn: "Take this bus to the zoo.", exJa: "どうぶつえんへは この バスに のってね。" },
        { id: "v102", en: "train", ja: "でんしゃ", kana: "トレイン", emoji: "🚃", exEn: "The train comes at eight.", exJa: "でんしゃは 8じに きます。" },
        { id: "v103", en: "bike", ja: "じてんしゃ", kana: "バイク", emoji: "🚲", exEn: "I ride my bike to the park.", exJa: "じてんしゃで こうえんに いきます。" },
        { id: "v104", en: "car", ja: "くるま", kana: "カー", emoji: "🚗", exEn: "My father has a blue car.", exJa: "おとうさんは あおい くるまを もっています。" },
        { id: "v105", en: "plane", ja: "ひこうき", kana: "プレイン", emoji: "✈️", exEn: "Look at the big plane in the sky!", exJa: "そらの おおきな ひこうきを みて！" }
      ]
    },
    {
      id: "vocab_8",
      title: "ようす・きもち",
      subtitle: "Feelings & Adjectives",
      icon: "🌈",
      color: "#F59E0B",
      words: [
        { id: "v106", en: "happy", ja: "うれしい・しあわせ", kana: "ハッピー", emoji: "😊", exEn: "I am very happy today!", exJa: "きょうは とても うれしいです！" },
        { id: "v107", en: "sad", ja: "かなしい", kana: "サッド", emoji: "😢", exEn: "Don't be sad.", exJa: "かなしまないでね。" },
        { id: "v108", en: "big", ja: "おおきい", kana: "ビッグ", emoji: "🐘", exEn: "An elephant is very big.", exJa: "ぞうは とても おおきいです。" },
        { id: "v109", en: "small", ja: "ちいさい", kana: "スモール", emoji: "🐜", exEn: "This bag is small.", exJa: "この かばんは ちいさいです。" },
        { id: "v110", en: "tall", ja: "せがたかい", kana: "トール", emoji: "🦒", exEn: "My brother is very tall.", exJa: "おにいちゃんは とても せが たかいです。" },
        { id: "v111", en: "fast", ja: "はやい", kana: "ファスト", emoji: "⚡", exEn: "This train is very fast.", exJa: "この でんしゃは とても はやいです。" },
        { id: "v112", en: "new", ja: "あたらしい", kana: "ニュー", emoji: "✨", exEn: "I have a new cap.", exJa: "あたらしい ぼうしを もっています。" },
        { id: "v113", en: "old", ja: "ふるい・としをとった", kana: "オールド", emoji: "🕰️", exEn: "This temple is very old.", exJa: "この おてらは とても ふるいです。" },
        { id: "v114", en: "hot", ja: "あつい", kana: "ホット", emoji: "🔥", exEn: "Be careful! The soup is hot.", exJa: "きをつけて！スープが あついよ。" },
        { id: "v115", en: "cold", ja: "さむい・つめたい", kana: "コールド", emoji: "🧊", exEn: "I want cold water.", exJa: "つめたい みずが ほしいです。" },
        { id: "v116", en: "nice", ja: "すてきな・やさしい", kana: "ナイス", emoji: "👍", exEn: "Have a nice day!", exJa: "よい 1にちを！" },
        { id: "v117", en: "busy", ja: "いそがしい", kana: "ビジー", emoji: "🏃‍♂️", exEn: "My father is busy today.", exJa: "おとうさんは きょう いそがしいです。" },
        { id: "v118", en: "cute", ja: "かわいい", kana: "キュート", emoji: "🎀", exEn: "That puppy is so cute!", exJa: "あの子犬は すごく かわいい！" },
        { id: "v119", en: "good", ja: "よい・じょうずな", kana: "グッド", emoji: "🌟", exEn: "You are a good singer.", exJa: "あなたは うたが じょうずですね。" },
        { id: "v120", en: "great", ja: "すばらしい・すごい", kana: "グレイト", emoji: "🏆", exEn: "That's a great idea!", exJa: "それは すばらしい アイデアだね！" }
      ]
    }
  ],

  grammarStages: [
    {
      id: "gram_1",
      title: "あいさつ・かいわ",
      subtitle: "Daily Conversation (大問2)",
      icon: "💬",
      color: "#FF8A2B",
      questions: [
        {
          id: "g001",
          speakerA: "A: How are you, Ken?",
          prompt: "B: (          ), thank you.",
          ja: "「けん、げんき？」「げんきだよ、ありがとう。」",
          choices: ["I'm fine", "I'm ten", "Yes, I am", "See you"],
          answer: 0,
          speakText: "How are you, Ken? I'm fine, thank you.",
          explain: "How are you?（げんきですか？）には I'm fine, thank you.（げんきです、ありがとう）とこたえるよ！"
        },
        {
          id: "g002",
          speakerA: "A: Nice to meet you.",
          prompt: "B: Nice to meet you, (          ).",
          ja: "「はじめまして。」「こちらこそ、はじめまして。」",
          choices: ["to", "too", "two", "very"],
          answer: 1,
          speakText: "Nice to meet you. Nice to meet you, too.",
          explain: "「〜も（こちらこそ）」は too（トゥー）！数字の two と まちがえないようにね。"
        },
        {
          id: "g003",
          speakerA: "A: (          ) old are you?",
          prompt: "B: I am eleven years old.",
          ja: "「なんさいですか？」「11さいです。」",
          choices: ["What", "Who", "How", "Where"],
          answer: 2,
          speakText: "How old are you? I am eleven years old.",
          explain: "ねんれいを きくときは How old are you?（ハウ オールド アー ユー？）だよ！"
        },
        {
          id: "g004",
          speakerA: "A: What (          ) is it now?",
          prompt: "B: It's three thirty.",
          ja: "「いま なんじですか？」「3じ30ぷんです。」",
          choices: ["day", "time", "color", "sport"],
          answer: 1,
          speakText: "What time is it now? It's three thirty.",
          explain: "じこくを きくときは What time is it?（いま なんじ？）と おぼえよう！"
        },
        {
          id: "g005",
          speakerA: "A: Here you are.",
          prompt: "B: (          ).",
          ja: "「はい、どうぞ。」「ありがとう。」",
          choices: ["Excuse me", "Thank you", "Good night", "You're welcome"],
          answer: 1,
          speakText: "Here you are. Thank you.",
          explain: "Here you are.（はい、どうぞ）と わたされたら Thank you.（ありがとう）と いうよ！"
        },
        {
          id: "g006",
          speakerA: "A: Thank you very much.",
          prompt: "B: (          ).",
          ja: "「どうも ありがとう。」「どういたしまして。」",
          choices: ["You're welcome", "Here you are", "I'm sorry", "Good morning"],
          answer: 0,
          speakText: "Thank you very much. You're welcome.",
          explain: "ありがとう の おへんじは You're welcome.（どういたしまして）だよ！"
        },
        {
          id: "g007",
          speakerA: "A: See you tomorrow, Yumi!",
          prompt: "B: (          )!",
          ja: "「またあしたね、ユミ！」「バイバイ！」",
          choices: ["Good morning", "See you", "Nice to meet you", "Excuse me"],
          answer: 1,
          speakText: "See you tomorrow, Yumi! See you!",
          explain: "わかれるときの あいさつ See you tomorrow! には See you!（またね！）と かえそう。"
        },
        {
          id: "g008",
          speakerA: "A: (          ) is your favorite color?",
          prompt: "B: I like blue best.",
          ja: "「いちばん すきな いろは なに？」「あおが いちばん すきだよ。」",
          choices: ["Who", "Where", "What", "When"],
          answer: 2,
          speakText: "What is your favorite color? I like blue best.",
          explain: "「なに」と きくときは What！ favorite は「おきにいり・いちばんすきな」という いみだよ。"
        },
        {
          id: "g009",
          speakerA: "A: Where are you (          )?",
          prompt: "B: I'm from Canada.",
          ja: "「どこの しゅっしんですか？」「カナダ しゅっしんです。」",
          choices: ["in", "at", "from", "to"],
          answer: 2,
          speakText: "Where are you from? I'm from Canada.",
          explain: "しゅっしんを きくときは Where are you from?、こたえは I'm from 〜 だよ！"
        },
        {
          id: "g010",
          speakerA: "A: Do you want some juice?",
          prompt: "B: (          ), please.",
          ja: "「ジュースは いかが？」「はい、おねがいします。」",
          choices: ["Yes", "No", "Fine", "Good"],
          answer: 0,
          speakText: "Do you want some juice? Yes, please.",
          explain: "ほしいときは Yes, please.（はい、おねがいします）、いらないときは No, thank you. だよ！"
        },
        {
          id: "g011",
          speakerA: "A: How is the (          ) today?",
          prompt: "B: It's sunny and warm.",
          ja: "「きょうの てんきは どう？」「はれていて あたたかいよ。」",
          choices: ["weather", "season", "subject", "music"],
          answer: 0,
          speakText: "How is the weather today? It's sunny and warm.",
          explain: "weather（ウェザー）は「てんき」！sunny（はれ）や rainy（あめ）と セットで おぼえよう。"
        },
        {
          id: "g012",
          speakerA: "A: What (          ) is it today?",
          prompt: "B: It's Friday.",
          ja: "「きょうは なんようび？」「きんようびだよ。」",
          choices: ["time", "day", "month", "year"],
          answer: 1,
          speakText: "What day is it today? It's Friday.",
          explain: "ようびを きくときは What day is it today? だよ！time（じかん）と まちがえないでね。"
        },
        {
          id: "g013",
          speakerA: "A: (          ) me. Where is the station?",
          prompt: "B: It's over there.",
          ja: "「すみません。えきは どこですか？」「あちらですよ。」",
          choices: ["Sorry", "Excuse", "Hello", "Thank"],
          answer: 1,
          speakText: "Excuse me. Where is the station? It's over there.",
          explain: "ひとに こえを かけるときの「すみません」は Excuse me.（エクスキューズ ミー）！"
        },
        {
          id: "g014",
          speakerA: "A: Happy birthday, Mika!",
          prompt: "B: Thank you! I'm so (          ).",
          ja: "「たんじょうび おめでとう、ミカ！」「ありがとう！とっても うれしい！」",
          choices: ["sad", "cold", "happy", "hungry"],
          answer: 2,
          speakText: "Happy birthday, Mika! Thank you! I'm so happy.",
          explain: "おたんじょうびを いわってもらって うれしいときは I'm so happy! だよ。"
        },
        {
          id: "g015",
          speakerA: "A: Let's play baseball after school.",
          prompt: "B: (          )!",
          ja: "「ほうかご やきゅうを しよう！」「いいね！」",
          choices: ["Good idea", "Good night", "You're welcome", "I'm sorry"],
          answer: 0,
          speakText: "Let's play baseball after school. Good idea!",
          explain: "Let's 〜（〜しよう！）に さんせいするときは Good idea!（いいね！）や Sure!（いいよ！）が ぴったり！"
        }
      ]
    },
    {
      id: "gram_2",
      title: "beどうし・do・can",
      subtitle: "Core Grammar (大問1)",
      icon: "🧩",
      color: "#2DA8FF",
      questions: [
        {
          id: "g016",
          prompt: "I (          ) a junior high school student.",
          ja: "わたしは ちゅうがくせいです。",
          choices: ["is", "am", "are", "be"],
          answer: 1,
          speakText: "I am a junior high school student.",
          explain: "I（わたしは）の うしろの beどうしは いつも am（アム）だよ！"
        },
        {
          id: "g017",
          prompt: "She (          ) my English teacher.",
          ja: "かのじょは わたしの えいごの せんせいです。",
          choices: ["am", "are", "is", "do"],
          answer: 2,
          speakText: "She is my English teacher.",
          explain: "He（かれ）や She（かのじょ）、1人のなまえ の うしろは is（イズ）を つかうよ！"
        },
        {
          id: "g018",
          prompt: "Ken and Tom (          ) good friends.",
          ja: "ケンと トムは なかよしの ともだちです。",
          choices: ["am", "is", "are", "does"],
          answer: 2,
          speakText: "Ken and Tom are good friends.",
          explain: "Ken and Tom は「2人」だから are（アー）を つかうよ！"
        },
        {
          id: "g019",
          prompt: "(          ) you like soccer?",
          ja: "あなたは サッカーが すきですか？",
          choices: ["Are", "Is", "Do", "Does"],
          answer: 2,
          speakText: "Do you like soccer?",
          explain: "like（すき）などの うごきの ことばを しつもんするとき、you の まえは Do を おくよ！"
        },
        {
          id: "g020",
          prompt: "A: Do you play the piano?  B: Yes, I (          ).",
          ja: "「ピアノを ひきますか？」「はい、ひきます。」",
          choices: ["am", "do", "can", "play"],
          answer: 1,
          speakText: "Do you play the piano? Yes, I do.",
          explain: "Do you 〜? で きかれたら、Yes, I do. / No, I don't. で こたえるのが ルール！"
        },
        {
          id: "g021",
          prompt: "My sister (          ) a cute cat.",
          ja: "わたしの いもうとは かわいい ねこを かっています。",
          choices: ["have", "has", "is", "are"],
          answer: 1,
          speakText: "My sister has a cute cat.",
          explain: "I と you 以外の「1人」（My sister）のとき、have は has（ハズ）に かわるよ！"
        },
        {
          id: "g022",
          prompt: "(          ) Ken speak English well?",
          ja: "ケンは じょうずに えいごを はなしますか？",
          choices: ["Do", "Does", "Is", "Are"],
          answer: 1,
          speakText: "Does Ken speak English well?",
          explain: "Ken（1人のひと）の しつもんは Do じゃなくて Does（ダズ）を つかうよ！"
        },
        {
          id: "g023",
          prompt: "A: Can you swim?  B: Yes, I (          ).",
          ja: "「およげますか？」「はい、およげます。」",
          choices: ["am", "do", "can", "swim"],
          answer: 2,
          speakText: "Can you swim? Yes, I can.",
          explain: "Can you 〜?（〜できますか？）で きかれたら Yes, I can. / No, I can't. で こたえよう！"
        },
        {
          id: "g024",
          prompt: "My bird can (          ) very high.",
          ja: "わたしの とりは とても たかく とべます。",
          choices: ["flies", "flying", "fly", "to fly"],
          answer: 2,
          speakText: "My bird can fly very high.",
          explain: "can（できる）の うしろは かならず もとの かたち（fly）に するよ！"
        },
        {
          id: "g025",
          prompt: "I (          ) like rainy days.",
          ja: "わたしは あめの ひが すきでは ありません。",
          choices: ["am not", "isn't", "don't", "doesn't"],
          answer: 2,
          speakText: "I don't like rainy days.",
          explain: "I の うしろで「〜しません」と いうときは don't（ドント）を つかうよ！"
        },
        {
          id: "g026",
          prompt: "Tom (          ) soccer every Saturday.",
          ja: "トムは まいしゅう どようびに サッカーを します。",
          choices: ["play", "plays", "playing", "is play"],
          answer: 1,
          speakText: "Tom plays soccer every Saturday.",
          explain: "Tom（1人のひと）が いつも すること には、どうしの うしろに s を つけて plays に するよ！"
        },
        {
          id: "g027",
          prompt: "I have two (          ) in my bag.",
          ja: "わたしは かばんの なかに ほんを 2さつ もっています。",
          choices: ["book", "books", "a book", "bookes"],
          answer: 1,
          speakText: "I have two books in my bag.",
          explain: "two（2つ）以上あるときは、なまえの うしろに s を つけて books に するよ！"
        },
        {
          id: "g028",
          prompt: "This is (          ) apple.",
          ja: "これは ひとつの りんごです。",
          choices: ["a", "an", "two", "many"],
          answer: 1,
          speakText: "This is an apple.",
          explain: "apple のように「あ・い・う・え・お」の おとで はじまる ことばの まえは a じゃなくて an だよ！"
        },
        {
          id: "g029",
          prompt: "I go to school (          ) eight o'clock.",
          ja: "わたしは 8じに がっこうへ いきます。",
          choices: ["in", "on", "at", "to"],
          answer: 2,
          speakText: "I go to school at eight o'clock.",
          explain: "じこく（8じ など）の まえは いつも at（アット）を つかうよ！"
        },
        {
          id: "g030",
          prompt: "We don't go to school (          ) Sunday.",
          ja: "わたしたちは にちようびに がっこうへ いきません。",
          choices: ["at", "in", "on", "of"],
          answer: 2,
          speakText: "We don't go to school on Sunday.",
          explain: "ようび（Sunday など）の まえは on（オン）！月（April）や季節（summer）は in だよ。"
        }
      ]
    },
    {
      id: "gram_3",
      title: "ぎもんし・いまのこと",
      subtitle: "Questions & Actions (大問1)",
      icon: "🔎",
      color: "#22C55E",
      questions: [
        {
          id: "g031",
          prompt: "(          ) is my notebook? — It's on the desk.",
          ja: "「わたしの ノートは どこ？」「つくえの うえだよ。」",
          choices: ["Who", "Where", "When", "What"],
          answer: 1,
          speakText: "Where is my notebook? It's on the desk.",
          explain: "ばしょ（「どこ？」）を きくときは Where（ウェア）を つかうよ！"
        },
        {
          id: "g032",
          prompt: "(          ) is that girl? — She is my sister.",
          ja: "「あの おんなのこは だれ？」「わたしの いもうとだよ。」",
          choices: ["Who", "What", "Where", "How"],
          answer: 0,
          speakText: "Who is that girl? She is my sister.",
          explain: "ひと（「だれ？」）を きくときは Who（フー）だよ！"
        },
        {
          id: "g033",
          prompt: "(          ) pen is this? — It's Ken's.",
          ja: "「これは だれの ペン？」「ケンの だよ。」",
          choices: ["Who", "Whose", "What", "Where"],
          answer: 1,
          speakText: "Whose pen is this? It's Ken's.",
          explain: "「だれの〜？」と きくときは Whose（フーズ）＋ もの の じゅんばんだよ！"
        },
        {
          id: "g034",
          prompt: "(          ) is your birthday? — It's May fifth.",
          ja: "「たんじょうびは いつ？」「5がつ 5か だよ。」",
          choices: ["Where", "Who", "When", "How"],
          answer: 2,
          speakText: "When is your birthday? It's May fifth.",
          explain: "「いつ？」と きくときは When（ウェン）を つかうよ！"
        },
        {
          id: "g035",
          prompt: "How (          ) cats do you have? — I have two.",
          ja: "「ねこを なんびき かっていますか？」「2ひき かっています。」",
          choices: ["much", "old", "many", "tall"],
          answer: 2,
          speakText: "How many cats do you have? I have two.",
          explain: "かず（「いくつ？ なんびき？」）を きくときは How many 〜? だよ！"
        },
        {
          id: "g036",
          prompt: "Ken is (          ) soccer in the park now.",
          ja: "ケンは いま こうえんで サッカーを しています。",
          choices: ["play", "plays", "playing", "played"],
          answer: 2,
          speakText: "Ken is playing soccer in the park now.",
          explain: "now（いま）〜している ときは「beどうし ＋ 〜ing」のかたち（is playing）に するよ！"
        },
        {
          id: "g037",
          prompt: "What are you (          ) now? — I'm reading a book.",
          ja: "「いま なにを しているの？」「ほんを よんでいるよ。」",
          choices: ["do", "does", "doing", "did"],
          answer: 2,
          speakText: "What are you doing now? I'm reading a book.",
          explain: "「いま なにを しているの？」は What are you doing now? の きまり文句だよ！"
        },
        {
          id: "g038",
          prompt: "(          ) run in the classroom!",
          ja: "きょうしつで はしっては いけません！",
          choices: ["No", "Not", "Don't", "Doesn't"],
          answer: 2,
          speakText: "Don't run in the classroom!",
          explain: "「〜してはいけません」と ちゅういするときは、はじめに Don't を つけるよ！"
        },
        {
          id: "g039",
          prompt: "(          ) the window, please. It's hot here.",
          ja: "まどを あけて ください。ここは あついです。",
          choices: ["Open", "Opens", "Opening", "To open"],
          answer: 0,
          speakText: "Open the window, please. It's hot here.",
          explain: "「〜してください」と おねがいするときは、うごきの ことば（Open）から はじめるよ！"
        },
        {
          id: "g040",
          prompt: "Look (          ) that cute dog!",
          ja: "あの かわいい いぬを みて！",
          choices: ["in", "on", "at", "to"],
          answer: 2,
          speakText: "Look at that cute dog!",
          explain: "「〜を みる」は Look at 〜（ルック アット）で セットだよ！"
        },
        {
          id: "g041",
          prompt: "I listen (          ) music every night.",
          ja: "わたしは まいばん おんがくを ききます。",
          choices: ["at", "to", "in", "on"],
          answer: 1,
          speakText: "I listen to music every night.",
          explain: "「〜を きく」は listen to 〜（リスン トゥ）で セットでおぼえよう！"
        },
        {
          id: "g042",
          prompt: "This is my brother. (          ) name is Yuki.",
          ja: "こちらは おとうとです。かれの なまえは ユウキです。",
          choices: ["He", "His", "Him", "Her"],
          answer: 1,
          speakText: "This is my brother. His name is Yuki.",
          explain: "おとこのひとの「かれの」は His（ヒズ）！おんなのひとの「かのじょの」は Her だよ。"
        },
        {
          id: "g043",
          prompt: "I have a sister. (          ) favorite fruit is peach.",
          ja: "わたしには いもうとが います。かのじょの すきな くだものは ももです。",
          choices: ["She", "His", "Her", "My"],
          answer: 2,
          speakText: "I have a sister. Her favorite fruit is peach.",
          explain: "おんなのひとの「かのじょの」は Her（ハー）を つかうよ！"
        },
        {
          id: "g044",
          prompt: "I go to the library (          ) bike.",
          ja: "わたしは じてんしゃで としょかんに いきます。",
          choices: ["in", "on", "by", "at"],
          answer: 2,
          speakText: "I go to the library by bike.",
          explain: "のりもの（「じてんしゃで」「バスで」）は by bike / by bus のように by を つかうよ！"
        },
        {
          id: "g045",
          prompt: "My father is (          ) dinner in the kitchen now.",
          ja: "おとうさんは いま だいどころで ばんごはんを つくっています。",
          choices: ["cook", "cooks", "cooking", "cooked"],
          answer: 2,
          speakText: "My father is cooking dinner in the kitchen now.",
          explain: "is ＋ 〜ing で「いま 〜しているところ」になるよ！cooking を えらぼう。"
        }
      ]
    }
  ],

  reorderStages: [
    {
      id: "reorder_1",
      title: "きほんの ぶんづくり",
      subtitle: "Basic Sentences (大問3)",
      icon: "🧱",
      color: "#8B5CF6",
      questions: [
        { id: "r001", ja: "わたしは トムです。", words: ["I", "am", "Tom"], endMark: ".", explain: "「わたしは〜です」は I am 〜 の じゅんばんだよ！" },
        { id: "r002", ja: "これは わたしの ペンです。", words: ["This", "is", "my", "pen"], endMark: ".", explain: "This is 〜（これは〜です）の うしろに my pen を おこう！" },
        { id: "r003", ja: "わたしは りんごが すきです。", words: ["I", "like", "apples"], endMark: ".", explain: "えいごは「だれが ＋ する ＋ なにを」の じゅんばん！ I → like → apples。" },
        { id: "r004", ja: "かれは わたしの ともだちです。", words: ["He", "is", "my", "friend"], endMark: ".", explain: "He is 〜（かれは〜です）の うしろに my friend を つなげよう！" },
        { id: "r005", ja: "わたしは サッカーが できます。", words: ["I", "can", "play", "soccer"], endMark: ".", explain: "「〜できる」は I can ＋ うごきのことば（play）＋ soccer の じゅんばん！" },
        { id: "r006", ja: "わたしは あたらしい かばんを もっています。", words: ["I", "have", "a", "new", "bag"], endMark: ".", explain: "a new bag（ひとつの あたらしい かばん）のかたまりを つくろう！" },
        { id: "r007", ja: "あの おおきな いぬを みて。", words: ["Look", "at", "that", "big", "dog"], endMark: ".", explain: "Look at（〜をみて）の うしろに that big dog を おくよ！" },
        { id: "r008", ja: "わたしは がっこうに あるいて いきます。", words: ["I", "walk", "to", "school"], endMark: ".", explain: "walk to school で「がっこうへ あるいていく」になるよ！" },
        { id: "r009", ja: "かのじょは えいごの せんせいです。", words: ["She", "is", "an", "English", "teacher"], endMark: ".", explain: "English の まえは an！ an English teacher で かたまりに しよう。" },
        { id: "r010", ja: "わたしたちは こうえんで あそびます。", words: ["We", "play", "in", "the", "park"], endMark: ".", explain: "ばしょ（in the park）は ぶんの うしろに おくのが えいごの コツ！" },
        { id: "r011", ja: "わたしは まいにち えいごを べんきょうします。", words: ["I", "study", "English", "every", "day"], endMark: ".", explain: "「いつ（every day）」は ぶんの いちばん うしろに おくよ！" },
        { id: "r012", ja: "ケンは ピアノを ひけません。", words: ["Ken", "cannot", "play", "the", "piano"], endMark: ".", explain: "楽器を ひくときは play the piano！ cannot の うしろに つなげよう。" },
        { id: "r013", ja: "わたしは すしが とても すきです。", words: ["I", "like", "sushi", "very", "much"], endMark: ".", explain: "very much（とても）は ぶんの さいごに おくよ！" },
        { id: "r014", ja: "いっしょに ひるごはんを たべよう。", words: ["Let's", "eat", "lunch", "together"], endMark: ".", explain: "Let's ＋ うごきのことば（eat）で「〜しよう！」になるよ。" },
        { id: "r015", ja: "きょうは とても あついです。", words: ["It", "is", "very", "hot", "today"], endMark: ".", explain: "てんきや きおんの ときは It is 〜 から はじめるよ！" }
      ]
    },
    {
      id: "reorder_2",
      title: "しつもん・おねがい",
      subtitle: "Questions & Commands (大問3)",
      icon: "🎯",
      color: "#EC4899",
      questions: [
        { id: "r016", ja: "あなたは ねこが すきですか？", words: ["Do", "you", "like", "cats"], endMark: "?", explain: "しつもんは Do you 〜? から はじめよう！" },
        { id: "r017", ja: "あなたは およげますか？", words: ["Can", "you", "swim"], endMark: "?", explain: "「〜できますか？」は Can you 〜? の じゅんばん！" },
        { id: "r018", ja: "あなたは なんさいですか？", words: ["How", "old", "are", "you"], endMark: "?", explain: "How old が せんとうに くるよ！そのあとに are you。" },
        { id: "r019", ja: "いま なんじですか？", words: ["What", "time", "is", "it", "now"], endMark: "?", explain: "What time is it? に now を さいごに つけよう！" },
        { id: "r020", ja: "わたしの かばんは どこですか？", words: ["Where", "is", "my", "bag"], endMark: "?", explain: "「どこ？」の Where を いちばん まえに おくよ！" },
        { id: "r021", ja: "あの おとこのこは だれですか？", words: ["Who", "is", "that", "boy"], endMark: "?", explain: "「だれ？」の Who ＋ is ＋ that boy の じゅんばん！" },
        { id: "r022", ja: "これは だれの ほん ですか？", words: ["Whose", "book", "is", "this"], endMark: "?", explain: "Whose book（だれの ほん）で ひとつの かたまりに するよ！" },
        { id: "r023", ja: "あなたは どこ しゅっしんですか？", words: ["Where", "are", "you", "from"], endMark: "?", explain: "Where are you from? は そのまま おぼえちゃおう！" },
        { id: "r024", ja: "あなたは いま なにを していますか？", words: ["What", "are", "you", "doing", "now"], endMark: "?", explain: "What ＋ are you doing ＋ now の じゅんばんだよ！" },
        { id: "r025", ja: "まどを あけて ください。", words: ["Please", "open", "the", "window"], endMark: ".", explain: "Please の うしろに open the window を つなげよう！" },
        { id: "r026", ja: "ここで はしらないで ください。", words: ["Don't", "run", "here"], endMark: ".", explain: "「〜しないで」は Don't から はじめるよ！" },
        { id: "r027", ja: "ケンは テニスを しますか？", words: ["Does", "Ken", "play", "tennis"], endMark: "?", explain: "Ken（1人）の しつもんは Does から はじまって、play に s は つけないよ！" },
        { id: "r028", ja: "あなたは なんぼん えんぴつを もっていますか？", words: ["How", "many", "pencils", "do", "you", "have"], endMark: "?", explain: "How many pencils（なんぼんの えんぴつ）を まえに 出して、そのあとに do you have!" },
        { id: "r029", ja: "あなたの いちばん すきな いろは なんですか？", words: ["What", "is", "your", "favorite", "color"], endMark: "?", explain: "What is ＋ your favorite color の じゅんばんだよ！" },
        { id: "r030", ja: "あした また あいましょう。", words: ["See", "you", "tomorrow"], endMark: ".", explain: "See you tomorrow. は まいにち つかえる あいさつだよ！" }
      ]
    }
  ],

  listeningStages: [
    {
      id: "listen_1",
      title: "かいわに こたえよう",
      subtitle: "Listening Part 1 (応答)",
      icon: "🎧",
      color: "#0EA5E9",
      questions: [
        {
          id: "l001",
          part: 1,
          audioLines: [{ speaker: "A", text: "Good morning, Yuki! How are you?" }],
          questionJa: "あいての ことばに ちょうどよい へんじを えらぼう！",
          choices: ["I'm fine, thank you.", "It's eight o'clock.", "I'm from Japan.", "Yes, I do."],
          answer: 0,
          scriptJa: "おはよう、ユキ！げんき？",
          explain: "How are you? と きかれたから I'm fine, thank you.（げんきだよ、ありがとう）が せいかい！"
        },
        {
          id: "l002",
          part: 1,
          audioLines: [{ speaker: "A", text: "What time is it now?" }],
          questionJa: "しつもんに ぴったりな こたえを えらぼう！",
          choices: ["It's Monday.", "It's sunny.", "It's four thirty.", "It's a watch."],
          answer: 2,
          scriptJa: "いま なんじですか？",
          explain: "What time（なんじ）と きかれたから It's four thirty.（4じ30ぷんだよ）を えらぼう！"
        },
        {
          id: "l003",
          part: 1,
          audioLines: [{ speaker: "A", text: "Do you like dogs?" }],
          questionJa: "しつもんに ぴったりな こたえを えらぼう！",
          choices: ["Yes, I am.", "Yes, I do.", "Yes, I can.", "It's a dog."],
          answer: 1,
          scriptJa: "いぬは すきですか？",
          explain: "Do you 〜? で きかれたら Yes, I do. で こたえるよ！"
        },
        {
          id: "l004",
          part: 1,
          audioLines: [{ speaker: "A", text: "Where is my cap?" }],
          questionJa: "しつもんに ぴったりな こたえを えらぼう！",
          choices: ["It's blue.", "It's on the chair.", "Yes, it is.", "I like caps."],
          answer: 1,
          scriptJa: "わたしの ぼうしは どこ？",
          explain: "Where（どこ）を きいているから、ばしょの It's on the chair.（いすの うえだよ）が せいかい！"
        },
        {
          id: "l005",
          part: 1,
          audioLines: [{ speaker: "A", text: "Can you play the piano?" }],
          questionJa: "しつもんに ぴったりな こたえを えらぼう！",
          choices: ["No, I don't.", "No, I'm not.", "Yes, I can.", "I like music."],
          answer: 2,
          scriptJa: "ピアノを ひけますか？",
          explain: "Can you 〜? で きかれたら Yes, I can. で こたえるよ！"
        },
        {
          id: "l006",
          part: 1,
          audioLines: [{ speaker: "A", text: "Here is a present for you." }],
          questionJa: "あいての ことばに ちょうどよい へんじを えらぼう！",
          choices: ["You're welcome.", "Thank you so much!", "Excuse me.", "Good night."],
          answer: 1,
          scriptJa: "はい、あなたへの プレゼントだよ。",
          explain: "プレゼントを もらったら Thank you so much!（どうもありがとう！）と いおう！"
        },
        {
          id: "l007",
          part: 1,
          audioLines: [{ speaker: "A", text: "How old is your brother?" }],
          questionJa: "しつもんに ぴったりな こたえを えらぼう！",
          choices: ["He is ten.", "He is tall.", "He is in his room.", "He is fine."],
          answer: 0,
          scriptJa: "あなたのおにいちゃん（おとうと）は なんさい？",
          explain: "How old（なんさい）と きかれたから He is ten.（10さいだよ）が せいかい！"
        },
        {
          id: "l008",
          part: 1,
          audioLines: [{ speaker: "A", text: "What day is it today?" }],
          questionJa: "しつもんに ぴったりな こたえを えらぼう！",
          choices: ["It's April.", "It's rainy.", "It's Wednesday.", "It's five o'clock."],
          answer: 2,
          scriptJa: "きょうは なんようび？",
          explain: "What day（なんようび）には ようびの It's Wednesday.（すいようびだよ）で こたえよう！"
        },
        {
          id: "l009",
          part: 1,
          audioLines: [{ speaker: "A", text: "Whose notebook is this?" }],
          questionJa: "しつもんに ぴったりな こたえを えらぼう！",
          choices: ["It's in my bag.", "It's green.", "It's mine.", "Yes, it is."],
          answer: 2,
          scriptJa: "これは だれの ノート？",
          explain: "Whose（だれの）と きかれたら It's mine.（わたしの だよ）が ぴったり！"
        },
        {
          id: "l010",
          part: 1,
          audioLines: [{ speaker: "A", text: "Let's go to the park!" }],
          questionJa: "さそいに ちょうどよい へんじを えらぼう！",
          choices: ["Sure! Let's go.", "I'm sorry.", "You're welcome.", "Nice to meet you."],
          answer: 0,
          scriptJa: "こうえんに いこうよ！",
          explain: "Let's 〜! に こたえるときは Sure! Let's go.（いいよ！いこう！）が ばっちり！"
        },
        {
          id: "l011",
          part: 1,
          audioLines: [{ speaker: "A", text: "How many pencils do you have?" }],
          questionJa: "しつもんに ぴったりな こたえを えらぼう！",
          choices: ["I have five.", "They are red.", "Yes, I do.", "On the desk."],
          answer: 0,
          scriptJa: "えんぴつを なんぼん もっていますか？",
          explain: "How many（いくつ）には かずの I have five.（5ほん もっているよ）を えらぼう！"
        },
        {
          id: "l012",
          part: 1,
          audioLines: [{ speaker: "A", text: "Who is that woman?" }],
          questionJa: "しつもんに ぴったりな こたえを えらぼう！",
          choices: ["She is my aunt.", "She is in Tokyo.", "She likes tea.", "She is thirty."],
          answer: 0,
          scriptJa: "あの おんなのひとは だれ？",
          explain: "Who（だれ）と きかれたから She is my aunt.（わたしの おばさんだよ）が せいかい！"
        },
        {
          id: "l013",
          part: 1,
          audioLines: [{ speaker: "A", text: "What are you doing, Ken?" }],
          questionJa: "しつもんに ぴったりな こたえを えらぼう！",
          choices: ["I'm ten.", "I'm studying math.", "I like math.", "At school."],
          answer: 1,
          scriptJa: "ケン、いま なにを しているの？",
          explain: "What are you doing?（なにをしてるの？）には I'm 〜ing（さんすうを べんきょうしてるよ）で こたえよう！"
        },
        {
          id: "l014",
          part: 1,
          audioLines: [{ speaker: "A", text: "Do you want some orange juice?" }],
          questionJa: "あいての ことばに ちょうどよい へんじを えらぼう！",
          choices: ["Yes, please.", "I am ten.", "It's sunny.", "See you."],
          answer: 0,
          scriptJa: "オレンジジュースは いかがですか？",
          explain: "Do you want 〜? には Yes, please.（はい、おねがいします）が しぜんな こたえだよ！"
        },
        {
          id: "l015",
          part: 1,
          audioLines: [{ speaker: "A", text: "When is your birthday?" }],
          questionJa: "しつもんに ぴったりな こたえを えらぼう！",
          choices: ["In August.", "At the park.", "I'm happy.", "It's a cake."],
          answer: 0,
          scriptJa: "たんじょうびは いつですか？",
          explain: "When（いつ）には つきを こたえる In August.（8がつだよ）を えらぼう！"
        }
      ]
    },
    {
      id: "listen_2",
      title: "はなしを きこう",
      subtitle: "Listening Part 2 & 3 (長め)",
      icon: "🔊",
      color: "#22C55E",
      questions: [
        {
          id: "l016",
          part: 2,
          audioLines: [
            { speaker: "A", text: "What sport do you like, Tom?" },
            { speaker: "B", text: "I like soccer. I play it every Saturday." },
            { speaker: "Q", text: "Question: What sport does Tom like?" }
          ],
          questionJa: "トムが すきな スポーツは なに？",
          choices: ["テニス", "サッカー", "やきゅう", "すいえい"],
          answer: 1,
          scriptJa: "A: トム、どんなスポーツがすき？ B: サッカーがすきだよ。まいしゅうどようびにするんだ。",
          explain: "I like soccer. と いっていたね！サッカーが せいかい！"
        },
        {
          id: "l017",
          part: 2,
          audioLines: [
            { speaker: "A", text: "Where is Mom?" },
            { speaker: "B", text: "She is in the kitchen. She is making curry." },
            { speaker: "Q", text: "Question: Where is Mom now?" }
          ],
          questionJa: "おかあさんは いま どこに いる？",
          choices: ["こうえん", "だいどころ", "としょかん", "えき"],
          answer: 1,
          scriptJa: "A: おかあさんはどこ？ B: だいどころにいるよ。カレーをつくってるんだ。",
          explain: "in the kitchen（だいどころに）と きこえたね！"
        },
        {
          id: "l018",
          part: 2,
          audioLines: [
            { speaker: "A", text: "How do you go to school, Mika?" },
            { speaker: "B", text: "I go to school by bus." },
            { speaker: "Q", text: "Question: How does Mika go to school?" }
          ],
          questionJa: "ミカは なにで がっこうに いく？",
          choices: ["バス", "でんしゃ", "じてんしゃ", "あるいて"],
          answer: 0,
          scriptJa: "A: ミカはどうやってがっこうにいくの？ B: バスでいくよ。",
          explain: "by bus（バスで）と いっていたよ！"
        },
        {
          id: "l019",
          part: 2,
          audioLines: [
            { speaker: "A", text: "What is your favorite season, Ken?" },
            { speaker: "B", text: "I like winter best. I love snow!" },
            { speaker: "Q", text: "Question: What season does Ken like best?" }
          ],
          questionJa: "ケンが いちばん すきな きせつは？",
          choices: ["はる", "なつ", "あき", "ふゆ"],
          answer: 3,
          scriptJa: "A: ケンがいちばんすきなきせつは？ B: ふゆがいちばんすき。ゆきがだいすきなんだ！",
          explain: "winter（ふゆ）と snow（ゆき）が ヒントだったね！"
        },
        {
          id: "l020",
          part: 2,
          audioLines: [
            { speaker: "A", text: "What time do you eat breakfast?" },
            { speaker: "B", text: "I eat breakfast at seven o'clock." },
            { speaker: "Q", text: "Question: What time does he eat breakfast?" }
          ],
          questionJa: "あさごはんを たべるのは なんじ？",
          choices: ["6じ", "7じ", "8じ", "9じ"],
          answer: 1,
          scriptJa: "A: なんじにあさごはんをたべるの？ B: 7じにたべるよ。",
          explain: "at seven o'clock（7じに）と いっていたね！"
        },
        {
          id: "l021",
          part: 2,
          audioLines: [
            { speaker: "A", text: "Do you have any pets, Emma?" },
            { speaker: "B", text: "Yes, I have two rabbits and one bird." },
            { speaker: "Q", text: "Question: How many rabbits does Emma have?" }
          ],
          questionJa: "エマは うさぎを なんびき かっている？",
          choices: ["1ぴき", "2ひき", "3びき", "4ひき"],
          answer: 1,
          scriptJa: "A: エマ、ペットをかってる？ B: うん、うさぎを2ひきと とりを1わ かってるよ。",
          explain: "two rabbits（2ひきの うさぎ）と one bird（1わの とり）！うさぎの かずは 2ひきだよ。"
        },
        {
          id: "l022",
          part: 2,
          audioLines: [
            { speaker: "A", text: "What do you want for lunch?" },
            { speaker: "B", text: "I want some bread and apple juice." },
            { speaker: "Q", text: "Question: What does she want to drink?" }
          ],
          questionJa: "かのじょが のみたいものは なに？",
          choices: ["ぎゅうにゅう", "おちゃ", "りんごジュース", "みず"],
          answer: 2,
          scriptJa: "A: ひるごはんはなにがたべたい？ B: パンとりんごジュースがいいな。",
          explain: "drink（のむ）ものだから apple juice（りんごジュース）が せいかい！"
        },
        {
          id: "l023",
          part: 2,
          audioLines: [
            { speaker: "A", text: "Let's go to the zoo on Sunday!" },
            { speaker: "B", text: "Sorry, I'm busy on Sunday. How about Saturday?" },
            { speaker: "A", text: "Saturday is great!" },
            { speaker: "Q", text: "Question: When will they go to the zoo?" }
          ],
          questionJa: "ふたりは なんようびに どうぶつえんへ いく？",
          choices: ["きんようび", "どようび", "にちようび", "げつようび"],
          answer: 1,
          scriptJa: "A: にちようびにどうぶつえんにいこう！ B: ごめん、にちようびはいそがしいんだ。どようびはどう？ A: どようびいいね！",
          explain: "にちようびは busy（いそがしい）で、Saturday（どようび）に きまったよ！"
        },
        {
          id: "l024",
          part: 2,
          audioLines: [
            { speaker: "A", text: "Look at this picture. My father is a doctor." },
            { speaker: "B", text: "Really? My father is a cook." },
            { speaker: "Q", text: "Question: What is the boy's father's job?" }
          ],
          questionJa: "さいしょに はなしたひとの おとうさんの しごとは？",
          choices: ["せんせい", "おいしゃさん", "コックさん", "うんてんしゅ"],
          answer: 1,
          scriptJa: "A: このしゃしんをみて。ぼくのおとうさんはおいしゃさんなんだ。 B: ほんとう？わたしのおとうさんはコックさんだよ。",
          explain: "My father is a doctor.（おいしゃさん）と いっていたね！"
        },
        {
          id: "l025",
          part: 2,
          audioLines: [
            { speaker: "A", text: "What subject do you like, Yuta?" },
            { speaker: "B", text: "I like music and science. Science is my favorite." },
            { speaker: "Q", text: "Question: What is Yuta's favorite subject?" }
          ],
          questionJa: "ユウタが いちばん すきな かもくは？",
          choices: ["さんすう", "おんがく", "えいご", "りか"],
          answer: 3,
          scriptJa: "A: ユウタ、どのきょうかがすき？ B: おんがくとりかがすき。りかがいちばんすきだよ。",
          explain: "Science is my favorite.（りかが いちばんすき）と いっていたよ！"
        },
        {
          id: "l026",
          part: 2,
          audioLines: [
            { speaker: "A", text: "Hello, I am Lisa. I am ten years old. I live in Osaka. I can swim very fast." },
            { speaker: "Q", text: "Question: What can Lisa do well?" }
          ],
          questionJa: "リサが とくいな ことは なに？",
          choices: ["はやく はしること", "はやく およぐこと", "ピアノを ひくこと", "りょうりすること"],
          answer: 1,
          scriptJa: "こんにちは、リサです。10さいで、おおさかにすんでいます。とてもはやくおよげます。",
          explain: "swim very fast（とても はやく およぐ）が ききとれたかな？"
        },
        {
          id: "l027",
          part: 2,
          audioLines: [
            { speaker: "A", text: "My birthday is in April. I want a new bike for my birthday." },
            { speaker: "Q", text: "Question: What does the speaker want?" }
          ],
          questionJa: "たんじょうびに ほしいものは なに？",
          choices: ["あたらしい かばん", "あたらしい ほん", "あたらしい じてんしゃ", "あたらしい ぼうし"],
          answer: 2,
          scriptJa: "わたしのたんじょうびは4がつです。たんじょうびに あたらしいじてんしゃが ほしいです。",
          explain: "a new bike（あたらしい じてんしゃ）が せいかい！"
        },
        {
          id: "l028",
          part: 2,
          audioLines: [
            { speaker: "A", text: "It is raining today. I don't go to the park. I read books in the library." },
            { speaker: "Q", text: "Question: Where does the speaker go today?" }
          ],
          questionJa: "きょう いく ばしょは どこ？",
          choices: ["こうえん", "としょかん", "どうぶつえん", "うみ"],
          answer: 1,
          scriptJa: "きょうはあめがふっています。こうえんにはいきません。としょかんでほんをよみます。",
          explain: "don't go to the park（こうえんにはいかない）で、in the library（としょかん）に いくよ！"
        },
        {
          id: "l029",
          part: 2,
          audioLines: [
            { speaker: "A", text: "Excuse me, how much is this apple?" },
            { speaker: "B", text: "It is two hundred yen." },
            { speaker: "Q", text: "Question: How much is the apple?" }
          ],
          questionJa: "りんごは いくら？",
          choices: ["100えん", "200えん", "300えん", "500えん"],
          answer: 1,
          scriptJa: "A: すみません、このりんごはいくらですか？ B: 200えんです。",
          explain: "two hundred（200）yen だよ！hundred は「100」と おぼえよう。"
        },
        {
          id: "l030",
          part: 2,
          audioLines: [
            { speaker: "A", text: "I have a cat. Its name is Momo. Momo is white and likes sleeping on my bed." },
            { speaker: "Q", text: "Question: What color is Momo?" }
          ],
          questionJa: "ねこの モモは なにいろ？",
          choices: ["くろ", "ちゃいろ", "しろ", "オレンジ"],
          answer: 2,
          scriptJa: "わたしはねこをかっています。なまえはモモです。モモはしろくて、わたしのベッドでねるのがすきです。",
          explain: "Momo is white（しろ）と いっていたね！"
        }
      ]
    }
  ],

  collectionItems: [
    { id: "c01", emoji: "🦉", name: "ホーくんバッジ", en: "Owl Badge", desc: "はじめて クイズに ちょうせんした あかし！", unlockType: "totalSolved", value: 1 },
    { id: "c02", emoji: "⭐", name: "はじめの いっぽ", en: "First Star", desc: "ステージを 1つ クリアしたよ！", unlockType: "stagesCleared", value: 1 },
    { id: "c03", emoji: "🔥", name: "コンボの ほのお", en: "Combo Fire", desc: "5もん れんぞく せいかい！すごいしゅうちゅうりょく！", unlockType: "bestStreak", value: 5 },
    { id: "c04", emoji: "🐶", name: "どうぶつ マスター", en: "Animal Friend", desc: "「どうぶつ・しぜん」を クリア！", unlockType: "stageId", value: "vocab_1" },
    { id: "c05", emoji: "🍎", name: "グルメ バッジ", en: "Yummy Chef", desc: "「たべもの・のみもの」を クリア！", unlockType: "stageId", value: "vocab_2" },
    { id: "c06", emoji: "🏫", name: "スクール スター", en: "School Star", desc: "「がっこう・べんきょう」を クリア！", unlockType: "stageId", value: "vocab_3" },
    { id: "c07", emoji: "🏡", name: "ファミリー ハート", en: "Family Heart", desc: "「かぞく・ひと」を クリア！", unlockType: "stageId", value: "vocab_4" },
    { id: "c08", emoji: "🏃", name: "アクション ヒーロー", en: "Action Hero", desc: "「まいにちの うごき」を クリア！", unlockType: "stageId", value: "vocab_5" },
    { id: "c09", emoji: "📅", name: "カレンダー はかせ", en: "Time Keeper", desc: "「ようび・つき・きせつ」を クリア！", unlockType: "stageId", value: "vocab_6" },
    { id: "c10", emoji: "🚃", name: "まちの たんけんか", en: "Town Explorer", desc: "「ばしょ・のりもの」を クリア！", unlockType: "stageId", value: "vocab_7" },
    { id: "c11", emoji: "🌈", name: "レインボー バッジ", en: "Rainbow Spirit", desc: "「ようす・きもち」を クリア！", unlockType: "stageId", value: "vocab_8" },
    { id: "c12", emoji: "💬", name: "あいさつ めいじん", en: "Chat Master", desc: "「あいさつ・かいわ」を クリア！", unlockType: "stageId", value: "gram_1" },
    { id: "c13", emoji: "🧩", name: "ぶんぽう ナイト", en: "Grammar Knight", desc: "「beどうし・do・can」を クリア！", unlockType: "stageId", value: "gram_2" },
    { id: "c14", emoji: "🔎", name: "めいたんてい", en: "Great Detective", desc: "「ぎもんし・いまのこと」を クリア！", unlockType: "stageId", value: "gram_3" },
    { id: "c15", emoji: "🧱", name: "パズル ビルダー", en: "Word Builder", desc: "ならべかえパズルを クリア！", unlockType: "stageId", value: "reorder_1" },
    { id: "c16", emoji: "🎯", name: "しつもん マスター", en: "Question Ace", desc: "しつもんの ならべかえを クリア！", unlockType: "stageId", value: "reorder_2" },
    { id: "c17", emoji: "🎧", name: "みみトレ チャンピオン", en: "Super Ears", desc: "リスニング パート1を クリア！", unlockType: "stageId", value: "listen_1" },
    { id: "c18", emoji: "🔊", name: "リスニング マスター", en: "Listening Pro", desc: "リスニング パート2を クリア！", unlockType: "stageId", value: "listen_2" },
    { id: "c19", emoji: "⚡", name: "10れんぞく せいかい", en: "Lightning 10", desc: "10もん れんぞく せいかい たっせい！", unlockType: "bestStreak", value: 10 },
    { id: "c20", emoji: "🎓", name: "ミニもし ごうかく", en: "Exam Passer", desc: "ほんばんミニもしで ごうかくライン（60%いじょう）たっせい！", unlockType: "mockPassed", value: 1 },
    { id: "c21", emoji: "💎", name: "パーフェクト ダイヤ", en: "Perfect Gem", desc: "ステージで ぜんもん せいかい（100%）したよ！", unlockType: "perfectClear", value: 1 },
    { id: "c22", emoji: "📚", name: "50もん たっせい", en: "50 Club", desc: "ぜんぶで 50もん といたよ！すごい！", unlockType: "totalSolved", value: 50 },
    { id: "c23", emoji: "🚀", name: "100もん たっせい", en: "100 Rocket", desc: "ぜんぶで 100もん といたよ！もうすぐごうかく！", unlockType: "totalSolved", value: 100 },
    { id: "c24", emoji: "👑", name: "えいけん5きゅう おうかん", en: "Grade 5 Crown", desc: "10ステージ いじょう クリアした でんせつの おうかん！", unlockType: "stagesCleared", value: 10 }
  ]
};
