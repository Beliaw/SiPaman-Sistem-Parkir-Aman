// =========================================================================
// Halaman: index.html — Login & Registrasi Civitas Akademika (FR04, FR05)
// Beserta akses publik ke halaman Registrasi Tamu (FR09) & Portal Internal
// =========================================================================
(function () {
  const { escapeHtml, ICONS, showToast, openModal, closeModal, renderUtilityControls, bindGlobalControls } = SiPamanUI;
  let activeMode = 'login'; // 'login' | 'register'

  function render() {
    const app = document.getElementById('app');
    const session = SiPamanStore.getSession();
    const params = new URLSearchParams(window.location.search);
    const reason = params.get('reason');

    const bannerHtml = reason === 'auth'
      ? `<div class="mb-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 font-semibold flex items-center gap-2">${ICONS.lock}<span>Silakan masuk terlebih dahulu untuk mengakses portal Civitas Akademika (FR04).</span></div>`
      : reason === 'logout'
      ? `<div class="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 font-semibold flex items-center gap-2">${ICONS.check}<span>Anda telah berhasil keluar dari sesi SiPaman.</span></div>`
      : '';

    const activeSessionCard = session && session.peran === 'civitas'
      ? `<div class="mb-4 p-3.5 rounded-xl bg-telkom-tint dark:bg-telkom/15 border border-telkom/25 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <p class="font-bold text-telkom">Sesi Aktif: ${escapeHtml(session.nama)}</p>
            <p class="text-zinc-600 dark:text-zinc-300">${escapeHtml(session.kategori || 'Civitas Akademika')}</p>
          </div>
          <div class="flex items-center gap-2">
            <a href="civitas.html" class="btn-press px-3 py-1.5 rounded-lg bg-telkom text-white font-bold">Buka Dashboard</a>
            <button type="button" data-action="logout" class="btn-press px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 font-semibold">Keluar</button>
          </div>
        </div>`
      : '';

    app.innerHTML = `
      <div class="telkom-accent-bar"></div>
      <div class="flex-1 flex flex-col justify-between dot-pattern-light">
        <!-- Top Minimal Header -->
        <header class="max-w-6xl w-full mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
          <a href="index.html" class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-telkom text-white flex items-center justify-center shadow-sm">
              ${ICONS.logo}
            </div>
            <div class="leading-tight">
              <div class="flex items-center gap-2">
                <span class="font-extrabold text-base tracking-tight">SiPaman</span>
                <span class="hidden sm:inline-block text-[10px] font-mono-code font-bold px-1.5 py-0.5 rounded bg-telkom-tint text-telkom border border-telkom/20 wf-badge">Telkom Univ. Surabaya</span>
              </div>
              <p class="text-[11px] text-zinc-500 dark:text-zinc-400">Sistem Parkir Mahasiswa Aman</p>
            </div>
          </a>
          <div class="flex items-center gap-2">
            <a href="admin-login.html" class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-xs font-semibold hover:border-ink dark:hover:border-zinc-500 transition">
              ${ICONS.shield}<span>Portal Internal</span>
            </a>
            ${renderUtilityControls({ showReset: false })}
          </div>
        </header>

        <!-- Main Split Auth Card -->
        <main class="flex-1 flex items-center justify-center px-4 sm:px-6 py-4 sm:py-8">
          <div class="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 surface-card shadow-xl overflow-hidden fade-in">
            <!-- Panel Kiri: Identitas Telkom Crimson -->
            <div class="lg:col-span-5 bg-telkom text-white p-7 sm:p-9 relative overflow-hidden flex flex-col justify-between">
              <div class="absolute inset-0 dot-pattern pointer-events-none opacity-80"></div>
              <div class="absolute -bottom-24 -right-24 w-64 h-64 rounded-full bg-white/10 pointer-events-none"></div>
              <div class="relative z-10">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 border border-white/25 text-[10px] font-bold uppercase tracking-wider mb-5 wf-badge">
                  Portal Pengguna • SKPL-001 Rev.000
                </span>
                <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                  Parkir kampus lebih tertib, cepat, dan aman.
                </h1>
                <p class="text-sm text-white/85 mt-3 leading-relaxed">
                  Satu akses untuk KTM Digital ber-QR dinamis, pemantauan slot real-time, rekomendasi lokasi terdekat, dan prediksi kepadatan parkir.
                </p>

                <div class="mt-7 space-y-3 text-xs">
                  <div class="flex items-start gap-2.5">
                    <div class="w-5 h-5 rounded-md bg-white/15 flex items-center justify-center shrink-0 mt-0.5">${ICONS.check}</div>
                    <div><strong>Akses Otomatis ANPR</strong> — Masuk &amp; keluar tanpa antre panjang bagi kendaraan terdaftar (FR08).</div>
                  </div>
                  <div class="flex items-start gap-2.5">
                    <div class="w-5 h-5 rounded-md bg-white/15 flex items-center justify-center shrink-0 mt-0.5">${ICONS.check}</div>
                    <div><strong>QR Dinamis 60 Detik</strong> — Terintegrasi identitas KTM Digital kampus (NFR02, C06).</div>
                  </div>
                  <div class="flex items-start gap-2.5">
                    <div class="w-5 h-5 rounded-md bg-white/15 flex items-center justify-center shrink-0 mt-0.5">${ICONS.check}</div>
                    <div><strong>Operasional 06.00 – 22.00 WIB</strong> — Patuh UU PDP No. 27/2022 (NFR03, C03).</div>
                  </div>
                </div>
              </div>

              <div class="relative z-10 mt-8 pt-5 border-t border-white/20">
                <p class="text-[11px] font-semibold text-white/90 mb-2">Pengunjung tanpa akun kampus?</p>
                <a href="tamu.html" class="btn-press tap-target w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white text-telkom hover:bg-zinc-100 text-xs font-extrabold shadow-sm">
                  ${ICONS.qr}
                  <span>Daftar sebagai Tamu (QR 1 Hari)</span>
                </a>
                <p class="text-[10px] text-white/75 mt-2">Tidak perlu login. Hanya plat nomor &amp; nomor HP (FR09, C07).</p>
              </div>
            </div>

            <!-- Panel Kanan: Form Login / Registrasi Civitas -->
            <div class="lg:col-span-7 p-6 sm:p-9">
              ${bannerHtml}
              ${activeSessionCard}

              <!-- Segmented Tabs: Masuk vs Daftar Baru -->
              <div class="flex p-1 rounded-xl bg-zinc-100 dark:bg-surface-elevated border border-zinc-200 dark:border-zinc-800 mb-6">
                <button type="button" data-auth-mode="login" class="btn-press flex-1 py-2 rounded-lg text-xs font-bold ${activeMode === 'login' ? 'bg-white dark:bg-surface-dark text-ink dark:text-white shadow-sm' : 'text-zinc-500 dark:text-zinc-400'}">
                  Masuk Civitas
                </button>
                <button type="button" data-auth-mode="register" class="btn-press flex-1 py-2 rounded-lg text-xs font-bold ${activeMode === 'register' ? 'bg-white dark:bg-surface-dark text-ink dark:text-white shadow-sm' : 'text-zinc-500 dark:text-zinc-400'}">
                  Daftar Akun Baru (FR05)
                </button>
              </div>

              ${activeMode === 'login' ? `
                <div>
                  <h2 class="text-xl font-extrabold tracking-tight">Masuk ke SiPaman</h2>
                  <p class="text-xs text-zinc-500 dark:text-zinc-400 mt-1 mb-5">Gunakan NIM, NIP, atau email kampus (@telkomuniversity.ac.id).</p>
                  <form id="form-civ-login" class="space-y-4">
                    <div>
                      <label class="block text-xs font-bold mb-1.5" for="civ-identifier">NIM / NIP / Email Kampus</label>
                      <input id="civ-identifier" type="text" required autocomplete="username" placeholder="Contoh: 108072500101"
                        class="tap-target w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-sm focus:outline-none focus:ring-2 focus:ring-telkom/25 focus:border-telkom" />
                    </div>
                    <div>
                      <label class="block text-xs font-bold mb-1.5" for="civ-password">Kata Sandi</label>
                      <input id="civ-password" type="password" required autocomplete="current-password" placeholder="Masukkan kata sandi"
                        class="tap-target w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-sm focus:outline-none focus:ring-2 focus:ring-telkom/25 focus:border-telkom" />
                    </div>
                    <p id="login-err" class="hidden text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded-xl px-3 py-2"></p>
                    <button type="submit" class="btn-press tap-target w-full rounded-xl bg-telkom hover:bg-telkom-hover text-white text-sm font-bold shadow-sm">
                      Masuk ke Dashboard Civitas
                    </button>
                  </form>

                  <!-- Akun Demo Pengujian -->
                  <div class="mt-6 pt-5 border-t border-zinc-200 dark:border-zinc-800">
                    <div class="flex items-center justify-between mb-2.5">
                      <p class="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Akun Demo Civitas (Klik untuk Isi)</p>
                      <span class="font-mono-code text-[10px] text-zinc-400">Sandi: sipaman123</span>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      ${[
                        ['108072500101', 'Rohman roamer', 'Mahasiswa • L 4521 AB'],
                        ['198504120023', 'Dr. Axel midlane', 'Dosen • L 1042 M'],
                        ['199208150041', 'Fitrah jungle', 'Tendik • L 1284 CD']
                      ].map(([id, nama, sub]) => `
                        <button type="button" data-quick-id="${id}" class="btn-press p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-surface-elevated hover:border-telkom text-left transition">
                          <p class="text-xs font-bold truncate">${nama}</p>
                          <p class="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">${sub}</p>
                        </button>
                      `).join('')}
                    </div>
                  </div>
                </div>
              ` : `
                <div>
                  <h2 class="text-xl font-extrabold tracking-tight">Registrasi Civitas &amp; Kendaraan</h2>
                  <p class="text-xs text-zinc-500 dark:text-zinc-400 mt-1 mb-4">Daftarkan data diri dan kendaraan pertama Anda untuk akses parkir kampus (FR05).</p>
                  <form id="form-civ-register" class="space-y-3">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label class="block text-xs font-bold mb-1">Nama Lengkap *</label>
                        <input id="reg-nama" required placeholder="Nama sesuai KTM" class="w-full px-3 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-sm focus:outline-none focus:border-telkom" />
                      </div>
                      <div>
                        <label class="block text-xs font-bold mb-1">Kategori *</label>
                        <select id="reg-kategori" class="w-full px-3 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-sm">
                          <option value="Mahasiswa">Mahasiswa</option>
                          <option value="Dosen">Dosen</option>
                          <option value="Tendik">Tendik</option>
                        </select>
                      </div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label class="block text-xs font-bold mb-1">NIM / NIP *</label>
                        <input id="reg-nim" required placeholder="Contoh: 108072500399" class="w-full px-3 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-sm font-mono-code focus:outline-none focus:border-telkom" />
                      </div>
                      <div>
                        <label class="block text-xs font-bold mb-1">Email Kampus *</label>
                        <input id="reg-email" type="email" required placeholder="nama@student.telkomuniversity.ac.id" class="w-full px-3 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-sm focus:outline-none focus:border-telkom" />
                      </div>
                    </div>
                    <div>
                      <label class="block text-xs font-bold mb-1">Kata Sandi * (akan di-hash, NFR02)</label>
                      <input id="reg-pass" type="password" required minlength="6" placeholder="Minimal 6 karakter" class="w-full px-3 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-sm focus:outline-none focus:border-telkom" />
                    </div>
                    <div class="pt-2 border-t border-zinc-200 dark:border-zinc-800">
                      <p class="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Data Kendaraan Utama</p>
                      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <input id="reg-plate" required placeholder="Plat: L 1234 XX" class="px-3 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-sm font-mono-code uppercase" />
                        <select id="reg-type" class="px-3 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-sm">
                          <option value="Roda Dua">Roda Dua</option>
                          <option value="Roda Empat">Roda Empat</option>
                        </select>
                        <input id="reg-color" required placeholder="Warna" class="px-3 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-sm" />
                      </div>
                    </div>
                    <p id="reg-err" class="hidden text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded-xl px-3 py-2"></p>
                    <button type="submit" class="btn-press tap-target w-full rounded-xl bg-telkom hover:bg-telkom-hover text-white text-sm font-bold shadow-sm">
                      Daftar &amp; Masuk Sekarang
                    </button>
                  </form>
                </div>
              `}

              <div class="mt-6 pt-4 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                <span>Petugas, Admin, atau Pimpinan?</span>
                <a href="admin-login.html" class="font-bold text-ink dark:text-zinc-200 hover:text-telkom underline underline-offset-4">Masuk Portal Internal &rarr;</a>
              </div>
            </div>
          </div>
        </main>

        <!-- Footer -->
        <footer class="max-w-6xl w-full mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
          <span><strong>SiPaman</strong> • Tim Telur23K1Kilo • S1 Informatika Telkom University Surabaya</span>
          <div class="flex items-center gap-3">
            <span>Tanpa pembayaran/tarif</span>
            <a href="dppl-skpl.html" class="hover:text-telkom underline underline-offset-2">Matriks SKPL-001</a>
          </div>
        </footer>
      </div>
    `;

    // Mode switch
    document.querySelectorAll('[data-auth-mode]').forEach(btn => {
      btn.onclick = () => { activeMode = btn.dataset.authMode; render(); };
    });

    // Quick demo fill
    document.querySelectorAll('[data-quick-id]').forEach(btn => {
      btn.onclick = () => {
        const res = SiPamanStore.authenticate(btn.dataset.quickId, 'sipaman123', ['civitas']);
        if (res.ok) {
          showToast(`Selamat datang, ${res.session.nama}!`, 'success');
          window.location.href = 'civitas.html';
        }
      };
    });

    // Form login
    const loginForm = document.getElementById('form-civ-login');
    if (loginForm) {
      loginForm.onsubmit = (e) => {
        e.preventDefault();
        const idVal = document.getElementById('civ-identifier').value.trim();
        const passVal = document.getElementById('civ-password').value;
        const err = document.getElementById('login-err');
        const res = SiPamanStore.authenticate(idVal, passVal, ['civitas']);
        if (!res.ok) {
          err.textContent = res.message + ' (Jika Anda Petugas/Admin/Pimpinan, gunakan Portal Internal.)';
          err.classList.remove('hidden');
          return;
        }
        window.location.href = 'civitas.html';
      };
    }

    // Form register (FR05)
    const regForm = document.getElementById('form-civ-register');
    if (regForm) {
      regForm.onsubmit = (e) => {
        e.preventDefault();
        const err = document.getElementById('reg-err');
        const db = SiPamanStore.loadDb();
        const nama = document.getElementById('reg-nama').value.trim();
        const kategori = document.getElementById('reg-kategori').value;
        const nimNip = document.getElementById('reg-nim').value.trim();
        const email = document.getElementById('reg-email').value.trim().toLowerCase();
        const pass = document.getElementById('reg-pass').value;
        const platNomor = SiPamanStore.normalizePlate(document.getElementById('reg-plate').value);
        const jenis = document.getElementById('reg-type').value;
        const warna = document.getElementById('reg-color').value.trim();

        if (platNomor.length < 5) {
          err.textContent = 'Format plat nomor minimal 5 karakter (contoh: L 1234 XX).';
          err.classList.remove('hidden');
          return;
        }
        if (db.users.some(u => u.email.toLowerCase() === email || (u.nimNip && u.nimNip === nimNip))) {
          err.textContent = 'Email atau NIM/NIP sudah terdaftar di sistem.';
          err.classList.remove('hidden');
          return;
        }
        if (SiPamanStore.findVehicleByPlate(db, platNomor)) {
          err.textContent = `Nomor plat ${platNomor} sudah terdaftar pada akun lain.`;
          err.classList.remove('hidden');
          return;
        }

        const newUser = {
          idPengguna: SiPamanStore.genId('USR-CIV'),
          nama,
          email,
          nimNip,
          kategori,
          peran: 'civitas',
          passwordHash: SiPamanStore.hashPasswordSync(pass),
          statusAkun: 'AKTIF'
        };
        const newVeh = {
          idKendaraan: SiPamanStore.genId('KND'),
          idPengguna: newUser.idPengguna,
          platNomor,
          jenis,
          warna
        };
        db.users.push(newUser);
        db.vehicles.push(newVeh);
        SiPamanStore.saveDb(db);
        SiPamanStore.setSession(newUser);
        showToast('Akun & kendaraan berhasil didaftarkan! Mengarahkan...', 'success');
        setTimeout(() => { window.location.href = 'civitas.html'; }, 400);
      };
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindGlobalControls();
    render();
  });
})();
