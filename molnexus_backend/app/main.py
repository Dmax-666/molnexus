from flask import Flask
from flask_cors import CORS
from flask_socketio import SocketIO  # 导入 Flask-SocketIO
from app.routes.tasks import tasks_bp

def create_app():
    app = Flask(__name__)
    CORS(app)
    socketio = SocketIO(app)  # 初始化 SocketIO

    app.register_blueprint(tasks_bp, url_prefix='/tasks')
    
    return app, socketio  # 返回 app 和 socketio