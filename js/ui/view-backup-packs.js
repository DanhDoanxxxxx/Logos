'use strict';

/* =========================================================================
   UI REVIEW (3/3): Sao lưu Mã hóa AES-GCM, Trình dựng Gói mở rộng & Khởi chạy
   ========================================================================= */
Object.assign(UI, {
      renderJournalBackupTab() {
        let sub = '';
          const notes = Object.entries(STORE.state.lessonInputs).filter(([, v]) => v && v.note && v.note.trim());
          sub = `
            <div class="stack-md">
              <div class="vbar-soft stack-sm">
                <div class="between">
                  <h3 class="t-18">Sao lưu &amp; Khôi phục</h3>
                  <button type="button" class="btn btn-sm" data-act="openBadgesModal" data-a="privacy">Minh bạch dữ liệu &amp; Bảo mật</button>
                </div>
                <p class="prose t-14">Dữ liệu lưu cục bộ trên trình duyệt (<span class="mono">logos_v12_state</span> kèm gương IndexedDB). Hỗ trợ xuất JSON, mã hóa AES-GCM 256-bit, Sổ tay Markdown và thẻ Anki.</p>
                <div class="row mt-4">
                  <button type="button" class="btn btn-primary btn-sm" data-act="exportJSON">Xuất JSON</button>
                  <button type="button" class="btn btn-sm" data-act="openEncryptModal">Sao lưu mã hóa (AES-GCM)</button>
                  <button type="button" class="btn btn-sm" data-act="exportMarkdown">Xuất Sổ tay (.md)</button>
                  <button type="button" class="btn btn-sm" data-act="exportAnkiTSV">Xuất Anki (.tsv)</button>
                  <button type="button" class="btn btn-sm" data-act="triggerImportJSON">Khôi phục (.json)</button>
                  <button type="button" class="btn btn-danger btn-sm" data-act="confirmReset">Đặt lại dữ liệu</button>
                  <button type="button" class="btn btn-danger btn-sm" data-act="confirmHardReset">Xóa cứng dữ liệu</button>
                </div>
              </div>

              <div class="ed-sub">
                <div class="between">
                  <h3 class="t-17">Gói nội dung mở rộng (${(STORE.state.contentPacks || []).length})</h3>
                  <div class="row gap-6">
                    <button type="button" class="btn btn-sm" data-act="openPackBuilderModal">+ Dựng gói mới</button>
                    <button type="button" class="btn btn-sm" data-act="downloadSamplePack">Tải gói mẫu</button>
                    <button type="button" class="btn btn-primary btn-sm" data-act="triggerImportPack">Nạp gói (.json)</button>
                  </div>
                </div>
                <p class="muted t-13">Tự dựng gói khái niệm &amp; thẻ ôn tập ngay trên giao diện hoặc nạp tệp JSON bên ngoài (tối đa 5 MB).</p>
                ${!(STORE.state.contentPacks || []).length
                  ? '<p class="muted t-125">Chưa cài gói nội dung nào.</p>'
                  : `<div class="ed-list">${STORE.state.contentPacks.map(p => `
                    <div class="ed-row py-10 t-13">
                      <div class="between">
                        <div>
                          <strong>${this.esc(p.name)}</strong> ${p.author ? `<span class="muted">· ${this.esc(p.author)}</span>` : ''}
                          <div class="muted t-12">${(p.concepts || []).length} khái niệm · ${(p.labScenarios || []).length} tình huống · ${(p.recallCards || []).length} thẻ</div>
                        </div>
                        <button type="button" class="btn btn-sm" data-act="removeContentPack" data-a="${this.esc(p.id)}">Gỡ gói</button>
                      </div>
                    </div>
                  `).join('')}</div>`
                }
              </div>

              <div class="ed-sub">
                <h3 class="t-17">Bài đã đánh dấu &amp; Ghi chú riêng</h3>
                ${STORE.state.bookmarks.length === 0 && notes.length === 0 ? '<p class="muted">Chưa có bài đánh dấu hoặc ghi chú.</p>' : ''}
                ${STORE.state.bookmarks.length > 0 ? `<div class="row">${STORE.state.bookmarks.map(id => `<button type="button" class="chip" data-act="openLesson" data-a="${UI.esc(id)}">★ ${this.esc(id)}</button>`).join('')}</div>` : ''}
                ${notes.length > 0 ? `<div class="ed-list">${notes.map(([id, v]) => `<div class="ed-row py-9 t-135"><span><strong>${this.esc(id)}:</strong> ${this.esc(v.note)}</span></div>`).join('')}</div>` : ''}
              </div>
            </div>
          `;
        return sub;
      },

      openEncryptModal() {
        this.openModal(`
          <div class="between mb-8">
            <h3>Xuất Sao lưu Mã hóa (AES-GCM 256-bit)</h3>
            <button type="button" class="icon-btn" data-act="closeModal" aria-label="Đóng">✕</button>
          </div>
          <p class="muted mb-10">Dữ liệu được mã hóa cục bộ bằng mật khẩu của bạn (PBKDF2-SHA256 600.000 vòng chuẩn OWASP + AES-GCM 256-bit kèm xác thực AAD). Hãy ghi nhớ mật khẩu vì không thể khôi phục nếu quên.</p>
          <div class="stack-sm">
            <div>
              <label class="flabel" for="enc-pass-1">Mật khẩu mã hóa (tối thiểu 8 ký tự)</label>
              <input id="enc-pass-1" type="password" class="input" autocomplete="new-password" placeholder="Nhập mật khẩu..." />
            </div>
            <div>
              <label class="flabel" for="enc-pass-2">Xác nhận lại mật khẩu</label>
              <input id="enc-pass-2" type="password" class="input" autocomplete="new-password" placeholder="Nhập lại mật khẩu..." />
            </div>
            <div class="row jc-end mt-6">
              <button type="button" class="btn btn-sm" data-act="closeModal">Hủy</button>
              <button type="button" id="enc-submit-btn" class="btn btn-primary btn-sm" data-act="doEncryptExport">Mã hóa &amp; Tải tệp</button>
            </div>
          </div>
        `);
      },

      async doEncryptExport() {
        if (this._cryptoBusy) return;
        const p1 = document.getElementById('enc-pass-1')?.value || '';
        const p2 = document.getElementById('enc-pass-2')?.value || '';
        if (p1.length < 8) { this.toast('Mật khẩu cần ít nhất 8 ký tự.'); return; }
        if (p1 !== p2) { this.toast('Hai ô mật khẩu không trùng khớp.'); return; }
        this._cryptoBusy = true;
        const btn = document.getElementById('enc-submit-btn');
        if (btn) { btn.disabled = true; btn.textContent = 'Đang mã hóa...'; }
        try {
          const encryptedText = await STORE.encryptBackup(p1);
          const check = typeof STORE.checkBackupExportRestorable === 'function'
            ? STORE.checkBackupExportRestorable(encryptedText, STORE.state)
            : { restorable: true, byteLength: encryptedText.length, maxBytes: STORE.MAX_IMPORT_BYTES, violations: [] };
          const today = STORE.localDateKey();
          const blob = new Blob([encryptedText], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `logos-v4.0.0-encrypted-${today}.json`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          STORE._revokeUrlSoon(url);
          this.closeModal();
          if (!check.restorable) {
            this.toast(`Cảnh báo: tệp mã hóa vừa tải không thể khôi phục trực tiếp qua "Khôi phục (.json)" (${check.violations.join('; ')}). Dữ liệu gốc vẫn nằm trong tệp để lưu trữ hoặc bạn có thể giảm bớt dữ liệu trước khi sao lưu lại.`, { duration: 9000 });
          } else {
            this.toast('Đã xuất tệp sao lưu mã hóa AES-GCM!');
          }
        } catch (err) {
          this.toast(err.message || 'Không thể mã hóa bản sao lưu.');
        } finally {
          this._cryptoBusy = false;
          if (btn && document.contains(btn)) { btn.disabled = false; btn.textContent = 'Mã hóa & Tải tệp'; }
        }
      },

      openDecryptModal(rawText) {
        this._pendingEncryptedBackup = rawText;
        this.openModal(`
          <div class="between mb-8">
            <h3>Giải mã Bản sao lưu LOGOS</h3>
            <button type="button" class="icon-btn" data-act="closeModal" aria-label="Đóng">✕</button>
          </div>
          <p class="muted mb-10">Tệp này được mã hóa bằng AES-GCM. Nhập mật khẩu để giải mã và khôi phục dữ liệu của bạn.</p>
          <div class="stack-sm">
            <div>
              <label class="flabel" for="dec-pass">Mật khẩu giải mã</label>
              <input id="dec-pass" type="password" class="input" autocomplete="current-password" placeholder="Nhập mật khẩu đã đặt..." />
            </div>
            <div class="row jc-end mt-6">
              <button type="button" class="btn btn-sm" data-act="closeModal">Hủy</button>
              <button type="button" id="dec-submit-btn" class="btn btn-primary btn-sm" data-act="doDecryptImport">Giải mã &amp; Khôi phục</button>
            </div>
          </div>
        `);
      },

      async doDecryptImport() {
        if (this._cryptoBusy) return;
        const pass = document.getElementById('dec-pass')?.value || '';
        if (!pass || !this._pendingEncryptedBackup) { this.toast('Vui lòng nhập mật khẩu.'); return; }
        this._cryptoBusy = true;
        const btn = document.getElementById('dec-submit-btn');
        if (btn) { btn.disabled = true; btn.textContent = 'Đang giải mã...'; }
        try {
          await STORE.decryptBackup(this._pendingEncryptedBackup, pass);
          const commitRes = STORE._lastImportCommit || { ok: true };
          this._pendingEncryptedBackup = null;
          this.closeModal();
          this.applyTheme();
          this.applyFontScale();
          this.syncHash(true);
          this.renderNav();
          this.render();
          if (!commitRes.incomplete) {
            this.toast('Đã giải mã và khôi phục bản sao lưu thành công!');
          }
        } catch (err) {
          const alreadyNotified = err && (
            err.code === 'FUTURE_SCHEMA' ||
            err.code === 'CORRUPT_SCHEMA' ||
            err.code === 'RECOVERY_BUNDLE' ||
            err.code === 'IMPORT_LIMIT_EXCEEDED' ||
            (err.code === 'IMPORT_COMMIT_FAILED' && (
              err.reason === 'confirmed_out_of_protocol_state' ||
              err.reason === 'stale_tab' ||
              err.reason === 'ls_write_failed'
            ))
          );
          if (!alreadyNotified) {
            this.toast((err && err.message) || 'Sai mật khẩu giải mã.');
          }
        } finally {
          this._cryptoBusy = false;
          if (btn && document.contains(btn)) { btn.disabled = false; btn.textContent = 'Giải mã & Khôi phục'; }
        }
      },

      downloadSamplePack() {
        try {
          const blob = new Blob([STORE.sampleContentPackJSON()], { type: 'application/json;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'logos-content-pack-sample.json';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          STORE._revokeUrlSoon(url);
          this.toast('Đã tải tệp Gói nội dung mẫu (.json).');
        } catch (e) {
          this.toast('Lỗi khi tải gói mẫu.');
        }
      },

      removeContentPack(packId) {
        if (STORE.removeContentPack(packId) === false) return;
        if (this.recallTopicFilter === 'Gói mở rộng' && !(STORE.state.contentPacks || []).some(p => (p.recallCards || []).length > 0)) {
          this.recallTopicFilter = 'all';
        }
        this.toast('Đã gỡ gói nội dung mở rộng.');
        this.render();
      },

      syncPackBuilderMeta() {
        const n = document.getElementById('pb-name');
        const a = document.getElementById('pb-author');
        if (n) this.packBuilderDraft.name = n.value;
        if (a) this.packBuilderDraft.author = a.value;
      },

      buildPackObjectFromDraft() {
        const d = this.packBuilderDraft;
        const name = (d.name || '').trim();
        if (!name) throw new Error('Vui lòng nhập tên gói nội dung.');
        if (!d.concepts.length && !d.recallCards.length) {
          throw new Error('Hãy thêm ít nhất 1 khái niệm hoặc 1 thẻ ôn tập vào gói.');
        }
        return {
          id: STORE.uid('pack'),
          name,
          author: (d.author || '').trim() || 'Người tự học LOGOS',
          concepts: d.concepts.map((c, i) => ({
            id: STORE.uid('pkc' + i),
            cat: c.cat || 'Logic',
            vi: c.vi,
            en: c.en || '',
            origin: c.origin || '',
            mech: c.mech || '',
            confused: c.confused || '',
            links: []
          })),
          labScenarios: [],
          recallCards: d.recallCards.map((rc, i) => ({
            id: STORE.uid('pkrc' + i),
            topic: rc.topic || name,
            q: rc.q,
            a: rc.a
          }))
        };
      },

      openPackBuilderModal() {
        const d = this.packBuilderDraft;
        this.openModal(`
          <div class="between mb-8">
            <h3>Dựng Gói Nội dung Mở rộng (Không cần viết JSON)</h3>
            <button type="button" class="icon-btn" data-act="closeModal" aria-label="Đóng">✕</button>
          </div>
          <p class="muted mb-10">Tạo nhanh bộ khái niệm &amp; thẻ Active Recall theo chuyên ngành của bạn, sau đó cài thẳng vào LOGOS hoặc tải tệp <span class="mono">.json</span> để chia sẻ.</p>
          <div class="stack-sm">
            <div class="grid-2">
              <div>
                <label class="flabel" for="pb-name">Tên gói nội dung</label>
                <input id="pb-name" class="input" value="${this.esc(d.name)}" placeholder="Ví dụ: Tư duy Y khoa / Tài chính cá nhân..." />
              </div>
              <div>
                <label class="flabel" for="pb-author">Tác giả / Nhóm biên soạn</label>
                <input id="pb-author" class="input" value="${this.esc(d.author)}" placeholder="Tên của bạn hoặc nhóm học" />
              </div>
            </div>

            <div class="panel stack-sm">
              <strong class="t-135">+ Thêm Khái niệm mới (${d.concepts.length})</strong>
              <div class="grid-2">
                <div><label class="flabel" for="pb-c-vi">Tên khái niệm (Việt)</label><input id="pb-c-vi" class="input" placeholder="Ví dụ: Thiên kiến sống sót..." /></div>
                <div><label class="flabel" for="pb-c-cat">Nhóm chủ đề</label><input id="pb-c-cat" class="input" value="Khoa học" placeholder="Logic, Khoa học, Y khoa..." /></div>
              </div>
              <div><label class="flabel" for="pb-c-mech">Cơ chế cốt lõi</label><input id="pb-c-mech" class="input" placeholder="Mô tả ngắn gọn bản chất khái niệm..." /></div>
              <div class="ta-right"><button type="button" class="btn btn-sm" data-act="addPackBuilderConcept">+ Thêm khái niệm</button></div>
              ${d.concepts.length ? `<div class="ed-list">${d.concepts.map((c, idx) => `<div class="ed-row py-8 between t-125"><span><strong>${this.esc(c.vi)}</strong> <span class="muted">(${this.esc(c.cat)})</span></span><button type="button" class="btn btn-sm" data-act="removePackBuilderItem" data-a="concepts" data-b="${this.esc(idx)}">Gỡ</button></div>`).join('')}</div>` : ''}
            </div>

            <div class="panel stack-sm">
              <strong class="t-135">+ Thêm Thẻ Active Recall (${d.recallCards.length})</strong>
              <div><label class="flabel" for="pb-r-q">Câu hỏi tự kiểm tra</label><input id="pb-r-q" class="input" placeholder="Câu hỏi mở giúp tự truy xuất..." /></div>
              <div><label class="flabel" for="pb-r-a">Điểm cốt lõi / Đáp án</label><input id="pb-r-a" class="input" placeholder="Ý chính để tự đối chiếu..." /></div>
              <div class="ta-right"><button type="button" class="btn btn-sm" data-act="addPackBuilderCard">+ Thêm thẻ ôn</button></div>
              ${d.recallCards.length ? `<div class="ed-list">${d.recallCards.map((rc, idx) => `<div class="ed-row py-8 between t-125"><span>${this.esc(rc.q.slice(0, 70))}</span><button type="button" class="btn btn-sm" data-act="removePackBuilderItem" data-a="recallCards" data-b="${this.esc(idx)}">Gỡ</button></div>`).join('')}</div>` : ''}
            </div>

            <div class="between mt-6">
              <button type="button" class="btn btn-sm" data-act="downloadPackBuilder">Tải tệp .json</button>
              <div class="row gap-6">
                <button type="button" class="btn btn-sm" data-act="closeModal">Đóng</button>
                <button type="button" class="btn btn-primary btn-sm" data-act="installPackBuilder">Cài ngay vào LOGOS ✓</button>
              </div>
            </div>
          </div>
        `);
      },

      addPackBuilderConcept() {
        this.syncPackBuilderMeta();
        const vi = (document.getElementById('pb-c-vi')?.value || '').trim();
        const cat = (document.getElementById('pb-c-cat')?.value || '').trim() || 'Logic';
        const mech = (document.getElementById('pb-c-mech')?.value || '').trim();
        if (!vi) { this.toast('Vui lòng nhập tên khái niệm.'); return; }
        this.packBuilderDraft.concepts.push({ vi, cat, en: '', origin: '', mech, confused: '' });
        this.openPackBuilderModal();
      },

      addPackBuilderCard() {
        this.syncPackBuilderMeta();
        const q = (document.getElementById('pb-r-q')?.value || '').trim();
        const a = (document.getElementById('pb-r-a')?.value || '').trim();
        if (!q || !a) { this.toast('Vui lòng nhập cả Câu hỏi và Điểm cốt lõi.'); return; }
        this.packBuilderDraft.recallCards.push({ topic: (this.packBuilderDraft.name || '').trim() || 'Gói mở rộng', q, a });
        this.openPackBuilderModal();
      },

      removePackBuilderItem(kind, idx) {
        this.syncPackBuilderMeta();
        if ((kind === 'concepts' || kind === 'recallCards') && Array.isArray(this.packBuilderDraft[kind])) {
          this.packBuilderDraft[kind].splice(idx, 1);
          this.openPackBuilderModal();
        }
      },

      installPackBuilder() {
        this.syncPackBuilderMeta();
        try {
          const obj = this.buildPackObjectFromDraft();
          const pack = STORE.installContentPack(JSON.stringify(obj));
          this.packBuilderDraft = { name: '', author: '', concepts: [], recallCards: [] };
          this.closeModal();
          this.render();
          this.toast(`Đã cài gói nội dung “${pack.name}” vào LOGOS!`);
        } catch (err) {
          this.toast(err.message || 'Không thể cài gói nội dung.');
        }
      },

      downloadPackBuilder() {
        this.syncPackBuilderMeta();
        try {
          const obj = this.buildPackObjectFromDraft();
          const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `logos-pack-${STORE.localDateKey()}.json`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          STORE._revokeUrlSoon(url);
          this.toast('Đã tải tệp gói nội dung (.json) để chia sẻ.');
        } catch (err) {
          this.toast(err.message || 'Không thể tải gói nội dung.');
        }
      },

      bindImport() {
        const inp = document.getElementById('import-json-input');
        if (inp) {
          inp.addEventListener('change', (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            if (file.size > STORE.MAX_IMPORT_BYTES) {
              this.toast('Tệp sao lưu vượt quá giới hạn 5 MB.');
              inp.value = '';
              return;
            }
            const reader = new FileReader();
            reader.onload = async (ev) => {
              const raw = ev.target.result;
              try {
                const impRes = STORE.importJSON(raw, { deferApplyUntilCommit: true });
                const finalRes = (impRes && impRes.commitPromise) ? await impRes.commitPromise : impRes;
                if (!finalRes || !finalRes.ok) {
                  const alreadyNotified = finalRes && (
                    finalRes.reason === 'confirmed_out_of_protocol_state' ||
                    finalRes.reason === 'stale_tab' ||
                    finalRes.reason === 'ls_write_failed'
                  );
                  if (!alreadyNotified) {
                    this.toast('Khôi phục chưa hoàn tất: không thể xác nhận ghi vào kho lưu trữ chính. Dữ liệu hiện có vẫn được giữ nguyên.');
                  }
                  this.render();
                } else {
                  this.applyTheme();
                  this.applyFontScale();
                  this.syncHash(true);
                  this.renderNav();
                  this.render();
                  if (!finalRes.incomplete) {
                    this.toast('Đã khôi phục dữ liệu từ bản sao lưu JSON!');
                  }
                }
              } catch (err) {
                if (err && err.message === 'ENCRYPTED_BACKUP') {
                  this.openDecryptModal(raw);
                } else if (!err || (err.code !== 'FUTURE_SCHEMA' && err.code !== 'CORRUPT_SCHEMA' && err.code !== 'RECOVERY_BUNDLE' && err.code !== 'IMPORT_LIMIT_EXCEEDED')) {
                  this.toast((err && err.message) || 'Tệp JSON không hợp lệ.');
                }
              }
              inp.value = '';
            };
            reader.readAsText(file);
          });
        }
        const packInp = document.getElementById('import-pack-input');
        if (packInp) {
          packInp.addEventListener('change', (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            if (file.size > STORE.MAX_IMPORT_BYTES) {
              this.toast('Tệp gói nội dung vượt quá giới hạn 5 MB.');
              packInp.value = '';
              return;
            }
            const reader = new FileReader();
            reader.onload = (ev) => {
              try {
                const pack = STORE.installContentPack(ev.target.result);
                this.render();
                this.toast(`Đã nạp gói nội dung “${pack.name}”!`);
              } catch (err) {
                this.toast(err.message || 'Gói nội dung JSON không hợp lệ.');
              }
              packInp.value = '';
            };
            reader.readAsText(file);
          });
        }
      },

      confirmReset() {
        this.openModal(`
          <h3>Đặt lại toàn bộ dữ liệu?</h3>
          <p class="muted mt-8">Thao tác này xóa toàn bộ tiến trình, suy ngẫm, nhật ký, hồ sơ năng lực và phản biện trên trình duyệt này. Bạn nên xuất bản sao lưu JSON trước.</p>
          <label class="check-row mt-10 t-13">
            <input id="reset-clear-ai" type="checkbox" checked />
            <span>Xóa kèm khóa API &amp; cấu hình Gia sư AI khỏi trình duyệt</span>
          </label>
          <div class="row jc-end mt-16">
            <button type="button" class="btn btn-sm" data-act="closeModal">Hủy</button>
            <button type="button" class="btn btn-danger btn-sm" data-act="doReset">Xác nhận đặt lại</button>
          </div>
        `);
      },

      confirmHardReset() {
        this.openModal(`
          <h3>Xóa cứng dữ liệu lưu trữ?</h3>
          <p class="muted mt-8">Thao tác này xóa sạch khóa <span class="mono">logos_v12_state</span> trong Local Storage, xóa bản ghi <span class="mono">state</span> trong IndexedDB, xóa cấu hình AI và tải lại trang sạch. Các bản sao lưu cứu hộ (<span class="mono">backup:*</span>) trong IndexedDB vẫn được bảo toàn.</p>
          <div class="row jc-end mt-16">
            <button type="button" class="btn btn-sm" data-act="closeModal">Hủy</button>
            <button type="button" class="btn btn-danger btn-sm" data-act="hardReset">Xác nhận xóa cứng</button>
          </div>
        `);
      }
});

    /* =========================================================================
       6. SAFE BOOTSTRAP WITH ERROR BOUNDARY
       ========================================================================= */
    document.addEventListener('DOMContentLoaded', () => {
      try {
        UI.init();
        let earlyUserAction = false;
        const markEarly = () => { earlyUserAction = true; };
        document.addEventListener('pointerdown', markEarly, { once: true });
        document.addEventListener('input', markEarly, { once: true });
        window.addEventListener('hashchange', markEarly, { once: true });
        STORE.hydrateFromIDB().then((restored) => {
          document.removeEventListener('pointerdown', markEarly);
          document.removeEventListener('input', markEarly);
          window.removeEventListener('hashchange', markEarly);
          if (restored) {
            if (!earlyUserAction) {
              if (UI._initialHash) UI.applyHashRoute(UI._initialHash, false, false);
              else UI.syncHash(true);
              UI.applyTheme(); UI.applyFontScale(); UI.renderNav(); UI.render();
            } else {
              UI.applyTheme(); UI.applyFontScale(); UI.renderNav();
            }
          }
        });
        if (typeof window !== 'undefined' && window.location &&
            (window.location.protocol === 'http:' || window.location.protocol === 'https:') &&
            typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
          const hadController = !!navigator.serviceWorker.controller;
          let updateNotified = false;
          navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (!hadController || updateNotified) return;
            updateNotified = true;
            UI.toast('LOGOS vừa cập nhật phiên bản mới — tải lại trang để đồng bộ (dữ liệu của bạn được giữ nguyên).', {
              duration: 9000,
              actionLabel: 'Tải lại',
              onAction: () => { try { window.location.reload(); } catch (e) {} }
            });
          });
          navigator.serviceWorker.register('./sw.js').catch(() => {});
        }
      } catch (err) {
        try { UI.bindDelegatedEvents(); } catch (e2) {}
        const main = document.getElementById('app-main');
        if (main) {
          main.innerHTML = `
            <div class="vbar-accent stack-sm">
              <h3>Không thể khởi chạy LOGOS v4.0.0</h3>
              <p class="muted">Chi tiết kỹ thuật: ${UI.esc(String((err && err.message) || err))}</p>
              <button type="button" class="btn btn-primary btn-sm" data-act="hardReset">Khôi phục trạng thái mặc định</button>
            </div>`;
        }
      }
    });
