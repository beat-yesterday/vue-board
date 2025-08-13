import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export interface Widget {
  id: string
  title: string
  type: 'chart' | 'stats' | 'info'
  status: 'active' | 'inactive' | 'loading' | 'error'
  data: Record<string, unknown>
  lastUpdated: Date
}

// 数据源类型
export type DataSourceType = 'Template' | 'Device' | 'Location' | 'Group'

// 数据类型
export type DataType = 'string' | 'number' | 'boolean' | 'date'

// 属性类型
export type AttributeType = 'dataSource' | 'constant' | 'userInput' | 'derived'

// 基础属性接口
export interface BaseAttribute {
  id: string
  aliasName: string
  type: AttributeType
  isVisible: boolean
  layer: 1 | 2 | 3
}

// 数据源属性 (第一层)
export interface DataSourceAttribute extends BaseAttribute {
  type: 'dataSource'
  layer: 1
  sourceType: DataSourceType
  sourceConfig: {
    endpoint: string
    params?: Record<string, unknown>
  }
  data: unknown[]
}

// 常量属性 (第一层)
export interface ConstantAttribute extends BaseAttribute {
  type: 'constant'
  layer: 1
  dataType: DataType
  value: unknown
}

// 用户输入属性 (第二层)
export interface UserInputAttribute extends BaseAttribute {
  type: 'userInput'
  layer: 2
  dataFrom: string | 'User Input' // 数据源属性ID或'User Input'
  dataType: DataType
  inputConfig: {
    component: 'dropdown' | 'input' | 'checkbox' | 'date-picker'
    options?: unknown[]
    placeholder?: string
    validation?: {
      required?: boolean
      min?: number | string
      max?: number | string
    }
  }
  value: unknown
}

// 派生属性 (第三层)
export interface DerivedAttribute extends BaseAttribute {
  type: 'derived'
  layer: 3
  expression: string
  dependencies: string[] // 依赖的属性ID列表
  value: unknown
}

export type PanelAttribute =
  | DataSourceAttribute
  | ConstantAttribute
  | UserInputAttribute
  | DerivedAttribute

export interface Panel {
  id: string
  title: string
  widgets: Widget[]
  isCollapsed: boolean
  mode: 'edit' | 'view'
  attributes: PanelAttribute[]
}

