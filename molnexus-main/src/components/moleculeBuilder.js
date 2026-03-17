/**
 * 分子构建器模块
 * 负责处理分子构建页面的交互逻辑
 */

import { initializeMoleculeCanvas, createMoleculeSample } from '../utils/canvas';
import { showFeedback, showConfirm } from '../utils/ui';

// 当前分子状态
let currentMolecule = {
  atoms: [],
  bonds: []
};

let selectedAtom = null;
let selectedTool = 'select';
let selectedElement = 'C';
let canvasController = null;

/**
 * 初始化分子构建器
 */
export function setupMoleculeBuilder() {
  console.log('初始化分子构建器...');
  
  // 获取画布元素
  const canvas = document.getElementById('moleculeCanvas');
  if (!canvas) {
    console.error('找不到分子画布元素');
    return;
  }
  
  // 初始化画布控制器
  canvasController = initializeMoleculeCanvas(canvas);
  
  // 设置事件处理器
  setupEventHandlers();
  
  // 设置工具按钮
  setupToolButtons();
  
  // 设置元素按钮
  setupElementButtons();
  
  // 设置模板选择器
  setupTemplateSelector();
  
  // 设置自然语言输入
  setupNaturalLanguageInput();
  
  // 更新分子信息显示
  updateMoleculeInfo();
  
  console.log('分子构建器初始化完成');
}

/**
 * 设置事件处理器
 */
function setupEventHandlers() {
  if (!canvasController) return;
  
  // 添加画布事件监听
  canvasController.addEventListeners({
    onMouseDown: (x, y) => {
      if (selectedTool === 'atom') {
        addAtom(x, y);
      } else if (selectedTool === 'select') {
        selectAtomAt(x, y);
      }
    },
    
    onMouseMove: (x, y) => {
      // 鼠标移动处理逻辑
    },
    
    onDrag: (x, y, dx, dy) => {
      if (selectedTool === 'select' && selectedAtom) {
        // 简单的二维投影移动计算
        selectedAtom.x += dx / 30; // 缩放比例与绘制时一致
        selectedAtom.y += dy / 30;
        
        // 重绘
        renderMolecule();
      }
    },
    
    onMouseUp: () => {
      // 鼠标释放处理逻辑
    },
    
    onWheel: (delta) => {
      // 缩放处理逻辑
    }
  });
  
  // 清除按钮
  const clearBtn = document.getElementById('clear-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      showConfirm('确定要清除当前分子结构吗？', clearMolecule);
    });
  }
  
  // 撤销按钮
  const undoBtn = document.getElementById('undo-btn');
  if (undoBtn) {
    undoBtn.addEventListener('click', undoLastAction);
  }
  
  // 优化结构按钮
  const optimizeBtn = document.getElementById('optimize-btn');
  if (optimizeBtn) {
    optimizeBtn.addEventListener('click', optimizeMolecule);
  }
}

/**
 * 设置工具按钮
 */
function setupToolButtons() {
  const toolButtons = document.querySelectorAll('.tool-btn');
  
  toolButtons.forEach(btn => {
    btn.addEventListener('click', function() {
      toolButtons.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      
      selectedTool = this.getAttribute('data-tool');
      console.log(`已选择工具: ${selectedTool}`);
    });
  });
}

/**
 * 设置元素按钮
 */
function setupElementButtons() {
  const elementButtons = document.querySelectorAll('[data-element]');
  
  elementButtons.forEach(btn => {
    btn.addEventListener('click', function() {
      elementButtons.forEach(b => b.classList.remove('btn-primary'));
      this.classList.remove('btn-outline');
      this.classList.add('btn-primary');
      
      selectedElement = this.getAttribute('data-element');
      console.log(`已选择元素: ${selectedElement}`);
      
      // 如果是在修改选中原子的元素
      if (selectedAtom) {
        selectedAtom.element = selectedElement;
        renderMolecule();
        updatePropertyPanel();
      }
    });
  });
  
  // 更多元素按钮
  const moreElementsBtn = document.getElementById('more-elements');
  if (moreElementsBtn) {
    moreElementsBtn.addEventListener('click', showMoreElements);
  }
}

/**
 * 设置模板选择器
 */
function setupTemplateSelector() {
  const templateSelector = document.getElementById('template-selector');
  
  if (templateSelector) {
    templateSelector.addEventListener('change', function() {
      const selectedTemplate = this.value;
      if (selectedTemplate && selectedTemplate !== '从模板库选择') {
        showConfirm('这将替换当前的分子结构，确定继续吗？', () => {
          loadMoleculeTemplate(selectedTemplate);
        });
      }
    });
  }
}

/**
 * 设置自然语言输入
 */
