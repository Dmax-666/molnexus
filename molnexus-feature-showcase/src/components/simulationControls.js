/**
 * 仿真控制模块
 * 负责处理仿真参数和模拟运行控制的交互逻辑
 */

import { showFeedback, showLoading } from '../utils/ui';

// 仿真状态
let simulationState = {
  isRunning: false,
  progress: 0,
  totalSteps: 1000000,
  currentStep: 0,
  logs: []
};

// 默认仿真参数
const defaultSimulationParams = {
  // 物理条件
  temperature: 300,
  pressure: 1.0,
  thermostat: 'Nosé-Hoover',
  barostat: 'Parrinello-Rahman',
  ensemble: 'NVT',
  
  // 动力学设置
  totalSteps: 1000000,
  timeStep: 2.0,
  outputFrequency: 1000,
  forceField: 'AMBER',
  cutoffRadius: 12.0,
  useGPU: true
};

// 当前仿真参数
let currentParams = { ...defaultSimulationParams };

/**
 * 初始化仿真控制组件
 */
export function setupSimulationControls() {
  console.log('初始化仿真控制组件...');
  
  // 设置参数表单事件监听
  setupParamsFormListeners();
  
  // 设置AI推荐功能
  setupAIRecommendation();
  
  // 初始化表单值
  initializeFormValues();
  
  console.log('仿真控制组件初始化完成');
}

/**
 * 设置参数表单事件监听
 */
function setupParamsFormListeners() {
  // 监听所有参数输入变化
  const inputElements = document.querySelectorAll('.form-control');
  
  inputElements.forEach(input => {
    input.addEventListener('change', function() {
      updateParamFromInput(this);
    });
  });
  
  // 监听提交按钮
  const submitButton = document.querySelector('.btn-primary:contains("保存并继续")');
  
  if (submitButton) {
    submitButton.addEventListener('click', function(e) {
      e.preventDefault();
      saveAndContinue();
    });
  }
  
  // 监听返回按钮
  const backButton = document.querySelector('.btn-outline:contains("返回")');
  
  if (backButton) {
    backButton.addEventListener('click', function(e) {
      e.preventDefault();
      goBack();
    });
  }
}

/**
 * 设置AI推荐功能
 */
function setupAIRecommendation() {
  const aiRecommendBtn = document.getElementById('ai-recommend-btn');
  const aiRecommendationPanel = document.getElementById('aiRecommendation');
  
  if (aiRecommendBtn && aiRecommendationPanel) {
    aiRecommendBtn.addEventListener('click', function() {
      requestAIRecommendation();
    });
  }
}

/**
 * 初始化表单值
 */
function initializeFormValues() {
  // 设置温度输入
  const temperatureInput = document.querySelector('input[type="number"][value="300"]');
  if (temperatureInput) temperatureInput.value = currentParams.temperature;
  
  // 设置压力输入
  const pressureInput = document.querySelector('input[type="number"][value="1.0"][step="0.1"]');
  if (pressureInput) pressureInput.value = currentParams.pressure;
  
  // 设置恒温器选择
  const thermostatSelect = document.querySelector('select:has(option:contains("Nosé-Hoover"))');
  if (thermostatSelect) thermostatSelect.value = currentParams.thermostat;
  
  // 设置恒压器选择
  const barostatSelect = document.querySelector('select:has(option:contains("Parrinello-Rahman"))');
  if (barostatSelect) barostatSelect.value = currentParams.barostat;
  
  // 设置系综选择
  const ensembleSelect = document.querySelector('select:has(option:contains("NVT"))');
  if (ensembleSelect) ensembleSelect.value = currentParams.ensemble;
  
  // 设置模拟总步数
  const totalStepsInput = document.querySelector('input[type="number"][value="1000000"]');
  if (totalStepsInput) totalStepsInput.value = currentParams.totalSteps;
  
  // 设置时间步长
  const timeStepInput = document.querySelector('input[type="number"][value="2.0"][step="0.1"]');
  if (timeStepInput) timeStepInput.value = currentParams.timeStep;
  
  // 设置输出频率
  const outputFreqInput = document.querySelector('input[type="number"][value="1000"][step="100"]');
  if (outputFreqInput) outputFreqInput.value = currentParams.outputFrequency;
  
  // 设置力场选择
  const forceFieldSelect = document.querySelector('select:has(option:contains("AMBER"))');
  if (forceFieldSelect) forceFieldSelect.value = currentParams.forceField;
  
  // 设置截断半径
  const cutoffInput = document.querySelector('input[type="number"][value="12.0"][step="0.5"]');
  if (cutoffInput) cutoffInput.value = currentParams.cutoffRadius;
  
  // 设置GPU加速选项
  const useGPUCheckbox = document.getElementById('useGPU');
  if (useGPUCheckbox) useGPUCheckbox.checked = currentParams.useGPU;
}

