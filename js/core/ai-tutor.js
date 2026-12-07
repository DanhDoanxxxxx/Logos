'use strict';

    /* =========================================================================
       4. AI TUTOR — Multi-Turn, Multi-Provider (Gemini / OpenAI-Compat / Ollama)
          Socratic Tutor with SSE Streaming, Timeout, Cancel & Offline Fallback
       ========================================================================= */
    const AI_TUTOR = {
      API_KEY_STORAGE: 'logos_v12_apikey',
      MODEL_STORAGE: 'logos_v12_model',
      PROVIDER_STORAGE: 'logos_v12_provider',
      ENDPOINT_STORAGE: 'logos_v12_endpoint',
      THINKING_LEVEL_STORAGE: 'logos_v12_thinking_level',
      DEFAULT_MODEL: 'gemini-2.5-flash',
      DEFAULT_PROVIDER: 'gemini',
      DEFAULT_OPENAI_ENDPOINT: 'http://localhost:11434/v1/chat/completions',
      DEFAULT_THINKING_LEVEL: 'medium',
      VALID_THINKING_LEVELS: ['low', 'medium', 'high'],
      GEMINI_MODEL_PRESETS: [
        { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen' },
        { id: 'gemini-4-neon', label: 'Gemini 4 Neon' },
        { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
        { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' }
      ],
      REQUEST_TIMEOUT_MS: 20000,
      RETRY_DELAYS_MS: [800, 1600],
      MAX_TURNS_PER_SESSION: 10,
      activeController: null,
      inFlight: false,
      _reqSeq: 0,
      _retryTimer: null,
      _retryResolve: null,
      userAborted: false,

      getProvider() {
        try {
          const p = (localStorage.getItem(this.PROVIDER_STORAGE) || this.DEFAULT_PROVIDER).trim();
          return p === 'openai_compat' ? 'openai_compat' : 'gemini';
        } catch (e) { return this.DEFAULT_PROVIDER; }
      },

      getEndpoint() {
        try {
          return (localStorage.getItem(this.ENDPOINT_STORAGE) || this.DEFAULT_OPENAI_ENDPOINT).trim() || this.DEFAULT_OPENAI_ENDPOINT;
        } catch (e) { return this.DEFAULT_OPENAI_ENDPOINT; }
      },

      isLocalEndpoint(urlStr) {
        const s = String(urlStr || '').trim();
        if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(s)) return true;
        try {
          const u = new URL(s);
          return u.hostname === 'localhost' || u.hostname === '127.0.0.1';
        } catch (e) { return false; }
      },

      isConfigured() {
        if (this.getApiKey()) return true;
        return this.getProvider() === 'openai_compat' && this.isLocalEndpoint(this.getEndpoint());
      },

      isSessionOnly() {
        try {
          const hasSess = !!(typeof sessionStorage !== 'undefined' && (sessionStorage.getItem(this.API_KEY_STORAGE) || '').trim());
          const hasLocal = !!(localStorage.getItem(this.API_KEY_STORAGE) || '').trim();
          if (hasSess && !hasLocal) return true;
          if (hasLocal) return false;
          return true;
        } catch (e) { return true; }
      },

      getApiKey() {
        try {
          const sessKey = typeof sessionStorage !== 'undefined' ? (sessionStorage.getItem(this.API_KEY_STORAGE) || '').trim() : '';
          if (sessKey) return sessKey;
          return (localStorage.getItem(this.API_KEY_STORAGE) || '').trim();
        } catch (e) { return ''; }
      },

      getModel() {
        try { return (localStorage.getItem(this.MODEL_STORAGE) || this.DEFAULT_MODEL).trim() || this.DEFAULT_MODEL; }
        catch (e) { return this.DEFAULT_MODEL; }
      },

      supportsThinkingLevel(model) {
        return /^gemini-4(?:[.-]|$)/i.test(String(model || '').trim());
      },

      normalizeThinkingLevel(level) {
        const s = String(level || '').trim().toLowerCase();
        return this.VALID_THINKING_LEVELS.includes(s) ? s : this.DEFAULT_THINKING_LEVEL;
      },

      getThinkingLevel() {
        try {
          return this.normalizeThinkingLevel(localStorage.getItem(this.THINKING_LEVEL_STORAGE));
        } catch (e) { return this.DEFAULT_THINKING_LEVEL; }
      },

      saveConfig(key, model, sessionOnly = true, provider = 'gemini', endpoint = '', thinkingLevel = '') {
        try {
          const cleanKey = (key || '').trim();
          const cleanProvider = provider === 'openai_compat' ? 'openai_compat' : 'gemini';
          const cleanEndpoint = (endpoint || this.DEFAULT_OPENAI_ENDPOINT).trim() || this.DEFAULT_OPENAI_ENDPOINT;
          const fallbackModel = cleanProvider === 'openai_compat' ? 'llama3.1' : this.DEFAULT_MODEL;
          const cleanModel = (model || fallbackModel).trim() || fallbackModel;

          if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(this.API_KEY_STORAGE);
          localStorage.removeItem(this.API_KEY_STORAGE);
          if (cleanKey) {
            if (sessionOnly && typeof sessionStorage !== 'undefined') {
              sessionStorage.setItem(this.API_KEY_STORAGE, cleanKey);
            } else {
              localStorage.setItem(this.API_KEY_STORAGE, cleanKey);
            }
          }
          localStorage.setItem(this.MODEL_STORAGE, cleanModel);
          localStorage.setItem(this.PROVIDER_STORAGE, cleanProvider);
          localStorage.setItem(this.ENDPOINT_STORAGE, cleanEndpoint);
          if (String(thinkingLevel || '').trim()) {
            localStorage.setItem(this.THINKING_LEVEL_STORAGE, this.normalizeThinkingLevel(thinkingLevel));
          }
          return true;
        } catch (e) {
          return false;
        }
      },

      clearConfig() {
        try {
          if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(this.API_KEY_STORAGE);
          localStorage.removeItem(this.API_KEY_STORAGE);
          localStorage.removeItem(this.MODEL_STORAGE);
          localStorage.removeItem(this.PROVIDER_STORAGE);
          localStorage.removeItem(this.ENDPOINT_STORAGE);
          localStorage.removeItem(this.THINKING_LEVEL_STORAGE);
        } catch (e) {}
      },

      abortableSleep(ms) {
        return new Promise((resolve) => {
          if (this.userAborted) { resolve(); return; }
          this._retryResolve = resolve;
          this._retryTimer = setTimeout(() => {
            this._retryTimer = null;
            this._retryResolve = null;
            resolve();
          }, ms);
        });
      },

      cancelActiveRequest() {
        const hadWork = !!(this.activeController || this.inFlight || this._retryTimer);
        if (!hadWork) return false;
        this.userAborted = true;
        if (this.activeController) {
          try { this.activeController.abort(); } catch (e) {}
          this.activeController = null;
        }
        if (this._retryTimer) {
          clearTimeout(this._retryTimer);
          this._retryTimer = null;
        }
        if (typeof this._retryResolve === 'function') {
          const r = this._retryResolve;
          this._retryResolve = null;
          r();
        }
        return true;
      },

      extractGeminiText(obj) {
        const parts = obj?.candidates?.[0]?.content?.parts;
        if (!Array.isArray(parts)) return '';
        return parts
          .filter(p => p && !p.thought && typeof p.text === 'string')
          .map(p => p.text)
          .join('');
      },

      async readSSEStream(res, extractor, onChunk, onActivity) {
        if (!res.body || typeof res.body.getReader !== 'function') return null;
        const reader = res.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let buffer = '';
        let fullText = '';

        const processLine = (rawLine) => {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) return;
          const payload = line.slice(5).trim();
          if (!payload || payload === '[DONE]') return;
          try {
            const obj = JSON.parse(payload);
            const piece = extractor(obj);
            if (piece) {
              fullText += piece;
              if (typeof onChunk === 'function') onChunk(fullText);
            }
          } catch (e) { /* skip partial JSON */ }
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (typeof onActivity === 'function') onActivity();
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() || '';
          for (const rawLine of lines) processLine(rawLine);
        }
        buffer += decoder.decode();
        if (buffer.trim()) {
          for (const rawLine of buffer.split(/\r?\n/)) processLine(rawLine);
        }
        return fullText;
      },

      async callProvider(systemPrompt, messages, onChunk) {
        const provider = this.getProvider();
        const apiKey = this.getApiKey();
        const model = this.getModel();

        if (provider === 'gemini') {
          if (!apiKey) return { ok: false, reason: 'NO_KEY', text: null };
        } else {
          const ep = this.getEndpoint();
          if (!/^https?:\/\//i.test(ep)) return { ok: false, reason: 'BAD_ENDPOINT', text: null };
          if (!apiKey && !this.isLocalEndpoint(ep)) return { ok: false, reason: 'NO_KEY', text: null };
        }

        if (this.inFlight) this.cancelActiveRequest();
        const mySeq = ++this._reqSeq;
        const wantStream = typeof onChunk === 'function' && typeof TextDecoder !== 'undefined';
        const delays = Array.isArray(this.RETRY_DELAYS_MS) ? this.RETRY_DELAYS_MS : [800, 1600];
        this.userAborted = false;
        this.inFlight = true;
        let lastHttpReason = '';

        try {
        for (let i = 0; i <= delays.length; i++) {
          if (this.userAborted || this._reqSeq !== mySeq) return { ok: false, reason: 'ABORTED', text: null };
          let timerId = null;
          let timedOut = false;
          let streamedSoFar = '';
          const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
          this.activeController = controller;
          try {
            if (controller) {
              timerId = setTimeout(() => {
                timedOut = true;
                try { controller.abort(); } catch (e) {}
              }, this.REQUEST_TIMEOUT_MS);
            }

            let url, headers, body;
            if (provider === 'gemini') {
              const encModel = encodeURIComponent(model);
              url = wantStream
                ? `https://generativelanguage.googleapis.com/v1beta/models/${encModel}:streamGenerateContent?alt=sse`
                : `https://generativelanguage.googleapis.com/v1beta/models/${encModel}:generateContent`;
              headers = { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey };
              const payload = {
                contents: messages.map(m => ({
                  role: m.role === 'model' ? 'model' : 'user',
                  parts: [{ text: String(m.text || '') }]
                })),
                systemInstruction: { parts: [{ text: systemPrompt }] }
              };
              if (this.supportsThinkingLevel(model)) {
                payload.generationConfig = {
                  thinkingConfig: { thinkingLevel: this.getThinkingLevel() }
                };
              }
              body = JSON.stringify(payload);
            } else {
              url = this.getEndpoint();
              headers = { 'Content-Type': 'application/json' };
              if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`;
              body = JSON.stringify({
                model,
                stream: wantStream,
                messages: [
                  { role: 'system', content: systemPrompt },
                  ...messages.map(m => ({
                    role: m.role === 'model' ? 'assistant' : 'user',
                    content: String(m.text || '')
                  }))
                ]
              });
            }

            const fetchOpts = { method: 'POST', headers, body };
            if (controller) fetchOpts.signal = controller.signal;
            const res = await fetch(url, fetchOpts);

            if (!res.ok) {
              if (timerId) clearTimeout(timerId);
              if (this.activeController === controller) this.activeController = null;
              lastHttpReason = 'HTTP_' + res.status;
              if (res.status >= 400 && res.status < 500 && res.status !== 429) {
                return { ok: false, reason: lastHttpReason, text: null };
              }
              throw new Error(lastHttpReason);
            }

            const refreshTimer = () => {
              if (!controller) return;
              if (timerId) clearTimeout(timerId);
              timerId = setTimeout(() => {
                timedOut = true;
                try { controller.abort(); } catch (e) {}
              }, this.REQUEST_TIMEOUT_MS);
            };

            let text = '';
            const ctype = (res.headers && typeof res.headers.get === 'function' ? res.headers.get('content-type') : '') || '';
            if (wantStream && res.body && typeof res.body.getReader === 'function' && ctype.includes('text/event-stream')) {
              const extractor = provider === 'gemini'
                ? obj => this.extractGeminiText(obj)
                : obj => obj?.choices?.[0]?.delta?.content || '';
              refreshTimer();
              const wrappedOnChunk = (acc) => {
                streamedSoFar = acc;
                if (typeof onChunk === 'function') onChunk(acc);
              };
              text = await this.readSSEStream(res, extractor, wrappedOnChunk, refreshTimer) || '';
            } else {
              const data = await res.json();
              text = provider === 'gemini'
                ? this.extractGeminiText(data)
                : (data?.choices?.[0]?.message?.content || '');
              if (text && typeof onChunk === 'function') onChunk(text);
            }

            if (timerId) clearTimeout(timerId);
            if (this.activeController === controller) this.activeController = null;
            if (text) return { ok: true, reason: 'OK', text };
            return { ok: false, reason: 'EMPTY', text: null };
          } catch (e) {
            if (timerId) clearTimeout(timerId);
            if (this.activeController === controller) this.activeController = null;
            if (this.userAborted || this._reqSeq !== mySeq) return { ok: false, reason: 'ABORTED', text: null };
            // Nếu đã stream được nội dung đáng kể rồi mới rớt mạng, giữ lại thay vì xóa trắng và thử lại từ đầu
            if (streamedSoFar && streamedSoFar.trim().length > 0) {
              const partialNote = `${streamedSoFar}\n\n*(Lưu ý: kết nối bị gián đoạn giữa chừng — đây là phần phản hồi đã nhận được.)*`;
              if (typeof onChunk === 'function') onChunk(partialNote);
              return { ok: true, reason: 'PARTIAL', text: partialNote };
            }
            if (timedOut) {
              if (i < delays.length) {
                await this.abortableSleep(delays[i]);
                if (this.userAborted || this._reqSeq !== mySeq) return { ok: false, reason: 'ABORTED', text: null };
              } else return { ok: false, reason: 'TIMEOUT', text: null };
              continue;
            }
            if (i < delays.length) {
              await this.abortableSleep(delays[i]);
              if (this.userAborted || this._reqSeq !== mySeq) return { ok: false, reason: 'ABORTED', text: null };
            } else return { ok: false, reason: lastHttpReason || 'NETWORK', text: null };
          }
        }
        return { ok: false, reason: 'UNKNOWN', text: null };
        } finally {
          if (this._reqSeq === mySeq) {
            this.inFlight = false;
            if (this._retryTimer) { clearTimeout(this._retryTimer); this._retryTimer = null; }
            this._retryResolve = null;
          }
        }
      },

      // Backward-compatible wrapper for single-turn callers & tests
      async callGemini(systemPrompt, userPrompt, onChunk) {
        return this.callProvider(systemPrompt, [{ role: 'user', text: userPrompt }], onChunk);
      },

      providerLabel() {
        const p = this.getProvider();
        const m = this.getModel();
        if (p === 'openai_compat') {
          return this.isLocalEndpoint(this.getEndpoint())
            ? `Gia sư Socratic Cục bộ / Ollama (${m})`
            : `Gia sư AI Socratic (${m})`;
        }
        if (this.supportsThinkingLevel(m)) {
          return `Gia sư AI Socratic (${m} · thinking: ${this.getThinkingLevel()})`;
        }
        return `Gia sư AI Socratic (${m})`;
      },

      formatFallbackReason(reason, isCustom) {
        if (reason === 'NO_KEY') {
          return isCustom
            ? 'Chưa cấu hình khóa API (chuyển thẳng sang bộ câu hỏi Socratic ngoại tuyến).'
            : 'Chưa cấu hình khóa API (chuyển thẳng sang chế độ ngoại tuyến).';
        }
        if (reason === 'BAD_ENDPOINT') {
          return 'Địa chỉ API Endpoint chưa hợp lệ (phải bắt đầu bằng http:// hoặc https://). Đã chuyển sang chế độ ngoại tuyến.';
        }
        if (reason === 'ABORTED') {
          return 'Bạn đã hủy yêu cầu tới API. Dưới đây là bộ câu hỏi Socratic ngoại tuyến để tự phản biện ngay.';
        }
        if (reason === 'TIMEOUT') {
          return `Yêu cầu tới API quá thời gian chờ (${Math.round(this.REQUEST_TIMEOUT_MS / 1000)} giây). Đã chuyển sang chế độ ngoại tuyến.`;
        }
        if (reason === 'HTTP_429') {
          return 'API đang chạm giới hạn tần suất hoặc hạn mức (HTTP_429). Vui lòng thử lại sau ít phút — tạm thời chuyển sang chế độ ngoại tuyến.';
        }
        if (String(reason || '').startsWith('HTTP_5')) {
          return `Máy chủ AI đang tạm bận hoặc gặp sự cố (${reason}). Đã chuyển sang chế độ ngoại tuyến.`;
        }
        if (String(reason || '').startsWith('HTTP_4')) {
          return `Khóa API, Endpoint hoặc tên model không hợp lệ (${reason}). Đã chuyển sang chế độ ngoại tuyến.`;
        }
        return 'Không thể kết nối tới API AI lúc này. Đã chuyển sang chế độ ngoại tuyến.';
      },

      buildLabSystemPrompt() {
        return 'Bạn là Gia sư Socratic của LOGOS (tuân thủ 10 nguyên tắc không giáo điều & II-B). Trả lời tiếng Việt ngắn gọn (150-220 từ), dùng định dạng Markdown rõ ràng (in đậm ý chính, gạch đầu dòng): (1) Ghi nhận công bằng điểm mạnh trong lập luận người học; (2) Chỉ ra 1 giả định ẩn hoặc điểm cần phân biệt giữa dữ kiện và suy luận; (3) Nêu ngắn gọn lập luận Steelman của góc nhìn khác; (4) Đặt 2 câu hỏi gợi mở. Khi người học phản hồi ở các lượt tiếp theo, hãy đào sâu trực tiếp vào lý lẽ họ vừa nêu thay vì lặp lại khung cũ. Không áp đặt đáp án, không tự ý dán nhãn thiên kiến, và nói rõ phản hồi AI chỉ là gợi ý tham khảo.';
      },

      buildCustomSystemPrompt() {
        return 'Bạn là Gia sư Socratic của LOGOS (tuân thủ nguyên tắc không giáo điều & II-B). Trả lời tiếng Việt ngắn gọn (150-220 từ), dùng Markdown rõ ràng: (1) Ghi nhận điểm rõ ràng trong cấu trúc Toulmin/SIFT người học vừa phân tích; (2) Chỉ ra 1 giả định ẩn (Warrant) hoặc biến gây nhiễu cần kiểm tra thêm; (3) Gợi ý cách làm sắc bén hơn lập trường đối lập (Steelman); (4) Đặt 2 câu hỏi gợi mở. Ở các lượt đối thoại tiếp theo, đào sâu trực tiếp vào câu trả lời của người học. Không áp đặt đáp án.';
      },

      offlineFollowupProbe(turnIndex, followupText) {
        const probes = [
          'Bạn vừa nêu thêm một luận điểm quan trọng. Hãy kiểm tra: **có dữ kiện độc lập nào (từ nguồn không cùng phe)** củng cố điều bạn vừa viết không, hay nó vẫn dựa vào cùng một giả định ban đầu?',
          'Nếu đặt giả thuyết rằng **người phản đối bạn là người thông minh và thiện chí**, họ sẽ chỉ vào điểm nào trong lập luận bạn vừa nêu để nói rằng bạn đang đánh giá thấp một rủi ro?',
          'Hãy thử lượng hóa nhẹ: sau câu trả lời vừa rồi, **mức độ chắc chắn (%)** của bạn nên tăng, giảm hay giữ nguyên — và **ngưỡng bằng chứng cụ thể nào** sẽ khiến bạn thay đổi kết luận?',
          'Xét về **rủi ro bất đối xứng**: nếu nhận định bạn vừa bảo vệ hóa ra sai sau 1 năm nữa, cái giá phải trả là gì và bạn có biện pháp thử nghiệm nhỏ nào để kiểm chứng sớm không?'
        ];
        const pick = probes[Math.max(0, turnIndex) % probes.length];
        return `**Phản biện Socratic ngoại tuyến (Lượt ${turnIndex + 1}):**\n\n- Đã ghi nhận phản hồi của bạn (*“${String(followupText || '').slice(0, 110)}${String(followupText || '').length > 110 ? '…' : ''}”*).\n- ${pick}`;
      },

      async reviewLab(scenario, stance, premises, conf, onChunk) {
        const sys = this.buildLabSystemPrompt();
        const prompt = `Tình huống: ${scenario.title}\nBối cảnh: ${scenario.context}\nLập trường người học (${conf}% chắc chắn): ${stance}\nLý lẽ: ${premises}`;
        const res = await this.callProvider(sys, [{ role: 'user', text: prompt }], onChunk);
        if (res.ok) return { mode: this.providerLabel(), text: res.text, reason: res.reason || 'OK' };

        const reasonNote = this.formatFallbackReason(res.reason, false);
        return {
          mode: 'Gợi ý Socratic Ngoại tuyến (Tự phản biện)',
          reason: res.reason,
          text: `${reasonNote}\n\nĐã ghi nhận lập trường của bạn (**${conf}%** chắc chắn). Hãy rà soát lập luận qua 3 câu hỏi Socratic chuyên biệt:\n\n1. ${scenario.offlineQuestions[0]}\n2. ${scenario.offlineQuestions[1]}\n3. ${scenario.offlineQuestions[2]}\n\n*Ghi chú: Bạn có thể viết câu trả lời ở ô đối thoại bên dưới để tiếp tục tự phản biện nhiều lượt.*`
        };
      },

      async reviewCustomCase(draft, onChunk) {
        const sys = this.buildCustomSystemPrompt();
        const prompt = `Vấn đề cá nhân: ${draft.title}\nLuận điểm (Claim): ${draft.claim}\nDữ kiện (Grounds): ${draft.grounds}\nCầu nối ngầm (Warrant): ${draft.warrant}\nNguồn độc lập (SIFT): ${draft.sources}\nSteelman đối lập: ${draft.steelman}\nĐiều kiện đổi ý: ${draft.falsifier}\nMức chắc chắn: ${draft.conf}%`;
        const res = await this.callProvider(sys, [{ role: 'user', text: prompt }], onChunk);
        if (res.ok) return { mode: this.providerLabel(), text: res.text, reason: res.reason || 'OK' };

        const reasonNote = this.formatFallbackReason(res.reason, true);
        return {
          mode: 'Gợi ý Socratic Ngoại tuyến (Tự soi Toulmin & SIFT)',
          reason: res.reason,
          text: `${reasonNote}\n\nHãy tự rà soát phân tích “**${draft.title || 'Vấn đề của bạn'}**” (**${draft.conf}%** chắc chắn) qua 4 câu hỏi Socratic:\n\n1. Cầu nối (Warrant) nối từ Dữ kiện sang Luận điểm của bạn có đòi hỏi thêm một giả định ngầm nào chưa kiểm chứng không?\n2. Bạn đã thực hiện Đọc ngang (SIFT) tìm ít nhất 2 nguồn độc lập khác góc nhìn, hay đang đọc quanh nguồn hợp ý?\n3. Người bảo vệ lập trường ngược lại có đồng ý rằng bản Steelman bạn viết đã thể hiện đúng phiên bản mạnh nhất của họ không?\n4. Mức chắc chắn ${draft.conf}% đã tính tới Tỷ lệ Nền (Base Rate) và rủi ro nếu bạn sai chưa?`
        };
      },

      async continueDialogue(isCustom, historyMessages, userFollowup, onChunk) {
        const sys = isCustom ? this.buildCustomSystemPrompt() : this.buildLabSystemPrompt();
        const fullMsgs = (historyMessages || []).concat([{ role: 'user', text: userFollowup }]);
        const res = await this.callProvider(sys, fullMsgs, onChunk);
        if (res.ok) return { mode: this.providerLabel(), text: res.text, reason: res.reason || 'OK' };

        const turnIdx = Math.floor((historyMessages || []).length / 2);
        const reasonNote = res.reason === 'NO_KEY' ? '' : `${this.formatFallbackReason(res.reason, isCustom)}\n\n`;
        return {
          mode: 'Gợi ý Socratic Ngoại tuyến (Đa lượt)',
          reason: res.reason,
          text: `${reasonNote}${this.offlineFollowupProbe(turnIdx, userFollowup)}`
        };
      }
    };
