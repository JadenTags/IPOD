import { createPinia } from 'pinia';
import { createApp } from 'vue';
import { createVuetify } from 'vuetify';
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate';
import * as components from 'vuetify/components';
import * as directives from 'vuetify/directives';
import 'vuetify/styles';

import App from './App.vue';
import './assets/main.css';
import router from './router';

const app = createApp(App);
const pinia = createPinia();
const vuetify = createVuetify({
  components,
  directives
});

pinia.use(piniaPluginPersistedstate);
app.use(pinia);
app.use(router);
app.use(vuetify);
app.mount('#app');

export default app;
