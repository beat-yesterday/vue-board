<template>
  <div class="demo-widget" :class="[`widget-${widget.type}`, `status-${widget.status}`]">
    <div class="widget-header">
      <h4 class="widget-title">{{ widget.title }}</h4>
      <div class="widget-actions">
        <button @click="refreshWidget" class="action-btn" :disabled="widget.status === 'loading'">
          <span class="icon">🔄</span>
        </button>
        <button @click="$emit('remove', widget.id)" class="action-btn remove-btn">
          <span class="icon">❌</span>
        </button>
      </div>
    </div>

    <div class="widget-content">
      <div v-if="widget.status === 'loading'" class="loading-state">
        <div class="spinner"></div>
        <p>加载中...</p>
      </div>

      <div v-else-if="widget.status === 'error'" class="error-state">
        <span class="icon">⚠️</span>
        <p>加载失败</p>
      </div>

      <div v-else class="widget-data">
        <div v-if="widget.type === 'stats'" class="stats-widget">
          <div class="main-value">
            {{ widget.data.value }}
            <span class="trend" :class="widget.data.trend">
              {{ widget.data.trend === 'up' ? '↗️' : '↘️' }}
            </span>
          </div>
          <div class="percentage">{{ widget.data.percentage }}%</div>
        </div>

        <div v-else-if="widget.type === 'chart'" class="chart-widget">
          <div class="chart-placeholder">📊 Chart Data</div>
          <div class="chart-info">Value: {{ widget.data.value }}</div>
        </div>

        <div v-else-if="widget.type === 'info'" class="info-widget">
          <div class="info-icon">ℹ️</div>
          <div class="info-text">
            <p>信息: {{ widget.data.value }}</p>
            <p>趋势: {{ widget.data.trend }}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="widget-footer">
      <small class="last-updated"> 更新时间: {{ formatTime(widget.lastUpdated) }} </small>
      <div class="status-indicator" :class="widget.status"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { type Widget } from '@/stores/dashboard'

interface Props {
  widget: Widget
}

interface Emits {
  (e: 'remove', id: string): void
  (e: 'refresh', id: string): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

function refreshWidget() {
  emit('refresh', props.widget.id)
}

function formatTime(date: Date) {
  return new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date)
}
</script>

<style scoped>
.demo-widget {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  border: 2px solid transparent;
  position: relative;
  min-height: 200px;
}

.demo-widget:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.widget-stats {
  border-color: #10b981;
}

.widget-chart {
  border-color: #3b82f6;
}

.widget-info {
  border-color: #f59e0b;
}

.status-loading {
  opacity: 0.7;
}

.status-error {
  border-color: #ef4444;
  background: #fef2f2;
}

.widget-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.widget-title {
  margin: 0;
  color: #1f2937;
  font-size: 1.1rem;
  font-weight: 600;
}

.widget-actions {
  display: flex;
  gap: 0.5rem;
}

.action-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  transition: background-color 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-btn:hover {
  background: #f3f4f6;
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.remove-btn:hover {
  background: #fef2f2;
}

.icon {
  font-size: 0.875rem;
}

.widget-content {
  min-height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1rem;
}

.loading-state {
  text-align: center;
}

.spinner {
  width: 24px;
  height: 24px;
  border: 2px solid #e5e7eb;
  border-top: 2px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 0.5rem;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.error-state {
  text-align: center;
  color: #ef4444;
}

.widget-data {
  width: 100%;
}

.stats-widget {
  text-align: center;
}

.main-value {
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.trend.up {
  color: #10b981;
}

.trend.down {
  color: #ef4444;
}

.percentage {
  color: #6b7280;
  font-size: 1.1rem;
}

.chart-widget {
  text-align: center;
}

.chart-placeholder {
  font-size: 2rem;
  margin-bottom: 0.5rem;
  color: #3b82f6;
}

.chart-info {
  color: #6b7280;
}

.info-widget {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.info-icon {
  font-size: 2rem;
  color: #f59e0b;
}

.info-text p {
  margin: 0.25rem 0;
  color: #6b7280;
}

.widget-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 0.5rem;
  border-top: 1px solid #e5e7eb;
}

.last-updated {
  color: #9ca3af;
  font-size: 0.75rem;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #6b7280;
}

.status-indicator.active {
  background: #10b981;
}

.status-indicator.loading {
  background: #f59e0b;
  animation: pulse 2s infinite;
}

.status-indicator.error {
  background: #ef4444;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
</style>
