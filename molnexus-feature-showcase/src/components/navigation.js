// 导入内容模板
import { contentTemplates } from '../templates/contentTemplates';
import { setupMoleculeBuilder } from './moleculeBuilder';
// import { setupSimulationControls } from './simulationControls'; // 保留也ok
import { setupSimulationManager } from './simulationManager'; // 添加新模块
import { showFeedback } from '../utils/ui';

// 初始化应用结构的函数
export function initializeApp() {
  // 渲染应用基本结构
  renderAppStructure();
  
  // 设置导航事件处理
  setupNavigation();
  
  // 设置暗色模式切换
  setupDarkMode();
  
  // 设置侧边栏切换
  setupSidebarToggle();
}

// 渲染应用基本结构的函数
function renderAppStructure() {
  const appContainer = document.getElementById('app');
  
  appContainer.innerHTML = `
    <!-- 主内容区 -->
    <div class="main-content">
      <!-- 现代化侧边栏 -->
      <div class="sidebar modern-sidebar">
        <div class="sidebar-toggle-container">
          <button id="sidebar-toggle" class="sidebar-toggle-btn" title="折叠/展开侧边栏">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m9 18 6-6-6-6"></path>
            </svg>
          </button>
        </div>
        <div class="sidebar-content">
          <div class="sidebar-section">
            <a href="#overview" class="sidebar-item active" title="项目概览">
              <span class="sidebar-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect width="7" height="7" x="3" y="3" rx="1"></rect>
                  <rect width="7" height="7" x="14" y="3" rx="1"></rect>
                  <rect width="7" height="7" x="14" y="14" rx="1"></rect>
                  <rect width="7" height="7" x="3" y="14" rx="1"></rect>
                </svg>
              </span>
              <span class="sidebar-text">项目概览</span>
            </a>
            <a href="#history" class="sidebar-item" title="历史记录">
              <span class="sidebar-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 8v4l3 3"></path>
                  <circle cx="12" cy="12" r="10"></circle>
                </svg>
              </span>
              <span class="sidebar-text">历史记录</span>
            </a>
          </div>
          
          <div class="sidebar-section">
            <a href="#build" class="sidebar-item" title="用户输入">
              <span class="sidebar-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.48-8.48l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
                </svg>
              </span>
              <span class="sidebar-text">用户输入</span>
            </a>
            <a href="#monitor" class="sidebar-item" title="运行监测">
              <span class="sidebar-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M3 3v18h18"></path>
                  <path d="m8 12 3-3 2 2 3-3"></path>
                  <path d="M18 12v6"></path>
                </svg>
              </span>
              <span class="sidebar-text">运行监测</span>
            </a>
          </div>
          
          <div class="sidebar-section">
            <a href="#help" class="sidebar-item" title="帮助中心">
              <span class="sidebar-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                  <path d="M12 17h.01"></path>
                </svg>
              </span>
              <span class="sidebar-text">帮助中心</span>
            </a>
          </div>
        </div>
      </div>

      <!-- 工作区 -->
      <div class="workspace">
        <!-- 工作区头部 -->
        <div class="workspace-header">
          <div class="header-left">
            <div class="logo">
              <img src="/logo.png" alt="Logo" style="height: 2.5rem; width: auto;">
              <h1>AI驱动分子模拟平台</h1>
            </div>
          </div>
          <div class="header-right">
            <button class="btn btn-ai">
              <span class="btn-ai-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 2a5 5 0 0 0-5 5v8.2c0 1.7.5 3.3 1.4 4.6"></path>
                  <path d="M7 16.8V16"></path>
                  <path d="M12 16.8V9"></path>
                  <path d="M17 16.8V12"></path>
                  <path d="M15.5 20h-7"></path>
                  <path d="M8.5 22h7"></path>
                </svg>
              </span>
              智能助手
            </button>
            <button id="dark-mode-toggle" class="btn btn-outline">
              <span class="theme-icon">🌙</span>
            </button>
            <button class="btn btn-primary">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M5 12h14"></path>
                <path d="M12 5v14"></path>
              </svg>
              新建项目
            </button>
          </div>
        </div>

        <!-- 工作区标题区域 -->
        <div class="workspace-title">
          <div>
            <h1 class="page-title">项目概览</h1>
            <p class="text-gray">查看和管理您的所有分子动力学模拟项目</p>
          </div>
          <div class="workspace-actions">
            <button class="btn btn-outline">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
              导入结构
            </button>
            <button class="btn btn-outline">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="17 8 12 3 7 8"></polyline>
                <line x1="12" y1="3" x2="12" y2="15"></line>
              </svg>
              导出
            </button>
            <button class="btn btn-primary">
              下一步
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </div>
        </div>

        <!-- 工作区内容区域 -->
        <div class="workspace-content">
          <!-- 内容将在这里动态加载 -->
        </div>
      </div>
    </div>
  `;
}

// 设置导航点击处理函数
function setupNavigation() {
  const navLinks = document.querySelectorAll('.sidebar-item');
  
  navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      
      // 从所有链接移除active类
      navLinks.forEach(l => l.classList.remove('active'));
      
      // 为点击的链接添加active类
      this.classList.add('active');
      
      // 从href属性获取内容ID
      const contentId = this.getAttribute('href').substring(1);
      
      // 切换内容
      switchContent(contentId);
    });
  });
}

