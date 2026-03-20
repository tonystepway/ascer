/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ios: {
          bg: '#000000',
          secondary: '#1C1C1E',
          card: '#2C2C2E',
          blue: '#0A84FF',
          green: '#30D158',
          red: '#FF453A',
          text: '#FFFFFF',
          muted: '#8E8E93',
          premium: '#BF5AF2', // Фиолетовый для Premium розыгрышей
        }
      },
      backdropBlur: {
        xs: '2px',
      },
      borderRadius: {
        'ios': '12px',
        'ios-lg': '16px',
      },
      boxShadow: {
        'premium': '0 0 20px rgba(191, 90, 242, 0.6), 0 0 40px rgba(191, 90, 242, 0.4), 0 0 80px rgba(191, 90, 242, 0.2)',
        'premium-glow': '0 0 30px rgba(191, 90, 242, 0.8), 0 0 60px rgba(191, 90, 242, 0.6), 0 0 100px rgba(191, 90, 242, 0.4), 0 0 140px rgba(191, 90, 242, 0.2)',
        'premium-neon': '0 0 10px rgba(191, 90, 242, 0.8), 0 0 20px rgba(191, 90, 242, 0.6), 0 0 40px rgba(191, 90, 242, 0.4), inset 0 0 20px rgba(191, 90, 242, 0.1)',
        'vip': '0 0 20px rgba(255, 214, 10, 0.6), 0 0 40px rgba(255, 214, 10, 0.4), 0 0 80px rgba(255, 214, 10, 0.2)',
        'vip-glow': '0 0 30px rgba(255, 214, 10, 0.8), 0 0 60px rgba(255, 214, 10, 0.6), 0 0 100px rgba(255, 214, 10, 0.4), 0 0 140px rgba(255, 214, 10, 0.2)',
        'vip-neon': '0 0 10px rgba(255, 214, 10, 0.8), 0 0 20px rgba(255, 214, 10, 0.6), 0 0 40px rgba(255, 214, 10, 0.4), inset 0 0 20px rgba(255, 214, 10, 0.1)',
        'standard': '0 0 20px rgba(10, 132, 255, 0.6), 0 0 40px rgba(10, 132, 255, 0.4), 0 0 80px rgba(10, 132, 255, 0.2)',
        'standard-glow': '0 0 30px rgba(10, 132, 255, 0.8), 0 0 60px rgba(10, 132, 255, 0.6), 0 0 100px rgba(10, 132, 255, 0.4), 0 0 140px rgba(10, 132, 255, 0.2)',
        'standard-neon': '0 0 10px rgba(10, 132, 255, 0.8), 0 0 20px rgba(10, 132, 255, 0.6), 0 0 40px rgba(10, 132, 255, 0.4), inset 0 0 20px rgba(10, 132, 255, 0.1)',
      }
    },
  },
  plugins: [],
}
