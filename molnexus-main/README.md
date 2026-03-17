# AI驱动分子模拟平台

这是一个基于 Vite 构建的现代化分子模拟 Web 应用，使用纯 JavaScript、HTML 和 CSS 开发。该平台结合了分子动力学模拟和人工智能技术，为研究人员提供了强大而直观的工具。

## 功能特点

- **分子构建器**：通过图形界面或自然语言描述创建分子结构
- **AI 辅助**：智能参数推荐和结构优化
- **模拟控制**：完整的分子动力学模拟控制和监测
- **数据分析**：多维数据可视化和分析工具
- **暗色模式**：支持亮色/暗色主题切换
- **响应式设计**：适应各种屏幕尺寸

## 项目结构

```
molecular-simulation-platform/
├── index.html                 # 入口HTML
├── package.json               # 项目配置
├── vite.config.js             # Vite配置
├── public/                    # 静态资源
│   └── logo.png               # Logo图片
└── src/                       # 源代码
    ├── main.js                # 主入口
    ├── styles/                # 样式文件
    │   └── main.css           # 主样式
    ├── components/            # 组件
    │   ├── navigation.js      # 导航组件
    │   ├── moleculeBuilder.js # 分子构建器
    │   ├── simulationControls.js # 仿真控制
    │   └── analysisTools.js   # 分析工具
    ├── templates/             # 内容模板
    │   └── contentTemplates.js # 各页面内容模板
    └── utils/                 # 工具函数
        ├── canvas.js          # 画布工具
        └── ui.js              # UI辅助函数
```

## 开发技术

- **Vite**：快速的前端构建工具
- **原生 JavaScript**：ES6+ 特性
- **现代 CSS**：CSS 变量、Flexbox 和 Grid 布局
- **SVG图标**：内联 SVG 图标提供高清晰度的 UI 元素

## 快速开始

### 安装依赖
```bash
npm install
```

### 开发服务器
```bash
npm run dev
```

### 构建生产版本
```bash
npm run build
```

### 预览生产版本
```bash
npm run preview
```

## 开发计划

- [ ] 添加 WebGL 3D 分子可视化
- [ ] 集成更强大的分子文件格式支持
- [ ] 扩展 AI 功能，提供更智能的分子设计辅助
- [ ] 添加用户认证和项目存储功能
- [ ] 实现后端 API 集成
