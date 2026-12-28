// =========================================================================
// Halaman: admin-login.html — Login Portal Internal (Petugas, Admin, Pimpinan)
// =========================================================================
(function () {
  const { escapeHtml, ICONS, showToast, renderUtilityControls, bindGlobalControls } = SiPamanUI;

  function render() {
    const app = document.getElementById('app');
    const session = SiPamanStore.getSession();
    const params = new URLSearchParams(window.location.search);
    const reason = params.get('reason');
    const internalRoles = ['petugas', 'admin', 'pimpinan'];

    const bannerHtml = reason === 'auth'
      ? `<div class="mb-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 font-semibold flex items-center gap-2">${ICONS.lock}<span>Halaman internal memerlukan autentikasi Petugas / Admin / Pimpinan (FR04).</span></div>`
      : reason === 'logout'
      ? `<div class="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 font-semibold flex items-center gap-2">${ICONS.check}<span>Sesi portal internal telah ditutup dengan aman.</span></div>`
      : '';

    const activeInternalCard = session && internalRoles.includes(session.peran)
      ? `<div class="mb-4 p-3.5 rounded-xl bg-zinc-100 dark:bg-surface-elevated border border-zinc-300 dark:border-zinc-700 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <p class="font-bold">Sesi Aktif: ${escapeHtml(session.nama)}</p>
            <p class="text-zinc-500 dark:text-zinc-400">${escapeHtml(SiPamanStore.ROLE_LABELS[session.peran])}</p>
          </div>
          <div class="flex items-center gap-2">
            <a href="${SiPamanStore.ROLE_HOME[session.peran]}" class="btn-press px-3 py-1.5 rounded-lg bg-ink dark:bg-telkom text-white font-bold">Lanjutkan</a>
            <button type="button" data-action="logout" class="btn-press px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 font-semibold">Keluar</button>
          </div>
        </div>`
      : '';

    app.innerHTML = `
      <div class="telkom-accent-bar"></div>
      <div class="flex-1 flex flex-col justify-between dot-pattern-light">
        <header class="max-w-6xl w-full mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
          <a href="admin-login.html" class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-ink dark:bg-telkom text-white flex items-center justify-center border border-telkom/40">
              ${ICONS.shield}
            </div>
            <div class="leading-tight">
              <div class="flex items-center gap-2">
                <span class="font-extrabold text-base tracking-tight">SiPaman</span>
                <span class="text-[10px] font-mono-code font-bold px-1.5 py-0.5 rounded bg-ink text-white dark:bg-zinc-800 wf-badge">INTERNAL</span>
              </div>
              <p class="text-[11px] text-zinc-500 dark:text-zinc-400">Operasional Gerbang &amp; Manajemen Parkir</p>
            </div>
          </a>
          <div class="flex items-center gap-2">
            <a href="index.html" class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-xs font-semibold hover:border-telkom transition">
              Portal Pengguna
            </a>
            ${renderUtilityControls({ showReset: false })}
          </div>
        </header>

        <main class="flex-1 flex items-center justify-center px-4 sm:px-6 py-4 sm:py-8">
          <div class="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 surface-card shadow-xl overflow-hidden fade-in">
            <!-- Panel Kiri: Charcoal Gelap + Garis Aksen Telkom Crimson -->
            <div class="lg:col-span-5 bg-ink text-white p-7 sm:p-9 relative overflow-hidden flex flex-col justify-between">
              <div class="h-1 w-16 rounded-full bg-telkom mb-5"></div>
              <div class="absolute inset-0 dot-pattern opacity-35 pointer-events-none"></div>
              <div class="relative z-10 flex-1">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-telkom/25 border border-telkom/50 text-[10px] font-bold uppercase tracking-wider text-rose-200 mb-4 wf-badge">
                  Akses Terbatas • FR04 &amp; NFR02
                </span>
                <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                  Portal Internal Pengelola &amp; Petugas Gate
                </h1>
                <p class="text-sm text-zinc-300 mt-3 leading-relaxed">
                  Setiap akun otomatis diarahkan hanya ke ruang kerja sesuai perannya masing-masing setelah login terverifikasi.
                </p>

                <div class="mt-7 space-y-3 text-xs">
                  <div class="p-3 rounded-xl bg-white/5 border border-white/10">
                    <p class="font-bold text-white">Petugas Parkir</p>
                    <p class="text-zinc-400 mt-0.5">ANPR &amp; koreksi plat (FR13), catat manual (FR10), verifikasi anomali (FR16).</p>
                  </div>
                  <div class="p-3 rounded-xl bg-white/5 border border-white/10">
                    <p class="font-bold text-white">Admin Pengelola Parkir</p>
                    <p class="text-zinc-400 mt-0.5">Konfigurasi area (FR11), data pengguna/kendaraan (FR05), laporan &amp; prediksi (FR12, FR17).</p>
                  </div>
                  <div class="p-3 rounded-xl bg-white/5 border border-white/10">
                    <p class="font-bold text-white">Pimpinan / Manajemen</p>
                    <p class="text-zinc-400 mt-0.5">Laporan rekapitulasi eksekutif mode hanya-lihat / Read-Only (FR12).</p>
                  </div>
                </div>
              </div>
              <p class="relative z-10 text-[10px] text-zinc-400 mt-6 pt-4 border-t border-white/10">
                Sistem akan menyimpan antrean transaksi sementara bila koneksi gerbang terputus (NFR04).
              </p>
            </div>

            <!-- Panel Kanan: Form Login Internal -->
            <div class="lg:col-span-7 p-6 sm:p-9">
              ${bannerHtml}
              ${activeInternalCard}

              <h2 class="text-xl font-extrabold tracking-tight">Masuk Portal Internal</h2>
              <p class="text-xs text-zinc-500 dark:text-zinc-400 mt-1 mb-5">Masukkan kredensial petugas, admin pengelola, atau pimpinan kampus.</p>

              <form id="form-internal-login" class="space-y-4">
                <div>
                  <label class="block text-xs font-bold mb-1.5" for="int-email">Email / ID Petugas</label>
                  <input id="int-email" type="text" required autocomplete="username" placeholder="Contoh: admin@telkomuniversity.ac.id"
                    class="tap-target w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-sm focus:outline-none focus:ring-2 focus:ring-telkom/25 focus:border-telkom" />
                </div>
                <div>
                  <label class="block text-xs font-bold mb-1.5" for="int-pass">Kata Sandi</label>
                  <input id="int-pass" type="password" required autocomplete="current-password" placeholder="Masukkan kata sandi internal"
                    class="tap-target w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-sm focus:outline-none focus:ring-2 focus:ring-telkom/25 focus:border-telkom" />
                </div>
                <p id="int-err" class="hidden text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded-xl px-3 py-2"></p>
                <button type="submit" class="btn-press tap-target w-full rounded-xl bg-ink hover:bg-ink-soft dark:bg-telkom dark:hover:bg-telkom-hover text-white text-sm font-bold shadow-sm">
                  Masuk ke Ruang Kerja Internal
                </button>
              </form>

              <!-- Pintas Demo Peran Internal -->
              <div class="mt-6 pt-5 border-t border-zinc-200 dark:border-zinc-800">
                <p class="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-3">Akun Demo Pengujian per Peran (1-Klik Masuk)</p>
                <div class="space-y-2">
                  ${[
                    { email: 'petugas@telkomuniversity.ac.id', pass: 'petugas123', role: 'Petugas Parkir', name: 'Andi Oli Samping (PTG-001)', desc: 'ANPR, Buka/Tahan Palang, Manual & Anomali', badge: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-900' },
                    { email: 'admin@telkomuniversity.ac.id', pass: 'admin123', role: 'Admin Pengelola', name: 'Rhei karburator (ADM-001)', desc: 'CRUD Area, Pengguna, Laporan CSV & Prediksi', badge: 'bg-telkom-tint text-telkom border-telkom/25 dark:bg-telkom/20 dark:text-rose-300' },
                    { email: 'pimpinan@telkomuniversity.ac.id', pass: 'pimpinan123', role: 'Pimpinan', name: 'Prof. Syahrul ganteng', desc: 'Rekapitulasi Eksekutif (Read-Only)', badge: 'bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700' }
                  ].map(a => `
                    <button type="button" data-demo-email="${a.email}" data-demo-pass="${a.pass}"
                      class="btn-press w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-surface-elevated hover:border-telkom text-left flex flex-wrap items-center justify-between gap-2 transition">
                      <div>
                        <p class="text-xs font-bold">${a.role} — <span class="font-normal text-zinc-500 dark:text-zinc-400">${a.name}</span></p>
                        <p class="text-[11px] text-zinc-500 dark:text-zinc-400">${a.desc}</p>
                      </div>
                      <span class="px-2 py-0.5 rounded-full border text-[10px] font-mono-code font-bold wf-badge ${a.badge}">${a.pass}</span>
                    </button>
                  `).join('')}
                </div>
              </div>

              <div class="mt-6 pt-4 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                <span>Mahasiswa, Dosen, Tendik, atau Tamu?</span>
                <a href="index.html" class="font-bold text-telkom hover:underline underline-offset-4">&larr; Kembali ke Portal Pengguna</a>
              </div>
            </div>
          </div>
        </main>

        <footer class="max-w-6xl w-full mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
          <span><strong>SiPaman Internal</strong> • SKPL-001 Rev.000 • Telkom University Surabaya</span>
          <a href="dppl-skpl.html" class="hover:text-telkom underline underline-offset-2">Matriks SKPL-001</a>
        </footer>
      </div>
    `;

    document.getElementById('form-internal-login').onsubmit = (e) => {
      e.preventDefault();
      const email = document.getElementById('int-email').value.trim();
      const pass = document.getElementById('int-pass').value;
      const err = document.getElementById('int-err');
      const res = SiPamanStore.authenticate(email, pass, internalRoles);
      if (!res.ok) {
        err.textContent = res.message;
        err.classList.remove('hidden');
        return;
      }
      window.location.href = SiPamanStore.ROLE_HOME[res.session.peran];
    };

    document.querySelectorAll('[data-demo-email]').forEach(btn => {
      btn.onclick = () => {
        const res = SiPamanStore.authenticate(btn.dataset.demoEmail, btn.dataset.demoPass, internalRoles);
        if (res.ok) {
          showToast(`Masuk sebagai ${SiPamanStore.ROLE_LABELS[res.session.peran]}`, 'success');
          window.location.href = SiPamanStore.ROLE_HOME[res.session.peran];
        }
      };
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindGlobalControls();
    render();
  });
})();
