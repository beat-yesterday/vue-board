import HomeView from '@/views/HomeView.vue'
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/demo/counter',
      name: 'counter-demo',
      component: () => import('@/views/demos/CounterDemo.vue'),
    },
    {
      path: '/demo/dashboard',
      component: () => import('@/views/demos/DashboardDemo.vue'),
      children: [
        {
          path: '',
          name: 'dashboard-demo',
          component: () => import('@/views/demos/dashboard/DashboardPage.vue'),
        },
        {
          path: 'widget',
          name: 'widget-demo',
          component: () => import('@/views/demos/dashboard/WidgetPage.vue'),
        },
      ],
    },
    // 在这里添加更多 demo 路由
    // {
    //   path: '/demo/todo',
    //   name: 'todo-demo',
    //   component: () => import('@/views/demos/TodoDemo.vue')
    // },
  ],
})

export default router