/**
 * 从输入更新参数
 * @param {HTMLElement} inputElement - 输入元素
 */
function updateParamFromInput(inputElement) {
  const name = inputElement.name || inputElement.id;
  
  if (!name) return;
  
  // 根据输入类型处理值
  let value;
  
  if (inputElement.type === 'checkbox') {
    value = inputElement.checked;
  } else if (inputElement.type === 'number') {
    value = parseFloat(inputElement.value);
  } else {
    value = inputElement.value;
  }
  
  // 更新参数
  switch (name) {
    case 'temperature':
      currentParams.temperature = value;
      break;
    case 'pressure':
      currentParams.pressure = value;
      break;
    case 'thermostat':
      currentParams.thermostat = value;
      break;
    case 'barostat':
      currentParams.barostat = value;
      break;
    case 'ensemble':
      currentParams.ensemble = value;
      break;
    case 'totalSteps':
      currentParams.totalSteps = value;
      break;
    case 'timeStep':
      currentParams.timeStep = value;
      break;
    case 'outputFrequency':
      currentParams.outputFrequency = value;
      break;
    case 'forceField':
      currentParams.forceField = value;
      break;
    case 'cutoffRadius':
      currentParams.cutoffRadius = value;
      break;
    case 'useGPU':
      currentParams.useGPU = value;
      break;
    default:
      console.log(`未知参数: ${name}`);
  }
  
  console.log('参数已更新:', currentParams);
}

/**
 * 保存参数并继续
 */
function saveAndContinue() {
  // 验证参数
  if (!validateParams()) {
    return;
  }
  
  // 保存参数到本地存储或发送到后端
  saveParams();
  
  // 显示成功消息
  showFeedback('参数已保存', 'success');
  
  // 切换到下一个页面（运行监测）
  setTimeout(() => {
    window.switchContent('monitor');
  }, 500);
}

/**
 * 返回上一页
 */
function goBack() {
  // 提示未保存的更改
  if (hasChanges()) {
    if (confirm('您有未保存的更改，确定放弃吗？')) {
      window.switchContent('system');
    }
  } else {
    window.switchContent('system');
  }
}

/**
 * 验证参数有效性
 * @returns {boolean} 参数是否有效
 */
function validateParams() {
  // 检查温度
  if (currentParams.temperature <= 0) {
    showFeedback('温度必须大于0', 'error');
    return false;
  }
  
  // 检查时间步长
  if (currentParams.timeStep <= 0 || currentParams.timeStep > 5) {
    showFeedback('时间步长必须在0-5之间', 'error');
    return false;
  }
  
  // 检查模拟总步数
  if (currentParams.totalSteps <= 0) {
    showFeedback('模拟总步数必须大于0', 'error');
    return false;
  }
  
  // 检查输出频率
  if (currentParams.outputFrequency <= 0 || currentParams.outputFrequency > currentParams.totalSteps) {
    showFeedback('输出频率必须大于0且小于总步数', 'error');
    return false;
  }
  
  return true;
}

/**
 * 保存参数
 */
function saveParams() {
  // 在实际应用中，这里会调用API保存到后端
  // 或者使用localStorage保存
  localStorage.setItem('simulationParams', JSON.stringify(currentParams));
  console.log('参数已保存到本地存储');
}

/**
 * 检查是否有未保存的更改
 * @returns {boolean} 是否有更改
 */
function hasChanges() {
  // 从存储加载保存的参数
  const savedParams = JSON.parse(localStorage.getItem('simulationParams') || '{}');
  
  // 比较当前参数和保存的参数
  for (const key in currentParams) {
    if (currentParams[key] !== savedParams[key]) {
      return true;
    }
  }
  
  return false;
}

/**
 * 请求AI参数推荐
 */
function requestAIRecommendation() {
  const aiRecommendationPanel = document.getElementById('aiRecommendation');
  
  if (!aiRecommendationPanel) return;
  
  // 显示加载状态
  const closeLoading = showLoading('正在生成AI参数推荐...');
  
  // 模拟API请求延迟
  setTimeout(() => {
    // 关闭加载提示
    closeLoading();
    
    // 显示推荐面板
    aiRecommendationPanel.classList.remove('hidden');
    
    // 滚动到推荐面板
    aiRecommendationPanel.scrollIntoView({ behavior: 'smooth' });
    
    showFeedback('AI参数推荐已生成', 'success');
  }, 1500);
}

/**
 * 应用AI推荐参数
 * @param {Object} recommendedParams - 推荐的参数
 */
