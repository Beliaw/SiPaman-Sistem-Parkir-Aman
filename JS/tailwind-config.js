// Inisialisasi tema sebelum body di-render untuk mencegah kedip (FOUC)
(function () {
  try {
    var savedTheme = localStorage.getItem('sipaman_theme');
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (savedTheme === 'light') {
      document.documentElement.classList.remove('dark');
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      // Default light agar bersih untuk pemakaian siang, hormati preferensi sistem bila diperlukan
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();

tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        telkom: {
          DEFAULT: '#B6252A',
          hover: '#931B20',
          light: '#D9383E',
          tint: '#FEF2F2',
          dark: '#7F1D1D'
        },
        ink: {
          DEFAULT: '#18181B',
          soft: '#27272A',
          muted: '#52525B',
          subtle: '#71717A'
        },
        canvas: {
          DEFAULT: '#F6F7F9',
          dark: '#0B0B0E'
        },
        surface: {
          DEFAULT: '#FFFFFF',
          dark: '#141418',
          elevated: '#1E1E24'
        },
        hairline: {
          DEFAULT: '#E4E4E7',
          dark: '#27272E'
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace']
      }
    }
  }
};
