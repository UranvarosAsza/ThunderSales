import Vue3Toastify from 'vue3-toastify'
import 'vue3-toastify/dist/index.css'

import { createApp } from 'vue'
//@ts-ignore
import App from './App.vue'
import router from './router'
import 'bootstrap'
import 'bootstrap/dist/css/bootstrap.min.css'
import './assets/main.css'
import PrimeVue from 'primevue/config'
import Aura from '@primevue/themes/aura'
import Tooltip from 'primevue/tooltip'
import 'primeicons/primeicons.css'
import { t } from './language-selector'
import { getLocale } from './language-selector'

const app = createApp(App)

getLocale() //amint betölt azapp, inicializálunk egy nyelvet cookie-ból vagy default angol

// A járműnevek a build-időben generált public/units.json-ból jönnek (lásd VehicleModel.vue),
// így a böngészőben már nincs nagy CSV letöltés és parse.
//translate fv
app.config.globalProperties.$t = t
app.use(router)
app.use(Vue3Toastify, {
  autoClose: 3000, // az automatikus bezárási idő beállítása (példa: 3000 ms)
  position: 'bottom-center', // pozíció beállítása (példa: jobb felső sarok)
  transition: 'slide'
})
app.directive('tooltip', Tooltip)
app.mount('#app')

//app.use(PrimeVue, { unstyled: true });
app.use(PrimeVue, {
  theme: {
    preset: Aura,
    options: {
      prefix: 'p',
      darkModeSelector: 'light',
      cssLayer: false
    }
  }
})
