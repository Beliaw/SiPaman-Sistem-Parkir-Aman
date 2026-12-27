// =========================================================================
// Halaman: admin.html — Dashboard Admin Pengelola Parkir
// Hak Akses: Admin Pengelola (FR05, FR11, FR12, FR16, FR17, NFR08, C07)
// Dilengkapi Collapsible Left Sidebar & CRUD Penuh
// =========================================================================
(function () {
  const session = SiPamanGuard.requireRole(['admin'], 'admin-login.html');
  if (!session) return;

  const { escapeHtml, ICONS, showToast, openModal, closeModal, downloadCsv, methodBadge, statusBadge, occupancyMeta, renderUtilityControls, bindGlobalControls } = SiPamanUI;

  const state = {
    page: 'ringkasan', // ringkasan | area | pengguna | laporan | prediksi
    sidebarCollapsed: false,
    mobileMenuOpen: false,
    predAreaId: 'AREA-A',
    predDay: 'Senin',
    repPeriod: 'Bulanan',
    repArea: 'SEMUA',
    repMethod: 'SEMUA',
    repSearch: ''
  };

  function getFilteredReports(db) {
    let rows = SiPamanStore.filterTransactionsByPeriod(db.transactions, state.repPeriod);
    if (state.repArea !== 'SEMUA') rows = rows.filter(t => t.idArea === state.repArea);
    if (state.repMethod !== 'SEMUA') rows = rows.filter(t => t.metodeVerifikasi === state.repMethod);
    const q = state.repSearch.trim().toLowerCase();
    if (q) {
      rows = rows.filter(t =>
        t.platNomor.toLowerCase().includes(q) ||
        t.namaPengguna.toLowerCase().includes(q) ||
        t.idTransaksi.toLowerCase().includes(q)
      );
    }
    return rows;
  }

  function renderPredictionChart(db) {
    const activeAreas = db.areas.filter(a => a.aktif);
    if (!activeAreas.some(a => a.idArea === state.predAreaId) && activeAreas[0]) state.predAreaId = activeAreas[0].idArea;
    const pred = SiPamanStore.getHourlyPrediction(state.predAreaId, state.predDay);
    const peak = pred.reduce((m, x) => x.pct > m.pct ? x : m, pred[0]);

    return `
      <div class="surface-card p-5 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <span class="text-[10px] font-mono-code font-bold uppercase text-blue-600 dark:text-blue-400">FR17 • Prediksi Operasional</span>
            <h3 class="text-base font-extrabold">Prediksi Kepadatan Parkir (06.00 – 22.00 WIB)</h3>
          </div>
          <div class="flex items-center gap-2">
            <select id="adm-pred-area" class="px-2.5 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-xs font-bold">
              ${activeAreas.map(a => `<option value="${escapeHtml(a.idArea)}" ${a.idArea === state.predAreaId ? 'selected' : ''}>${escapeHtml(a.idArea)} — ${escapeHtml(a.namaArea)}</option>`).join('')}
            </select>
            <select id="adm-pred-day" class="px-2.5 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-xs font-bold">
              ${SiPamanStore.DAYS.map(d => `<option ${d === state.predDay ? 'selected' : ''}>${d}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="mb-3 px-3.5 py-2.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/35 border border-blue-200 dark:border-blue-900 text-xs flex flex-wrap items-center justify-between gap-2">
          <span>Puncak kepadatan diprediksi pukul <strong class="font-mono-code text-rose-600 dark:text-rose-400">${peak.jam} WIB (${peak.pct}%)</strong> pada hari <strong>${state.predDay}</strong>.</span>
          <span class="text-[11px] font-semibold text-blue-700 dark:text-blue-300">Saran: siagakan petugas tambahan saat puncak.</span>
        </div>
        <div class="h-44 flex items-end gap-1.5 pt-4 pb-1 px-1 overflow-x-auto">
          ${pred.map(item => {
            const cls = item.pct >= 85 ? 'bg-rose-600' : item.pct >= 65 ? 'bg-amber-500' : 'bg-blue-600 dark:bg-blue-500';
            return `
              <div class="flex-1 min-w-[18px] flex flex-col items-center gap-1.5 group">
                <span class="font-mono-code text-[9px] text-zinc-500 opacity-0 group-hover:opacity-100 transition">${item.pct}%</span>
                <div class="w-full rounded-t-md ${cls}" style="height:${Math.max(8, Math.round(item.pct * 1.25))}px" title="${item.jam} WIB: ${item.pct}% (${item.label})"></div>
                <span class="font-mono-code text-[9px] text-zinc-400">${item.jam.slice(0, 2)}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderPageContent(db) {
    const activeAreas = db.areas.filter(a => a.aktif);
    const totalCap = activeAreas.reduce((s, a) => s + a.kapasitas, 0);
    const totalOcc = activeAreas.reduce((s, a) => s + a.slotTerisi, 0);
    const activeTxCount = db.transactions.filter(t => t.status === 'AKTIF').length;
    const escalated = db.anomalies.filter(a => a.status === 'DITERUSKAN' || a.status === 'AKTIF');

    if (state.page === 'ringkasan') {
      return `
        <div class="space-y-5">
          <!-- KPI Row -->
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            ${[
              ['Okupansi Total', `${totalOcc} / ${totalCap}`, `${totalCap > 0 ? Math.round((totalOcc / totalCap) * 100) : 0}% kapasitas aktif`, 'text-telkom'],
              ['Area Parkir Aktif', `${activeAreas.length}`, `dari ${db.areas.length} total area (NFR08)`, 'text-ink dark:text-white'],
              ['Kendaraan Aktif', `${activeTxCount}`, `${db.transactions.length} total riwayat`, 'text-emerald-600 dark:text-emerald-400'],
              ['Insiden / Anomali', `${escalated.length}`, `${db.anomalies.filter(a => a.status === 'DITERUSKAN').length} eskalasi petugas`, 'text-rose-600 dark:text-rose-400']
            ].map(([lbl, val, sub, col]) => `
              <div class="surface-card p-4 shadow-sm">
                <p class="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">${lbl}</p>
                <p class="font-mono-code text-2xl font-extrabold mt-1 ${col}">${val}</p>
                <p class="text-[10px] text-zinc-400 mt-1">${sub}</p>
              </div>
            `).join('')}
          </div>

          <!-- Occupancy & Incidents Grid -->
          <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <div class="xl:col-span-6 surface-card p-5 shadow-sm">
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-base font-extrabold">Okupansi Area Real-Time</h3>
                <button type="button" data-nav="area" class="text-xs font-bold text-telkom hover:underline">Kelola Area &rarr;</button>
              </div>
              <div class="space-y-3">
                ${db.areas.map(a => {
                  const m = occupancyMeta(a.slotTerisi, a.kapasitas);
                  return `
                    <div>
                      <div class="flex items-center justify-between text-xs mb-1">
                        <span class="font-bold">${escapeHtml(a.namaArea)} ${!a.aktif ? '<span class="text-[10px] text-zinc-400">(Nonaktif)</span>' : ''}</span>
                        <span class="font-mono-code font-bold">${a.slotTerisi}/${a.kapasitas} (${m.pct}%)</span>
                      </div>
                      <div class="w-full h-2.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                        <div class="h-full rounded-full ${a.aktif ? m.bar : 'bg-zinc-400'}" style="width:${m.pct}%"></div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="xl:col-span-6 surface-card p-5 shadow-sm">
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-base font-extrabold">Eskalasi Insiden Anomali (FR16)</h3>
                <span class="px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900 text-[10px] font-bold wf-badge">${escalated.length} terbuka</span>
              </div>
              <div class="space-y-2.5 max-h-64 overflow-y-auto thin-scroll">
                ${db.anomalies.length === 0 ? `<p class="text-xs text-zinc-500 py-8 text-center">Belum ada insiden anomali.</p>` : db.anomalies.map(a => `
                  <div class="p-3 rounded-xl surface-soft flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div class="min-w-0">
                      <div class="flex items-center gap-2">
                        <span class="font-mono-code font-extrabold text-telkom">${escapeHtml(a.platNomor)}</span>
                        ${statusBadge(a.status)}
                      </div>
                      <p class="font-bold mt-0.5">${escapeHtml(a.jenis)}</p>
                      <p class="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">${escapeHtml(a.catatan)}</p>
                    </div>
                    ${a.status !== 'SELESAI' ? `
                      <button type="button" data-adm-resolve="${escapeHtml(a.idAnomali)}" class="btn-press px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shrink-0">Tandai Selesai</button>
                    ` : ''}
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          ${renderPredictionChart(db)}
        </div>
      `;
    }

    if (state.page === 'area') {
      return `
        <div class="space-y-5">
          <div class="surface-card p-5 shadow-sm">
            <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <span class="text-[10px] font-mono-code font-bold uppercase text-telkom">FR11 • NFR08 (Skalabilitas)</span>
                <h2 class="text-lg font-extrabold">Konfigurasi Area &amp; Kapasitas Parkir</h2>
                <p class="text-xs text-zinc-500 dark:text-zinc-400">Penambahan area baru langsung muncul pada informasi slot &amp; rekomendasi Civitas tanpa mengubah arsitektur sistem.</p>
              </div>
              <button type="button" id="btn-add-area" class="btn-press px-4 py-2 rounded-xl bg-telkom hover:bg-telkom-hover text-white text-xs font-bold inline-flex items-center gap-1.5">
                ${ICONS.plus}<span>Tambah Area Baru</span>
              </button>
            </div>
            <div class="overflow-x-auto thin-scroll">
              <table class="w-full text-left text-xs min-w-[660px]">
                <thead>
                  <tr class="border-b border-zinc-200 dark:border-zinc-800 text-[10px] uppercase text-zinc-400">
                    <th class="py-2 pr-3">ID</th>
                    <th class="py-2 pr-3">Nama Area</th>
                    <th class="py-2 pr-3">Jenis</th>
                    <th class="py-2 pr-3">Lingkungan</th>
                    <th class="py-2 pr-3">Terisi / Kapasitas</th>
                    <th class="py-2 pr-3">Status</th>
                    <th class="py-2 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                  ${db.areas.map(a => `
                    <tr class="hover:bg-zinc-50 dark:hover:bg-surface-elevated/60">
                      <td class="py-3 pr-3 font-mono-code font-bold">${escapeHtml(a.idArea)}</td>
                      <td class="py-3 pr-3 font-bold">${escapeHtml(a.namaArea)}</td>
                      <td class="py-3 pr-3">${escapeHtml(a.jenisKendaraan)}</td>
                      <td class="py-3 pr-3">${escapeHtml(a.lingkungan)}</td>
                      <td class="py-3 pr-3 font-mono-code font-bold">${a.slotTerisi} / ${a.kapasitas}</td>
                      <td class="py-3 pr-3">${statusBadge(a.aktif ? 'AKTIF' : 'SELESAI').replace('SELESAI', 'NONAKTIF')}</td>
                      <td class="py-3 text-right whitespace-nowrap space-x-1">
                        <button type="button" data-edit-area="${escapeHtml(a.idArea)}" class="btn-press px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:border-telkom font-semibold">Edit</button>
                        <button type="button" data-toggle-area="${escapeHtml(a.idArea)}" class="btn-press px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:border-amber-500 font-semibold">${a.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="surface-card p-5 shadow-sm">
            <h3 class="text-sm font-extrabold mb-3">Riwayat Perubahan Konfigurasi Area (FR11)</h3>
            <div class="overflow-x-auto thin-scroll">
              <table class="w-full text-left text-xs min-w-[580px]">
                <thead>
                  <tr class="border-b border-zinc-200 dark:border-zinc-800 text-[10px] uppercase text-zinc-400">
                    <th class="py-2 pr-3">Waktu</th>
                    <th class="py-2 pr-3">Admin</th>
                    <th class="py-2 pr-3">Aksi</th>
                    <th class="py-2 pr-3">Area</th>
                    <th class="py-2">Perubahan</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                  ${db.configHistory.map(h => `
                    <tr>
                      <td class="py-2.5 pr-3 font-mono-code text-[11px]">${escapeHtml(SiPamanStore.formatDateTimeWIB(h.waktuISO))}</td>
                      <td class="py-2.5 pr-3 font-semibold">${escapeHtml(h.admin)}</td>
                      <td class="py-2.5 pr-3 font-bold">${escapeHtml(h.aksi)}</td>
                      <td class="py-2.5 pr-3">${escapeHtml(h.area)}</td>
                      <td class="py-2.5 text-zinc-500 dark:text-zinc-400">${escapeHtml(h.detailLama)} &rarr; <strong class="text-ink dark:text-zinc-100">${escapeHtml(h.detailBaru)}</strong></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    }

    if (state.page === 'pengguna') {
      const civitasList = db.users.filter(u => u.peran === 'civitas');
      return `
        <div class="space-y-5">
          <div class="surface-card p-5 shadow-sm">
            <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <span class="text-[10px] font-mono-code font-bold uppercase text-telkom">FR05 • Pengelolaan Pengguna &amp; Kendaraan</span>
                <h2 class="text-lg font-extrabold">Data Civitas Akademika (${civitasList.length})</h2>
              </div>
              <button type="button" id="btn-add-user" class="btn-press px-4 py-2 rounded-xl bg-telkom hover:bg-telkom-hover text-white text-xs font-bold inline-flex items-center gap-1.5">
                ${ICONS.plus}<span>Tambah Civitas</span>
              </button>
            </div>
            <div class="overflow-x-auto thin-scroll">
              <table class="w-full text-left text-xs min-w-[700px]">
                <thead>
                  <tr class="border-b border-zinc-200 dark:border-zinc-800 text-[10px] uppercase text-zinc-400">
                    <th class="py-2 pr-3">Nama &amp; Email</th>
                    <th class="py-2 pr-3">NIM / NIP</th>
                    <th class="py-2 pr-3">Kategori</th>
                    <th class="py-2 pr-3">Kendaraan Terdaftar</th>
                    <th class="py-2 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                  ${civitasList.map(u => {
                    const vehs = SiPamanStore.getUserVehicles(db, u.idPengguna);
                    return `
                      <tr class="hover:bg-zinc-50 dark:hover:bg-surface-elevated/60">
                        <td class="py-3 pr-3"><p class="font-bold">${escapeHtml(u.nama)}</p><p class="text-[11px] text-zinc-500 dark:text-zinc-400">${escapeHtml(u.email)}</p></td>
                        <td class="py-3 pr-3 font-mono-code">${escapeHtml(u.nimNip || '-')}</td>
                        <td class="py-3 pr-3"><span class="px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 font-bold text-[10px] wf-badge">${escapeHtml(u.kategori || 'Civitas')}</span></td>
                        <td class="py-3 pr-3">
                          <div class="flex flex-wrap gap-1">
                            ${vehs.length ? vehs.map(v => `<span class="px-2 py-0.5 rounded-md border border-zinc-200 dark:border-zinc-700 font-mono-code text-[10px] font-bold">${escapeHtml(v.platNomor)}</span>`).join('') : '<span class="text-zinc-400">Belum ada</span>'}
                          </div>
                        </td>
                        <td class="py-3 text-right whitespace-nowrap space-x-1">
                          <button type="button" data-edit-user="${escapeHtml(u.idPengguna)}" class="btn-press px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:border-telkom font-semibold">Edit</button>
                          <button type="button" data-del-user="${escapeHtml(u.idPengguna)}" class="btn-press px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:border-rose-500 hover:text-rose-600 font-semibold">Hapus</button>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Data Tamu Aktif (C07) -->
          <div class="surface-card p-5 shadow-sm">
            <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <span class="text-[10px] font-mono-code font-bold uppercase text-blue-600 dark:text-blue-400">C07 • UU PDP No. 27/2022</span>
                <h3 class="text-base font-extrabold">Data Tamu Sementara (${db.guests.length})</h3>
                <p class="text-[11px] text-zinc-500 dark:text-zinc-400">Hanya menyimpan plat nomor dan nomor HP aktif. Terhapus otomatis setelah masa berlaku berakhir.</p>
              </div>
              <button type="button" id="btn-purge-guests" class="btn-press px-3.5 py-2 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-bold">
                Bersihkan Tamu Kedaluwarsa
              </button>
            </div>
            <div class="overflow-x-auto thin-scroll">
              <table class="w-full text-left text-xs min-w-[540px]">
                <thead>
                  <tr class="border-b border-zinc-200 dark:border-zinc-800 text-[10px] uppercase text-zinc-400">
                    <th class="py-2 pr-3">Plat Nomor</th>
                    <th class="py-2 pr-3">No. HP</th>
                    <th class="py-2 pr-3">Jenis</th>
                    <th class="py-2 pr-3">Token QR</th>
                    <th class="py-2">Hapus Otomatis</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                  ${db.guests.length === 0 ? `<tr><td colspan="5" class="py-6 text-center text-zinc-400">Tidak ada data tamu tersimpan.</td></tr>` : db.guests.map(g => `
                    <tr>
                      <td class="py-2.5 pr-3 font-mono-code font-bold">${escapeHtml(g.platNomor)}</td>
                      <td class="py-2.5 pr-3 font-mono-code">${escapeHtml(g.noHp)}</td>
                      <td class="py-2.5 pr-3">${escapeHtml(g.jenisKendaraan)}</td>
                      <td class="py-2.5 pr-3 font-mono-code text-telkom font-bold">${escapeHtml(g.qrTamu)}</td>
                      <td class="py-2.5">${g.kedaluwarsaSim ? '<span class="text-rose-600 font-bold">Kedaluwarsa (Siap Hapus)</span>' : escapeHtml(SiPamanStore.formatDateTimeWIB(g.kedaluwarsaPada))}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    }

    if (state.page === 'laporan') {
      const rows = getFilteredReports(db);
      return `
        <div class="surface-card p-5 shadow-sm">
          <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <span class="text-[10px] font-mono-code font-bold uppercase text-telkom">FR12 • Laporan Operasional</span>
              <h2 class="text-lg font-extrabold">Rekapitulasi &amp; Unduh Laporan Parkir</h2>
            </div>
            <button type="button" id="btn-adm-csv" class="btn-press px-4 py-2 rounded-xl bg-ink dark:bg-zinc-100 dark:text-ink text-white text-xs font-bold inline-flex items-center gap-1.5">
              ${ICONS.download}<span>Unduh CSV (${rows.length} baris)</span>
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 mb-4">
            <select id="rep-period" class="px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-xs font-semibold">
              ${['Harian', 'Mingguan', 'Bulanan', 'Semua'].map(p => `<option ${p === state.repPeriod ? 'selected' : ''}>${p}</option>`).join('')}
            </select>
            <select id="rep-area" class="px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-xs font-semibold">
              <option value="SEMUA">Semua Area</option>
              ${db.areas.map(a => `<option value="${escapeHtml(a.idArea)}" ${state.repArea === a.idArea ? 'selected' : ''}>${escapeHtml(a.idArea)}</option>`).join('')}
            </select>
            <select id="rep-method" class="px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-xs font-semibold">
              <option value="SEMUA">Semua Metode</option>
              ${['ANPR', 'QR Dinamis', 'QR Tamu', 'manual'].map(m => `<option value="${m}" ${state.repMethod === m ? 'selected' : ''}>${m}</option>`).join('')}
            </select>
            <input id="rep-search" value="${escapeHtml(state.repSearch)}" placeholder="Cari plat / nama / ID..." class="px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-xs" />
          </div>

          <div class="overflow-x-auto thin-scroll">
            <table class="w-full text-left text-xs min-w-[700px]">
              <thead>
                <tr class="border-b border-zinc-200 dark:border-zinc-800 text-[10px] uppercase text-zinc-400">
                  <th class="py-2 pr-3">ID</th>
                  <th class="py-2 pr-3">Plat</th>
                  <th class="py-2 pr-3">Pengguna</th>
                  <th class="py-2 pr-3">Area / Slot</th>
                  <th class="py-2 pr-3">Waktu Masuk</th>
                  <th class="py-2 pr-3">Metode</th>
                  <th class="py-2">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                ${rows.length === 0 ? `<tr><td colspan="7" class="py-8 text-center text-zinc-400">Tidak ada transaksi sesuai filter.</td></tr>` : rows.map(t => `
                  <tr class="hover:bg-zinc-50 dark:hover:bg-surface-elevated/60">
                    <td class="py-2.5 pr-3 font-mono-code text-[11px]">${escapeHtml(t.idTransaksi)}</td>
                    <td class="py-2.5 pr-3 font-mono-code font-bold">${escapeHtml(t.platNomor)}</td>
                    <td class="py-2.5 pr-3">${escapeHtml(t.namaPengguna)} <span class="text-[10px] text-zinc-400">(${escapeHtml(t.kategori)})</span></td>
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
      `;
    }

    return renderPredictionChart(db);
  }

  function render() {
    const db = SiPamanStore.loadDb();
    const navItems = [
      ['ringkasan', 'Ringkasan & Insiden', ICONS.dashboard],
      ['area', 'Konfigurasi Area', ICONS.map],
      ['pengguna', 'Pengguna & Tamu', ICONS.users],
      ['laporan', 'Laporan Parkir', ICONS.file],
      ['prediksi', 'Prediksi Kepadatan', ICONS.chart]
    ];
    const pageTitle = (navItems.find(n => n[0] === state.page) || navItems[0])[1];

    document.getElementById('app').innerHTML = `
      <div class="telkom-accent-bar"></div>
      <div class="flex-1 flex min-h-0">
        <!-- Mobile Sidebar Backdrop -->
        ${state.mobileMenuOpen ? `<div id="mob-side-close" class="fixed inset-0 bg-zinc-950/50 z-40 lg:hidden"></div>` : ''}

        <!-- Left Collapsible Sidebar -->
        <aside class="${state.sidebarCollapsed ? 'sidebar-collapsed' : ''} ${state.mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} fixed lg:sticky top-0 left-0 z-50 lg:z-30 h-screen w-64 bg-white dark:bg-surface-dark border-r border-zinc-200 dark:border-zinc-800 flex flex-col transition-all duration-200 shrink-0 no-print">
          <div class="h-16 px-4 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-9 h-9 rounded-xl bg-telkom text-white flex items-center justify-center shrink-0">${ICONS.logo}</div>
              <div class="sidebar-label truncate leading-tight">
                <p class="font-extrabold text-sm tracking-tight">SiPaman</p>
                <p class="text-[10px] font-mono-code text-telkom font-bold">ADMIN PENGELOLA</p>
              </div>
            </div>
            <button type="button" id="btn-collapse-side" title="Perkecil Sidebar" class="hidden lg:flex p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500">
              ${ICONS.menu}
            </button>
          </div>

          <nav class="flex-1 p-3 space-y-1 overflow-y-auto thin-scroll">
            ${navItems.map(([key, label, icon]) => `
              <button type="button" data-nav="${key}" class="sidebar-item btn-press w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition ${state.page === key ? 'bg-telkom-tint dark:bg-telkom/20 text-telkom' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-surface-elevated'}">
                <span class="shrink-0">${icon}</span>
                <span class="sidebar-label truncate">${label}</span>
              </button>
            `).join('')}
          </nav>

          <div class="p-3 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
            <div class="sidebar-label px-2 py-1.5 rounded-xl surface-soft">
              <p class="text-xs font-bold truncate">${escapeHtml(session.nama)}</p>
              <p class="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono-code">${escapeHtml(session.idAdmin || 'ADM')}</p>
            </div>
            <button type="button" data-action="logout" class="sidebar-item btn-press w-full flex items-center gap-2.5 px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:border-rose-500 hover:text-rose-600 text-xs font-bold">
              ${ICONS.logout}<span class="sidebar-label">Keluar</span>
            </button>
          </div>
        </aside>

        <!-- Main Column -->
        <div class="flex-1 flex flex-col min-w-0">
          <header class="sticky top-0 z-30 h-16 bg-white/95 dark:bg-surface-dark/95 backdrop-blur border-b border-zinc-200 dark:border-zinc-800 px-4 sm:px-6 flex items-center justify-between gap-3 no-print">
            <div class="flex items-center gap-3 min-w-0">
              <button type="button" id="btn-mob-menu" class="lg:hidden p-2 rounded-xl border border-zinc-200 dark:border-zinc-700">${ICONS.menu}</button>
              <div class="truncate">
                <p class="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Portal Admin / ${pageTitle}</p>
                <h1 class="text-sm sm:text-base font-extrabold truncate">${pageTitle}</h1>
              </div>
            </div>
            ${renderUtilityControls({ showReset: true })}
          </header>

          <main class="flex-1 p-4 sm:p-6 max-w-[1360px] w-full mx-auto fade-in">
            ${renderPageContent(db)}
          </main>
        </div>
      </div>
    `;

    // Sidebar controls
    document.querySelectorAll('[data-nav]').forEach(btn => {
      btn.onclick = () => { state.page = btn.dataset.nav; state.mobileMenuOpen = false; render(); };
    });
    const colBtn = document.getElementById('btn-collapse-side');
    if (colBtn) colBtn.onclick = () => { state.sidebarCollapsed = !state.sidebarCollapsed; render(); };
    const mobBtn = document.getElementById('btn-mob-menu');
    if (mobBtn) mobBtn.onclick = () => { state.mobileMenuOpen = true; render(); };
    const mobClose = document.getElementById('mob-side-close');
    if (mobClose) mobClose.onclick = () => { state.mobileMenuOpen = false; render(); };

    // Page-specific bindings
    const predArea = document.getElementById('adm-pred-area');
    if (predArea) predArea.onchange = (e) => { state.predAreaId = e.target.value; render(); };
    const predDay = document.getElementById('adm-pred-day');
    if (predDay) predDay.onchange = (e) => { state.predDay = e.target.value; render(); };

    document.querySelectorAll('[data-adm-resolve]').forEach(btn => {
      btn.onclick = () => {
        const curDb = SiPamanStore.loadDb();
        const a = curDb.anomalies.find(x => x.idAnomali === btn.dataset.admResolve);
        if (a) {
          a.status = 'SELESAI';
          a.catatan = `Ditutup oleh Admin ${session.nama}.`;
          SiPamanStore.saveDb(curDb);
          showToast(`Insiden ${a.idAnomali} ditandai selesai.`, 'success');
          render();
        }
      };
    });

    const addAreaBtn = document.getElementById('btn-add-area');
    if (addAreaBtn) addAreaBtn.onclick = () => openAreaModal(null);
    document.querySelectorAll('[data-edit-area]').forEach(btn => {
      btn.onclick = () => {
        const a = db.areas.find(x => x.idArea === btn.dataset.editArea);
        if (a) openAreaModal(a);
      };
    });
    document.querySelectorAll('[data-toggle-area]').forEach(btn => {
      btn.onclick = () => {
        const curDb = SiPamanStore.loadDb();
        const a = curDb.areas.find(x => x.idArea === btn.dataset.toggleArea);
        if (!a) return;
        const old = a.aktif ? 'AKTIF' : 'NONAKTIF';
        a.aktif = !a.aktif;
        curDb.configHistory.unshift({
          id: SiPamanStore.genId('CFG'),
          waktuISO: SiPamanStore.nowISO(),
          admin: session.nama,
          aksi: a.aktif ? 'Aktifkan Area' : 'Nonaktifkan Area',
          area: `${a.idArea} (${a.namaArea})`,
          detailLama: old,
          detailBaru: a.aktif ? 'AKTIF' : 'NONAKTIF'
        });
        SiPamanStore.saveDb(curDb);
        showToast(`${a.namaArea} kini ${a.aktif ? 'AKTIF' : 'NONAKTIF'}.`, 'info');
        render();
      };
    });

    const addUserBtn = document.getElementById('btn-add-user');
    if (addUserBtn) addUserBtn.onclick = () => openUserModal(null);
    document.querySelectorAll('[data-edit-user]').forEach(btn => {
      btn.onclick = () => {
        const u = db.users.find(x => x.idPengguna === btn.dataset.editUser);
        if (u) openUserModal(u);
      };
    });
    document.querySelectorAll('[data-del-user]').forEach(btn => {
      btn.onclick = () => {
        const curDb = SiPamanStore.loadDb();
        const u = curDb.users.find(x => x.idPengguna === btn.dataset.delUser);
        if (!u) return;
        curDb.users = curDb.users.filter(x => x.idPengguna !== u.idPengguna);
        curDb.vehicles = curDb.vehicles.filter(v => v.idPengguna !== u.idPengguna);
        SiPamanStore.saveDb(curDb);
        showToast(`Akun ${u.nama} & kendaraannya dihapus.`, 'info');
        render();
      };
    });

    const purgeBtn = document.getElementById('btn-purge-guests');
    if (purgeBtn) purgeBtn.onclick = () => {
      const curDb = SiPamanStore.loadDb();
      const before = curDb.guests.length;
      curDb.guests = curDb.guests.filter(g => !g.kedaluwarsaSim && new Date(g.kedaluwarsaPada).getTime() > Date.now());
      const removed = before - curDb.guests.length;
      SiPamanStore.saveDb(curDb);
      showToast(removed > 0 ? `${removed} data tamu kedaluwarsa dihapus permanen (C07).` : 'Tidak ada data tamu kedaluwarsa saat ini.', 'success');
      render();
    };

    const rp = document.getElementById('rep-period');
    if (rp) rp.onchange = (e) => { state.repPeriod = e.target.value; render(); };
    const ra = document.getElementById('rep-area');
    if (ra) ra.onchange = (e) => { state.repArea = e.target.value; render(); };
    const rm = document.getElementById('rep-method');
    if (rm) rm.onchange = (e) => { state.repMethod = e.target.value; render(); };
    const rs = document.getElementById('rep-search');
    if (rs) rs.oninput = (e) => { state.repSearch = e.target.value; const pos = e.target.selectionStart; render(); const n = document.getElementById('rep-search'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } };
    const csvBtn = document.getElementById('btn-adm-csv');
    if (csvBtn) csvBtn.onclick = () => {
      const rows = getFilteredReports(db);
      downloadCsv(`laporan_operasional_${state.repPeriod.toLowerCase()}.csv`,
        ['ID Transaksi', 'Plat Nomor', 'Pengguna', 'Kategori', 'Area', 'Slot', 'Waktu Masuk', 'Waktu Keluar', 'Metode', 'Status'],
        rows.map(t => [t.idTransaksi, t.platNomor, t.namaPengguna, t.kategori, t.idArea, t.kodeSlot, SiPamanStore.formatDateTimeWIB(t.waktuMasukISO), t.waktuKeluarISO ? SiPamanStore.formatDateTimeWIB(t.waktuKeluarISO) : '-', t.metodeVerifikasi, t.status])
      );
    };
  }

  function openAreaModal(existing) {
    openModal(`
      <div class="p-6">
        <h3 class="text-base font-extrabold mb-1">${existing ? 'Ubah Konfigurasi Area' : 'Tambah Area Parkir Baru'} (FR11)</h3>
        <p class="text-xs text-zinc-500 dark:text-zinc-400 mb-4">Perubahan tersimpan ke riwayat konfigurasi &amp; langsung aktif di portal Civitas (NFR08).</p>
        <form id="area-modal-form" class="space-y-3">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-bold mb-1">ID Area *</label>
              <input id="am-id" required ${existing ? 'readonly' : ''} value="${existing ? escapeHtml(existing.idArea) : 'AREA-E'}" class="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated font-mono-code text-sm uppercase" />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-xs font-bold mb-1">Nama Area *</label>
              <input id="am-name" required value="${existing ? escapeHtml(existing.namaArea) : ''}" placeholder="Kantong Parkir Selatan" class="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-sm" />
            </div>
          </div>
          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-bold mb-1">Jenis</label>
              <select id="am-type" class="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-xs">
                <option value="Roda Dua" ${existing && existing.jenisKendaraan === 'Roda Dua' ? 'selected' : ''}>Roda Dua</option>
                <option value="Roda Empat" ${existing && existing.jenisKendaraan === 'Roda Empat' ? 'selected' : ''}>Roda Empat</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Lingkungan</label>
              <select id="am-env" class="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-xs">
                <option value="Terbuka" ${existing && existing.lingkungan === 'Terbuka' ? 'selected' : ''}>Terbuka</option>
                <option value="Tertutup" ${existing && existing.lingkungan === 'Tertutup' ? 'selected' : ''}>Tertutup</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Kapasitas *</label>
              <input id="am-cap" type="number" min="1" max="1000" required value="${existing ? existing.kapasitas : 60}" class="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated font-mono-code text-sm" />
            </div>
          </div>
          <div class="flex justify-end gap-2 pt-3">
            <button type="button" id="am-cancel" class="btn-press px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-bold">Batal</button>
            <button type="submit" class="btn-press px-4 py-2 rounded-xl bg-telkom hover:bg-telkom-hover text-white text-xs font-bold">Simpan Area</button>
          </div>
        </form>
      </div>
    `, 'max-w-lg');
    document.getElementById('am-cancel').onclick = closeModal;
    document.getElementById('area-modal-form').onsubmit = (e) => {
      e.preventDefault();
      const curDb = SiPamanStore.loadDb();
      const idArea = document.getElementById('am-id').value.trim().toUpperCase();
      const namaArea = document.getElementById('am-name').value.trim();
      const jenisKendaraan = document.getElementById('am-type').value;
      const lingkungan = document.getElementById('am-env').value;
      const kapasitas = Math.max(1, parseInt(document.getElementById('am-cap').value, 10) || 1);

      if (existing) {
        const a = curDb.areas.find(x => x.idArea === existing.idArea);
        const old = `${a.namaArea} (${a.kapasitas} slot)`;
        a.namaArea = namaArea;
        a.jenisKendaraan = jenisKendaraan;
        a.lingkungan = lingkungan;
        a.kapasitas = kapasitas;
        a.slotTerisi = Math.min(a.slotTerisi, kapasitas);
        curDb.configHistory.unshift({
          id: SiPamanStore.genId('CFG'),
          waktuISO: SiPamanStore.nowISO(),
          admin: session.nama,
          aksi: 'Ubah Area',
          area: a.idArea,
          detailLama: old,
          detailBaru: `${namaArea} (${kapasitas} slot)`
        });
        showToast(`Konfigurasi ${a.idArea} diperbarui.`, 'success');
      } else {
        if (curDb.areas.some(x => x.idArea === idArea)) {
          showToast(`ID Area ${idArea} sudah digunakan.`, 'error');
          return;
        }
        curDb.areas.push({
          idArea, namaArea, jenisKendaraan, lingkungan, kapasitas, slotTerisi: 0, aktif: true,
          jarak: { 'Gedung Utama': 100, 'Gedung Perkuliahan': 120, 'Perpustakaan': 140, 'Student Center & Kantin': 90, 'Masjid Kampus': 160 }
        });
        curDb.configHistory.unshift({
          id: SiPamanStore.genId('CFG'),
          waktuISO: SiPamanStore.nowISO(),
          admin: session.nama,
          aksi: 'Tambah Area Baru',
          area: `${idArea} (${namaArea})`,
          detailLama: '-',
          detailBaru: `${kapasitas} slot • ${jenisKendaraan} • ${lingkungan}`
        });
        showToast(`Area baru ${namaArea} ditambahkan (NFR08).`, 'success');
      }
      SiPamanStore.saveDb(curDb);
      closeModal();
      render();
    };
  }

  function openUserModal(existing) {
    openModal(`
      <div class="p-6">
        <h3 class="text-base font-extrabold mb-1">${existing ? 'Edit Data Civitas' : 'Tambah Civitas Baru'} (FR05)</h3>
        <p class="text-xs text-zinc-500 dark:text-zinc-400 mb-4">${existing ? 'Perbarui informasi akun civitas.' : 'Sandi default akun baru: sipaman123 (di-hash, NFR02).'}</p>
        <form id="usr-modal-form" class="space-y-3">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold mb-1">Nama Lengkap *</label>
              <input id="um-nama" required value="${existing ? escapeHtml(existing.nama) : ''}" class="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-sm" />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Kategori</label>
              <select id="um-kat" class="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-sm">
                ${['Mahasiswa', 'Dosen', 'Tendik'].map(k => `<option ${existing && existing.kategori === k ? 'selected' : ''}>${k}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold mb-1">NIM / NIP *</label>
              <input id="um-nim" required value="${existing ? escapeHtml(existing.nimNip || '') : ''}" class="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated font-mono-code text-sm" />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Email Kampus *</label>
              <input id="um-email" type="email" required value="${existing ? escapeHtml(existing.email) : ''}" class="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-sm" />
            </div>
          </div>
          ${!existing ? `
            <div class="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <div>
                <label class="block text-xs font-bold mb-1">Plat Kendaraan Awal (Opsional)</label>
                <input id="um-plate" placeholder="L 5566 AA" class="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated font-mono-code text-sm uppercase" />
              </div>
              <div>
                <label class="block text-xs font-bold mb-1">Jenis</label>
                <select id="um-vtype" class="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-sm">
                  <option value="Roda Dua">Roda Dua</option>
                  <option value="Roda Empat">Roda Empat</option>
                </select>
              </div>
            </div>
          ` : ''}
          <div class="flex justify-end gap-2 pt-3">
            <button type="button" id="um-cancel" class="btn-press px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-bold">Batal</button>
            <button type="submit" class="btn-press px-4 py-2 rounded-xl bg-telkom hover:bg-telkom-hover text-white text-xs font-bold">Simpan</button>
          </div>
        </form>
      </div>
    `, 'max-w-lg');
    document.getElementById('um-cancel').onclick = closeModal;
    document.getElementById('usr-modal-form').onsubmit = (e) => {
      e.preventDefault();
      const curDb = SiPamanStore.loadDb();
      const nama = document.getElementById('um-nama').value.trim();
      const kategori = document.getElementById('um-kat').value;
      const nimNip = document.getElementById('um-nim').value.trim();
      const email = document.getElementById('um-email').value.trim().toLowerCase();
      if (existing) {
        const u = curDb.users.find(x => x.idPengguna === existing.idPengguna);
        u.nama = nama; u.kategori = kategori; u.nimNip = nimNip; u.email = email;
        showToast(`Data ${nama} diperbarui.`, 'success');
      } else {
        const nu = {
          idPengguna: SiPamanStore.genId('USR-CIV'),
          nama, email, nimNip, kategori, peran: 'civitas',
          passwordHash: SiPamanStore.hashPasswordSync('sipaman123'),
          statusAkun: 'AKTIF'
        };
        curDb.users.push(nu);
        const plateRaw = document.getElementById('um-plate').value.trim();
        if (plateRaw.length >= 5) {
          curDb.vehicles.push({
            idKendaraan: SiPamanStore.genId('KND'),
            idPengguna: nu.idPengguna,
            platNomor: SiPamanStore.normalizePlate(plateRaw),
            jenis: document.getElementById('um-vtype').value,
            warna: 'Standar'
          });
        }
        showToast(`Akun ${nama} berhasil ditambahkan.`, 'success');
      }
      SiPamanStore.saveDb(curDb);
      closeModal();
      render();
    };
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindGlobalControls(render);
    window.addEventListener('storage', (e) => { if (e.key === SiPamanStore.DB_KEY) render(); });
    render();
  });
})();
