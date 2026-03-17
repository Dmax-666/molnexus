# AI驱动分子模拟平台 - 前端

这是AI驱动分子模拟平台的前端代码仓库。本项目采用纯JavaScript实现，专注于自然语言输入界面和模拟运行监测页面。

## 项目克隆

```bash
# 克隆仓库
git clone https://github.com/abligail/molnexus.git

# 切换到开发分支
git checkout feature/showcase
```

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

## 核心接口

后端需实现以下接口以支持前端功能：

### 1. 自然语言处理接口

**接口：** `/api/nlp`  
**方法：** POST  
**请求体：**
```json
{
  "input": "任务"
}
```

**响应：**
```json
{
  "success": true,
  "message": "成功开始",
  "structureId": "12345"
}
```

### 2. 启动接口

**接口：** `/api/simulation/start`  
**方法：** POST  
**请求体：**
```json
{
  "structureId": "12345"
}
```

**响应：**
```json
{
  "success": true,
  "simulationId": "sim-6789",
  "message": "模拟已启动"
}
```

### 3. 状态接口

**接口：** `/api/simulation/{simulationId}/status`  
**方法：** GET  
**响应：**
```json
{
  "simulationId": "sim-6789",
  "status": "running",  // "running", "paused", "completed", "error"
  "progress": 45,  // 完成百分比
  "currentStep": 450000,
  "totalSteps": 1000000,
  "currentStructureUrl": "/api/images/simulation/sim-6789/current.png",
  "current3d": "/api/images/simulation/sim-6789/current.xyz",
  "logs": [
    {"timestamp": "2025-04-09T10:15:23Z", "message": "模拟初始化"},
    {"timestamp": "2025-04-09T10:15:24Z", "message": "分子结构加载完成"},
    {"timestamp": "2025-04-09T10:16:02Z", "message": "能量最小化完成"}
  ]
}
```

## 重要说明

1. 前端会保存状态轮询获取的图片，以支持进度条拖动时显示不同时间点的结构图像
2. 目前认为只有在模拟完成后，后端才会提供`current3d`字段，前端会使用3Dmol.js进行3D显示
3. 前端默认会在自然语言输入成功后自动跳转到运行监测页面，并自动启动模拟
4. 后端不需要实现暂停功能，这只是前端的UI展示