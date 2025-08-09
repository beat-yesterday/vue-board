<template>
  <div class="demo-container">
    <div class="demo-header">
      <router-link to="/" class="back-button">← 返回主页</router-link>
      <h1>Counter Demo</h1>
      <p>Pinia 状态管理示例</p>
    </div>

    <div class="demo-content">
      <div class="counter-card">
        <div class="counter-display">
          <span class="counter-value">{{ counter.count }}</span>
        </div>

        <div class="counter-controls">
          <button @click="counter.increment" class="btn btn-primary">增加 (+1)</button>
          <button @click="counter.decrement" class="btn btn-secondary">减少 (-1)</button>
          <button @click="counter.reset" class="btn btn-warning">重置</button>
        </div>

        <div class="counter-info">
          <p>
            当前计数值是 <strong>{{ counter.doubleCount }}</strong> 的一半
          </p>
          <p>
            计数值为 <strong>{{ counter.count % 2 === 0 ? '偶数' : '奇数' }}</strong>
          </p>
        </div>
      </div>

      <div class="code-example">
        <h3>代码示例</h3>
        <pre><code>// 使用 Pinia Store
import { useCounterStore } from '@/stores/counter'

const counter = useCounterStore()

// 调用 actions
counter.increment()
counter.decrement()
counter.reset()</code></pre>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useCounterStore } from '@/stores/counter'

const counter = useCounterStore()
</script>

<style scoped>
.demo-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #74b9ff 0%, #0984e3 100%);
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

.demo-header h1 {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.demo-header p {
  font-size: 1.1rem;
  opacity: 0.9;
  margin: 0;
}

.demo-content {
  max-width: 800px;
  margin: 0 auto;
  display: grid;
  gap: 2rem;
}

.counter-card {
  background: white;
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.counter-display {
  margin-bottom: 2rem;
}

.counter-value {
  font-size: 4rem;
  font-weight: 700;
  color: #0984e3;
  display: inline-block;
  min-width: 120px;
  background: linear-gradient(135deg, #74b9ff, #0984e3);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.counter-controls {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 120px;
}

.btn-primary {
  background: #00b894;
  color: white;
}

.btn-primary:hover {
  background: #00a085;
  transform: translateY(-2px);
}

.btn-secondary {
  background: #fd79a8;
  color: white;
}

.btn-secondary:hover {
  background: #e84393;
  transform: translateY(-2px);
}

.btn-warning {
  background: #fdcb6e;
  color: #333;
}

.btn-warning:hover {
  background: #e17055;
  color: white;
  transform: translateY(-2px);
}

.counter-info {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 1rem;
  margin-top: 1rem;
}

.counter-info p {
  margin: 0.5rem 0;
  color: #666;
}

.code-example {
  background: #2d3748;
  border-radius: 16px;
  padding: 2rem;
  color: white;
}

.code-example h3 {
  margin-top: 0;
  margin-bottom: 1rem;
  color: #74b9ff;
}

.code-example pre {
  background: #1a202c;
  border-radius: 8px;
  padding: 1rem;
  overflow-x: auto;
  margin: 0;
}

.code-example code {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 0.9rem;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .demo-container {
    padding: 1rem;
  }

  .demo-header h1 {
    font-size: 2rem;
  }

  .counter-value {
    font-size: 3rem;
  }

  .counter-controls {
    flex-direction: column;
    align-items: center;
  }

  .btn {
    width: 100%;
    max-width: 200px;
  }
}
</style>
