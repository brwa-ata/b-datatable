import { createApp } from 'vue'
import App from './App.vue'
import LocalDemo from './demo/LocalDemo.vue'
import 'b-date-input/style.css'

// `?demo=local` opens a page with generated rows (no backend) that exercises the
// local features: grouping, editing, CSV export, local date filter, saved views.
const isLocalDemo = new URLSearchParams(window.location.search).get('demo') === 'local'

createApp(isLocalDemo ? LocalDemo : App).mount('#app')
