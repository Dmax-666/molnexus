// 导入样式
import './styles/main.css';

// 导入组件
import { initializeApp, switchContent } from './components/navigation';
import { setupMoleculeBuilder } from './components/moleculeBuilder';
import { setupSimulationControls } from './components/simulationControls';
import { setupAnalysisTools } from './components/analysisTools';

// 全局导出切换内容函数，供导航使用
window.switchContent = switchContent;

// 当DOM完全加载后初始化应用
document.addEventListener('DOMContentLoaded', () => {
  console.log('应用正在初始化...');
  
  // 初始化主应用结构
  initializeApp();
  
  // 默认显示概览页面
  switchContent('overview');
  
  console.log('应用初始化完成');
});