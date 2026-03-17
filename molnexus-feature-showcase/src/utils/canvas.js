/**
 * 画布工具模块
 * 提供分子画布的操作和渲染功能
 */

/**
 * 初始化分子画布
 * @param {HTMLCanvasElement} canvas - 画布元素
 * @returns {Object} 画布控制对象
 */
export function initializeMoleculeCanvas(canvas) {
  if (!canvas) {
    console.error('画布元素不存在');
    return null;
  }
  
  const ctx = canvas.getContext('2d');
  
  // 调整画布大小
  function resizeCanvas() {
    const container = canvas.parentElement;
    if (!container) return;
    
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    
    // 绘制背景
    drawCanvasBackground();
  }
  
  // 绘制背景网格
  function drawCanvasBackground() {
    const gridSize = 20;
    const width = canvas.width;
    const height = canvas.height;
    
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 0.5;
    
    // 绘制水平线
    for (let y = 0; y <= height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    
    // 绘制垂直线
    for (let x = 0; x <= width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    
    // 绘制原点和坐标轴
    const centerX = Math.floor(width / 2);
    const centerY = Math.floor(height / 2);
    
    ctx.strokeStyle = '#6b7280';
    ctx.lineWidth = 1;
    
    // X轴
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();
    
    // Y轴
    ctx.beginPath();
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, height);
    ctx.stroke();
    
    // 原点标记
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.arc(centerX, centerY, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  
  // 绘制分子
  function drawMolecule(molecule) {
    if (!molecule) return;
    
    // 清除画布并重绘背景
    drawCanvasBackground();
    
    // 示例：绘制一个简单的分子模型
    // 在实际应用中，这将需要更复杂的化学结构渲染逻辑
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    
    // 绘制原子
    molecule.atoms.forEach(atom => {
      // 根据原子类型选择颜色
      switch (atom.element) {
        case 'C':
          ctx.fillStyle = '#444444';
          break;
        case 'H':
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#444444';
          break;
        case 'O':
          ctx.fillStyle = '#ff0000';
          break;
        case 'N':
          ctx.fillStyle = '#0000ff';
          break;
        case 'S':
          ctx.fillStyle = '#ffff00';
          break;
        default:
          ctx.fillStyle = '#8844aa';
      }
      
      // 计算位置（简化，实际应用需要3D到2D的投影）
      const x = centerX + atom.x * 30;
      const y = centerY + atom.y * 30;
      
      // 绘制原子
      ctx.beginPath();
      ctx.arc(x, y, atom.element === 'H' ? 8 : 12, 0, Math.PI * 2);
      
      if (atom.element === 'H') {
        ctx.stroke();
      }
      
      ctx.fill();
      
      // 原子标签
      ctx.fillStyle = atom.element === 'H' ? '#444444' : '#ffffff';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(atom.element, x, y);
    });
    
    // 绘制键
    ctx.strokeStyle = '#444444';
    ctx.lineWidth = 2;
    
    molecule.bonds.forEach(bond => {
      const atom1 = molecule.atoms[bond.from];
      const atom2 = molecule.atoms[bond.to];
      
      const x1 = centerX + atom1.x * 30;
      const y1 = centerY + atom1.y * 30;
      const x2 = centerX + atom2.x * 30;
      const y2 = centerY + atom2.y * 30;
      
      // 单键
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      
      // 双键
      if (bond.type === 'double') {
        // 计算平行线的偏移
        const dx = x2 - x1;
        const dy = y2 - y1;
        const length = Math.sqrt(dx * dx + dy * dy);
        
        const offsetX = -dy * 3 / length;
        const offsetY = dx * 3 / length;
        
        ctx.beginPath();
        ctx.moveTo(x1 + offsetX, y1 + offsetY);
        ctx.lineTo(x2 + offsetX, y2 + offsetY);
        ctx.stroke();
      }
      
      // 三键
      if (bond.type === 'triple') {
        // 计算平行线的偏移
        const dx = x2 - x1;
        const dy = y2 - y1;
        const length = Math.sqrt(dx * dx + dy * dy);
        
        const offsetX = -dy * 4 / length;
        const offsetY = dx * 4 / length;
        
        ctx.beginPath();
        ctx.moveTo(x1 + offsetX, y1 + offsetY);
        ctx.lineTo(x2 + offsetX, y2 + offsetY);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(x1 - offsetX, y1 - offsetY);
        ctx.lineTo(x2 - offsetX, y2 - offsetY);
        ctx.stroke();
      }
    });
  }
  
  // 绘制选中状态
  function drawSelection(selectedAtom) {
    if (!selectedAtom) return;
    
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const x = centerX + selectedAtom.x * 30;
    const y = centerY + selectedAtom.y * 30;
    
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 2]);
    
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.setLineDash([]);
  }
  
  // 添加事件监听
  function addEventListeners(handlers) {
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    
    // 鼠标按下事件
    canvas.addEventListener('mousedown', (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      lastX = x;
      lastY = y;
      isDragging = true;
      
      if (handlers && handlers.onMouseDown) {
        handlers.onMouseDown(x, y, e);
      }
    });
    
    // 鼠标移动事件
    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      if (isDragging && handlers && handlers.onDrag) {
        handlers.onDrag(x, y, x - lastX, y - lastY, e);
      } else if (handlers && handlers.onMouseMove) {
        handlers.onMouseMove(x, y, e);
      }
      
      lastX = x;
      lastY = y;
    });
    
    // 鼠标松开事件
    canvas.addEventListener('mouseup', (e) => {
      if (isDragging && handlers && handlers.onMouseUp) {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        handlers.onMouseUp(x, y, e);
      }
      
      isDragging = false;
    });
    
    // 鼠标离开事件
    canvas.addEventListener('mouseleave', () => {
      isDragging = false;
    });
    
    // 滚轮缩放
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      
      if (handlers && handlers.onWheel) {
        handlers.onWheel(e.deltaY, e);
      }
    });
  }
  
  // 初始化
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  
  // 返回画布控制对象
  return {
    canvas,
    ctx,
    resize: resizeCanvas,
    drawBackground: drawCanvasBackground,
    drawMolecule,
    drawSelection,
    addEventListeners
  };
}

