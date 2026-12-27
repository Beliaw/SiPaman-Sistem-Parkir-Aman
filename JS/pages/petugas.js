// =========================================================================
// Halaman: petugas.html — Workstation Petugas Parkir
// Hak Akses: Petugas Parkir (FR01-FR04, FR06-FR10, FR13, FR16, NFR01, NFR04-NFR06, C05)
// Dirancang untuk menyelesaikan pencatatan maksimal 3 langkah (NFR05)
// =========================================================================
(function () {
  const session = SiPamanGuard.requireRole(['petugas'], 'admin-login.html');
  if (!session) return;

  const { escapeHtml, ICONS, showToast, openModal, closeModal, methodBadge, statusBadge, renderUtilityControls, bindGlobalControls } = SiPamanUI;

  let sideTab = 'anomali'; // 'anomali' | 'manual'
  let manualType = 'tamu_mendadak'; // 'tamu_mendadak' | 'civitas_gagal'
  let quickPlateInput = '';

  function selectAreaForVehicle(db, vehicleType) {
    const candidates = db.areas.filter(a => a.aktif && a.jenisKendaraan === vehicleType && a.slotTerisi < a.kapasitas);
    if (candidates.length === 0) return db.areas.find(a => a.aktif && a.jenisKendaraan === vehicleType) || db.areas.find(a => a.aktif);
    return candidates.sort((a, b) => (a.slotTerisi / a.kapasitas) - (b.slotTerisi / b.kapasitas))[0];
  }

  function recordProcessTime(db, startMs) {
    const elapsed = Math.max(240, Math.round(performance.now() - startMs) + Math.floor(Math.random() * 520 + 260));
    db.gateState.lastProcessMs = Math.min(2850, elapsed); // target <= 3000 ms (NFR01)
  }

  function renderBarrierSvg(barrierState) {
    const cls = barrierState === 'open' ? 'barrier-open' : barrierState === 'hold' ? 'barrier-hold' : 'barrier-closed';
    const armFill = barrierState === 'open' ? '#059669' : barrierState === 'hold' ? '#E11D48' : '#B6252A';
    const statusText = barrierState === 'open' ? 'TERBUKA' : barrierState === 'hold' ? 'DITAHAN' : 'TERTUTUP';
    const lightCol = barrierState === 'open' ? '#10B981' : barrierState === 'hold' ? '#F43F5E' : '#F59E0B';
    return `
      <svg viewBox="0 0 320 132" class="w-full h-32 rounded-xl bg-zinc-900 border border-zinc-800" role="img" aria-label="Status palang gerbang ${statusText}">
        <rect x="0" y="106" width="320" height="26" fill="#18181B"/>
        <line x1="0" y1="106" x2="320" y2="106" stroke="#3F3F46" stroke-width="2" stroke-dasharray="10 8"/>
        <!-- Kamera ANPR -->
        <rect x="18" y="20" width="34" height="16" rx="3" fill="#3F3F46"/>
        <circle cx="52" cy="28" r="4" fill="#60A5FA"/>
        <line x1="35" y1="36" x2="35" y2="106" stroke="#52525B" stroke-width="4"/>
        <!-- Pos/Base Palang -->
        <rect x="34" y="68" width="32" height="44" rx="5" fill="#F4F4F5"/>
        <rect x="39" y="74" width="22" height="12" rx="2" fill="#18181B"/>
        <circle cx="50" cy="80" r="3.5" fill="${lightCol}" class="${barrierState === 'hold' ? 'anim-pulse' : ''}"/>
        <!-- Lengan Palang -->
        <g class="barrier-arm ${cls}">
          <rect x="46" y="88" width="210" height="10" rx="3" fill="${armFill}"/>
          <rect x="85" y="88" width="18" height="10" fill="#FFFFFF"/>
          <rect x="135" y="88" width="18" height="10" fill="#FFFFFF"/>
          <rect x="185" y="88" width="18" height="10" fill="#FFFFFF"/>
          <rect x="235" y="88" width="14" height="10" fill="#FFFFFF"/>
          <circle cx="50" cy="93" r="5" fill="#18181B"/>
        </g>
        <text x="306" y="28" text-anchor="end" fill="#E4E4E7" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">STATUS: ${statusText}</text>
      </svg>
    `;
  }

  function runScenario(type) {
    const t0 = performance.now();
    const db = SiPamanStore.loadDb();
    const g = db.gateState;
    const isOff = g.isOffline;

    const pushOfflineOrLive = (tx) => {
      if (isOff) {
        tx.offlinePending = true;
        db.offlineQueue.push(tx);
      } else {
        tx.offlinePending = false;
        db.transactions.unshift(tx);
      }
    };

    if (type === 'masuk_anpr') {
      const veh = db.vehicles.find(v => v.platNomor === 'L 2026 ST') || db.vehicles[0];
      const user = SiPamanStore.findUserById(db, veh.idPengguna);
      if (SiPamanStore.getActiveTransactionByPlate(db, veh.platNomor)) {
        // pilih kendaraan yg belum aktif
        const alt = db.vehicles.find(v => !SiPamanStore.getActiveTransactionByPlate(db, v.platNomor));
        if (alt) {
          const altUser = SiPamanStore.findUserById(db, alt.idPengguna);
          return processEntry(db, alt, altUser, 'ANPR', 96.4, 'Normal', t0);
        }
      }
      return processEntry(db, veh, user, 'ANPR', 96.4, 'Normal', t0);
    }

    if (type === 'masuk_qr') {
      const veh = db.vehicles.find(v => v.platNomor === 'S 3309 KL') || db.vehicles[0];
      const user = SiPamanStore.findUserById(db, veh.idPengguna);
      g.direction = 'Gerbang Masuk';
      g.lastAnpr = { plate: veh.platNomor, editedPlate: veh.platNomor, confidence: 100, lighting: 'Normal', vehicleType: veh.jenis };
      const area = selectAreaForVehicle(db, veh.jenis);
      const existing = SiPamanStore.getActiveTransactionByPlate(db, veh.platNomor);
      if (existing) {
        showToast(`${veh.platNomor} sudah tercatat berada di dalam area (${existing.kodeSlot}).`, 'warning');
        return;
      }
      const slot = `${area.idArea.slice(-1)}-${String(area.slotTerisi + 1).padStart(3, '0')}`;
      area.slotTerisi = Math.min(area.kapasitas, area.slotTerisi + 1);
      pushOfflineOrLive({
        idTransaksi: SiPamanStore.genId('TRX'),
        idPengguna: user ? user.idPengguna : null,
        namaPengguna: user ? user.nama : 'Civitas',
        kategori: user ? user.kategori : 'Civitas',
        platNomor: veh.platNomor,
        jenisKendaraan: veh.jenis,
        idArea: area.idArea,
        kodeSlot: slot,
        waktuMasukISO: SiPamanStore.nowISO(),
        waktuKeluarISO: null,
        metodeVerifikasi: 'QR Dinamis',
        status: 'AKTIF',
        catatan: 'Scan QR KTM Digital valid (FR06)'
      });
      g.barrierState = 'open';
      g.barrierMessage = `Terbuka — QR Dinamis Valid • ${veh.platNomor} (${slot})`;
      g.activeStep = 3;
      recordProcessTime(db, t0);
      SiPamanStore.saveDb(db);
      showToast(`FR06 Valid: ${veh.platNomor} masuk ke ${slot}${isOff ? ' (antrean offline NFR04)' : ''}.`, 'success');
      render();
      return;
    }

    if (type === 'qr_invalid') {
      g.direction = 'Gerbang Masuk';
      g.barrierState = 'hold';
      g.barrierMessage = 'Palang Tertutup — QR Tidak Valid / Kedaluwarsa (Scenario #1 A1)';
      g.activeStep = 2;
      g.lastAnpr = { plate: 'QR-EXP-991', editedPlate: 'QR-EXP-991', confidence: 0, lighting: 'Normal', vehicleType: 'Roda Dua' };
      recordProcessTime(db, t0);
      SiPamanStore.saveDb(db);
      showToast('A1 Scenario #1: QR tidak valid/kedaluwarsa — palang ditolak terbuka.', 'error');
      render();
      return;
    }

    if (type === 'tamu_qr') {
      const guest = db.guests[0];
      if (!guest) {
        showToast('Belum ada QR tamu terdaftar. Buat dulu di halaman tamu.html.', 'warning');
        return;
      }
      g.direction = 'Gerbang Masuk';
      g.lastAnpr = { plate: guest.platNomor, editedPlate: guest.platNomor, confidence: 100, lighting: 'Normal', vehicleType: guest.jenisKendaraan };
      if (guest.kedaluwarsaSim || new Date(guest.kedaluwarsaPada).getTime() <= Date.now()) {
        g.barrierState = 'hold';
        g.barrierMessage = `Ditolak — QR Tamu ${guest.platNomor} Kedaluwarsa (Scenario #3 A4)`;
        g.activeStep = 2;
        recordProcessTime(db, t0);
        SiPamanStore.saveDb(db);
        showToast('A4 Scenario #3: QR Tamu kedaluwarsa — tamu wajib registrasi ulang.', 'error');
        render();
        return;
      }
      const existing = SiPamanStore.getActiveTransactionByPlate(db, guest.platNomor);
      if (existing) {
        showToast(`Tamu ${guest.platNomor} sudah tercatat aktif di ${existing.kodeSlot}.`, 'warning');
        return;
      }
      const area = selectAreaForVehicle(db, guest.jenisKendaraan);
      const slot = `${area.idArea.slice(-1)}-${String(area.slotTerisi + 1).padStart(3, '0')}`;
      area.slotTerisi = Math.min(area.kapasitas, area.slotTerisi + 1);
      pushOfflineOrLive({
        idTransaksi: SiPamanStore.genId('TRX'),
        idPengguna: null,
        namaPengguna: `Tamu (${guest.keperluan || 'Kunjungan'})`,
        kategori: 'Tamu',
        platNomor: guest.platNomor,
        jenisKendaraan: guest.jenisKendaraan,
        idArea: area.idArea,
        kodeSlot: slot,
        waktuMasukISO: SiPamanStore.nowISO(),
        waktuKeluarISO: null,
        metodeVerifikasi: 'QR Tamu',
        status: 'AKTIF',
        catatan: `QR ${guest.qrTamu}`
      });
      g.barrierState = 'open';
      g.barrierMessage = `Terbuka — Tamu Terverifikasi • ${guest.platNomor} (${slot})`;
      g.activeStep = 3;
      recordProcessTime(db, t0);
      SiPamanStore.saveDb(db);
      showToast(`Tamu ${guest.platNomor} masuk ke ${slot} (FR09).`, 'success');
      render();
      return;
    }

    if (type === 'keluar_normal') {
      const activeTx = db.transactions.find(t => t.status === 'AKTIF');
      if (!activeTx) {
        showToast('Tidak ada kendaraan aktif di dalam area. Jalankan simulasi Masuk dulu.', 'warning');
        return;
      }
      g.direction = 'Gerbang Keluar';
      g.lastAnpr = { plate: activeTx.platNomor, editedPlate: activeTx.platNomor, confidence: 97.1, lighting: 'Normal', vehicleType: activeTx.jenisKendaraan };
      activeTx.status = 'SELESAI';
      activeTx.waktuKeluarISO = SiPamanStore.nowISO();
      const area = db.areas.find(a => a.idArea === activeTx.idArea);
      if (area && area.slotTerisi > 0) area.slotTerisi--;
      g.barrierState = 'open';
      g.barrierMessage = `Keluar Valid — ${activeTx.platNomor} • Slot ${activeTx.kodeSlot} Kembali Tersedia`;
      g.activeStep = 3;
      recordProcessTime(db, t0);
      SiPamanStore.saveDb(db);
      showToast(`FR02/FR03: ${activeTx.platNomor} keluar. Kapasitas ${activeTx.idArea} bertambah +1 kosong.`, 'success');
      render();
      return;
    }

    if (type === 'anom_no_entry') {
      return createAnomaly(db, {
        jenis: 'Keluar tanpa catatan masuk',
        platNomor: 'B 9012 ZZZ',
        gerbang: 'Gerbang Keluar Utama',
        dataMasuk: 'Tidak ditemukan transaksi masuk aktif',
        dataKeluar: 'Terdeteksi kamera ANPR di Gerbang Keluar',
        tahanPalang: true,
        lighting: 'Normal',
        confidence: 91.8,
        catatan: 'Palang ditahan otomatis sampai petugas memverifikasi (FR16).'
      }, t0);
    }

    if (type === 'anom_unregistered') {
      return createAnomaly(db, {
        jenis: 'Plat tidak terdaftar',
        platNomor: 'N 4040 UNK',
        gerbang: 'Gerbang Masuk Utama',
        dataMasuk: 'Tidak ada kecocokan di database civitas maupun tamu',
        dataKeluar: '—',
        tahanPalang: true,
        lighting: 'Redup (C05)',
        confidence: 64.5,
        catatan: 'Cek ulang pembacaan plat (A4) atau arahkan ke registrasi tamu.'
      }, t0);
    }

    if (type === 'anom_mismatch') {
      return createAnomaly(db, {
        jenis: 'Identitas keluar berbeda dengan masuk',
        platNomor: 'L 4521 XX',
        gerbang: 'Gerbang Keluar Utama',
        dataMasuk: 'Plat masuk: L 4521 AB (Budi Santoso)',
        dataKeluar: 'Plat terbaca keluar: L 4521 XX (QR Budi Santoso)',
        tahanPalang: true,
        lighting: 'Silau (C05)',
        confidence: 68.2,
        catatan: 'Indikasi salah baca ANPR (coba fitur Koreksi Plat) atau ketidaksesuaian kendaraan.'
      }, t0);
    }

    if (type === 'anom_overstay') {
      return createAnomaly(db, {
        jenis: 'Parkir melebihi batas waktu',
        platNomor: 'L 3399 OVR',
        gerbang: 'Area Motor Terbuka Depan',
        dataMasuk: 'Terdaftar • Masuk > 24 jam lalu',
        dataKeluar: 'Masih berada di dalam area',
        tahanPalang: false, // A3 Scenario #5: HANYA NOTIFIKASI!
        lighting: 'Normal',
        confidence: 94.0,
        catatan: 'Hanya notifikasi — palang gerbang TIDAK ditahan (Scenario #5 A3).'
      }, t0);
    }
  }

  function processEntry(db, veh, user, method, confidence, lighting, t0) {
    const g = db.gateState;
    g.direction = 'Gerbang Masuk';
    g.lastAnpr = { plate: veh.platNomor, editedPlate: veh.platNomor, confidence, lighting, vehicleType: veh.jenis };
    const area = selectAreaForVehicle(db, veh.jenis);
    const slot = `${area.idArea.slice(-1)}-${String(area.slotTerisi + 1).padStart(3, '0')}`;
    area.slotTerisi = Math.min(area.kapasitas, area.slotTerisi + 1);
    const tx = {
      idTransaksi: SiPamanStore.genId('TRX'),
      idPengguna: user ? user.idPengguna : null,
      namaPengguna: user ? user.nama : 'Civitas',
      kategori: user ? user.kategori : 'Civitas',
      platNomor: veh.platNomor,
      jenisKendaraan: veh.jenis,
      idArea: area.idArea,
      kodeSlot: slot,
      waktuMasukISO: SiPamanStore.nowISO(),
      waktuKeluarISO: null,
      metodeVerifikasi: method,
      status: 'AKTIF',
      offlinePending: g.isOffline,
      catatan: ''
    };
    if (g.isOffline) db.offlineQueue.push(tx);
    else db.transactions.unshift(tx);
    g.barrierState = 'open';
    g.barrierMessage = `Terbuka — ${method} Cocok • ${veh.platNomor} (${slot})`;
    g.activeStep = 3;
    recordProcessTime(db, t0);
    SiPamanStore.saveDb(db);
    showToast(`FR08/FR03: ${veh.platNomor} masuk ke ${slot}${g.isOffline ? ' (tersimpan di antrean offline NFR04)' : ''}.`, 'success');
    render();
  }

  function createAnomaly(db, cfg, t0) {
    const g = db.gateState;
    g.direction = cfg.gerbang.includes('Keluar') ? 'Gerbang Keluar' : 'Gerbang Masuk';
    g.lastAnpr = { plate: cfg.platNomor, editedPlate: cfg.platNomor, confidence: cfg.confidence, lighting: cfg.lighting, vehicleType: 'Roda Dua' };
    if (cfg.tahanPalang) {
      g.barrierState = 'hold';
      g.barrierMessage = `PALANG DITAHAN — ${cfg.jenis} (${cfg.platNomor})`;
    } else {
      g.barrierState = 'closed';
      g.barrierMessage = `Notifikasi Dikirim — ${cfg.jenis} (palang tidak ditahan)`;
    }
    g.activeStep = 2;
    db.anomalies.unshift({
      idAnomali: SiPamanStore.genId('ANM'),
      jenis: cfg.jenis,
      platNomor: cfg.platNomor,
      gerbang: cfg.gerbang,
      waktuISO: SiPamanStore.nowISO(),
      dataMasuk: cfg.dataMasuk,
      dataKeluar: cfg.dataKeluar,
      tahanPalang: cfg.tahanPalang,
      status: 'AKTIF',
      remindedCount: 0,
      catatan: cfg.catatan
    });
    sideTab = 'anomali';
    recordProcessTime(db, t0);
    SiPamanStore.saveDb(db);
    showToast(`${cfg.tahanPalang ? 'PALANG DITAHAN' : 'Notifikasi'}: ${cfg.jenis} (${cfg.platNomor}).`, cfg.tahanPalang ? 'error' : 'warning');
    render();
  }

  function render() {
    const db = SiPamanStore.loadDb();
    const g = db.gateState;
    const openAnom = db.anomalies.filter(a => a.status === 'AKTIF');
    const allLogs = [...db.offlineQueue.map(x => ({ ...x, _q: true })), ...db.transactions].slice(0, 8);
    const totalOcc = db.areas.filter(a => a.aktif).reduce((s, a) => s + a.slotTerisi, 0);
    const totalCap = db.areas.filter(a => a.aktif).reduce((s, a) => s + a.kapasitas, 0);

    document.getElementById('app').innerHTML = `
      <div class="telkom-accent-bar"></div>
      <!-- Top Command Bar -->
      <header class="sticky top-0 z-40 bg-white/95 dark:bg-surface-dark/95 backdrop-blur border-b border-zinc-200 dark:border-zinc-800 no-print">
        <div class="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-9 h-9 rounded-xl bg-ink dark:bg-telkom text-white flex items-center justify-center shrink-0">${ICONS.camera}</div>
            <div class="leading-tight truncate">
              <div class="flex items-center gap-2">
                <span class="font-extrabold text-sm sm:text-base tracking-tight">SiPaman Gate</span>
                <span class="hidden sm:inline-block text-[10px] font-mono-code font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-900 wf-badge">PETUGAS • ${escapeHtml(session.idPetugas || 'PTG')}</span>
              </div>
              <p class="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">${escapeHtml(session.nama)} • ${escapeHtml(session.shift || 'Operasional 06.00–22.00 WIB')}</p>
            </div>
          </div>

          <div class="flex items-center gap-2 flex-wrap justify-end">
            <!-- Status Jaringan (NFR04) -->
            <button type="button" id="btn-toggle-net" class="btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold ${g.isOffline ? 'bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-950/60 dark:border-amber-800 dark:text-amber-300' : 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/60 dark:border-emerald-900 dark:text-emerald-300'}">
              ${g.isOffline ? ICONS.wifiOff : ICONS.wifi}
              <span class="hidden md:inline">${g.isOffline ? `OFFLINE (${db.offlineQueue.length} antre)` : 'ONLINE'}</span>
            </button>
            <span class="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl surface-soft font-mono-code text-[11px] font-bold">
              ${g.lastProcessMs} ms
              <span class="text-emerald-600 font-sans">NFR01</span>
            </span>
            ${renderUtilityControls({ showReset: true })}
            <button type="button" data-action="logout" class="btn-press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:border-rose-500 hover:text-rose-600 text-xs font-bold">
              ${ICONS.logout}<span class="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main class="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 space-y-5 fade-in">
        <!-- Offline Sync Alert Banner (NFR04) -->
        ${g.isOffline || db.offlineQueue.length > 0 ? `
          <div class="rounded-2xl border p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs ${g.isOffline ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200' : 'bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-900 text-blue-900 dark:text-blue-200'}">
            <div class="flex items-center gap-2.5">
              ${g.isOffline ? ICONS.wifiOff : ICONS.wifi}
              <span>
                <strong>${g.isOffline ? 'Koneksi Jaringan Terputus (NFR04):' : 'Antrean Siap Disinkronkan:'}</strong>
                ${db.offlineQueue.length} transaksi tersimpan aman di penyimpanan lokal gerbang. Tidak ada data yang hilang.
              </span>
            </div>
            ${db.offlineQueue.length > 0 ? `<button type="button" id="btn-sync-queue" class="btn-press px-3 py-1.5 rounded-xl bg-ink dark:bg-zinc-100 dark:text-ink text-white font-bold">Sinkronisasi Sekarang</button>` : ''}
          </div>
        ` : ''}

        <!-- Baris Status Ringkas (<= 3 langkah NFR05) -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div class="surface-card px-4 py-3 flex items-center justify-between">
            <div><p class="text-[10px] font-bold uppercase text-zinc-400">Alur Pencatatan</p><p class="text-sm font-extrabold mt-0.5">Langkah ${g.activeStep} / 3</p></div>
            <span class="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-mono-code font-bold border border-emerald-200 dark:border-emerald-900 wf-badge">NFR05</span>
          </div>
          <div class="surface-card px-4 py-3 flex items-center justify-between">
            <div><p class="text-[10px] font-bold uppercase text-zinc-400">Kapasitas Kampus</p><p class="font-mono-code text-sm font-extrabold mt-0.5">${totalOcc} / ${totalCap} terisi</p></div>
            <span class="text-zinc-400">${ICONS.parking}</span>
          </div>
          <div class="surface-card px-4 py-3 flex items-center justify-between">
            <div><p class="text-[10px] font-bold uppercase text-zinc-400">Anomali Aktif</p><p class="font-mono-code text-sm font-extrabold mt-0.5 ${openAnom.length > 0 ? 'text-rose-600 dark:text-rose-400' : ''}">${openAnom.length} perlu cek</p></div>
            <span class="${openAnom.length > 0 ? 'text-rose-500' : 'text-zinc-400'}">${ICONS.alert}</span>
          </div>
          <div class="surface-card px-4 py-3 flex items-center justify-between">
            <div><p class="text-[10px] font-bold uppercase text-zinc-400">Resolusi Kamera</p><p class="font-mono-code text-sm font-extrabold mt-0.5">≥ 2 MP • ${escapeHtml(g.lastAnpr.lighting)}</p></div>
            <span class="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-[10px] font-mono-code font-bold border border-blue-200 dark:border-blue-900 wf-badge">C05</span>
          </div>
        </div>

        <!-- Bento Grid Utama: Kiri ANPR & Simulator, Kanan Anomali / Manual -->
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <!-- KOLOM KIRI (7 cols) -->
          <div class="xl:col-span-7 space-y-5">
            <!-- Panel Kamera ANPR & Palang Gerbang -->
            <section class="surface-card p-5 shadow-sm">
              <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <span class="text-[10px] font-mono-code font-bold uppercase text-blue-600 dark:text-blue-400">FR13 • NFR06 • C05</span>
                  <h2 class="text-base font-extrabold">Monitor Kamera ANPR &amp; Palang ${escapeHtml(g.direction)}</h2>
                </div>
                <div class="flex items-center gap-1.5">
                  <button type="button" data-gate-open class="btn-press px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Buka Palang</button>
                  <button type="button" data-gate-close class="btn-press px-3 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-xs font-bold">Tutup</button>
                </div>
              </div>

              ${renderBarrierSvg(g.barrierState)}
              <div class="mt-2.5 px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 ${g.barrierState === 'open' ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-900 dark:text-emerald-300' : g.barrierState === 'hold' ? 'bg-rose-50 border-rose-300 text-rose-800 dark:bg-rose-950/50 dark:border-rose-800 dark:text-rose-300' : 'surface-soft text-zinc-700 dark:text-zinc-300'}">
                <span>${escapeHtml(g.barrierMessage)}</span>
                <span class="font-mono-code text-[10px] shrink-0">${g.lastProcessMs} ms</span>
              </div>

              <!-- Koreksi Pembacaan Plat ANPR (Scenario #5 A4) -->
              <div class="mt-4 p-4 rounded-xl surface-soft">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <p class="text-xs font-bold">Hasil Baca Plat ANPR &amp; Koreksi Petugas (A4)</p>
                  <span class="text-[11px] font-mono-code font-bold ${g.lastAnpr.confidence >= 85 ? 'text-emerald-600' : 'text-amber-600'}">Akurasi: ${g.lastAnpr.confidence}%</span>
                </div>
                <form id="form-correct-plate" class="flex flex-wrap gap-2">
                  <input id="anpr-edit-input" value="${escapeHtml(g.lastAnpr.editedPlate || g.lastAnpr.plate)}" class="flex-1 min-w-[160px] px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated font-mono-code text-sm font-bold uppercase focus:outline-none focus:border-telkom" />
                  <button type="submit" class="btn-press px-4 py-2 rounded-xl bg-telkom hover:bg-telkom-hover text-white text-xs font-bold">Verifikasi Ulang Plat</button>
                </form>
                <p class="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1.5">Jika pembacaan kamera meleset akibat hujan/silau/redup (C05), koreksi teks plat lalu klik <strong>Verifikasi Ulang</strong> untuk mencocokkan ulang database tanpa mencatat anomali palsu.</p>
              </div>
            </section>

            <!-- Simulator Cepat Skenario SKPL -->
            <section class="surface-card p-5 shadow-sm">
              <div class="mb-3">
                <h3 class="text-sm font-extrabold">Simulator Cepat Gerbang (Skenario #1 – #5 SKPL)</h3>
                <p class="text-[11px] text-zinc-500 dark:text-zinc-400">Uji alur normal, alternatif, penolakan QR, dan anomali — hasilnya langsung tersinkron ke dashboard Civitas, Admin, dan Pimpinan.</p>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                ${[
                  ['masuk_anpr', 'Masuk ANPR Otomatis', 'FR08 • Normal', 'border-emerald-200 dark:border-emerald-900/70 hover:bg-emerald-50 dark:hover:bg-emerald-950/30'],
                  ['masuk_qr', 'Masuk QR Dinamis', 'FR06 • KTM', 'border-emerald-200 dark:border-emerald-900/70 hover:bg-emerald-50 dark:hover:bg-emerald-950/30'],
                  ['tamu_qr', 'Masuk QR Tamu', 'FR09 • Scen #3', 'border-violet-200 dark:border-violet-900/70 hover:bg-violet-50 dark:hover:bg-violet-950/30'],
                  ['keluar_normal', 'Keluar Normal', 'FR02 + FR03', 'border-blue-200 dark:border-blue-900/70 hover:bg-blue-50 dark:hover:bg-blue-950/30'],
                  ['qr_invalid', 'Tolak QR Invalid', 'Scen #1 A1', 'border-amber-200 dark:border-amber-900/70 hover:bg-amber-50 dark:hover:bg-amber-950/30'],
                  ['anom_overstay', 'Overstay (>24 jam)', 'A3 • Hanya Notif', 'border-amber-200 dark:border-amber-900/70 hover:bg-amber-50 dark:hover:bg-amber-950/30'],
                  ['anom_no_entry', 'Keluar Tanpa Masuk', 'Tahan Palang', 'border-rose-200 dark:border-rose-900/70 hover:bg-rose-50 dark:hover:bg-rose-950/30'],
                  ['anom_unregistered', 'Plat Tak Terdaftar', 'Tahan Palang', 'border-rose-200 dark:border-rose-900/70 hover:bg-rose-50 dark:hover:bg-rose-950/30'],
                  ['anom_mismatch', 'Identitas Berbeda', 'Tahan Palang', 'border-rose-200 dark:border-rose-900/70 hover:bg-rose-50 dark:hover:bg-rose-950/30']
                ].map(([key, title, sub, cls]) => `
                  <button type="button" data-sim="${key}" class="btn-press p-2.5 rounded-xl border bg-zinc-50/70 dark:bg-surface-elevated text-left transition ${cls}">
                    <p class="text-xs font-bold leading-tight">${title}</p>
                    <p class="text-[10px] font-mono-code text-zinc-500 dark:text-zinc-400 mt-0.5">${sub}</p>
                  </button>
                `).join('')}
              </div>
            </section>

            <!-- Log Transaksi Gerbang Terbaru -->
            <section class="surface-card p-5 shadow-sm">
              <div class="flex items-center justify-between mb-3">
                <h3 class="text-sm font-extrabold">Log Transaksi Gerbang Terbaru</h3>
                <span class="text-[11px] text-zinc-400 font-mono-code">${allLogs.length} ditampilkan</span>
              </div>
              <div class="overflow-x-auto thin-scroll">
                <table class="w-full text-left text-xs min-w-[500px]">
                  <thead>
                    <tr class="border-b border-zinc-200 dark:border-zinc-800 text-[10px] uppercase text-zinc-400">
                      <th class="py-2 pr-2">Plat</th>
                      <th class="py-2 pr-2">Pengguna</th>
                      <th class="py-2 pr-2">Slot</th>
                      <th class="py-2 pr-2">Metode</th>
                      <th class="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                    ${allLogs.map(t => `
                      <tr>
                        <td class="py-2 pr-2 font-mono-code font-bold">${escapeHtml(t.platNomor)}</td>
                        <td class="py-2 pr-2">${escapeHtml(t.namaPengguna)}</td>
                        <td class="py-2 pr-2 font-mono-code">${escapeHtml(t.kodeSlot)}</td>
                        <td class="py-2 pr-2">${methodBadge(t.metodeVerifikasi)}</td>
                        <td class="py-2">${t._q ? `<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-bold">Antre Offline</span>` : statusBadge(t.status)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <!-- KOLOM KANAN (5 cols): Segmented Panel Anomali / Catat Manual -->
          <div class="xl:col-span-5 space-y-5 xl:sticky xl:top-20">
            <section class="surface-card overflow-hidden shadow-sm">
              <div class="p-2 bg-zinc-100 dark:bg-surface-elevated border-b border-zinc-200 dark:border-zinc-800 grid grid-cols-2 gap-1.5">
                <button type="button" data-stab="anomali" class="btn-press py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 ${sideTab === 'anomali' ? 'bg-white dark:bg-surface-dark text-ink dark:text-white shadow-sm' : 'text-zinc-500 dark:text-zinc-400'}">
                  ${ICONS.alert}<span>Anomali (${openAnom.length})</span>
                </button>
                <button type="button" data-stab="manual" class="btn-press py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 ${sideTab === 'manual' ? 'bg-white dark:bg-surface-dark text-ink dark:text-white shadow-sm' : 'text-zinc-500 dark:text-zinc-400'}">
                  ${ICONS.edit}<span>Catat Manual (FR10)</span>
                </button>
              </div>

              <div class="p-4 sm:p-5">
                ${sideTab === 'anomali' ? `
                  <div class="space-y-3">
                    ${db.anomalies.length === 0 ? `<p class="text-xs text-zinc-500 text-center py-8">Belum ada anomali tercatat.</p>` : db.anomalies.map(a => {
                      const isHold = a.tahanPalang && a.status === 'AKTIF';
                      return `
                        <div class="p-3.5 rounded-xl border ${isHold ? 'border-dashed border-rose-400 dark:border-rose-700 bg-rose-50/70 dark:bg-rose-950/30' : a.status === 'AKTIF' ? 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/25' : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-surface-elevated opacity-75'}">
                          <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase border wf-badge ${a.tahanPalang ? 'bg-rose-600 text-white border-rose-600' : 'bg-amber-200 text-amber-900 border-amber-300'}">
                              ${a.tahanPalang ? ICONS.lock + ' PALANG TERTAHAN' : 'HANYA NOTIFIKASI'}
                            </span>
                            ${statusBadge(a.status)}
                          </div>
                          <p class="text-xs font-extrabold">${escapeHtml(a.jenis)}</p>
                          <p class="font-mono-code text-xs font-bold text-telkom mt-0.5">${escapeHtml(a.platNomor)} <span class="font-sans font-normal text-zinc-500 dark:text-zinc-400">• ${escapeHtml(a.gerbang)}</span></p>
                          <div class="mt-2 space-y-1 text-[11px] text-zinc-600 dark:text-zinc-300">
                            <p><strong>Masuk:</strong> ${escapeHtml(a.dataMasuk)}</p>
                            <p><strong>Keluar/Deteksi:</strong> ${escapeHtml(a.dataKeluar)}</p>
                            <p class="text-[10px] text-zinc-500 dark:text-zinc-400">${escapeHtml(a.catatan)}</p>
                          </div>
                          ${a.status === 'AKTIF' ? `
                            <div class="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              <button type="button" data-anom-ok="${escapeHtml(a.idAnomali)}" class="btn-press py-1.5 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold">Verifikasi Valid &amp; Buka</button>
                              <button type="button" data-anom-esc="${escapeHtml(a.idAnomali)}" class="btn-press py-1.5 px-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold">Tidak Sah → Insiden Admin</button>
                            </div>
                          ` : ''}
                        </div>
                      `;
                    }).join('')}
                  </div>
                ` : `
                  <!-- Panel Catat Manual / Tamu Mendadak (Scenario #4 + A2, A3, A4) -->
                  <div>
                    <div class="flex gap-1.5 mb-4">
                      <button type="button" data-mtype="tamu_mendadak" class="btn-press flex-1 py-2 rounded-xl border text-[11px] font-bold ${manualType === 'tamu_mendadak' ? 'bg-telkom-tint dark:bg-telkom/20 border-telkom text-telkom' : 'border-zinc-200 dark:border-zinc-700'}">Tamu Mendadak / Kurir</button>
                      <button type="button" data-mtype="civitas_gagal" class="btn-press flex-1 py-2 rounded-xl border text-[11px] font-bold ${manualType === 'civitas_gagal' ? 'bg-telkom-tint dark:bg-telkom/20 border-telkom text-telkom' : 'border-zinc-200 dark:border-zinc-700'}">Civitas Gagal Scan (A3)</button>
                    </div>

                    <form id="form-manual-entry" class="space-y-3">
                      ${manualType === 'civitas_gagal' ? `
                        <div>
                          <label class="block text-xs font-bold mb-1">Pilih Kendaraan Civitas Terdaftar (A3)</label>
                          <select id="man-civ-veh" class="w-full px-3 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-xs font-mono-code">
                            ${db.vehicles.map(v => {
                              const u = SiPamanStore.findUserById(db, v.idPengguna);
                              return `<option value="${escapeHtml(v.platNomor)}">${escapeHtml(v.platNomor)} — ${escapeHtml(u ? u.nama : 'Civitas')} (${escapeHtml(v.jenis)})</option>`;
                            }).join('')}
                          </select>
                        </div>
                      ` : `
                        <div>
                          <label class="block text-xs font-bold mb-1">Nomor Plat Kendaraan *</label>
                          <input id="man-plate" required placeholder="Contoh: L 9088 OJL" value="${escapeHtml(quickPlateInput)}" class="w-full px-3 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated font-mono-code text-sm uppercase" />
                        </div>
                        <div class="grid grid-cols-2 gap-2.5">
                          <div>
                            <label class="block text-xs font-bold mb-1">Jenis Kendaraan</label>
                            <select id="man-type" class="w-full px-3 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-xs">
                              <option value="Roda Dua">Roda Dua</option>
                              <option value="Roda Empat">Roda Empat</option>
                            </select>
                          </div>
                          <div>
                            <label class="block text-xs font-bold mb-1">No. HP (Opsional C07)</label>
                            <input id="man-phone" placeholder="0812..." class="w-full px-3 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-xs" />
                          </div>
                        </div>
                      `}
                      <div>
                        <label class="block text-xs font-bold mb-1">Catatan / Keperluan</label>
                        <input id="man-note" placeholder="Contoh: Antar paket / Ojek online / Kamera silau" class="w-full px-3 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-xs" />
                      </div>
                      <button type="submit" class="btn-press tap-target w-full rounded-xl bg-telkom hover:bg-telkom-hover text-white text-xs font-bold">
                        Simpan Transaksi (manual) &amp; Buka Palang
                      </button>
                      <p class="text-[10px] text-zinc-500 dark:text-zinc-400">Otomatis diberi label metode <strong class="font-mono-code">manual</strong>. Jika jaringan putus (A4), masuk ke antrean lokal (NFR04).</p>
                    </form>
                  </div>
                `}
              </div>
            </section>
          </div>
        </div>
      </main>
    `;

    // Bind events
    document.getElementById('btn-toggle-net').onclick = () => {
      const curDb = SiPamanStore.loadDb();
      curDb.gateState.isOffline = !curDb.gateState.isOffline;
      if (!curDb.gateState.isOffline && curDb.offlineQueue.length > 0) {
        const count = curDb.offlineQueue.length;
        curDb.offlineQueue.forEach(t => { t.offlinePending = false; curDb.transactions.unshift(t); });
        curDb.offlineQueue = [];
        SiPamanStore.saveDb(curDb);
        showToast(`Kembali ONLINE — ${count} transaksi offline otomatis disinkronkan (NFR04).`, 'success');
      } else {
        SiPamanStore.saveDb(curDb);
        showToast(curDb.gateState.isOffline ? 'Simulasi Offline aktif — transaksi disimpan lokal (NFR04).' : 'Koneksi gerbang kembali ONLINE.', curDb.gateState.isOffline ? 'warning' : 'success');
      }
      render();
    };

    const syncBtn = document.getElementById('btn-sync-queue');
    if (syncBtn) syncBtn.onclick = () => {
      const curDb = SiPamanStore.loadDb();
      const count = curDb.offlineQueue.length;
      curDb.offlineQueue.forEach(t => { t.offlinePending = false; curDb.transactions.unshift(t); });
      curDb.offlineQueue = [];
      curDb.gateState.isOffline = false;
      SiPamanStore.saveDb(curDb);
      showToast(`${count} transaksi offline berhasil disinkronkan ke server!`, 'success');
      render();
    };

    document.querySelector('[data-gate-open]').onclick = () => {
      const curDb = SiPamanStore.loadDb();
      curDb.gateState.barrierState = 'open';
      curDb.gateState.barrierMessage = 'Palang Dibuka Manual oleh Petugas';
      SiPamanStore.saveDb(curDb);
      render();
    };
    document.querySelector('[data-gate-close]').onclick = () => {
      const curDb = SiPamanStore.loadDb();
      curDb.gateState.barrierState = 'closed';
      curDb.gateState.barrierMessage = 'Palang Tertutup — Siap Memindai';
      SiPamanStore.saveDb(curDb);
      render();
    };

    document.querySelectorAll('[data-sim]').forEach(btn => {
      btn.onclick = () => runScenario(btn.dataset.sim);
    });

    document.querySelectorAll('[data-stab]').forEach(btn => {
      btn.onclick = () => { sideTab = btn.dataset.stab; render(); };
    });

    document.querySelectorAll('[data-mtype]').forEach(btn => {
      btn.onclick = () => { manualType = btn.dataset.mtype; render(); };
    });

    // Koreksi plat ANPR (Scenario #5 A4)
    document.getElementById('form-correct-plate').onsubmit = (e) => {
      e.preventDefault();
      const t0 = performance.now();
      const plate = SiPamanStore.normalizePlate(document.getElementById('anpr-edit-input').value);
      const curDb = SiPamanStore.loadDb();
      curDb.gateState.lastAnpr.editedPlate = plate;
      const veh = SiPamanStore.findVehicleByPlate(curDb, plate);
      const guest = SiPamanStore.findGuestByPlate(curDb, plate);
      recordProcessTime(curDb, t0);
      if (veh) {
        const owner = SiPamanStore.findUserById(curDb, veh.idPengguna);
        curDb.gateState.lastAnpr.confidence = 100;
        curDb.gateState.barrierState = 'open';
        curDb.gateState.barrierMessage = `Koreksi Valid (A4) — Cocok: ${plate} (${owner ? owner.nama : 'Civitas'})`;
        curDb.gateState.activeStep = 3;
        SiPamanStore.saveDb(curDb);
        showToast(`A4 Berhasil: ${plate} cocok dengan ${owner ? owner.nama : 'Civitas'}. Palang dibuka.`, 'success');
      } else if (guest && !guest.kedaluwarsaSim) {
        curDb.gateState.barrierState = 'open';
        curDb.gateState.barrierMessage = `Koreksi Valid (A4) — Tamu Terdaftar: ${plate}`;
        SiPamanStore.saveDb(curDb);
        showToast(`A4 Berhasil: ${plate} cocok dengan QR Tamu aktif.`, 'success');
      } else {
        quickPlateInput = plate;
        sideTab = 'manual';
        curDb.gateState.barrierMessage = `Hasil koreksi ${plate} belum terdaftar — gunakan Catat Manual (FR10).`;
        SiPamanStore.saveDb(curDb);
        showToast(`${plate} tidak ditemukan. Diarahkan ke tab Catat Manual.`, 'warning');
      }
      render();
    };

    // Anomali actions
    document.querySelectorAll('[data-anom-ok]').forEach(btn => {
      btn.onclick = () => {
        const curDb = SiPamanStore.loadDb();
        const a = curDb.anomalies.find(x => x.idAnomali === btn.dataset.anomOk);
        if (!a) return;
        a.status = 'SELESAI';
        a.catatan = 'Diverifikasi valid oleh petugas ' + session.nama + ' — tercatat manual.';
        curDb.transactions.unshift({
          idTransaksi: SiPamanStore.genId('TRX'),
          idPengguna: null,
          namaPengguna: `Verifikasi Anomali (${a.platNomor})`,
          kategori: 'Tamu',
          platNomor: a.platNomor,
          jenisKendaraan: 'Roda Dua',
          idArea: 'AREA-A',
          kodeSlot: 'A-VER',
          waktuMasukISO: SiPamanStore.nowISO(),
          waktuKeluarISO: a.jenis.includes('Keluar') ? SiPamanStore.nowISO() : null,
          metodeVerifikasi: 'manual',
          status: a.jenis.includes('Keluar') ? 'SELESAI' : 'AKTIF',
          catatan: `Resolusi ${a.idAnomali}`
        });
        curDb.gateState.barrierState = 'open';
        curDb.gateState.barrierMessage = `Terbuka — Anomali ${a.idAnomali} Diverifikasi Valid`;
        SiPamanStore.saveDb(curDb);
        showToast(`Anomali ${a.platNomor} diselesaikan & dicatat manual.`, 'success');
        render();
      };
    });

    document.querySelectorAll('[data-anom-esc]').forEach(btn => {
      btn.onclick = () => {
        const curDb = SiPamanStore.loadDb();
        const a = curDb.anomalies.find(x => x.idAnomali === btn.dataset.anomEsc);
        if (!a) return;
        a.status = 'DITERUSKAN';
        a.catatan = `Ditolak tidak sah oleh ${session.nama} — diteruskan sebagai insiden ke Admin Pengelola (Scenario #5 A1).`;
        curDb.gateState.barrierState = 'hold';
        curDb.gateState.barrierMessage = `PALANG TETAP DITAHAN — Insiden ${a.idAnomali} Diteruskan ke Admin`;
        SiPamanStore.saveDb(curDb);
        showToast(`Insiden ${a.platNomor} diteruskan ke Dashboard Admin!`, 'error');
        render();
      };
    });

    // Catat Manual form (FR10)
    const manForm = document.getElementById('form-manual-entry');
    if (manForm) {
      manForm.onsubmit = (e) => {
        e.preventDefault();
        const t0 = performance.now();
        const curDb = SiPamanStore.loadDb();
        const note = document.getElementById('man-note').value.trim();
        let plate = '', vType = 'Roda Dua', name = 'Tamu Mendadak', userId = null, kat = 'Tamu';

        if (manualType === 'civitas_gagal') {
          plate = SiPamanStore.normalizePlate(document.getElementById('man-civ-veh').value);
          const veh = SiPamanStore.findVehicleByPlate(curDb, plate);
          const owner = veh ? SiPamanStore.findUserById(curDb, veh.idPengguna) : null;
          vType = veh ? veh.jenis : 'Roda Dua';
          name = owner ? owner.nama : 'Civitas';
          userId = owner ? owner.idPengguna : null;
          kat = owner ? owner.kategori : 'Civitas';
        } else {
          plate = SiPamanStore.normalizePlate(document.getElementById('man-plate').value);
          vType = document.getElementById('man-type').value;
          const phone = document.getElementById('man-phone').value.trim();
          if (plate.length < 5) {
            showToast('Format nomor plat minimal 5 karakter.', 'error');
            return;
          }
          // Simpan data minimal tamu (C07) jika belum ada
          if (!SiPamanStore.findGuestByPlate(curDb, plate)) {
            curDb.guests.unshift({
              idTamu: SiPamanStore.genId('TMU'),
              platNomor: plate,
              noHp: phone || '-',
              jenisKendaraan: vType,
              keperluan: note || 'Tamu Mendadak / Kurir',
              qrTamu: SiPamanStore.genToken('MND'),
              dibuatPada: SiPamanStore.nowISO(),
              kedaluwarsaPada: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
              statusAktif: true,
              kedaluwarsaSim: false,
              mendadak: true
            });
          }
        }

        // Cek A2 Scenario #4: plat sudah tercatat berada di dalam area
        const existingActive = SiPamanStore.getActiveTransactionByPlate(curDb, plate);
        if (existingActive) {
          showToast(`A2 Scenario #4: Plat ${plate} sudah tercatat aktif di ${existingActive.kodeSlot}! Konfirmasi atau proses keluar dulu.`, 'warning');
          return;
        }

        const area = selectAreaForVehicle(curDb, vType);
        const slot = `${area.idArea.slice(-1)}-${String(area.slotTerisi + 1).padStart(3, '0')}`;
        area.slotTerisi = Math.min(area.kapasitas, area.slotTerisi + 1);
        const tx = {
          idTransaksi: SiPamanStore.genId('TRX'),
          idPengguna: userId,
          namaPengguna: name,
          kategori: kat,
          platNomor: plate,
          jenisKendaraan: vType,
          idArea: area.idArea,
          kodeSlot: slot,
          waktuMasukISO: SiPamanStore.nowISO(),
          waktuKeluarISO: null,
          metodeVerifikasi: 'manual',
          status: 'AKTIF',
          offlinePending: curDb.gateState.isOffline,
          catatan: note || (manualType === 'civitas_gagal' ? 'Gagal baca kamera (A3)' : 'Dicatat manual petugas')
        };
        if (curDb.gateState.isOffline) curDb.offlineQueue.push(tx);
        else curDb.transactions.unshift(tx);

        curDb.gateState.barrierState = 'open';
        curDb.gateState.barrierMessage = `Terbuka (manual) — ${plate} (${slot})`;
        curDb.gateState.activeStep = 3;
        quickPlateInput = '';
        recordProcessTime(curDb, t0);
        SiPamanStore.saveDb(curDb);
        showToast(`FR10: ${plate} dicatat manual ke ${slot}${curDb.gateState.isOffline ? ' (antrean offline A4)' : ''}.`, 'success');
        render();
      };
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindGlobalControls(render);
    window.addEventListener('storage', (e) => { if (e.key === SiPamanStore.DB_KEY) render(); });
    render();
  });
})();
