<template>
  <div class="dashboard-page">
    <div class="page-header">
      <h2>Dashboard 总览页面</h2>
      <p>左右布局 - Panel面板和Store状态总览</p>
    </div>

    <div class="dashboard-layout">
      <!-- 左侧 40% - Panel -->
      <div class="left-panel">
        <div class="panel-header">
          <h3>Panel 管理</h3>
          <div class="panel-actions">
            <button @click="addRandomWidget" class="add-widget-btn">+ 添加Widget</button>
            <button @click="refreshPanels" class="refresh-btn">🔄</button>
          </div>
        </div>

        <div class="panels-container">
          <div
            v-for="panel in dashboardStore.panels"
            :key="panel.id"
            class="panel-card"
            :class="{ collapsed: panel.isCollapsed }"
          >
            <!-- Panel模式切换和基本信息 -->
            <div class="panel-card-header">
              <div class="panel-info">
                <h4>{{ panel.title }}</h4>
                <div class="panel-meta">
                  <span class="widget-count">{{ panel.widgets.length }} widgets</span>
                  <span class="attribute-count">{{ panel.attributes.length }} 属性</span>
                  <span class="mode-indicator" :class="panel.mode">
                    {{ panel.mode === 'edit' ? '编辑' : '查看' }}
                  </span>
                </div>
              </div>
              <div class="panel-controls">
                <button
                  @click="switchPanelMode(panel.id, panel.mode === 'edit' ? 'view' : 'edit')"
                  class="mode-switch-btn"
                  :class="panel.mode"
                >
                  {{ panel.mode === 'edit' ? '📝 编辑中' : '👁️ 查看中' }}
                </button>
                <button @click="dashboardStore.togglePanel(panel.id)" class="toggle-panel-btn">
                  {{ panel.isCollapsed ? '展开' : '折叠' }}
                </button>
              </div>
            </div>

            <!-- Panel内容区域 -->
            <div v-if="!panel.isCollapsed" class="panel-content">
              <!-- Edit Mode -->
              <PanelEditMode
                v-if="panel.mode === 'edit'"
                :panel="panel"
                @switch-mode="(mode) => switchPanelMode(panel.id, mode)"
              />

              <!-- View Mode -->
              <PanelViewMode
                v-else
                :panel="panel"
                @switch-mode="(mode) => switchPanelMode(panel.id, mode)"
              />

              <!-- Widget区域 (在两种模式下都显示) -->
              <div v-if="panel.widgets.length > 0" class="panel-widgets">
                <h5 class="widgets-title">关联的 Widgets</h5>
                <div class="widgets-grid">
                  <div
                    v-for="widget in panel.widgets"
                    :key="widget.id"
                    class="mini-widget"
                    :class="`widget-${widget.type}`"
                    @click="selectWidget(widget)"
                  >
                    <div class="mini-widget-header">
                      <span class="mini-title">{{ widget.title }}</span>
                      <span class="mini-status" :class="widget.status">●</span>
                    </div>
                    <div class="mini-content">
                      <div class="mini-value">{{ widget.data.value }}</div>
                      <div class="mini-trend">
                        {{ widget.data.trend === 'up' ? '↗️' : '↘️' }}
                        {{ widget.data.percentage }}%
                      </div>
                    </div>
                  </div>
                </div>
                <button @click="addWidgetToPanel(panel.id)" class="add-widget-to-panel-btn">
                  + 添加更多Widget
                </button>
              </div>

              <!-- 空状态 - 当没有Widget时 -->
              <div v-else class="empty-widgets">
                <div class="empty-icon">📊</div>
                <p>此面板暂无关联的Widget</p>
                <button @click="addWidgetToPanel(panel.id)" class="add-to-panel-btn">
                  添加Widget到此面板
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="panel-summary">
          <h4>面板汇总</h4>
          <div class="summary-stats">
            <div class="summary-item">
              <span class="summary-label">总面板数:</span>
              <span class="summary-value">{{ dashboardStore.panels.length }}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">展开面板:</span>
              <span class="summary-value">
                {{ dashboardStore.panels.filter((p) => !p.isCollapsed).length }}
              </span>
            </div>
            <div class="summary-item">
              <span class="summary-label">总Widget数:</span>
              <span class="summary-value">
                {{ dashboardStore.panels.reduce((sum, p) => sum + p.widgets.length, 0) }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧 60% - Store Status -->
      <div class="right-status">
        <div class="status-header">
          <h3>Store 状态总览</h3>
          <div class="status-actions">
            <button @click="exportStoreData" class="export-btn">📤 导出数据</button>
            <button @click="refreshStore" class="refresh-btn">🔄 刷新</button>
          </div>
        </div>

        <div class="status-content">
          <!-- 实时数据 -->
          <div class="status-section">
            <h4>📊 实时数据</h4>
            <div class="realtime-stats">
              <div class="stat-card">
                <div class="stat-icon">📈</div>
                <div class="stat-info">
                  <div class="stat-value">{{ dashboardStore.storeStatus.totalWidgets }}</div>
                  <div class="stat-label">总Widget数</div>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon">✅</div>
                <div class="stat-info">
                  <div class="stat-value">{{ dashboardStore.storeStatus.activeWidgets }}</div>
                  <div class="stat-label">活跃Widget</div>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon">⚡</div>
                <div class="stat-info">
                  <div class="stat-value">
                    {{ dashboardStore.storeStatus.isLoading ? '加载中' : '空闲' }}
                  </div>
                  <div class="stat-label">系统状态</div>
                </div>
              </div>
            </div>
          </div>

          <!-- 类型分布图表 -->
          <div class="status-section">
            <h4>📋 类型分布</h4>
            <div class="chart-container">
              <div
                v-for="(widgets, type) in dashboardStore.widgetsByType"
                :key="type"
                class="chart-bar"
              >
                <div class="bar-info">
                  <span class="bar-label">{{ getTypeLabel(type) }}</span>
                  <span class="bar-count">{{ widgets.length }}</span>
                </div>
                <div class="bar-visual">
                  <div
                    class="bar-fill"
                    :class="`fill-${type}`"
                    :style="{
                      width: `${(widgets.length / Math.max(dashboardStore.totalWidgets, 1)) * 100}%`,
                      animationDelay: `${Object.keys(dashboardStore.widgetsByType).indexOf(type) * 0.1}s`,
                    }"
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <!-- 状态监控 -->
          <div class="status-section">
            <h4>🔍 状态监控</h4>
            <div class="monitoring-grid">
              <div class="monitor-item">
                <div class="monitor-header">
                  <span class="monitor-title">错误状态</span>
                  <span class="monitor-status error">
                    {{ dashboardStore.storeStatus.error || '正常' }}
                  </span>
                </div>
              </div>
              <div class="monitor-item">
                <div class="monitor-header">
                  <span class="monitor-title">最后更新</span>
                  <span class="monitor-status">
                    {{ formatTime(new Date(dashboardStore.storeStatus.lastUpdate)) }}
                  </span>
                </div>
              </div>
              <div class="monitor-item">
                <div class="monitor-header">
                  <span class="monitor-title">数据一致性</span>
                  <span class="monitor-status success">正常</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Store 内容详情 -->
          <div class="status-section">
            <h4>🗂️ Store 详情</h4>
            <div class="store-details">
              <div class="detail-group">
                <h5>当前选中Widget:</h5>
                <div v-if="dashboardStore.currentWidget" class="current-widget-info">
                  <div class="widget-mini-card">
                    <span class="widget-title">{{ dashboardStore.currentWidget.title }}</span>
                    <span class="widget-type">{{ dashboardStore.currentWidget.type }}</span>
                    <span class="widget-value">{{ dashboardStore.currentWidget.data.value }}</span>
                  </div>
                </div>
                <div v-else class="no-selection">
                  <span>未选中任何Widget</span>
                </div>
              </div>

              <div class="detail-group">
                <h5>Store Actions:</h5>
                <div class="actions-grid">
                  <button @click="dashboardStore.addWidget('stats')" class="action-btn stats">
                    + 统计Widget
                  </button>
                  <button @click="dashboardStore.addWidget('chart')" class="action-btn chart">
                    + 图表Widget
                  </button>
                  <button @click="dashboardStore.addWidget('info')" class="action-btn info">
                    + 信息Widget
                  </button>
                  <button @click="dashboardStore.clearAllWidgets()" class="action-btn clear">
                    🗑️ 清空全部
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import PanelEditMode from '@/components/PanelEditMode.vue'
import PanelViewMode from '@/components/PanelViewMode.vue'
import { useDashboardStore, type Widget } from '@/stores/dashboard'

