'use strict';

/* =========================================================================
   STORE (3/4): Chỉ số hoạt động học tập, Brier Score & Hồ sơ 6 Năng lực
   ========================================================================= */
Object.assign(STORE, {
      isLabAuditCompleted(audit) {
        return !!(audit && typeof audit.stance === 'string' && audit.stance.trim().length > 0);
      },

      calcLearningActivity(st) {
        const s = st || this.state || this.defaults();
        const totalLessons = Array.isArray(DATA.LESSON_ORDER) && DATA.LESSON_ORDER.length ? DATA.LESSON_ORDER.length : 14;
        const completedCount = Array.isArray(s.completed) ? s.completed.length : 0;
        const progressPct = Math.round((completedCount / totalLessons) * 100);
        const customBeliefCount = Array.isArray(s.journal) ? s.journal.filter(j => j && j.id !== 'j_seed').length : 0;
        const labAuditsDone = Object.values(s.labAudits || {}).filter(a => this.isLabAuditCompleted(a)).length;
        const labDone = labAuditsDone + (Array.isArray(s.customLabCases) ? s.customLabCases.length : 0);
        const reviewCount = Object.values(s.recallState || {}).reduce((sum, r) => sum + Number((r && r.reviews) || 0), 0);
        const artifacts = customBeliefCount
          + (Array.isArray(s.reflections) ? s.reflections.length : 0)
          + (Array.isArray(s.critiques) ? s.critiques.length : 0)
          + (Array.isArray(s.heritageWorks) ? s.heritageWorks.length : 0)
          + (Array.isArray(s.customLabCases) ? s.customLabCases.length : 0)
          + (Array.isArray(s.premortems) ? s.premortems.length : 0);
        const score = Math.min(100, Math.round(
          (completedCount / totalLessons) * 40
          + Math.min(1, labDone / 4) * 25
          + Math.min(1, customBeliefCount / 3) * 15
          + Math.min(1, reviewCount / 15) * 20
        ));
        return {
          score,
          outcomeScore: score,
          completedCount,
          totalLessons,
          progressPct,
          labDone,
          customBeliefCount,
          reviewCount,
          artifacts
        };
      },

      contentHash(parts) {
        const s = (Array.isArray(parts) ? parts : [parts])
          .map(x => String(x || '').trim().toLowerCase().replace(/\s+/g, ' '))
          .join('|');
        let h = 2166136261;
        for (let i = 0; i < s.length; i++) {
          h ^= s.charCodeAt(i);
          h = Math.imul(h, 16777619);
        }
        return (h >>> 0).toString(36);
      },

      calcCalibrationStats(st) {
        const s = st || this.state || this.defaults();
        const entries = this.getVerifiedCalibrationEntries(s);
        const answeredCount = entries.length;
        if (answeredCount === 0) {
          return {
            answeredCount: 0,
            correctCount: 0,
            accuracyPct: 0,
            meanConfPct: 0,
            overconfGap: 0,
            brierScore: null,
            bins: [50, 60, 70, 80, 90, 99].map(conf => ({ conf, count: 0, correct: 0, actualPct: null }))
          };
        }
        let correctCount = 0;
        let sumConf = 0;
        let sumBrier = 0;
        const binMap = Object.create(null);
        [50, 60, 70, 80, 90, 99].forEach(c => { binMap[c] = { conf: c, count: 0, correct: 0, actualPct: null }; });
        entries.forEach((e) => {
          if (e.correct) correctCount++;
          const c = e.conf;
          sumConf += c;
          sumBrier += e.brier;
          const nearest = [50, 60, 70, 80, 90, 99].reduce((best, b) => Math.abs(b - c) < Math.abs(best - c) ? b : best, 70);
          binMap[nearest].count++;
          if (e.correct) binMap[nearest].correct++;
        });
        const accuracyPct = Math.round((correctCount / answeredCount) * 1000) / 10;
        const meanConfPct = Math.round((sumConf / answeredCount) * 10) / 10;
        const overconfGap = Math.round((meanConfPct - accuracyPct) * 10) / 10;
        const brierScore = Math.round((sumBrier / answeredCount) * 1000) / 1000;
        const bins = [50, 60, 70, 80, 90, 99].map(c => {
          const b = binMap[c];
          return {
            conf: b.conf,
            count: b.count,
            correct: b.correct,
            actualPct: b.count > 0 ? Math.round((b.correct / b.count) * 1000) / 10 : null
          };
        });
        return { answeredCount, correctCount, accuracyPct, meanConfPct, overconfGap, brierScore, bins };
      },

      deriveArtifactEvidences(st) {
        const s = st || this.state;
        if (!s || typeof s !== 'object') return [];
        const out = [];
        const today = this.localDateKey();
        const t = (v) => String(v || '').trim();
        const pushEv = (competencyId, sourceType, sourceKey, rubricScore, summary, date, verifiedBy) => {
          const score = Math.max(1, Math.min(3, Math.round(Number(rubricScore) || 1)));
          const vb = (verifiedBy === 'engine' || verifiedBy === 'machine_checked_practice' || verifiedBy === 'rubric_selfcheck') ? verifiedBy : 'structural';
          out.push({
            id: `ev_${competencyId}_${sourceKey}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64),
            competencyId,
            sourceType,
            sourceKey,
            rubricScore: score,
            summary: t(summary).slice(0, 240),
            date: /^\d{4}-\d{2}-\d{2}$/.test(String(date || '')) ? String(date) : today,
            verifiedBy: vb
          });
        };

        // 1. Logic Challenges (persisted in challengeProgress) -> Whitelist + re-verify via LOGIC.verifyCounterexample (D-8 / AUD-06)
        const chDefMap = new Map((Array.isArray(DATA.LOGIC_CHALLENGES) ? DATA.LOGIC_CHALLENGES : []).map(c => [c.id, c]));
        const chMap = s.challengeProgress && typeof s.challengeProgress === 'object' ? s.challengeProgress : {};
        Object.entries(chMap).forEach(([chId, p]) => {
          if (!p || typeof p !== 'object') return;
          const chDef = chDefMap.get(chId);
          if (!chDef) return;
          const dStr = p.updatedAt ? this.localDateKey(p.updatedAt) : today;
          const hasNote = t(p.note).length > 0;
          let engineVerified = false;
          if (chDef.formulaCheck && p.counterAssignment && typeof p.counterAssignment === 'object' && typeof LOGIC !== 'undefined' && LOGIC && typeof LOGIC.verifyCounterexample === 'function') {
            const chk = LOGIC.verifyCounterexample(chDef.formulaCheck.premises, chDef.formulaCheck.conclusion, p.counterAssignment);
            engineVerified = !!(chk && chk.ok && chk.isCounterexample);
          }
          if (p.revealed && p.choice) {
            const score1 = p.matched ? ((hasNote || engineVerified) ? 3 : 2) : 1;
            pushEv('c1_premises', 'logic_challenge', `logic:${chId}`, score1, `Thử thách Logic ${chId}`, dStr, engineVerified ? 'engine' : 'structural');
          }
          if (engineVerified) {
            pushEv('c3_falsifier', 'logic_challenge', `logic:${chId}`, 3, `Máy Logic xác nhận phản ví dụ (${chId})`, dStr, 'engine');
          } else if (p.revealed && p.choice && hasNote && p.selfVerifiedCounter) {
            pushEv('c3_falsifier', 'logic_challenge', `logic:${chId}`, p.matched ? 3 : 2, `Phản ví dụ / kiểm tra tiền đề (${chId})`, dStr, 'rubric_selfcheck');
          } else if (p.revealed && p.choice && hasNote && p.matched) {
            pushEv('c3_falsifier', 'logic_challenge', `logic:${chId}`, 1, `Ghi chú phản ví dụ (${chId})`, dStr, 'structural');
          }
        });

        // 2. Lesson Tab 5 Practice + explicit Learner Rubric (NEVER from empty completed click!)
        const lInputs = s.lessonInputs && typeof s.lessonInputs === 'object' ? s.lessonInputs : {};
        const lRubrics = s.lessonRubrics && typeof s.lessonRubrics === 'object' ? s.lessonRubrics : {};
        Object.entries(lRubrics).forEach(([lid, rb]) => {
          if (!rb || typeof rb !== 'object') return;
          const inp = lInputs[lid];
          if (!inp || t(inp.postText).length === 0) return;
          const checkedCount = [rb.factInfer, rb.assumption, rb.falsifier].filter(Boolean).length;
          if (checkedCount === 0) return;
          const dStr = rb.updatedAt ? this.localDateKey(rb.updatedAt) : today;
          if (rb.factInfer) {
            pushEv('c2_fact_infer', 'lesson', `lesson:${lid}`, checkedCount, `Thực hành bài ${lid} (tách dữ kiện & suy luận)`, dStr, 'rubric_selfcheck');
          }
          if (rb.assumption) {
            pushEv('c4_assumptions', 'lesson', `lesson:${lid}`, checkedCount, `Thực hành bài ${lid} (giả định ẩn / giới hạn)`, dStr, 'rubric_selfcheck');
          }
          if (rb.falsifier) {
            pushEv('c3_falsifier', 'lesson', `lesson:${lid}`, checkedCount, `Thực hành bài ${lid} (bằng chứng / phản ví dụ)`, dStr, 'rubric_selfcheck');
          }
        });

        // 3. Thinking Lab Scenarios -> NL2, NL3, NL4 (preserves updatedAt date; requires structured fields)
        const audits = s.labAudits && typeof s.labAudits === 'object' ? s.labAudits : {};
        Object.entries(audits).forEach(([scId, a]) => {
          if (!a || typeof a !== 'object') return;
          const stance = t(a.stance), prem = t(a.premises), hidden = t(a.hidden), steel = t(a.steelman), fals = t(a.falsifier), chk = t(a.check);
          const dStr = a.updatedAt ? this.localDateKey(a.updatedAt) : today;
          if (stance && prem && prem !== stance) {
            pushEv('c2_fact_infer', 'lab_scenario', `lab:${scId}`, chk ? 3 : 2, `Tình huống Lab ${scId} (nhận định & lý lẽ)`, dStr, 'structural');
          }
          if (hidden) {
            const sc4 = (steel && chk) ? 3 : steel ? 2 : 1;
            pushEv('c4_assumptions', 'lab_scenario', `lab:${scId}`, sc4, `Tình huống Lab ${scId} (giả định ẩn & Steelman)`, dStr, 'structural');
          }
          if (fals) {
            pushEv('c3_falsifier', 'lab_scenario', `lab:${scId}`, (hidden || chk) ? 3 : 2, `Tình huống Lab ${scId} (điều kiện đổi ý)`, dStr, 'structural');
          }
        });

        // 4. Custom Lab Cases (Toulmin + SIFT) -> deduplicated by content fingerprint to prevent double-submit gaming
        (Array.isArray(s.customLabCases) ? s.customLabCases : []).forEach((c) => {
          if (!c || typeof c !== 'object') return;
          const title = t(c.title), claim = t(c.claim), grounds = t(c.grounds), warrant = t(c.warrant);
          const reb = t(c.rebuttal), src = t(c.sources), steel = t(c.steelman), fals = t(c.falsifier);
          const sk = `custom:fp_${this.contentHash([title, claim, grounds])}`;
          if (claim && grounds && claim !== grounds) {
            pushEv('c1_premises', 'custom_lab', sk, warrant ? 3 : 2, `Toulmin: ${title || c.id}`, c.date, 'structural');
          }
          if (warrant && (reb || steel)) {
            pushEv('c4_assumptions', 'custom_lab', sk, (reb && steel) ? 3 : 2, `Giả định ẩn: ${title || c.id}`, c.date, 'structural');
          }
          if (fals) {
            pushEv('c3_falsifier', 'custom_lab', sk, (src || reb) ? 3 : 2, `Falsifier: ${title || c.id}`, c.date, 'structural');
          }
          if (title && claim && grounds) {
            const extras = [warrant, src, steel, fals].filter(Boolean).length;
            pushEv('c5_transfer', 'custom_lab', sk, extras >= 2 ? 3 : extras >= 1 ? 2 : 1, `Vận dụng cá nhân: ${title}`, c.date, 'structural');
          }
        });

        // 5. Pre-mortem -> NL5 (Transfer), deduplicated by content fingerprint
        (Array.isArray(s.premortems) ? s.premortems : []).forEach((p) => {
          if (!p || typeof p !== 'object') return;
          if (t(p.title) && t(p.f1) && t(p.m1)) {
            const hasFull = !!(t(p.baseRate) && t(p.killRule));
            const sk = `premortem:fp_${this.contentHash([p.title, p.f1, p.m1])}`;
            pushEv('c5_transfer', 'premortem', sk, hasFull ? 3 : 2, `Tiền tử thi: ${t(p.title)}`, p.date, 'structural');
          }
        });

        // 6. Heritage 9-step Works -> NL5 (Transfer) & NL3 (Falsifier), deduplicated by content fingerprint
        (Array.isArray(s.heritageWorks) ? s.heritageWorks : []).forEach((w) => {
          if (!w || !w.data || typeof w.data !== 'object') return;
          const d = w.data;
          const rb = d.rubric || {};
          const rbCount = [rb.ev, rb.steel, rb.hist, rb.fals].filter(Boolean).length;
          const sk = `heritage:fp_${this.contentHash([d.target, d.s1, d.s8])}`;
          if (t(d.s1) && t(d.s8) && (t(d.s5) || t(d.s6))) {
            pushEv('c5_transfer', 'heritage', sk, (rbCount >= 3 && t(d.s9)) ? 3 : 2, `Di sản 9 bước: ${t(d.target) || w.id}`, w.date, 'rubric_selfcheck');
          }
          if (t(d.s9)) {
            pushEv('c3_falsifier', 'heritage', sk, rb.fals ? 3 : 2, `Điều kiện đổi ý (Di sản): ${t(d.target) || w.id}`, w.date, 'rubric_selfcheck');
          }
        });

        // 7. Belief Calibration Journal -> NL6 & NL3 (strictly excludes j_seed, auto-placeholder evidence, and duplicate submits)
        const autoEvTexts = new Set([
          'Tự rà soát lại tiền đề và bằng chứng.',
          'Tự phản biện Socratic trong Thinking Lab.'
        ]);
        (Array.isArray(s.journal) ? s.journal : []).forEach((j) => {
          if (!j || typeof j !== 'object' || j.id === 'j_seed') return;
          const topic = t(j.topic), before = t(j.before), after = t(j.after), ev = t(j.evidence), fals = t(j.falsifier);
          if (!topic || !before || !after) return;
          const isAutoLessonEv = /^Hoàn thành phân tích bài học L\d+\.$/.test(ev);
          const hasRealEv = ev.length > 0 && !autoEvTexts.has(ev) && !isAutoLessonEv;
          const hasShift = before !== after || Number(j.beforeConf) !== Number(j.afterConf);
          const sk = j.originKey ? `journal:${j.originKey}` : `journal:fp_${this.contentHash([topic, before, after])}`;
          if (hasRealEv && hasShift) {
            pushEv('c6_calibration', 'journal', sk, fals ? 3 : 2, `Hiệu chỉnh: ${topic}`, j.date, 'structural');
          } else if (hasRealEv || hasShift) {
            pushEv('c6_calibration', 'journal', sk, 1, `Ghi nhận bước đầu: ${topic}`, j.date, 'structural');
          }
          if (fals) {
            pushEv('c3_falsifier', 'journal', sk, hasRealEv ? 3 : 2, `Falsifier Nhật ký: ${topic}`, j.date, 'structural');
          }
        });

        // 8. Quantitative Calibration Lab (Brier Score batches of 5 distinct whitelisted questions) -> machine_checked_practice (D-8 / C5)
        const calEntries = this.getVerifiedCalibrationEntries(s)
          .sort((a, b) => a.ts - b.ts);
        const batchCount = Math.floor(calEntries.length / 5);
        for (let b = 0; b < batchCount; b++) {
          const slice = calEntries.slice(b * 5, (b + 1) * 5);
          const sumBrier = slice.reduce((acc, e) => acc + (Number.isFinite(e.brier) && e.brier >= 0 ? e.brier : 0.25), 0);
          const avgBrier = Math.round((sumBrier / 5) * 1000) / 1000;
          const lastTs = slice[slice.length - 1].ts;
          const dStr = lastTs ? this.localDateKey(lastTs) : today;
          const score = avgBrier <= 0.16 ? 3 : avgBrier <= 0.23 ? 2 : 1;
          pushEv('c6_calibration', 'calibration', `cal:batch_${b + 1}`, score, `Hiệu chỉnh định lượng đợt ${b + 1} (Brier: ${avgBrier.toFixed(3)})`, dStr, 'machine_checked_practice');
        }

        return out;
      },

      syncCompetencyEvidence(st) {
        const s = st || this.state;
        if (!s || typeof s !== 'object') return [];
        const derived = this.deriveArtifactEvidences(s);
        const vbRank = { engine: 4, machine_checked_practice: 3, rubric_selfcheck: 2, structural: 1 };
        const seen = new Set();
        const deduped = [];
        derived.forEach(ev => {
          const k = `${ev.competencyId}|${ev.sourceKey}`;
          if (seen.has(k)) return;
          seen.add(k);
          deduped.push(ev);
        });
        deduped.sort((a, b) => {
          const rDiff = (vbRank[b.verifiedBy] || 0) - (vbRank[a.verifiedBy] || 0);
          if (rDiff !== 0) return rDiff;
          const sDiff = (Number(b.rubricScore) || 0) - (Number(a.rubricScore) || 0);
          if (sDiff !== 0) return sDiff;
          return String(b.date || '').localeCompare(String(a.date || ''));
        });
        const combined = deduped.slice(0, this.MAX_LIST_ITEMS);
        s.competencyEvidence = combined;
        return combined;
      },

      getEvidenceVerificationMeta(verifiedBy) {
        if (verifiedBy === 'engine') {
          return { tier: 'engine_verified', label: 'Máy kiểm chứng', shortLabel: 'Máy kiểm chứng', cls: 'b-verified' };
        }
        if (verifiedBy === 'machine_checked_practice') {
          return { tier: 'machine_checked_practice', label: 'Luyện tập do máy chấm', shortLabel: 'Máy chấm luyện tập', cls: 'b-theory' };
        }
        if (verifiedBy === 'rubric_selfcheck') {
          return { tier: 'self_reported', label: 'Tự đánh giá (Rubric)', shortLabel: 'Tự đánh giá', cls: 'b-example' };
        }
        return { tier: 'self_reported', label: 'Tự ghi nhận (Cấu trúc)', shortLabel: 'Tự đánh giá', cls: 'b-example' };
      },

      evaluateCompetencies(st) {
        const s = st || this.state || this.defaults();
        const defs = Array.isArray(DATA.COMPETENCIES) ? DATA.COMPETENCIES : [];
        const rubricMap = DATA.COMPETENCY_RUBRIC || {};
        const minReq = this.MIN_EVIDENCE_PER_COMPETENCY || 2;
        const validCompIds = new Set(defs.map(d => d.id));
        const validSrcTypes = new Set(['lesson', 'logic_challenge', 'lab_scenario', 'custom_lab', 'premortem', 'heritage', 'journal', 'calibration']);

        // Strictly derive competency evidence from verified artifacts (never trust unbacked imported JSON entries)
        const byComp = Object.create(null);
        defs.forEach(d => { byComp[d.id] = new Map(); });
        const feed = (arr) => {
          (Array.isArray(arr) ? arr : []).forEach(ev => {
            if (!ev || typeof ev !== 'object') return;
            if (!validCompIds.has(ev.competencyId) || !validSrcTypes.has(ev.sourceType)) return;
            const sKey = typeof ev.sourceKey === 'string' ? ev.sourceKey.trim() : '';
            const sc = Math.round(Number(ev.rubricScore));
            if (!sKey || !Number.isInteger(sc) || sc < 1 || sc > 3) return;
            if (!byComp[ev.competencyId].has(sKey)) {
              byComp[ev.competencyId].set(sKey, Object.assign({}, ev, { rubricScore: sc }));
            }
          });
        };
        feed(this.deriveArtifactEvidences(s));

        let assessedCount = 0;
        let demonstratedCount = 0;
        let machineVerifiedCompetencyCount = 0;
        let machinePracticeCompetencyCount = 0;
        let selfReportedOnlyCompetencyCount = 0;
        let totalEvidences = 0;
        let engineTotal = 0;
        let machinePracticeTotal = 0;
        let selfReportedTotal = 0;

        const competencies = defs.map(def => {
          const evList = Array.from(byComp[def.id].values()).map(ev => {
            const meta = this.getEvidenceVerificationMeta(ev.verifiedBy);
            return Object.assign({}, ev, {
              verificationTier: meta.tier,
              verificationLabel: meta.label
            });
          });
          const evidenceCount = evList.length;
          totalEvidences += evidenceCount;
          const engineCount = evList.filter(x => x.verifiedBy === 'engine').length;
          const machinePracticeCount = evList.filter(x => x.verifiedBy === 'machine_checked_practice').length;
          const rubricSelfCheckCount = evList.filter(x => x.verifiedBy === 'rubric_selfcheck').length;
          const structuralCount = evList.filter(x => x.verifiedBy === 'structural').length;
          const selfReportedCount = rubricSelfCheckCount + structuralCount;
          engineTotal += engineCount;
          machinePracticeTotal += machinePracticeCount;
          selfReportedTotal += selfReportedCount;

          const hasEnoughData = evidenceCount >= minReq;
          let level = 0;
          let avgScore = 0;
          let verificationStatus = 'insufficient';
          let verificationLabel = 'Chưa đủ lượt thực hành';
          let verificationCls = 'b-example';

          if (hasEnoughData) {
            assessedCount++;
            avgScore = Math.round((evList.reduce((acc, x) => acc + x.rubricScore, 0) / evidenceCount) * 100) / 100;
            const highCount = evList.filter(x => x.rubricScore >= 3).length;
            if (avgScore >= 2.5 && highCount >= 2) level = 3;
            else if (avgScore >= 1.6) level = 2;
            else level = 1;
            if (def.id === 'c6_calibration' && level > 2) level = 2;
            // Tự tick rubric ở bài học không có kiểm chứng máy hoặc cấu trúc phân tích độc lập -> khóa trần tối đa Mức 2
            if (engineCount === 0 && machinePracticeCount === 0 && structuralCount === 0 && rubricSelfCheckCount > 0 && level > 2) {
              level = 2;
            }

            if (engineCount >= minReq) {
              verificationStatus = 'engine_verified';
              verificationLabel = 'Máy kiểm chứng';
              verificationCls = 'b-verified';
              machineVerifiedCompetencyCount++;
            } else if (engineCount > 0) {
              verificationStatus = 'partial_engine_verified';
              verificationLabel = 'Có máy kiểm chứng (một phần)';
              verificationCls = 'b-theory';
            } else if (machinePracticeCount > 0) {
              verificationStatus = 'machine_checked_practice';
              verificationLabel = 'Luyện tập do máy chấm';
              verificationCls = 'b-theory';
              machinePracticeCompetencyCount++;
            } else {
              verificationStatus = 'self_reported';
              verificationLabel = 'Tự đánh giá';
              verificationCls = 'b-example';
              selfReportedOnlyCompetencyCount++;
            }

            // Chỉ tính vào demonstratedCount khi đạt Mức 3 và có đủ nguồn Máy kiểm chứng
            if (level === 3 && def.id !== 'c6_calibration' && engineCount >= minReq) {
              demonstratedCount++;
            }
          }

          return {
            id: def.id,
            code: def.code,
            name: def.name,
            touchpoint: def.touchpoint,
            criteria: def.criteria,
            actionView: def.actionView,
            actionSub: def.actionSub,
            actionLabel: def.actionLabel,
            evidenceCount,
            engineCount,
            machinePracticeCount,
            rubricSelfCheckCount,
            structuralCount,
            selfReportedCount,
            verificationStatus,
            verificationLabel,
            verificationCls,
            minRequired: minReq,
            hasEnoughData,
            avgScore,
            level,
            rubric: rubricMap[level] || { level, code: 'L' + level, label: 'Chưa đủ dữ liệu', cls: 'b-example', desc: '' },
            evidences: evList.slice(0, 6)
          };
        });

        return {
          competencies,
          assessedCount,
          demonstratedCount,
          machineVerifiedCompetencyCount,
          machinePracticeCompetencyCount,
          selfReportedOnlyCompetencyCount,
          totalEvidences,
          engineTotal,
          machinePracticeTotal,
          selfReportedTotal,
          hasAnyAssessed: assessedCount > 0
        };
      }
});
