import { createRouter, createWebHistory } from 'vue-router';
import LoginView from '@/views/LoginView.vue';
import iPodView from '@/views/iPodView.vue';
// import PlayerView from '@/views/PlayerView.vue';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'login',
      component: LoginView
    },
    {
      path: '/home',
      name: 'home',
      component: iPodView
    }
    // {
    //   path: '/player',
    //   name: 'player',
    //   component: PlayerView
    // }
  ]
});

export default router;
