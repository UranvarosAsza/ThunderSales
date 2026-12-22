import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue(), vueJsx()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  assetsInclude: ['**/*.csv'],
  define: {
    // A units.json verziója: minden build/dev-indításkor más, így a Cache API nem adja vissza a régi neveket
    __UNITS_VERSION__: JSON.stringify(String(Date.now()))
  }
})
