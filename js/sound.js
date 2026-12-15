// 英検5級 クエスト DX — RPGシンセ効果音エンジン & Web Speech API 英語読み上げ
(function () {
  let audioCtx = null;
  let speechQueueToken = 0;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function tone(freq, offset, dur, type = "sine", vol = 0.14, endFreq = null) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const t0 = ctx.currentTime + offset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur);
    }
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  function pickEnglishVoice() {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const tests = [
      (v) => /en-US/i.test(v.lang) && /Samantha|Ava|Allison|Nicky|Google US/i.test(v.name),
      (v) => /en-US/i.test(v.lang),
      (v) => /^en/i.test(v.lang)
    ];
    for (const fn of tests) {
      const v = voices.find(fn);
      if (v) return v;
    }
    return null;
  }

  window.SoundEngine = {
    sfxEnabled: true,
    ttsEnabled: true,

    unlock() {
      ensureAudio();
      if ("speechSynthesis" in window) window.speechSynthesis.getVoices();
    },

    tap() {
      if (!this.sfxEnabled) return;
      tone(560, 0, 0.055, "triangle", 0.08);
    },

    pop() {
      if (!this.sfxEnabled) return;
      tone(460, 0, 0.05, "sine", 0.1, 680);
      tone(720, 0.04, 0.06, "sine", 0.09);
    },

    bubblePop(combo = 1) {
      if (!this.sfxEnabled) return;
      const mult = Math.pow(2, Math.min(combo - 1, 8) / 12);
      tone(380 * mult, 0, 0.08, "sine", 0.16, 920 * mult);
      tone(880 * mult, 0.04, 0.09, "triangle", 0.11);
    },

    tongueZap() {
      if (!this.sfxEnabled) return;
      tone(280, 0, 0.09, "sine", 0.13, 860);
      tone(760, 0.06, 0.06, "triangle", 0.09, 440);
    },

    chameleonEat(combo = 1) {
      if (!this.sfxEnabled) return;
      const mult = Math.pow(2, Math.min(combo - 1, 7) / 12);
      tone(440 * mult, 0, 0.07, "triangle", 0.14, 660 * mult);
      tone(660 * mult, 0.06, 0.11, "sine", 0.15, 990 * mult);
      tone(880 * mult, 0.13, 0.18, "triangle", 0.14);
    },

    coin() {
      if (!this.sfxEnabled) return;
      tone(987.77, 0, 0.08, "square", 0.07);
      tone(1318.51, 0.07, 0.22, "square", 0.07);
    },

    attack(combo = 1) {
      if (!this.sfxEnabled) return;
      const mult = Math.pow(2, Math.min(combo - 1, 6) / 12);
      // 魔法弾発射＋ヒット
      tone(320, 0, 0.08, "sawtooth", 0.08, 760);
      tone(523.25 * mult, 0.07, 0.12, "triangle", 0.15);
      tone(659.25 * mult, 0.14, 0.14, "triangle", 0.15);
      tone(783.99 * mult, 0.21, 0.24, "sine", 0.17);
    },

    critical() {
      if (!this.sfxEnabled) return;
      tone(440, 0, 0.07, "sawtooth", 0.1, 1100);
      tone(783.99, 0.06, 0.12, "triangle", 0.17);
      tone(1046.5, 0.13, 0.14, "triangle", 0.18);
      tone(1318.5, 0.21, 0.3, "sine", 0.2);
    },

    skill() {
      if (!this.sfxEnabled) return;
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => {
        tone(f, i * 0.055, 0.18, "triangle", 0.14);
      });
    },

    wrong() {
      if (!this.sfxEnabled) return;
      tone(290, 0, 0.14, "triangle", 0.13, 210);
      tone(210, 0.12, 0.22, "triangle", 0.12, 160);
    },

    fever() {
      if (!this.sfxEnabled) return;
      [523.25, 659.25, 783.99, 1046.5, 1174.66, 1318.51].forEach((f, i) => {
        tone(f, i * 0.06, 0.16, "square", 0.07);
      });
    },

    gachaSpin() {
      if (!this.sfxEnabled) return;
      for (let i = 0; i < 8; i++) {
        tone(420 + i * 70, i * 0.07, 0.055, "triangle", 0.11);
      }
    },

    gachaReveal(rarity) {
      if (!this.sfxEnabled) return;
      if (rarity === "UR") {
        const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0];
        notes.forEach((n, i) => tone(n, i * 0.08, i === notes.length - 1 ? 0.65 : 0.18, "triangle", 0.17));
        tone(523.25, 0.48, 0.6, "sine", 0.12);
        tone(783.99, 0.48, 0.6, "sine", 0.12);
      } else if (rarity === "SR") {
        [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((n, i) => tone(n, i * 0.09, 0.25, "triangle", 0.16));
      } else {
        [523.25, 659.25, 783.99].forEach((n, i) => tone(n, i * 0.09, 0.2, "triangle", 0.14));
      }
    },

    fanfare() {
      if (!this.sfxEnabled) return;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      notes.forEach((n, i) => {
        tone(n, i * 0.1, i === notes.length - 1 ? 0.55 : 0.16, "triangle", 0.16);
      });
      tone(523.25, 0.4, 0.5, "sine", 0.11);
      tone(783.99, 0.4, 0.5, "sine", 0.11);
    },

    stopSpeech() {
      speechQueueToken++;
      if ("speechSynthesis" in window) {
        try { window.speechSynthesis.cancel(); } catch (e) {}
      }
    },

    speak(text, { rate = 0.92, pitch = 1.05, onEnd = null, force = false } = {}) {
      if (!force && !this.ttsEnabled) {
        if (onEnd) onEnd();
        return false;
      }
      if (!("speechSynthesis" in window) || !text) {
        if (onEnd) onEnd();
        return false;
      }
      this.stopSpeech();
      const token = speechQueueToken;
      try {
        const u = new SpeechSynthesisUtterance(text);
        const voice = pickEnglishVoice();
        if (voice) u.voice = voice;
        u.lang = "en-US";
        u.rate = rate;
        u.pitch = pitch;
        u.onend = () => { if (token === speechQueueToken && onEnd) onEnd(); };
        u.onerror = () => { if (token === speechQueueToken && onEnd) onEnd(); };
        window.speechSynthesis.speak(u);
        return true;
      } catch (e) {
        if (onEnd) onEnd();
        return false;
      }
    },

    speakDialogue(lines, { rate = 0.9, onStart = null, onEnd = null } = {}) {
      if (!("speechSynthesis" in window) || !lines || !lines.length) {
        if (onEnd) onEnd();
        return false;
      }
      this.stopSpeech();
      const token = speechQueueToken;
      if (onStart) onStart();
      const speakIdx = (idx) => {
        if (token !== speechQueueToken) return;
        if (idx >= lines.length) {
          if (onEnd) onEnd();
          return;
        }
        const item = lines[idx];
        const u = new SpeechSynthesisUtterance(item.text);
        const voice = pickEnglishVoice();
        if (voice) u.voice = voice;
        u.lang = "en-US";
        u.rate = rate;
        u.pitch = item.speaker === "B" ? 0.92 : item.speaker === "Q" ? 1.0 : 1.12;
        u.onend = () => {
          if (token !== speechQueueToken) return;
          setTimeout(() => speakIdx(idx + 1), 300);
        };
        u.onerror = () => { if (token === speechQueueToken && onEnd) onEnd(); };
        try { window.speechSynthesis.speak(u); } catch (e) { if (onEnd) onEnd(); }
      };
      speakIdx(0);
      return true;
    }
  };
})();
