/**
 * 分子构建器模块
 * 对接后端API，包含自动跳转功能
 */

import { showFeedback } from '../utils/ui';

/**
 * 初始化分子构建器
 */
export function setupMoleculeBuilder() {
  console.log('初始化分子构建器...');
  
  // 设置自然语言输入
  setupNaturalLanguageInput();
  
  console.log('分子构建器初始化完成');
}

/**
 * 设置自然语言输入
 */
function setupNaturalLanguageInput() {
  const nlForm = document.getElementById('nl-form');
  const nlInput = document.getElementById('nl-input');
  const nlStatus = document.getElementById('nl-status');
  
  if (nlForm && nlInput) {
    nlForm.addEventListener('submit', function(e) {
      e.preventDefault();
      
      const input = nlInput.value.trim();
      if (input) {
        // 显示处理中状态
        showProcessingStatus(nlStatus);
        
        // 处理自然语言输入
        processNaturalLanguageInput(input, nlStatus);
      }
    });
  }
}

/**
 * 显示处理中状态
 * @param {HTMLElement} statusElement - 状态显示元素
 */
function showProcessingStatus(statusElement) {
  if (!statusElement) return;
  
  statusElement.innerHTML = `
    <div class="nl-processing">
      <span class="nl-processing-icon">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 12a9 9 0 1 1-6.219-8.56"></path>
        </svg>
      </span>
      <span>AI正在处理您的请求...</span>
    </div>
  `;
}

/**
 * 显示结果状态
 * @param {HTMLElement} statusElement - 状态显示元素
 * @param {string} message - 消息内容
 * @param {string} type - 消息类型 (success, warning)
 */
function showResultStatus(statusElement, message, type = 'success') {
  if (!statusElement) return;
  
  statusElement.innerHTML = `
    <div class="nl-result nl-result-${type}">
      ${message}
    </div>
  `;
}

/**
 * 处理自然语言输入
 * @param {string} input - 用户输入的自然语言描述
 * @param {HTMLElement} statusElement - 状态显示元素
 */
async function processNaturalLanguageInput(input, statusElement) {
  console.log(`处理自然语言输入: ${input}`);
  
  try {
    // 调用自然语言处理API
    const apiResponse = await callNlpApi(input);
    
    if (apiResponse.success) {
      // 成功处理，并告知用户将自动跳转
      showResultStatus(statusElement, `分子结构已成功创建，正在跳转到结构演化页面...`, 'success');
      showFeedback(`分子结构已创建，结构ID: ${apiResponse.structureId}`, 'success');
      
      // 将结构ID存储到localStorage，供其他页面使用
      localStorage.setItem('currentStructureId', apiResponse.structureId);
      
      // 清空输入框，方便下次输入
      document.getElementById('nl-input').value = '';
      
      // 2秒后自动跳转到监测页面
      setTimeout(() => {
        window.switchContent('monitor');
      }, 2000);
    } else {
      // API调用成功但处理失败
      showResultStatus(statusElement, apiResponse.message || '处理失败，请重试', 'warning');
      showFeedback('无法创建分子结构', 'warning');
    }
  } catch (error) {
    // API调用异常
    console.error('API调用失败:', error);
    showResultStatus(statusElement, '后端服务器连接失败。', 'warning');
    showFeedback('后端服务器连接失败', 'warning');
  }
}

/**
 * 调用自然语言处理API
 * @param {string} input - 用户输入的自然语言描述
 * @returns {Promise<Object>} API响应对象
 */
async function callNlpApi(input) {
  // 准备请求数据
  const requestData = {
    input: input
  };
  
  // 发送API请求
  const response = await fetch('/api/nlp', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(requestData)
  });
  
  // 解析并返回响应
  if (!response.ok) {
    throw new Error(`API请求失败: ${response.status} ${response.statusText}`);
  }
  
  return await response.json();
}