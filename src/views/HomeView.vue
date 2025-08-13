<template>
  <div class="home-container">
    <div class="header">
      <h1 class="title">Vue Dashboard</h1>
      <p class="subtitle">Demo 展示平台</p>
    </div>

    <div class="demo-grid">
      <router-link
        v-for="demo in demoList"
        :key="demo.id"
        :to="demo.path"
        class="demo-card"
        :class="{ disabled: demo.disabled }"
      >
        <div class="demo-icon">
          <i :class="demo.icon"></i>
        </div>
        <h3 class="demo-title">{{ demo.title }}</h3>
        <p class="demo-description">{{ demo.description }}</p>
        <div v-if="demo.disabled" class="coming-soon">即将推出</div>
      </router-link>
    </div>

    <div class="add-demo-section">
      <div class="add-demo-card">
        <div class="add-icon">+</div>
        <h3>添加新的 Demo</h3>
        <p>轻松添加你的新 Demo 页面</p>
        <div class="steps">
          <div class="step">1. 在 views/demos 文件夹中创建新组件</div>
          <div class="step">2. 在 demoList 中添加配置</div>
          <div class="step">3. 在路由中注册新页面</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface Demo {
  id: string
  title: string
  description: string
  path: string
  icon: string
  disabled?: boolean
}

const demoList = ref<Demo[]>([
  {
    id: 'counter',
    title: 'Counter Demo',
    description: 'Pinia 状态管理示例',
    path: '/demo/counter',
    icon: '🔢',
  },
  {
    id: 'dashboard',
    title: 'Dashboard Demo',
    description: '仪表板系统 - Widget管理和数据可视化',
    path: '/demo/dashboard',
    icon: '📊',
  },
  {
    id: 'todo',
    title: 'Todo List',
    description: 'Vue 3 Composition API 示例',
    path: '/demo/todo',
    icon: '📝',
    disabled: true,
  },
  {
    id: 'chart',
    title: 'Chart Demo',
    description: '图表组件展示',
    path: '/demo/chart',
    icon: '📈',
    disabled: true,
  },
  {
    id: 'form',
    title: 'Form Demo',
    description: '表单验证示例',
    path: '/demo/form',
    icon: '📋',
    disabled: true,
  },
])
</script>

<style scoped>
.home-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
}

.header {
  text-align: center;
  margin-bottom: 3rem;
  color: white;
}

.title {
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.subtitle {
  font-size: 1.2rem;
  opacity: 0.9;
  margin: 0;
}

.demo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2rem;
  max-width: 1200px;
  margin: 0 auto 3rem;
}

.demo-card {
  background: white;
  border-radius: 16px;
  padding: 2rem;
  text-decoration: none;
  color: inherit;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.demo-card:hover:not(.disabled) {
  transform: translateY(-8px);
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.2);
}

.demo-card.disabled {
  opacity: 0.6;
  cursor: not-allowed;
  position: relative;
}

.demo-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  text-align: center;
}

.demo-title {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: #333;
}

.demo-description {
  color: #666;
  margin: 0;
  line-height: 1.6;
}

.coming-soon {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: #ffd700;
  color: #333;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
}

.add-demo-section {
  max-width: 600px;
  margin: 0 auto;
}

.add-demo-card {
  background: rgba(255, 255, 255, 0.1);
  border: 2px dashed rgba(255, 255, 255, 0.3);
  border-radius: 16px;
  padding: 2rem;
  text-align: center;
  color: white;
}

.add-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.8;
}

.add-demo-card h3 {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
}

.add-demo-card p {
  margin-bottom: 1.5rem;
  opacity: 0.9;
}

.steps {
  text-align: left;
  max-width: 400px;
  margin: 0 auto;
}

.step {
  padding: 0.5rem 0;
  font-size: 0.9rem;
  opacity: 0.8;
  border-left: 2px solid rgba(255, 255, 255, 0.3);
  padding-left: 1rem;
  margin-bottom: 0.5rem;
}

@media (max-width: 768px) {
  .home-container {
    padding: 1rem;
  }

  .title {
    font-size: 2rem;
  }

  .demo-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .demo-card {
    padding: 1.5rem;
  }
}
</style>
