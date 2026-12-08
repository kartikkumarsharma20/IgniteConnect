/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ignite: {
          purple: '#6415A8',
          deep: '#3D086F',
          orange: '#F47A12',
          light: '#F3EAFE',
          text: '#21152D',
          muted: '#756B80',
          success: '#1F9D55',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