/**
 * 创建示例分子数据
 * @param {string} type - 分子类型
 * @returns {Object} 分子数据
 */
export function createMoleculeSample(type = 'water') {
  switch (type.toLowerCase()) {
    case 'water':
      return {
        atoms: [
          { id: 0, element: 'O', x: 0, y: 0, z: 0 },
          { id: 1, element: 'H', x: -0.8, y: -0.5, z: 0 },
          { id: 2, element: 'H', x: 0.8, y: -0.5, z: 0 }
        ],
        bonds: [
          { from: 0, to: 1, type: 'single' },
          { from: 0, to: 2, type: 'single' }
        ]
      };
    
    case 'methane':
      return {
        atoms: [
          { id: 0, element: 'C', x: 0, y: 0, z: 0 },
          { id: 1, element: 'H', x: -0.8, y: -0.8, z: 0 },
          { id: 2, element: 'H', x: 0.8, y: -0.8, z: 0 },
          { id: 3, element: 'H', x: 0, y: 0.8, z: 0.8 },
          { id: 4, element: 'H', x: 0, y: 0.8, z: -0.8 }
        ],
        bonds: [
          { from: 0, to: 1, type: 'single' },
          { from: 0, to: 2, type: 'single' },
          { from: 0, to: 3, type: 'single' },
          { from: 0, to: 4, type: 'single' }
        ]
      };
    
    case 'benzene':
      return {
        atoms: [
          { id: 0, element: 'C', x: 0, y: 1, z: 0 },
          { id: 1, element: 'C', x: 0.866, y: 0.5, z: 0 },
          { id: 2, element: 'C', x: 0.866, y: -0.5, z: 0 },
          { id: 3, element: 'C', x: 0, y: -1, z: 0 },
          { id: 4, element: 'C', x: -0.866, y: -0.5, z: 0 },
          { id: 5, element: 'C', x: -0.866, y: 0.5, z: 0 },
          { id: 6, element: 'H', x: 0, y: 1.8, z: 0 },
          { id: 7, element: 'H', x: 1.56, y: 0.9, z: 0 },
          { id: 8, element: 'H', x: 1.56, y: -0.9, z: 0 },
          { id: 9, element: 'H', x: 0, y: -1.8, z: 0 },
          { id: 10, element: 'H', x: -1.56, y: -0.9, z: 0 },
          { id: 11, element: 'H', x: -1.56, y: 0.9, z: 0 }
        ],
        bonds: [
          { from: 0, to: 1, type: 'double' },
          { from: 1, to: 2, type: 'single' },
          { from: 2, to: 3, type: 'double' },
          { from: 3, to: 4, type: 'single' },
          { from: 4, to: 5, type: 'double' },
          { from: 5, to: 0, type: 'single' },
          { from: 0, to: 6, type: 'single' },
          { from: 1, to: 7, type: 'single' },
          { from: 2, to: 8, type: 'single' },
          { from: 3, to: 9, type: 'single' },
          { from: 4, to: 10, type: 'single' },
          { from: 5, to: 11, type: 'single' }
        ]
      };
      
    default:
      return {
        atoms: [],
        bonds: []
      };
  }
}