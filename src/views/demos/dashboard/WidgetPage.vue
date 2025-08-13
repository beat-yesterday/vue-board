<template>
  <div class="widget-page">
    <div class="page-header">
      <h2>Widget 管理页面</h2>
      <p>左中右布局 - 展示Widget组件状态和Store状态</p>
    </div>

    <div class="widget-layout">
      <!-- 左侧 - Widget Status -->
      <div class="left-section">
        <div class="section-header">
          <h3>Widget Status</h3>
          <div class="status-summary">总计: {{ dashboardStore.totalWidgets }}</div>
        </div>

        <div class="widget-status-list">
          <div
            v-for="widget in dashboardStore.widgets"
            :key="widget.id"
            class="status-item"
            :class="{ active: dashboardStore.currentWidget?.id === widget.id }"
            @click="dashboardStore.setCurrentWidget(widget)"
          >
            <div class="status-header">
              <span class="widget-name">{{ widget.title }}</span>
              <span class="status-badge" :class="widget.status">
                {{ widget.status }}
              </span>
            </div>
            <div class="status-details">
              <div class="detail-row">
                <span>类型:</span>
                <span>{{ widget.type }}</span>
              </div>
              <div class="detail-row">
                <span>数值:</span>
                <span>{{ widget.data.value }}</span>
              </div>
              <div class="detail-row">
                <span>趋势:</span>
                <span>{{ widget.data.trend }}</span>
              </div>
              <div class="detail-row">
                <span>更新:</span>
                <span>{{ formatTime(widget.lastUpdated) }}</span>
              </div>
            </div>
          </div>
        </div>

        <div v-if="dashboardStore.widgets.length === 0" class="empty-state">
          <p>暂无Widget</p>
          <p>点击右侧添加按钮创建</p>
        </div>
      </div>

      <!-- 中间 - Render Content -->
      <div class="center-section">
        <div class="section-header">
          <h3>Render Content</h3>
          <div class="header-actions">
            <select v-model="selectedWidgetType" class="widget-type-select">
              <option value="stats">统计Widget</option>
              <option value="chart">图表Widget</option>
              <option value="info">信息Widget</option>
            </select>
            <button @click="addNewWidget" class="add-btn">添加Widget</button>
          </div>
        </div>

        <div class="render-area">
          <div v-if="dashboardStore.currentWidget" class="current-widget">
            <DemoWidget
              :widget="dashboardStore.currentWidget"
              @remove="removeWidget"
              @refresh="refreshWidget"
            />
          </div>

          <div v-else class="no-widget-selected">
            <div class="placeholder-icon">🎯</div>
            <h4>选择或创建Widget</h4>
            <p>从左侧选择一个Widget或点击添加按钮创建新的Widget</p>
          </div>
        </div>
      </div>

      <!-- 右侧 - Store Status -->
      <div class="right-section">
        <div class="section-header">
          <h3>Store Status</h3>
          <button @click="refreshStoreStatus" class="refresh-btn">🔄 刷新</button>
        </div>

        <div class="store-status">
          <div class="status-group">
            <h4>基础统计</h4>
            <div class="stat-item">
              <span class="label">总Widget数:</span>
              <span class="value">{{ dashboardStore.storeStatus.totalWidgets }}</span>
            </div>
            <div class="stat-item">
              <span class="label">活跃Widget:</span>
              <span class="value">{{ dashboardStore.storeStatus.activeWidgets }}</span>
            </div>
            <div class="stat-item">
              <span class="label">加载状态:</span>
              <span class="value" :class="{ loading: dashboardStore.storeStatus.isLoading }">
                {{ dashboardStore.storeStatus.isLoading ? '加载中' : '空闲' }}
              </span>
            </div>
          </div>

          <div class="status-group">
            <h4>类型分布</h4>
            <div
              v-for="(widgets, type) in dashboardStore.widgetsByType"
              :key="type"
              class="type-item"
            >
              <span class="type-name">{{ type }}:</span>
              <span class="type-count">{{ widgets.length }}</span>
              <div class="type-bar">
                <div
                  class="type-fill"
                  :style="{
                    width: `${(widgets.length / Math.max(dashboardStore.totalWidgets, 1)) * 100}%`,
                  }"
                ></div>
              </div>
            </div>
          </div>

          <div class="status-group">
            <h4>面板状态</h4>
            <div v-for="panel in dashboardStore.panels" :key="panel.id" class="panel-item">
              <div class="panel-header">
                <span class="panel-name">{{ panel.title }}</span>
                <button @click="dashboardStore.togglePanel(panel.id)" class="toggle-btn">
                  {{ panel.isCollapsed ? '展开' : '折叠' }}
                </button>
              </div>
              <div class="panel-info">
                <span>Widget数: {{ panel.widgets.length }}</span>
                <span>状态: {{ panel.isCollapsed ? '折叠' : '展开' }}</span>
              </div>
            </div>
          </div>

          <div class="status-group">
            <h4>系统信息</h4>
            <div class="system-item">
              <span class="label">最后更新:</span>
              <span class="value">{{
                formatTime(new Date(dashboardStore.storeStatus.lastUpdate))
              }}</span>
            </div>
            <div class="system-item">
              <span class="label">错误信息:</span>
              <span class="value error">{{ dashboardStore.storeStatus.error || '无' }}</span>
            </div>
          </div>

          <div class="actions">
            <button @click="dashboardStore.clearAllWidgets()" class="clear-btn">
              清空所有Widget
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import DemoWidget from '@/components/DemoWidget.vue'
import { useDashboardStore, type Widget } from '@/stores/dashboard'
import { ref } from 'vue'