// 设置暗色模式切换
function setupDarkMode() {
  const toggleButton = document.getElementById('dark-mode-toggle');
  const htmlElement = document.documentElement;
  
  // 设置初始主题
  const savedTheme = localStorage.getItem('theme') || 
                    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  htmlElement.dataset.theme = savedTheme;
  toggleButton.querySelector('.theme-icon').textContent = savedTheme === 'light' ? '🌙' : '☀️';
  
  // 设置切换事件
  toggleButton.addEventListener('click', () => {
    const currentTheme = htmlElement.dataset.theme;
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    htmlElement.dataset.theme = newTheme;
    localStorage.setItem('theme', newTheme);
    toggleButton.querySelector('.theme-icon').textContent = newTheme === 'light' ? '🌙' : '☀️';
    
    showFeedback(`已切换到${newTheme === 'light' ? '亮色' : '暗色'}模式`);
  });
}

// 设置侧边栏切换功能
function setupSidebarToggle() {
  const toggleButton = document.getElementById('sidebar-toggle');
  const sidebar = document.querySelector('.sidebar');
  const mainContent = document.querySelector('.main-content');
  
  // 检查本地存储中的侧边栏状态
  const sidebarCollapsed = localStorage.getItem('sidebar-collapsed') === 'true';
  
  // 设置初始状态
  if (sidebarCollapsed) {
    sidebar.classList.add('collapsed');
    mainContent.classList.add('sidebar-collapsed');
  }
  
  // 设置切换事件
  toggleButton.addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
    
    // 保存状态到本地存储
    const isCollapsed = sidebar.classList.contains('collapsed');
    localStorage.setItem('sidebar-collapsed', isCollapsed);
    
    // 切换图标方向
    toggleButton.classList.toggle('rotated');
    
    //showFeedback(`侧边栏已${isCollapsed ? '折叠' : '展开'}`);
  });
}

// 切换内容的函数（导出并全局使用）
export function switchContent(contentId) {
  console.log(`切换到${contentId}内容`);
  
  // 获取工作区内容元素
  const workspaceContent = document.querySelector('.workspace-content');
  const pageTitle = document.querySelector('.page-title');
  const pageDescription = document.querySelector('.workspace-title p');
  const workspaceTitle = document.querySelector('.workspace-title');
  
  // 如果有匹配的内容模板，渲染它
  if (contentTemplates[contentId]) {
    workspaceContent.innerHTML = contentTemplates[contentId];
    
    // 对于特定页面，隐藏标题栏
    if (contentId === 'build' || contentId === 'monitor') {
      if (workspaceTitle) workspaceTitle.style.display = 'none';
    } else {
      if (workspaceTitle) workspaceTitle.style.display = 'flex';
      // 根据内容ID更新页面标题和描述
      updatePageTitleAndDescription(contentId, pageTitle, pageDescription);
    }
    
    // 根据当前视图初始化特定组件
    initializeViewComponents(contentId);
  }
}

// 更新页面标题和描述的函数
function updatePageTitleAndDescription(contentId, titleElement, descriptionElement) {
  switch (contentId) {
    case 'overview':
      titleElement.textContent = '项目概览';
      descriptionElement.textContent = '查看和管理您的所有分子动力学模拟项目';
      break;
    case 'build':
      titleElement.textContent = '用户输入';
      descriptionElement.textContent = '通过自然语言描述或图形界面构建您的分子模型';
      break;
    case 'system':
      titleElement.textContent = '体系设置';
      descriptionElement.textContent = '配置模拟环境、边界条件和溶剂参数';
      break;
    case 'simulation':
      titleElement.textContent = '仿真参数';
      descriptionElement.textContent = '设置动力学参数、物理条件和计算细节';
      break;
    case 'monitor':
      titleElement.textContent = '运行监测';
      descriptionElement.textContent = '实时监控模拟进度和关键参数变化';
      break;
    case 'analysis':
      titleElement.textContent = '数据分析与可视化';
      descriptionElement.textContent = '分析模拟结果并生成可视化报告';
      break;
    case 'help':
      titleElement.textContent = '帮助中心';
      descriptionElement.textContent = '查找教程、常见问题解答和技术支持';
      break;
    case 'history':
      titleElement.textContent = '历史记录';
      descriptionElement.textContent = '查看您的所有分子动力学模拟和测试的历史记录';
      break;
    case 'tutorials':
      titleElement.textContent = '教程与资源';
      descriptionElement.textContent = '我们提供所有免费公开的平台使用教程，并为您制定个性化的学习路径';
      break;
    case 'manual':
      titleElement.textContent = '平台使用手册';
      descriptionElement.textContent = '查看完整的平台使用说明手册，全面了解平台功能';
      break;
    default:
      titleElement.textContent = contentId.charAt(0).toUpperCase() + contentId.slice(1);
      descriptionElement.textContent = '';
  }
}

// 根据当前视图初始化特定组件的函数
function initializeViewComponents(contentId) {
  // 稍微延迟执行以确保DOM已更新
  setTimeout(() => {
    switch (contentId) {
      case 'build':
        setupMoleculeBuilder();
        break;
      case 'monitor':
        // 替换为我们的新模块
        setupSimulationManager();
        break;
      case 'analysis':
        // 保持原来的代码
        setupAnalysisTools();
        break;
    }
  }, 100);
}