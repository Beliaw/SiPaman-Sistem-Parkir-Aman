// =========================================================================
// SiPaman — Proteksi Akses Berbasis Peran / RBAC Guard (FR04)
// Catatan: Untuk prototipe UI/UX frontend. Pada implementasi produksi (C01, NFR02),
// verifikasi token & otorisasi peran WAJIB dijalankan di sisi backend/server API.
// =========================================================================
(function (window) {
  function requireRole(allowedRoles, loginPage = 'index.html') {
    const session = SiPamanStore.getSession();
    if (!session) {
      window.location.replace(`${loginPage}?reason=auth`);
      return null;
    }

    if (!allowedRoles.includes(session.peran)) {
      // Tampilkan layar Akses Ditolak (403) agar pembatasan peran terlihat jelas saat demo
      const home = SiPamanStore.ROLE_HOME[session.peran] || 'index.html';
      const roleLabel = SiPamanStore.ROLE_LABELS[session.peran] || session.peran;
      const needed = allowedRoles.map(r => SiPamanStore.ROLE_LABELS[r] || r).join(' / ');
      const mount = () => {
        SiPamanUI.bindGlobalControls();
        document.body.innerHTML = `
          <div class="telkom-accent-bar"></div>
          <div class="min-h-screen flex items-center justify-center p-5 dot-pattern-light">
            <div class="surface-card max-w-md w-full p-7 text-center shadow-xl fade-in">
              <div class="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-600 flex items-center justify-center mx-auto mb-4">
                ${SiPamanUI.ICONS.lock}
              </div>
              <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono-code font-bold bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900 mb-3 wf-badge">HTTP 403 • RBAC FR04</span>
              <h1 class="text-xl font-extrabold tracking-tight">Akses Ditolak</h1>
              <p class="text-sm text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed">
                Akun Anda saat ini masuk sebagai <strong class="text-zinc-900 dark:text-zinc-100">${SiPamanUI.escapeHtml(roleLabel)}</strong>.
                Halaman ini hanya dapat dibuka oleh peran <strong class="text-telkom">${SiPamanUI.escapeHtml(needed)}</strong>.
              </p>
              <div class="mt-6 flex flex-col gap-2.5">
                <a href="${home}" class="btn-press tap-target w-full inline-flex items-center justify-center rounded-xl bg-telkom hover:bg-telkom-hover text-white text-xs font-bold">Kembali ke Dashboard ${SiPamanUI.escapeHtml(roleLabel)}</a>
                <button type="button" data-action="logout" class="btn-press tap-target w-full rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-bold hover:bg-zinc-50 dark:hover:bg-zinc-800">Keluar &amp; Ganti Akun</button>
              </div>
            </div>
          </div>
        `;
      };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
      else mount();
      return null;
    }

    return session;
  }

  window.SiPamanGuard = { requireRole };
})(window);