function setupNaturalLanguageInput() {
  const nlForm = document.getElementById('nl-form');
  const nlInput = document.getElementById('nl-input');
  const nlExamples = document.querySelectorAll('.nl-example');
  
  if (nlForm && nlInput) {
    nlForm.addEventListener('submit', function(e) {
      e.preventDefault();
      
      const input = nlInput.value.trim();
      if (input) {
        processNaturalLanguageInput(input);
        nlInput.value = '';
      }
    });
  }
  
  if (nlExamples) {
    nlExamples.forEach(example => {
      example.addEventListener('click', function() {
        if (nlInput) {
          nlInput.value = this.textContent;
          nlInput.focus();
        }
      });
    });
  }
}

/**
 * 处理自然语言输入
 * @param {string} input - 用户输入的自然语言描述
 */
function processNaturalLanguageInput(input) {
  console.log(`处理自然语言输入: ${input}`);
  
  // 显示处理反馈
  showFeedback(`正在处理: "${input}"`, 'primary');
  
  // 简单的关键词匹配处理
  const inputLower = input.toLowerCase();
  
  // 处理简单的示例情况
  if (inputLower.includes('水') || inputLower.includes('water')) {
    loadMoleculeTemplate('water');
    showFeedback('已创建水分子', 'success');
  } 
  else if (inputLower.includes('甲烷') || inputLower.includes('methane')) {
    loadMoleculeTemplate('methane');
    showFeedback('已创建甲烷分子', 'success');
  }
  else if (inputLower.includes('苯') || inputLower.includes('benzene')) {
    loadMoleculeTemplate('benzene');
    showFeedback('已创建苯环', 'success');
  }
  else {
    // 实际应用中，这里会调用后端API进行自然语言处理
    showFeedback('我不确定如何构建这个分子。请尝试更简单的描述或使用模板。', 'warning');
  }
}

/**
 * 加载分子模板
 * @param {string} templateName - 模板名称
 */
function loadMoleculeTemplate(templateName) {
  console.log(`加载分子模板: ${templateName}`);
  
  // 获取模板数据
  currentMolecule = createMoleculeSample(templateName);
  
  // 渲染分子
  renderMolecule();
  
  // 更新分子信息
  updateMoleculeInfo();
  
  // 重置选中状态
  selectedAtom = null;
  updatePropertyPanel();
}

/**
 * 渲染分子
 */
function renderMolecule() {
  if (!canvasController) return;
  
  canvasController.drawMolecule(currentMolecule);
  
  // 如果有选中的原子，绘制选中状态
  if (selectedAtom) {
    canvasController.drawSelection(selectedAtom);
  }
}

/**
 * 更新分子信息显示
 */
function updateMoleculeInfo() {
  const atomCountEl = document.getElementById('atom-count');
  const bondCountEl = document.getElementById('bond-count');
  
  if (atomCountEl) {
    atomCountEl.textContent = currentMolecule.atoms.length;
  }
  
  if (bondCountEl) {
    bondCountEl.textContent = currentMolecule.bonds.length;
  }
}

/**
 * 更新属性面板
 */
function updatePropertyPanel() {
  const elementTypeSelect = document.getElementById('element-type');
  const elementChargeInput = document.getElementById('element-charge');
  const coordXInput = document.getElementById('coord-x');
  const coordYInput = document.getElementById('coord-y');
  const coordZInput = document.getElementById('coord-z');
  
  if (selectedAtom) {
    // 设置元素类型
    if (elementTypeSelect) {
      const typeOptions = {
        'C': 'C (碳)',
        'H': 'H (氢)',
        'O': 'O (氧)',
        'N': 'N (氮)'
      };
      
      const elementValue = typeOptions[selectedAtom.element] || typeOptions['C'];
      elementTypeSelect.value = elementValue;
    }
    
    // 设置电荷
    if (elementChargeInput) {
      elementChargeInput.value = selectedAtom.charge || 0;
    }
    
    // 设置坐标
    if (coordXInput) coordXInput.value = selectedAtom.x.toFixed(2);
    if (coordYInput) coordYInput.value = selectedAtom.y.toFixed(2);
    if (coordZInput) coordZInput.value = selectedAtom.z.toFixed(2);
  } else {
    // 重置面板
    if (elementTypeSelect) elementTypeSelect.value = 'C (碳)';
    if (elementChargeInput) elementChargeInput.value = 0;
    if (coordXInput) coordXInput.value = '';
    if (coordYInput) coordYInput.value = '';
    if (coordZInput) coordZInput.value = '';
  }
}

/**
 * 在指定位置添加原子
 * @param {number} x - 画布X坐标
 * @param {number} y - 画布Y坐标
 */
