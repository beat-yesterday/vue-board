<template>
  <div class="panel-edit-mode">
    <div class="edit-header">
      <div class="header-info">
        <h3>{{ panel.title }} - 编辑模式</h3>
        <span class="mode-badge edit">EDIT</span>
      </div>
      <div class="header-actions">
        <button @click="addNewAttribute" class="add-attr-btn">+ 添加属性</button>
        <button @click="$emit('switch-mode', 'view')" class="switch-mode-btn">
          切换到View模式
        </button>
      </div>
    </div>

    <div class="edit-content">
      <!-- 第一层：数据源属性和常量属性 -->
      <div class="layer-section">
        <div class="layer-header">
          <h4>第一层 - 数据源 & 常量属性</h4>
          <span class="layer-count">{{ layer1Attributes.length }} 个属性</span>
        </div>

        <div class="attributes-grid">
          <div
            v-for="attribute in layer1Attributes"
            :key="attribute.id"
            class="attribute-card"
            :class="`attr-${attribute.type}`"
          >
            <div class="attr-header">
              <div class="attr-info">
                <span class="attr-name">{{ attribute.aliasName }}</span>
                <span class="attr-type">{{ getTypeLabel(attribute.type) }}</span>
              </div>
              <div class="attr-actions">
                <button @click="toggleVisibility(attribute.id)" class="visibility-btn">
                  {{ attribute.isVisible ? '👁️' : '👁️‍🗨️' }}
                </button>
                <button @click="editAttribute(attribute)" class="edit-btn">✏️</button>
                <button @click="removeAttribute(attribute.id)" class="delete-btn">🗑️</button>
              </div>
            </div>

            <div class="attr-content">
              <div v-if="attribute.type === 'dataSource'" class="datasource-info">
                <div class="info-item">
                  <span class="label">类型:</span>
                  <span class="value">{{ attribute.sourceType }}</span>
                </div>
                <div class="info-item">
                  <span class="label">端点:</span>
                  <span class="value">{{ attribute.sourceConfig.endpoint || '未配置' }}</span>
                </div>
                <div class="info-item">
                  <span class="label">数据量:</span>
                  <span class="value">{{ attribute.data?.length || 0 }} 条</span>
                </div>
              </div>

              <div v-else-if="attribute.type === 'constant'" class="constant-info">
                <div class="info-item">
                  <span class="label">数据类型:</span>
                  <span class="value">{{ attribute.dataType }}</span>
                </div>
                <div class="info-item">
                  <span class="label">值:</span>
                  <span class="value">{{ formatValue(attribute.value, attribute.dataType) }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="add-attribute-card" @click="addAttributeByLayer(1)">
            <div class="add-icon">+</div>
            <div class="add-text">添加第一层属性</div>
          </div>
        </div>
      </div>

      <!-- 第二层：用户输入属性 -->
      <div class="layer-section">
        <div class="layer-header">
          <h4>第二层 - 用户输入属性</h4>
          <span class="layer-count">{{ layer2Attributes.length }} 个属性</span>
        </div>

        <div class="attributes-grid">
          <div
            v-for="attribute in layer2Attributes"
            :key="attribute.id"
            class="attribute-card attr-userInput"
          >
            <div class="attr-header">
              <div class="attr-info">
                <span class="attr-name">{{ attribute.aliasName }}</span>
                <span class="attr-type">用户输入</span>
              </div>
              <div class="attr-actions">
                <button @click="toggleVisibility(attribute.id)" class="visibility-btn">
                  {{ attribute.isVisible ? '👁️' : '👁️‍🗨️' }}
                </button>
                <button @click="editAttribute(attribute)" class="edit-btn">✏️</button>
                <button @click="removeAttribute(attribute.id)" class="delete-btn">🗑️</button>
              </div>
            </div>

            <div class="attr-content">
              <div class="userinput-info">
                <div class="info-item">
                  <span class="label">数据来源:</span>
                  <span class="value">{{ getDataFromLabel(attribute.dataFrom) }}</span>
                </div>
                <div class="info-item">
                  <span class="label">组件类型:</span>
                  <span class="value">{{
                    getComponentLabel(attribute.inputConfig.component)
                  }}</span>
                </div>
                <div class="info-item">
                  <span class="label">当前值:</span>
                  <span class="value">{{
                    formatValue(attribute.value, attribute.dataType) || '未设置'
                  }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="add-attribute-card" @click="addAttributeByLayer(2)">
            <div class="add-icon">+</div>
            <div class="add-text">添加第二层属性</div>
          </div>
        </div>
      </div>

      <!-- 第三层：派生属性 -->
      <div class="layer-section">
        <div class="layer-header">
          <h4>第三层 - 派生属性</h4>
          <span class="layer-count">{{ layer3Attributes.length }} 个属性</span>
        </div>

        <div class="attributes-grid">
          <div
            v-for="attribute in layer3Attributes"
            :key="attribute.id"
            class="attribute-card attr-derived"
          >
            <div class="attr-header">
              <div class="attr-info">
                <span class="attr-name">{{ attribute.aliasName }}</span>
                <span class="attr-type">派生属性</span>
              </div>
              <div class="attr-actions">
                <button @click="toggleVisibility(attribute.id)" class="visibility-btn">
                  {{ attribute.isVisible ? '👁️' : '👁️‍🗨️' }}
                </button>
                <button @click="editAttribute(attribute)" class="edit-btn">✏️</button>
                <button @click="removeAttribute(attribute.id)" class="delete-btn">🗑️</button>
              </div>
            </div>

            <div class="attr-content">
              <div class="derived-info">
                <div class="info-item full-width">
                  <span class="label">表达式:</span>
                  <code class="expression">{{ attribute.expression || '未设置' }}</code>
                </div>
                <div class="info-item">
                  <span class="label">依赖属性:</span>
                  <span class="value">{{ getDependenciesLabel(attribute.dependencies) }}</span>
                </div>
                <div class="info-item">
                  <span class="label">计算结果:</span>
                  <span class="value computed-value">{{ attribute.value ?? '未计算' }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="add-attribute-card" @click="addAttributeByLayer(3)">
            <div class="add-icon">+</div>
            <div class="add-text">添加第三层属性</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 属性编辑器模态框 -->
    <div v-if="showEditor" class="editor-overlay" @click="closeEditor">
      <div @click.stop>
        <AttributeEditor
          :panel-id="panel.id"
          :attribute="currentEditAttribute"
          :available-data-sources="dataSourceAttributes"
          :available-attributes="availableForDependency"
          @save="onAttributeSave"
          @close="closeEditor"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  useDashboardStore,
  type DataSourceAttribute,
  type Panel,
  type PanelAttribute,
} from '@/stores/dashboard'
import { computed, ref } from 'vue'
import AttributeEditor from './AttributeEditor.vue'

interface Props {
  panel: Panel
}

interface Emits {
  (e: 'switch-mode', mode: 'edit' | 'view'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const dashboardStore = useDashboardStore()

// 编辑器状态
const showEditor = ref(false)
const currentEditAttribute = ref<PanelAttribute | undefined>()

// 按层级分组的属性
const layer1Attributes = computed(() => props.panel.attributes.filter((attr) => attr.layer === 1))

const layer2Attributes = computed(() => props.panel.attributes.filter((attr) => attr.layer === 2))

const layer3Attributes = computed(() => props.panel.attributes.filter((attr) => attr.layer === 3))

// 数据源属性
const dataSourceAttributes = computed(() =>
  props.panel.attributes.filter((attr): attr is DataSourceAttribute => attr.type === 'dataSource'),
)

// 可用于依赖的属性（非派生属性）
const availableForDependency = computed(() =>
  props.panel.attributes.filter((attr) => attr.type !== 'derived'),
)

// 方法
function addNewAttribute() {
  currentEditAttribute.value = undefined
  showEditor.value = true
}

function addAttributeByLayer(layer: 1 | 2 | 3) {
  currentEditAttribute.value = undefined
  showEditor.value = true
  // 可以根据层级预设属性类型
}

function editAttribute(attribute: PanelAttribute) {
  currentEditAttribute.value = attribute
  showEditor.value = true
}

function removeAttribute(attributeId: string) {
  if (confirm('确定要删除这个属性吗？这可能会影响依赖它的其他属性。')) {
    dashboardStore.removeAttribute(props.panel.id, attributeId)
  }
}

function toggleVisibility(attributeId: string) {
  dashboardStore.toggleAttributeVisibility(props.panel.id, attributeId)
}

function onAttributeSave(attributeData: Omit<PanelAttribute, 'id'>) {
  if (currentEditAttribute.value) {
    // 更新现有属性
    dashboardStore.updateAttribute(props.panel.id, currentEditAttribute.value.id, attributeData)
  } else {
    // 添加新属性
    dashboardStore.addAttribute(props.panel.id, attributeData)
  }
  closeEditor()
}

function closeEditor() {
  showEditor.value = false
  currentEditAttribute.value = undefined
}

// 格式化和标签方法
function getTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    dataSource: '数据源',
    constant: '常量',
    userInput: '用户输入',
    derived: '派生',
  }
  return labels[type] || type
}

function getDataFromLabel(dataFrom: string): string {
  if (dataFrom === 'User Input') return '用户输入'
  const sourceAttr = dataSourceAttributes.value.find((attr) => attr.id === dataFrom)
  return sourceAttr ? `${sourceAttr.aliasName} (${sourceAttr.sourceType})` : '未知数据源'
}

function getComponentLabel(component: string): string {
  const labels: Record<string, string> = {
    dropdown: '下拉选择',
    input: '输入框',
    checkbox: '复选框',
    'date-picker': '日期选择器',
  }
  return labels[component] || component
}

function getDependenciesLabel(dependencies: string[]): string {
  if (!dependencies.length) return '无'
  const names = dependencies.map((depId) => {
    const attr = props.panel.attributes.find((a) => a.id === depId)
    return attr?.aliasName || '未知'
  })
  return names.join(', ')
}

function formatValue(value: any, dataType?: string): string {
  if (value === null || value === undefined) return ''

  switch (dataType) {
    case 'boolean':
      return value ? '是' : '否'
    case 'date':
      return new Date(value).toLocaleDateString('zh-CN')
    case 'number':
      return value.toString()
    default:
      return String(value)
  }
}
</script>

<style scoped>
.panel-edit-mode {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.edit-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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

.mode-badge {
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

.add-attr-btn,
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

.add-attr-btn:hover,
.switch-mode-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.edit-content {
  padding: 1.5rem;
}

.layer-section {
  margin-bottom: 2rem;
}

.layer-section:last-child {
  margin-bottom: 0;
}

.layer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #e5e7eb;
}

.layer-header h4 {
  margin: 0;
  color: #1f2937;
  font-size: 1.125rem;
}

.layer-count {
  background: #f3f4f6;
  color: #6b7280;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
}

.attributes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1rem;
}

.attribute-card {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1rem;
  background: #f9fafb;
  transition: all 0.2s;
}

.attribute-card:hover {
  border-color: #d1d5db;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.attr-dataSource {
  border-left: 4px solid #3b82f6;
}

.attr-constant {
  border-left: 4px solid #10b981;
}

.attr-userInput {
  border-left: 4px solid #f59e0b;
}

.attr-derived {
  border-left: 4px solid #8b5cf6;
}

.attr-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.75rem;
}

.attr-info {
  flex: 1;
}

.attr-name {
  display: block;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.25rem;
}

.attr-type {
  font-size: 0.75rem;
  color: #6b7280;
  background: #e5e7eb;
  padding: 0.125rem 0.5rem;
  border-radius: 8px;
}

.attr-actions {
  display: flex;
  gap: 0.25rem;
}

.visibility-btn,
.edit-btn,
.delete-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  font-size: 0.875rem;
  transition: background-color 0.2s;
}

.visibility-btn:hover,
.edit-btn:hover {
  background: #e5e7eb;
}

.delete-btn:hover {
  background: #fee2e2;
}

.attr-content {
  font-size: 0.875rem;
}

.info-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.info-item:last-child {
  margin-bottom: 0;
}

.info-item.full-width {
  flex-direction: column;
  gap: 0.25rem;
}

.label {
  color: #6b7280;
  font-weight: 500;
}

.value {
  color: #1f2937;
  font-weight: 400;
}

.expression {
  background: #f3f4f6;
  padding: 0.5rem;
  border-radius: 4px;
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 0.75rem;
  color: #374151;
  word-break: break-all;
}

.computed-value {
  font-weight: 600;
  color: #059669;
}

.add-attribute-card {
  border: 2px dashed #d1d5db;
  border-radius: 8px;
  padding: 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  background: #fafafa;
}

.add-attribute-card:hover {
  border-color: #9ca3af;
  background: #f3f4f6;
}

.add-icon {
  font-size: 2rem;
  color: #9ca3af;
  margin-bottom: 0.5rem;
}

.add-text {
  color: #6b7280;
  font-weight: 500;
}

.editor-overlay {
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

@media (max-width: 768px) {
  .edit-header {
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