const dashboardStore = useDashboardStore()

function addRandomWidget() {
  const types: Widget['type'][] = ['stats', 'chart', 'info']
  const randomType = types[Math.floor(Math.random() * types.length)]
  dashboardStore.addWidget(randomType)
}

function addWidgetToPanel(panelId: string) {
  // 先创建一个widget，然后添加到panel
  const types: Widget['type'][] = ['stats', 'chart', 'info']
  const randomType = types[Math.floor(Math.random() * types.length)]
  dashboardStore.addWidget(randomType)

  // 获取最新创建的widget并添加到panel
  const latestWidget = dashboardStore.widgets[dashboardStore.widgets.length - 1]
  if (latestWidget) {
    dashboardStore.addWidgetToPanel(panelId, latestWidget.id)
  }
}

function selectWidget(widget: Widget) {
  dashboardStore.setCurrentWidget(widget)
}

function refreshPanels() {
  // 刷新面板数据
  dashboardStore.$patch({})
}

function refreshStore() {
  // 刷新Store状态
  dashboardStore.$patch({})
}

function switchPanelMode(panelId: string, mode: 'edit' | 'view') {
  dashboardStore.setPanelMode(panelId, mode)
}

function exportStoreData() {
  const data = {
    widgets: dashboardStore.widgets,
    panels: dashboardStore.panels,
    storeStatus: dashboardStore.storeStatus,
    exportTime: new Date().toISOString(),
  }

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `dashboard-data-${Date.now()}.json`
  a.click()
  URL.revokeObjectURL(url)
}

function getTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    stats: '统计类型',
    chart: '图表类型',
    info: '信息类型',
  }
  return labels[type] || type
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
.dashboard-page {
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

.dashboard-layout {
  display: grid;
  grid-template-columns: 40% 60%;
  gap: 1.5rem;
  max-width: 1400px;
  margin: 0 auto;
  height: calc(100vh - 200px);
}

.left-panel,
.right-status {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.panel-header,
.status-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f3f4f6;
}

.panel-header h3,
.status-header h3 {
  margin: 0;
  color: #1f2937;
  font-size: 1.25rem;
}

.panel-actions,
.status-actions {
  display: flex;
  gap: 0.75rem;
}

.add-widget-btn,
.export-btn {
  background: #10b981;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: background-color 0.2s;
  font-size: 0.875rem;
}

.add-widget-btn:hover,
.export-btn:hover {
  background: #059669;
}

.refresh-btn {
  background: none;
  border: 1px solid #d1d5db;
  padding: 0.5rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.875rem;
}

.refresh-btn:hover {
  background: #f9fafb;
}

/* 左侧面板样式 */
.panels-container {
  flex: 1;
  overflow-y: auto;
  margin-bottom: 1rem;
}

.panel-card {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  margin-bottom: 1rem;
  overflow: hidden;
  transition: all 0.3s ease;
}

.panel-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.panel-card.collapsed {
  opacity: 0.7;
}

.panel-card-header {
  background: #f3f4f6;
  padding: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.panel-info h4 {
  margin: 0 0 0.5rem 0;
  color: #1f2937;
  font-size: 1rem;
}

.panel-meta {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  flex-wrap: wrap;
}

.widget-count,
.attribute-count {
  font-size: 0.75rem;
  color: #6b7280;
  background: #f3f4f6;
  padding: 0.125rem 0.5rem;
  border-radius: 8px;
}

.mode-indicator {
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
}

.mode-indicator.edit {
  background: #fef3c7;
  color: #92400e;
}

.mode-indicator.view {
  background: #d1fae5;
  color: #065f46;
}

.toggle-panel-btn {
  background: white;
  border: 1px solid #d1d5db;
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.75rem;
}

.toggle-panel-btn:hover {
  background: #f9fafb;
}

.mode-switch-btn {
  background: white;
  border: 1px solid #d1d5db;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: 600;
  transition: all 0.2s;
  margin-right: 0.5rem;
}

.mode-switch-btn.edit {
  background: #fef3c7;
  border-color: #f59e0b;
  color: #92400e;
}

.mode-switch-btn.view {
  background: #d1fae5;
  border-color: #10b981;
  color: #065f46;
}

.mode-switch-btn:hover {
  opacity: 0.8;
}

.panel-content {
  /* Remove direct padding since edit/view mode components handle their own spacing */
}

.panel-widgets {
  margin-top: 1.5rem;
  padding: 1rem;
  border-top: 1px solid #e5e7eb;
  background: #f9fafb;
}

.widgets-title {
  margin: 0 0 1rem 0;
  color: #374151;
  font-size: 0.875rem;
  font-weight: 600;
}

.add-widget-to-panel-btn {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: 600;
  margin-top: 1rem;
  width: 100%;
}

.add-widget-to-panel-btn:hover {
  background: #2563eb;
}

.empty-widgets {
  text-align: center;
  padding: 2rem;
  color: #6b7280;
  border-top: 1px solid #e5e7eb;
  background: #f9fafb;
  margin-top: 1rem;
}

.empty-icon {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.add-to-panel-btn {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.875rem;
  margin-top: 0.5rem;
}

.add-to-panel-btn:hover {
  background: #2563eb;
}

.widgets-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 0.75rem;
}

.mini-widget {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 0.75rem;
  cursor: pointer;
  transition: all 0.2s;
}

.mini-widget:hover {
  border-color: #3b82f6;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.mini-widget.widget-stats {
  border-left: 3px solid #10b981;
}

.mini-widget.widget-chart {
  border-left: 3px solid #3b82f6;
}

.mini-widget.widget-info {
  border-left: 3px solid #f59e0b;
}

.mini-widget-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.mini-title {
  font-size: 0.75rem;
  font-weight: 600;
  color: #1f2937;
}

.mini-status {
  font-size: 0.5rem;
}

.mini-status.active {
  color: #10b981;
}

.mini-status.loading {
  color: #f59e0b;
}

.mini-status.error {
  color: #ef4444;
}

.mini-content {
  font-size: 0.75rem;
}

.mini-value {
  font-weight: 700;
  font-size: 1rem;
  color: #1f2937;
}

.mini-trend {
  color: #6b7280;
  font-size: 0.625rem;
}

.panel-summary {
  background: #f3f4f6;
  border-radius: 8px;
  padding: 1rem;
}

.panel-summary h4 {
  margin: 0 0 0.75rem 0;
  color: #1f2937;
  font-size: 1rem;
}

.summary-stats {
  display: grid;
  gap: 0.5rem;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  font-size: 0.875rem;
}

.summary-label {
  color: #6b7280;
}

.summary-value {
  font-weight: 600;
  color: #1f2937;
}

/* 右侧状态样式 */
.status-content {
  flex: 1;
  overflow-y: auto;
}

.status-section {
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.status-section:last-child {
  border-bottom: none;
}

.status-section h4 {
  margin: 0 0 1rem 0;
  color: #1f2937;
  font-size: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.realtime-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
}

.stat-card {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.stat-icon {
  font-size: 1.5rem;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1f2937;
}

.stat-label {
  font-size: 0.75rem;
  color: #6b7280;
}

.chart-container {
  display: grid;
  gap: 0.75rem;
}

.chart-bar {
  background: #f9fafb;
  border-radius: 6px;
  padding: 0.75rem;
}

.bar-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
}

.bar-label {
  color: #1f2937;
  font-weight: 600;
}

.bar-count {
  color: #6b7280;
}

.bar-visual {
  background: #e5e7eb;
  height: 6px;
  border-radius: 3px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 3px;
  animation: fillBar 0.8s ease-out forwards;
  transform-origin: left;
}

.fill-stats {
  background: #10b981;
}

.fill-chart {
  background: #3b82f6;
}

.fill-info {
  background: #f59e0b;
}

@keyframes fillBar {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

.monitoring-grid {
  display: grid;
  gap: 0.75rem;
}

.monitor-item {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 0.75rem;
}

.monitor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.monitor-title {
  font-size: 0.875rem;
  color: #1f2937;
  font-weight: 600;
}

.monitor-status {
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-weight: 600;
}

.monitor-status.success {
  background: #d1fae5;
  color: #065f46;
}

.monitor-status.error {
  background: #fee2e2;
  color: #991b1b;
}

.store-details {
  display: grid;
  gap: 1rem;
}

.detail-group h5 {
  margin: 0 0 0.5rem 0;
  color: #1f2937;
  font-size: 0.875rem;
}

.current-widget-info {
  background: #f9fafb;
  border-radius: 6px;
  padding: 0.75rem;
}

.widget-mini-card {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  font-size: 0.875rem;
}

.widget-title {
  font-weight: 600;
  color: #1f2937;
}

.widget-type {
  background: #e5e7eb;
  padding: 0.125rem 0.375rem;
  border-radius: 3px;
  font-size: 0.75rem;
  color: #6b7280;
}

.widget-value {
  margin-left: auto;
  font-weight: 700;
  color: #3b82f6;
}

.no-selection {
  color: #9ca3af;
  font-style: italic;
  font-size: 0.875rem;
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.5rem;
}

.action-btn {
  border: none;
  padding: 0.5rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: 600;
  transition: background-color 0.2s;
}

.action-btn.stats {
  background: #d1fae5;
  color: #065f46;
}

.action-btn.chart {
  background: #dbeafe;
  color: #1e40af;
}

.action-btn.info {
  background: #fef3c7;
  color: #92400e;
}

.action-btn.clear {
  background: #fee2e2;
  color: #991b1b;
}

.action-btn:hover {
  opacity: 0.8;
}

@media (max-width: 1024px) {
  .dashboard-layout {
    grid-template-columns: 1fr;
    grid-template-rows: auto auto;
    height: auto;
  }

  .left-panel,
  .right-status {
    height: auto;
    min-height: 400px;
  }
}
</style>
