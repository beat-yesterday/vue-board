<template>
  <div class="attribute-editor">
    <div class="editor-header">
      <h4>属性编辑器</h4>
      <button @click="$emit('close')" class="close-btn">✕</button>
    </div>

    <div class="editor-content">
      <!-- 基础信息 -->
      <div class="form-section">
        <h5>基础信息</h5>
        <div class="form-group">
          <label>别名名称</label>
          <input v-model="formData.aliasName" type="text" placeholder="输入属性别名" />
        </div>

        <div class="form-group">
          <label>属性类型</label>
          <select v-model="formData.type" @change="onTypeChange">
            <option value="dataSource">数据源属性</option>
            <option value="constant">常量属性</option>
            <option value="userInput">用户输入属性</option>
            <option value="derived">派生属性</option>
          </select>
        </div>

        <div class="form-group">
          <label>
            <input v-model="formData.isVisible" type="checkbox" />
            在View模式中可见
          </label>
        </div>
      </div>

      <!-- 数据源属性配置 -->
      <div v-if="formData.type === 'dataSource'" class="form-section">
        <h5>数据源配置</h5>
        <div class="form-group">
          <label>数据源类型</label>
          <select v-model="formData.sourceType">
            <option value="Template">Template</option>
            <option value="Device">Device</option>
            <option value="Location">Location</option>
            <option value="Group">Group</option>
          </select>
        </div>

        <div class="form-group">
          <label>API端点</label>
          <input
            v-model="formData.sourceConfig.endpoint"
            type="text"
            placeholder="输入API端点URL"
          />
        </div>
      </div>

      <!-- 常量属性配置 -->
      <div v-if="formData.type === 'constant'" class="form-section">
        <h5>常量配置</h5>
        <div class="form-group">
          <label>数据类型</label>
          <select v-model="formData.dataType">
            <option value="string">字符串</option>
            <option value="number">数字</option>
            <option value="boolean">布尔值</option>
            <option value="date">日期</option>
          </select>
        </div>

        <div class="form-group">
          <label>常量值</label>
          <input
            v-if="formData.dataType === 'string'"
            v-model="formData.value"
            type="text"
            placeholder="输入字符串值"
          />
          <input
            v-else-if="formData.dataType === 'number'"
            v-model.number="formData.value"
            type="number"
            placeholder="输入数字值"
          />
          <input
            v-else-if="formData.dataType === 'boolean'"
            v-model="formData.value"
            type="checkbox"
          />
          <input v-else-if="formData.dataType === 'date'" v-model="formData.value" type="date" />
        </div>
      </div>

      <!-- 用户输入属性配置 -->
      <div v-if="formData.type === 'userInput'" class="form-section">
        <h5>用户输入配置</h5>
        <div class="form-group">
          <label>数据来源</label>
          <select v-model="formData.dataFrom" @change="onDataFromChange">
            <option value="User Input">用户输入</option>
            <option
              v-for="dataSourceAttr in availableDataSources"
              :key="dataSourceAttr.id"
              :value="dataSourceAttr.id"
            >
              {{ dataSourceAttr.aliasName }} ({{ dataSourceAttr.sourceType }})
            </option>
          </select>
        </div>

        <div v-if="formData.dataFrom === 'User Input'" class="form-group">
          <label>数据类型</label>
          <select v-model="formData.dataType" @change="onDataTypeChange">
            <option value="string">字符串</option>
            <option value="number">数字</option>
            <option value="boolean">布尔值</option>
            <option value="date">日期</option>
          </select>
        </div>

        <div class="form-group">
          <label>占位符</label>
          <input
            v-model="formData.inputConfig.placeholder"
            type="text"
            placeholder="输入占位符文本"
          />
        </div>

        <div class="form-group">
          <label>
            <input v-model="formData.inputConfig.validation.required" type="checkbox" />
            必填字段
          </label>
        </div>
      </div>

      <!-- 派生属性配置 -->
      <div v-if="formData.type === 'derived'" class="form-section">
        <h5>派生属性配置</h5>
        <div class="form-group">
          <label>计算表达式</label>
          <textarea
            v-model="formData.expression"
            placeholder="输入计算表达式，例如: price * quantity"
            rows="3"
          ></textarea>
          <small class="help-text"> 可用属性: {{ availableAttributeNames.join(', ') }} </small>
        </div>

        <div class="form-group">
          <label>依赖属性</label>
          <div class="checkbox-group">
            <label v-for="attr in availableAttributes" :key="attr.id" class="checkbox-item">
              <input v-model="formData.dependencies" :value="attr.id" type="checkbox" />
              {{ attr.aliasName }}
            </label>
          </div>
        </div>
      </div>
    </div>

    <div class="editor-footer">
      <button @click="onSave" class="save-btn" :disabled="!isValid">
        {{ isEdit ? '更新' : '保存' }}
      </button>
      <button @click="$emit('close')" class="cancel-btn">取消</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  type AttributeType,
  type DataSourceAttribute,
  type DataSourceType,
  type DataType,
  type PanelAttribute,
} from '@/stores/dashboard'
import { computed, ref, watch } from 'vue'

interface Props {
  panelId: string
  attribute?: PanelAttribute
  availableDataSources: DataSourceAttribute[]
  availableAttributes: PanelAttribute[]
}

