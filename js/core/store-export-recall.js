'use strict';

/* =========================================================================
   STORE (4/4): Xuất/Nhập JSON · Markdown · Anki TSV & Ôn tập SM-2 / FSRS-lite
   ========================================================================= */
Object.assign(STORE, {
      _revokeUrlSoon(url) {
        setTimeout(() => {
          try { URL.revokeObjectURL(url); } catch (e) {}
        }, 1000);
      },

      exportJSON() {
        try {
          this._emit('store:before-export');
          const jsonText = JSON.stringify(this.state, null, 2);
          const check = typeof this.checkBackupExportRestorable === 'function'
            ? this.checkBackupExportRestorable(jsonText, this.state)
            : { restorable: true, byteLength: jsonText.length, maxBytes: this.MAX_IMPORT_BYTES, violations: [] };
          const blob = new Blob([jsonText], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `logos-v4.0.0-backup-${this.localDateKey()}.json`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          this._revokeUrlSoon(url);
          if (!check.restorable) {
            this._emit('store:notify', {
              msg: `Cảnh báo: tệp vừa tải không thể khôi phục trực tiếp qua "Khôi phục (.json)" (${check.violations.join('; ')}). Dữ liệu gốc vẫn nằm nguyên trong tệp đã tải để bạn lưu trữ hoặc tách nhỏ.`,
              opts: { duration: 9000 }
            });
            return { ok: true, restorable: false, byteLength: check.byteLength, maxBytes: check.maxBytes, violations: check.violations };
          }
          this._emit('store:notify', { msg: 'Đã xuất tệp sao lưu JSON (không bao gồm khóa API cá nhân).' });
          return { ok: true, restorable: true, byteLength: check.byteLength };
        } catch (e) {
          this._emit('store:notify', { msg: 'Lỗi khi xuất tệp sao lưu.' });
          return { ok: false, restorable: false };
        }
      },

      async buildRecoveryBundle() {
        this._emit('store:before-export');
        const lsRaw = (() => { try { return localStorage.getItem(this.KEY); } catch (e) { return null; } })();
        let idbState = null;
        let idbMeta = null;
        const backups = {};
        if (typeof indexedDB !== 'undefined' && typeof this.idbGet === 'function') {
          try { idbState = await this.idbGet('state'); } catch (e) {}
          try { idbMeta = await this.idbGet('meta:state_rev'); } catch (e) {}
          const backupKeys = [
            'backup:conflict_active',
            'backup:conflict_a',
            'backup:conflict_b',
            'backup:ls_pre_hydrate',
            'backup:ls_corrupt'
          ];
          for (const bk of backupKeys) {
            try {
              const v = await this.idbGet(bk);
              if (v !== null && v !== undefined) backups[bk] = v;
            } catch (e) {}
          }
        }
        return {
          logosRecoveryBundle: true,
          version: 1,
          exportedAt: Date.now(),
          readOnlyReason: this._readOnlyReason || null,
          currentMemoryState: this.state || null,
          localStorageRaw: lsRaw,
          lessonDrafts: typeof this.readLessonDrafts === 'function' ? this.readLessonDrafts() : null,
          idb: {
            state: idbState,
            meta: idbMeta,
            backups
          }
        };
      },

      async exportRecoveryJSON() {
        try {
          const bundle = await this.buildRecoveryBundle();
          const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `logos-v4.0.0-recovery-${this.localDateKey()}.json`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          this._revokeUrlSoon(url);
          this._emit('store:notify', { msg: 'Đã xuất gói khôi phục JSON (gồm bản hiện tại, IndexedDB và các bản sao lưu xung đột).' });
          return bundle;
        } catch (e) {
          this._emit('store:notify', { msg: 'Lỗi khi xuất gói khôi phục.' });
          return null;
        }
      },

      exportMarkdown() {
        try {
          this._emit('store:before-export');
          const st = this.state;
          const today = this.localDateKey();
          const lines = [
            '# SỔ TAY TỰ HỌC & TƯ DUY — LOGOS',
            `Ngày xuất: ${today} · Tiến trình bài học: ${st.completed.length}/${DATA.LESSON_ORDER.length}`,
            '',
            '---',
            ''
          ];

          lines.push('## 1. Nhật ký Hiệu chỉnh Niềm tin');
          if (!st.journal.length) lines.push('_Chưa có bản ghi._\n');
          st.journal.forEach(j => {
            lines.push(`### ${j.topic} (${j.date})`);
            lines.push(`- **Trước (${j.beforeConf}%):** ${j.before}`);
            lines.push(`- **Sau (${j.afterConf}%):** ${j.after}`);
            if (j.evidence) lines.push(`- **Dữ kiện / Lập luận mới:** ${j.evidence}`);
            if (j.falsifier) lines.push(`- **Điều kiện đổi ý:** ${j.falsifier}`);
            lines.push('');
          });

          lines.push('## 2. Suy ngẫm (Tuyên ngôn & Trích dẫn)');
          if (!st.reflections.length) lines.push('_Chưa có bản ghi._\n');
          st.reflections.forEach(r => {
            lines.push(`### ${r.question} (${r.date})`);
            lines.push(r.answer);
            lines.push('');
          });

          lines.push('## 3. Hồ sơ Phản biện (Bài học, Di sản & AI)');
          if (!st.critiques.length) lines.push('_Chưa có bản ghi._\n');
          st.critiques.forEach(c => {
            lines.push(`### ${c.target} [${c.type}] (${c.date})`);
            lines.push(c.body);
            lines.push('');
          });

          lines.push('## 4. Bài tập 9 bước Di sản Tư tưởng');
          if (!st.heritageWorks.length) lines.push('_Chưa có bản ghi._\n');
          st.heritageWorks.forEach(w => {
            const d = w.data || {};
            lines.push(`### ${d.target || 'Đối tượng'} (${w.date})`);
            if (d.s1) lines.push(`1. **Diễn giải:** ${d.s1}`);
            if (d.s2) lines.push(`2. **Vấn đề gốc:** ${d.s2}`);
            if (d.s3) lines.push(`3. **Đóng góp:** ${d.s3}`);
            if (d.s4) lines.push(`4. **Giới hạn:** ${d.s4}`);
            if (d.s5) lines.push(`5. **Steelman:** ${d.s5}`);
            if (d.s6) lines.push(`6. **Phản biện:** ${d.s6}`);
            if (d.s7) lines.push(`7. **So sánh:** ${d.s7}`);
            if (d.s8) lines.push(`8. **Đánh giá độc lập:** ${d.s8}`);
            if (d.s9) lines.push(`9. **Điều kiện đổi ý:** ${d.s9}`);
            lines.push('');
          });

          lines.push('## 5. Phân tích Tình huống Cá nhân (Thinking Lab)');
          if (!st.customLabCases.length) lines.push('_Chưa có bản ghi._\n');
          st.customLabCases.forEach(c => {
            lines.push(`### ${c.title} — Chắc chắn ${c.conf}% (${c.date})`);
            if (c.claim) lines.push(`- **Claim:** ${c.claim}`);
            if (c.grounds) lines.push(`- **Grounds:** ${c.grounds}`);
            if (c.warrant) lines.push(`- **Warrant ẩn:** ${c.warrant}`);
            if (c.rebuttal) lines.push(`- **Ngoại lệ:** ${c.rebuttal}`);
            if (c.sources) lines.push(`- **Đọc ngang (SIFT):** ${c.sources}`);
            if (c.steelman) lines.push(`- **Steelman đối lập:** ${c.steelman}`);
            if (c.falsifier) lines.push(`- **Điều kiện đổi ý:** ${c.falsifier}`);
            lines.push('');
          });

          lines.push('## 6. Hồ sơ Tiền tử thi (Pre-mortem)');
          if (!st.premortems.length) lines.push('_Chưa có bản ghi._\n');
          st.premortems.forEach(p => {
            lines.push(`### ${p.title} — Tự tin ${p.conf}% (${p.date})`);
            if (p.baseRate) lines.push(`- **Tỷ lệ nền tham chiếu:** ${p.baseRate}`);
            [1, 2, 3].forEach(n => {
              if (p['f' + n]) lines.push(`- **Nguyên nhân #${n} (${p['s' + n]}):** ${p['f' + n]}${p['m' + n] ? ` → Phòng ngừa: ${p['m' + n]}` : ''}`);
            });
            if (p.upside) lines.push(`- **Nếu đúng:** ${p.upside}`);
            if (p.maxLoss) lines.push(`- **Rủi ro tối đa nếu sai:** ${p.maxLoss}`);
            if (p.killRule) lines.push(`- **Ngưỡng cắt lỗ:** ${p.killRule}`);
            lines.push('');
          });

          lines.push('## 7. Ghi chú riêng trong các Bài học');
          const notes = Object.entries(st.lessonInputs).filter(([, v]) => v && (v.note || v.postText || v.initText));
          if (!notes.length) lines.push('_Chưa có ghi chú bài học._\n');
          notes.forEach(([lid, v]) => {
            const title = hasOwnKey(DATA.LESSONS, lid) ? DATA.LESSONS[lid].title : lid;
            lines.push(`### ${lid}: ${title}`);
            if (v.initText) lines.push(`- **Suy nghĩ ban đầu (${v.initConf}%):** ${v.initText}`);
            if (v.postText) lines.push(`- **Bài tập vận dụng (${v.postConf}%):** ${v.postText}`);
            if (v.note) lines.push(`- **Ghi chú riêng:** ${v.note}`);
            lines.push('');
          });

          lines.push('## 8. Thẻ Ôn tập Chủ động Tự tạo (Custom Active Recall)');
          if (!st.customRecallCards.length) lines.push('_Chưa có thẻ tự tạo._\n');
          st.customRecallCards.forEach(c => {
            lines.push(`### [${c.topic || 'Tự tạo'}] ${c.q}`);
            lines.push(`- **Điểm cốt lõi / Gợi ý tự kiểm tra:** ${c.a}`);
            lines.push('');
          });

          lines.push('## 9. Hồ sơ 6 Năng lực (Phân loại theo nguồn xác minh · Rubric 0–3)');
          const compSum = this.evaluateCompetencies(st);
          const actSum = this.calcLearningActivity(st);
          lines.push(`- **Chỉ số hoạt động học tập:** ${actSum.score}/100 (mức tham gia, không phải điểm thành thạo)`);
          lines.push(`- **Năng lực có ≥ 2 lượt thực hành:** ${compSum.assessedCount}/6 (${compSum.demonstratedCount}/6 đạt Mức 3 có máy kiểm chứng · Tổng ${compSum.totalEvidences} lượt: Máy kiểm chứng ${compSum.engineTotal}, Luyện tập do máy chấm ${compSum.machinePracticeTotal}, Tự đánh giá ${compSum.selfReportedTotal})`);
          compSum.competencies.forEach(c => {
            const mix = [];
            if (c.engineCount) mix.push(`Máy kiểm chứng: ${c.engineCount}`);
            if (c.machinePracticeCount) mix.push(`Luyện tập do máy chấm: ${c.machinePracticeCount}`);
            if (c.selfReportedCount) mix.push(`Tự đánh giá: ${c.selfReportedCount}`);
            const stLbl = c.hasEnoughData
              ? `${c.rubric.code} (${c.rubric.label} · Nguồn: ${c.verificationLabel}, TB ${c.avgScore.toFixed(1)}/3, ${c.evidenceCount} lượt${mix.length ? `: ${mix.join(', ')}` : ''})`
              : `Chưa đủ dữ liệu (${c.evidenceCount}/${c.minRequired} lượt thực hành${mix.length ? ` · ${mix.join(', ')}` : ''})`;
            lines.push(`- **${c.code} · ${c.name}:** ${stLbl}`);
          });
          lines.push('');

          lines.push('## 10. Tiến độ Thử thách Logic & Phản ví dụ');
          const chEntries = Object.entries(st.challengeProgress || {}).filter(([, v]) => v && v.revealed);
          if (!chEntries.length) lines.push('_Chưa hoàn thành thử thách logic nào._\n');
          chEntries.forEach(([cid, p]) => {
            lines.push(`- **${cid}:** ${p.matched ? 'Khớp chẩn đoán' : 'Chưa khớp'}${p.engineVerifiedCounter ? ' · Máy Logic xác nhận phản ví dụ ✓' : ''}${p.note ? ` — Ghi chú: ${p.note}` : ''}`);
          });
          if (chEntries.length) lines.push('');

          lines.push('## 11. Bài tự phản biện Tình huống Thinking Lab');
          const labEntries = Object.entries(st.labAudits || {}).filter(([, a]) => this.isLabAuditCompleted(a));
          if (!labEntries.length) lines.push('_Chưa có bài tự phản biện tình huống Lab nào._\n');
          labEntries.forEach(([scId, a]) => {
            const sc = (DATA.LAB_SCENARIOS || []).find(x => x.id === scId);
            lines.push(`### ${scId}: ${sc ? sc.title : scId} (${a.conf}% → ${a.postConf ?? a.conf}%)`);
            lines.push(`- **Nhận định:** ${a.stance}`);
            if (a.premises) lines.push(`- **Lý lẽ:** ${a.premises}`);
            if (a.hidden) lines.push(`- **Giả định ẩn:** ${a.hidden}`);
            if (a.steelman) lines.push(`- **Steelman:** ${a.steelman}`);
            if (a.falsifier) lines.push(`- **Điều kiện đổi ý:** ${a.falsifier}`);
            if (a.check) lines.push(`- **Kết luận điều chỉnh:** ${a.check}`);
            lines.push('');
          });

          lines.push('## 12. Luyện Hiệu chỉnh Định lượng (Brier Score)');
          const calStats = this.calcCalibrationStats(st);
          if (calStats.answeredCount === 0) {
            lines.push('_Chưa thực hành câu hỏi hiệu chỉnh định lượng nào._\n');
          } else {
            lines.push(`- **Số câu đã trả lời:** ${calStats.answeredCount} (Đúng ${calStats.correctCount} · Độ chính xác ${calStats.accuracyPct}%)`);
            lines.push(`- **Độ tự tin trung bình:** ${calStats.meanConfPct}% (Chênh lệch quá tự tin: ${calStats.overconfGap >= 0 ? '+' : ''}${calStats.overconfGap}%)`);
            lines.push(`- **Brier Score:** ${calStats.brierScore.toFixed(3)} (0,000 hoàn hảo · 0,250 ngang tung đồng xu)`);
            lines.push('');
          }

          const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `logos-so-tay-tu-hoc-${today}.md`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          this._revokeUrlSoon(url);
          this._emit('store:notify', { msg: 'Đã xuất Sổ tay Học tập (.md).' });
        } catch (e) {
          this._emit('store:notify', { msg: 'Lỗi khi xuất tệp Markdown.' });
        }
      },

      buildAnkiTSV() {
        const cleanField = (str) => String(str || '')
          .replace(/\t/g, ' ')
          .replace(/\r?\n+/g, ' / ')
          .replace(/\s+/g, ' ')
          .trim();
        const makeTag = (topic, isCustom) => {
          const base = String(topic || 'LOGOS')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[đĐ]/g, 'd')
            .replace(/[^a-zA-Z0-9]+/g, '_')
            .replace(/^_+|_+$/g, '')
            .slice(0, 40) || 'LOGOS';
          return isCustom ? `LOGOS LOGOS_Custom ${base}` : `LOGOS ${base}`;
        };
        const header = [
          '#separator:tab',
          '#html:false',
          '#tags column:3'
        ];
        const rows = this.allRecallCards().map(c => {
          const front = cleanField(c.q);
          const back = cleanField(c.a);
          const tags = makeTag(c.topic, !!c.custom);
          return `${front}\t${back}\t${tags}`;
        });
        return header.concat(rows).join('\n') + '\n';
      },

      exportAnkiTSV() {
        try {
          this._emit('store:before-export');
          const tsv = this.buildAnkiTSV();
          const today = this.localDateKey();
          const blob = new Blob([tsv], { type: 'text/tab-separated-values;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `logos-anki-cards-${today}.tsv`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          this._revokeUrlSoon(url);
          this._emit('store:notify', { msg: `Đã xuất ${this.allRecallCards().length} thẻ ôn tập chuẩn Anki (.tsv).` });
        } catch (e) {
          this._emit('store:notify', { msg: 'Lỗi khi xuất tệp Anki.' });
        }
      },

      importJSON(rawText, opts) {
        if (typeof rawText === 'string' && new TextEncoder().encode(rawText).byteLength > this.MAX_IMPORT_BYTES) {
          const msg = 'Tệp sao lưu vượt quá giới hạn 5 MB.';
          const err = new Error(msg);
          err.code = 'IMPORT_LIMIT_EXCEEDED';
          throw err;
        }
        const parsed = JSON.parse(rawText);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Invalid JSON');
        if (parsed.logosEncrypted) throw new Error('ENCRYPTED_BACKUP');
        if (parsed.logosRecoveryBundle === true || Object.prototype.hasOwnProperty.call(parsed, 'logosRecoveryBundle')) {
          const msg = 'Từ chối nhập trực tiếp: đây là Gói khôi phục sự cố (logosRecoveryBundle) gồm nhiều bản chụp, không phải tệp sao lưu đơn. Hãy mở tệp này, chọn rõ 1 bản ghi cần dùng (ví dụ "idb.state" hoặc "currentMemoryState"), lưu thành tệp .json riêng rồi mới nhập lại.';
          this._emit('store:notify', { msg, opts: { duration: 8000 } });
          const err = new Error(msg);
          err.code = 'RECOVERY_BUNDLE';
          throw err;
        }
        if (this.isReadOnly()) {
          throw new Error('Ứng dụng đang ở chế độ chỉ đọc để bảo toàn dữ liệu hiện có; không thể nhập đè bản sao lưu.');
        }
        const cls = this.classifyAndValidateState(parsed);
        if (cls.status === 'future') {
          const msg = `Từ chối nhập tệp sao lưu: schema v${cls.futureVersion} mới hơn phiên bản hiện tại (v${this.SCHEMA_VERSION}). Hãy cập nhật LOGOS trước khi khôi phục.`;
          this._emit('store:notify', { msg });
          const err = new Error(msg);
          err.code = 'FUTURE_SCHEMA';
          throw err;
        }
        if (cls.status !== 'valid') {
          const msg = `Từ chối nhập tệp sao lưu: cấu trúc dữ liệu không hợp lệ (${cls.reason || 'corrupt'}).`;
          this._emit('store:notify', { msg });
          const err = new Error(msg);
          err.code = 'CORRUPT_SCHEMA';
          throw err;
        }
        if (typeof this.validateBackupRoundTripLimits === 'function') {
          const lim = this.validateBackupRoundTripLimits(cls.state);
          if (!lim.ok) {
            const msg = `Từ chối nhập để tránh cắt bớt dữ liệu: ${lim.violations.join('; ')}. Hồ sơ hiện có được giữ nguyên.`;
            this._emit('store:notify', { msg, opts: { duration: 8000 } });
            const err = new Error(msg);
            err.code = 'IMPORT_LIMIT_EXCEEDED';
            throw err;
          }
        }
        const nextState = this.normalize(cls.state, { source: 'backup' });
        if (typeof this._commitImportedState === 'function') {
          return this._commitImportedState(nextState, { deferApplyUntilCommit: !!(opts && opts.deferApplyUntilCommit) });
        }
        this.state = nextState;
        if (typeof this.markAllLessonDraftsStale === 'function') this.markAllLessonDraftsStale('after_import');
        this.applyContentPacks();
        return this.save();
      },

      allRecallCards() {
        const custom = (this.state && Array.isArray(this.state.customRecallCards)) ? this.state.customRecallCards : [];
        return custom.concat(DATA.RECALL_DECK);
      },

      dueRecallCount() {
        const now = Date.now();
        return this.allRecallCards().filter(c => {
          const r = this.state.recallState[c.id];
          return !r || !r.nextReview || r.nextReview <= now;
        }).length;
      },

      uid(prefix) {
        return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      },

      localDateKey(ts) {
        const d = ts ? new Date(ts) : new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
      },

      calcRecallIntervals(cardId) {
        const st = (this.state && this.state.recallState && this.state.recallState[cardId]) || {};
        const streak = Number(st.streak || 0);
        const prevDays = Math.max(1, Number(st.days || 1));
        const ease = Number.isFinite(Number(st.ease)) ? Math.max(1.3, Math.min(3.2, Number(st.ease))) : 2.5;
        const stability = Number.isFinite(Number(st.stability)) && Number(st.stability) >= 1 ? Number(st.stability) : prevDays;
        const lapses = Math.max(0, Number(st.lapses || 0));
        const lapseFactor = Math.max(0.65, 1 - lapses * 0.08);

        const goodDays = streak === 0
          ? (lapses > 0 ? Math.max(2, Math.min(4, Math.round(stability * 0.6))) : 3)
          : streak === 1
            ? Math.max(4, Math.round(6 * lapseFactor))
            : Math.min(180, Math.max(prevDays + 1, Math.round(stability * ease * lapseFactor)));

        const easyDays = streak === 0
          ? (lapses > 0 ? Math.max(4, Math.min(7, Math.round(stability * 1.1))) : 7)
          : streak === 1
            ? Math.max(8, Math.round(14 * lapseFactor))
            : Math.min(365, Math.max(goodDays + 3, Math.round(stability * (ease + 0.35) * lapseFactor)));

        return {
          hard: 1,
          good: goodDays,
          easy: easyDays
        };
      },

      rateRecallCard(cardId, grade) {
        if (!this.state) this.load();
        const prev = (this.state.recallState && this.state.recallState[cardId]) || {};
        const prevStreak = Number(prev.streak || 0);
        const prevReviews = Number(prev.reviews || 0);
        const prevEase = Number.isFinite(Number(prev.ease)) ? Math.max(1.3, Math.min(3.2, Number(prev.ease))) : 2.5;
        const prevStab = Number.isFinite(Number(prev.stability)) ? Math.max(1, Number(prev.stability)) : Math.max(1, Number(prev.days || 1));
        const prevLapses = Number(prev.lapses || 0);
        const intervals = this.calcRecallIntervals(cardId);
        const now = Date.now();

        let days = 1;
        let streak = 0;
        let ease = prevEase;
        let stability = prevStab;
        let lapses = prevLapses;

        if (grade === 'hard') {
          days = intervals.hard;
          streak = 0;
          ease = Math.max(1.3, Math.round((prevEase - 0.2) * 100) / 100);
          stability = Math.max(1, Math.round(prevStab * 0.5 * 10) / 10);
          if (prevReviews > 0) lapses = prevLapses + 1;
        } else if (grade === 'easy') {
          days = intervals.easy;
          streak = prevStreak + 2;
          ease = Math.min(3.2, Math.round((prevEase + 0.15) * 100) / 100);
          stability = days;
        } else {
          days = intervals.good;
          streak = prevStreak + 1;
          ease = Math.min(3.2, Math.round((prevEase + 0.02) * 100) / 100);
          stability = days;
        }

        this.state.recallState[cardId] = {
          days,
          streak,
          reviews: prevReviews + 1,
          nextReview: now + days * 86400000,
          ease,
          stability,
          lapses,
          lastReview: now
        };

        if (!this.state.reviewLog || typeof this.state.reviewLog !== 'object') this.state.reviewLog = {};
        const todayKey = this.localDateKey(now);
        this.state.reviewLog[todayKey] = (this.state.reviewLog[todayKey] || 0) + 1;

        this.save();
        return this.state.recallState[cardId];
      },

      getReviewStreak() {
        const log = (this.state && this.state.reviewLog) || {};
        let streak = 0;
        const d = new Date();
        // If today has 0 reviews yet, allow counting streak up through yesterday
        const todayKey = this.localDateKey(d.getTime());
        if (!log[todayKey]) d.setDate(d.getDate() - 1);
        for (let i = 0; i < 365; i++) {
          const k = this.localDateKey(d.getTime());
          if (log[k] && log[k] > 0) {
            streak++;
            d.setDate(d.getDate() - 1);
          } else {
            break;
          }
        }
        return streak;
      }
});
