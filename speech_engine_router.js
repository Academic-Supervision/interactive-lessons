/**
 * speech-engine-router.js
 * ---------------------------------------------------------------------------
 * وحدة JavaScript مستقلة لإدارة التعرف على النطق داخل الدروس التفاعلية (SCORM 1.2 / HTML).
 *
 * تسلسل الطبقات الثلاث (Progressive Enhancement):
 *   1) الطبقة الأولى: Web Speech API المدمج في المتصفح (يعمل فوراً دون تحميل).
 *   2) الطبقة الثانية: نموذج Whisper محلي (Transformers.js) بعد طلب موافقة الطالب
 *      وتخزينه تلقائياً في Cache المتصفح (يدعم الاستضافة المحلية على خادم المنصة).
 *   3) الطبقة الثالثة: مسار بديل آمن (Graceful Fallback) عند غياب الميكروفون أو رفض
 *      التنزيل أو فشل الشبكة، لضمان عدم تعطّل تقدّم الطالب في نظام LMS / SCORM.
 *
 * مثال الاستخدام داخل الدرس التفاعلي:
 * ---------------------------------------------------------------------------
 * const router = new window.SpeechEngineRouter({
 *   lang: 'en-US',
 *   passThreshold: 75,
 *   // في بيئة الإنتاج المدرسية يُفضّل استضافة ملفات النموذج على خادمك الخاص:
 *   // modelBaseUrl: 'https://cdn.your-school-platform.edu/models/',
 *   onStatusChange: (s) => console.log('الحالة:', s),
 *   onDownloadProgress: (pct, file) => console.log(`تحميل ${pct}%`, file),
 *   onFallback: ({ reason, messageAr }) => {
 *     // انقل الطالب بسلاسة لتمرين استماع أو تقييم ذاتي دون كسر SCORM
 *     console.warn('تفعيل المسار البديل:', reason, messageAr);
 *   }
 * });
 *
 * const engine = await router.init(); // 'webspeech' | 'whisper' | 'fallback'
 * if (engine !== 'fallback') {
 *   const res = await router.listenAndEvaluate('Good morning, how are you?');
 *   console.log(res); // { passed, score, spokenText, words, engine }
 * }
 */

