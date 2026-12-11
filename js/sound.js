// Web Audio API 効果音エンジン & Web Speech API 英語読み上げ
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

  function playTone(freq, startOffset, duration, type = "sine", volume = 0.14) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function pickEnglishVoice() {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const preferred = [
      (v) => /en-US/i.test(v.lang) && /Samantha|Ava|Allison|Nicky|Google US/i.test(v.name),
      (v) => /en-US/i.test(v.lang),
      (v) => /^en/i.test(v.lang)
    ];
    for (const fn of preferred) {
      const found = voices.find(fn);
      if (found) return found;
    }
    return null;
  }

  window.SoundEngine = {
    sfxEnabled: true,
    ttsEnabled: true,

    unlock() {
      ensureAudio();
      if ("speechSynthesis" in window) {
        window.speechSynthesis.getVoices();
      }
    },

    tap() {
      if (!this.sfxEnabled) return;
      playTone(540, 0, 0.06, "triangle", 0.09);
    },

    pop() {
      if (!this.sfxEnabled) return;
      playTone(460, 0, 0.05, "sine", 0.1);
      playTone(690, 0.04, 0.07, "sine", 0.09);
    },

    correct(combo = 1) {
      if (!this.sfxEnabled) return;
      const semitoneBoost = Math.min(combo - 1, 6);
      const mult = Math.pow(2, semitoneBoost / 12);
      playTone(523.25 * mult, 0, 0.14, "triangle", 0.16);
      playTone(659.25 * mult, 0.09, 0.16, "triangle", 0.16);
      playTone(783.99 * mult, 0.18, 0.28, "sine", 0.18);
    },

    wrong() {
      if (!this.sfxEnabled) return;
      playTone(300, 0, 0.16, "triangle", 0.13);
      playTone(240, 0.14, 0.24, "triangle", 0.13);
    },

    fanfare() {
      if (!this.sfxEnabled) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        playTone(n, i * 0.11, i === notes.length - 1 ? 0.5 : 0.16, "triangle", 0.16);
      });
      playTone(523.25, 0.33, 0.45, "sine", 0.1);
      playTone(783.99, 0.33, 0.45, "sine", 0.1);
    },

    stopSpeech() {
      speechQueueToken++;
      if ("speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch (e) {}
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
        u.onend = () => {
          if (token === speechQueueToken && onEnd) onEnd();
        };
        u.onerror = () => {
          if (token === speechQueueToken && onEnd) onEnd();
        };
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
        // A / B / Q で少しずつ声の高さを変えて聞き分けやすくする
        u.pitch = item.speaker === "B" ? 0.92 : item.speaker === "Q" ? 1.0 : 1.12;
        u.onend = () => {
          if (token !== speechQueueToken) return;
          setTimeout(() => speakIdx(idx + 1), 320);
        };
        u.onerror = () => {
          if (token === speechQueueToken && onEnd) onEnd();
        };
        try {
          window.speechSynthesis.speak(u);
        } catch (e) {
          if (onEnd) onEnd();
        }
      };

      speakIdx(0);
      return true;
    }
  };
})();
