/**
 * 结构演化页面管理器
 * 负责处理模拟启动、状态轮询和结果展示
 */

import { showFeedback, showLoading } from '../utils/ui';

// 模拟状态和缓存
let simulationState = {
  simulationId: null,
  structureId: null,
  isRunning: false,
  isPaused: false,
  progress: 0,
  currentStep: 0,
  totalSteps: 1000000,
  logs: [],
  imageCache: {}, // 缓存图片 {stepNumber: imageUrl}
  current3dUrl: null,
  has3dModel: false,
  sliderPosition: 0
};

// 轮询间隔 (毫秒)
const POLLING_INTERVAL = 2000;
let pollingTimer = null;

/**
 * 初始化模拟管理器
 */
export function setupSimulationManager() {
  console.log('初始化结构演化页面管理器...');
  
  // 检查本地存储中是否有结构ID
  const storedStructureId = localStorage.getItem('currentStructureId');
  if (storedStructureId) {
    simulationState.structureId = storedStructureId;
    console.log(`从本地存储加载结构ID: ${storedStructureId}`);
    
    // 自动启动模拟
    // 稍微延迟以确保界面完全加载
    setTimeout(() => {
      startSimulation();
    }, 500);
  } else {
    // 如果没有找到结构ID，显示提示
    showFeedback('未找到分子结构，请先在自然语言页面创建', 'warning');
  }
  
  // 设置按钮事件 - 仍然保留按钮事件，用于需要重新启动的情况
  setupEventListeners();
  
  // 设置滑块事件
  setupSlider();
  
  console.log('结构演化页面管理器初始化完成');
}

/**
 * 设置事件监听
 */
function setupEventListeners() {
  // 开始模拟按钮 - 可以保留，用于重启模拟，但可以隐藏或更改文字为"重新开始"
  const startBtn = document.getElementById('start-simulation-btn');
  if (startBtn) {
    startBtn.textContent = '重新开始模拟'; // 更改文字以明确其用途
    startBtn.style.display = 'none'; // 可以选择隐藏此按钮
    startBtn.addEventListener('click', startSimulation);
  }
  
  // 暂停模拟按钮
  const pauseBtn = document.getElementById('pause-simulation-btn');
  if (pauseBtn) {
    pauseBtn.addEventListener('click', togglePauseSimulation);
  }
  
  // 清除日志按钮
  const clearLogsBtn = document.getElementById('clear-logs-btn');
  if (clearLogsBtn) {
    clearLogsBtn.addEventListener('click', clearLogs);
  }
}

/**
 * 设置滑块事件
 */
function setupSlider() {
  const slider = document.getElementById('simulation-slider');
  if (!slider) return;
  
  slider.addEventListener('input', function() {
    // 更新滑块位置
    simulationState.sliderPosition = parseInt(this.value);
    
    // 根据滑块位置更新显示的图片
    updateStructureImageBySlider();
    
    // 更新滑块文本
    updateSliderText();
  });
}

/**
 * 开始模拟
 */
async function startSimulation() {
  if (simulationState.isRunning) {
    showFeedback('模拟已在运行中', 'warning');
    return;
  }
  
  if (!simulationState.structureId) {
    showFeedback('未找到有效的结构ID，请先创建分子结构', 'warning');
    return;
  }
  
  // 显示加载状态
  const closeLoading = showLoading('正在启动模拟...');
  
  try {
    // 调用启动API
    const response = await fetch('/api/simulation/start', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        structureId: simulationState.structureId
      })
    });
    
    const data = await response.json();
    
    if (data.success) {
      // 更新状态
      simulationState.simulationId = data.simulationId;
      simulationState.isRunning = true;
      simulationState.isPaused = false;
      simulationState.progress = 0;
      simulationState.currentStep = 0;
      
      // 清空日志和缓存
      simulationState.logs = [];
      simulationState.imageCache = {};
      simulationState.has3dModel = false;
      
      // 添加初始日志
      addLog('模拟已启动');
      
      // 更新UI
      updateUI();
      
      // 开始轮询状态
      startPolling();
      
      showFeedback('模拟已成功启动', 'success');
    } else {
      showFeedback(`启动失败: ${data.message || '未知错误'}`, 'error');
    }
  } catch (error) {
    console.error('启动API调用失败:', error);
    showFeedback('服务器连接失败，请稍后重试', 'error');
  } finally {
    closeLoading();
  }
}

/**
 * 切换暂停/继续模拟
 */
function togglePauseSimulation() {
  if (!simulationState.isRunning) {
    showFeedback('没有正在运行的模拟', 'warning');
    return;
  }
  
  // 这里仅展示UI效果，实际应调用暂停API
  simulationState.isPaused = !simulationState.isPaused;
  
  // 更新UI
  const pauseBtn = document.getElementById('pause-simulation-btn');
  if (pauseBtn) {
    pauseBtn.innerHTML = simulationState.isPaused ? 
      `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-2">
        <polygon points="5 3 19 12 5 21 5 3"></polygon>
      </svg>
      继续` : 
      `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect width="4" height="16" x="6" y="4"></rect>
        <rect width="4" height="16" x="14" y="4"></rect>
      </svg>
      暂停`;
  }
  
  // 根据状态处理轮询
  if (simulationState.isPaused) {
    stopPolling();
    addLog('模拟已暂停');
    showFeedback('模拟已暂停', 'success');
  } else {
    startPolling();
    addLog('模拟已继续');
    showFeedback('模拟已继续', 'success');
  }
}

