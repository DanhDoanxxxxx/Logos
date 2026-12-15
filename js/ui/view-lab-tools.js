'use strict';

/* =========================================================================
   UI LAB (2/3): Mô phỏng Bayes, Hiệu chỉnh Định lượng (Brier) & Tiền tử thi
   ========================================================================= */
Object.assign(UI, {
      calcBayes(st) {
        const N = Number(st.N) || 1000;
        const p = Math.max(0.1, Math.min(99, Number(st.prior) || 1)) / 100;
        const se = Math.max(1, Math.min(99.9, Number(st.sens) || 90)) / 100;
        const sp = Math.max(1, Math.min(99.9, Number(st.spec) || 90)) / 100;
        const hasH = N * p;
        const noH = N * (1 - p);
        const tp = hasH * se;
        const fn = hasH * (1 - se);
        const fp = noH * (1 - sp);
        const tn = noH * sp;
        const totalPos = tp + fp;
        const totalNeg = fn + tn;
        const ppv = totalPos > 0 ? (tp / totalPos) * 100 : 0;
        const falseAlarmShare = totalPos > 0 ? (fp / totalPos) * 100 : 0;
        const npv = totalNeg > 0 ? (tn / totalNeg) * 100 : 0;
        // Second independent positive test starting from posterior = ppv/100
        const p1 = ppv / 100;
        const tp2 = p1 * se;
        const fp2 = (1 - p1) * (1 - sp);
        const ppv2 = (tp2 + fp2) > 0 ? (tp2 / (tp2 + fp2)) * 100 : 0;
        return { N, hasH, noH, tp, fn, fp, tn, totalPos, totalNeg, ppv, falseAlarmShare, npv, ppv2, fpr: (1 - sp) * 100 };
      },

      fmtNum(x) {
        if (Math.abs(x - Math.round(x)) < 0.05) return String(Math.round(x));
        return x.toFixed(1);
      },

      renderBayesOutput() {
        const st = this.bayesState;
        const b = this.calcBayes(st);
        const hLbl = (st.hLabel || 'có hiện tượng H').trim() || 'có hiện tượng H';
        const eLbl = (st.eLabel || 'có tín hiệu dương tính').trim() || 'có tín hiệu dương tính';
        const tpPct = Math.max(0, Math.min(100, b.ppv));
        const fpPct = Math.max(0, Math.min(100, 100 - tpPct));
        const tpDots = Math.max(0, Math.min(100, Math.round(b.ppv)));
        const fpDots = 100 - tpDots;
        const waffleDots = [];
        for (let idx = 0; idx < 100; idx++) {
          const col = idx % 20;
          const row = Math.floor(idx / 20);
          const wx = (12 + col * 15.5).toFixed(1);
          const wy = (11 + row * 15.5).toFixed(1);
          waffleDots.push(`<circle cx="${wx}" cy="${wy}" r="4.8" class="${idx < tpDots ? 'bw-tp' : 'bw-fp'}" />`);
        }

        return `
          <div class="vbar-primary stack-md">
            <div class="between">
              <div>
                <div class="kicker">Xác suất hậu nghiệm sau 1 lần “${this.esc(eLbl)}”</div>
                <div class="bayes-hero">
                  ${b.ppv.toFixed(1)}% <span class="muted t-14 font-sans fw-400">(${this.fmtNum(b.tp)} thật / ${this.fmtNum(b.totalPos)} tổng báo dương tính)</span>
                </div>
              </div>
              <span class="badge ${b.ppv >= 70 ? 'b-verified' : b.ppv >= 30 ? 'b-theory' : 'b-debated'}">
                ${b.ppv < 25 ? 'Báo nhầm áp đảo!' : b.ppv < 65 ? 'Cần kiểm tra bước 2' : 'Độ tin cậy khá cao'}
              </span>
            </div>

            <div class="stack-sm gap-5">
              <div class="between t-125">
                <span class="c-ok fw-600">Dương tính thật: ${b.ppv.toFixed(1)}% (${this.fmtNum(b.tp)})</span>
                <span class="c-err fw-600">Dương tính giả (báo nhầm): ${b.falseAlarmShare.toFixed(1)}% (${this.fmtNum(b.fp)})</span>
              </div>
              <svg class="split-bar" viewBox="0 0 100 14" preserveAspectRatio="none" role="img" aria-label="Tỷ lệ dương tính thật ${b.ppv.toFixed(1)}% và dương tính giả ${b.falseAlarmShare.toFixed(1)}%">
                <rect x="0" y="0" width="${tpPct.toFixed(2)}" height="14" class="split-tp" />
                <rect x="${tpPct.toFixed(2)}" y="0" width="${fpPct.toFixed(2)}" height="14" class="split-fp" />
              </svg>
            </div>

            <div class="bayes-waffle-wrap">
              <div class="between t-12 muted">
                <span>Trực quan trên <strong>100 ca bị báo dương tính</strong> (mỗi chấm = 1%):</span>
                <span><span class="bw-swatch bw-swatch-tp"></span><strong>${tpDots}</strong> thật · <span class="bw-swatch bw-swatch-fp"></span><strong>${fpDots}</strong> báo nhầm</span>
              </div>
              <svg class="bayes-waffle" viewBox="0 0 320 84" role="img" aria-label="Lưới 100 chấm tần suất tự nhiên: ${tpDots} dương tính thật và ${fpDots} báo nhầm">
                ${waffleDots.join('')}
              </svg>
            </div>

            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Tần suất tự nhiên (N = ${b.N.toLocaleString('vi-VN')})</th>
                    <th>Thực sự ${this.esc(hLbl)} (${this.fmtNum(b.hasH)})</th>
                    <th>Không ${this.esc(hLbl)} (${this.fmtNum(b.noH)})</th>
                    <th>Tổng cộng</th>
                  </tr>
                </thead>
                <tbody>
                  <tr class="${b.fp > b.tp ? 'row-counter' : 'row-valid'}">
                    <td><strong>Báo: ${this.esc(eLbl)}</strong></td>
                    <td class="t-true">${this.fmtNum(b.tp)} (Đúng)</td>
                    <td class="t-err">${this.fmtNum(b.fp)} (Báo nhầm)</td>
                    <td class="mono"><strong>${this.fmtNum(b.totalPos)}</strong></td>
                  </tr>
                  <tr>
                    <td><strong>Báo: Âm tính / Không gắn cờ</strong></td>
                    <td class="t-false">${this.fmtNum(b.fn)} (Bỏ sót)</td>
                    <td class="t-true">${this.fmtNum(b.tn)} (Đúng)</td>
                    <td class="mono">${this.fmtNum(b.totalNeg)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="grid-2 t-135">
              <div class="panel">
                <strong>Nếu kiểm tra ĐỘC LẬP lần 2 vẫn dương tính:</strong>
                <div class="t-20 fw-700 c-accent mt-4 mono">${b.ppv2.toFixed(1)}%</div>
                <p class="muted mt-3">Xác suất hậu nghiệm lần 1 (${b.ppv.toFixed(1)}%) trở thành xác suất nền (Prior) mới cho lần kiểm tra thứ 2.</p>
              </div>
              <div class="panel">
                <strong>Nếu kết quả ÂM TÍNH:</strong>
                <div class="t-20 fw-700 c-ok mt-4 mono">${b.npv.toFixed(1)}%</div>
                <p class="muted mt-3">Xác suất thực sự KHÔNG ${this.esc(hLbl)} (với ${this.fmtNum(b.fn)} trường hợp bị bỏ sót trên ${b.N.toLocaleString('vi-VN')}).</p>
              </div>
            </div>

            <div class="vbar-accent t-135">
              <strong>Lưu ý quyết định:</strong> Khi tỷ lệ nền chỉ là <strong>${st.prior}%</strong> và tỷ lệ báo nhầm là <strong>${b.fpr.toFixed(1)}%</strong>, ngay cả công cụ có độ chính xác cao vẫn có thể tạo ra rất nhiều báo động giả. Hãy luôn cân thêm <em>Rủi ro bất đối xứng</em> trước khi hành động tự động!
            </div>
            ${this.methodFootnote('bayes_premortem', 'Vì sao mô phỏng dùng số người cụ thể thay vì chỉ phần trăm?')}
          </div>
        `;
      },

      updateBayesLive() {
        const readNum = (id, fallback) => {
          const el = document.getElementById(id);
          if (!el) return fallback;
          const n = Number(el.value);
          return Number.isFinite(n) ? n : fallback;
        };
        this.bayesState.N = readNum('by-n', this.bayesState.N);
        this.bayesState.prior = readNum('by-prior', this.bayesState.prior);
        this.bayesState.sens = readNum('by-sens', this.bayesState.sens);
        this.bayesState.spec = readNum('by-spec', this.bayesState.spec);
        const hEl = document.getElementById('by-h-lbl');
        const eEl = document.getElementById('by-e-lbl');
        if (hEl) this.bayesState.hLabel = hEl.value;
        if (eEl) this.bayesState.eLabel = eEl.value;

        const pv = document.getElementById('by-prior-v'); if (pv) pv.textContent = this.bayesState.prior + '%';
        const sv = document.getElementById('by-sens-v'); if (sv) sv.textContent = this.bayesState.sens + '%';
        const spv = document.getElementById('by-spec-v'); if (spv) spv.textContent = `${this.bayesState.spec}% (báo nhầm ${(100 - this.bayesState.spec).toFixed(1)}%)`;

        const out = document.getElementById('by-output');
        if (out) out.innerHTML = this.renderBayesOutput();
      },

      applyBayesPreset(pid) {
        const pr = DATA.BAYES_PRESETS.find(x => x.id === pid);
        if (!pr) return;
        this.bayesState = { N: pr.N, prior: pr.prior, sens: pr.sens, spec: pr.spec, hLabel: pr.hLabel, eLabel: pr.eLabel };
        this.render();
      },

      renderLabBayesTab() {
        let sub = '';
          const st = this.bayesState;
          sub = `
            <div class="stack-md">
              <div class="between">
                <p class="muted t-135 mw-560">Kéo các thanh trượt để thấy Tỷ lệ nền (Base Rate) chi phối xác suất thật của xét nghiệm, bộ lọc AI hay cảnh báo rủi ro.</p>
                <button type="button" class="btn btn-sm" data-act="openCritiqueByKey" data-a="lab_bayes">Phản biện</button>
              </div>

              <div class="row">
                <span class="muted t-12">Mẫu thực tế:</span>
                ${DATA.BAYES_PRESETS.map(pr => `<button type="button" class="chip" data-act="applyBayesPreset" data-a="${UI.esc(pr.id)}" title="${this.esc(pr.note)}">${this.esc(pr.name)}</button>`).join('')}
              </div>

              <div class="box stack-sm">
                <div class="grid-2">
                  <div>
                    <label class="flabel" for="by-h-lbl">Nhãn hiện tượng H</label>
                    <input id="by-h-lbl" class="input" value="${this.esc(st.hLabel)}" data-in="updateBayesLive" />
                  </div>
                  <div>
                    <label class="flabel" for="by-e-lbl">Nhãn dấu hiệu / kiểm tra E</label>
                    <input id="by-e-lbl" class="input" value="${this.esc(st.eLabel)}" data-in="updateBayesLive" />
                  </div>
                </div>
                <div class="grid-2">
                  <div>
                    <label class="flabel" for="by-n">Quy mô quần thể (N)</label>
                    <select id="by-n" class="select" data-chg="updateBayesLive">
                      <option value="100" ${st.N === 100 ? 'selected' : ''}>100 trường hợp</option>
                      <option value="1000" ${st.N === 1000 ? 'selected' : ''}>1.000 trường hợp</option>
                      <option value="10000" ${st.N === 10000 ? 'selected' : ''}>10.000 trường hợp</option>
                      <option value="100000" ${st.N === 100000 ? 'selected' : ''}>100.000 trường hợp</option>
                    </select>
                  </div>
                  <div>
                    <div class="between"><label class="flabel m-0" for="by-prior">Tỷ lệ nền (Base Rate / Prior)</label><strong id="by-prior-v" class="mono">${st.prior}%</strong></div>
                    <input id="by-prior" type="range" min="0.1" max="80" step="0.1" value="${st.prior}" data-in="updateBayesLive" />
                  </div>
                  <div>
                    <div class="between"><label class="flabel m-0" for="by-sens">Độ nhạy (Phát hiện đúng khi có H)</label><strong id="by-sens-v" class="mono">${st.sens}%</strong></div>
                    <input id="by-sens" type="range" min="50" max="99.9" step="0.1" value="${st.sens}" data-in="updateBayesLive" />
                  </div>
                  <div>
                    <div class="between"><label class="flabel m-0" for="by-spec">Độ đặc hiệu (Đúng khi không có H)</label><strong id="by-spec-v" class="mono">${st.spec}% (báo nhầm ${(100 - st.spec).toFixed(1)}%)</strong></div>
                    <input id="by-spec" type="range" min="50" max="99.9" step="0.1" value="${st.spec}" data-in="updateBayesLive" />
                  </div>
                </div>
              </div>

              <div id="by-output">
                ${this.renderBayesOutput()}
              </div>
            </div>
          `;
        return sub;
      },

      renderCalibrationCurveSVG(stats) {
        const W = 360, H = 220;
        const padL = 42, padR = 16, padT = 16, padB = 34;
        const plotW = W - padL - padR;
        const plotH = H - padT - padB;
        const xOf = (conf) => padL + ((conf - 50) / 50) * plotW;
        const yOf = (pct) => padT + (1 - pct / 100) * plotH;

        const gridLines = [0, 25, 50, 75, 100].map(p => {
          const y = yOf(p).toFixed(1);
          return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" class="cal-grid" /><text x="${padL - 6}" y="${(Number(y) + 3).toFixed(1)}" text-anchor="end" class="cal-lbl">${p}%</text>`;
        }).join('');
        const xTicks = [50, 60, 70, 80, 90, 99].map(c => {
          const x = xOf(c).toFixed(1);
          return `<text x="${x}" y="${H - 14}" text-anchor="middle" class="cal-lbl">${c}%</text>`;
        }).join('');

        const activeBins = stats.bins.filter(b => b.count > 0 && b.actualPct !== null);
        const pts = activeBins.map(b => `${xOf(b.conf).toFixed(1)},${yOf(b.actualPct).toFixed(1)}`);
        const dots = activeBins.map(b => {
          const cx = xOf(b.conf).toFixed(1);
          const cy = yOf(b.actualPct).toFixed(1);
          return `<circle cx="${cx}" cy="${cy}" r="4.8" class="cal-dot"><title>Mức tự tin ${b.conf}%: đúng ${b.correct}/${b.count} (${b.actualPct}%)</title></circle>`;
        }).join('');

        return `
          <div class="cal-svg-wrap">
            <div class="between t-12">
              <strong>Đường cong Hiệu chỉnh (Calibration Curve)</strong>
              <span class="muted">Đường nét đứt = hiệu chỉnh lý tưởng</span>
            </div>
            <svg class="cal-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Biểu đồ đường cong hiệu chỉnh giữa mức độ tự tin dự đoán và tỷ lệ trả lời đúng thực tế">
              ${gridLines}
              <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" class="cal-axis" />
              <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" class="cal-axis" />
              <line x1="${xOf(50).toFixed(1)}" y1="${yOf(50).toFixed(1)}" x2="${xOf(100).toFixed(1)}" y2="${yOf(100).toFixed(1)}" class="cal-ideal" />
              ${pts.length >= 2 ? `<polyline points="${pts.join(' ')}" class="cal-line" />` : ''}
              ${dots}
              ${xTicks}
              <text x="${(padL + plotW / 2).toFixed(1)}" y="${H - 2}" text-anchor="middle" class="cal-lbl">Mức tự tin bạn chọn (50%–99%)</text>
            </svg>
            <div class="muted t-115">Điểm nằm <strong>dưới</strong> đường nét đứt = Quá tự tin (Overconfident) · Nằm <strong>trên</strong> = Quá thận trọng (Underconfident).</div>
          </div>
        `;
      },

      _isStrictlyAlternating(deck) {
        if (!Array.isArray(deck) || deck.length < 4) return false;
        for (let i = 1; i < deck.length; i++) {
          if (!!deck[i].answer === !!deck[i - 1].answer) return false;
        }
        return true;
      },

      getCalibrationDeck(forceReshuffle) {
        const qs = Array.isArray(DATA.CALIBRATION_QUESTIONS) ? DATA.CALIBRATION_QUESTIONS : [];
        if (!qs.length) return [];
        const byId = new Map(qs.map(q => [q.id, q]));
        if (!forceReshuffle && Array.isArray(this.calOrder) && this.calOrder.length === qs.length && this.calOrder.every(id => byId.has(id))) {
          return this.calOrder.map(id => byId.get(id));
        }
        let ids = qs.map(q => q.id);
        for (let attempt = 0; attempt < 5; attempt++) {
          for (let i = ids.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = ids[i];
            ids[i] = ids[j];
            ids[j] = tmp;
          }
          const candidate = ids.map(id => byId.get(id));
          if (!this._isStrictlyAlternating(candidate)) break;
        }
        this.calOrder = ids;
        return ids.map(id => byId.get(id));
      },

      renderCalibrationLab() {
        const qs = this.getCalibrationDeck(false);
        if (!qs.length) return '<p class="muted">Chưa có bộ câu hỏi hiệu chỉnh.</p>';
        if (this.calIdx < 0 || this.calIdx >= qs.length) this.calIdx = 0;
        const q = qs[this.calIdx];
        const savedMap = (STORE.state && STORE.state.calibrationAnswers) || {};
        const rawRec = savedMap[q.id] || null;
        const rec = rawRec ? STORE.evaluateCalibrationAnswer(q.id, rawRec) : null;
        const stats = STORE.calcCalibrationStats(STORE.state);
        const confSteps = [50, 60, 70, 80, 90, 99];
        const brierLabel = stats.brierScore === null
          ? 'Chưa có dữ liệu'
          : stats.brierScore <= 0.16
            ? 'Hiệu chỉnh tốt (chỉ số luyện tập · NL6 khóa trần Mức 2)'
            : stats.brierScore <= 0.23
              ? 'Hiệu chỉnh khá (chỉ số luyện tập · NL6 tối đa Mức 2)'
              : 'Cần hạ quá tự tin (≥ 0,25 ngang tung xu)';

        return `
          <div class="stack-md">
            <p class="muted t-135">Luyện đoán xác suất định lượng: chọn <strong>Đúng/Sai</strong> kèm <strong>mức tự tin (50%–99%)</strong>. Hệ thống tính <strong>Brier Score</strong> và ghi nhận lượt <strong>Luyện tập do máy chấm</strong> (<em>machine_checked_practice</em>) cho <strong>NL6</strong> sau mỗi 5 câu (chỉ số phụ luyện hiệu chỉnh xác suất; NL6 khóa trần Mức 2).</p>

            <div class="cal-kpi-grid">
              <div class="tier-cell">
                <span class="kicker">Brier Score (càng thấp càng tốt)</span>
                <div class="t-18 fw-700 mono c-ink">${stats.brierScore === null ? '—' : stats.brierScore.toFixed(3)}</div>
                <div class="muted t-115">${brierLabel}</div>
              </div>
              <div class="tier-cell">
                <span class="kicker">Chênh lệch Quá tự tin</span>
                <div class="t-18 fw-700 mono c-ink">${stats.answeredCount ? `${stats.overconfGap >= 0 ? '+' : ''}${stats.overconfGap}%` : '—'}</div>
                <div class="muted t-115">${stats.answeredCount ? `Tự tin TB ${stats.meanConfPct}% vs Đúng ${stats.accuracyPct}%` : 'Trả lời để đo khoảng cách tự tin'}</div>
              </div>
              <div class="tier-cell">
                <span class="kicker">Tiến độ Hiệu chỉnh</span>
                <div class="t-18 fw-700 mono c-ink">${stats.answeredCount}/${qs.length} câu</div>
                <div class="muted t-115">${stats.answeredCount >= 5 ? `Đã ghi nhận ${Math.floor(stats.answeredCount / 5)} đợt luyện tập do máy chấm cho NL6.` : `Cần thêm ${5 - stats.answeredCount} câu cho đợt 1.`}</div>
              </div>
            </div>

            <div class="vbar-primary stack-md">
              <div class="between">
                <span class="kicker">Câu ${this.calIdx + 1} / ${qs.length} · ${this.esc(q.topic)}</span>
                <span class="badge ${rec ? (rec.correct ? 'b-verified' : 'b-debated') : 'b-example'}">${rec ? (rec.correct ? 'Trả lời đúng ✓' : 'Chưa đúng ✕') : 'Chưa trả lời'}</span>
              </div>
              <p class="t-165 fw-600 c-ink lh-145">${this.esc(q.statement)}</p>

              ${!rec ? `
                <div class="stack-sm">
                  <div class="flabel">1. Bạn chắc chắn bao nhiêu % về lựa chọn của mình?</div>
                  <div class="row gap-6">
                    ${confSteps.map(c => `<button type="button" id="cal-conf-${c}" class="btn btn-sm ${this.calConf === c ? 'btn-primary' : ''}" data-act="setCalConf" data-a="${this.esc(c)}">${c}%</button>`).join('')}
                  </div>
                  <div class="flabel mt-4">2. Chọn nhận định của bạn:</div>
                  <div class="row gap-8">
                    <button type="button" class="btn btn-primary btn-sm" data-act="submitCalAnswer" data-a="${UI.esc(q.id)}" data-b="true">Nhận định này ĐÚNG (${this.calConf}%)</button>
                    <button type="button" class="btn btn-sm" data-act="submitCalAnswer" data-a="${UI.esc(q.id)}" data-b="false">Nhận định này SAI (${this.calConf}%)</button>
                  </div>
                </div>
              ` : `
                <div class="panel stack-sm">
                  <div class="between">
                    <strong>Bạn chọn: ${rec.answer ? 'ĐÚNG' : 'SAI'} (${rec.conf}%) · Đáp án: ${q.answer ? 'ĐÚNG' : 'SAI'}</strong>
                    <span class="mono t-12">Brier câu này: <strong>${rec.brier.toFixed(3)}</strong></span>
                  </div>
                  <p class="prose t-14">${this.esc(q.explain)}</p>
                  <div class="muted t-12"><strong>Nguồn:</strong> ${this.esc(q.source)}</div>
                </div>
              `}

              <div class="between rule-top">
                <button type="button" class="btn btn-sm" data-act="stepCalQuestion" data-a="-1">← Câu trước</button>
                <div class="row gap-6">
                  ${stats.answeredCount > 0 ? '<button type="button" class="btn btn-sm" data-act="resetCalibration">Làm lại từ đầu</button>' : ''}
                  <button type="button" class="btn btn-primary btn-sm" data-act="stepCalQuestion" data-a="1">Câu tiếp →</button>
                </div>
              </div>
            </div>

            ${this.renderCalibrationCurveSVG(stats)}
            ${this.methodFootnote('calibration', 'Hiệu chỉnh xác suất & Brier Score:')}
          </div>
        `;
      },

      setCalConf(c) {
        this.calConf = [50, 60, 70, 80, 90, 99].includes(c) ? c : 70;
        this.render({ preserveFocus: true });
      },

      submitCalAnswer(qId, ansBool) {
        const q = (DATA.CALIBRATION_QUESTIONS || []).find(x => x.id === qId);
        if (!q) return;
        if (!STORE.state.calibrationAnswers) STORE.state.calibrationAnswers = {};
        if (STORE.state.calibrationAnswers[qId]) return;
        const conf = [50, 60, 70, 80, 90, 99].includes(this.calConf) ? this.calConf : 70;
        const scored = STORE.evaluateCalibrationAnswer(qId, { answer: !!ansBool, conf, ts: Date.now() });
        if (!scored) return;
        STORE.state.calibrationAnswers[qId] = {
          answer: scored.answer,
          conf: scored.conf,
          correct: scored.correct,
          brier: scored.brier,
          ts: scored.ts
        };
        STORE.save();
        this.toast(scored.correct ? `Chính xác! Brier câu này: ${scored.brier.toFixed(3)}` : `Chưa đúng (tự tin ${scored.conf}% → phạt Brier ${scored.brier.toFixed(3)}).`);
        this.render();
      },

      stepCalQuestion(delta) {
        const qs = this.getCalibrationDeck(false);
        if (!qs.length) return;
        this.calIdx = (this.calIdx + delta + qs.length) % qs.length;
        this.render();
      },

      resetCalibration() {
        const prevAnswers = JSON.parse(JSON.stringify(STORE.state.calibrationAnswers || {}));
        const prevIdx = this.calIdx;
        const prevOrder = Array.isArray(this.calOrder) ? this.calOrder.slice() : null;
        STORE.state.calibrationAnswers = {};
        this.calIdx = 0;
        this.getCalibrationDeck(true);
        STORE.save();
        this.render();
        this.toast('Đã làm mới lượt luyện Hiệu chỉnh Định lượng và xáo trộn lại thứ tự câu hỏi.', {
          actionLabel: 'Hoàn tác',
          onAction: () => {
            STORE.state.calibrationAnswers = prevAnswers;
            this.calIdx = prevIdx;
            this.calOrder = prevOrder;
            STORE.save();
            this.render();
            this.toast('Đã khôi phục kết quả Hiệu chỉnh Định lượng.');
          }
        });
      },

      renderLabPremortemTab() {
        let sub = '';
          const d = this.premortemDraft;
          const sevOpts = [
            { v: 'high', l: 'Nghiêm trọng' },
            { v: 'med', l: 'Trung bình' },
            { v: 'low', l: 'Thấp' }
          ];
          const sevLabel = s => s === 'high' ? 'Nghiêm trọng' : s === 'med' ? 'Trung bình' : 'Thấp';
          const sevCls = s => s === 'high' ? 'b-debated' : s === 'med' ? 'b-theory' : 'b-example';

          sub = `
            <div class="stack-md">
              <div class="between">
                <p class="muted t-135 mw-560">Giả định kế hoạch đã thất bại sau 6–12 tháng để truy ngược 3 nguyên nhân hàng đầu, thiết kế phòng ngừa và chốt ngưỡng cắt lỗ (Gary Klein).</p>
                <button type="button" class="btn btn-sm" data-act="openCritiqueByKey" data-a="lab_premortem">Phản biện</button>
              </div>

              <div class="box stack-sm">
                <div class="grid-2">
                  <div>
                    <label class="flabel" for="pm-title">Kế hoạch / Quyết định lớn sắp triển khai</label>
                    <input id="pm-title" class="input" value="${this.esc(d.title)}" placeholder="Ví dụ: Mở cửa hàng, chuyển ngành, khởi chạy dự án..." />
                  </div>
                  <div>
                    <label class="flabel" for="pm-br">Tỷ lệ nền tham chiếu (Góc nhìn Bên ngoài)</label>
                    <input id="pm-br" class="input" value="${this.esc(d.baseRate)}" placeholder="Các trường hợp tương tự thường thành công khoảng bao nhiêu %?" />
                  </div>
                </div>
                <div class="between"><label class="t-13" for="pm-conf">Độ tự tin hiện tại trước khi làm Tiền tử thi:</label><strong id="pm-conf-v" class="mono">${d.conf}%</strong></div>
                <input id="pm-conf" type="range" min="0" max="100" step="5" value="${d.conf}" data-in="syncSliderLabel" data-a="pm-conf-v" />

                <hr class="hairline" />
                <strong class="t-14">Giả sử 1 năm nữa kế hoạch ĐÃ THẤT BẠI — 3 nguyên nhân hàng đầu là gì?</strong>

                ${[1, 2, 3].map(n => `
                  <div class="panel stack-sm gap-8">
                    <div class="between">
                      <label class="flabel m-0" for="pm-f${n}">Nguyên nhân thất bại #${n}</label>
                      <select id="pm-s${n}" class="select select-xs" aria-label="Mức độ nghiêm trọng nguyên nhân ${n}">
                        ${sevOpts.map(o => `<option value="${o.v}" ${d['s' + n] === o.v ? 'selected' : ''}>Mức độ: ${o.l}</option>`).join('')}
                      </select>
                    </div>
                    <input id="pm-f${n}" class="input" value="${this.esc(d['f' + n])}" placeholder="Vì sao kế hoạch sụp đổ ở điểm này?" />
                    <input id="pm-m${n}" class="input" aria-label="Biện pháp phòng ngừa nguyên nhân ${n}" value="${this.esc(d['m' + n])}" placeholder="Cách phòng ngừa hoặc thử nghiệm nhỏ ngay từ bây giờ..." />
                  </div>
                `).join('')}

                <div class="grid-2">
                  <div>
                    <label class="flabel" for="pm-up">Nếu ĐÚNG: Lợi ích chính đạt được là gì?</label>
                    <textarea id="pm-up" class="textarea" placeholder="Kết quả tích cực có thực sự tương xứng với công sức?">${this.esc(d.upside)}</textarea>
                  </div>
                  <div>
                    <label class="flabel" for="pm-loss">Nếu SAI (Rủi ro bất đối xứng): Mất tối đa bao nhiêu?</label>
                    <textarea id="pm-loss" class="textarea" placeholder="Thiệt hại tài chính, thời gian, sức khỏe — có vượt ngưỡng chịu đựng không?">${this.esc(d.maxLoss)}</textarea>
                  </div>
                </div>

                <div>
                  <label class="flabel" for="pm-kill">Ngưỡng cắt lỗ / Dấu hiệu dừng (Kill Criteria)</label>
                  <input id="pm-kill" class="input" value="${this.esc(d.killRule)}" placeholder="Ví dụ: Sau 4 tháng nếu chỉ số X dưới ngưỡng Y thì dừng lại, không đổ thêm vốn." />
                </div>

                <div class="between mt-4">
                  <button type="button" class="btn btn-sm" data-act="clearPremortemDraft">Làm mới</button>
                  <button type="button" class="btn btn-primary btn-sm" data-act="savePremortem">Lưu Tiền tử thi ✓</button>
                </div>
                <div class="muted t-115">Hoàn thiện Hồ sơ Tiền tử thi có nguyên nhân, phòng ngừa &amp; ngưỡng cắt lỗ đóng góp bằng chứng cho <strong>NL5 (Vận dụng tình huống mới)</strong>.</div>
                ${this.methodFootnote('bayes_premortem', 'Kỹ thuật Nhìn lại Tương lai (Prospective Hindsight / Pre-mortem):')}
              </div>

              <div class="stack-sm">
                <h3 class="t-17">Hồ sơ Tiền tử thi đã lưu (${STORE.state.premortems.length})</h3>
                ${STORE.state.premortems.length === 0
                  ? '<p class="muted">Chưa có bản phân tích Tiền tử thi nào được lưu.</p>'
                  : STORE.state.premortems.map(p => `
                    <details class="acc">
                      <summary>
                        <span>${this.esc(p.title)} <span class="mono muted fw-400 t-115">(${this.esc(p.date)} · Tự tin ${this.esc(p.conf)}%)</span></span>
                      </summary>
                      <div class="stack-sm t-135 c-ink2">
                        ${p.baseRate ? `<div><strong>Tỷ lệ nền tham chiếu:</strong> ${this.esc(p.baseRate)}</div>` : ''}
                        <div class="ed-list">
                        ${[1, 2, 3].filter(n => p['f' + n]).map(n => `
                          <div class="ed-row py-8 gap-3">
                            <div class="between"><strong>#${n}: ${this.esc(p['f' + n])}</strong> <span class="badge ${sevCls(p['s' + n])}">${sevLabel(p['s' + n])}</span></div>
                            ${p['m' + n] ? `<div class="muted">Phòng ngừa: ${this.esc(p['m' + n])}</div>` : ''}
                          </div>
                        `).join('')}
                        </div>
                        ${p.upside ? `<div><strong>Nếu đúng:</strong> ${this.esc(p.upside)}</div>` : ''}
                        ${p.maxLoss ? `<div><strong>Rủi ro tối đa nếu sai:</strong> ${this.esc(p.maxLoss)}</div>` : ''}
                        ${p.killRule ? `<div><strong>Ngưỡng cắt lỗ:</strong> ${this.esc(p.killRule)}</div>` : ''}
                        <div class="ta-right"><button type="button" class="btn btn-sm" data-act="deletePremortem" data-a="${UI.esc(p.id)}">Xóa</button></div>
                      </div>
                    </details>
                  `).join('')
                }
              </div>
            </div>
          `;
        return sub;
      },

      savePremortem() {
        if (typeof this.blockIfRestorePending === 'function' && this.blockIfRestorePending()) return;
        this.flushActiveInputs();
        const d = this.premortemDraft;
        if (!d.title.trim() || (!d.f1.trim() && !d.f2.trim() && !d.f3.trim())) {
          this.toast('Vui lòng nhập Tên kế hoạch và ít nhất 1 nguyên nhân thất bại khả dĩ.');
          return;
        }
        STORE.state.premortems.unshift(Object.assign({
          id: STORE.uid('pm'),
          date: STORE.localDateKey()
        }, JSON.parse(JSON.stringify(d))));
        STORE.save();
        this.toast('Đã lưu Hồ sơ Tiền tử thi!');
        this.render();
      },

      clearPremortemDraft() {
        this.premortemDraft = { title: '', baseRate: '', conf: 75, f1: '', s1: 'high', m1: '', f2: '', s2: 'med', m2: '', f3: '', s3: 'med', m3: '', upside: '', maxLoss: '', killRule: '' };
        this.render();
      },

      deletePremortem(pid) {
        if (typeof this.blockIfRestorePending === 'function' && this.blockIfRestorePending()) return;
        this.flushActiveInputs();
        const idx = STORE.state.premortems.findIndex(x => x.id === pid);
        if (idx < 0) return;
        const removed = STORE.state.premortems[idx];
        STORE.state.premortems.splice(idx, 1);
        STORE.save();
        this.render();
        this.toast('Đã xóa hồ sơ Tiền tử thi.', {
          actionLabel: 'Hoàn tác',
          onAction: () => {
            STORE.state.premortems.splice(Math.min(idx, STORE.state.premortems.length), 0, removed);
            STORE.save();
            this.render();
            this.toast('Đã khôi phục hồ sơ Tiền tử thi.');
          }
        });
      }
});
