# -*- coding: utf-8 -*-
"""
tasks.py
--------------------------------------------
Flask 后端接口文件（最终版，只负责 /api/nlp）

接口说明：
POST /api/nlp —— 接收自然语言输入，自动生成mst，返回structureId

注意事项：
- 不涉及 get_result
- 不涉及 simulationId
- 不负责状态查询
"""

from flask import Blueprint, request, jsonify
from app.services import auto_simulation
import uuid
from flask_socketio import emit  # 引入 emit，用于实时发送日志

# 定义路由蓝图
tasks_bp = Blueprint('tasks', __name__)

# 定义日志回调
def log_callback(msg):
    """
    用于接收日志消息并推送给前端
    """
    emit('log', msg, namespace='/nlp')

# 接口：自然语言处理接口
@tasks_bp.route('/api/nlp', methods=['POST'])
def nlp_simulation():
    """
    接收自然语言 input，自动触发auto_simulation生成mst文件
    """
    data = request.json
    description = data.get('input')  # 前端传入的自然语言字段名称是 input

    if not description:
        return jsonify({"success": False, "message": "input is required"}), 400

    # 自动生成唯一 task_id
    task_id = str(uuid.uuid4())

    sim_data = {
        "task_id": task_id,
        "description": description
    }

    # 调用自动模拟流程（异步执行），并传递日志回调函数
    auto_simulation.start_simulation(sim_data, cb=log_callback)

    return jsonify({
        "success": True,
        "message": "MST生成成功",
        "structureId": task_id
    })