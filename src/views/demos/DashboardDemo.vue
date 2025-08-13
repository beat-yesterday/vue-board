<template>
  <div class="dashboard-demo">
    <div class="demo-header">
      <router-link to="/" class="back-button">← 返回主页</router-link>
      <h1>Dashboard Demo</h1>
      <p>现代化仪表板演示 - 包含Widget管理和Dashboard总览</p>
    </div>

    <div class="demo-nav">
      <div class="nav-container">
        <router-link to="/demo/dashboard" class="nav-item" exact-active-class="active">
          <div class="nav-icon">📊</div>
          <div class="nav-content">
            <div class="nav-title">Dashboard</div>
            <div class="nav-desc">总览页面</div>
          </div>
        </router-link>

        <router-link to="/demo/dashboard/widget" class="nav-item" exact-active-class="active">
          <div class="nav-icon">🔧</div>
          <div class="nav-content">
            <div class="nav-title">Widget</div>
            <div class="nav-desc">组件管理</div>
          </div>
        </router-link>
      </div>
    </div>

    <div class="demo-content">
      <router-view />
    </div>
  </div>
</template>

<script setup lang="ts">
// Dashboard Demo 主布局组件
</script>

<style scoped>
.dashboard-demo {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.demo-header {
  text-align: center;
  padding: 2rem 2rem 1rem;
  color: white;
}

.back-button {
  display: inline-block;
  color: white;
  text-decoration: none;
  background: rgba(255, 255, 255, 0.2);
  padding: 0.5rem 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  transition: all 0.3s ease;
  font-size: 0.875rem;
}

.back-button:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateX(-4px);
}

.demo-header h1 {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.demo-header p {
  font-size: 1.1rem;
  opacity: 0.9;
  margin: 0;
  max-width: 600px;
  margin: 0 auto;
}

.demo-nav {
  padding: 0 2rem 1rem;
}

.nav-container {
  max-width: 600px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.nav-item {
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  padding: 1.5rem;
  text-decoration: none;
  color: white;
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.4);
  transform: translateY(-2px);
}

.nav-item.active {
  background: rgba(255, 255, 255, 0.3);
  border-color: rgba(255, 255, 255, 0.6);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}

.nav-icon {
  font-size: 2rem;
  min-width: 48px;
  text-align: center;
}

.nav-content {
  flex: 1;
}

.nav-title {
  font-size: 1.25rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
}

.nav-desc {
  font-size: 0.875rem;
  opacity: 0.8;
}

.demo-content {
  /* 子路由内容区域 */
}

@media (max-width: 768px) {
  .demo-header {
    padding: 1rem;
  }

  .demo-header h1 {
    font-size: 2rem;
  }

  .nav-container {
    grid-template-columns: 1fr;
    gap: 0.75rem;
  }

  .nav-item {
    padding: 1rem;
  }

  .nav-icon {
    font-size: 1.5rem;
    min-width: 36px;
  }

  .nav-title {
    font-size: 1.125rem;
  }
}
</style>
