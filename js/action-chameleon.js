// えいけん5きゅう クエスト DX — リアルタイムアクション「🦎 えいご カメレオン・キャッチ！」
(function () {
  const BUG_PALETTES = [
    { body: "#22C55E", wing: "#BBF7D0", dark: "#15803D", skin: "#22C55E", belly: "#BEF264", name: "エメラルド" },
    { body: "#38BDF8", wing: "#E0F2FE", dark: "#0369A1", skin: "#0EA5E9", belly: "#BAE6FD", name: "スカイブルー" },
    { body: "#FB923C", wing: "#FFEDD5", dark: "#C2410C", skin: "#F97316", belly: "#FED7AA", name: "サンセット" },
    { body: "#EC4899", wing: "#FCE7F3", dark: "#9D174D", skin: "#EC4899", belly: "#FBCFE8", name: "ベリーピンク" },
    { body: "#A855F7", wing: "#F3E8FF", dark: "#6B21A8", skin: "#9333EA", belly: "#E9D5FF", name: "バイオレット" }
  ];

  const BUG_KINDS = ["butterfly", "ladybug", "bee", "dragonfly"];

  window.ChameleonActionGame = {
    rafId: null,
    running: false,

    stop() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    },

    start({ canvas, words, coinMult = 1, onHudUpdate, onPromptUpdate, onFinish, sound }) {
      this.stop();
      const ctx = canvas.getContext("2d");
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const width = canvas.clientWidth || 350;
      const height = canvas.clientHeight || 380;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const chamX = width * 0.5;
      const chamY = height - 56;
      const mouthX = chamX + 32;
      const mouthY = chamY - 7;

      const state = {
        score: 0,
        coins: 0,
        combo: 0,
        maxCombo: 0,
        caught: 0,
        lives: 3,
        timeLeft: 50,
        feverUntil: 0,
        target: null,
        bugs: [],
        particles: [],
        floats: [],
        waveCount: 0,
        shake: 0,
        // カメレオンの状態
        skinColor: "#22C55E",
        bellyColor: "#BEF264",
        skinDark: "#15803D",
        mood: "idle", // idle | eat | yuck
        moodTimer: 0,
        lookX: width * 0.5,
        lookY: height * 0.35,
        // 舌アニメーション状態
        tongue: {
          active: false,
          phase: "out", // out | back
          progress: 0,
          targetX: chamX,
          targetY: chamY - 120,
          caughtBug: null
        },
        lastTs: performance.now(),
        finished: false
      };

      function spawnBurst(x, y, color, count = 16) {
        for (let i = 0; i < count; i++) {
          const a = (Math.PI * 2 * i) / count + Math.random() * 0.35;
          const sp = 60 + Math.random() * 140;
          state.particles.push({
            x, y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            r: 3 + Math.random() * 4,
            color,
            life: 1
          });
        }
      }

      function addFloat(x, y, text, color) {
        state.floats.push({ x, y, text, color, life: 1 });
      }

      function pickWave() {
        state.waveCount++;
        const target = words[Math.floor(Math.random() * words.length)];
        state.target = target;
        const distractors = [];
        const usedJa = new Set([target.ja]);
        let guard = 0;
        while (distractors.length < 3 && guard < 80) {
          guard++;
          const cand = words[Math.floor(Math.random() * words.length)];
          if (!usedJa.has(cand.ja) && cand.en !== target.en) {
            usedJa.add(cand.ja);
            distractors.push(cand);
          }
        }
        const items = [target, ...distractors].sort(() => Math.random() - 0.5);
        const speedScale = Math.min(1.55, 0.85 + state.waveCount * 0.04);

        // 画面上〜中段の4レーンに虫を配置してひらひら飛ばす
        state.bugs = items.map((w, idx) => {
          const pal = BUG_PALETTES[(state.waveCount + idx) % BUG_PALETTES.length];
          const kind = BUG_KINDS[(state.waveCount + idx) % BUG_KINDS.length];
          const fromLeft = idx % 2 === 0;
          const baseY = 54 + idx * 52;
          return {
            word: w,
            isTarget: w.id === target.id,
            isGolden: false,
            palette: pal,
            kind,
            x: fromLeft ? 48 + Math.random() * 60 : width - 48 - Math.random() * 60,
            y: baseY,
            baseY,
            vx: (fromLeft ? 1 : -1) * (46 + Math.random() * 34) * speedScale,
            phase: Math.random() * Math.PI * 2,
            wingPhase: Math.random() * Math.PI * 2,
            hitR: 34,
            stuck: false
          };
        });

        // 2ウェーブに1回、黄金カブトムシ（ボーナスコイン！）が素早く横切る！
        if (state.waveCount % 2 === 0) {
          const fromLeft = Math.random() < 0.5;
          state.bugs.push({
            word: { en: "GOLD!", ja: "ボーナス" },
            isTarget: false,
            isGolden: true,
            palette: { body: "#FACC15", wing: "#FEF08A", dark: "#A16207", skin: "#EAB308", belly: "#FEF9C3", name: "ゴールド" },
            kind: "beetle",
            x: fromLeft ? -25 : width + 25,
            y: 44 + Math.random() * 120,
            baseY: 44 + Math.random() * 120,
            vx: (fromLeft ? 1 : -1) * 115,
            phase: 0,
            wingPhase: 0,
            hitR: 32,
            stuck: false
          });
        }

        if (onPromptUpdate) onPromptUpdate(target);
        if (sound) sound.speak(target.en, { rate: 0.95 });
      }

      function finishGame() {
        if (state.finished) return;
        state.finished = true;
        ChameleonActionGame.stop();
        if (onFinish) {
          onFinish({
            score: state.score,
            coins: state.coins,
            caught: state.caught,
            maxCombo: state.maxCombo
          });
        }
      }

      function onBugEaten(bug) {
        if (!bug) return;
        if (bug.isGolden) {
          const gain = Math.round(25 * coinMult);
          state.coins += gain;
          state.score += 250;
          state.skinColor = "#FACC15";
          state.bellyColor = "#FEF9C3";
          state.skinDark = "#A16207";
          state.mood = "eat";
          state.moodTimer = 0.5;
          spawnBurst(mouthX, mouthY, "#FACC15", 24);
          addFloat(chamX, chamY - 52, `🪲 GOLD! +${gain}🪙`, "#B45309");
          if (sound) sound.coin();
          if (onHudUpdate) onHudUpdate(state);
          return;
        }

        if (bug.isTarget) {
          state.combo += 1;
          state.caught += 1;
          if (state.combo > state.maxCombo) state.maxCombo = state.combo;
          const isFever = performance.now() < state.feverUntil;
          const pts = (120 + Math.min(state.combo, 10) * 25) * (isFever ? 2 : 1);
          const coinGain = Math.round((isFever ? 10 : 6) * coinMult);
          state.score += pts;
          state.coins += coinGain;

          // カメレオンが食べた虫の色にへんしん（擬態）！
          state.skinColor = bug.palette.skin;
          state.bellyColor = bug.palette.belly;
          state.skinDark = bug.palette.dark;
          state.mood = "eat";
          state.moodTimer = 0.55;

          spawnBurst(chamX, chamY - 12, bug.palette.skin, 20);
          addFloat(chamX, chamY - 55, `+${pts}! 変身✨`, bug.palette.dark);

          if (state.combo > 0 && state.combo % 5 === 0) {
            state.feverUntil = performance.now() + 8000;
            state.timeLeft = Math.min(60, state.timeLeft + 5);
            addFloat(width / 2, height * 0.38, "🌈 レインボーFEVER! +5秒", "#EA580C");
            if (sound) sound.fever();
          } else if (sound) {
            sound.chameleonEat(state.combo);
          }

          pickWave();
          if (onHudUpdate) onHudUpdate(state);
        } else {
          // まちがい虫 → ペッ！にがい〜！
          state.combo = 0;
          state.lives -= 1;
          state.shake = 12;
          state.mood = "yuck";
          state.moodTimer = 0.65;
          spawnBurst(mouthX, mouthY, "#EF4444", 14);
          addFloat(chamX, chamY - 52, "ペッ！にがい〜😵", "#DC2626");
          if (sound) sound.wrong();
          if (onHudUpdate) onHudUpdate(state);
          if (state.lives <= 0) finishGame();
        }
      }

      function shootTongue(clientX, clientY) {
        if (!ChameleonActionGame.running || state.finished) return;
        if (state.tongue.active) return;
        const rect = canvas.getBoundingClientRect();
        const x = ((clientX - rect.left) / rect.width) * width;
        const y = ((clientY - rect.top) / rect.height) * height;
        state.lookX = x;
        state.lookY = y;

        // 近くの虫に自動スナップ（子供の指でも気持ちよく命中するアシスト！）
        let bestBug = null;
        let bestDist = 52;
        for (const b of state.bugs) {
          const d = Math.hypot(x - b.x, y - b.y);
          if (d < bestDist) {
            bestDist = d;
            bestBug = b;
          }
        }

        state.tongue = {
          active: true,
          phase: "out",
          progress: 0,
          targetX: bestBug ? bestBug.x : x,
          targetY: bestBug ? bestBug.y : Math.min(y, chamY - 25),
          caughtBug: null
        };
        if (sound) sound.tongueZap();
      }

      canvas.onpointerdown = (e) => {
        e.preventDefault();
        if (sound) sound.unlock();
        shootTongue(e.clientX, e.clientY);
      };

      function drawBug(b, now) {
        ctx.save();
        ctx.translate(b.x, b.y);
        const flap = Math.sin(b.wingPhase) * 0.45;
        const dir = b.vx >= 0 ? 1 : -1;

        // 羽
        ctx.fillStyle = b.palette.wing;
        ctx.strokeStyle = b.palette.dark;
        ctx.lineWidth = 2;

        ctx.save();
        ctx.rotate(-0.4 + flap);
        ctx.beginPath();
        ctx.ellipse(-10, -10, 12, 7, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.rotate(0.4 - flap);
        ctx.beginPath();
        ctx.ellipse(10, -10, 12, 7, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // 本体
        ctx.fillStyle = b.palette.body;
        ctx.beginPath();
        ctx.ellipse(0, 0, 15, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 黄金カブトムシのキラキラ角＆光沢
        if (b.isGolden) {
          ctx.strokeStyle = "#92400E";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(dir * 12, -3);
          ctx.lineTo(dir * 21, -10);
          ctx.stroke();
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath();
          ctx.arc(-4, -3, 3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // かわいい目
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath();
          ctx.arc(dir * 7, -2, 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#1E293B";
          ctx.beginPath();
          ctx.arc(dir * 8, -2, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }

        // 英単語プレート（虫の下にくっきり表示）
        const label = b.isGolden ? "🪲+GOLD!" : b.word.en;
        ctx.font = `900 ${label.length > 9 ? 11.5 : 13.5}px "Hiragino Maru Gothic ProN", sans-serif`;
        const tw = ctx.measureText(label).width;
        const pw = Math.max(54, tw + 16);
        const ph = 22;
        const py = 14;

        ctx.fillStyle = b.isGolden ? "#FEF08A" : "rgba(255,255,255,0.95)";
        ctx.strokeStyle = b.palette.dark;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-pw / 2, py, pw, ph, 11);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = b.isGolden ? "#92400E" : "#1E293B";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, 0, py + ph / 2 + 0.5);

        ctx.restore();
      }

      function drawChameleon(now, isFever) {
        const hue = (now * 0.22) % 360;
        const bodyCol = state.mood === "yuck" ? "#94A3B8" : isFever ? `hsl(${hue}, 85%, 54%)` : state.skinColor;
        const bellyCol = isFever ? `hsl(${(hue + 50) % 360}, 95%, 78%)` : state.bellyColor;
        const darkCol = state.mood === "yuck" ? "#475569" : isFever ? `hsl(${hue}, 80%, 34%)` : state.skinDark;

        ctx.save();
        // 木の枝
        ctx.strokeStyle = "#8B5A2B";
        ctx.lineWidth = 14;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-10, chamY + 26);
        ctx.quadraticCurveTo(width * 0.5, chamY + 14, width + 10, chamY + 28);
        ctx.stroke();

        // 枝のハイライト＆葉っぱ
        ctx.strokeStyle = "#A97142";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, chamY + 22);
        ctx.quadraticCurveTo(width * 0.5, chamY + 10, width, chamY + 24);
        ctx.stroke();

        [[36, chamY + 18, -0.5], [width - 42, chamY + 20, 0.5], [width - 80, chamY + 16, -0.3]].forEach(([lx, ly, rot]) => {
          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(rot);
          ctx.fillStyle = "#4ADE80";
          ctx.strokeStyle = "#16A34A";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(0, -10, 14, 7, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });

        // カメレオン本体（モグモグでぷくっと弾む）
        const bounce = state.mood === "eat" ? 1 + Math.sin(now * 0.04) * 0.08 : 1 + Math.sin(now * 0.005) * 0.025;
        ctx.translate(chamX, chamY);
        ctx.scale(bounce, 2 - bounce);

        // ぐるぐるしっぽ
        ctx.strokeStyle = darkCol;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(-34, 8, 12, 0, Math.PI * 1.65);
        ctx.stroke();
        ctx.strokeStyle = bodyCol;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(-34, 8, 12, 0, Math.PI * 1.65);
        ctx.stroke();

        // 背びれ（トゲトゲ）
        ctx.fillStyle = bellyCol;
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.arc(-20 + i * 9, -20 - (i === 2 ? 3 : 0), 4.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // 体
        ctx.fillStyle = bodyCol;
        ctx.strokeStyle = darkCol;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(-4, 0, 30, 21, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // しましま模様
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        [-14, -2, 10].forEach((sx) => {
          ctx.beginPath();
          ctx.ellipse(sx, -4, 4, 12, 0.2, 0, Math.PI * 2);
          ctx.fill();
        });

        // 頭
        ctx.fillStyle = bodyCol;
        ctx.beginPath();
        ctx.ellipse(20, -10, 19, 16, 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 枝をつかむ足
        ctx.fillStyle = darkCol;
        ctx.beginPath();
        ctx.ellipse(-10, 18, 6, 8, 0.2, 0, Math.PI * 2);
        ctx.ellipse(14, 18, 6, 8, -0.2, 0, Math.PI * 2);
        ctx.fill();

        // 口（舌発射中やモグモグ中は開く）
        ctx.strokeStyle = "#881337";
        ctx.lineWidth = 2.5;
        if (state.tongue.active || state.mood === "eat") {
          ctx.fillStyle = "#FB7185";
          ctx.beginPath();
          ctx.arc(33, -7, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (state.mood === "yuck") {
          ctx.beginPath();
          ctx.moveTo(27, -4);
          ctx.lineTo(37, -8);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(30, -8, 6, 0.15, Math.PI * 0.75);
          ctx.stroke();
        }

        // 大きなギョロ目（虫やタップ先を追ってキョロキョロ！）
        const eyeX = 20;
        const eyeY = -14;
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = darkCol;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(eyeX, eyeY, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        if (state.mood === "yuck") {
          // 😵 ばつ目
          ctx.strokeStyle = "#1E293B";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(eyeX - 4, eyeY - 4);
          ctx.lineTo(eyeX + 4, eyeY + 4);
          ctx.moveTo(eyeX + 4, eyeY - 4);
          ctx.lineTo(eyeX - 4, eyeY + 4);
          ctx.stroke();
        } else {
          const ang = Math.atan2(state.lookY - (chamY + eyeY), state.lookX - (chamX + eyeX));
          const px = eyeX + Math.cos(ang) * 4;
          const py = eyeY + Math.sin(ang) * 4;
          ctx.fillStyle = "#0F172A";
          ctx.beginPath();
          ctx.arc(px, py, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath();
          ctx.arc(px - 1.5, py - 1.5, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      pickWave();
      if (onHudUpdate) onHudUpdate(state);
      this.running = true;

      const loop = (now) => {
        if (!this.running) return;
        const dt = Math.min(0.05, (now - state.lastTs) / 1000);
        state.lastTs = now;

        state.timeLeft -= dt;
        if (state.timeLeft <= 0) {
          state.timeLeft = 0;
          if (onHudUpdate) onHudUpdate(state);
          finishGame();
          return;
        }

        if (state.moodTimer > 0) {
          state.moodTimer -= dt;
          if (state.moodTimer <= 0) state.mood = "idle";
        }
        if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 45);
        const isFever = now < state.feverUntil;

        // 虫の移動
        for (let i = state.bugs.length - 1; i >= 0; i--) {
          const b = state.bugs[i];
          b.wingPhase += dt * 22;
          if (b.stuck) continue;
          b.phase += dt * 3.1;
          b.x += b.vx * dt;
          b.y = b.baseY + Math.sin(b.phase) * 16;

          if (b.isGolden) {
            if (b.x < -55 || b.x > width + 55) state.bugs.splice(i, 1);
          } else {
            if (b.x < 34) { b.x = 34; b.vx = Math.abs(b.vx); }
            if (b.x > width - 34) { b.x = width - 34; b.vx = -Math.abs(b.vx); }
          }
        }

        // カメレオンの目線をターゲット虫に向ける（舌が伸びていないとき）
        if (!state.tongue.active && state.bugs.length) {
          const focus = state.bugs[Math.floor(now / 1200) % state.bugs.length];
          state.lookX += (focus.x - state.lookX) * 0.1;
          state.lookY += (focus.y - state.lookY) * 0.1;
        }

        // 舌のアニメーション（ビヨーン！パシッ！シュルッ！）
        if (state.tongue.active) {
          const t = state.tongue;
          const speed = isFever ? 7.8 : 6.2;
          if (t.phase === "out") {
            t.progress += dt * speed;
            const tipX = mouthX + (t.targetX - mouthX) * Math.min(1, t.progress);
            const tipY = mouthY + (t.targetY - mouthY) * Math.min(1, t.progress);

            // 舌先に虫がヒットしたかチェック
            for (const b of state.bugs) {
              if (!b.stuck && Math.hypot(tipX - b.x, tipY - b.y) <= b.hitR) {
                b.stuck = true;
                t.caughtBug = b;
                t.phase = "back";
                t.progress = Math.min(1, t.progress);
                spawnBurst(b.x, b.y, "#F472B6", 10);
                break;
              }
            }
            if (t.progress >= 1 && t.phase === "out") {
              t.progress = 1;
              t.phase = "back";
            }
          } else {
            t.progress -= dt * (speed * 1.15);
            const tipX = mouthX + (t.targetX - mouthX) * Math.max(0, t.progress);
            const tipY = mouthY + (t.targetY - mouthY) * Math.max(0, t.progress);
            if (t.caughtBug) {
              t.caughtBug.x = tipX;
              t.caughtBug.y = tipY;
            }
            if (t.progress <= 0) {
              const eaten = t.caughtBug;
              t.active = false;
              t.caughtBug = null;
              if (eaten) {
                const idx = state.bugs.indexOf(eaten);
                if (idx >= 0) state.bugs.splice(idx, 1);
                onBugEaten(eaten);
              }
            }
          }
        }

        // === 描画 ===
        ctx.save();
        if (state.shake > 0) {
          ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
        }

        // ジャングル背景
        const bg = ctx.createLinearGradient(0, 0, 0, height);
        if (isFever) {
          bg.addColorStop(0, "#FEF08A");
          bg.addColorStop(0.5, "#FBCFE8");
          bg.addColorStop(1, "#BBF7D0");
        } else {
          bg.addColorStop(0, "#DCFCE7");
          bg.addColorStop(0.55, "#ECFCCB");
          bg.addColorStop(1, "#D9F99D");
        }
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        // 奥のジャングルの葉シルエット
        ctx.fillStyle = "rgba(34, 197, 94, 0.14)";
        ctx.beginPath();
        ctx.arc(20, 20, 62, 0, Math.PI * 2);
        ctx.arc(width - 15, 25, 70, 0, Math.PI * 2);
        ctx.arc(width * 0.5, -10, 58, 0, Math.PI * 2);
        ctx.fill();

        // 舌の描画（カメレオンと虫のあいだ）
        if (state.tongue.active) {
          const t = state.tongue;
          const tipX = mouthX + (t.targetX - mouthX) * Math.max(0, Math.min(1, t.progress));
          const tipY = mouthY + (t.targetY - mouthY) * Math.max(0, Math.min(1, t.progress));
          ctx.strokeStyle = "#DB2777";
          ctx.lineWidth = 10;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(mouthX, mouthY);
          ctx.lineTo(tipX, tipY);
          ctx.stroke();

          ctx.strokeStyle = "#F472B6";
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(mouthX, mouthY);
          ctx.lineTo(tipX, tipY);
          ctx.stroke();

          ctx.fillStyle = "#F472B6";
          ctx.strokeStyle = "#DB2777";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(tipX, tipY, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // カメレオン描画
        drawChameleon(now, isFever);

        // 虫描画
        state.bugs.forEach((b) => drawBug(b, now));

        // パーティクル
        for (let i = state.particles.length - 1; i >= 0; i--) {
          const p = state.particles[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 240 * dt;
          p.life -= dt * 2.1;
          if (p.life <= 0) { state.particles.splice(i, 1); continue; }
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // フローティング文字
        for (let i = state.floats.length - 1; i >= 0; i--) {
          const fl = state.floats[i];
          fl.y -= 44 * dt;
          fl.life -= dt * 1.25;
          if (fl.life <= 0) { state.floats.splice(i, 1); continue; }
          ctx.globalAlpha = Math.max(0, fl.life);
          ctx.font = '900 17px "Hiragino Maru Gothic ProN", sans-serif';
          ctx.textAlign = "center";
          ctx.lineWidth = 4;
          ctx.strokeStyle = "#FFFFFF";
          ctx.strokeText(fl.text, fl.x, fl.y);
          ctx.fillStyle = fl.color;
          ctx.fillText(fl.text, fl.x, fl.y);
        }
        ctx.globalAlpha = 1;
        ctx.restore();

        if (Math.floor((state.timeLeft + dt) * 4) !== Math.floor(state.timeLeft * 4)) {
          if (onHudUpdate) onHudUpdate(state);
        }

        this.rafId = requestAnimationFrame(loop);
      };

      this.rafId = requestAnimationFrame(loop);
    }
  };
})();
