// =========================================================================
// Halaman: pimpinan.html — Dashboard Laporan Eksekutif Pimpinan
// Hak Akses: Pimpinan / Manajemen — STRICT READ-ONLY (FR04, FR12)
// =========================================================================
(function () {
  const session = SiPamanGuard.requireRole(['pimpinan'], 'admin-login.html');
  if (!session) return;

  const { escapeHtml, ICONS, downloadCsv, methodBadge, statusBadge, occupancyMeta, renderUtilityControls, bindGlobalControls } = SiPamanUI;
  let period = 'Bulanan';

  function render() {
    const db = SiPamanStore.loadDb();
    const rows = SiPamanStore.filterTransactionsByPeriod(db.transactions, period);
    const activeAreas = db.areas.filter(a => a.aktif);
    const totalCap = activeAreas.reduce((s, a) => s + a.kapasitas, 0);
    const totalOcc = activeAreas.reduce((s, a) => s + a.slotTerisi, 0);
    const occPct = totalCap > 0 ? Math.round((totalOcc / totalCap) * 100) : 0;

    const anprCount = rows.filter(t => t.metodeVerifikasi === 'ANPR').length;
    const qrDinCount = rows.filter(t => t.metodeVerifikasi === 'QR Dinamis').length;
    const qrTamuCount = rows.filter(t => t.metodeVerifikasi === 'QR Tamu').length;
    const manualCount = rows.filter(t => t.metodeVerifikasi === 'manual').length;
    const autoPct = rows.length > 0 ? Math.round(((anprCount + qrDinCount) / rows.length) * 100) : 0;

    const methodData = [
      ['ANPR Otomatis', anprCount, 'bg-blue-600'],
      ['QR Dinamis KTM', qrDinCount, 'bg-emerald-600'],
      ['QR Tamu', qrTamuCount, 'bg-violet-600'],
      ['Catat Manual', manualCount, 'bg-amber-500']
    ];

    document.getElementById('app').innerHTML = `
      <div class="telkom-accent-bar"></div>
      <header class="sticky top-0 z-40 bg-white/95 dark:bg-surface-dark/95 backdrop-blur border-b border-zinc-200 dark:border-zinc-800 no-print">
        <div class="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-9 h-9 rounded-xl bg-telkom text-white flex items-center justify-center shrink-0">${ICONS.chart}</div>
            <div class="leading-tight truncate">
              <div class="flex items-center gap-2">
                <span class="font-extrabold text-sm sm:text-base tracking-tight">SiPaman Eksekutif</span>
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-[10px] font-mono-code font-bold wf-badge">${ICONS.eye} Read-Only / Hanya Lihat</span>
              </div>
              <p class="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">${escapeHtml(session.nama)} • ${escapeHtml(session.jabatan || 'Pimpinan')}</p>
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            ${renderUtilityControls({ showReset: false })}
            <button type="button" data-action="logout" class="btn-press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:border-rose-500 hover:text-rose-600 text-xs font-bold">
              ${ICONS.logout}<span class="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main class="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-6 space-y-5 fade-in">
        <!-- Toolbar Periode & Unduh Rekap -->
        <div class="surface-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div>
            <h1 class="text-lg font-extrabold tracking-tight">Laporan Rekapitulasi Kendaraan Kampus (FR12)</h1>
            <p class="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Mode hanya-lihat — seluruh kontrol ubah/hapus dinonaktifkan sesuai batasan hak akses Pimpinan (FR04).</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <div class="inline-flex p-1 rounded-xl bg-zinc-100 dark:bg-surface-elevated border border-zinc-200 dark:border-zinc-800">
              ${['Harian', 'Mingguan', 'Bulanan', 'Semua'].map(p => `
                <button type="button" data-period="${p}" class="btn-press px-3 py-1.5 rounded-lg text-xs font-bold ${period === p ? 'bg-white dark:bg-surface-dark text-telkom shadow-sm' : 'text-zinc-500 dark:text-zinc-400'}">${p}</button>
              `).join('')}
            </div>
            <button type="button" id="btn-pmp-csv" class="btn-press px-4 py-2 rounded-xl bg-telkom hover:bg-telkom-hover text-white text-xs font-bold inline-flex items-center gap-1.5">
              ${ICONS.download}<span>Unduh Rekap CSV</span>
            </button>
          </div>
        </div>

        <!-- Executive KPI -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="surface-card p-5 shadow-sm">
            <p class="text-xs font-bold text-zinc-500 dark:text-zinc-400">Total Kunjungan (${period})</p>
            <p class="font-mono-code text-3xl font-extrabold mt-2 text-telkom">${rows.length}</p>
            <p class="text-[11px] text-zinc-400 mt-1">Transaksi kendaraan tercatat</p>
          </div>
          <div class="surface-card p-5 shadow-sm">
            <p class="text-xs font-bold text-zinc-500 dark:text-zinc-400">Okupansi Saat Ini</p>
            <p class="font-mono-code text-3xl font-extrabold mt-2">${occPct}%</p>
            <p class="text-[11px] text-zinc-400 mt-1">${totalOcc} dari ${totalCap} slot aktif</p>
          </div>
          <div class="surface-card p-5 shadow-sm">
            <p class="text-xs font-bold text-zinc-500 dark:text-zinc-400">Otomatisasi Gerbang</p>
            <p class="font-mono-code text-3xl font-extrabold mt-2 text-emerald-600 dark:text-emerald-400">${autoPct}%</p>
            <p class="text-[11px] text-zinc-400 mt-1">ANPR &amp; QR Dinamis</p>
          </div>
          <div class="surface-card p-5 shadow-sm">
            <p class="text-xs font-bold text-zinc-500 dark:text-zinc-400">Total Anomali Tercatat</p>
            <p class="font-mono-code text-3xl font-extrabold mt-2 text-amber-600 dark:text-amber-400">${db.anomalies.length}</p>
            <p class="text-[11px] text-zinc-400 mt-1">${db.anomalies.filter(a => a.status === 'DITERUSKAN').length} eskalasi ke Admin</p>
          </div>
        </div>

        <!-- Visual Charts -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div class="lg:col-span-5 surface-card p-5 shadow-sm">
            <h2 class="text-base font-extrabold mb-4">Distribusi Metode Verifikasi</h2>
            <div class="space-y-3.5">
              ${methodData.map(([label, cnt, barCls]) => {
                const pct = rows.length > 0 ? Math.round((cnt / rows.length) * 100) : 0;
                return `
                  <div>
                    <div class="flex items-center justify-between text-xs mb-1.5">
                      <span class="font-bold">${label}</span>
                      <span class="font-mono-code font-bold">${cnt} (${pct}%)</span>
                    </div>
                    <div class="w-full h-3 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                      <div class="h-full rounded-full ${barCls}" style="width:${pct}%"></div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="lg:col-span-7 surface-card p-5 shadow-sm">
            <h2 class="text-base font-extrabold mb-4">Rekapitulasi Okupansi per Area Parkir</h2>
            <div class="overflow-x-auto thin-scroll">
              <table class="w-full text-left text-xs min-w-[480px]">
                <thead>
                  <tr class="border-b border-zinc-200 dark:border-zinc-800 text-[10px] uppercase text-zinc-400">
                    <th class="py-2 pr-3">Area Parkir</th>
                    <th class="py-2 pr-3">Jenis</th>
                    <th class="py-2 pr-3">Terisi / Total</th>
                    <th class="py-2">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                  ${activeAreas.map(a => {
                    const m = occupancyMeta(a.slotTerisi, a.kapasitas);
                    return `
                      <tr>
                        <td class="py-2.5 pr-3 font-bold">${escapeHtml(a.namaArea)}</td>
                        <td class="py-2.5 pr-3">${escapeHtml(a.jenisKendaraan)}</td>
                        <td class="py-2.5 pr-3 font-mono-code font-bold">${a.slotTerisi} / ${a.kapasitas} (${m.pct}%)</td>
                        <td class="py-2.5"><span class="px-2 py-0.5 rounded-full border text-[10px] font-bold wf-badge ${m.pill}">${m.label}</span></td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Read-only Detail History -->
        <div class="surface-card p-5 shadow-sm">
          <h2 class="text-base font-extrabold mb-3">Rincian Transaksi Periode ${period} (${rows.length})</h2>
          <div class="overflow-x-auto thin-scroll">
            <table class="w-full text-left text-xs min-w-[660px]">
              <thead>
                <tr class="border-b border-zinc-200 dark:border-zinc-800 text-[10px] uppercase text-zinc-400">
                  <th class="py-2 pr-3">ID</th>
                  <th class="py-2 pr-3">Plat</th>
                  <th class="py-2 pr-3">Kategori</th>
                  <th class="py-2 pr-3">Area / Slot</th>
                  <th class="py-2 pr-3">Masuk</th>
                  <th class="py-2 pr-3">Metode</th>
                  <th class="py-2">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                ${rows.length === 0 ? `<tr><td colspan="7" class="py-8 text-center text-zinc-400">Tidak ada data transaksi pada periode ini.</td></tr>` : rows.map(t => `
                  <tr>
                    <td class="py-2.5 pr-3 font-mono-code text-[11px]">${escapeHtml(t.idTransaksi)}</td>
                    <td class="py-2.5 pr-3 font-mono-code font-bold">${escapeHtml(t.platNomor)}</td>
                    <td class="py-2.5 pr-3">${escapeHtml(t.kategori)}</td>
                    <td class="py-2.5 pr-3 font-mono-code">${escapeHtml(t.idArea)} • ${escapeHtml(t.kodeSlot)}</td>
                    <td class="py-2.5 pr-3 font-mono-code text-[11px]">${escapeHtml(SiPamanStore.formatDateTimeWIB(t.waktuMasukISO))}</td>
                    <td class="py-2.5 pr-3">${methodBadge(t.metodeVerifikasi)}</td>
                    <td class="py-2.5">${statusBadge(t.status)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    `;

    document.querySelectorAll('[data-period]').forEach(btn => {
      btn.onclick = () => { period = btn.dataset.period; render(); };
    });

    document.getElementById('btn-pmp-csv').onclick = () => {
      downloadCsv(`rekap_pimpinan_${period.toLowerCase()}.csv`,
        ['ID Transaksi', 'Plat Nomor', 'Kategori', 'Area', 'Slot', 'Waktu Masuk', 'Waktu Keluar', 'Metode', 'Status'],
        rows.map(t => [t.idTransaksi, t.platNomor, t.kategori, t.idArea, t.kodeSlot, SiPamanStore.formatDateTimeWIB(t.waktuMasukISO), t.waktuKeluarISO ? SiPamanStore.formatDateTimeWIB(t.waktuKeluarISO) : '-', t.metodeVerifikasi, t.status])
      );
    };
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindGlobalControls(render);
    window.addEventListener('storage', (e) => { if (e.key === SiPamanStore.DB_KEY) render(); });
    render();
  });
})();
