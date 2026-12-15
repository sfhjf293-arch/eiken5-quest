// えいけん5きゅう クエスト DX — リアルタイムアクション「🫧 えいごバブルポップ」
(function () {
  const BUBBLE_COLORS = [
    { fill: "#38BDF8", rim: "#0284C7", glow: "rgba(56,189,248,0.35)" },
    { fill: "#FB923C", rim: "#EA580C", glow: "rgba(251,146,60,0.35)" },
    { fill: "#4ADE80", rim: "#16A34A", glow: "rgba(74,222,128,0.35)" },
    { fill: "#C084FC", rim: "#9333EA", glow: "rgba(192,132,252,0.35)" },
    { fill: "#F472B6", rim: "#DB2777", glow: "rgba(244,114,182,0.35)" }
  ];

  window.BubbleActionGame = {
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

      let width = canvas.clientWidth || 350;
      let height = canvas.clientHeight || 380;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const state = {
        score: 0,
        coins: 0,
        combo: 0,
        maxCombo: 0,
        popped: 0,
        lives: 3,
        timeLeft: 45,
        feverUntil: 0,
        target: null,
        bubbles: [],
        particles: [],
        floats: [],
        clouds: [
          { x: 40, y: 50, s: 1.0, v: 0.25 },
          { x: 220, y: 110, s: 0.85, v: 0.18 },
          { x: 130, y: 210, s: 1.1, v: 0.22 }
        ],
        shake: 0,
        waveCount: 0,
        lastTs: performance.now(),
        finished: false
      };

      function pickWave() {
        state.waveCount++;
        const pool = words;
        const target = pool[Math.floor(Math.random() * pool.length)];
        state.target = target;
        const distractors = [];
        const usedJa = new Set([target.ja]);
        let guard = 0;
        while (distractors.length < 3 && guard < 80) {
          guard++;
          const cand = pool[Math.floor(Math.random() * pool.length)];
          if (!usedJa.has(cand.ja) && cand.en !== target.en) {
            usedJa.add(cand.ja);
            distractors.push(cand);
          }
        }
        const waveItems = [target, ...distractors].sort(() => Math.random() - 0.5);
        const speedBase = Math.min(1.55, 0.78 + state.waveCount * 0.045);
        const cols = waveItems.length;
        const laneW = width / cols;

        state.bubbles = waveItems.map((w, idx) => {
          const r = Math.max(36, Math.min(46, laneW * 0.44));
          const col = BUBBLE_COLORS[(state.waveCount + idx) % BUBBLE_COLORS.length];
          return {
            word: w,
            isTarget: w.id === target.id,
            isBonus: false,
            x: laneW * idx + laneW * 0.5 + (Math.random() - 0.5) * 14,
            y: -r - idx * 24 - Math.random() * 24,
            r,
            vy: (speedBase + Math.random() * 0.22) * 58,
            wobblePhase: Math.random() * Math.PI * 2,
            wobbleAmp: 12 + Math.random() * 8,
            color: col,
            scale: 1,
            wrongFlash: 0
          };
        });

        // 3ウェーブごとにボーナス星バブル出現！
        if (state.waveCount % 3 === 0) {
          state.bubbles.push({
            word: { en: "+15🪙", ja: "ボーナス" },
            isTarget: false,
            isBonus: true,
            x: 50 + Math.random() * (width - 100),
            y: -50,
            r: 32,
            vy: 82,
            wobblePhase: 0,
            wobbleAmp: 22,
            color: { fill: "#FACC15", rim: "#CA8A04", glow: "rgba(250,204,21,0.5)" },
            scale: 1,
            wrongFlash: 0
          });
        }

        if (onPromptUpdate) onPromptUpdate(target);
        if (sound) sound.speak(target.en, { rate: 0.96 });
      }

      function spawnBurst(x, y, color, count = 16) {
        for (let i = 0; i < count; i++) {
          const a = (Math.PI * 2 * i) / count + Math.random() * 0.3;
          const sp = 70 + Math.random() * 140;
          state.particles.push({
            x, y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            r: 3 + Math.random() * 4.5,
            color,
            life: 1
          });
        }
      }

      function addFloat(x, y, text, color) {
        state.floats.push({ x, y, text, color, life: 1 });
      }

      function finishGame() {
        if (state.finished) return;
        state.finished = true;
        BubbleActionGame.stop();
        if (onFinish) {
          onFinish({
            score: state.score,
            coins: state.coins,
            popped: state.popped,
            maxCombo: state.maxCombo
          });
        }
      }

      function handleTap(clientX, clientY) {
        if (!BubbleActionGame.running || state.finished) return;
        const rect = canvas.getBoundingClientRect();
        const x = ((clientX - rect.left) / rect.width) * width;
        const y = ((clientY - rect.top) / rect.height) * height;

        // 上に描画されているバブルから優先ヒット判定（少し大きめの当たり判定で子供の指でも押しやすく）
        for (let i = state.bubbles.length - 1; i >= 0; i--) {
          const b = state.bubbles[i];
          const dx = x - b.x;
          const dy = y - b.y;
          if (dx * dx + dy * dy <= (b.r + 12) * (b.r + 12)) {
            if (b.isBonus) {
              const bonusGain = Math.round(15 * coinMult);
              state.coins += bonusGain;
              state.score += 150;
              spawnBurst(b.x, b.y, "#FACC15", 22);
              addFloat(b.x, b.y, `+${bonusGain}🪙 BONUS!`, "#B45309");
              if (sound) sound.coin();
              state.bubbles.splice(i, 1);
              if (onHudUpdate) onHudUpdate(state);
              return;
            }
            if (b.isTarget) {
              state.combo += 1;
              state.popped += 1;
              if (state.combo > state.maxCombo) state.maxCombo = state.combo;
              const isFever = performance.now() < state.feverUntil;
              const pts = (100 + Math.min(state.combo, 10) * 20) * (isFever ? 2 : 1);
              const coinGain = Math.round((isFever ? 8 : 5) * coinMult);
              state.score += pts;
              state.coins += coinGain;

              spawnBurst(b.x, b.y, b.color.fill, 20);
              addFloat(b.x, b.y, `+${pts}!`, isFever ? "#D97706" : "#15803D");

              if (state.combo > 0 && state.combo % 5 === 0) {
                state.feverUntil = performance.now() + 7000;
                state.timeLeft = Math.min(60, state.timeLeft + 4);
                addFloat(width / 2, height * 0.42, "🔥 FEVER TIME! +4秒", "#EA580C");
                if (sound) sound.fever();
              } else if (sound) {
                sound.bubblePop(state.combo);
              }

              pickWave();
              if (onHudUpdate) onHudUpdate(state);
              return;
            } else {
              // 間違いバブル
              state.combo = 0;
              state.lives -= 1;
              state.shake = 10;
              b.wrongFlash = 0.45;
              spawnBurst(b.x, b.y, "#EF4444", 10);
              addFloat(b.x, b.y, "おしい！", "#DC2626");
              if (sound) sound.wrong();
              state.bubbles.splice(i, 1);
              if (onHudUpdate) onHudUpdate(state);
              if (state.lives <= 0) finishGame();
              return;
            }
          }
        }
      }

      const onPointerDown = (e) => {
        e.preventDefault();
        if (sound) sound.unlock();
        handleTap(e.clientX, e.clientY);
      };
      canvas.onpointerdown = onPointerDown;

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

        const isFever = now < state.feverUntil;
        if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 45);

        // 背景グラデーション
        const grad = ctx.createLinearGradient(0, 0, 0, height);
        if (isFever) {
          grad.addColorStop(0, "#FEF3C7");
          grad.addColorStop(1, "#FDE68A");
        } else {
          grad.addColorStop(0, "#E0F2FE");
          grad.addColorStop(1, "#FFFBEB");
        }
        ctx.save();
        if (state.shake > 0) {
          ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // 流れる雲
        ctx.fillStyle = "rgba(255,255,255,0.72)";
        state.clouds.forEach((c) => {
          c.x += c.v * 35 * dt;
          if (c.x - 50 > width) c.x = -50;
          ctx.beginPath();
          ctx.arc(c.x, c.y, 18 * c.s, 0, Math.PI * 2);
          ctx.arc(c.x + 16 * c.s, c.y - 6 * c.s, 14 * c.s, 0, Math.PI * 2);
          ctx.arc(c.x + 30 * c.s, c.y, 15 * c.s, 0, Math.PI * 2);
          ctx.fill();
        });

        // デッドライン（下の波）
        ctx.fillStyle = "rgba(239, 68, 68, 0.12)";
        ctx.fillRect(0, height - 10, width, 10);

        // バブル更新 & 描画
        let missedTarget = false;
        for (let i = state.bubbles.length - 1; i >= 0; i--) {
          const b = state.bubbles[i];
          b.y += b.vy * dt;
          b.wobblePhase += dt * 2.5;
          const drawX = Math.max(b.r + 4, Math.min(width - b.r - 4, b.x + Math.sin(b.wobblePhase) * b.wobbleAmp * 0.25));
          b.x = drawX;

          if (b.y - b.r > height) {
            if (b.isTarget) missedTarget = true;
            state.bubbles.splice(i, 1);
            continue;
          }

          // 影・本体
          ctx.save();
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fillStyle = b.color.fill;
          ctx.fill();
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = b.color.rim;
          ctx.stroke();

          // ツヤ反射
          ctx.beginPath();
          ctx.ellipse(b.x - b.r * 0.3, b.y - b.r * 0.32, b.r * 0.24, b.r * 0.13, -0.6, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255,255,255,0.55)";
          ctx.fill();

          // 文字（見やすい縁取り白文字）
          const label = b.isBonus ? "🌟+15" : b.word.en;
          ctx.font = `900 ${label.length > 8 ? 12 : label.length > 6 ? 14 : 16}px "Hiragino Maru Gothic ProN", sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = "rgba(0,0,0,0.35)";
          ctx.strokeText(label, b.x, b.y + 1);
          ctx.fillStyle = "#FFFFFF";
          ctx.fillText(label, b.x, b.y + 1);
          ctx.restore();
        }

        if (missedTarget) {
          state.combo = 0;
          state.lives -= 1;
          state.shake = 10;
          addFloat(width / 2, height - 34, "のがした！", "#DC2626");
          if (sound) sound.wrong();
          if (state.lives <= 0) {
            if (onHudUpdate) onHudUpdate(state);
            finishGame();
            ctx.restore();
            return;
          }
          pickWave();
          if (onHudUpdate) onHudUpdate(state);
        }

        // パーティクル
        for (let i = state.particles.length - 1; i >= 0; i--) {
          const p = state.particles[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 260 * dt;
          p.life -= dt * 2.2;
          if (p.life <= 0) {
            state.particles.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // フローティングスコア
        for (let i = state.floats.length - 1; i >= 0; i--) {
          const fl = state.floats[i];
          fl.y -= 48 * dt;
          fl.life -= dt * 1.3;
          if (fl.life <= 0) {
            state.floats.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = Math.max(0, fl.life);
          ctx.font = '900 18px "Hiragino Maru Gothic ProN", sans-serif';
          ctx.textAlign = "center";
          ctx.lineWidth = 4;
          ctx.strokeStyle = "#FFFFFF";
          ctx.strokeText(fl.text, fl.x, fl.y);
          ctx.fillStyle = fl.color;
          ctx.fillText(fl.text, fl.x, fl.y);
        }
        ctx.globalAlpha = 1;
        ctx.restore();

        // HUDタイマー更新（約0.15秒おき）
        if (Math.floor((state.timeLeft + dt) * 4) !== Math.floor(state.timeLeft * 4)) {
          if (onHudUpdate) onHudUpdate(state);
        }

        this.rafId = requestAnimationFrame(loop);
      };

      this.rafId = requestAnimationFrame(loop);
    }
  };
})();
