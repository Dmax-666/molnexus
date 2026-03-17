/**
 * UI 辅助函数模块
 * 提供通用的UI交互功能
 */

/**
 * 显示反馈消息
 * @param {string} message - 要显示的消息
 * @param {string} type - 消息类型 (success, warning, error)
 * @param {number} duration - 显示持续时间(毫秒)
 */
export function showFeedback(message, type = 'success', duration = 3000) {
  const feedbackEl = document.createElement('div');
  feedbackEl.className = 'feedback-toast';
  feedbackEl.textContent = message;
  feedbackEl.style.position = 'fixed';
  feedbackEl.style.bottom = '30px';
  feedbackEl.style.right = '30px';
  feedbackEl.style.padding = '12px 20px';
  feedbackEl.style.zIndex = '1000';
  feedbackEl.style.borderRadius = 'var(--radius)';
  feedbackEl.style.boxShadow = 'var(--shadow-lg)';
  
  // 根据类型设置样式
  switch (type) {
    case 'success':
      feedbackEl.style.backgroundColor = 'var(--success)';
      feedbackEl.style.color = 'white';
      break;
    case 'warning':
      feedbackEl.style.backgroundColor = 'var(--warning)';
      feedbackEl.style.color = 'white';
      break;
    case 'error':
      feedbackEl.style.backgroundColor = 'var(--danger)';
      feedbackEl.style.color = 'white';
      break;
    default:
      feedbackEl.style.backgroundColor = 'var(--primary)';
      feedbackEl.style.color = 'white';
  }
  
  document.body.appendChild(feedbackEl);
  
  // 定时移除
  setTimeout(() => {
    feedbackEl.style.opacity = '0';
    feedbackEl.style.transform = 'translateY(20px)';
    feedbackEl.style.transition = 'all 0.3s ease-out';
    
    setTimeout(() => {
      feedbackEl.remove();
    }, 300);
  }, duration);
}

/**
 * 显示确认对话框
 * @param {string} message - 确认消息
 * @param {Function} onConfirm - 确认回调
 * @param {Function} onCancel - 取消回调
 */
export function showConfirm(message, onConfirm, onCancel) {
  // 创建模态背景
  const modal = document.createElement('div');
  modal.className = 'modal-backdrop';
  modal.style.position = 'fixed';
  modal.style.top = '0';
  modal.style.left = '0';
  modal.style.width = '100%';
  modal.style.height = '100%';
  modal.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
  modal.style.display = 'flex';
  modal.style.alignItems = 'center';
  modal.style.justifyContent = 'center';
  modal.style.zIndex = '1050';
  
  // 创建确认框
  const dialog = document.createElement('div');
  dialog.className = 'confirm-dialog';
  dialog.style.width = '400px';
  dialog.style.backgroundColor = 'white';
  dialog.style.borderRadius = 'var(--radius)';
  dialog.style.boxShadow = 'var(--shadow-lg)';
  dialog.style.padding = '1.5rem';
  
  // 内容
  dialog.innerHTML = `
    <h3 style="margin-bottom: 1rem; font-size: 1.25rem; font-weight: 600;">${message}</h3>
    <div style="display: flex; justify-content: flex-end; gap: 0.5rem;">
      <button id="cancel-btn" class="btn btn-outline">取消</button>
      <button id="confirm-btn" class="btn btn-primary">确认</button>
    </div>
  `;
  
  modal.appendChild(dialog);
  document.body.appendChild(modal);
  
  // 禁止滚动
  document.body.style.overflow = 'hidden';
  
  // 事件处理
  document.getElementById('confirm-btn').addEventListener('click', () => {
    if (onConfirm) onConfirm();
    closeModal();
  });
  
  document.getElementById('cancel-btn').addEventListener('click', () => {
    if (onCancel) onCancel();
    closeModal();
  });
  
  // 点击外部关闭
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      if (onCancel) onCancel();
      closeModal();
    }
  });
  
  // 关闭模态框
  function closeModal() {
    document.body.style.overflow = '';
    modal.style.opacity = '0';
    modal.style.transition = 'opacity 0.2s ease-out';
    
    setTimeout(() => {
      modal.remove();
    }, 200);
  }
}

/**
 * 显示加载中状态
 * @param {string} message - 加载消息
 * @returns {Function} - 关闭加载状态的函数
 */
export function showLoading(message = '加载中...') {
  const loadingEl = document.createElement('div');
  loadingEl.className = 'loading-overlay';
  loadingEl.style.position = 'fixed';
  loadingEl.style.top = '0';
  loadingEl.style.left = '0';
  loadingEl.style.width = '100%';
  loadingEl.style.height = '100%';
  loadingEl.style.backgroundColor = 'rgba(255, 255, 255, 0.8)';
  loadingEl.style.display = 'flex';
  loadingEl.style.flexDirection = 'column';
  loadingEl.style.alignItems = 'center';
  loadingEl.style.justifyContent = 'center';
  loadingEl.style.zIndex = '1100';
  
  // 加载动画
  loadingEl.innerHTML = `
    <div class="spinner" style="
      width: 40px;
      height: 40px;
      border: 3px solid var(--gray-200);
      border-radius: 50%;
      border-top-color: var(--primary);
      animation: spin 1s linear infinite;
      margin-bottom: 1rem;
    "></div>
    <p style="color: var(--gray-700);">${message}</p>
    <style>
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    </style>
  `;
  
  document.body.appendChild(loadingEl);
  
  // 返回关闭函数
  return function closeLoading() {
    loadingEl.style.opacity = '0';
    loadingEl.style.transition = 'opacity 0.3s ease';
    
    setTimeout(() => {
      loadingEl.remove();
    }, 300);
  };
}

/**
 * 初始化工具提示
 * 为带有data-tooltip属性的元素添加工具提示
 */
export function initTooltips() {
  const elements = document.querySelectorAll('[data-tooltip]');
  
  elements.forEach(el => {
    el.addEventListener('mouseenter', function() {
      const tooltipText = this.getAttribute('data-tooltip');
      
      // 创建工具提示元素
      const tooltip = document.createElement('div');
      tooltip.className = 'tooltip';
      tooltip.textContent = tooltipText;
      tooltip.style.position = 'absolute';
      tooltip.style.backgroundColor = 'var(--gray-800)';
      tooltip.style.color = 'white';
      tooltip.style.padding = '0.5rem 0.75rem';
      tooltip.style.borderRadius = 'var(--radius)';
      tooltip.style.fontSize = '0.875rem';
      tooltip.style.zIndex = '1000';
      tooltip.style.pointerEvents = 'none';
      tooltip.style.whiteSpace = 'nowrap';
      tooltip.style.boxShadow = 'var(--shadow)';
      
      document.body.appendChild(tooltip);
      
      // 定位工具提示
      const rect = this.getBoundingClientRect();
      tooltip.style.top = `${rect.top - tooltip.offsetHeight - 5}px`;
      tooltip.style.left = `${rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2)}px`;
      
      // 保存引用
      this._tooltip = tooltip;
    });
    
    el.addEventListener('mouseleave', function() {
      if (this._tooltip) {
        this._tooltip.remove();
        this._tooltip = null;
      }
    });
  });
}