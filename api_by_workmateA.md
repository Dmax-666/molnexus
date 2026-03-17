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
  "simulationId": "sim-6789", //这里直接用structureId也行
  "message": "模拟已启动"
}
```

### 3. 状态接口，用于轮询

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
  "logs": [
    {"timestamp": "2025-04-09T10:15:23Z", "message": "模拟初始化"},
    {"timestamp": "2025-04-09T10:15:24Z", "message": "分子结构加载完成"},
    {"timestamp": "2025-04-09T10:16:02Z", "message": "能量最小化完成"}
  ]
}
```
