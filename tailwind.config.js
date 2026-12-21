/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,js,jsx,ts,tsx}",
  ],

  theme: {
    extend: {
      fontFamily: {
        // Three faces, three jobs. Bricolage Grotesque is the cut-card
        // lettering: heavy, slightly irregular, set with a soft shadow so
        // titles read as letters standing off the board. Martian Mono is the
        // drafting label. Archivo carries anything read at length.
        'sans': ['"Archivo Variable"', 'Archivo', 'system-ui', 'sans-serif'],
        'read': ['"Archivo Variable"', 'Archivo', 'system-ui', 'sans-serif'],
        'display': ['"Bricolage Grotesque Variable"', '"Bricolage Grotesque"', '"Archivo Variable"', 'system-ui', 'sans-serif'],
        'stamp': ['"Martian Mono Variable"', '"Martian Mono"', 'ui-monospace', 'monospace'],
        'mono': ['"Martian Mono Variable"', '"Martian Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        // The base board everything stands on: warm light grey.
        backdrop: {
          DEFAULT: '#E6E5E1',
          deep: '#D4D3CE',
        },
        // A slot cut into a sheet, seen in its own shadow.
        recess: '#E3E2DD',
        // Card stock, lightest to heaviest. 1 and 2 are white card; 3 and 4
        // are grey board, used for strips, header bars, and anything structural.
        paper: {
          1: '#FAFAF7',
          2: '#FFFFFF',
          3: '#ECEBE7',
          4: '#DDDCD6',
        },
        // Pool blue. The only colour in the model, kept for the water, the
        // live action, and the current state.
        paint: {
          DEFAULT: '#2C6E8E',
          dim: '#235C78',
          deep: '#1A4A62',
          wash: '#DCEAF0',
        },
        sea: {
          DEFAULT: '#2C6E8E',
          mid: '#6FA3BA',
          far: '#A9CBD9',
        },
        flag: {
          DEFAULT: '#A8322A',
          dim: '#7E241E',
        },
        // Grey board: the walls of the model and its cut edges.
        board: {
          DEFAULT: '#CFCDC6',
          dim: '#A9A69E',
          deep: '#86837B',
        },
        ink: {
          DEFAULT: '#22272B',
          soft: '#434A50',
          faint: '#555C62',
        },

        // shadcn bridge tokens, repointed at the model.
        'background': 'var(--background)',
        'foreground': 'var(--foreground)',
        'card': 'var(--card)',
        'card-foreground': 'var(--card-foreground)',
        'popover': 'var(--popover)',
        'popover-foreground': 'var(--popover-foreground)',
        'primary': 'var(--primary)',
        'primary-foreground': 'var(--primary-foreground)',
        'secondary': 'var(--secondary)',
        'secondary-foreground': 'var(--secondary-foreground)',
        'muted': 'var(--muted)',
        'muted-foreground': 'var(--muted-foreground)',
        'accent': 'var(--accent)',
        'accent-foreground': 'var(--accent-foreground)',
        'destructive': 'var(--destructive)',
        'border': 'var(--border)',
        'input': 'var(--input)',
        'ring': 'var(--ring)',
      },
      /* The type ramp. These are the only steps. */
      fontSize: {
        'micro':   ['0.5625rem', { lineHeight: '1.4' }],
        'legend':  ['0.625rem',  { lineHeight: '1.4' }],
        'label':   ['0.6875rem', { lineHeight: '1.4' }],
        'data':    ['0.75rem',   { lineHeight: '1.5' }],
        'caption': ['0.8125rem', { lineHeight: '1.6' }],
        'body':    ['0.9375rem', { lineHeight: '1.7' }],
        'lede':    ['1.0625rem', { lineHeight: '1.6' }],
        'title':   ['1.25rem',   { lineHeight: '1.2' }],
        'display': ['clamp(2.4rem, 7vw, 4rem)', { lineHeight: '0.95' }],
      },
      borderRadius: {
        'unit': '3px',
        'sign': '999px',
      },
      letterSpacing: {
        'stamp': '0.07em',
        'stamp-wide': '0.18em',
      },
      boxShadow: {
        // One lamp, high and to the left. Card casts a hard-edged shadow where
        // it touches the sheet below and a soft one where it lifts away, so
        // every shadow here is that pair: a tight offset plus a loose falloff.
        'plate': '2px 3px 0 rgba(40,44,48,0.14), 8px 14px 22px -10px rgba(40,44,48,0.38)',
        'raise': '1px 2px 0 rgba(40,44,48,0.16), 4px 6px 10px -6px rgba(40,44,48,0.30)',
        'well': 'inset 1px 2px 4px rgba(40,44,48,0.22)',
        'lift': '4px 6px 0 rgba(40,44,48,0.12), 16px 26px 36px -14px rgba(40,44,48,0.48)',
        'tab': '0 3px 0 rgba(40,44,48,0.30)',
        'tab-paint': '0 3px 0 #1A4A62',
      },
      keyframes: {
        // A rubber stamp landing. Overshoot lives here, so the easing only
        // needs to decelerate.
        'stamp-strike': {
          '0%': { transform: 'rotate(-8deg) scale(1.5)', opacity: '0' },
          '60%': { transform: 'rotate(-8deg) scale(0.96)', opacity: '1' },
          '100%': { transform: 'rotate(-8deg) scale(1)', opacity: '1' },
        },
        'paper-in': {
          from: { opacity: '0', transform: 'translateY(6px) rotate(-0.6deg)' },
          to: { opacity: '1', transform: 'translateY(0) rotate(0)' },
        },
        'dot-pulse': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.3' },
        },
        // The pop-up book move: a sheet hinged at its foot standing up the
        // moment its content arrives. Caused, never looped.
        'pop-up': {
          '0%': { transform: 'perspective(900px) rotateX(-58deg)', opacity: '0' },
          '60%': { transform: 'perspective(900px) rotateX(7deg)', opacity: '1' },
          '100%': { transform: 'perspective(900px) rotateX(0deg)', opacity: '1' },
        },
        // Water on its sticks. Each strip carries its own distance and
        // duration, so nothing in the pool moves in step.
        'drift': {
          '0%, 100%': { transform: 'translate3d(calc(var(--drift, 18px) * -1), 0, 0)' },
          '50%': { transform: 'translate3d(var(--drift, 18px), 0, 0)' },
        },
        // A line of code doing a lap. The text is laid out twice, so sliding
        // it by half its width loops without a seam.
        'swim': {
          from: { transform: 'translate3d(0, 0, 0)' },
          to: { transform: 'translate3d(-50%, 0, 0)' },
        },
        // The swimmer crossing the pool, from just off one side to the other.
        'lap': {
          from: { transform: 'translate3d(-140px, 0, 0)' },
          to: { transform: 'translate3d(100%, 0, 0)' },
        },
        // One arm going over: a full turn about the shoulder.
        'stroke': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(-360deg)' },
        },
        // A punched hole being filled in.
        'cell-strike': {
          '0%': { transform: 'scale(0.2)', opacity: '0' },
          '70%': { transform: 'scale(1.15)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      // Steps the default scale skips; hairlines and scrims use them.
      opacity: { 8: '0.08', 12: '0.12', 15: '0.15', 35: '0.35', 45: '0.45', 55: '0.55', 65: '0.65', 85: '0.85' },
      animation: {
        'stamp-strike': 'stamp-strike 260ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'paper-in': 'paper-in 240ms ease-out both',
        'dot-pulse': 'dot-pulse 2.2s ease-in-out infinite',
        'pop-up': 'pop-up 620ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'drift': 'drift var(--drift-dur, 14s) ease-in-out var(--drift-delay, 0s) infinite',
        'swim': 'swim var(--swim-dur, 46s) linear infinite',
        'lap': 'lap var(--lap-dur, 38s) linear var(--lap-delay, 0s) infinite',
        'stroke': 'stroke 1.8s linear infinite',
        'cell-strike': 'cell-strike 260ms cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
}
