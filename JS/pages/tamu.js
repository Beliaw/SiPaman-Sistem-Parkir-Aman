// =========================================================================
// Halaman: tamu.html — Registrasi & QR Tamu Mandiri (FR09, C07)
// Dapat diakses publik tanpa login akun kampus (Use Case Scenario #3)
// =========================================================================
(function () {
  const { escapeHtml, ICONS, showToast, makeQrSvg, renderUtilityControls, bindGlobalControls } = SiPamanUI;
  let activeToken = null;
  let formError = '';

  function render() {
    const db = SiPamanStore.loadDb();
    const guest = (activeToken && db.guests.find(g => g.qrTamu === activeToken)) || db.guests[0] || null;
    if (guest && !activeToken) activeToken = guest.qrTamu;

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="telkom-accent-bar"></div>
      <div class="flex-1 flex flex-col justify-between dot-pattern-light">
        <header class="max-w-5xl w-full mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-3 no-print">
          <a href="index.html" class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-telkom text-white flex items-center justify-center shadow-sm">${ICONS.logo}</div>
            <div class="leading-tight">
              <div class="flex items-center gap-2">
                <span class="font-extrabold text-base tracking-tight">SiPaman</span>
                <span class="text-[10px] font-mono-code font-bold px-1.5 py-0.5 rounded bg-telkom-tint text-telkom border border-telkom/20 wf-badge">TAMU • FR09</span>
              </div>
              <p class="text-[11px] text-zinc-500 dark:text-zinc-400">Registrasi Mandiri Tanpa Akun Kampus</p>
            </div>
          </a>
          <div class="flex items-center gap-2">
            <a href="index.html" class="btn-press px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-xs font-semibold hover:border-telkom">Login Civitas</a>
            ${renderUtilityControls({ showReset: false })}
          </div>
        </header>

        <main class="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-6">
          <!-- Banner Privasi Data Minimal C07 / UU PDP -->
          <div class="mb-5 p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 flex items-start gap-3 text-xs text-blue-900 dark:text-blue-200 no-print">
            <div class="shrink-0 mt-0.5 text-blue-600 dark:text-blue-400">${ICONS.shield}</div>
            <div>
              <strong>Privasi Data Minimal (C07 / UU PDP No. 27 Tahun 2022):</strong>
              Sistem hanya menyimpan <strong>nomor plat kendaraan</strong> dan <strong>nomor HP aktif</strong>. Data tamu dihapus secara otomatis setelah masa berlaku QR sementara (1 hari / 24 jam) berakhir.
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <!-- Form Registrasi Tamu -->
            <div class="lg:col-span-6 surface-card p-5 sm:p-6 shadow-sm no-print">
              <div class="mb-4">
                <span class="text-[10px] font-mono-code font-bold uppercase tracking-wider text-telkom">Use Case Scenario #3</span>
                <h1 class="text-xl font-extrabold tracking-tight mt-0.5">Registrasi Kendaraan Tamu</h1>
                <p class="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Isi nomor plat dan nomor HP untuk menerbitkan QR sementara yang berlaku 1 hari dan terikat pada plat Anda.</p>
              </div>

              <form id="guest-form" class="space-y-3.5" novalidate>
                <div>
                  <label class="block text-xs font-bold mb-1.5" for="g-plate">Nomor Plat Kendaraan *</label>
                  <input id="g-plate" type="text" required placeholder="Contoh: L 7781 TMU"
                    class="tap-target w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated font-mono-code text-sm uppercase focus:outline-none focus:ring-2 focus:ring-telkom/25 focus:border-telkom" />
                </div>
                <div>
                  <label class="block text-xs font-bold mb-1.5" for="g-phone">Nomor HP Aktif *</label>
                  <input id="g-phone" type="tel" required placeholder="Contoh: 081234567890"
                    class="tap-target w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-telkom/25 focus:border-telkom" />
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label class="block text-xs font-bold mb-1.5" for="g-type">Jenis Kendaraan</label>
                    <select id="g-type" class="tap-target w-full px-3 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-sm">
                      <option value="Roda Dua">Roda Dua</option>
                      <option value="Roda Empat">Roda Empat</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-xs font-bold mb-1.5" for="g-purpose">Keperluan (Opsional)</label>
                    <input id="g-purpose" type="text" placeholder="Rapat / Seminar / Acara"
                      class="tap-target w-full px-3 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-sm" />
                  </div>
                </div>
                ${formError ? `<p class="text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 rounded-xl px-3 py-2">${escapeHtml(formError)}</p>` : ''}
                <button type="submit" class="btn-press tap-target w-full rounded-xl bg-telkom hover:bg-telkom-hover text-white text-sm font-bold shadow-sm">
                  Daftar &amp; Terbitkan QR Tamu
                </button>
              </form>

              <p class="text-[11px] text-zinc-500 dark:text-zinc-400 mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800 leading-relaxed">
                <strong>Catatan A3:</strong> Tamu mendadak (seperti ojek online atau kurir) yang tidak sempat mendaftar akan dibantu pencatatannya oleh Petugas Parkir di gerbang (FR10).
              </p>
            </div>

            <!-- Kartu QR Tiket Tamu -->
            <div class="lg:col-span-6 surface-card p-5 sm:p-6 shadow-sm">
              ${guest ? `
                <div class="flex items-center justify-between gap-2 pb-3 border-b border-zinc-200 dark:border-zinc-800 mb-4">
                  <div>
                    <h2 class="text-base font-extrabold">Tiket QR Tamu</h2>
                    <p class="text-[11px] text-zinc-500 dark:text-zinc-400">Tunjukkan di pemindai gerbang masuk &amp; keluar</p>
                  </div>
                  <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-bold wf-badge ${guest.kedaluwarsaSim ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900' : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900'}">
                    ${guest.kedaluwarsaSim ? ICONS.alert + ' Kedaluwarsa' : ICONS.check + ' Aktif (24 Jam)'}
                  </span>
                </div>

                <div class="rounded-2xl border-2 border-dashed ${guest.kedaluwarsaSim ? 'border-rose-300 dark:border-rose-800 opacity-60' : 'border-zinc-300 dark:border-zinc-700'} bg-zinc-50 dark:bg-surface-elevated p-5 text-center">
                  ${makeQrSvg(guest.qrTamu + ':' + guest.platNomor, 188)}
                  <p class="font-mono-code text-2xl font-extrabold tracking-widest mt-3">${escapeHtml(guest.platNomor)}</p>
                  <p class="font-mono-code text-xs font-bold text-telkom mt-1">${escapeHtml(guest.qrTamu)}</p>
                  <p class="text-xs text-zinc-500 dark:text-zinc-400 mt-1">${escapeHtml(guest.jenisKendaraan)} • ${escapeHtml(guest.keperluan || 'Kunjungan Kampus')}</p>
                </div>

                <div class="grid grid-cols-2 gap-3 mt-4 text-xs">
                  <div class="surface-soft rounded-xl p-3">
                    <p class="text-[10px] uppercase font-bold text-zinc-400">Diterbitkan</p>
                    <p class="font-mono-code font-semibold mt-0.5">${escapeHtml(SiPamanStore.formatDateTimeWIB(guest.dibuatPada))}</p>
                  </div>
                  <div class="surface-soft rounded-xl p-3">
                    <p class="text-[10px] uppercase font-bold text-zinc-400">Hapus Otomatis (C07)</p>
                    <p class="font-mono-code font-semibold mt-0.5 ${guest.kedaluwarsaSim ? 'text-rose-600' : ''}">${escapeHtml(SiPamanStore.formatDateTimeWIB(guest.kedaluwarsaPada))}</p>
                  </div>
                </div>

                <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 no-print">
                  <button type="button" id="btn-print-ticket" class="btn-press tap-target rounded-xl bg-ink dark:bg-zinc-100 dark:text-ink text-white text-xs font-bold inline-flex items-center justify-center gap-1.5">
                    ${ICONS.download}<span>Cetak / Simpan PDF</span>
                  </button>
                  <button type="button" id="btn-guest-exp" class="btn-press tap-target rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-xs font-bold">
                    ${guest.kedaluwarsaSim ? 'Aktifkan Kembali / Daftar Ulang' : 'Simulasi QR Kedaluwarsa (A4)'}
                  </button>
                </div>

                ${guest.kedaluwarsaSim ? `
                  <div class="mt-3 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-300 flex items-start gap-2">
                    ${ICONS.alert}
                    <span><strong>A4 — QR Kedaluwarsa:</strong> Gerbang akan menolak QR ini saat dipindai. Tamu harus melakukan registrasi ulang agar memperoleh QR baru.</span>
                  </div>
                ` : ''}

                ${db.guests.length > 1 ? `
                  <div class="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800 no-print">
                    <p class="text-[10px] font-bold uppercase text-zinc-400 mb-2">QR Tamu Lainnya yang Tercatat (${db.guests.length})</p>
                    <div class="flex flex-wrap gap-1.5">
                      ${db.guests.map(item => `
                        <button type="button" data-pick-guest="${escapeHtml(item.qrTamu)}" class="px-2.5 py-1 rounded-lg font-mono-code text-[11px] font-bold border ${item.qrTamu === guest.qrTamu ? 'bg-telkom text-white border-telkom' : 'border-zinc-200 dark:border-zinc-700 hover:border-telkom'}">
                          ${escapeHtml(item.platNomor)}
                        </button>
                      `).join('')}
                    </div>
                  </div>
                ` : ''}
              ` : `
                <div class="py-16 text-center text-zinc-500 dark:text-zinc-400">
                  <div class="w-14 h-14 rounded-2xl bg-zinc-100 dark:bg-surface-elevated flex items-center justify-center mx-auto mb-3">${ICONS.qr}</div>
                  <p class="text-sm font-bold text-zinc-700 dark:text-zinc-300">Belum Ada QR Tamu Aktif</p>
                  <p class="text-xs mt-1">Isi formulir di sebelah kiri untuk menerbitkan QR kunjungan sementara 1 hari.</p>
                </div>
              `}
            </div>
          </div>
        </main>

        <footer class="max-w-5xl w-full mx-auto px-4 sm:px-6 py-4 text-[11px] text-zinc-500 dark:text-zinc-400 flex flex-wrap justify-between gap-2 no-print">
          <span><strong>SiPaman</strong> • Telkom University Surabaya</span>
          <span>Data tersinkron langsung ke gerbang Petugas Parkir</span>
        </footer>
      </div>
    `;

    document.getElementById('guest-form').onsubmit = (e) => {
      e.preventDefault();
      const plate = SiPamanStore.normalizePlate(document.getElementById('g-plate').value);
      const phoneRaw = document.getElementById('g-phone').value.trim();
      const phoneDigits = phoneRaw.replace(/\D/g, '');
      const type = document.getElementById('g-type').value;
      const purpose = document.getElementById('g-purpose').value.trim() || 'Kunjungan Kampus';

      // Validasi A1 Scenario #3
      const plateValid = /^[A-Z]{1,2}\s?\d{1,4}\s?[A-Z]{0,3}$/.test(plate) && plate.length >= 5;
      if (!plateValid) {
        formError = 'Format nomor plat tidak valid. Contoh benar: L 7781 TMU (Scenario #3 A1).';
        render();
        return;
      }
      if (phoneDigits.length < 9 || phoneDigits.length > 15) {
        formError = 'Nomor HP aktif tidak valid (harus 9–15 digit angka, Scenario #3 A1).';
        render();
        return;
      }
      formError = '';

      const curDb = SiPamanStore.loadDb();
      // Cek duplikasi A2 Scenario #3
      const existing = curDb.guests.find(g => SiPamanStore.normalizePlate(g.platNomor) === plate && !g.kedaluwarsaSim);
      if (existing) {
        activeToken = existing.qrTamu;
        showToast(`Plat ${plate} sudah memiliki QR aktif hari ini — tidak dibuat ganda (A2).`, 'warning');
        render();
        return;
      }

      const now = new Date();
      const exp = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      const newTok = SiPamanStore.genToken('TMU');
      curDb.guests.unshift({
        idTamu: SiPamanStore.genId('TMU'),
        platNomor: plate,
        noHp: phoneRaw,
        jenisKendaraan: type,
        keperluan: purpose,
        qrTamu: newTok,
        dibuatPada: now.toISOString(),
        kedaluwarsaPada: exp.toISOString(),
        statusAktif: true,
        kedaluwarsaSim: false,
        mendadak: false
      });
      SiPamanStore.saveDb(curDb);
      activeToken = newTok;
      showToast(`QR Tamu ${newTok} berhasil diterbitkan untuk ${plate}!`, 'success');
      render();
    };

    const printBtn = document.getElementById('btn-print-ticket');
    if (printBtn) printBtn.onclick = () => window.print();

    const expBtn = document.getElementById('btn-guest-exp');
    if (expBtn && guest) {
      expBtn.onclick = () => {
        const curDb = SiPamanStore.loadDb();
        const target = curDb.guests.find(x => x.qrTamu === guest.qrTamu);
        if (!target) return;
        if (target.kedaluwarsaSim) {
          target.kedaluwarsaSim = false;
          target.qrTamu = SiPamanStore.genToken('TMU');
          target.dibuatPada = new Date().toISOString();
          target.kedaluwarsaPada = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
          activeToken = target.qrTamu;
          showToast('Registrasi ulang berhasil! QR Tamu baru aktif 24 jam.', 'success');
        } else {
          target.kedaluwarsaSim = true;
          showToast('Simulasi QR Kedaluwarsa (A4) aktif — coba uji di Petugas Gate.', 'warning');
        }
        SiPamanStore.saveDb(curDb);
        render();
      };
    }

    document.querySelectorAll('[data-pick-guest]').forEach(b => {
      b.onclick = () => { activeToken = b.dataset.pickGuest; render(); };
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindGlobalControls(render);
    window.addEventListener('storage', (e) => { if (e.key === SiPamanStore.DB_KEY) render(); });
    render();
  });
})();
