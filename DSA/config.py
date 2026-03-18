# config.py 存放配置信息，敏感值通过环境变量注入
import os
from dotenv import load_dotenv

load_dotenv()

LLM_API_KEYS = {
    "deepseek-chat": os.getenv("DEEPSEEK_API_KEY", "")
}

# 远程服务器信息
REMOTE_HOST = "10.158.145.224"
REMOTE_USER = "lijf"
REMOTE_PWD = os.getenv("REMOTE_PWD", "")
REMOTE_DIR = "/home/home_public/lijf/dsa_SIM/"
