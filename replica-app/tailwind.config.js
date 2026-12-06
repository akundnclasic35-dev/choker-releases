/** @type {import('tailwindcss').Config} */
/* Design tokens for Winker Clone - Maps replica/design/tokens.json to Tailwind theme */
/* This config MUST be used instead of raw hex values. Import tokens.css at root. */

module.exports = {
  darkMode: 'class', // Controlled via data-theme attribute on html
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Base surfaces
        bg: 'var(--color-bg)',
        surface: 'var(--color-surface)',
        'surface-elevated': 'var(--color-surface-elevated)',
        border: 'var(--color-border)',
        'border-input': 'var(--color-border-input)',

        // Text
        text: 'var(--color-text)',
        'text-muted': 'var(--color-text-muted)',
        'text-inverse': 'var(--color-text-inverse)',

        // Accent (brand) - placeholder, replica-brand will swap
        accent: 'var(--color-accent)',
        'accent-hover': 'var(--color-accent-hover)',
        'accent-soft': 'var(--color-accent-soft)',
        'on-accent': 'var(--color-on-accent)',

        // Semantic
        danger: 'var(--color-danger)',
        'danger-soft': 'var(--color-danger-soft)',
        success: 'var(--color-success)',
        'success-soft': 'var(--color-success-soft)',
        warning: 'var(--color-warning)',
        'warning-soft': 'var(--color-warning-soft)',
      },

      fontFamily: {
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)'],
      },

      fontSize: {
        xs: ['var(--text-xs-size)', { lineHeight: 'var(--text-xs-line)', fontWeight: 'var(--text-xs-weight)' }],
        sm: ['var(--text-sm-size)', { lineHeight: 'var(--text-sm-line)', fontWeight: 'var(--text-sm-weight)' }],
        base: ['var(--text-base-size)', { lineHeight: 'var(--text-base-line)', fontWeight: 'var(--text-base-weight)' }],
        lg: ['var(--text-lg-size)', { lineHeight: 'var(--text-lg-line)', fontWeight: 'var(--text-lg-weight)' }],
        xl: ['var(--text-xl-size)', { lineHeight: 'var(--text-xl-line)', fontWeight: 'var(--text-xl-weight)' }],
        '2xl': ['var(--text-2xl-size)', { lineHeight: 'var(--text-2xl-line)', fontWeight: 'var(--text-2xl-weight)' }],
        '3xl': ['var(--text-3xl-size)', { lineHeight: 'var(--text-3xl-line)', fontWeight: 'var(--text-3xl-weight)' }],
        display: ['var(--text-display-size)', { lineHeight: 'var(--text-display-line)', fontWeight: 'var(--text-display-weight)' }],
      },

      spacing: {
        0: 'var(--space-0)',
        1: 'var(--space-1)',
        2: 'var(--space-2)',
        3: 'var(--space-3)',
        4: 'var(--space-4)',
        5: 'var(--space-5)',
        6: 'var(--space-6)',
        7: 'var(--space-7)',
        8: 'var(--space-8)',
        9: 'var(--space-9)',
        10: 'var(--space-10)',
        11: 'var(--space-11)',
      },

      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg'),
        xl: 'var(--radius-xl)',
        pill: 'var(--radius-pill)',
      },

      boxShadow: {
        card: 'var(--shadow-card)',
        pop: 'var(--shadow-pop)',
        glow: 'var(--shadow-glow)',
        'glow-subtle': 'var(--shadow-glow-subtle)',
        inner: 'var(--shadow-inner)',
      },

      transitionDuration: {
        fast: 'var(--motion-fast)',
        base: 'var(--motion-base)',
        slow: 'var(--motion-slow)',
      },

      transitionTimingFunction: {
        ease: 'var(--motion-ease)',
        spring: 'var(--motion-spring)',
      },

      maxWidth: {
        layout: 'var(--layout-max-width)',
      },

      height: {
        header: 'var(--layout-header-height)',
        'tab-bar': 'var(--layout-tab-bar-height)',
      },

      width: {
        sidebar: 'var(--layout-sidebar-width)',
      },

      screens: {
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
      },

      // Custom utilities for design system
      // These can be used as: bg-bg, text-text, rounded-lg, shadow-card, etc.
    },
  },
  plugins: [],
};