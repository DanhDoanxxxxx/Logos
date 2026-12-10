'use strict';

    /* =========================================================================
       3. LOGIC EVALUATOR — Truth Table & Counterexample Detector
       ========================================================================= */
    const LOGIC = {
      /* --- 1. Built-in 2-variable & 3-variable forms --- */
      evaluate(formId) {
        const form = DATA.LOGIC_FORMS.find(f => f.id === formId) || DATA.LOGIC_FORMS[0];
        const is3 = form.vars.length === 3;
        const combos = is3
          ? [
              { p: true, q: true, r: true }, { p: true, q: true, r: false },
              { p: true, q: false, r: true }, { p: true, q: false, r: false },
              { p: false, q: true, r: true }, { p: false, q: true, r: false },
              { p: false, q: false, r: true }, { p: false, q: false, r: false }
            ]
          : [
              { p: true, q: true }, { p: true, q: false },
              { p: false, q: true }, { p: false, q: false }
            ];
        const rows = combos.map(c => {
          const v1 = form.p1(c.p, c.q, c.r);
          const v2 = form.p2(c.p, c.q, c.r);
          const vc = form.c(c.p, c.q, c.r);
          const allPremTrue = v1 && v2;
          return Object.assign({}, c, { v1, v2, vc, allPremTrue, isCounter: allPremTrue && !vc });
        });
        return { form, rows, counterRows: rows.filter(r => r.isCounter) };
      },

      /* --- 2. Custom Propositional Formula Parser & Truth-Table Evaluator --- */
      MAX_EXPR_LENGTH: 500,
      MAX_PAREN_DEPTH: 32,

      tokenize(input) {
        const tokens = [];
        let i = 0;
        const s = String(input || '');
        if (s.length > this.MAX_EXPR_LENGTH) {
          throw new Error(`Biểu thức quá dài (tối đa ${this.MAX_EXPR_LENGTH} ký tự).`);
        }
        while (i < s.length) {
          const ch = s[i];
          if (/\s/.test(ch)) { i++; continue; }
          if (s.slice(i, i + 3) === '<->' || s.slice(i, i + 3) === '<=>') {
            tokens.push({ t: 'IFF', v: '↔' }); i += 3; continue;
          }
          if (s.slice(i, i + 2) === '->' || s.slice(i, i + 2) === '=>') {
            tokens.push({ t: 'IMP', v: '→' }); i += 2; continue;
          }
          if (s.slice(i, i + 2) === '&&') { tokens.push({ t: 'AND', v: '∧' }); i += 2; continue; }
          if (s.slice(i, i + 2) === '||') { tokens.push({ t: 'OR', v: '∨' }); i += 2; continue; }
          if (ch === '↔') { tokens.push({ t: 'IFF', v: '↔' }); i++; continue; }
          if (ch === '→') { tokens.push({ t: 'IMP', v: '→' }); i++; continue; }
          if (ch === '∧' || ch === '&' || ch === '^') { tokens.push({ t: 'AND', v: '∧' }); i++; continue; }
          if (ch === '∨' || ch === '|') { tokens.push({ t: 'OR', v: '∨' }); i++; continue; }
          if (ch === '¬' || ch === '!' || ch === '~') { tokens.push({ t: 'NOT', v: '¬' }); i++; continue; }
          if (ch === '(') { tokens.push({ t: 'LP', v: '(' }); i++; continue; }
          if (ch === ')') { tokens.push({ t: 'RP', v: ')' }); i++; continue; }
          if (/[A-Za-z]/.test(ch)) {
            if (i + 1 < s.length && /[A-Za-z]/.test(s[i + 1])) {
              throw new Error(`Tên biến chỉ gồm 1 chữ cái (ví dụ P, Q, R, S). Kiểm tra đoạn "${s.slice(i, i + 6)}".`);
            }
            const prevTok = tokens[tokens.length - 1];
            if ((ch === 'v' || ch === 'V') && prevTok && (prevTok.t === 'VAR' || prevTok.t === 'RP')) {
              tokens.push({ t: 'OR', v: '∨' });
              i++; continue;
            }
            tokens.push({ t: 'VAR', v: ch.toUpperCase() });
            i++; continue;
          }
          throw new Error(`Ký tự không hợp lệ: "${ch}". Dùng biến P, Q, R, S và toán tử ¬, ∧, ∨, →, ↔.`);
        }
        return tokens;
      },

      parseExpr(input) {
        const tokens = this.tokenize(input);
        if (tokens.length === 0) throw new Error('Biểu thức đang để trống.');
        let pos = 0;
        let depth = 0;
        const maxDepth = this.MAX_PAREN_DEPTH;
        const peek = () => tokens[pos];
        const next = () => tokens[pos++];

        function parseIff() {
          let node = parseImp();
          while (peek() && peek().t === 'IFF') {
            next();
            node = { op: 'IFF', left: node, right: parseImp() };
          }
          return node;
        }
        function parseImp() {
          let node = parseOr();
          if (peek() && peek().t === 'IMP') {
            next();
            node = { op: 'IMP', left: node, right: parseImp() }; // right-associative
          }
          return node;
        }
        function parseOr() {
          let node = parseAnd();
          while (peek() && peek().t === 'OR') {
            next();
            node = { op: 'OR', left: node, right: parseAnd() };
          }
          return node;
        }
        function parseAnd() {
          let node = parseUnary();
          while (peek() && peek().t === 'AND') {
            next();
            node = { op: 'AND', left: node, right: parseUnary() };
          }
          return node;
        }
        function parseUnary() {
          if (peek() && peek().t === 'NOT') {
            next();
            return { op: 'NOT', arg: parseUnary() };
          }
          return parsePrimary();
        }
        function parsePrimary() {
          const tok = peek();
          if (!tok) throw new Error('Thiếu mệnh đề ở cuối biểu thức.');
          if (tok.t === 'VAR') { next(); return { op: 'VAR', name: tok.v }; }
          if (tok.t === 'LP') {
            depth++;
            if (depth > maxDepth) throw new Error(`Lồng ngoặc quá sâu (tối đa ${maxDepth} lớp).`);
            next();
            const inner = parseIff();
            if (!peek() || peek().t !== 'RP') throw new Error('Thiếu dấu ngoặc đóng ")".');
            next();
            depth--;
            return inner;
          }
          throw new Error(`Không mong đợi ký hiệu "${tok.v}".`);
        }

        const ast = parseIff();
        if (pos < tokens.length) throw new Error(`Dư ký hiệu "${tokens[pos].v}" sau biểu thức.`);
        return ast;
      },

      collectVars(ast, set) {
        if (!ast) return;
        if (ast.op === 'VAR') set.add(ast.name);
        else if (ast.op === 'NOT') this.collectVars(ast.arg, set);
        else { this.collectVars(ast.left, set); this.collectVars(ast.right, set); }
      },

      evalAst(ast, env) {
        if (ast.op === 'VAR') return !!env[ast.name];
        if (ast.op === 'NOT') return !this.evalAst(ast.arg, env);
        const l = this.evalAst(ast.left, env);
        const r = this.evalAst(ast.right, env);
        if (ast.op === 'AND') return l && r;
        if (ast.op === 'OR') return l || r;
        if (ast.op === 'IMP') return !l || r;
        if (ast.op === 'IFF') return l === r;
        return false;
      },

      formatAst(ast, parentPrec = 0) {
        const prec = { IFF: 1, IMP: 2, OR: 3, AND: 4, NOT: 5, VAR: 6 };
        const sym = { IFF: ' ↔ ', IMP: ' → ', OR: ' ∨ ', AND: ' ∧ ' };
        if (ast.op === 'VAR') return ast.name;
        if (ast.op === 'NOT') {
          const inner = this.formatAst(ast.arg, prec.NOT);
          return '¬' + inner;
        }
        const myP = prec[ast.op];
        const leftStr = this.formatAst(ast.left, ast.op === 'IMP' ? myP + 1 : myP);
        const rightStr = this.formatAst(ast.right, ast.op === 'IMP' ? myP : myP + 1);
        const out = leftStr + sym[ast.op] + rightStr;
        return myP < parentPrec ? `(${out})` : out;
      },

      evaluateCustom(premisesText, conclusionText) {
        const rawPremises = String(premisesText || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
        const rawConc = String(conclusionText || '').trim();
        if (rawPremises.length > 5) return { ok: false, error: 'Vui lòng nhập tối đa 5 tiền đề để bảng chân trị dễ đọc.' };
        if (!rawConc) return { ok: false, error: 'Vui lòng nhập biểu thức Kết luận (có thể để trống Tiền đề để kiểm định Hằng đúng / Hằng sai).' };

        const premAsts = [];
        const premLabels = [];
        try {
          rawPremises.forEach((line, idx) => {
            try {
              const ast = this.parseExpr(line);
              premAsts.push(ast);
              premLabels.push(this.formatAst(ast));
            } catch (e) {
              throw new Error(`Tiền đề ${idx + 1}: ${e.message}`);
            }
          });
        } catch (e) {
          return { ok: false, error: e.message };
        }

        let concAst, concLabel;
        try {
          concAst = this.parseExpr(rawConc);
          concLabel = this.formatAst(concAst);
        } catch (e) {
          return { ok: false, error: `Kết luận: ${e.message}` };
        }

        const varSet = new Set();
        premAsts.forEach(a => this.collectVars(a, varSet));
        this.collectVars(concAst, varSet);
        const vars = Array.from(varSet).sort();
        if (vars.length > 4) {
          return { ok: false, error: `Đang có ${vars.length} biến (${vars.join(', ')}). Trình kiểm định hỗ trợ tối đa 4 biến (16 dòng bảng chân trị).` };
        }

        const totalRows = 1 << vars.length;
        const rows = [];
        let premSatCount = 0;
        let concTrueCount = 0;
        for (let i = totalRows - 1; i >= 0; i--) {
          const env = {};
          vars.forEach((v, idx) => {
            env[v] = Boolean((i >> (vars.length - 1 - idx)) & 1);
          });
          const premVals = premAsts.map(a => this.evalAst(a, env));
          const concVal = this.evalAst(concAst, env);
          const allPremTrue = premVals.every(Boolean);
          if (allPremTrue) premSatCount++;
          if (concVal) concTrueCount++;
          rows.push({ env, premVals, concVal, allPremTrue, isCounter: allPremTrue && !concVal });
        }

        const counterRows = rows.filter(r => r.isCounter);
        const zeroPremises = premAsts.length === 0;
        const isEquivalent = premAsts.length === 1 && rows.every(r => r.premVals[0] === r.concVal);
        return {
          ok: true,
          zeroPremises,
          vars,
          premLabels,
          concLabel,
          rows,
          valid: counterRows.length === 0,
          counterRows,
          premSatCount,
          isEquivalent,
          contradictoryPremises: !zeroPremises && premSatCount === 0,
          tautologyConclusion: concTrueCount === totalRows,
          contradictionConclusion: concTrueCount === 0
        };
      },

      /* --- 2b. Interactive Counterexample Assignment Verifier (Auto-graded NL1/NL3) --- */
      verifyCounterexample(premisesInput, conclusionText, assignment) {
        const rawPremises = Array.isArray(premisesInput)
          ? premisesInput.map(s => String(s || '').trim()).filter(Boolean)
          : String(premisesInput || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
        const rawConc = String(conclusionText || '').trim();
        if (!rawPremises.length || !rawConc) {
          return { ok: false, error: 'Thiếu tiền đề hoặc kết luận để kiểm định phản ví dụ.' };
        }
        const premAsts = [];
        const premLabels = [];
        try {
          rawPremises.forEach((line, idx) => {
            const ast = this.parseExpr(line);
            premAsts.push(ast);
            premLabels.push(this.formatAst(ast));
          });
        } catch (e) {
          return { ok: false, error: e.message };
        }
        let concAst, concLabel;
        try {
          concAst = this.parseExpr(rawConc);
          concLabel = this.formatAst(concAst);
        } catch (e) {
          return { ok: false, error: e.message };
        }
        const varSet = new Set();
        premAsts.forEach(a => this.collectVars(a, varSet));
        this.collectVars(concAst, varSet);
        const vars = Array.from(varSet).sort();
        if (!assignment || typeof assignment !== 'object' || Array.isArray(assignment)) {
          return { ok: false, error: 'Thiếu bảng gán chân trị hợp lệ để kiểm định phản ví dụ.' };
        }
        const env = {};
        for (const v of vars) {
          if (!Object.prototype.hasOwnProperty.call(assignment, v) || typeof assignment[v] !== 'boolean') {
            return { ok: false, error: `Cần chọn giá trị Đúng/Sai hợp lệ cho đủ mọi biến (thiếu hoặc sai kiểu ở biến ${v}).` };
          }
          env[v] = assignment[v];
        }

        const premResults = premAsts.map((a, idx) => ({
          label: premLabels[idx],
          val: this.evalAst(a, env)
        }));
        const allPremTrue = premResults.every(p => p.val);
        const concVal = this.evalAst(concAst, env);
        return {
          ok: true,
          vars,
          env,
          premResults,
          concLabel,
          concVal,
          allPremTrue,
          isCounterexample: allPremTrue && !concVal
        };
      },

      /* --- 3. Exact 256-Model Categorical Syllogism Evaluator & Venn SVG --- */
      SYL_FIGURES: {
        1: { label: 'Hình 1 (M–P, S–M ⊢ S–P)', maj: ['M', 'P'], min: ['S', 'M'], conc: ['S', 'P'] },
        2: { label: 'Hình 2 (P–M, S–M ⊢ S–P)', maj: ['P', 'M'], min: ['S', 'M'], conc: ['S', 'P'] },
        3: { label: 'Hình 3 (M–P, M–S ⊢ S–P)', maj: ['M', 'P'], min: ['M', 'S'], conc: ['S', 'P'] },
        4: { label: 'Hình 4 (P–M, M–S ⊢ S–P)', maj: ['P', 'M'], min: ['M', 'S'], conc: ['S', 'P'] }
      },

      formatCatSentence(type, subjText, predText) {
        if (type === 'A') return `Mọi ${subjText} đều là ${predText}.`;
        if (type === 'E') return `Không có ${subjText} nào là ${predText}.`;
        if (type === 'I') return `Một số ${subjText} là ${predText}.`;
        return `Một số ${subjText} không phải là ${predText}.`;
      },

      propHolds(mask, ptype, subj, pred) {
        const bit = { S: 4, M: 2, P: 1 };
        const sb = bit[subj], pb = bit[pred];
        if (ptype === 'A') {
          for (let r = 0; r < 8; r++) if ((mask & (1 << r)) && (r & sb) && !(r & pb)) return false;
          return true;
        }
        if (ptype === 'E') {
          for (let r = 0; r < 8; r++) if ((mask & (1 << r)) && (r & sb) && (r & pb)) return false;
          return true;
        }
        if (ptype === 'I') {
          for (let r = 0; r < 8; r++) if ((mask & (1 << r)) && (r & sb) && (r & pb)) return true;
          return false;
        }
        for (let r = 0; r < 8; r++) if ((mask & (1 << r)) && (r & sb) && !(r & pb)) return true;
        return false;
      },

      termNonEmpty(mask, term) {
        const tb = { S: 4, M: 2, P: 1 }[term];
        for (let r = 0; r < 8; r++) if ((mask & (1 << r)) && (r & tb)) return true;
        return false;
      },

      isDistributed(ptype, role) {
        // role: 'subj' | 'pred'
        if (ptype === 'A') return role === 'subj';
        if (ptype === 'E') return true;
        if (ptype === 'I') return false;
        return role === 'pred'; // O
      },

      evaluateSyllogism(m1, m2, mc, fig) {
        const f = this.SYL_FIGURES[fig] || this.SYL_FIGURES[1];
        const popCount = x => { let c = 0; for (let i = 0; i < 8; i++) if (x & (1 << i)) c++; return c; };

        let bestBoolCounter = null;
        let bestArisCounter = null;

        for (let mask = 0; mask < 256; mask++) {
          if (this.propHolds(mask, m1, f.maj[0], f.maj[1]) &&
              this.propHolds(mask, m2, f.min[0], f.min[1]) &&
              !this.propHolds(mask, mc, f.conc[0], f.conc[1])) {
            if (bestBoolCounter === null || popCount(mask) < popCount(bestBoolCounter)) {
              bestBoolCounter = mask;
            }
            if (this.termNonEmpty(mask, 'S') && this.termNonEmpty(mask, 'M') && this.termNonEmpty(mask, 'P')) {
              if (bestArisCounter === null || popCount(mask) < popCount(bestArisCounter)) {
                bestArisCounter = mask;
              }
            }
          }
        }

        const boolValid = bestBoolCounter === null;
        const arisValid = bestArisCounter === null;
        const fallacies = [];

        if (!boolValid) {
          const isNeg = t => t === 'E' || t === 'O';
          const isUni = t => t === 'A' || t === 'E';
          if (isNeg(m1) && isNeg(m2)) fallacies.push('Hai tiền đề phủ định (Exclusive Premises): Không thể rút ra kết luận tất yếu từ hai mối quan hệ loại trừ.');
          if ((isNeg(m1) || isNeg(m2)) && !isNeg(mc)) fallacies.push('Kết luận khẳng định từ tiền đề phủ định.');
          if (!isNeg(m1) && !isNeg(m2) && isNeg(mc)) fallacies.push('Kết luận phủ định từ hai tiền đề khẳng định.');

          // Distribution checks
          const mDist1 = this.isDistributed(m1, f.maj[0] === 'M' ? 'subj' : 'pred');
          const mDist2 = this.isDistributed(m2, f.min[0] === 'M' ? 'subj' : 'pred');
          if (!mDist1 && !mDist2) fallacies.push('Trung từ không chu diên (Undistributed Middle): Trung từ M không bao quát toàn bộ trong cả hai tiền đề nên không nối được S và P.');

          const pDistC = this.isDistributed(mc, 'pred');
          const pDist1 = this.isDistributed(m1, f.maj[0] === 'P' ? 'subj' : 'pred');
          if (pDistC && !pDist1) fallacies.push('Đại từ bất hợp pháp (Illicit Major): Vị từ P được khẳng định cho toàn bộ tập ở kết luận dù tiền đề lớn không nói tới toàn bộ P.');

          const sDistC = this.isDistributed(mc, 'subj');
          const sDist2 = this.isDistributed(m2, f.min[0] === 'S' ? 'subj' : 'pred');
          if (sDistC && !sDist2) fallacies.push('Tiểu từ bất hợp pháp (Illicit Minor): Chủ từ S được khẳng định cho toàn bộ tập ở kết luận dù tiền đề nhỏ không bao quát toàn bộ S.');

          if (isUni(m1) && isUni(m2) && !isUni(mc) && arisValid) {
            fallacies.push('Ngụy biện Tồn tại (Existential Fallacy): Hai tiền đề toàn xưng (Mọi/Không) không tự chứng minh có cá thể tồn tại thật để kết luận “Một số...”. Chỉ hợp lệ theo Aristotle nếu giả định thêm tập S/M/P không rỗng.');
          }
        }

        // Compute regions forced empty by universal premises (for Venn shading)
        const emptyByPremises = new Set();
        const bit = { S: 4, M: 2, P: 1 };
        [[m1, f.maj], [m2, f.min]].forEach(([pt, [sb, pb]]) => {
          if (pt === 'A') {
            for (let r = 0; r < 8; r++) if ((r & bit[sb]) && !(r & bit[pb])) emptyByPremises.add(r);
          } else if (pt === 'E') {
            for (let r = 0; r < 8; r++) if ((r & bit[sb]) && (r & bit[pb])) emptyByPremises.add(r);
          }
        });

        // Compute existential regions forced non-empty by particular premises (I / O)
        const existentialForced = new Set();
        const existentialAmbiguous = [];
        [[m1, f.maj], [m2, f.min]].forEach(([pt, [sb, pb]]) => {
          if (pt !== 'I' && pt !== 'O') return;
          const candidates = [];
          for (let r = 1; r <= 7; r++) {
            const match = pt === 'I'
              ? ((r & bit[sb]) && (r & bit[pb]))
              : ((r & bit[sb]) && !(r & bit[pb]));
            if (match && !emptyByPremises.has(r)) candidates.push(r);
          }
          if (candidates.length === 1) existentialForced.add(candidates[0]);
          else if (candidates.length > 1) existentialAmbiguous.push(candidates);
        });

        const displayCounter = bestArisCounter !== null ? bestArisCounter : bestBoolCounter;
        return {
          code: `${m1}${m2}${mc}-${fig}`,
          fig: f,
          boolValid,
          arisValid,
          conditionalOnly: !boolValid && arisValid,
          fallacies,
          counterMask: displayCounter,
          emptyByPremises,
          existentialForced,
          existentialAmbiguous
        };
      },

      describeRegion(r, S, M, P) {
        const parts = [
          (r & 4) ? `thuộc “${S}”` : `không thuộc “${S}”`,
          (r & 2) ? `thuộc “${M}”` : `không thuộc “${M}”`,
          (r & 1) ? `thuộc “${P}”` : `không thuộc “${P}”`
        ];
        return parts.join(', ');
      },

      renderVennSVG(evalRes, S, M, P) {
        // Coordinates of 3 circles: S (bottom-left), P (bottom-right), M (top)
        // Region label anchor points for bits (S=4, M=2, P=1):
        const pts = {
          7: [160, 128], // S & M & P (center)
          6: [122, 108], // S & M & !P
          3: [198, 108], // !S & M & P
          5: [160, 174], // S & !M & P
          4: [96, 176],  // S only
          2: [160, 62],  // M only
          1: [224, 176]  // P only
        };
        const marks = [];
        const exForced = evalRes.existentialForced || new Set();
        const exAmb = evalRes.existentialAmbiguous || [];
        for (let r = 1; r <= 7; r++) {
          const [cx, cy] = pts[r];
          if (evalRes.emptyByPremises.has(r)) {
            marks.push(`<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-family="var(--font-mono)" font-size="13" fill="var(--muted)">∅</text>`);
          } else if (!evalRes.boolValid && evalRes.counterMask !== null && (evalRes.counterMask & (1 << r))) {
            marks.push(`<circle cx="${cx}" cy="${cy}" r="5.5" class="venn-dot" /><text x="${cx}" y="${cy - 9}" text-anchor="middle" font-family="var(--font-mono)" font-size="10" font-weight="700" fill="var(--err-ink)">×</text>`);
          } else if (evalRes.boolValid && exForced.has(r)) {
            marks.push(`<circle cx="${cx}" cy="${cy}" r="5" class="venn-ok" /><text x="${cx}" y="${cy - 8}" text-anchor="middle" font-family="var(--font-mono)" font-size="10" font-weight="700" fill="var(--ok-ink)">∃</text>`);
          }
        }
        if (evalRes.boolValid && exAmb.length > 0) {
          exAmb.forEach(pair => {
            if (pair.length === 2 && pts[pair[0]] && pts[pair[1]]) {
              const mx = Math.round((pts[pair[0]][0] + pts[pair[1]][0]) / 2);
              const my = Math.round((pts[pair[0]][1] + pts[pair[1]][1]) / 2);
              marks.push(`<text x="${mx}" y="${my + 4}" text-anchor="middle" font-family="var(--font-mono)" font-size="12" font-weight="700" fill="var(--ok-ink)">∃</text>`);
            }
          });
        }
        const caption = evalRes.boolValid
          ? (exForced.size > 0
              ? 'Ký hiệu ∅ đánh dấu vùng rỗng và chấm xanh (∃) đánh dấu cá thể bắt buộc tồn tại → bảo đảm kết luận đúng.'
              : 'Ký hiệu ∅ đánh dấu vùng bị hai tiền đề loại trừ (rỗng) → bảo đảm kết luận đúng.')
          : evalRes.conditionalOnly
            ? 'Vùng ∅ bị loại trừ, nhưng không có chấm tồn tại bắt buộc nếu tập S/M rỗng.'
            : 'Chấm đỏ (×) là ví dụ cá thể làm CẢ HAI tiền đề Đúng nhưng Kết luận Sai.';

        const escSvg = (str) => String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        const fmtLbl = (code, fallback, raw) => {
          const t = String(raw || '').trim();
          if (!t || t.toUpperCase() === code) return `${code} (${fallback})`;
          const short = t.length > 15 ? t.slice(0, 14) + '…' : t;
          return `${code}: ${short}`;
        };
        const mLbl = fmtLbl('M', 'Trung từ', M);
        const sLbl = fmtLbl('S', 'Chủ từ', S);
        const pLbl = fmtLbl('P', 'Vị từ', P);
        const mTitle = String(M || 'M (Trung từ)').trim() || 'M (Trung từ)';
        const sTitle = String(S || 'S (Chủ từ)').trim() || 'S (Chủ từ)';
        const pTitle = String(P || 'P (Vị từ)').trim() || 'P (Vị từ)';

        const hatchedRegions = [];
        for (let r = 1; r <= 7; r++) {
          if (!evalRes.emptyByPremises.has(r)) continue;
          const attrS = (r & 4) ? 'clip-path="url(#vc-s)"' : 'mask="url(#vm-not-s)"';
          const attrM = (r & 2) ? 'clip-path="url(#vc-m)"' : 'mask="url(#vm-not-m)"';
          const attrP = (r & 1) ? 'clip-path="url(#vc-p)"' : 'mask="url(#vm-not-p)"';
          hatchedRegions.push(`<g ${attrS}><g ${attrM}><g ${attrP}><rect x="0" y="0" width="320" height="245" class="venn-empty" /></g></g></g>`);
        }

        return `
          <div class="venn-wrap">
            <svg viewBox="0 0 320 245" role="img" aria-label="Biểu đồ Venn 3 tập hợp S (${escSvg(sTitle)}), M (${escSvg(mTitle)}), P (${escSvg(pTitle)})">
              <defs>
                <pattern id="venn-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <line x1="0" y1="0" x2="0" y2="7" class="venn-hatch-line" />
                </pattern>
                <clipPath id="vc-m"><circle cx="160" cy="92" r="66" /></clipPath>
                <clipPath id="vc-s"><circle cx="122" cy="156" r="66" /></clipPath>
                <clipPath id="vc-p"><circle cx="198" cy="156" r="66" /></clipPath>
                <mask id="vm-not-m"><rect x="0" y="0" width="320" height="245" fill="#ffffff" /><circle cx="160" cy="92" r="66" fill="#000000" /></mask>
                <mask id="vm-not-s"><rect x="0" y="0" width="320" height="245" fill="#ffffff" /><circle cx="122" cy="156" r="66" fill="#000000" /></mask>
                <mask id="vm-not-p"><rect x="0" y="0" width="320" height="245" fill="#ffffff" /><circle cx="198" cy="156" r="66" fill="#000000" /></mask>
              </defs>
              <circle cx="160" cy="92" r="66" class="venn-circle-tint" />
              <circle cx="122" cy="156" r="66" class="venn-circle-tint" />
              <circle cx="198" cy="156" r="66" class="venn-circle-tint" />
              ${hatchedRegions.join('')}
              <circle cx="160" cy="92" r="66" class="venn-circle"><title>M: ${escSvg(mTitle)}</title></circle>
              <circle cx="122" cy="156" r="66" class="venn-circle"><title>S: ${escSvg(sTitle)}</title></circle>
              <circle cx="198" cy="156" r="66" class="venn-circle"><title>P: ${escSvg(pTitle)}</title></circle>
              <text x="160" y="18" text-anchor="middle" class="venn-label">${escSvg(mLbl)}</text>
              <text x="72" y="232" text-anchor="middle" class="venn-label">${escSvg(sLbl)}</text>
              <text x="248" y="232" text-anchor="middle" class="venn-label">${escSvg(pLbl)}</text>
              ${marks.join('')}
            </svg>
            <div class="muted t-12 ta-center mt-6">${caption}</div>
          </div>
        `;
      }
    };
