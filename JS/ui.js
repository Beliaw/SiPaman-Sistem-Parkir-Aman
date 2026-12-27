// =========================================================================
// SiPaman — Komponen & Utilitas UI Bersama
// =========================================================================
(function (window) {
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Kumpulan ikon SVG ringan (stroke Lucide-style)
  const ICONS = {
    logo: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="currentColor" fill-opacity="0.18"/><path d="M9.2 16V8h3.3a2.4 2.4 0 0 1 0 4.8H9.2"/></svg>`,
    sun: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
    moon: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
    wireframe: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>`,
    logout: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
    reset: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
    shield: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    lock: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    alert: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    qr: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 19h2M19 14v2"/></svg>`,
    parking: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg>`,
    chart: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="6"/><rect x="12" y="8" width="3" height="10"/><rect x="17" y="5" width="3" height="13"/></svg>`,
    history: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>`,
    users: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    map: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>`,
    file: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
    download: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    car: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>`,
    check: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    wifi: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>`,
    wifiOff: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="1" y1="1" x2="23" y2="23"/><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/><path d="M10.71 5.05A16 16 0 0 1 22.58 9"/><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>`,
    camera: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
    compass: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
    plus: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    edit: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
    trash: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`,
    menu: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
    maximize: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`,
    eye: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
    dashboard: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>`
  };

  function ensureGlobalOverlays() {
    if (!document.getElementById('toast-box')) {
      const tb = document.createElement('div');
      tb.id = 'toast-box';
      tb.className = 'fixed bottom-20 md:bottom-5 right-4 z-[80] flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] pointer-events-none no-print';
      document.body.appendChild(tb);
    }
    if (!document.getElementById('modal-backdrop')) {
      const bd = document.createElement('div');
      bd.id = 'modal-backdrop';
      bd.className = 'hidden fixed inset-0 z-[70] bg-zinc-950/60 backdrop-blur-sm flex items-center justify-center p-4 no-print';
      bd.innerHTML = `<div id="modal-content" class="surface-card shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto thin-scroll"></div>`;
      bd.addEventListener('click', (e) => { if (e.target === bd) closeModal(); });
      document.body.appendChild(bd);
    }
    if (!document.getElementById('wf-banner')) {
      const banner = document.createElement('div');
      banner.id = 'wf-banner';
      banner.className = 'hidden items-center justify-center bg-zinc-800 text-white text-[11px] font-mono-code py-1.5 px-3 tracking-wide sticky top-0 z-[60] no-print';
      banner.textContent = '[MODE WIREFRAME / LO-FI AKTIF] — Sketsa monokrom siap screenshot untuk dokumen DPPL';
      document.body.prepend(banner);
    }
  }

  function showToast(msg, type = 'info') {
    ensureGlobalOverlays();
    const box = document.getElementById('toast-box');
    const cls = {
      success: 'bg-emerald-700 text-white border-emerald-500',
      error: 'bg-rose-700 text-white border-rose-500',
      warning: 'bg-amber-600 text-white border-amber-400',
      info: 'bg-ink text-white border-zinc-700 dark:bg-zinc-800 dark:border-zinc-600'
    }[type] || 'bg-ink text-white border-zinc-700';
    const el = document.createElement('div');
    el.className = `toast-anim pointer-events-auto rounded-xl border px-3.5 py-2.5 text-xs font-semibold shadow-xl flex items-start justify-between gap-3 ${cls}`;
    el.innerHTML = `<span class="leading-relaxed">${escapeHtml(msg)}</span><button type="button" class="opacity-80 hover:opacity-100 text-base leading-none shrink-0">&times;</button>`;
    el.querySelector('button').onclick = () => el.remove();
    box.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.remove(); }, 3800);
  }

  function openModal(html, widthClass = 'max-w-lg') {
    ensureGlobalOverlays();
    const bd = document.getElementById('modal-backdrop');
    const ct = document.getElementById('modal-content');
    ct.className = `surface-card shadow-2xl w-full ${widthClass} max-h-[90vh] overflow-y-auto thin-scroll fade-in`;
    ct.innerHTML = html;
    bd.classList.remove('hidden');
  }

  function closeModal() {
    const bd = document.getElementById('modal-backdrop');
    if (bd) bd.classList.add('hidden');
  }

  function makeQrSvg(seed, size = 180) {
    const n = 21;
    const cell = size / n;
    let h = 2166136261;
    const s = String(seed || 'SIPAMAN');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const bit = (r, c) => {
      const v = Math.sin(h + r * 43.1 + c * 97.7) * 10000;
      return (v - Math.floor(v)) > 0.47;
    };
    const inFinder = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
    const finder = (x, y) => `
      <rect x="${x}" y="${y}" width="${7 * cell}" height="${7 * cell}" rx="3" fill="#18181B"/>
      <rect x="${x + cell}" y="${y + cell}" width="${5 * cell}" height="${5 * cell}" rx="1.5" fill="#FFFFFF"/>
      <rect x="${x + 2 * cell}" y="${y + 2 * cell}" width="${3 * cell}" height="${3 * cell}" rx="1" fill="#B6252A"/>
    `;
    let dots = '';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (inFinder(r, c)) continue;
        if (r === 6 || c === 6) {
          if ((r + c) % 2 === 0) {
            dots += `<rect x="${(c * cell).toFixed(1)}" y="${(r * cell).toFixed(1)}" width="${(cell + 0.1).toFixed(1)}" height="${(cell + 0.1).toFixed(1)}" fill="#18181B"/>`;
          }
          continue;
        }
        if (bit(r, c)) {
          dots += `<rect x="${(c * cell).toFixed(1)}" y="${(r * cell).toFixed(1)}" width="${(cell + 0.15).toFixed(1)}" height="${(cell + 0.15).toFixed(1)}" rx="0.7" fill="#18181B"/>`;
        }
      }
    }
    return `
      <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" class="block mx-auto bg-white rounded-xl p-2 border border-zinc-200" role="img" aria-label="Kode QR SiPaman">
        ${finder(0, 0)}
        ${finder((n - 7) * cell, 0)}
        ${finder(0, (n - 7) * cell)}
        ${dots}
      </svg>
    `;
  }

  function downloadCsv(filename, headers, rows) {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = '\uFEFF' + [headers.map(esc).join(','), ...rows.map(r => r.map(esc).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Laporan berhasil diunduh: ${filename}`, 'success');
  }

  function methodBadge(m) {
    const map = {
      'ANPR': 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-900',
      'QR Dinamis': 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900',
      'QR Tamu': 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-900',
      'manual': 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900'
    };
    return `<span class="inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-bold whitespace-nowrap wf-badge ${map[m] || 'bg-zinc-100 text-zinc-700 border-zinc-200'}">${escapeHtml(m)}</span>`;
  }

  function statusBadge(s) {
    const map = {
      'AKTIF': 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900',
      'SELESAI': 'bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700',
      'DITERUSKAN': 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900',
      'DITAHAN': 'bg-rose-600 text-white border-rose-600'
    };
    return `<span class="inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-bold whitespace-nowrap wf-badge ${map[s] || 'bg-zinc-100 text-zinc-700 border-zinc-200'}">${escapeHtml(s)}</span>`;
  }

  function occupancyMeta(occupied, capacity) {
    const pct = capacity > 0 ? Math.min(100, Math.round((occupied / capacity) * 100)) : 0;
    if (pct >= 98) return { pct, label: 'Penuh', bar: 'bg-rose-600', pill: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900' };
    if (pct >= 85) return { pct, label: 'Hampir Penuh', bar: 'bg-amber-500', pill: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900' };
    return { pct, label: 'Tersedia', bar: 'bg-emerald-600', pill: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900' };
  }

  // Tombol kontrol Light/Dark + Wireframe yang dipakai di semua halaman
  function renderUtilityControls(opts = {}) {
    const theme = SiPamanStore.getTheme();
    const isDark = theme === 'dark';
    const isWf = SiPamanStore.getWireframe();
    return `
      <div class="flex items-center gap-1.5 no-print">
        <button type="button" data-action="toggle-theme" title="Ganti Tema Light / Dark"
          class="btn-press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-xs font-semibold">
          <span data-theme-icon>${isDark ? ICONS.sun : ICONS.moon}</span>
          <span class="hidden sm:inline" data-theme-label>${isDark ? 'Light' : 'Dark'}</span>
        </button>
        <button type="button" data-action="toggle-wf" title="Mode Wireframe (Lo-Fi) untuk Dokumentasi DPPL"
          class="btn-press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold ${isWf ? 'bg-ink text-white border-ink dark:bg-zinc-100 dark:text-ink' : 'border-zinc-200 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800'}">
          ${ICONS.wireframe}
          <span class="hidden md:inline" data-wf-label>${isWf ? 'Wireframe' : 'Lo-Fi'}</span>
        </button>
        ${opts.showReset ? `
          <button type="button" data-action="reset-demo" title="Reset Data Demo ke Awal"
            class="btn-press p-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-surface-elevated text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800">
            ${ICONS.reset}
          </button>
        ` : ''}
      </div>
    `;
  }

  function bindGlobalControls(onReset) {
    ensureGlobalOverlays();
    // Terapkan wireframe tersimpan
    SiPamanStore.setWireframe(SiPamanStore.getWireframe());

    document.addEventListener('click', (e) => {
      const themeBtn = e.target.closest('[data-action="toggle-theme"]');
      if (themeBtn) {
        const next = SiPamanStore.toggleTheme();
        const isDark = next === 'dark';
        document.querySelectorAll('[data-theme-icon]').forEach(el => { el.innerHTML = isDark ? ICONS.sun : ICONS.moon; });
        document.querySelectorAll('[data-theme-label]').forEach(el => { el.textContent = isDark ? 'Light' : 'Dark'; });
        showToast(`Tema diubah ke mode ${isDark ? 'Dark' : 'Light'}.`, 'info');
        return;
      }

      const wfBtn = e.target.closest('[data-action="toggle-wf"]');
      if (wfBtn) {
        const next = SiPamanStore.setWireframe(!SiPamanStore.getWireframe());
        document.querySelectorAll('[data-wf-label]').forEach(el => { el.textContent = next ? 'Wireframe' : 'Lo-Fi'; });
        showToast(next ? 'Mode Wireframe (Lo-Fi) aktif untuk screenshot DPPL.' : 'Kembali ke tampilan High-Fi.', 'info');
        return;
      }

      const resetBtn = e.target.closest('[data-action="reset-demo"]');
      if (resetBtn) {
        openModal(`
          <div class="p-6">
            <div class="flex items-center gap-3 mb-3">
              <div class="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center border border-amber-200 dark:border-amber-800">${ICONS.reset}</div>
              <div>
                <h3 class="text-base font-extrabold">Reset Data Demo?</h3>
                <p class="text-xs text-zinc-500 dark:text-zinc-400">Seluruh simulasi transaksi, area baru, kendaraan, dan anomali akan kembali ke data awal SKPL.</p>
              </div>
            </div>
            <div class="flex justify-end gap-2 mt-5">
              <button type="button" id="cancel-reset" class="btn-press px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-bold">Batal</button>
              <button type="button" id="confirm-reset" class="btn-press px-4 py-2 rounded-xl bg-telkom hover:bg-telkom-hover text-white text-xs font-bold">Ya, Reset Sekarang</button>
            </div>
          </div>
        `, 'max-w-md');
        document.getElementById('cancel-reset').onclick = closeModal;
        document.getElementById('confirm-reset').onclick = () => {
          SiPamanStore.resetDb();
          closeModal();
          showToast('Data demo SiPaman berhasil dikembalikan ke kondisi awal.', 'success');
          if (typeof onReset === 'function') onReset();
          else window.location.reload();
        };
        return;
      }

      const logoutBtn = e.target.closest('[data-action="logout"]');
      if (logoutBtn) {
        const sess = SiPamanStore.getSession();
        const target = sess && ['petugas', 'admin', 'pimpinan'].includes(sess.peran) ? 'admin-login.html' : 'index.html';
        SiPamanStore.clearSession();
        window.location.href = target + '?reason=logout';
      }
    });

    // Cross-tab listener info
    window.addEventListener('storage', (e) => {
      if (e.key === SiPamanStore.THEME_KEY) {
        const isDark = e.newValue === 'dark';
        document.documentElement.classList.toggle('dark', isDark);
        document.querySelectorAll('[data-theme-icon]').forEach(el => { el.innerHTML = isDark ? ICONS.sun : ICONS.moon; });
        document.querySelectorAll('[data-theme-label]').forEach(el => { el.textContent = isDark ? 'Light' : 'Dark'; });
      }
    });
  }

  window.SiPamanUI = {
    escapeHtml,
    ICONS,
    ensureGlobalOverlays,
    showToast,
    openModal,
    closeModal,
    makeQrSvg,
    downloadCsv,
    methodBadge,
    statusBadge,
    occupancyMeta,
    renderUtilityControls,
    bindGlobalControls
  };
})(window);
