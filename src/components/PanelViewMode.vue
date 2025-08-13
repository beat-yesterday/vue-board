<template>
  <div class="panel-view-mode">
    <div class="view-header">
      <div class="header-info">
        <h3>{{ panel.title }}</h3>
        <span class="mode-badge view">VIEW</span>
      </div>
      <div class="header-actions">
        <button @click="refreshAttributes" class="refresh-btn">🔄 刷新</button>
        <button @click="$emit('switch-mode', 'edit')" class="switch-mode-btn">进入编辑模式</button>
      </div>
    </div>

    <div class="view-content">
      <div v-if="visibleAttributes.length === 0" class="empty-state">
        <div class="empty-icon">📋</div>
        <h4>暂无可显示的属性</h4>
        <p>请在编辑模式中添加属性并设置为可见</p>
        <button @click="$emit('switch-mode', 'edit')" class="empty-action-btn">去添加属性</button>
      </div>

      <div v-else class="attributes-container">
        <!-- 数据源和常量属性 (只读显示) -->
        <div v-if="layer1VisibleAttributes.length > 0" class="attribute-section">
          <h4 class="section-title">数据源 & 常量</h4>
          <div class="attributes-grid readonly-grid">
            <div
              v-for="attribute in layer1VisibleAttributes"
              :key="attribute.id"
              class="attribute-item readonly-item"
              :class="`attr-${attribute.type}`"
            >
              <div class="attr-label">{{ attribute.aliasName }}</div>
              <div class="attr-value readonly-value">
                <span v-if="attribute.type === 'dataSource'">
                  {{ attribute.data?.length || 0 }} 条数据
                </span>
                <span v-else-if="attribute.type === 'constant'">
                  {{ formatValue(attribute.value, attribute.dataType) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- 用户输入属性 (交互式) -->
        <div v-if="layer2VisibleAttributes.length > 0" class="attribute-section">
          <h4 class="section-title">用户输入</h4>
          <div class="attributes-grid interactive-grid">
            <div
              v-for="attribute in layer2VisibleAttributes"
              :key="attribute.id"
              class="attribute-item interactive-item"
            >
              <label class="attr-label">{{ attribute.aliasName }}</label>

              <!-- 下拉选择器 -->
              <select
                v-if="attribute.inputConfig.component === 'dropdown'"
                v-model="attribute.value"
                @change="onAttributeChange(attribute.id)"
                class="attr-input dropdown-input"
              >
                <option value="">请选择...</option>
                <option
                  v-for="option in getDropdownOptions(attribute)"
                  :key="getOptionValue(option)"
                  :value="getOptionValue(option)"
                >
                  {{ getOptionLabel(option) }}
                </option>
              </select>

              <!-- 文本输入框 -->
              <input
                v-else-if="attribute.inputConfig.component === 'input'"
                v-model="attribute.value"
                @input="onAttributeChange(attribute.id)"
                :type="getInputType(attribute.dataType)"
                :placeholder="attribute.inputConfig.placeholder"
                :required="attribute.inputConfig.validation?.required"
                class="attr-input text-input"
              />

              <!-- 复选框 -->
              <label
                v-else-if="attribute.inputConfig.component === 'checkbox'"
                class="checkbox-wrapper"
              >
                <input
                  v-model="attribute.value"
                  @change="onAttributeChange(attribute.id)"
                  type="checkbox"
                  class="checkbox-input"
                />
                <span class="checkbox-label">{{ attribute.value ? '是' : '否' }}</span>
              </label>

              <!-- 日期选择器 -->
              <input
                v-else-if="attribute.inputConfig.component === 'date-picker'"
                v-model="attribute.value"
                @change="onAttributeChange(attribute.id)"
                type="date"
                class="attr-input date-input"
              />

              <!-- 验证错误信息 -->
              <div v-if="getValidationError(attribute)" class="validation-error">
                {{ getValidationError(attribute) }}
              </div>
            </div>
          </div>
        </div>

        <!-- 派生属性 (计算结果显示) -->
        <div v-if="layer3VisibleAttributes.length > 0" class="attribute-section">
          <h4 class="section-title">计算结果</h4>
          <div class="attributes-grid computed-grid">
            <div
              v-for="attribute in layer3VisibleAttributes"
              :key="attribute.id"
              class="attribute-item computed-item"
            >
              <div class="attr-label">
                {{ attribute.aliasName }}
                <button
                  @click="showExpressionDetails(attribute)"
                  class="expression-info-btn"
                  title="查看表达式"
                >
                  ℹ️
                </button>
              </div>
              <div class="attr-value computed-value">
                <span class="result">{{ formatComputedValue(attribute.value) }}</span>
                <span v-if="attribute.value === null" class="error-indicator"> 计算错误 </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 表达式详情模态框 -->
    <div v-if="showExpressionModal" class="modal-overlay" @click="closeExpressionModal">
      <div class="expression-modal" @click.stop>
        <div class="modal-header">
          <h4>{{ selectedAttribute?.aliasName }} - 表达式详情</h4>
          <button @click="closeExpressionModal" class="close-btn">✕</button>
        </div>
        <div class="modal-content">
          <div class="expression-details">
            <div class="detail-item">
              <span class="detail-label">表达式:</span>
              <code class="expression-code">{{ selectedAttribute?.expression }}</code>
            </div>
            <div class="detail-item">
              <span class="detail-label">依赖属性:</span>
              <div class="dependencies-list">
                <span
                  v-for="depId in selectedAttribute?.dependencies"
                  :key="depId"
                  class="dependency-tag"
                >
                  {{ getDependencyName(depId) }}
                </span>
              </div>
            </div>
            <div class="detail-item">
              <span class="detail-label">当前值:</span>
              <span class="current-value">{{ formatComputedValue(selectedAttribute?.value) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  useDashboardStore,
  type DataSourceAttribute,
  type DerivedAttribute,
  type Panel,
  type UserInputAttribute,
} from '@/stores/dashboard'
import { computed, ref } from 'vue'

interface Props {
  panel: Panel
}

interface Emits {
  (e: 'switch-mode', mode: 'edit' | 'view'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const dashboardStore = useDashboardStore()

// 模态框状态
const showExpressionModal = ref(false)
const selectedAttribute = ref<DerivedAttribute | null>(null)

// 可见属性
const visibleAttributes = computed(() => props.panel.attributes.filter((attr) => attr.isVisible))

// 按层级分组的可见属性
const layer1VisibleAttributes = computed(() =>
  visibleAttributes.value.filter((attr) => attr.layer === 1),
)

const layer2VisibleAttributes = computed(
  () => visibleAttributes.value.filter((attr) => attr.layer === 2) as UserInputAttribute[],
)

const layer3VisibleAttributes = computed(
  () => visibleAttributes.value.filter((attr) => attr.layer === 3) as DerivedAttribute[],
)

// 方法
function refreshAttributes() {
  dashboardStore.calculateDerivedAttributes(props.panel.id)

  // 重新加载数据源
  const dataSourceAttrs = props.panel.attributes.filter((attr) => attr.type === 'dataSource')
  dataSourceAttrs.forEach((attr) => {
    dashboardStore.loadDataSourceData(props.panel.id, attr.id)
  })
}

function onAttributeChange(attributeId: string) {
  // 属性值变化时，重新计算依赖的派生属性
  dashboardStore.calculateDependentDerivedAttributes(props.panel.id, attributeId)
}

function getDropdownOptions(attribute: UserInputAttribute) {
  if (attribute.dataFrom === 'User Input') {
    return attribute.inputConfig.options || []
  } else {
    // 从数据源属性获取选项
    const dataSource = props.panel.attributes.find(
      (attr) => attr.id === attribute.dataFrom,
    ) as DataSourceAttribute
    return dataSource?.data || []
  }
}

function getOptionValue(option: any): string {
  if (typeof option === 'object' && option !== null) {
    return option.id || option.value || option.name || String(option)
  }
  return String(option)
}

function getOptionLabel(option: any): string {
  if (typeof option === 'object' && option !== null) {
    return option.name || option.label || option.title || option.id || String(option)
  }
  return String(option)
}

function getInputType(dataType: string): string {
  switch (dataType) {
    case 'number':
      return 'number'
    case 'date':
      return 'date'
    default:
      return 'text'
  }
}

function getValidationError(attribute: UserInputAttribute): string | null {
  const validation = attribute.inputConfig.validation
  if (!validation) return null

  if (validation.required && !attribute.value) {
    return '此字段为必填项'
  }

  if (attribute.dataType === 'number' && attribute.value !== null) {
    const numValue = Number(attribute.value)
    if (validation.min !== undefined && numValue < validation.min) {
      return `值不能小于 ${validation.min}`
    }
    if (validation.max !== undefined && numValue > validation.max) {
      return `值不能大于 ${validation.max}`
    }
  }

  if (attribute.dataType === 'string' && attribute.value) {
    const strValue = String(attribute.value)
    if (validation.min !== undefined && strValue.length < validation.min) {
      return `长度不能少于 ${validation.min} 个字符`
    }
    if (validation.max !== undefined && strValue.length > validation.max) {
      return `长度不能超过 ${validation.max} 个字符`
    }
  }

  return null
}

function formatValue(value: any, dataType?: string): string {
  if (value === null || value === undefined) return '未设置'

  switch (dataType) {
    case 'boolean':
      return value ? '是' : '否'
    case 'date':
      return new Date(value).toLocaleDateString('zh-CN')
    case 'number':
      return Number(value).toLocaleString()
    default:
      return String(value)
  }
}

function formatComputedValue(value: any): string {
  if (value === null || value === undefined) return '未计算'
  if (typeof value === 'number') {
    return value.toLocaleString()
  }
  return String(value)
}

function showExpressionDetails(attribute: DerivedAttribute) {
  selectedAttribute.value = attribute
  showExpressionModal.value = true
}

function closeExpressionModal() {
  showExpressionModal.value = false
  selectedAttribute.value = null
}

function getDependencyName(depId: string): string {
  const attr = props.panel.attributes.find((a) => a.id === depId)
  return attr?.aliasName || '未知属性'
}
</script>

<style scoped>
.panel-view-mode {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.view-header {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  padding: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-info h3 {
  margin: 0 0 0.5rem 0;
  font-size: 1.25rem;
}

.mode-badge.view {
  background: rgba(255, 255, 255, 0.2);
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
}

.refresh-btn,
.switch-mode-btn {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.875rem;
}

.refresh-btn:hover,
.switch-mode-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.view-content {
  padding: 1.5rem;
}

.empty-state {
  text-align: center;
  padding: 3rem 1rem;
  color: #6b7280;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.empty-state h4 {
  margin: 0 0 0.5rem 0;
  color: #374151;
}

.empty-state p {
  margin: 0 0 1.5rem 0;
}

.empty-action-btn {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
}

.empty-action-btn:hover {
  background: #2563eb;
}

.attributes-container {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.attribute-section {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}

.section-title {
  background: #f9fafb;
  margin: 0;
  padding: 1rem 1.5rem;
  color: #374151;
  font-size: 1rem;
  font-weight: 600;
  border-bottom: 1px solid #e5e7eb;
}

.attributes-grid {
  padding: 1.5rem;
  display: grid;
  gap: 1rem;
}

.readonly-grid {
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
}

.interactive-grid {
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
}

.computed-grid {
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}

.attribute-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.readonly-item {
  background: #f9fafb;
  padding: 1rem;
  border-radius: 6px;
  border-left: 4px solid transparent;
}

.readonly-item.attr-dataSource {
  border-left-color: #3b82f6;
}

.readonly-item.attr-constant {
  border-left-color: #10b981;
}

.interactive-item {
  background: white;
  border: 1px solid #e5e7eb;
  padding: 1rem;
  border-radius: 6px;
}

.computed-item {
  background: #f0f9ff;
  border: 1px solid #bae6fd;
  padding: 1rem;
  border-radius: 6px;
}

.attr-label {
  font-weight: 600;
  color: #374151;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.expression-info-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 0.75rem;
  opacity: 0.7;
  transition: opacity 0.2s;
}

.expression-info-btn:hover {
  opacity: 1;
}

.attr-value {
  font-size: 0.875rem;
}

.readonly-value {
  color: #6b7280;
  font-weight: 500;
}

.computed-value {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.result {
  font-weight: 700;
  color: #059669;
  font-size: 1rem;
}

.error-indicator {
  color: #dc2626;
  font-size: 0.75rem;
  font-weight: 500;
}

.attr-input {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 0.875rem;
  transition: border-color 0.2s;
}

.attr-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.checkbox-wrapper {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.checkbox-input {
  width: auto;
}

.checkbox-label {
  font-weight: 500;
  color: #374151;
}

.validation-error {
  color: #dc2626;
  font-size: 0.75rem;
  margin-top: 0.25rem;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 1rem;
}

.expression-modal {
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
  width: 100%;
  max-width: 500px;
  max-height: 80vh;
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
}

.modal-header h4 {
  margin: 0;
  color: #1f2937;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.25rem;
  cursor: pointer;
  color: #6b7280;
  padding: 0.25rem;
  border-radius: 4px;
}

.close-btn:hover {
  background: #e5e7eb;
}

.modal-content {
  padding: 1.5rem;
}

.expression-details {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.detail-label {
  font-weight: 600;
  color: #374151;
  font-size: 0.875rem;
}

.expression-code {
  background: #f3f4f6;
  padding: 0.75rem;
  border-radius: 6px;
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 0.875rem;
  color: #374151;
  border: 1px solid #e5e7eb;
}

.dependencies-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.dependency-tag {
  background: #dbeafe;
  color: #1e40af;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
}

.current-value {
  font-weight: 700;
  color: #059669;
  font-size: 1.125rem;
}

@media (max-width: 768px) {
  .view-header {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }

  .header-actions {
    justify-content: center;
  }

  .attributes-grid {
    grid-template-columns: 1fr;
  }
}
</style>
