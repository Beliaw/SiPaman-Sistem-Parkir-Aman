// =========================================================================
// Halaman: dppl-skpl.html — Dokumentasi Matriks Keterlacakan SKPL-001 Rev.000
// Terpisah dari antarmuka pengguna operasional agar sesuai arsitektur SRS
// =========================================================================
(function () {
  const { ICONS, renderUtilityControls, bindGlobalControls } = SiPamanUI;

  const matrix = [
    ['FR01', 'Masuk Area Parkir', 'Must-be', 'petugas.html', 'Simulator Masuk ANPR / QR / Tamu + palang SVG'],
    ['FR02', 'Keluar Area Parkir', 'Must-be', 'petugas.html', 'Simulator Keluar Normal menutup transaksi'],
    ['FR03', 'Perbarui Slot Otomatis', 'Must-be', 'store.js → civitas/admin/pimpinan', 'Sinkronisasi real-time via localStorage + event storage'],
    ['FR04', 'Autentikasi & Otorisasi RBAC', 'Must-be', 'index.html, admin-login.html, guard.js', 'Login terpisah + proteksi 5 peran + layar 403'],
    ['FR05', 'Registrasi Pengguna & Kendaraan', 'Must-be', 'index.html, civitas.html, admin.html', 'Daftar baru, CRUD kendaraan 1..*, CRUD civitas admin'],
    ['FR06', 'Tampilkan QR Dinamis', 'One-dimensional', 'civitas.html', 'KTM Digital rotasi otomatis tiap 60 detik + modal scan terang'],
    ['FR07', 'Validasi QR Dinamis', 'One-dimensional', 'petugas.html', 'Uji QR valid & penolakan QR invalid/kedaluwarsa'],
    ['FR08', 'Cocokkan Plat Otomatis (ANPR)', 'Must-be', 'petugas.html', 'Pencocokan otomatis kendaraan terdaftar + buka palang'],
    ['FR09', 'Registrasi & QR Tamu Sementara', 'Must-be', 'tamu.html', 'Akses publik tanpa akun, valid 1 hari, cek duplikasi A2'],
    ['FR10', 'Catat Parkir Manual', 'Must-be', 'petugas.html', 'Tamu mendadak/kurir & civitas gagal scan (A3) berlabel manual'],
    ['FR11', 'Konfigurasi Area Parkir', 'Must-be', 'admin.html', 'Tambah/Edit/Aktif-Nonaktif area + riwayat perubahan'],
    ['FR12', 'Riwayat & Laporan Parkir', 'Must-be', 'civitas.html, admin.html, pimpinan.html', 'Filter harian/mingguan/bulanan + ekspor CSV'],
    ['FR13', 'Monitor Kamera ANPR', 'One-dimensional', 'petugas.html', 'Resolusi >=2 MP, kondisi cahaya C05, koreksi plat A4'],
    ['FR14', 'Informasi Slot Real-Time', 'One-dimensional', 'civitas.html, admin.html', 'Status Tersedia / Hampir Penuh / Penuh tersinkron'],
    ['FR15', 'Rekomendasi Slot Terdekat', 'Attractive', 'civitas.html', 'Ranking jarak ke 5 gedung kampus + saran kode slot'],
    ['FR16', 'Notifikasi Anomali', 'One-dimensional', 'petugas.html, admin.html', 'Tahan palang vs Overstay hanya notif + eskalasi insiden'],
    ['FR17', 'Prediksi Kepadatan Parkir', 'Attractive', 'civitas.html, admin.html', 'Grafik prediksi okupansi per area/hari jam 06.00–22.00 WIB']
  ];

  const classes = [
    'Pengguna', 'CivitasAkademik', 'Tamu', 'PetugasParkir', 'AdminPengelola', 'Pimpinan',
    'Kendaraan', 'AreaParkir', 'TransaksiParkir', 'QRCode', 'AnomaliNotifikasi', 'LaporanParkir', 'RiwayatKonfigurasi'
  ];

  function render() {
    document.getElementById('app').innerHTML = `
      <div class="telkom-accent-bar"></div>
      <header class="sticky top-0 z-40 bg-white/95 dark:bg-surface-dark/95 backdrop-blur border-b border-zinc-200 dark:border-zinc-800 no-print">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-telkom text-white flex items-center justify-center">${ICONS.file}</div>
            <div class="leading-tight">
              <p class="font-extrabold text-sm sm:text-base">Dokumentasi SKPL-001 Rev.000</p>
              <p class="text-[11px] text-zinc-500 dark:text-zinc-400">Matriks Keterlacakan DPPL — SiPaman Telkom University Surabaya</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <a href="index.html" class="btn-press px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-bold hover:border-telkom">Portal Pengguna</a>
            <a href="admin-login.html" class="btn-press px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-bold hover:border-telkom">Portal Internal</a>
            ${renderUtilityControls({ showReset: false })}
          </div>
        </div>
      </header>

      <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-5 fade-in">
        <div class="surface-card p-5 shadow-sm">
          <h1 class="text-lg font-extrabold mb-1">Pemetaan Kebutuhan Fungsional (FR01 – FR17) &amp; Model Kano</h1>
          <p class="text-xs text-zinc-500 dark:text-zinc-400 mb-4">Seluruh fitur operasional dipisah ke halaman masing-masing sesuai peran aktor pada Tabel 2.2 dan Tabel 3.1 SKPL-001 Rev.000 (15 November 2026).</p>
          <div class="overflow-x-auto thin-scroll">
            <table class="w-full text-left text-xs min-w-[700px]">
              <thead>
                <tr class="border-b border-zinc-200 dark:border-zinc-800 text-[10px] uppercase text-zinc-400">
                  <th class="py-2 pr-3">ID</th>
                  <th class="py-2 pr-3">Kebutuhan Fungsional</th>
                  <th class="py-2 pr-3">Kategori Kano</th>
                  <th class="py-2 pr-3">File Halaman</th>
                  <th class="py-2">Implementasi Prototipe</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                ${matrix.map(([id, name, kano, file, impl]) => `
                  <tr class="hover:bg-zinc-50 dark:hover:bg-surface-elevated/60">
                    <td class="py-2.5 pr-3 font-mono-code font-bold text-telkom">${id}</td>
                    <td class="py-2.5 pr-3 font-bold">${name}</td>
                    <td class="py-2.5 pr-3"><span class="px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-[10px] font-bold wf-badge">${kano}</span></td>
                    <td class="py-2.5 pr-3 font-mono-code text-[11px]">${file}</td>
                    <td class="py-2.5 text-zinc-600 dark:text-zinc-300">${impl}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div class="surface-card p-5 shadow-sm">
            <h2 class="text-sm font-extrabold mb-3">Kebutuhan Non-Fungsional &amp; Batasan (NFR &amp; C)</h2>
            <ul class="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-300">
              <li><strong class="font-mono-code text-ink dark:text-white">NFR01:</strong> Indikator waktu proses gerbang (target ≤ 3 detik).</li>
              <li><strong class="font-mono-code text-ink dark:text-white">NFR02:</strong> Simulasi hash kata sandi &amp; rotasi QR Dinamis 60 detik.</li>
              <li><strong class="font-mono-code text-ink dark:text-white">NFR03:</strong> Rentang operasional 06.00 – 22.00 WIB.</li>
              <li><strong class="font-mono-code text-ink dark:text-white">NFR04:</strong> Mode offline gerbang dengan antrean lokal &amp; sinkronisasi ulang.</li>
              <li><strong class="font-mono-code text-ink dark:text-white">NFR05:</strong> Alur Petugas Gate maksimal 3 langkah, Bahasa Indonesia.</li>
              <li><strong class="font-mono-code text-ink dark:text-white">NFR06 / C05:</strong> Badge resolusi kamera ≥ 2 MP &amp; simulasi kondisi cahaya.</li>
              <li><strong class="font-mono-code text-ink dark:text-white">NFR08:</strong> Tambah area parkir baru dinamis di Admin.</li>
              <li><strong class="font-mono-code text-ink dark:text-white">C03 / C07:</strong> UU PDP No. 27/2022 — data tamu minimal &amp; hapus otomatis.</li>
            </ul>
          </div>
          <div class="surface-card p-5 shadow-sm">
            <h2 class="text-sm font-extrabold mb-3">13 Kelas Domain (Class Diagram Gambar 3.4)</h2>
            <div class="flex flex-wrap gap-2">
              ${classes.map(c => `<span class="px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-surface-elevated font-mono-code text-[11px] font-bold">${c}</span>`).join('')}
            </div>
            <p class="text-[11px] text-zinc-500 dark:text-zinc-400 mt-4 leading-relaxed">
              Catatan: Prototipe HTML/CSS/JS ini memodelkan satu basis data relasional bersama menggunakan <code>localStorage</code> serta sesi peran via <code>sessionStorage</code>. Pada pengembangan backend produksi (C01), autentikasi, hashing (bcrypt/Argon2), dan RBAC wajib dieksekusi di sisi server.
            </p>
          </div>
        </div>
      </main>
    `;
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindGlobalControls();
    render();
  });
})();