(function (global) {
  'use strict';

  const DEFAULT_CONFIG = {
    lang: 'en-US',
    passThreshold: 75,
    maxRecordMs: 6000,
    transformersUrl: 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js',
    modelId: 'Xenova/whisper-tiny.en',
    modelDtype: 'q8',
    modelSizeLabel: '~40 ميجابايت',
    modelBaseUrl: null, // اختياري: رابط خادمك المحلي لاستضافة ملفات ONNX
    onStatusChange: null,
    onDownloadProgress: null,
    onConsentRequest: null, // اختياري: دالة Promise<boolean> مخصصة (مثل بطاقة شخصية المرشد)
    onFallback: null
  };

  class SpeechEngineRouter {
    constructor(userConfig) {
      this.config = Object.assign({}, DEFAULT_CONFIG, userConfig || {});
      this.activeEngine = null; // 'webspeech' | 'whisper' | 'fallback'
      this.whisperPipe = null;
      this.isListening = false;
      this._audioCtx = null;
      this._activeStop = null;
    }

    /**
     * يهيّئ المحرك الأنسب وفق تسلسل الطبقات الثلاث.
     * @returns {Promise<'webspeech'|'whisper'|'fallback'>}
     */
    async init() {
      this._emitStatus('checking', 'جارٍ فحص قدرات المتصفح والميكروفون...');

      // 1. فحص صلاحية وتوفر الميكروفون مبدئياً
      const hasMediaDevices = Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
      const SR = global.SpeechRecognition || global.webkitSpeechRecognition;

      // 2. الطبقة الأولى: التحقق من Web Speech API المدمج
      if (SR) {
        // فحص دعم المعالجة المحلية إن وُجد في المتصفحات الحديثة
        if (typeof SR.available === 'function') {
          try {
            const avail = await SR.available({ langs: [this.config.lang], processLocally: true });
            if (avail === 'available') {
              this.activeEngine = 'webspeech';
              this._emitStatus('ready', 'محرك النطق المدمج (محلي) جاهز.');
              return 'webspeech';
            }
          } catch (_) {
            // نتابع بالوضع القياسي لـ Web Speech API
          }
        }
        this.activeEngine = 'webspeech';
        this._emitStatus('ready', 'محرك النطق السريع (Web Speech API) جاهز.');
        return 'webspeech';
      }

      // 3. الطبقة الثانية: المتصفح لا يدعم Web Speech API -> نطلب موافقة الطالب لتنزيل Whisper
      if (!hasMediaDevices) {
        return this._triggerFallback('no_mic_api', 'المتصفح أو الإطار الحالي لا يتيح الوصول إلى الميكروفون.');
      }

      return this._offerWhisperUpgrade('المتصفح الحالي لا يحتوي على محرك نطق مدمج.');
    }

    /**
     * يلتقط نطق الطالب ويطابقه مع النص المستهدف، مع تصعيد تلقائي للطبقة التالية عند فشل الشبكة.
     * @param {string} targetText
     * @param {object} [options]
     * @returns {Promise<object>}
     */
    async listenAndEvaluate(targetText, options) {
      const opts = Object.assign({ passThreshold: this.config.passThreshold }, options || {});

      if (!this.activeEngine) {
        await this.init();
      }
      if (this.activeEngine === 'fallback') {
        return {
          engine: 'fallback',
          passed: false,
          score: 0,
          spokenText: '',
          words: [],
          fallback: true
        };
      }

      try {
        let spokenText = '';
        if (this.activeEngine === 'webspeech') {
          spokenText = await this._listenWithWebSpeech();
        } else if (this.activeEngine === 'whisper') {
          spokenText = await this._listenWithWhisper();
        }
        const evalRes = SpeechEngineRouter.evaluatePhrase(targetText, spokenText, opts.passThreshold);
        return Object.assign({ engine: this.activeEngine, fallback: false }, evalRes);
      } catch (err) {
        const code = err && err.code ? err.code : 'unknown';

        // إذا رفض المستخدم إذن الميكروفون ننتقل مباشرةً للمسار البديل
        if (code === 'not-allowed' || code === 'mic_denied') {
          this._triggerFallback('mic_denied', 'لم يُمنح إذن الميكروفون داخل المتصفح أو نظام إدارة التعلم.');
          return { engine: 'fallback', passed: false, score: 0, spokenText: '', words: [], fallback: true };
        }

        // إذا فشل Web Speech API بسبب الشبكة أو عدم دعم اللغة نعرض ترقية Whisper
        if (this.activeEngine === 'webspeech' && (code === 'network' || code === 'service-not-allowed' || code === 'language-not-supported')) {
          const nextEngine = await this._offerWhisperUpgrade('تعذّر تشغيل محرك النطق المدمج في المتصفح.');
          if (nextEngine === 'whisper') {
            return this.listenAndEvaluate(targetText, opts);
          }
          return { engine: 'fallback', passed: false, score: 0, spokenText: '', words: [], fallback: true };
        }

        throw err;
      }
    }

    /**
     * إيقاف الاستماع الحالي يدوياً (مثلاً عند ضغط الطالب على زر إيقاف).
     */
    stop() {
      if (typeof this._activeStop === 'function') {
        this._activeStop();
      }
    }

    // =========================================================================
    // الطبقة الثانية: طلب الموافقة وتحميل Whisper محلياً
    // =========================================================================
    async _offerWhisperUpgrade(reasonAr) {
      const consent = await this._askStudentConsent(reasonAr);
      if (!consent) {
        return this._triggerFallback('user_declined', 'فضّل الطالب متابعة الدرس بدون تنزيل محرك النطق.');
      }
      const loaded = await this._loadWhisper();
      if (loaded) {
        this.activeEngine = 'whisper';
        this._emitStatus('ready', 'تم تجهيز محرك Whisper المحلي بنجاح.');
        return 'whisper';
      }
      return this._triggerFallback('whisper_load_failed', 'تعذّر تنزيل محرك النطق المحلي في هذه الشبكة.');
    }

    async _askStudentConsent(reasonAr) {
      if (typeof this.config.onConsentRequest === 'function') {
        return Boolean(await this.config.onConsentRequest({
          reasonAr,
          sizeLabel: this.config.modelSizeLabel
        }));
      }
      return this._showDefaultConsentModal(reasonAr);
    }

    _showDefaultConsentModal(reasonAr) {
      return new Promise((resolve) => {
        const overlay = document.createElement('div');
        overlay.setAttribute('dir', 'rtl');
        overlay.style.cssText = [
          'position:fixed', 'inset:0', 'z-index:99999',
          'background:rgba(15,23,42,0.55)', 'display:flex',
          'align-items:center', 'justify-content:center', 'padding:16px',
          'font-family:"Segoe UI","Tahoma",system-ui,sans-serif'
        ].join(';');

        const box = document.createElement('div');
        box.style.cssText = [
          'background:#fff', 'color:#0f172a', 'border-radius:14px',
          'max-width:420px', 'width:100%', 'padding:20px',
          'box-shadow:0 20px 50px rgba(15,23,42,0.25)'
        ].join(';');

        box.innerHTML = `
          <h3 style="margin:0 0 8px;font-size:1.05rem;color:#0f2942;">تفعيل تقييم النطق الصوتي</h3>
          <p style="margin:0 0 10px;font-size:0.88rem;color:#475569;line-height:1.6;">
            ${reasonAr} يمكننا تنزيل محرك النطق المحلي مرة واحدة فقط (${this.config.modelSizeLabel})، وسيُحفظ في ذاكرة المتصفح لجميع الدروس القادمة دون إعادة تحميل.
          </p>
          <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:16px;">
            <button type="button" data-ans="no" style="padding:9px 14px;border-radius:9px;border:1px solid #cbd5e1;background:#fff;color:#334155;font-weight:700;cursor:pointer;font-family:inherit;">
              استخدام التمرين البديل
            </button>
            <button type="button" data-ans="yes" style="padding:9px 16px;border-radius:9px;border:none;background:#0284c7;color:#fff;font-weight:700;cursor:pointer;font-family:inherit;">
              موافق، نزّل المحرك
            </button>
          </div>
        `;

        const cleanup = (answer) => {
          overlay.remove();
          resolve(answer);
        };

        box.querySelector('[data-ans="yes"]').addEventListener('click', () => cleanup(true));
        box.querySelector('[data-ans="no"]').addEventListener('click', () => cleanup(false));
        overlay.appendChild(box);
        document.body.appendChild(overlay);
      });
    }

    async _loadWhisper() {
      if (this.whisperPipe) return true;
      this._emitStatus('downloading', 'جارٍ تنزيل محرك Whisper المحلي...');
      const progressMap = {};

      try {
        const tf = await import(this.config.transformersUrl);

        if (this.config.modelBaseUrl) {
          tf.env.allowRemoteModels = true;
          tf.env.remoteHost = this.config.modelBaseUrl;
        } else {
          tf.env.allowLocalModels = false;
        }

        // إعداد آمن يعمل داخل iframes في أنظمة LMS دون الحاجة لـ SharedArrayBuffer
        if (tf.env.backends && tf.env.backends.onnx && tf.env.backends.onnx.wasm) {
          tf.env.backends.onnx.wasm.numThreads = 1;
          tf.env.backends.onnx.wasm.proxy = false;
        }

        this.whisperPipe = await tf.pipeline('automatic-speech-recognition', this.config.modelId, {
          dtype: this.config.modelDtype,
          device: 'wasm',
          progress_callback: (info) => {
            if (info && info.status === 'progress' && info.file) {
              progressMap[info.file] = info.progress || 0;
              const vals = Object.values(progressMap);
              const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
              if (typeof this.config.onDownloadProgress === 'function') {
                this.config.onDownloadProgress(avg, info.file);
              }
            }
          }
        });
        return true;
      } catch (_) {
        return false;
      }
    }

    // =========================================================================
    // تنفيذ الاستماع عبر الطبقة الأولى (Web Speech API)
    // =========================================================================
    _listenWithWebSpeech() {
      return new Promise((resolve, reject) => {
        const SR = global.SpeechRecognition || global.webkitSpeechRecognition;
        if (!SR) {
          const err = new Error('SpeechRecognition unavailable');
          err.code = 'unavailable';
          reject(err);
          return;
        }

        const rec = new SR();
        rec.lang = this.config.lang;
        rec.interimResults = false;
        rec.continuous = false;
        rec.maxAlternatives = 1;

        let settled = false;
        let transcript = '';

        this.isListening = true;
        this._emitStatus('listening', 'جارٍ الاستماع لنطق الطالب...');
        this._activeStop = () => {
          try { rec.stop(); } catch (_) {}
        };

        rec.onresult = (ev) => {
          if (ev.results && ev.results[0] && ev.results[0][0]) {
            transcript = ev.results[0][0].transcript || '';
          }
        };

        rec.onerror = (ev) => {
          if (settled) return;
          settled = true;
          this.isListening = false;
          this._activeStop = null;
          const err = new Error(`Web Speech error: ${ev.error}`);
          err.code = ev.error;
          reject(err);
        };

        rec.onend = () => {
          if (settled) return;
          settled = true;
          this.isListening = false;
          this._activeStop = null;
          this._emitStatus('ready', 'تم التقاط النطق.');
          resolve(transcript.trim());
        };

        try {
          rec.start();
        } catch (e) {
          settled = true;
          this.isListening = false;
          this._activeStop = null;
          reject(e);
        }
      });
    }

    // =========================================================================
    // تنفيذ الاستماع عبر الطبقة الثانية (Whisper WASM)
    // =========================================================================
    async _listenWithWhisper() {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!this._audioCtx) this._audioCtx = new AC();
      if (this._audioCtx.state === 'suspended') await this._audioCtx.resume();

      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true }
        });
      } catch (e) {
        const err = new Error('Microphone permission denied');
        err.code = 'mic_denied';
        throw err;
      }

      const chunks = [];
      const sampleRate = this._audioCtx.sampleRate;
      const source = this._audioCtx.createMediaStreamSource(stream);
      const processor = this._audioCtx.createScriptProcessor(2048, 1, 1);

      this.isListening = true;
      this._emitStatus('listening', 'جارٍ التسجيل للتحليل المحلي عبر Whisper...');

      const pcm = await new Promise((resolve) => {
        let stopped = false;
        const finish = () => {
          if (stopped) return;
          stopped = true;
          clearTimeout(timer);
          this.isListening = false;
          this._activeStop = null;
          try { processor.disconnect(); source.disconnect(); } catch (_) {}
          stream.getTracks().forEach((t) => t.stop());

          const total = chunks.reduce((acc, c) => acc + c.length, 0);
          const merged = new Float32Array(total);
          let off = 0;
          for (let i = 0; i < chunks.length; i++) {
            merged.set(chunks[i], off);
            off += chunks[i].length;
          }
          resolve(merged);
        };

        processor.onaudioprocess = (ev) => {
          if (!stopped) {
            chunks.push(new Float32Array(ev.inputBuffer.getChannelData(0)));
          }
        };

        source.connect(processor);
        processor.connect(this._audioCtx.destination);
        this._activeStop = finish;
        const timer = setTimeout(finish, this.config.maxRecordMs);
      });

      this._emitStatus('analyzing', 'جارٍ تحليل الصوت محلياً...');
      const audio16k = SpeechEngineRouter._resampleTo16k(pcm, sampleRate);
      const out = await this.whisperPipe(audio16k);
      this._emitStatus('ready', 'اكتمل التحليل.');
      return (out && out.text ? out.text : '').trim();
    }

    // =========================================================================
    // الطبقة الثالثة: المسار البديل الآمن
    // =========================================================================
    _triggerFallback(reason, messageAr) {
      this.activeEngine = 'fallback';
      this._emitStatus('fallback', messageAr);
      if (typeof this.config.onFallback === 'function') {
        this.config.onFallback({ reason, messageAr });
      }
      return 'fallback';
    }

    _emitStatus(code, messageAr) {
      if (typeof this.config.onStatusChange === 'function') {
        this.config.onStatusChange({ code, messageAr, engine: this.activeEngine });
      }
    }

    // =========================================================================
    // أدوات المطابقة النصية وإعادة التشكيل (16kHz)
    // =========================================================================
    static evaluatePhrase(targetText, spokenText, passThreshold) {
      const threshold = typeof passThreshold === 'number' ? passThreshold : 75;
      const normalize = (t) => (t || '')
        .toLowerCase()
        .replace(/[^a-z0-9'\u0600-\u06FF\s]/g, ' ')
        .trim()
        .split(/\s+/)
        .filter(Boolean);

      const targetWords = normalize(targetText);
      const spokenWords = normalize(spokenText);

      if (!targetWords.length) {
        return { passed: false, score: 0, spokenText: spokenText || '', words: [] };
      }
      if (!spokenWords.length) {
        return {
          passed: false,
          score: 0,
          spokenText: '',
          words: targetWords.map((w) => ({ word: w, status: 'miss', similarity: 0 }))
        };
      }

      const used = new Set();
      let sumSim = 0;
      const words = targetWords.map((tw) => {
        let bestSim = 0;
        let bestIdx = -1;
        for (let j = 0; j < spokenWords.length; j++) {
          if (used.has(j)) continue;
          const sw = spokenWords[j];
          const maxLen = Math.max(tw.length, sw.length);
          const sim = maxLen ? 1 - SpeechEngineRouter._levenshtein(tw, sw) / maxLen : 0;
          if (sim > bestSim) {
            bestSim = sim;
            bestIdx = j;
          }
        }
        if (bestIdx !== -1 && bestSim >= 0.45) used.add(bestIdx);
        sumSim += bestSim >= 0.45 ? bestSim : 0;
        const status = bestSim >= 0.85 ? 'ok' : bestSim >= 0.55 ? 'near' : 'miss';
        return { word: tw, status, similarity: Math.round(bestSim * 100) };
      });

      const extraPenalty = Math.max(0, spokenWords.length - targetWords.length) * 0.15;
      const score = Math.round(Math.max(0, Math.min(100, ((sumSim / targetWords.length) - extraPenalty) * 100)));
      return {
        passed: score >= threshold,
        score,
        spokenText: spokenText || '',
        words
      };
    }

    static _levenshtein(a, b) {
      const m = a.length;
      const n = b.length;
      const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
      for (let i = 0; i <= m; i++) dp[i][0] = i;
      for (let j = 0; j <= n; j++) dp[0][j] = j;
      for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
          const cost = a[i - 1] === b[j - 1] ? 0 : 1;
          dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
        }
      }
      return dp[m][n];
    }

    static _resampleTo16k(pcm, origRate) {
      if (origRate === 16000) return pcm;
      const ratio = origRate / 16000;
      const newLen = Math.round(pcm.length / ratio);
      const out = new Float32Array(newLen);
      for (let i = 0; i < newLen; i++) {
        const pos = i * ratio;
        const idx = Math.floor(pos);
        const frac = pos - idx;
        const a = pcm[idx] || 0;
        const b = pcm[Math.min(pcm.length - 1, idx + 1)] || a;
        out[i] = a + (b - a) * frac;
      }
      return out;
    }
  }

  global.SpeechEngineRouter = SpeechEngineRouter;
})(typeof window !== 'undefined' ? window : globalThis);