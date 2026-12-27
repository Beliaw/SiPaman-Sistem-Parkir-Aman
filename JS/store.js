// =========================================================================
// SiPaman — Shared State Store, Auth Engine & Persistence (localStorage)
// Mengikuti model 13 kelas & kebutuhan FR01-FR17, NFR01-NFR08, C01-C07 SKPL-001 Rev.000
// =========================================================================
(function (window) {
  const DB_KEY = 'sipaman_db_v2';
  const SESSION_KEY = 'sipaman_session_v2';
  const THEME_KEY = 'sipaman_theme';
  const WF_KEY = 'sipaman_wireframe';

  const BUILDINGS = [
    'Gedung Utama',
    'Gedung Perkuliahan',
    'Perpustakaan',
    'Student Center & Kantin',
    'Masjid Kampus'
  ];

  const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

  const ROLE_LABELS = {
    civitas: 'Civitas Akademika',
    tamu: 'Tamu',
    petugas: 'Petugas Parkir',
    admin: 'Admin Pengelola Parkir',
    pimpinan: 'Pimpinan / Manajemen'
  };

  const ROLE_HOME = {
    civitas: 'civitas.html',
    petugas: 'petugas.html',
    admin: 'admin.html',
    pimpinan: 'pimpinan.html',
    tamu: 'tamu.html'
  };

  // Sinkronisasi hash kata sandi demo (NFR02: simulasi hash satu arah;
  // di lingkungan produksi wajib bcrypt / Argon2 di backend server).
  function hashPasswordSync(plain) {
    const salted = 'sipaman_salt_2026::' + String(plain || '');
    let h1 = 0xdeadbeef ^ salted.length;
    let h2 = 0x41c6ce57 ^ salted.length;
    for (let i = 0; i < salted.length; i++) {
      const ch = salted.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 'sha_demo$' + (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
  }

  function nowISO() {
    return new Date().toISOString();
  }

  function formatDateTimeWIB(dateObj) {
    const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const day = String(d.getDate()).padStart(2, '0');
    const mon = months[d.getMonth()];
    const yr = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${day} ${mon} ${yr} ${hh}:${mm} WIB`;
  }

  function formatTimeWIB(dateObj) {
    const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm} WIB`;
  }

  function formatDateKey(dateObj) {
    const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function genId(prefix) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = '';
    for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return `${prefix}-${s.slice(0, 3)}${s.slice(3)}`;
  }

  function genToken(prefix = 'SPM') {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = '';
    for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return `${prefix}-${s.slice(0, 3)}-${s.slice(3)}`;
  }

  function normalizePlate(plate) {
    return String(plate || '').toUpperCase().replace(/\s+/g, ' ').trim();
  }

  function createSeedDb() {
    const now = new Date();
    const today = (h, m) => {
      const d = new Date(now);
      d.setHours(h, m, 0, 0);
      return d.toISOString();
    };
    const daysAgo = (n, h, m) => {
      const d = new Date(now);
      d.setDate(d.getDate() - n);
      d.setHours(h, m, 0, 0);
      return d.toISOString();
    };
    const expiresIn24h = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();

    return {
      version: 2,
      // Kelas Pengguna + 5 Subkelas (Gambar 3.4)
      users: [
        {
          idPengguna: 'USR-CIV-01',
          nama: 'Budi Santoso',
          email: 'budi.santoso@student.telkomuniversity.ac.id',
          nimNip: '108072500101',
          kategori: 'Mahasiswa',
          peran: 'civitas',
          passwordHash: hashPasswordSync('sipaman123'),
          statusAkun: 'AKTIF'
        },
        {
          idPengguna: 'USR-CIV-02',
          nama: 'Dr. Rina Kusuma',
          email: 'rina.kusuma@telkomuniversity.ac.id',
          nimNip: '198504120023',
          kategori: 'Dosen',
          peran: 'civitas',
          passwordHash: hashPasswordSync('sipaman123'),
          statusAkun: 'AKTIF'
        },
        {
          idPengguna: 'USR-CIV-03',
          nama: 'Ahmad Fauzi',
          email: 'ahmad.fauzi@student.telkomuniversity.ac.id',
          nimNip: '108072500118',
          kategori: 'Mahasiswa',
          peran: 'civitas',
          passwordHash: hashPasswordSync('sipaman123'),
          statusAkun: 'AKTIF'
        },
        {
          idPengguna: 'USR-CIV-04',
          nama: 'Dina Marlina',
          email: 'dina.marlina@telkomuniversity.ac.id',
          nimNip: '199208150041',
          kategori: 'Tendik',
          peran: 'civitas',
          passwordHash: hashPasswordSync('sipaman123'),
          statusAkun: 'AKTIF'
        },
        {
          idPengguna: 'USR-CIV-05',
          nama: 'Nadia Putri',
          email: 'nadia.putri@student.telkomuniversity.ac.id',
          nimNip: '108072500205',
          kategori: 'Mahasiswa',
          peran: 'civitas',
          passwordHash: hashPasswordSync('sipaman123'),
          statusAkun: 'AKTIF'
        },
        {
          idPengguna: 'USR-PTG-01',
          nama: 'Slamet Riyadi',
          email: 'petugas@telkomuniversity.ac.id',
          idPetugas: 'PTG-001',
          shift: 'Pagi – Sore (06.00–14.00 WIB)',
          peran: 'petugas',
          passwordHash: hashPasswordSync('petugas123'),
          statusAkun: 'AKTIF'
        },
        {
          idPengguna: 'USR-ADM-01',
          nama: 'Hendra Wijaya',
          email: 'admin@telkomuniversity.ac.id',
          idAdmin: 'ADM-001',
          wilayahKelola: 'Seluruh Area Parkir Kampus',
          peran: 'admin',
          passwordHash: hashPasswordSync('admin123'),
          statusAkun: 'AKTIF'
        },
        {
          idPengguna: 'USR-PMP-01',
          nama: 'Prof. Dewi Anggraini',
          email: 'pimpinan@telkomuniversity.ac.id',
          idPimpinan: 'PMP-001',
          jabatan: 'Wakil Direktur Bidang Sarana & Prasarana',
          peran: 'pimpinan',
          passwordHash: hashPasswordSync('pimpinan123'),
          statusAkun: 'AKTIF'
        }
      ],

      // Kelas Kendaraan (1..* milik CivitasAkademik)
      vehicles: [
        { idKendaraan: 'KND-001', idPengguna: 'USR-CIV-01', platNomor: 'L 4521 AB', jenis: 'Roda Dua', warna: 'Hitam' },
        { idKendaraan: 'KND-002', idPengguna: 'USR-CIV-01', platNomor: 'L 2026 ST', jenis: 'Roda Dua', warna: 'Putih Merah' },
        { idKendaraan: 'KND-003', idPengguna: 'USR-CIV-02', platNomor: 'L 1042 M', jenis: 'Roda Empat', warna: 'Putih' },
        { idKendaraan: 'KND-004', idPengguna: 'USR-CIV-03', platNomor: 'W 6190 XY', jenis: 'Roda Dua', warna: 'Merah' },
        { idKendaraan: 'KND-005', idPengguna: 'USR-CIV-04', platNomor: 'L 1284 CD', jenis: 'Roda Empat', warna: 'Silver' },
        { idKendaraan: 'KND-006', idPengguna: 'USR-CIV-05', platNomor: 'S 3309 KL', jenis: 'Roda Dua', warna: 'Biru' }
      ],

      // Kelas AreaParkir (FR11, FR14, FR15, NFR08)
      areas: [
        {
          idArea: 'AREA-A',
          namaArea: 'Area Motor Terbuka Depan',
          jenisKendaraan: 'Roda Dua',
          lingkungan: 'Terbuka',
          kapasitas: 120,
          slotTerisi: 94,
          aktif: true,
          jarak: { 'Gedung Utama': 65, 'Gedung Perkuliahan': 140, 'Perpustakaan': 180, 'Student Center & Kantin': 110, 'Masjid Kampus': 210 }
        },
        {
          idArea: 'AREA-B',
          namaArea: 'Area Motor Tertutup Gedung Utama',
          jenisKendaraan: 'Roda Dua',
          lingkungan: 'Tertutup',
          kapasitas: 100,
          slotTerisi: 62,
          aktif: true,
          jarak: { 'Gedung Utama': 35, 'Gedung Perkuliahan': 95, 'Perpustakaan': 120, 'Student Center & Kantin': 150, 'Masjid Kampus': 190 }
        },
        {
          idArea: 'AREA-C',
          namaArea: 'Area Mobil & Dosen/Tendik',
          jenisKendaraan: 'Roda Empat',
          lingkungan: 'Tertutup',
          kapasitas: 45,
          slotTerisi: 43,
          aktif: true,
          jarak: { 'Gedung Utama': 50, 'Gedung Perkuliahan': 110, 'Perpustakaan': 90, 'Student Center & Kantin': 170, 'Masjid Kampus': 130 }
        },
        {
          idArea: 'AREA-D',
          namaArea: 'Kantong Parkir Motor Utara',
          jenisKendaraan: 'Roda Dua',
          lingkungan: 'Terbuka',
          kapasitas: 80,
          slotTerisi: 28,
          aktif: true,
          jarak: { 'Gedung Utama': 220, 'Gedung Perkuliahan': 80, 'Perpustakaan': 130, 'Student Center & Kantin': 60, 'Masjid Kampus': 75 }
        }
      ],

      // Kelas Tamu (C07: hanya data minimal plat nomor & no HP + keperluan opsional, dihapus otomatis setelah kedaluwarsa)
      guests: [
        {
          idTamu: 'TMU-001',
          platNomor: 'L 7781 TMU',
          noHp: '0812-3456-7890',
          jenisKendaraan: 'Roda Dua',
          keperluan: 'Seminar Nasional Informatika',
          qrTamu: 'TMU-2026-991A',
          dibuatPada: today(8, 15),
          kedaluwarsaPada: expiresIn24h,
          statusAktif: true,
          kedaluwarsaSim: false,
          mendadak: false
        }
      ],

      // Kelas TransaksiParkir (mencakup data harian, mingguan, bulanan agar filter FR12 bermakna)
      transactions: [
        { idTransaksi: 'TRX-2026-012', idPengguna: 'USR-CIV-01', namaPengguna: 'Budi Santoso', kategori: 'Mahasiswa', platNomor: 'L 4521 AB', jenisKendaraan: 'Roda Dua', idArea: 'AREA-B', kodeSlot: 'B-062', waktuMasukISO: today(8, 12), waktuKeluarISO: null, metodeVerifikasi: 'ANPR', status: 'AKTIF', offlinePending: false, catatan: '' },
        { idTransaksi: 'TRX-2026-011', idPengguna: 'USR-CIV-03', namaPengguna: 'Ahmad Fauzi', kategori: 'Mahasiswa', platNomor: 'W 6190 XY', jenisKendaraan: 'Roda Dua', idArea: 'AREA-A', kodeSlot: 'A-094', waktuMasukISO: today(7, 55), waktuKeluarISO: null, metodeVerifikasi: 'QR Dinamis', status: 'AKTIF', offlinePending: false, catatan: '' },
        { idTransaksi: 'TRX-2026-010', idPengguna: 'USR-CIV-02', namaPengguna: 'Dr. Rina Kusuma', kategori: 'Dosen', platNomor: 'L 1042 M', jenisKendaraan: 'Roda Empat', idArea: 'AREA-C', kodeSlot: 'C-011', waktuMasukISO: today(7, 20), waktuKeluarISO: today(10, 5), metodeVerifikasi: 'ANPR', status: 'SELESAI', offlinePending: false, catatan: '' },
        { idTransaksi: 'TRX-2026-009', idPengguna: null, namaPengguna: 'Kurir Paket (Tamu Mendadak)', kategori: 'Tamu', platNomor: 'L 9901 KR', jenisKendaraan: 'Roda Dua', idArea: 'AREA-A', kodeSlot: 'A-004', waktuMasukISO: today(6, 50), waktuKeluarISO: today(7, 45), metodeVerifikasi: 'manual', status: 'SELESAI', offlinePending: false, catatan: 'Diantar ke lobby Gedung Utama' },
        { idTransaksi: 'TRX-2026-008', idPengguna: 'USR-CIV-04', namaPengguna: 'Dina Marlina', kategori: 'Tendik', platNomor: 'L 1284 CD', jenisKendaraan: 'Roda Empat', idArea: 'AREA-C', kodeSlot: 'C-019', waktuMasukISO: daysAgo(1, 7, 40), waktuKeluarISO: daysAgo(1, 16, 30), metodeVerifikasi: 'ANPR', status: 'SELESAI', offlinePending: false, catatan: '' },
        { idTransaksi: 'TRX-2026-007', idPengguna: 'USR-CIV-01', namaPengguna: 'Budi Santoso', kategori: 'Mahasiswa', platNomor: 'L 4521 AB', jenisKendaraan: 'Roda Dua', idArea: 'AREA-B', kodeSlot: 'B-021', waktuMasukISO: daysAgo(2, 8, 5), waktuKeluarISO: daysAgo(2, 15, 20), metodeVerifikasi: 'ANPR', status: 'SELESAI', offlinePending: false, catatan: '' },
        { idTransaksi: 'TRX-2026-006', idPengguna: 'USR-CIV-05', namaPengguna: 'Nadia Putri', kategori: 'Mahasiswa', platNomor: 'S 3309 KL', jenisKendaraan: 'Roda Dua', idArea: 'AREA-D', kodeSlot: 'D-015', waktuMasukISO: daysAgo(3, 9, 10), waktuKeluarISO: daysAgo(3, 14, 45), metodeVerifikasi: 'QR Dinamis', status: 'SELESAI', offlinePending: false, catatan: '' },
        { idTransaksi: 'TRX-2026-005', idPengguna: null, namaPengguna: 'Tamu Rapat Fakultas', kategori: 'Tamu', platNomor: 'L 5520 TM', jenisKendaraan: 'Roda Empat', idArea: 'AREA-C', kodeSlot: 'C-008', waktuMasukISO: daysAgo(4, 10, 0), waktuKeluarISO: daysAgo(4, 13, 15), metodeVerifikasi: 'QR Tamu', status: 'SELESAI', offlinePending: false, catatan: '' },
        { idTransaksi: 'TRX-2026-004', idPengguna: 'USR-CIV-01', namaPengguna: 'Budi Santoso', kategori: 'Mahasiswa', platNomor: 'L 2026 ST', jenisKendaraan: 'Roda Dua', idArea: 'AREA-D', kodeSlot: 'D-011', waktuMasukISO: daysAgo(9, 7, 50), waktuKeluarISO: daysAgo(9, 12, 30), metodeVerifikasi: 'QR Dinamis', status: 'SELESAI', offlinePending: false, catatan: '' },
        { idTransaksi: 'TRX-2026-003', idPengguna: 'USR-CIV-02', namaPengguna: 'Dr. Rina Kusuma', kategori: 'Dosen', platNomor: 'L 1042 M', jenisKendaraan: 'Roda Empat', idArea: 'AREA-C', kodeSlot: 'C-004', waktuMasukISO: daysAgo(12, 8, 25), waktuKeluarISO: daysAgo(12, 17, 10), metodeVerifikasi: 'ANPR', status: 'SELESAI', offlinePending: false, catatan: '' },
        { idTransaksi: 'TRX-2026-002', idPengguna: 'USR-CIV-03', namaPengguna: 'Ahmad Fauzi', kategori: 'Mahasiswa', platNomor: 'W 6190 XY', jenisKendaraan: 'Roda Dua', idArea: 'AREA-A', kodeSlot: 'A-045', waktuMasukISO: daysAgo(16, 13, 5), waktuKeluarISO: daysAgo(16, 18, 0), metodeVerifikasi: 'manual', status: 'SELESAI', offlinePending: false, catatan: 'Kamera silau (C05)' },
        { idTransaksi: 'TRX-2026-001', idPengguna: 'USR-CIV-04', namaPengguna: 'Dina Marlina', kategori: 'Tendik', platNomor: 'L 1284 CD', jenisKendaraan: 'Roda Empat', idArea: 'AREA-C', kodeSlot: 'C-012', waktuMasukISO: daysAgo(21, 7, 30), waktuKeluarISO: daysAgo(21, 16, 45), metodeVerifikasi: 'ANPR', status: 'SELESAI', offlinePending: false, catatan: '' }
      ],

      // Antrean offline gerbang (NFR04)
      offlineQueue: [],

      // Kelas AnomaliNotifikasi (FR16)
      anomalies: [
        {
          idAnomali: 'ANM-101',
          jenis: 'Parkir melebihi batas waktu',
          platNomor: 'L 8820 OLD',
          gerbang: 'Area Motor Terbuka Depan',
          waktuISO: today(11, 40),
          dataMasuk: 'Masuk kemarin 09:15 WIB (Terdaftar)',
          dataKeluar: 'Durasi parkir > 24 jam (batas wajar)',
          tahanPalang: false,
          status: 'AKTIF', // AKTIF | DITERUSKAN | SELESAI
          remindedCount: 0,
          catatan: 'Hanya notifikasi — palang gerbang tidak ditahan (Scenario #5 A3).'
        }
      ],

      // Riwayat perubahan konfigurasi area (FR11)
      configHistory: [
        {
          id: 'CFG-001',
          waktuISO: today(6, 0),
          admin: 'Hendra Wijaya',
          aksi: 'Inisialisasi Kapasitas',
          area: 'Semua Area (AREA-A s.d. AREA-D)',
          detailLama: '-',
          detailBaru: 'Total 345 slot aktif (4 area)'
        }
      ],

      // State UI/Hardware gerbang tersimpan agar konsisten
      gateState: {
        isOffline: false,
        direction: 'Gerbang Masuk',
        barrierState: 'closed', // closed | open | hold
        barrierMessage: 'Palang Tertutup — Siap Memindai',
        lastProcessMs: 820,
        activeStep: 1,
        lastAnpr: {
          plate: 'L 4521 AB',
          editedPlate: 'L 4521 AB',
          confidence: 95.2,
          lighting: 'Normal',
          vehicleType: 'Roda Dua'
        }
      }
    };
  }

  // Hapus otomatis data tamu kedaluwarsa sesuai C07 / UU PDP No. 27/2022
  function purgeExpiredGuests(db) {
    const nowMs = Date.now();
    const before = db.guests.length;
    db.guests = db.guests.filter(g => {
      if (g.kedaluwarsaSim) return true; // tetap simpan saat mode uji simulasi A4 agar bisa ditunjukkan ke user
      return new Date(g.kedaluwarsaPada).getTime() > nowMs;
    });
    return before - db.guests.length;
  }

  function loadDb() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) {
        const seed = createSeedDb();
        localStorage.setItem(DB_KEY, JSON.stringify(seed));
        return seed;
      }
      const parsed = JSON.parse(raw);
      purgeExpiredGuests(parsed);
      return parsed;
    } catch (e) {
      const seed = createSeedDb();
      try { localStorage.setItem(DB_KEY, JSON.stringify(seed)); } catch (_) {}
      return seed;
    }
  }

  function saveDb(db) {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch (e) {
      console.error('Gagal menyimpan state SiPaman:', e);
    }
    try {
      window.dispatchEvent(new CustomEvent('sipaman:db-updated', { detail: { ts: Date.now() } }));
    } catch (_) {}
  }

  function resetDb() {
    const seed = createSeedDb();
    saveDb(seed);
    return seed;
  }

  // Auth Session Management (sessionStorage)
  function getSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function setSession(user) {
    const safeSession = {
      idPengguna: user.idPengguna,
      nama: user.nama,
      email: user.email,
      peran: user.peran,
      kategori: user.kategori || null,
      nimNip: user.nimNip || null,
      idPetugas: user.idPetugas || null,
      shift: user.shift || null,
      idAdmin: user.idAdmin || null,
      jabatan: user.jabatan || null,
      loginAt: nowISO()
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(safeSession));
    return safeSession;
  }

  function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
  }

  function authenticate(identifier, password, allowedRoles) {
    const db = loadDb();
    const idClean = String(identifier || '').trim().toLowerCase();
    const pwdHash = hashPasswordSync(password);
    const user = db.users.find(u => {
      if (allowedRoles && !allowedRoles.includes(u.peran)) return false;
      const matchEmail = String(u.email || '').toLowerCase() === idClean;
      const matchNim = u.nimNip && String(u.nimNip).toLowerCase() === idClean;
      const matchId = u.idPetugas && String(u.idPetugas).toLowerCase() === idClean;
      return matchEmail || matchNim || matchId;
    });
    if (!user) {
      return { ok: false, message: 'Akun tidak ditemukan untuk portal ini. Periksa email / NIM / NIP Anda.' };
    }
    if (user.passwordHash !== pwdHash) {
      return { ok: false, message: 'Kata sandi salah. Silakan coba kembali.' };
    }
    const session = setSession(user);
    return { ok: true, user, session };
  }

  // Pencarian cepat data
  function getUserVehicles(db, idPengguna) {
    return db.vehicles.filter(v => v.idPengguna === idPengguna);
  }

  function findVehicleByPlate(db, plate) {
    const norm = normalizePlate(plate);
    return db.vehicles.find(v => normalizePlate(v.platNomor) === norm) || null;
  }

  function findUserById(db, idPengguna) {
    return db.users.find(u => u.idPengguna === idPengguna) || null;
  }

  function findGuestByPlate(db, plate) {
    const norm = normalizePlate(plate);
    return db.guests.find(g => normalizePlate(g.platNomor) === norm) || null;
  }

  function getActiveTransactionByPlate(db, plate) {
    const norm = normalizePlate(plate);
    return db.transactions.find(t => normalizePlate(t.platNomor) === norm && t.status === 'AKTIF') || null;
  }

  function getHourlyPrediction(areaId, day) {
    const base = [14, 66, 92, 76, 60, 52, 86, 80, 58, 63, 77, 69, 44, 30, 21, 15, 8]; // 06..22
    const areaFactor = areaId === 'AREA-C' ? 1.06 : areaId === 'AREA-D' ? 0.66 : areaId === 'AREA-B' ? 0.94 : 1.0;
    const dayMap = { Senin: 1.0, Selasa: 1.02, Rabu: 1.05, Kamis: 0.98, Jumat: 0.92, Sabtu: 0.44 };
    const dayFactor = dayMap[day] || 1.0;
    return base.map((val, idx) => {
      const pct = Math.min(99, Math.max(5, Math.round(val * areaFactor * dayFactor)));
      const jam = `${String(6 + idx).padStart(2, '0')}.00`;
      const label = pct >= 85 ? 'Puncak' : pct >= 65 ? 'Padat' : pct >= 35 ? 'Sedang' : 'Sepi';
      return { jam, pct, label };
    });
  }

  function filterTransactionsByPeriod(transactions, period) {
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    if (period === 'Harian') {
      const todayKey = formatDateKey(new Date());
      return transactions.filter(t => formatDateKey(t.waktuMasukISO) === todayKey);
    }
    if (period === 'Mingguan') {
      return transactions.filter(t => (now - new Date(t.waktuMasukISO).getTime()) <= 7 * dayMs);
    }
    if (period === 'Bulanan') {
      return transactions.filter(t => (now - new Date(t.waktuMasukISO).getTime()) <= 31 * dayMs);
    }
    return transactions;
  }

  // Theme & Wireframe state helpers
  function getTheme() {
    try { return localStorage.getItem(THEME_KEY) || 'light'; } catch (e) { return 'light'; }
  }
  function setTheme(theme) {
    const t = theme === 'dark' ? 'dark' : 'light';
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
    document.documentElement.classList.toggle('dark', t === 'dark');
    return t;
  }
  function toggleTheme() {
    return setTheme(getTheme() === 'dark' ? 'light' : 'dark');
  }

  function getWireframe() {
    try { return localStorage.getItem(WF_KEY) === '1'; } catch (e) { return false; }
  }
  function setWireframe(on) {
    const flag = Boolean(on);
    try { localStorage.setItem(WF_KEY, flag ? '1' : '0'); } catch (e) {}
    document.body.classList.toggle('wireframe-mode', flag);
    return flag;
  }

  window.SiPamanStore = {
    DB_KEY,
    SESSION_KEY,
    THEME_KEY,
    WF_KEY,
    BUILDINGS,
    DAYS,
    ROLE_LABELS,
    ROLE_HOME,
    hashPasswordSync,
    nowISO,
    formatDateTimeWIB,
    formatTimeWIB,
    formatDateKey,
    genId,
    genToken,
    normalizePlate,
    loadDb,
    saveDb,
    resetDb,
    purgeExpiredGuests,
    getSession,
    setSession,
    clearSession,
    authenticate,
    getUserVehicles,
    findVehicleByPlate,
    findUserById,
    findGuestByPlate,
    getActiveTransactionByPlate,
    getHourlyPrediction,
    filterTransactionsByPeriod,
    getTheme,
    setTheme,
    toggleTheme,
    getWireframe,
    setWireframe
  };
})(window);
