import { createPinia } from 'pinia';
import { createApp } from 'vue';
import App from './App.vue';
import router from './router';

// Bootstrap CSS y JS
import 'bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css'
import './style.css'

const app = createApp(App);

app.use(createPinia());
app.use(router);

app.mount('#app');
