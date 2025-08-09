# Demo 页面添加指南

## 如何添加新的 Demo 页面

### 1. 创建 Demo 组件

在 `src/views/demos/` 文件夹中创建新的 Vue 组件：

```vue
<!-- src/views/demos/YourDemo.vue -->
<template>
  <div class="demo-container">
    <div class="demo-header">
      <router-link to="/" class="back-button">← 返回主页</router-link>
      <h1>Your Demo Title</h1>
      <p>Demo 描述</p>
    </div>

    <div class="demo-content">
      <!-- 你的 demo 内容 -->
    </div>
  </div>
</template>

<script setup lang="ts">
// 你的逻辑代码
</script>

<style scoped>
/* 你的样式 */
</style>
```

### 2. 在主页配置中添加 Demo

编辑 `src/views/HomeView.vue`，在 `demoList` 数组中添加新的配置：

```typescript
const demoList = ref<Demo[]>([
  // 现有的 demo...
  {
    id: 'your-demo',
    title: 'Your Demo Title',
    description: 'Demo 描述',
    path: '/demo/your-demo',
    icon: '🎯', // 选择一个合适的emoji图标
    disabled: false, // 设置为 false 来启用
  },
])
```

### 3. 在路由中注册新页面

编辑 `src/router/index.ts`，添加新的路由：

```typescript
{
  path: '/demo/your-demo',
  name: 'your-demo',
  component: () => import('@/views/demos/YourDemo.vue')
}
```

## Demo 组件建议样式

为了保持统一的视觉效果，建议 Demo 组件使用以下基础样式结构：

```css
.demo-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #your-color-1, #your-color-2);
  padding: 2rem;
}

.demo-header {
  text-align: center;
  margin-bottom: 3rem;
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
}

.back-button:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateX(-4px);
}

.demo-content {
  max-width: 800px;
  margin: 0 auto;
}
```

## 推荐的 Demo 类型

- 📊 **图表组件** - ECharts、Chart.js 集成示例
- 📝 **表单验证** - 复杂表单验证和提交
- 🎮 **动画效果** - CSS/JS 动画演示
- 🛒 **购物车** - 购物车逻辑实现
- 📱 **响应式设计** - 移动端适配示例
- 🔐 **权限管理** - 权限控制演示
- 📤 **文件上传** - 文件处理功能
- 🎨 **主题切换** - 暗色/亮色主题
- 🔍 **搜索功能** - 搜索和过滤演示
- 📋 **拖拽排序** - 拖拽交互示例

## 最佳实践

1. **代码注释** - 为复杂逻辑添加清晰的注释
2. **TypeScript** - 使用 TypeScript 确保类型安全
3. **响应式设计** - 确保在移动端也能正常显示
4. **错误处理** - 添加适当的错误处理逻辑
5. **加载状态** - 为异步操作添加加载状态
6. **可访问性** - 考虑无障碍访问需求

## 项目结构

```
src/
├── views/
│   ├── HomeView.vue          # 主导航页面
│   └── demos/               # Demo 页面文件夹
│       ├── CounterDemo.vue  # 计数器示例
│       └── YourDemo.vue     # 你的新 Demo
├── router/
│   └── index.ts            # 路由配置
└── stores/
    └── counter.ts          # Pinia 状态管理示例
```

开始创建你的第一个 Demo 吧！🚀
