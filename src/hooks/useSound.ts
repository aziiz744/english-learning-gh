import { useCallback } from "react";

// سياق صوتي مشترك واحد (الآيفون يمنع إنشاء سياقات متعددة ويبدأها معلّقة)
let _sharedAC: AudioContext | null = null;

function ctx(): AudioContext | null {
  try {
    if (!_sharedAC) {
      _sharedAC = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    // الآيفون يبدأ السياق "معلّقاً" — نستأنفه (يعمل لأنه يُستدعى بعد لمسة المستخدم)
    if (_sharedAC.state === "suspended") {
      _sharedAC.resume().catch(() => {});
    }
    return _sharedAC;
  } catch {
    return null;
  }
}

// فتح/استئناف الصوت عند أول تفاعل (يُستدعى مرة واحدة من التطبيق)
let _audioUnlocked = false;
export function unlockAudio() {
  try {
    const ac = ctx();
    if (!ac) return;
    // استأنف السياق
    if (ac.state === "suspended") ac.resume().catch(() => {});
    // شغّل نغمة صامتة فعلية — هذا يفتح القناة الصوتية نهائياً على الآيفون
    if (!_audioUnlocked) {
      const buffer = ac.createBuffer(1, 1, 22050);
      const source = ac.createBufferSource();
      source.buffer = buffer;
      source.connect(ac.destination);
      source.start(0);
      _audioUnlocked = true;
      // تفعيل النطق (speechSynthesis) على iOS — يحتاج نطقاً صامتاً بأول تفاعل
      try {
        if (window.speechSynthesis) {
          const u = new SpeechSynthesisUtterance("");
          u.volume = 0;
          window.speechSynthesis.speak(u);
        }
      } catch { /* ignore */ }
    }
  } catch { /* ignore */ }
}

// ── مخرج رئيسي مشترك: فلتر يزيل الحدّة + صدى قصير ناعم يعطي "دفء الغرفة" ──
let _master: AudioNode | null = null;
function out(ac: AudioContext): AudioNode {
  if (_master) return _master;
  const input = ac.createGain();
  input.gain.value = 0.9;
  const warm = ac.createBiquadFilter();
  warm.type = "lowpass";
  warm.frequency.value = 6500;  // يقصّ الحدّة فقط ويُبقي لمعان الأجراس
  warm.Q.value = 0.5;
  input.connect(warm);
  warm.connect(ac.destination);
  // صدى خفيف جداً (نسخة متأخرة 90ms بمستوى منخفض)
  const delay = ac.createDelay(0.5);
  delay.delayTime.value = 0.09;
  const fb = ac.createGain();
  fb.gain.value = 0.18;
  const wet = ac.createGain();
  wet.gain.value = 0.16;
  warm.connect(delay);
  delay.connect(fb); fb.connect(delay);
  delay.connect(wet); wet.connect(ac.destination);
  _master = input;
  return _master;
}

// اختيار عشوائي بدون تكرار نفس العنصر مرتين متتاليتين
const _last: Record<string, number> = {};
function pickVariant(key: string, n: number) {
  let i = Math.floor(Math.random() * n);
  if (n > 1 && i === _last[key]) i = (i + 1) % n;
  _last[key] = i;
  return i;
}

/**
 * Bell/chime tone — sounds like a soft glockenspiel or marimba bar.
 * Uses exponential decay (natural bell physics) + harmonics layering.
 */
function bell(
  ac: AudioContext,
  freq: number,
  start: number,
  vol = 0.10,
  decay = 0.55
) {
  // Fundamental (sine — pure, warm)
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.connect(gain);
  gain.connect(out(ac));
  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(vol, start + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + decay);
  osc.start(start);
  osc.stop(start + decay + 0.01);

  // 2nd harmonic — adds "metallic" brightness, very soft
  const osc2 = ac.createOscillator();
  const gain2 = ac.createGain();
  osc2.connect(gain2);
  gain2.connect(out(ac));
  osc2.type = "sine";
  osc2.frequency.value = freq * 2.756; // slightly inharmonic like real bells
  gain2.gain.setValueAtTime(0, start);
  gain2.gain.linearRampToValueAtTime(vol * 0.28, start + 0.003);
  gain2.gain.exponentialRampToValueAtTime(0.0001, start + decay * 0.55);
  osc2.start(start);
  osc2.stop(start + decay * 0.55 + 0.01);
}

/**
 * Soft pad note — warm sine with slow attack/release, like a muffled keyboard.
 */
function pad(
  ac: AudioContext,
  freq: number,
  start: number,
  dur: number,
  vol = 0.055
) {
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.connect(gain);
  gain.connect(out(ac));
  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(vol, start + 0.04);
  gain.gain.setValueAtTime(vol, start + dur - 0.08);
  gain.gain.linearRampToValueAtTime(0, start + dur);
  osc.start(start);
  osc.stop(start + dur + 0.01);
}

export function useSound() {

  // يشغّل دالة صوت بعد التأكد أن السياق نشط (يحلّ مشكلة التعليق على الآيفون)
  const withCtx = (fn: (ac: AudioContext, t: number) => void) => {
    const ac = ctx();
    if (!ac) return;
    const run = () => fn(ac, ac.currentTime + 0.02);
    if (ac.state === "suspended") {
      ac.resume().then(run).catch(() => { try { run(); } catch {} });
    } else {
      run();
    }
  };

  /**
   * ✅ CORRECT — نفس نغمة الإجابة الصحيحة الأصلية (ثلاثة أجراس صاعدة + وتر دافئ)
   * لكنها ترتفع درجة مع كل إجابة صحيحة متتالية: ١ → ٥، ثم تثبت على الخامسة.
   * الدرجات = أوتار كبيرة متتالية (دو، ري، مي، فا، صول): مريحة ومحمّسة معاً.
   */
  const playCorrect = useCallback((level: number = 1) => {
    // حماية: صفحات قديمة قد تستدعيها بلا رقم (أو بحدث) — نعتبرها الدرجة الأولى
    const L = typeof level === "number" && Number.isFinite(level) ? Math.min(5, Math.max(1, Math.round(level))) : 1;
    withCtx((ac, t) => {
      const semis = [0, 2, 4, 5, 7][L - 1];            // كم نصف درجة نرفع النغمة
      const k = Math.pow(2, semis / 12);
      // الأجراس الثلاثة الصاعدة (دو٥ مي٥ صول٥ في الدرجة الأولى)
      bell(ac, 523.25 * k, t,        0.10, 0.60);
      bell(ac, 659.25 * k, t + 0.10, 0.09, 0.55);
      bell(ac, 783.99 * k, t + 0.20, 0.10, 0.70);
      // الوتر الدافئ تحتها
      pad(ac, 261.63 * k, t, 0.55, 0.045);
      pad(ac, 329.63 * k, t, 0.55, 0.035);
      pad(ac, 392.00 * k, t, 0.55, 0.030);
      // في الدرجة الخامسة فقط: جرس رابع أعلى يكمّل الإحساس بالقمّة
      if (L === 5) bell(ac, 1046.5 * k, t + 0.30, 0.07, 0.8);
    });
  }, []);

  /**
   * ❌ WRONG — تنويعتان منخفضتان هادئتان: "ليس تماماً" بلطف، بلا أي حدّة.
   */
  const playWrong = useCallback(() => {
    withCtx((ac, t) => {
      const v = pickVariant("wrong", 2);
      if (v === 0) {
        bell(ac, 392.0, t, 0.065, 0.4);
        bell(ac, 329.63, t + 0.13, 0.06, 0.45);
      } else {
        bell(ac, 349.23, t, 0.065, 0.4);
        bell(ac, 293.66, t + 0.13, 0.06, 0.45);
      }
      pad(ac, 196.0, t, 0.45, 0.03);
    });
  }, []);

  /**
   * 🔥 COMBO — سلسلة صحيحة: شلّال نغمات صاعد يتغيّر مفتاحه قليلاً كل مرة.
   */
  const playCombo = useCallback(() => {
    withCtx((ac, t) => {
      const v = pickVariant("combo", 2);
      const notes = v === 0 ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 739.99, 880.0, 1174.66];
      notes.forEach((f, i) => bell(ac, f, t + i * 0.065, 0.085 + i * 0.008, i === 3 ? 0.6 : 0.35));
      pad(ac, notes[0] / 2, t, 0.35, 0.04);
      pad(ac, notes[2] / 2, t, 0.35, 0.03);
    });
  }, []);

  /**
   * 🏆 VICTORY — نغمة فوز عند إنهاء الدرس بنجاح:
   * أربيجيو صاعد سريع ← "تا-دااا" بوتر كامل ← لمعة ختامية.
   */
  const playVictory = useCallback(() => {
    withCtx((ac, t) => {
      const run: [number, number][] = [[392.0, 0], [523.25, 0.09], [659.25, 0.18], [783.99, 0.27]];
      run.forEach(([f, o]) => bell(ac, f, t + o, 0.08, 0.4));
      // "تا"
      bell(ac, 1046.5, t + 0.42, 0.09, 0.3);
      // "دااا" — وتر دو الكبير كاملاً
      [1046.5, 1318.51, 1567.98].forEach((f, i) => bell(ac, f, t + 0.62 + i * 0.012, 0.085, 1.4));
      pad(ac, 261.63, t + 0.6, 1.2, 0.05);
      pad(ac, 329.63, t + 0.6, 1.2, 0.04);
      pad(ac, 392.0, t + 0.6, 1.2, 0.035);
      pad(ac, 523.25, t + 0.6, 1.2, 0.03);
      // لمعة ختامية خفيفة
      bell(ac, 2093.0, t + 1.05, 0.04, 0.6);
      bell(ac, 2637.0, t + 1.13, 0.035, 0.6);
    });
  }, []);

  /**
   * 🌱 GOOD TRY — نهاية درس بنتيجة أقل: نغمة مشجّعة دافئة (ليست حزينة).
   */
  const playGoodTry = useCallback(() => {
    withCtx((ac, t) => {
      bell(ac, 523.25, t, 0.07, 0.5);
      bell(ac, 587.33, t + 0.14, 0.07, 0.5);
      bell(ac, 783.99, t + 0.28, 0.075, 0.9);
      pad(ac, 261.63, t + 0.28, 0.8, 0.04);
      pad(ac, 392.0, t + 0.28, 0.8, 0.03);
    });
  }, []);

  /**
   * 🎉 COMPLETE — triumphant fanfare using a 6-note ascending melody,
   * all bells + warm chord support. Celebratory but not overwhelming.
   */
  const playComplete = useCallback(() => {
    withCtx((ac, t) => {
      // Ascending fanfare: C5 D5 E5 G5 C6 (with pause) → final G6 shimmer
      const melody: [number, number][] = [
        [523.25, 0],    // C5
        [587.33, 0.13], // D5
        [659.25, 0.24], // E5
        [783.99, 0.35], // G5
        [1046.5, 0.48], // C6
      ];
      melody.forEach(([f, off]) => bell(ac, f, t + off, 0.11, 0.55));
      // Final high shimmer — two bells together
      bell(ac, 1318.51, t + 0.68, 0.08, 0.70); // E6
      bell(ac, 1567.98, t + 0.72, 0.07, 0.65); // G6
      // Full warm chord pad underneath
      pad(ac, 261.63, t, 0.85, 0.055); // C4
      pad(ac, 329.63, t, 0.85, 0.045); // E4
      pad(ac, 392.00, t, 0.85, 0.040); // G4
      pad(ac, 523.25, t + 0.45, 0.45, 0.035); // C5
    });
  }, []);

  /**
   * 🌟 STREAK — quick three-note rising sparkle (G5→B5→D6)
   */
  const playStreak = useCallback(() => {
    withCtx((ac, t) => {
      bell(ac, 783.99,  t,        0.09, 0.35); // G5
      bell(ac, 987.77,  t + 0.09, 0.09, 0.33); // B5
      bell(ac, 1174.66, t + 0.18, 0.10, 0.38); // D6
    });
  }, []);

  return { playCorrect, playWrong, playCombo, playComplete, playStreak, playVictory, playGoodTry };
}