const dashboardStore = useDashboardStore()
const selectedWidgetType = ref<Widget['type']>('stats')

function addNewWidget() {
  dashboardStore.addWidget(selectedWidgetType.value)
}

function removeWidget(id: string) {
  dashboardStore.removeWidget(id)
}

function refreshWidget(id: string) {
  const widget = dashboardStore.widgets.find((w) => w.id === id)
  if (widget) {
    widget.status = 'loading'
    setTimeout(() => {
      widget.status = 'active'
      widget.data = {
        value: Math.floor(Math.random() * 100),
        trend: Math.random() > 0.5 ? 'up' : 'down',
        percentage: Math.floor(Math.random() * 50),
      }
      widget.lastUpdated = new Date()
    }, 1000)
  }
}

function refreshStoreStatus() {
  // 触发重新计算
  dashboardStore.$patch({})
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
.widget-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
}

.page-header {
  text-align: center;
  margin-bottom: 2rem;
  color: white;
}

.page-header h2 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.page-header p {
  opacity: 0.9;
  margin: 0;
}

.widget-layout {
  display: grid;
  grid-template-columns: 300px 1fr 350px;
  gap: 1.5rem;
  max-width: 1400px;
  margin: 0 auto;
  height: calc(100vh - 200px);
}

.left-section,
.center-section,
.right-section {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f3f4f6;
}

.section-header h3 {
  margin: 0;
  color: #1f2937;
  font-size: 1.25rem;
}

.status-summary {
  background: #f3f4f6;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-size: 0.875rem;
  color: #6b7280;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.widget-type-select {
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
}

.add-btn {
  background: #10b981;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: background-color 0.2s;
}

.add-btn:hover {
  background: #059669;
}

.refresh-btn {
  background: none;
  border: 1px solid #d1d5db;
  padding: 0.25rem 0.5rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.875rem;
}

.refresh-btn:hover {
  background: #f9fafb;
}

/* 左侧样式 */
.widget-status-list {
  flex: 1;
  overflow-y: auto;
}

.status-item {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 0.75rem;
  cursor: pointer;
  transition: all 0.2s;
}

.status-item:hover {
  background: #f3f4f6;
  border-color: #d1d5db;
}

.status-item.active {
  background: #dbeafe;
  border-color: #3b82f6;
}

.status-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.widget-name {
  font-weight: 600;
  color: #1f2937;
}

.status-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
}

.status-badge.active {
  background: #d1fae5;
  color: #065f46;
}

.status-badge.loading {
  background: #fef3c7;
  color: #92400e;
}

.status-badge.error {
  background: #fee2e2;
  color: #991b1b;
}

.status-details {
  font-size: 0.875rem;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.25rem;
  color: #6b7280;
}

.empty-state {
  text-align: center;
  color: #9ca3af;
  padding: 2rem 0;
}

/* 中间样式 */
.render-area {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.current-widget {
  width: 100%;
  max-width: 400px;
}

.no-widget-selected {
  text-align: center;
  color: #6b7280;
}

.placeholder-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.no-widget-selected h4 {
  margin: 0 0 0.5rem 0;
  color: #374151;
}

.no-widget-selected p {
  margin: 0;
  font-size: 0.875rem;
}

/* 右侧样式 */
.store-status {
  flex: 1;
  overflow-y: auto;
}

.status-group {
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e5e7eb;
}

.status-group:last-child {
  border-bottom: none;
}

.status-group h4 {
  margin: 0 0 0.75rem 0;
  color: #1f2937;
  font-size: 1rem;
}

.stat-item,
.system-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
}

.label {
  color: #6b7280;
}

.value {
  font-weight: 600;
  color: #1f2937;
}

.value.loading {
  color: #f59e0b;
}

.value.error {
  color: #ef4444;
}

.type-item {
  margin-bottom: 0.75rem;
}

.type-name {
  color: #6b7280;
  font-size: 0.875rem;
}

.type-count {
  font-weight: 600;
  color: #1f2937;
  margin-left: 0.5rem;
}

.type-bar {
  background: #e5e7eb;
  height: 4px;
  border-radius: 2px;
  margin-top: 0.25rem;
  overflow: hidden;
}

.type-fill {
  background: #3b82f6;
  height: 100%;
  transition: width 0.3s ease;
}

.panel-item {
  margin-bottom: 0.75rem;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.25rem;
}

.panel-name {
  font-weight: 600;
  color: #1f2937;
  font-size: 0.875rem;
}

.toggle-btn {
  background: none;
  border: 1px solid #d1d5db;
  padding: 0.125rem 0.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.75rem;
}

.toggle-btn:hover {
  background: #f9fafb;
}

.panel-info {
  font-size: 0.75rem;
  color: #6b7280;
  display: flex;
  gap: 1rem;
}

.actions {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #e5e7eb;
}

.clear-btn {
  background: #ef4444;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.875rem;
  width: 100%;
}

.clear-btn:hover {
  background: #dc2626;
}

@media (max-width: 1200px) {
  .widget-layout {
    grid-template-columns: 1fr;
    grid-template-rows: auto auto auto;
    height: auto;
  }

  .left-section,
  .center-section,
  .right-section {
    height: auto;
    min-height: 300px;
  }
}
</style>