function addAtom(x, y) {
  // 转换坐标系（从画布坐标到分子坐标）
  const centerX = canvasController.canvas.width / 2;
  const centerY = canvasController.canvas.height / 2;
  
  const atomX = (x - centerX) / 30;
  const atomY = (y - centerY) / 30;
  const atomZ = 0; // 默认在Z=0平面
  
  // 创建新原子
  const newAtom = {
    id: currentMolecule.atoms.length,
    element: selectedElement,
    x: atomX,
    y: atomY,
    z: atomZ,
    charge: 0
  };
  
  // 添加到分子中
  currentMolecule.atoms.push(newAtom);
  
  // 如果已有其他原子且之前有选中的原子，则添加键连接
  if (currentMolecule.atoms.length > 1 && selectedAtom) {
    const newBond = {
      from: selectedAtom.id,
      to: newAtom.id,
      type: 'single'
    };
    
    currentMolecule.bonds.push(newBond);
  }
  
  // 更新选中原子为新添加的
  selectedAtom = newAtom;
  
  // 重绘分子
  renderMolecule();
  
  // 更新信息显示
  updateMoleculeInfo();
  updatePropertyPanel();
}

/**
 * 选择指定位置的原子
 * @param {number} x - 画布X坐标
 * @param {number} y - 画布Y坐标
 */
function selectAtomAt(x, y) {
  // 转换坐标系
  const centerX = canvasController.canvas.width / 2;
  const centerY = canvasController.canvas.height / 2;
  
  const clickX = (x - centerX) / 30;
  const clickY = (y - centerY) / 30;
  
  // 查找距离最近的原子
  let minDistance = 1.0; // 最大选择距离
  let closestAtom = null;
  
  currentMolecule.atoms.forEach(atom => {
    const dx = atom.x - clickX;
    const dy = atom.y - clickY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < minDistance) {
      minDistance = distance;
      closestAtom = atom;
    }
  });
  
  // 设置选中原子
  selectedAtom = closestAtom;
  
  // 更新UI
  renderMolecule();
  updatePropertyPanel();
}

/**
 * 清除当前分子
 */
function clearMolecule() {
  currentMolecule = {
    atoms: [],
    bonds: []
  };
  
  selectedAtom = null;
  
  renderMolecule();
  updateMoleculeInfo();
  updatePropertyPanel();
  
  showFeedback('已清除分子结构', 'success');
}

/**
 * 撤销上一步操作
 */
function undoLastAction() {
  // 简单实现：如果有原子则删除最后一个
  if (currentMolecule.atoms.length > 0) {
    const lastAtomId = currentMolecule.atoms[currentMolecule.atoms.length - 1].id;
    
    // 移除与该原子相关的键
    currentMolecule.bonds = currentMolecule.bonds.filter(
      bond => bond.from !== lastAtomId && bond.to !== lastAtomId
    );
    
    // 移除原子
    currentMolecule.atoms.pop();
    
    // 更新选中原子
    selectedAtom = currentMolecule.atoms.length > 0 
      ? currentMolecule.atoms[currentMolecule.atoms.length - 1] 
      : null;
    
    // 更新显示
    renderMolecule();
    updateMoleculeInfo();
    updatePropertyPanel();
    
    showFeedback('已撤销上一步操作', 'success');
  } else {
    showFeedback('没有可撤销的操作', 'warning');
  }
}

/**
 * 优化分子结构
 */
function optimizeMolecule() {
  if (currentMolecule.atoms.length === 0) {
    showFeedback('没有分子结构可优化', 'warning');
    return;
  }
  
  showFeedback('正在优化分子结构...', 'primary');
  
  // 在实际应用中，这里会调用后端API进行分子结构优化
  // 这里仅做简单的动画演示
  
  // 模拟进度更新
  let progress = 0;
  const interval = setInterval(() => {
    progress += 10;
    
    if (progress <= 100) {
      showFeedback(`优化进度: ${progress}%`, 'primary');
    } else {
      clearInterval(interval);
      
      // 模拟优化后的随机小幅度调整
      currentMolecule.atoms.forEach(atom => {
        atom.x += (Math.random() - 0.5) * 0.1;
        atom.y += (Math.random() - 0.5) * 0.1;
        atom.z += (Math.random() - 0.5) * 0.1;
      });
      
      renderMolecule();
      showFeedback('分子结构优化完成', 'success');
    }
  }, 200);
}

/**
 * 显示更多元素选择
 */
function showMoreElements() {
  // 在实际应用中，这里会弹出一个更完整的元素周期表选择器
  showFeedback('更多元素选择功能即将推出', 'primary');
}