/**
 * 开始轮询状态
 */
function startPolling() {
  if (pollingTimer) {
    clearInterval(pollingTimer);
  }
  
  // 立即获取一次状态
  pollSimulationStatus();
  
  // 设置定时轮询
  pollingTimer = setInterval(pollSimulationStatus, POLLING_INTERVAL);
}

/**
 * 停止轮询
 */
function stopPolling() {
  if (pollingTimer) {
    clearInterval(pollingTimer);
    pollingTimer = null;
  }
}

/**
 * 轮询模拟状态
 */
async function pollSimulationStatus() {
  if (!simulationState.simulationId) return;
  
  try {
    const response = await fetch(`/api/simulation/${simulationState.simulationId}/status`);
    const data = await response.json();
    
    // 更新状态
    simulationState.status = data.status;
    simulationState.progress = data.progress;
    simulationState.currentStep = data.currentStep;
    simulationState.totalSteps = data.totalSteps;
    
    // 更新图片URL (如果有新的)
    if (data.currentStructureUrl) {
      // 缓存新图片
      if (!simulationState.imageCache[data.currentStep]) {
        simulationState.imageCache[data.currentStep] = data.currentStructureUrl;
      }
      
      // 如果滑块位置是100%或者是初始状态，更新当前显示的图片
      if (simulationState.sliderPosition === 100 || simulationState.sliderPosition === 0) {
        updateStructureImage(data.currentStructureUrl);
        simulationState.sliderPosition = 100;
      }
    }
    
    // 更新3D模型URL (如果有)
    if (data.current3d && !simulationState.has3dModel) {
      simulationState.current3dUrl = data.current3d;
      simulationState.has3dModel = true;
      load3DModel(data.current3d);
    }
    
    // 添加新日志
    if (data.logs && data.logs.length > 0) {
      for (const log of data.logs) {
        // 检查是否是新日志 (简化处理，实际应用可能需要更复杂的比较)
        const isNewLog = !simulationState.logs.some(existingLog => 
          existingLog.message === log.message && existingLog.timestamp === log.timestamp
        );
        
        if (isNewLog) {
          simulationState.logs.push(log);
          
          // 格式化日期
          const date = new Date(log.timestamp);
          const formattedTime = date.toLocaleString('zh-CN', {
            hour12: false,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          }).replace(/\//g, '-');
          
          // 添加到日志显示
          addLog(`[${formattedTime}] ${log.message}`);
        }
      }
    }
    
    // 处理模拟完成的情况
    if (data.status === 'completed') {
      simulationState.isRunning = false;
      addLog('模拟已完成');
      showFeedback('模拟已完成', 'success');
      stopPolling();
    } else if (data.status === 'error') {
      simulationState.isRunning = false;
      addLog('模拟出错: ' + (data.message || '未知错误'));
      showFeedback('模拟出错', 'error');
      stopPolling();
    }
    
    // 更新UI
    updateUI();
    
  } catch (error) {
    console.error('状态API调用失败:', error);
    // 不显示错误提示，避免频繁弹窗
  }
}

/**
 * 更新结构图片
 * @param {string} imageUrl - 图片URL
 */
function updateStructureImage(imageUrl) {
  const imageElement = document.getElementById('structure-image');
  const loadingElement = document.getElementById('structure-loading');
  
  if (imageElement && loadingElement) {
    // 预加载图片
    const img = new Image();
    img.onload = function() {
      // 图片加载完成后显示
      imageElement.src = imageUrl;
      imageElement.style.display = 'block';
      loadingElement.style.display = 'none';
    };
    img.onerror = function() {
      console.error('图片加载失败:', imageUrl);
      // 图片加载失败，保持加载状态
      loadingElement.innerHTML = '<p class="text-warning">图片加载失败</p>';
    };
    img.src = imageUrl;
  }
}

/**
 * 根据滑块位置更新结构图片
 */
function updateStructureImageBySlider() {
  // 根据百分比找出最接近的步数
  const targetStep = Math.floor((simulationState.totalSteps * simulationState.sliderPosition) / 100);
  
  // 找到最接近的缓存图片
  let closestStep = 0;
  let minDiff = Infinity;
  
  for (const step in simulationState.imageCache) {
    const diff = Math.abs(parseInt(step) - targetStep);
    if (diff < minDiff) {
      minDiff = diff;
      closestStep = parseInt(step);
    }
  }
  
  // 如果有缓存图片，显示它
  if (simulationState.imageCache[closestStep]) {
    updateStructureImage(simulationState.imageCache[closestStep]);
  }
}

/**
 * 更新滑块文本
 */
function updateSliderText() {
  const sliderTextElement = document.getElementById('slider-text');
  if (!sliderTextElement) return;
  
  const targetStep = Math.floor((simulationState.totalSteps * simulationState.sliderPosition) / 100);
  sliderTextElement.textContent = `${targetStep.toLocaleString()} / ${simulationState.totalSteps.toLocaleString()} 步`;
}

/**
 * 加载3D模型
 * @param {string} modelUrl - 模型URL
 */
function load3DModel(modelUrl) {
  const viewerElement = document.getElementById('3dmol-viewer');
  const loadingElement = document.getElementById('3dmol-loading');
  
  if (!viewerElement || !loadingElement) return;
  
  // 显示加载中
  loadingElement.innerHTML = `
    <div class="flex flex-col items-center justify-center">
      <div class="spinner mb-4" style="width: 40px; height: 40px; border: 3px solid var(--gray-200); border-radius: 50%; border-top-color: var(--primary); animation: spin 1s linear infinite;"></div>
      <p class="text-gray">正在加载3D模型...</p>
    </div>
  `;
  
  // 清空之前的内容
  viewerElement.innerHTML = '';
  
  try {
    // 使用3Dmol.js加载.xyz文件
    let viewer = $3Dmol.createViewer(viewerElement, {
      backgroundColor: 'white',
      antialias: true,
      id: 'moleculeViewer'
    });
    
    // 使用jQuery ajax加载XYZ文件
    $.ajax(modelUrl, {
      success: function(data) {
        // 加载完成后显示3D查看器并隐藏加载元素
        viewerElement.style.display = 'block';
        loadingElement.style.display = 'none';
        
        // 添加模型数据
        viewer.addModel(data, "xyz");
        // 设置样式 - 使用Jmol配色方案
        viewer.setStyle({}, {stick:{radius:0.15, colorscheme:'Jmol'}});
        // 添加表面
        viewer.addSurface($3Dmol.SurfaceType.VDW, {
          opacity: 0.7,
          colorscheme: 'whiteCarbon'
        });
        // 调整视图
        viewer.zoomTo();
        // 渲染
        viewer.render();
        
        showFeedback('3D模型已加载', 'success');
      },
      error: function(jqXHR, textStatus, errorThrown) {
        // 加载失败时显示错误信息
        loadingElement.innerHTML = `
          <div class="flex flex-col items-center justify-center">
            <p class="text-danger">3D模型加载失败</p>
            <p class="text-gray-500 text-sm mt-2">请稍后重试</p>
          </div>
        `;
        console.error('加载3D模型失败:', textStatus, errorThrown);
      }
    });
  } catch (error) {
    // 捕获3Dmol.js初始化或处理过程中的异常
    viewerElement.style.display = 'none';
    loadingElement.style.display = 'block';
    loadingElement.innerHTML = `
      <div class="flex flex-col items-center justify-center">
        <p class="text-danger">3D模型加载失败</p>
        <p class="text-gray-500 text-sm mt-2">${error.message || '未知错误'}</p>
      </div>
    `;
    console.error('3D模型初始化失败:', error);
  }
}

/**
 * 添加日志
 * @param {string} message - 日志消息
 */
function addLog(message) {
  const logsContainer = document.getElementById('simulation-logs');
  
  if (logsContainer) {
    // 添加新日志
    logsContainer.innerHTML += `${message}<br>`;
    
    // 滚动到底部
    logsContainer.scrollTop = logsContainer.scrollHeight;
  }
}

/**
 * 清除日志
 */
function clearLogs() {
  const logsContainer = document.getElementById('simulation-logs');
  
  if (logsContainer) {
    logsContainer.innerHTML = '日志已清除<br>';
  }
}

/**
 * 更新UI
 */
function updateUI() {
  // 更新进度条
  const progressFill = document.getElementById('progress-fill');
  const progressText = document.getElementById('progress-text');
  
  if (progressFill) {
    progressFill.style.width = `${simulationState.progress}%`;
  }
  
  if (progressText) {
    progressText.textContent = `${simulationState.progress}% (${simulationState.currentStep.toLocaleString()}/${simulationState.totalSteps.toLocaleString()} 步)`;
  }
  
  // 更新滑块
  const slider = document.getElementById('simulation-slider');
  if (slider) {
    slider.disabled = !simulationState.isRunning && Object.keys(simulationState.imageCache).length === 0;
    slider.max = 100;
    
    // 仅当滑块不处于手动拖动状态时更新其值
    if (simulationState.sliderPosition === 100 || simulationState.sliderPosition === 0) {
      slider.value = simulationState.progress;
      simulationState.sliderPosition = simulationState.progress;
    }
  }
  
  // 更新滑块文本
  updateSliderText();
  
  // 更新按钮状态
  const startButton = document.getElementById('start-simulation-btn');
  const pauseButton = document.getElementById('pause-simulation-btn');
  
  if (startButton) {
    startButton.disabled = simulationState.isRunning;
  }
  
  if (pauseButton) {
    pauseButton.disabled = !simulationState.isRunning;
  }
}