// 导入内容模板
import { contentTemplates } from '../templates/contentTemplates';
import { setupMoleculeBuilder } from './moleculeBuilder';
import { setupSimulationControls } from './simulationControls';
import { setupAnalysisTools } from './analysisTools';
import { showFeedback } from '../utils/ui';

// 初始化应用结构的函数
export function initializeApp() {
  // 渲染应用基本结构
  renderAppStructure();
  
  // 设置导航事件处理
  setupNavigation();
  
  // 设置暗色模式切换
  setupDarkMode();
}

// 渲染应用基本结构的函数
function renderAppStructure() {
  const appContainer = document.getElementById('app');
  
  appContainer.innerHTML = `
    <!-- 头部 -->
    <header>
      <div class="logo">
        <img src="/logo.png" alt="Logo" style="height: 2.5rem; width: auto;">
        <h1>AI驱动分子模拟平台</h1>
      </div>
      <div class="user-controls">
        <button class="btn btn-ai">
          <span class="btn-ai-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 8V4H8"></path>
              <rect width="16" height="12" x="4" y="8" rx="2"></rect>
              <path d="M2 14h2"></path>
              <path d="M20 14h2"></path>
              <path d="M15 13v2"></path>
              <path d="M9 13v2"></path>
            </svg>
          </span>
          智能助手
        </button>
        <button id="dark-mode-toggle" class="btn btn-outline">
          <span class="theme-icon">🌙</span>
        </button>
        <button class="btn btn-outline">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
          </svg>
          设置
        </button>
        <button class="btn btn-primary">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M5 12h14"></path>
            <path d="M12 5v14"></path>
          </svg>
          新建项目
        </button>
      </div>
    </header>

    <!-- 主内容区 -->
    <div class="main-content">
      <!-- 侧边栏 -->
      <div class="sidebar">
        <div class="sidebar-scroll">
          <!-- 导航部分将在这里动态渲染 -->
        </div>
      </div>

      <!-- 工作区 -->
      <div class="workspace">
        <!-- 工作区头部 -->
        <div class="workspace-header">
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
  
  // 渲染侧边栏导航
  renderSidebar();
}

// 渲染侧边栏导航的函数
function renderSidebar() {
  const sidebarContainer = document.querySelector('.sidebar-scroll');
  
  sidebarContainer.innerHTML = `
    <div class="nav-section">
      <h3 class="nav-section-title">项目管理</h3>
      <ul class="nav-list">
        <li class="nav-item">
          <a href="#overview" class="active">
            <span class="nav-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect width="7" height="7" x="3" y="3" rx="1"></rect>
                <rect width="7" height="7" x="14" y="3" rx="1"></rect>
                <rect width="7" height="7" x="14" y="14" rx="1"></rect>
                <rect width="7" height="7" x="3" y="14" rx="1"></rect>
              </svg>
            </span>
            项目概览
          </a>
        </li>
        <li class="nav-item">
          <a href="#history">
            <span class="nav-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 8v4l3 3"></path>
                <circle cx="12" cy="12" r="10"></circle>
              </svg>
            </span>
            历史记录
          </a>
        </li>
      </ul>
    </div>

    <div class="nav-section">
      <h3 class="nav-section-title">仿真工作流</h3>
      <ul class="nav-list">
        <li class="nav-item">
          <a href="#build">
            <span class="nav-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 13l2 2 4-4"></path>
                <circle cx="12" cy="12" r="10"></circle>
              </svg>
            </span>
            分子构建
          </a>
        </li>
        <li class="nav-item">
          <a href="#system">
            <span class="nav-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20.5 7h-17"></path>
                <path d="M20.5 12h-17"></path>
                <path d="M20.5 17h-17"></path>
              </svg>
            </span>
            体系设置
          </a>
        </li>
        <li class="nav-item">
          <a href="#simulation">
            <span class="nav-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M12 16v-4"></path>
                <path d="M8 12h4"></path>
              </svg>
            </span>
            仿真参数
          </a>
        </li>
        <li class="nav-item">
          <a href="#monitor">
            <span class="nav-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M2 12h2"></path>
                <path d="M20 12h2"></path>
                <path d="M12 2v2"></path>
                <path d="M12 20v2"></path>
                <path d="M18.36 5.64l-1.4 1.4"></path>
                <path d="M6.34 17.66l-1.4 1.4"></path>
                <path d="M5.64 5.64l1.4 1.4"></path>
                <path d="M17.66 17.66l1.4 1.4"></path>
                <circle cx="12" cy="12" r="8"></circle>
              </svg>
            </span>
            运行监测
          </a>
        </li>
        <li class="nav-item">
          <a href="#analysis">
            <span class="nav-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 3v18h18"></path>
                <path d="m8 12 3-3 2 2 3-3"></path>
                <path d="M18 12v6"></path>
              </svg>
            </span>
            数据分析与可视化
          </a>
        </li>
      </ul>
    </div>

    <div class="nav-section">
      <h3 class="nav-section-title">支持</h3>
      <ul class="nav-list">
        <li class="nav-item">
          <a href="#help">
            <span class="nav-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                <path d="M12 17h.01"></path>
              </svg>
            </span>
            帮助中心
          </a>
        </li>
        <li class="nav-item">
          <a href="#tutorials">
            <span class="nav-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2h11A2.5 2.5 0 0 1 20 4.5v15a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 19.5z"></path>
                <path d="M12 6.5a.5.5 0 1 1 0-1 .5.5 0 0 1 0 1z"></path>
              </svg>
            </span>
            教程与资源
          </a>
        </li>
        <li class="nav-item">
          <a href="#manual">
            <span class="nav-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2h11A2.5 2.5 0 0 1 20 4.5v15a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 19.5z"></path>
                <polyline points="8 3 8 7 16 7 16 3"></polyline>
                <line x1="9" y1="12" x2="15" y2="12"></line>
                <line x1="9" y1="16" x2="15" y2="16"></line>
              </svg>
            </span>
            平台手册
          </a>
        </li>
      </ul>
    </div>
  `;
}

// 设置导航点击处理函数
function setupNavigation() {
  const navLinks = document.querySelectorAll('.nav-item a');
  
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

// 切换内容的函数（导出并全局使用）
export function switchContent(contentId) {
  console.log(`切换到${contentId}内容`);
  
  // 获取工作区内容元素
  const workspaceContent = document.querySelector('.workspace-content');
  const pageTitle = document.querySelector('.page-title');
  const pageDescription = document.querySelector('.workspace-header p');
  
  // 如果有匹配的内容模板，渲染它
  if (contentTemplates[contentId]) {
    workspaceContent.innerHTML = contentTemplates[contentId];
    
    // 根据内容ID更新页面标题和描述
    updatePageTitleAndDescription(contentId, pageTitle, pageDescription);
    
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
      titleElement.textContent = '分子构建';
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
      case 'simulation':
        setupSimulationControls();
        break;
      case 'analysis':
      case 'monitor':
        setupAnalysisTools();
        break;
    }
  }, 100);
}