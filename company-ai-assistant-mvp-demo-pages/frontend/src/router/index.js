import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import ChatView from '../views/ChatView.vue'
import CartView from '../views/CartView.vue'
import ProfileView from '../views/ProfileView.vue'
import AdminView from '../views/AdminView.vue'
import PromotionsView from '../views/PromotionsView.vue'
import DeliveryView from '../views/DeliveryView.vue'

// CRM (Этап 2)
import CrmLogin from '../views/crm/CrmLogin.vue'
import CrmLayout from '../views/crm/CrmLayout.vue'
import CrmBoard from '../views/crm/CrmBoard.vue'
import CrmClients from '../views/crm/CrmClients.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/promotions', name: 'promotions', component: PromotionsView },
    { path: '/delivery', name: 'delivery', component: DeliveryView },
    { path: '/chat', name: 'chat', component: ChatView },
    { path: '/cart', name: 'cart', component: CartView },
    { path: '/profile', name: 'profile', component: ProfileView },
    { path: '/admin', name: 'admin', component: AdminView },

    // --- CRM ---
    { path: '/crm/login', name: 'crm-login', component: CrmLogin, meta: { crm: true } },
    {
      path: '/crm',
      component: CrmLayout,
      meta: { crm: true, requiresAuth: true },
      children: [
        { path: '', name: 'crm-board', component: CrmBoard },
        { path: 'clients', name: 'crm-clients', component: CrmClients },
      ],
    },
  ],
})

// Защита маршрутов CRM: без токена -> на логин
router.beforeEach((to) => {
  if (to.meta.requiresAuth && !localStorage.getItem('crm_token')) {
    return { path: '/crm/login' }
  }
})

export default router
