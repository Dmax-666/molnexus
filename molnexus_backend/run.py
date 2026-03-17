from app.main import create_app

app, socketio = create_app()  # 获取 app 和 socketio 实例

if __name__ == '__main__':
    socketio.run(app, debug=True)  # 使用 socketio.run 来启动应用

