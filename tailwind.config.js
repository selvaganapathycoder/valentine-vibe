/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        romantic: {
          pink: '#FF85A1',
          deep: '#C41E3A',
          peach: '#FFDAB9',
          cream: '#FFFDD0',
        },
      },
      fontFamily: {
        romantic: ['"Playfair Display"', 'serif'],
        body: ['Inter', 'sans-serif'],
      },
      backgroundImage: {
        'romantic-gradient': 'linear-gradient(135deg, #FF85A1 0%, #C41E3A 100%)',
      },
    },
  },
  plugins: [],
}