export function applyAIRecommendation(recommendedParams) {
  // 更新当前参数
  Object.assign(currentParams, recommendedParams);
  
  // 更新表单值
  initializeFormValues();
  
  showFeedback('已应用AI推荐参数', 'success');
}

/**
 * 开始仿真
 */
export function startSimulation() {
  if (simulationState.isRunning) {
    showFeedback('仿真已在运行中', 'warning');
    return;
  }
  
  simulationState.isRunning = true;
  simulationState.progress = 0;
  simulationState.currentStep = 0;
  simulationState.logs = [];
  
  // 更新UI
  updateSimulationUI();
  
  // 添加初始日志
  addSimulationLog('初始化系统...');
  addSimulationLog('加载分子结构完成');
  addSimulationLog('能量最小化开始');
  
  // 模拟能量最小化阶段
  setTimeout(() => {
    addSimulationLog('能量最小化完成');
    addSimulationLog('热平衡开始');
    
    // 模拟热平衡阶段
    setTimeout(() => {
      addSimulationLog('热平衡完成');
      addSimulationLog('生产模拟开始');
      
      // 开始进度更新
      startProgressUpdates();
    }, 2000);
  }, 2000);
  
  showFeedback('仿真已开始', 'success');
}

/**
 * 暂停仿真
 */
export function pauseSimulation() {
  if (!simulationState.isRunning) {
    showFeedback('没有正在运行的仿真', 'warning');
    return;
  }
  
  simulationState.isRunning = false;
  
  // 更新UI
  updateSimulationUI();
  
  // 添加日志
  addSimulationLog('仿真已暂停');
  
  showFeedback('仿真已暂停', 'success');
}

/**
 * 停止仿真
 */
export function stopSimulation() {
  if (!simulationState.isRunning) {
    showFeedback('没有正在运行的仿真', 'warning');
    return;
  }
  
  simulationState.isRunning = false;
  
  // 更新UI
  updateSimulationUI();
  
  // 添加日志
  addSimulationLog('仿真已停止');
  
  showFeedback('仿真已停止', 'success');
}

/**
 * 开始进度更新
 */
function startProgressUpdates() {
  const updateInterval = setInterval(() => {
    if (!simulationState.isRunning) {
      clearInterval(updateInterval);
      return;
    }
    
    // 更新进度
    simulationState.currentStep += 100000;
    simulationState.progress = Math.min(100, Math.floor((simulationState.currentStep / simulationState.totalSteps) * 100));
    
    // 添加日志
    if (simulationState.currentStep % 100000 === 0) {
      addSimulationLog(`完成 ${simulationState.currentStep.toLocaleString()} 步`);
    }
    
    // 更新UI
    updateSimulationUI();
    
    // 完成时停止
    if (simulationState.currentStep >= simulationState.totalSteps) {
      clearInterval(updateInterval);
      simulationState.isRunning = false;
      addSimulationLog('仿真完成');
      showFeedback('仿真已完成', 'success');
    }
  }, 2000);
}

/**
 * 更新仿真UI
 */
function updateSimulationUI() {
  // 更新进度条
  const progressFill = document.querySelector('.progress-fill');
  const progressText = document.querySelector('.progress-text');
  
  if (progressFill) {
    progressFill.style.width = `${simulationState.progress}%`;
  }
  
  if (progressText) {
    progressText.textContent = `${simulationState.progress}% (${simulationState.currentStep.toLocaleString()}/${simulationState.totalSteps.toLocaleString()} 步)`;
  }
  
  // 更新控制按钮
  const startButton = document.querySelector('.btn-primary:contains("开始仿真")');
  const pauseButton = document.querySelector('.btn-outline:contains("暂停")');
  
  if (startButton) {
    startButton.textContent = simulationState.isRunning ? '正在运行...' : '开始仿真';
    startButton.disabled = simulationState.isRunning;
  }
  
  if (pauseButton) {
    pauseButton.textContent = simulationState.isRunning ? '暂停' : '继续';
  }
}

/**
 * 添加仿真日志
 * @param {string} message - 日志消息
 */
function addSimulationLog(message) {
  const now = new Date();
  const timeString = now.toLocaleString('zh-CN', { 
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).replace(/\//g, '-');
  
  const logMessage = `[${timeString}] ${message}`;
  
  // 添加到日志数组
  simulationState.logs.push(logMessage);
  
  // 更新日志显示
  const logsContainer = document.querySelector('.card-body div[style*="font-family: monospace"]');
  
  if (logsContainer) {
    // 添加新日志
    logsContainer.innerHTML += `${logMessage}<br>`;
    
    // 滚动到底部
    logsContainer.scrollTop = logsContainer.scrollHeight;
  }
}