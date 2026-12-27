// =========================================================================
// Halaman: civitas.html — Dashboard Khusus Civitas Akademika
// Hak Akses: Mahasiswa, Dosen, Tendik (FR04, FR05, FR06, FR12, FR14, FR15, FR17)
// Mobile-first dengan Bottom Nav 4 Tab & Desktop Responsive Grid
// =========================================================================
(function () {
  const session = SiPamanGuard.requireRole(['civitas'], 'index.html');
  if (!session) return;

  const { escapeHtml, ICONS, showToast, openModal, closeModal, makeQrSvg, downloadCsv, methodBadge, statusBadge, occupancyMeta, renderUtilityControls, bindGlobalControls } = SiPamanUI;

  const state = {
    mobileTab: 'beranda', // beranda | qr | prediksi | riwayat
    selectedVehicleId: null,
    selectedBuilding: SiPamanStore.BUILDINGS[0],
    predAreaId: 'AREA-A',
    predDay: 'Senin',
    logFilter: 'SEMUA',
    logPeriod: 'Bulanan',
    qrToken: SiPamanStore.genToken('SPM'),
    qrSeconds: 60,
    qrCounter: 1
  };

  function buildQrRing(seconds, size = 44) {
    const r = 18;
    const circ = 2 * Math.PI * r;
    const offset = circ * (1 - seconds / 60);
    const stroke = seconds <= 10 ? '#E11D48' : '#059669';
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 44 44" class="-rotate-90 shrink-0">
        <circle cx="22" cy="22" r="${r}" fill="none" stroke="currentColor" stroke-width="4" class="text-zinc-200 dark:text-zinc-800"/>
        <circle id="civ-ring-arc" cx="22" cy="22" r="${r}" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round"
          stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" class="qr-ring-progress"/>
      </svg>
    `;
  }

  function renderQrCard(user, vehicles, activeVeh, activeTx) {
    return `
      <div class="surface-card overflow-hidden shadow-sm">
        <!-- Digital Wallet Pass Header -->
        <div class="bg-telkom text-white p-4 sm:p-5 relative overflow-hidden">
          <div class="absolute inset-0 dot-pattern opacity-60 pointer-events-none"></div>
          <div class="relative z-10 flex items-start justify-between gap-2">
            <div>
              <span class="text-[10px] font-mono-code font-bold uppercase tracking-wider bg-white/15 px-2 py-0.5 rounded-full wf-badge">KTM Digital • FR06</span>
              <h2 class="text-base font-extrabold mt-2 leading-tight">${escapeHtml(user.nama)}</h2>
              <p class="font-mono-code text-xs text-white/80 mt-0.5">${escapeHtml(user.nimNip || '-')}</p>
            </div>
            <span class="px-2.5 py-0.5 rounded-full bg-white text-telkom text-[10px] font-extrabold wf-badge">${escapeHtml(user.kategori || 'Civitas')}</span>
          </div>
          <div class="relative z-10 mt-3 pt-3 border-t border-white/20 flex items-center justify-between text-xs">
            <span class="font-mono-code font-extrabold text-sm tracking-wider">${activeVeh ? escapeHtml(activeVeh.platNomor) : 'Belum ada plat'}</span>
            <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${activeTx ? 'bg-emerald-500 text-white' : 'bg-white/20 text-white'}">
              <span class="w-1.5 h-1.5 rounded-full bg-white ${activeTx ? 'anim-pulse' : ''}"></span>
              ${activeTx ? `DI DALAM • ${escapeHtml(activeTx.kodeSlot)}` : 'DI LUAR AREA'}
            </span>
          </div>
        </div>

        <div class="p-4 sm:p-5 text-center">
          <div class="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-surface-elevated p-4">
            ${makeQrSvg(`${state.qrToken}:${user.nimNip || user.email}:${state.qrCounter}`, 182)}
            <p class="font-mono-code text-sm font-extrabold mt-3 tracking-wider">${escapeHtml(state.qrToken)}</p>
            <div class="mt-3 flex items-center justify-center gap-3">
              <div class="relative flex items-center justify-center">
                ${buildQrRing(state.qrSeconds)}
                <span id="civ-qr-sec" class="absolute font-mono-code text-[11px] font-extrabold">${state.qrSeconds}</span>
              </div>
              <div class="text-left text-[11px] text-zinc-500 dark:text-zinc-400 leading-snug">
                <p class="font-bold text-ink dark:text-zinc-100">Rotasi Otomatis</p>
                <p>Berlaku maks. 60 detik (NFR02)</p>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2 mt-3.5">
            <button type="button" id="btn-refresh-qr" class="btn-press tap-target rounded-xl bg-telkom hover:bg-telkom-hover text-white text-xs font-bold inline-flex items-center justify-center gap-1.5">
              ${ICONS.reset}<span>Segarkan</span>
            </button>
            <button type="button" id="btn-expand-qr" class="btn-press tap-target rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-xs font-bold inline-flex items-center justify-center gap-1.5">
              ${ICONS.maximize}<span>Perbesar Scan</span>
            </button>
          </div>
          <p class="text-[10px] text-zinc-500 dark:text-zinc-400 mt-3 leading-relaxed">
            Akses utama memakai ANPR otomatis (FR08). Tunjukkan QR ini bila kamera tidak mengenali plat. Sumber data identitas: KTM Digital kampus (C06).
          </p>
        </div>
      </div>

      <!-- Kendaraan Terdaftar (FR05: Relasi 1..*) -->
      <div class="surface-card p-4 sm:p-5 shadow-sm">
        <div class="flex items-center justify-between gap-2 mb-3">
          <div>
            <h3 class="text-sm font-extrabold">Kendaraan Saya</h3>
            <p class="text-[11px] text-zinc-500 dark:text-zinc-400">${vehicles.length} kendaraan terdaftar (FR05)</p>
          </div>
          <button type="button" id="btn-add-vehicle" class="btn-press px-3 py-1.5 rounded-xl bg-telkom hover:bg-telkom-hover text-white text-xs font-bold inline-flex items-center gap-1">
            ${ICONS.plus}<span>Tambah</span>
          </button>
        </div>
        <div class="space-y-2">
          ${vehicles.length === 0 ? `<p class="text-xs text-zinc-500 py-4 text-center">Belum ada kendaraan. Klik Tambah untuk mendaftarkan plat.</p>` : vehicles.map(v => {
            const isActive = activeVeh && activeVeh.idKendaraan === v.idKendaraan;
            return `
              <div class="p-3 rounded-xl border transition flex items-center justify-between gap-2 ${isActive ? 'border-telkom bg-telkom-tint/60 dark:bg-telkom/10' : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-surface-elevated'}">
                <button type="button" data-select-veh="${escapeHtml(v.idKendaraan)}" class="flex-1 text-left">
                  <div class="flex items-center gap-2">
                    <span class="font-mono-code font-extrabold text-sm">${escapeHtml(v.platNomor)}</span>
                    ${isActive ? `<span class="text-[9px] font-bold px-1.5 py-0.5 rounded bg-telkom text-white wf-badge">Aktif</span>` : ''}
                  </div>
                  <p class="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">${escapeHtml(v.jenis)} • Warna ${escapeHtml(v.warna)}</p>
                </button>
                <div class="flex items-center gap-1">
                  <button type="button" data-edit-veh="${escapeHtml(v.idKendaraan)}" title="Edit" class="btn-press p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:border-telkom text-zinc-500 hover:text-telkom">${ICONS.edit}</button>
                  <button type="button" data-del-veh="${escapeHtml(v.idKendaraan)}" title="Hapus" class="btn-press p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:border-rose-500 text-zinc-500 hover:text-rose-600">${ICONS.trash}</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderSlotsAndRec(activeAreas, activeVeh) {
    const vType = activeVeh ? activeVeh.jenis : 'Roda Dua';
    const recs = activeAreas
      .filter(a => a.jenisKendaraan === vType && a.slotTerisi < a.kapasitas)
      .map(a => ({ ...a, dist: a.jarak[state.selectedBuilding] ?? 150, avail: a.kapasitas - a.slotTerisi }))
      .sort((a, b) => a.dist - b.dist);
    const best = recs[0];

    return `
      <!-- Informasi Slot Real-Time (FR14) -->
      <div class="surface-card p-4 sm:p-5 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 class="text-base font-extrabold">Ketersediaan Slot Real-Time</h3>
            <p class="text-[11px] text-zinc-500 dark:text-zinc-400">Diperbarui seketika dari gerbang masuk &amp; keluar (FR03, FR14)</p>
          </div>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold wf-badge">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 anim-pulse"></span> Live Sync
          </span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${activeAreas.map(a => {
            const avail = Math.max(0, a.kapasitas - a.slotTerisi);
            const meta = occupancyMeta(a.slotTerisi, a.kapasitas);
            return `
              <div class="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-surface-elevated p-3.5">
                <div class="flex items-start justify-between gap-2 mb-2">
                  <div class="min-w-0">
                    <p class="text-xs font-extrabold truncate">${escapeHtml(a.namaArea)}</p>
                    <p class="text-[10px] text-zinc-500 dark:text-zinc-400">${escapeHtml(a.jenisKendaraan)} • ${escapeHtml(a.lingkungan)}</p>
                  </div>
                  <span class="px-2 py-0.5 rounded-full border text-[10px] font-bold shrink-0 wf-badge ${meta.pill}">${meta.label}</span>
                </div>
                <div class="flex items-baseline justify-between mt-3 mb-1.5">
                  <span class="text-[11px] text-zinc-500 dark:text-zinc-400">Terisi <strong class="font-mono-code text-ink dark:text-zinc-100">${a.slotTerisi}/${a.kapasitas}</strong></span>
                  <span class="font-mono-code text-sm font-extrabold">${avail} <span class="text-[10px] font-sans font-semibold text-zinc-500">kosong</span></span>
                </div>
                <div class="w-full h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                  <div class="h-full rounded-full transition-all duration-500 ${meta.bar}" style="width:${meta.pct}%"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Rekomendasi Slot Terdekat (FR15 — extend FR14) -->
      <div class="surface-card p-4 sm:p-5 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <span class="inline-flex items-center gap-1 text-[10px] font-mono-code font-bold uppercase text-blue-600 dark:text-blue-400">${ICONS.compass} Sistem Cerdas • FR15</span>
            <h3 class="text-base font-extrabold mt-0.5">Rekomendasi Slot Terdekat</h3>
          </div>
          <div class="flex items-center gap-2">
            <label class="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400" for="sel-building">Tujuan:</label>
            <select id="sel-building" class="px-3 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-xs font-bold">
              ${SiPamanStore.BUILDINGS.map(b => `<option value="${escapeHtml(b)}" ${b === state.selectedBuilding ? 'selected' : ''}>${escapeHtml(b)}</option>`).join('')}
            </select>
          </div>
        </div>

        ${best ? `
          <div class="rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50/80 dark:bg-blue-950/35 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span class="inline-block px-2 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold mb-1.5 wf-badge">#1 Paling Dekat • ${escapeHtml(vType)}</span>
              <p class="text-sm sm:text-base font-extrabold">${escapeHtml(best.namaArea)}</p>
              <p class="text-xs text-zinc-600 dark:text-zinc-300 mt-1">
                Jarak ke ${escapeHtml(state.selectedBuilding)}: <strong>${best.dist} m</strong> (~${Math.max(1, Math.round(best.dist / 70))} mnt jalan kaki) • <strong>${best.avail} slot tersedia</strong>
              </p>
            </div>
            <div class="surface-card px-4 py-2.5 text-center shrink-0">
              <p class="text-[10px] uppercase font-bold text-zinc-400">Saran Slot</p>
              <p class="font-mono-code text-lg font-extrabold text-blue-600 dark:text-blue-400">${escapeHtml(best.idArea.slice(-1))}-${String(best.slotTerisi + 1).padStart(3, '0')}</p>
            </div>
          </div>
          ${recs.length > 1 ? `
            <div class="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              ${recs.slice(1, 3).map((alt, i) => `
                <div class="surface-soft rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <p class="font-bold">#${i + 2} ${escapeHtml(alt.namaArea)}</p>
                    <p class="text-[11px] text-zinc-500 dark:text-zinc-400">${alt.dist} m • ${alt.avail} kosong</p>
                  </div>
                  <span class="font-mono-code font-bold text-zinc-500">${escapeHtml(alt.idArea)}</span>
                </div>
              `).join('')}
            </div>
          ` : ''}
        ` : `<p class="text-xs font-semibold text-rose-600 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900">Seluruh area parkir untuk ${escapeHtml(vType)} saat ini penuh.</p>`}
      </div>
    `;
  }

  function renderPrediction(activeAreas) {
    if (!activeAreas.some(a => a.idArea === state.predAreaId) && activeAreas[0]) {
      state.predAreaId = activeAreas[0].idArea;
    }
    const pred = SiPamanStore.getHourlyPrediction(state.predAreaId, state.predDay);
    const peak = pred.reduce((m, x) => x.pct > m.pct ? x : m, pred[0]);
    const calm = pred.filter(x => x.pct < 55).slice(0, 2);

    return `
      <div class="surface-card p-4 sm:p-5 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <span class="inline-flex items-center gap-1 text-[10px] font-mono-code font-bold uppercase text-blue-600 dark:text-blue-400">${ICONS.chart} Sistem Cerdas • FR17</span>
            <h3 class="text-base font-extrabold mt-0.5">Prediksi Kepadatan Parkir (06.00 – 22.00 WIB)</h3>
          </div>
          <div class="flex items-center gap-2">
            <select id="sel-pred-area" class="px-2.5 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-xs font-bold">
              ${activeAreas.map(a => `<option value="${escapeHtml(a.idArea)}" ${a.idArea === state.predAreaId ? 'selected' : ''}>${escapeHtml(a.idArea)}</option>`).join('')}
            </select>
            <select id="sel-pred-day" class="px-2.5 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-xs font-bold">
              ${SiPamanStore.DAYS.map(d => `<option value="${d}" ${d === state.predDay ? 'selected' : ''}>${d}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5 mb-4 text-xs">
          <div class="surface-soft rounded-xl p-3">
            <p class="text-[10px] font-bold uppercase text-zinc-400">Estimasi Jam Puncak</p>
            <p class="font-mono-code text-sm font-extrabold text-rose-600 dark:text-rose-400 mt-0.5">${peak.jam} WIB (${peak.pct}%)</p>
          </div>
          <div class="surface-soft rounded-xl p-3">
            <p class="text-[10px] font-bold uppercase text-zinc-400">Saran Datang Lebih Longgar</p>
            <p class="font-mono-code text-sm font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">${calm.length ? calm.map(c => c.jam).join(', ') : 'Pagi < 07.00'}</p>
          </div>
        </div>

        <div class="h-44 flex items-end gap-1 sm:gap-1.5 pt-4 pb-1 px-1 overflow-x-auto">
          ${pred.map(item => {
            const cls = item.pct >= 85 ? 'bg-rose-600' : item.pct >= 65 ? 'bg-amber-500' : 'bg-blue-600 dark:bg-blue-500';
            return `
              <div class="flex-1 min-w-[16px] flex flex-col items-center gap-1.5 group">
                <span class="font-mono-code text-[9px] text-zinc-500 dark:text-zinc-400 opacity-0 group-hover:opacity-100 transition">${item.pct}%</span>
                <div class="w-full rounded-t-md transition-all duration-300 ${cls}" style="height:${Math.max(8, Math.round(item.pct * 1.2))}px" title="${item.jam} WIB • ${item.pct}% (${item.label})"></div>
                <span class="font-mono-code text-[9px] text-zinc-400">${item.jam.slice(0, 2)}</span>
              </div>
            `;
          }).join('')}
        </div>

        <div class="flex flex-wrap items-center gap-4 text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
          <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-blue-600"></span>Sepi / Sedang (&lt;65%)</span>
          <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-amber-500"></span>Padat (65–84%)</span>
          <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-rose-600"></span>Puncak (≥85%)</span>
        </div>
      </div>
    `;
  }

  function renderHistory(db, user, vehicles) {
    const plates = vehicles.map(v => SiPamanStore.normalizePlate(v.platNomor));
    let logs = db.transactions.filter(t => t.idPengguna === user.idPengguna || plates.includes(SiPamanStore.normalizePlate(t.platNomor)));
    logs = SiPamanStore.filterTransactionsByPeriod(logs, state.logPeriod);
    if (state.logFilter !== 'SEMUA') logs = logs.filter(t => t.status === state.logFilter);

    return `
      <div class="surface-card p-4 sm:p-5 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 class="text-base font-extrabold">Riwayat Parkir Pribadi (FR12)</h3>
            <p class="text-[11px] text-zinc-500 dark:text-zinc-400">${logs.length} catatan transaksi ditemukan</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <select id="sel-log-period" class="px-2.5 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-xs font-semibold">
              ${['Harian', 'Mingguan', 'Bulanan', 'Semua'].map(p => `<option ${p === state.logPeriod ? 'selected' : ''}>${p}</option>`).join('')}
            </select>
            <select id="sel-log-status" class="px-2.5 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-xs font-semibold">
              <option value="SEMUA" ${state.logFilter === 'SEMUA' ? 'selected' : ''}>Semua Status</option>
              <option value="AKTIF" ${state.logFilter === 'AKTIF' ? 'selected' : ''}>Aktif</option>
              <option value="SELESAI" ${state.logFilter === 'SELESAI' ? 'selected' : ''}>Selesai</option>
            </select>
            <button type="button" id="btn-export-my-csv" class="btn-press px-3 py-1.5 rounded-xl bg-ink dark:bg-zinc-100 dark:text-ink text-white text-xs font-bold inline-flex items-center gap-1.5">
              ${ICONS.download}<span class="hidden sm:inline">Unduh CSV</span>
            </button>
          </div>
        </div>
        <div class="overflow-x-auto thin-scroll">
          <table class="w-full text-left text-xs min-w-[540px]">
            <thead>
              <tr class="border-b border-zinc-200 dark:border-zinc-800 text-[10px] uppercase tracking-wider text-zinc-400">
                <th class="py-2 pr-3">Plat</th>
                <th class="py-2 pr-3">Masuk</th>
                <th class="py-2 pr-3">Keluar</th>
                <th class="py-2 pr-3">Area / Slot</th>
                <th class="py-2 pr-3">Metode</th>
                <th class="py-2">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-zinc-100 dark:divide-zinc-800/70">
              ${logs.length === 0 ? `<tr><td colspan="6" class="py-8 text-center text-zinc-400">Belum ada riwayat parkir pada periode ini.</td></tr>` : logs.map(t => `
                <tr class="hover:bg-zinc-50 dark:hover:bg-surface-elevated/60">
                  <td class="py-2.5 pr-3 font-mono-code font-bold">${escapeHtml(t.platNomor)}</td>
                  <td class="py-2.5 pr-3 font-mono-code text-[11px]">${escapeHtml(SiPamanStore.formatDateTimeWIB(t.waktuMasukISO))}</td>
                  <td class="py-2.5 pr-3 font-mono-code text-[11px]">${t.waktuKeluarISO ? escapeHtml(SiPamanStore.formatTimeWIB(t.waktuKeluarISO)) : '—'}</td>
                  <td class="py-2.5 pr-3 font-semibold">${escapeHtml(t.idArea)} • ${escapeHtml(t.kodeSlot)}</td>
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

  function render() {
    const db = SiPamanStore.loadDb();
    const user = SiPamanStore.findUserById(db, session.idPengguna) || session;
    const vehicles = SiPamanStore.getUserVehicles(db, user.idPengguna);
    if (!state.selectedVehicleId || !vehicles.some(v => v.idKendaraan === state.selectedVehicleId)) {
      state.selectedVehicleId = vehicles[0] ? vehicles[0].idKendaraan : null;
    }
    const activeVeh = vehicles.find(v => v.idKendaraan === state.selectedVehicleId) || null;
    const activeTx = activeVeh ? SiPamanStore.getActiveTransactionByPlate(db, activeVeh.platNomor) : null;
    const activeAreas = db.areas.filter(a => a.aktif);

    const qrBlock = renderQrCard(user, vehicles, activeVeh, activeTx);
    const slotBlock = renderSlotsAndRec(activeAreas, activeVeh);
    const predBlock = renderPrediction(activeAreas);
    const histBlock = renderHistory(db, user, vehicles);

    document.getElementById('app').innerHTML = `
      <div class="telkom-accent-bar"></div>
      <!-- Sticky Top Bar -->
      <header class="sticky top-0 z-40 bg-white/95 dark:bg-surface-dark/95 backdrop-blur border-b border-zinc-200 dark:border-zinc-800 no-print">
        <div class="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-9 h-9 rounded-xl bg-telkom text-white flex items-center justify-center shrink-0">${ICONS.logo}</div>
            <div class="leading-tight truncate">
              <div class="flex items-center gap-2">
                <span class="font-extrabold text-sm sm:text-base tracking-tight">SiPaman</span>
                <span class="hidden sm:inline-block text-[10px] font-mono-code font-bold px-1.5 py-0.5 rounded bg-telkom-tint text-telkom border border-telkom/20 wf-badge">${escapeHtml(user.kategori || 'Civitas')}</span>
              </div>
              <p class="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">${escapeHtml(user.nama)}</p>
            </div>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            ${renderUtilityControls({ showReset: false })}
            <button type="button" data-action="logout" title="Keluar" class="btn-press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:border-rose-500 hover:text-rose-600 text-xs font-bold">
              ${ICONS.logout}<span class="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <!-- Main Responsive Content -->
      <main class="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-5 pb-24 lg:pb-8">
        <!-- Mobile View: single focused tab -->
        <div class="lg:hidden space-y-4 fade-in">
          ${state.mobileTab === 'beranda' ? slotBlock : ''}
          ${state.mobileTab === 'qr' ? qrBlock : ''}
          ${state.mobileTab === 'prediksi' ? predBlock : ''}
          ${state.mobileTab === 'riwayat' ? histBlock : ''}
        </div>

        <!-- Desktop View: Bento 2-Column -->
        <div class="hidden lg:grid grid-cols-12 gap-5 items-start fade-in">
          <div class="col-span-4 space-y-5 sticky top-20">${qrBlock}</div>
          <div class="col-span-8 space-y-5">
            ${slotBlock}
            ${predBlock}
            ${histBlock}
          </div>
        </div>
      </main>

      <!-- Mobile Bottom Navigation Bar (4 tab mudah dijangkau satu jempol) -->
      <nav class="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-surface-dark/95 backdrop-blur border-t border-zinc-200 dark:border-zinc-800 px-2 py-1.5 no-print" aria-label="Navigasi Civitas">
        <div class="grid grid-cols-4 gap-1">
          ${[
            ['beranda', 'Slot', ICONS.parking],
            ['qr', 'KTM QR', ICONS.qr],
            ['prediksi', 'Prediksi', ICONS.chart],
            ['riwayat', 'Riwayat', ICONS.history]
          ].map(([key, label, icon]) => `
            <button type="button" data-mtab="${key}" class="btn-press flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-bold gap-0.5 ${state.mobileTab === key ? 'bg-telkom-tint dark:bg-telkom/20 text-telkom' : 'text-zinc-500 dark:text-zinc-400'}">
              ${icon}<span>${label}</span>
            </button>
          `).join('')}
        </div>
      </nav>
    `;

    // Bind events (using querySelectorAll so both hidden desktop/mobile DOM nodes stay synced when visible)
    document.querySelectorAll('[data-mtab]').forEach(btn => {
      btn.onclick = () => { state.mobileTab = btn.dataset.mtab; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    });

    document.querySelectorAll('#btn-refresh-qr').forEach(btn => {
      btn.onclick = () => {
        state.qrToken = SiPamanStore.genToken('SPM');
        state.qrSeconds = 60;
        state.qrCounter++;
        render();
        showToast('Token QR Dinamis diperbarui (berlaku 60 detik).', 'success');
      };
    });

    document.querySelectorAll('#btn-expand-qr').forEach(btn => {
      btn.onclick = () => {
        openModal(`
          <div class="p-6 text-center bg-white text-zinc-900 rounded-2xl">
            <p class="text-[11px] font-mono-code font-bold uppercase text-telkom mb-1">Mode Pemindai Terang • FR06</p>
            <h3 class="text-lg font-extrabold">${escapeHtml(user.nama)}</h3>
            <p class="font-mono-code text-xs text-zinc-500 mb-4">${escapeHtml(user.nimNip || '')} • ${activeVeh ? escapeHtml(activeVeh.platNomor) : ''}</p>
            ${makeQrSvg(`${state.qrToken}:${user.nimNip || user.email}:${state.qrCounter}`, 250)}
            <p class="font-mono-code text-lg font-extrabold mt-4 tracking-widest">${escapeHtml(state.qrToken)}</p>
            <p class="text-xs text-zinc-500 mt-1">Arahkan layar ini ke pemindai QR gerbang.</p>
            <button type="button" id="close-qr-big" class="btn-press mt-5 w-full py-2.5 rounded-xl bg-telkom text-white text-xs font-bold">Tutup</button>
          </div>
        `, 'max-w-sm');
        document.getElementById('close-qr-big').onclick = closeModal;
      };
    });

    document.querySelectorAll('[data-select-veh]').forEach(btn => {
      btn.onclick = () => { state.selectedVehicleId = btn.dataset.selectVeh; render(); };
    });

    document.querySelectorAll('#btn-add-vehicle').forEach(btn => {
      btn.onclick = () => openVehicleModal(user, null);
    });
    document.querySelectorAll('[data-edit-veh]').forEach(btn => {
      btn.onclick = () => {
        const v = vehicles.find(x => x.idKendaraan === btn.dataset.editVeh);
        if (v) openVehicleModal(user, v);
      };
    });
    document.querySelectorAll('[data-del-veh]').forEach(btn => {
      btn.onclick = () => {
        const v = vehicles.find(x => x.idKendaraan === btn.dataset.delVeh);
        if (!v) return;
        const curDb = SiPamanStore.loadDb();
        curDb.vehicles = curDb.vehicles.filter(x => x.idKendaraan !== v.idKendaraan);
        SiPamanStore.saveDb(curDb);
        showToast(`Kendaraan ${v.platNomor} dihapus dari akun Anda.`, 'info');
        render();
      };
    });

    document.querySelectorAll('#sel-building').forEach(el => {
      el.onchange = (e) => { state.selectedBuilding = e.target.value; render(); };
    });
    document.querySelectorAll('#sel-pred-area').forEach(el => {
      el.onchange = (e) => { state.predAreaId = e.target.value; render(); };
    });
    document.querySelectorAll('#sel-pred-day').forEach(el => {
      el.onchange = (e) => { state.predDay = e.target.value; render(); };
    });
    document.querySelectorAll('#sel-log-period').forEach(el => {
      el.onchange = (e) => { state.logPeriod = e.target.value; render(); };
    });
    document.querySelectorAll('#sel-log-status').forEach(el => {
      el.onchange = (e) => { state.logFilter = e.target.value; render(); };
    });
    document.querySelectorAll('#btn-export-my-csv').forEach(btn => {
      btn.onclick = () => {
        const plates = vehicles.map(v => SiPamanStore.normalizePlate(v.platNomor));
        let rows = db.transactions.filter(t => t.idPengguna === user.idPengguna || plates.includes(SiPamanStore.normalizePlate(t.platNomor)));
        rows = SiPamanStore.filterTransactionsByPeriod(rows, state.logPeriod);
        if (state.logFilter !== 'SEMUA') rows = rows.filter(t => t.status === state.logFilter);
        downloadCsv('riwayat_parkir_saya.csv',
          ['ID Transaksi', 'Plat', 'Area', 'Slot', 'Waktu Masuk', 'Waktu Keluar', 'Metode', 'Status'],
          rows.map(t => [t.idTransaksi, t.platNomor, t.idArea, t.kodeSlot, SiPamanStore.formatDateTimeWIB(t.waktuMasukISO), t.waktuKeluarISO ? SiPamanStore.formatDateTimeWIB(t.waktuKeluarISO) : '-', t.metodeVerifikasi, t.status])
        );
      };
    });
  }

  function openVehicleModal(user, existing) {
    openModal(`
      <div class="p-6">
        <h3 class="text-base font-extrabold mb-1">${existing ? 'Ubah Data Kendaraan' : 'Tambah Kendaraan Baru'} (FR05)</h3>
        <p class="text-xs text-zinc-500 dark:text-zinc-400 mb-4">Satu akun Civitas Akademika dapat mendaftarkan lebih dari satu kendaraan.</p>
        <form id="veh-modal-form" class="space-y-3">
          <div>
            <label class="block text-xs font-bold mb-1">Plat Nomor *</label>
            <input id="vm-plate" required value="${existing ? escapeHtml(existing.platNomor) : ''}" placeholder="Contoh: L 2026 OK"
              class="tap-target w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated font-mono-code text-sm uppercase focus:outline-none focus:border-telkom" />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold mb-1">Jenis Kendaraan</label>
              <select id="vm-type" class="tap-target w-full px-3 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-sm">
                <option value="Roda Dua" ${existing && existing.jenis === 'Roda Dua' ? 'selected' : ''}>Roda Dua</option>
                <option value="Roda Empat" ${existing && existing.jenis === 'Roda Empat' ? 'selected' : ''}>Roda Empat</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Warna *</label>
              <input id="vm-color" required value="${existing ? escapeHtml(existing.warna) : ''}" placeholder="Hitam"
                class="tap-target w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-sm" />
            </div>
          </div>
          <div class="flex justify-end gap-2 pt-3">
            <button type="button" id="vm-cancel" class="btn-press px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-bold">Batal</button>
            <button type="submit" class="btn-press px-4 py-2 rounded-xl bg-telkom hover:bg-telkom-hover text-white text-xs font-bold">${existing ? 'Simpan Perubahan' : 'Daftarkan'}</button>
          </div>
        </form>
      </div>
    `, 'max-w-md');
    document.getElementById('vm-cancel').onclick = closeModal;
    document.getElementById('veh-modal-form').onsubmit = (e) => {
      e.preventDefault();
      const platNomor = SiPamanStore.normalizePlate(document.getElementById('vm-plate').value);
      const jenis = document.getElementById('vm-type').value;
      const warna = document.getElementById('vm-color').value.trim();
      if (platNomor.length < 5) {
        showToast('Nomor plat minimal 5 karakter.', 'error');
        return;
      }
      const curDb = SiPamanStore.loadDb();
      const dup = curDb.vehicles.find(v => SiPamanStore.normalizePlate(v.platNomor) === platNomor && (!existing || v.idKendaraan !== existing.idKendaraan));
      if (dup) {
        showToast(`Plat ${platNomor} sudah terdaftar.`, 'error');
        return;
      }
      if (existing) {
        const target = curDb.vehicles.find(v => v.idKendaraan === existing.idKendaraan);
        if (target) { target.platNomor = platNomor; target.jenis = jenis; target.warna = warna; }
        showToast(`Data kendaraan ${platNomor} diperbarui.`, 'success');
      } else {
        const nv = { idKendaraan: SiPamanStore.genId('KND'), idPengguna: user.idPengguna, platNomor, jenis, warna };
        curDb.vehicles.push(nv);
        state.selectedVehicleId = nv.idKendaraan;
        showToast(`Kendaraan ${platNomor} terdaftar & langsung dikenali di Petugas Gate!`, 'success');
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

    // Timer rotasi QR Dinamis 60 detik (NFR02)
    setInterval(() => {
      state.qrSeconds--;
      if (state.qrSeconds <= 0) {
        state.qrToken = SiPamanStore.genToken('SPM');
        state.qrSeconds = 60;
        state.qrCounter++;
        render();
      } else {
        const r = 18;
        const circ = 2 * Math.PI * r;
        const offset = circ * (1 - state.qrSeconds / 60);
        const stroke = state.qrSeconds <= 10 ? '#E11D48' : '#059669';
        document.querySelectorAll('#civ-qr-sec').forEach(el => { el.textContent = state.qrSeconds; });
        document.querySelectorAll('#civ-ring-arc').forEach(el => {
          el.setAttribute('stroke-dashoffset', offset.toFixed(2));
          el.setAttribute('stroke', stroke);
        });
      }
    }, 1000);
  });
})();
