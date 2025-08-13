# Panel 属性系统使用指南

## 📋 功能概述

Panel 属性系统是一个三层架构的动态配置系统，支持Edit Mode和View Mode两种模式，让用户能够灵活地定义、管理和使用各种类型的属性。

## 🏗️ 三层属性架构

### 第一层 - 数据源 & 常量属性

**数据源属性 (Data Source)**

- 用途：从后端API获取数据
- 数据源类型：
  - `Template` - 模板数据
  - `Device` - 设备数据
  - `Location` - 位置数据
  - `Group` - 分组数据
- 配置：API端点、请求参数
- 自动加载数据并提供给其他层使用

**常量属性 (Constant)**

- 用途：定义全局常量值
- 数据类型：string、number、boolean、date
- 配置：数据类型和常量值
- 在整个Dashboard中保持不变

### 第二层 - 用户输入属性

**用户输入属性 (User Input)**

- 用途：收集用户输入，支持从数据源获取选项
- 数据来源：
  - `User Input` - 用户直接输入
  - 数据源属性 - 从第一层数据源获取选项
- 组件类型：
  - `dropdown` - 下拉选择器（数据源驱动）
  - `input` - 文本输入框
  - `checkbox` - 复选框
  - `date-picker` - 日期选择器
- 支持验证：必填、最小值/长度、最大值/长度

### 第三层 - 派生属性

**派生属性 (Derived)**

- 用途：基于其他属性计算得出的值
- 表达式：JavaScript表达式语法
- 依赖：指定依赖的属性列表
- 自动计算：当依赖属性变化时自动重新计算

## 🔄 Edit Mode vs View Mode

### Edit Mode（编辑模式）

- **用途**：配置和管理属性
- **功能**：
  - 添加/编辑/删除属性
  - 配置属性的详细设置
  - 管理属性依赖关系
  - 设置可见性
  - 预览属性结构

**界面特点**：

- 按层级展示属性
- 每个属性显示详细配置信息
- 提供属性编辑器
- 支持拖拽和排序

### View Mode（查看模式）

- **用途**：用户交互和数据展示
- **功能**：
  - 显示可见属性
  - 用户输入交互
  - 实时计算结果
  - 数据验证

**界面特点**：

- 简洁的用户界面
- 交互式输入组件
- 实时计算结果显示
- 错误提示和验证

## 🎯 使用场景示例

### 场景1：设备监控面板

```typescript
// 第一层：数据源
{
  aliasName: "设备列表",
  type: "dataSource",
  sourceType: "Device",
  sourceConfig: { endpoint: "/api/devices" }
}

// 第二层：用户选择
{
  aliasName: "选择设备",
  type: "userInput",
  dataFrom: "设备列表", // 引用上面的数据源
  inputConfig: { component: "dropdown" }
}

// 第三层：计算结果
{
  aliasName: "设备状态",
  type: "derived",
  expression: "选择设备.status === 'online' ? '在线' : '离线'",
  dependencies: ["选择设备"]
}
```

### 场景2：数据分析面板

```typescript
// 第一层：常量配置
{
  aliasName: "税率",
  type: "constant",
  dataType: "number",
  value: 0.1
}

// 第二层：用户输入
{
  aliasName: "商品价格",
  type: "userInput",
  dataFrom: "User Input",
  dataType: "number",
  inputConfig: {
    component: "input",
    validation: { required: true, min: 0 }
  }
}

// 第三层：自动计算
{
  aliasName: "含税价格",
  type: "derived",
  expression: "商品价格 * (1 + 税率)",
  dependencies: ["商品价格", "税率"]
}
```

## 🛠️ 操作指南

### 添加属性

1. 在Edit Mode中选择层级
2. 点击"添加属性"按钮
3. 在属性编辑器中配置：
   - 基础信息（别名、类型、可见性）
   - 特定配置（根据属性类型）
   - 依赖关系（派生属性）
4. 保存属性

### 编辑属性

1. 在Edit Mode中点击属性的编辑按钮
2. 修改配置
3. 保存更改
4. 系统自动重新计算依赖属性

### 切换模式

- 点击Panel标题栏的模式切换按钮
- Edit Mode → View Mode：验证配置并激活交互
- View Mode → Edit Mode：进入配置状态

### 管理依赖

- 派生属性自动跟踪依赖
- 删除属性时自动清理依赖关系
- 依赖循环检测和预防

## ⚡ 高级功能

### 表达式系统

- 支持JavaScript基础语法
- 可使用所有第一层和第二层属性
- 支持数学运算、字符串操作、条件判断
- 错误处理和异常显示

**示例表达式**：

```javascript
// 数学计算
价格 * 数量 * (1 + 税率)

// 条件判断
库存 > 0 ? '有货' : '缺货'

// 字符串操作
'订单编号: ' + 订单ID

// 复杂逻辑
设备状态 === 'online' && 温度 > 25 ? '正常运行' : '需要检查'
```

### 数据验证

- 实时验证用户输入
- 自定义验证规则
- 错误消息显示
- 阻止无效数据提交

### 性能优化

- 增量计算：只重新计算受影响的属性
- 缓存机制：避免重复计算
- 异步加载：数据源异步获取
- 懒计算：仅在需要时计算

## 🔧 Widget集成

### Widget消费属性

Widget可以访问Panel的所有属性：

```typescript
// 在Widget组件中
const panelAttributes = dashboardStore.getVisibleAttributes[panelId]

// 使用属性值
const deviceName = getAttribute('选择设备')?.value
const temperature = getAttribute('当前温度')?.value
```

### 属性绑定

- Widget自动响应属性变化
- 支持双向数据绑定
- 实时更新Widget显示

## 📊 最佳实践

### 属性设计

1. **命名规范**：使用清晰、描述性的别名
2. **层次清晰**：合理分配属性到对应层级
3. **依赖管理**：避免循环依赖，保持依赖关系简单
4. **性能考虑**：避免过于复杂的表达式

### 用户体验

1. **渐进式披露**：只显示必要的属性
2. **即时反馈**：提供实时计算结果
3. **错误处理**：友好的错误提示
4. **响应式设计**：适配不同屏幕尺寸

### 数据安全

1. **输入验证**：严格验证用户输入
2. **表达式安全**：限制表达式功能范围
3. **权限控制**：控制属性的访问权限
4. **数据脱敏**：敏感数据适当处理

## 🚀 扩展功能

### 自定义组件

- 支持注册自定义输入组件
- 扩展验证规则
- 自定义数据源适配器

### 模板系统

- 属性配置模板
- 快速复制和应用
- 版本管理和回滚

### 导入导出

- JSON格式配置导出
- 配置备份和恢复
- 跨Panel配置复用

这个属性系统为Dashboard提供了强大的动态配置能力，让用户能够灵活地构建复杂的数据交互界面。🎉