export const useDashboardStore = defineStore('dashboard', () => {
  // State
  const widgets = ref<Widget[]>([])
  const panels = ref<Panel[]>([
    {
      id: 'panel-1',
      title: 'Main Panel',
      widgets: [],
      isCollapsed: false,
      mode: 'view',
      attributes: [],
    },
    {
      id: 'panel-2',
      title: 'Secondary Panel',
      widgets: [],
      isCollapsed: false,
      mode: 'view',
      attributes: [],
    },
  ])
  const currentWidget = ref<Widget | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // Getters
  const activeWidgets = computed(() => widgets.value.filter((widget) => widget.status === 'active'))

  const totalWidgets = computed(() => widgets.value.length)

  const widgetsByType = computed(() => {
    const grouped: Record<string, Widget[]> = {}
    widgets.value.forEach((widget) => {
      if (!grouped[widget.type]) {
        grouped[widget.type] = []
      }
      grouped[widget.type].push(widget)
    })
    return grouped
  })

  const storeStatus = computed(() => ({
    totalWidgets: totalWidgets.value,
    activeWidgets: activeWidgets.value.length,
    isLoading: isLoading.value,
    error: error.value,
    lastUpdate: new Date().toISOString(),
  }))

  // 属性相关计算属性
  const getAttributesByLayer = computed(() => {
    const attributesByPanel: Record<string, Record<1 | 2 | 3, PanelAttribute[]>> = {}

    panels.value.forEach((panel) => {
      attributesByPanel[panel.id] = {
        1: panel.attributes.filter((attr) => attr.layer === 1),
        2: panel.attributes.filter((attr) => attr.layer === 2),
        3: panel.attributes.filter((attr) => attr.layer === 3),
      }
    })

    return attributesByPanel
  })

  const getVisibleAttributes = computed(() => {
    const visibleByPanel: Record<string, PanelAttribute[]> = {}

    panels.value.forEach((panel) => {
      visibleByPanel[panel.id] = panel.attributes.filter((attr) => attr.isVisible)
    })

    return visibleByPanel
  })

  const getDataSourceAttributes = computed(() => {
    const dataSourceByPanel: Record<string, DataSourceAttribute[]> = {}

    panels.value.forEach((panel) => {
      dataSourceByPanel[panel.id] = panel.attributes.filter(
        (attr): attr is DataSourceAttribute => attr.type === 'dataSource',
      )
    })

    return dataSourceByPanel
  })

  // Actions
  function addWidget(type: Widget['type'] = 'stats') {
    const newWidget: Widget = {
      id: `widget-${Date.now()}`,
      title: `${type.charAt(0).toUpperCase() + type.slice(1)} Widget`,
      type,
      status: 'loading',
      data: {
        value: Math.floor(Math.random() * 100),
        trend: Math.random() > 0.5 ? 'up' : 'down',
        percentage: Math.floor(Math.random() * 50),
      },
      lastUpdated: new Date(),
    }

    widgets.value.push(newWidget)
    currentWidget.value = newWidget

    // Simulate loading
    setTimeout(() => {
      newWidget.status = 'active'
    }, 1000)
  }

  function removeWidget(id: string) {
    const index = widgets.value.findIndex((w) => w.id === id)
    if (index > -1) {
      widgets.value.splice(index, 1)
      if (currentWidget.value?.id === id) {
        currentWidget.value = null
      }
    }
  }

  function updateWidget(id: string, updates: Partial<Widget>) {
    const widget = widgets.value.find((w) => w.id === id)
    if (widget) {
      Object.assign(widget, updates, { lastUpdated: new Date() })
    }
  }

  function setCurrentWidget(widget: Widget | null) {
    currentWidget.value = widget
  }

  function addWidgetToPanel(panelId: string, widgetId: string) {
    const panel = panels.value.find((p) => p.id === panelId)
    const widget = widgets.value.find((w) => w.id === widgetId)

    if (panel && widget && !panel.widgets.find((w) => w.id === widgetId)) {
      panel.widgets.push(widget)
    }
  }

  function togglePanel(panelId: string) {
    const panel = panels.value.find((p) => p.id === panelId)
    if (panel) {
      panel.isCollapsed = !panel.isCollapsed
    }
  }

  function clearAllWidgets() {
    widgets.value = []
    currentWidget.value = null
    panels.value.forEach((panel) => {
      panel.widgets = []
    })
  }

  // Panel 模式管理
  function setPanelMode(panelId: string, mode: 'edit' | 'view') {
    const panel = panels.value.find((p) => p.id === panelId)
    if (panel) {
      panel.mode = mode
      if (mode === 'view') {
        // 切换到view模式时，重新计算所有派生属性
        calculateDerivedAttributes(panelId)
      }
    }
  }

  // 属性管理
  function addAttribute(panelId: string, attribute: Omit<PanelAttribute, 'id'>) {
    const panel = panels.value.find((p) => p.id === panelId)
    if (panel) {
      const newAttribute = {
        ...attribute,
        id: `attr-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      } as PanelAttribute

      panel.attributes.push(newAttribute)

      // 如果是数据源属性，自动加载数据
      if (newAttribute.type === 'dataSource') {
        loadDataSourceData(panelId, newAttribute.id)
      }
    }
  }

  function updateAttribute(panelId: string, attributeId: string, updates: Partial<PanelAttribute>) {
    const panel = panels.value.find((p) => p.id === panelId)
    if (panel) {
      const attribute = panel.attributes.find((attr) => attr.id === attributeId)
      if (attribute) {
        Object.assign(attribute, updates)

        // 如果更新了数据源配置，重新加载数据
        if ('sourceConfig' in updates && attribute.type === 'dataSource') {
          loadDataSourceData(panelId, attributeId)
        }

        // 重新计算依赖的派生属性
        calculateDependentDerivedAttributes(panelId, attributeId)
      }
    }
  }

  function removeAttribute(panelId: string, attributeId: string) {
    const panel = panels.value.find((p) => p.id === panelId)
    if (panel) {
      const index = panel.attributes.findIndex((attr) => attr.id === attributeId)
      if (index > -1) {
        panel.attributes.splice(index, 1)
        // 清理依赖该属性的派生属性
        cleanupDependentAttributes(panelId, attributeId)
      }
    }
  }

  function toggleAttributeVisibility(panelId: string, attributeId: string) {
    const panel = panels.value.find((p) => p.id === panelId)
    if (panel) {
      const attribute = panel.attributes.find((attr) => attr.id === attributeId)
      if (attribute) {
        attribute.isVisible = !attribute.isVisible
      }
    }
  }

  // 数据源数据加载 (模拟)
  async function loadDataSourceData(panelId: string, attributeId: string) {
    const panel = panels.value.find((p) => p.id === panelId)
    if (panel) {
      const attribute = panel.attributes.find(
        (attr) => attr.id === attributeId,
      ) as DataSourceAttribute
      if (attribute && attribute.type === 'dataSource') {
        try {
          // 模拟API调用
          const mockData = await simulateDataSourceAPI(attribute.sourceType, attribute.sourceConfig)
          attribute.data = mockData
        } catch (error) {
          console.error('Failed to load data source:', error)
          attribute.data = []
        }
      }
    }
  }

  // 计算派生属性
  function calculateDerivedAttributes(panelId: string) {
    const panel = panels.value.find((p) => p.id === panelId)
    if (panel) {
      const derivedAttributes = panel.attributes.filter(
        (attr): attr is DerivedAttribute => attr.type === 'derived',
      )

      derivedAttributes.forEach((attr) => {
        attr.value = evaluateExpression(attr.expression, panel.attributes)
      })
    }
  }

  function calculateDependentDerivedAttributes(panelId: string, changedAttributeId: string) {
    const panel = panels.value.find((p) => p.id === panelId)
    if (panel) {
      const dependentAttributes = panel.attributes.filter(
        (attr): attr is DerivedAttribute =>
          attr.type === 'derived' && attr.dependencies.includes(changedAttributeId),
      )

      dependentAttributes.forEach((attr) => {
        attr.value = evaluateExpression(attr.expression, panel.attributes)
      })
    }
  }

  function cleanupDependentAttributes(panelId: string, removedAttributeId: string) {
    const panel = panels.value.find((p) => p.id === panelId)
    if (panel) {
      panel.attributes.forEach((attr) => {
        if (attr.type === 'derived') {
          attr.dependencies = attr.dependencies.filter((dep) => dep !== removedAttributeId)
        }
        if (attr.type === 'userInput' && attr.dataFrom === removedAttributeId) {
          attr.dataFrom = 'User Input'
        }
      })
    }
  }

  // 辅助函数
  function simulateDataSourceAPI(sourceType: DataSourceType, _config: unknown): Promise<unknown[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockData: Record<DataSourceType, unknown[]> = {
          Template: [
            { id: 'temp1', name: 'Temperature Sensor Template', type: 'sensor' },
            { id: 'temp2', name: 'Humidity Sensor Template', type: 'sensor' },
            { id: 'temp3', name: 'Pressure Sensor Template', type: 'sensor' },
          ],
          Device: [
            { id: 'dev1', name: 'Device A', status: 'online', location: 'Building 1' },
            { id: 'dev2', name: 'Device B', status: 'offline', location: 'Building 2' },
            { id: 'dev3', name: 'Device C', status: 'online', location: 'Building 3' },
          ],
          Location: [
            { id: 'loc1', name: 'Building 1', address: '123 Main St', city: 'New York' },
            { id: 'loc2', name: 'Building 2', address: '456 Oak Ave', city: 'Los Angeles' },
            { id: 'loc3', name: 'Building 3', address: '789 Pine Rd', city: 'Chicago' },
          ],
          Group: [
            { id: 'grp1', name: 'Sensors Group', type: 'device_group', count: 25 },
            { id: 'grp2', name: 'Controllers Group', type: 'device_group', count: 12 },
            { id: 'grp3', name: 'Monitors Group', type: 'device_group', count: 8 },
          ],
        }
        resolve(mockData[sourceType] || [])
      }, 500)
    })
  }

  function evaluateExpression(expression: string, attributes: PanelAttribute[]): unknown {
    try {
      // 创建属性值映射
      const attributeValues: Record<string, unknown> = {}
      attributes.forEach((attr) => {
        if (attr.type !== 'derived') {
          attributeValues[attr.aliasName] = (attr as ConstantAttribute | UserInputAttribute).value
        }
      })

      // 简单的表达式求值器 (生产环境建议使用更安全的求值器)
      const evalFunction = new Function(...Object.keys(attributeValues), `return ${expression}`)
      return evalFunction(...Object.values(attributeValues))
    } catch (error) {
      console.error('Expression evaluation error:', error)
      return null
    }
  }

  return {
    // State
    widgets,
    panels,
    currentWidget,
    isLoading,
    error,
    // Getters
    activeWidgets,
    totalWidgets,
    widgetsByType,
    storeStatus,
    getAttributesByLayer,
    getVisibleAttributes,
    getDataSourceAttributes,
    // Widget Actions
    addWidget,
    removeWidget,
    updateWidget,
    setCurrentWidget,
    addWidgetToPanel,
    togglePanel,
    clearAllWidgets,
    // Panel & Attribute Actions
    setPanelMode,
    addAttribute,
    updateAttribute,
    removeAttribute,
    toggleAttributeVisibility,
    loadDataSourceData,
    calculateDerivedAttributes,
    calculateDependentDerivedAttributes,
    // Utility functions
    simulateDataSourceAPI,
    evaluateExpression,
  }
})