interface Emits {
  (e: 'save', attribute: Omit<PanelAttribute, 'id'>): void
  (e: 'close'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const isEdit = computed(() => !!props.attribute)

// 表单数据
const formData = ref({
  aliasName: '',
  type: 'dataSource' as AttributeType,
  isVisible: true,
  layer: 1 as 1 | 2 | 3,
  // 数据源属性
  sourceType: 'Template' as DataSourceType,
  sourceConfig: {
    endpoint: '',
    params: {},
  },
  data: [],
  // 常量属性
  dataType: 'string' as DataType,
  value: null as any,
  // 用户输入属性
  dataFrom: 'User Input' as string,
  inputConfig: {
    component: 'input' as 'dropdown' | 'input' | 'checkbox' | 'date-picker',
    options: [],
    placeholder: '',
    validation: {
      required: false,
      min: undefined,
      max: undefined,
    },
  },
  // 派生属性
  expression: '',
  dependencies: [] as string[],
})

// 可用属性名称（用于表达式提示）
const availableAttributeNames = computed(() =>
  props.availableAttributes.filter((attr) => attr.type !== 'derived').map((attr) => attr.aliasName),
)

// 表单验证
const isValid = computed(() => {
  if (!formData.value.aliasName.trim()) return false

  switch (formData.value.type) {
    case 'dataSource':
      return !!formData.value.sourceConfig.endpoint.trim()
    case 'constant':
      return formData.value.value !== null && formData.value.value !== undefined
    case 'userInput':
      return true
    case 'derived':
      return !!formData.value.expression.trim()
    default:
      return false
  }
})

// 监听属性变化，初始化表单
watch(
  () => props.attribute,
  (newAttribute) => {
    if (newAttribute) {
      Object.assign(formData.value, newAttribute)
    }
  },
  { immediate: true, deep: true },
)

// 事件处理
function onTypeChange() {
  // 根据类型设置层级
  switch (formData.value.type) {
    case 'dataSource':
    case 'constant':
      formData.value.layer = 1
      break
    case 'userInput':
      formData.value.layer = 2
      break
    case 'derived':
      formData.value.layer = 3
      break
  }
}

function onDataFromChange() {
  if (formData.value.dataFrom === 'User Input') {
    formData.value.inputConfig.component = getComponentByDataType(formData.value.dataType)
  } else {
    formData.value.inputConfig.component = 'dropdown'
    // 从数据源属性获取选项
    const dataSource = props.availableDataSources.find((ds) => ds.id === formData.value.dataFrom)
    if (dataSource) {
      formData.value.inputConfig.options = dataSource.data
    }
  }
}

function onDataTypeChange() {
  formData.value.inputConfig.component = getComponentByDataType(formData.value.dataType)
}

function getComponentByDataType(dataType: DataType): 'input' | 'checkbox' | 'date-picker' {
  switch (dataType) {
    case 'boolean':
      return 'checkbox'
    case 'date':
      return 'date-picker'
    default:
      return 'input'
  }
}

function onSave() {
  if (!isValid.value) return

  const attributeData = { ...formData.value }
  delete (attributeData as any).id // 移除id字段，由store生成

  emit('save', attributeData as Omit<PanelAttribute, 'id'>)
}

// 初始化
onTypeChange()
</script>

<style scoped>
.attribute-editor {
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
  width: 500px;
  max-height: 80vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
}

.editor-header h4 {
  margin: 0;
  color: #1f2937;
  font-size: 1.25rem;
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

.editor-content {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem;
}

.form-section {
  margin-bottom: 2rem;
}

.form-section:last-child {
  margin-bottom: 0;
}

.form-section h5 {
  margin: 0 0 1rem 0;
  color: #374151;
  font-size: 1rem;
  font-weight: 600;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: #374151;
  font-weight: 500;
  font-size: 0.875rem;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  transition: border-color 0.2s;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-group input[type='checkbox'] {
  width: auto;
  margin-right: 0.5rem;
}

.form-group textarea {
  resize: vertical;
  min-height: 80px;
}

.help-text {
  display: block;
  margin-top: 0.25rem;
  color: #6b7280;
  font-size: 0.75rem;
}

.checkbox-group {
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 0.75rem;
  max-height: 120px;
  overflow-y: auto;
}

.checkbox-item {
  display: flex;
  align-items: center;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
}

.checkbox-item:last-child {
  margin-bottom: 0;
}

.checkbox-item input[type='checkbox'] {
  margin-right: 0.5rem;
  width: auto;
}

.editor-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1.5rem;
  border-top: 1px solid #e5e7eb;
  background: #f9fafb;
}

.save-btn,
.cancel-btn {
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.save-btn {
  background: #3b82f6;
  color: white;
  border: none;
}

.save-btn:hover:not(:disabled) {
  background: #2563eb;
}

.save-btn:disabled {
  background: #9ca3af;
  cursor: not-allowed;
}

.cancel-btn {
  background: white;
  color: #374151;
  border: 1px solid #d1d5db;
}

.cancel-btn:hover {
  background: #f9fafb;
}

@media (max-width: 768px) {
  .attribute-editor {
    width: 90vw;
    max-width: 400px;
  }
}
</style>
