# -*- coding: utf-8 -*-
"""
auto_simulation_v2_for_nlp.py
----------------------------------------------------
Flask后端自动化嵌段共聚物模拟仿真流程（最终版）

特点：
1. 保留DSA全部功能
2. 远程生成 output.mst
3. 自动将远程 output.mst 重命名为 {task_id}.mst 保留
4. 自动下载 mst 到 Flask 本地 app/result/{task_id}.mst
5. 函数命名更清晰：run_simulation_for_nlp
6. 不再依赖 ssh_tool.py，所有ssh相关逻辑内部封装
"""

import os
import re
import time
import posixpath
import threading
import paramiko
from dotenv import load_dotenv
from openai import OpenAI
from flask_socketio import emit  # 引入 Flask-SocketIO

load_dotenv()

# ---------------------- Config ----------------------
DEEPSEEK_API_KEY_ENV = "DEEPSEEK_API_KEY"
REMOTE_HOST = "10.158.145.224"
REMOTE_PORT = 22
REMOTE_USER = "lijf"
REMOTE_PASS = os.getenv("REMOTE_PWD", "")
REMOTE_SIM_DIR = "/home/home_public/lijf/simulation_project"
REMOTE_LOG_FILE = "simulation.log"
SUCCESS_KEYWORD = "Simulation Completed Successfully"
POLL_INTERVAL = 10
REMOTE_TIMEOUT = 600
CONDA_ACTIVATION = "source /home/home_public/miniconda3/etc/profile.d/conda.sh && conda activate pgmd"
MAX_CORRECTION_LOOP = 5
SAMPLE_CODE_DIR = "./app/services/sample"

_last_logged = {}

# ---------------------- Logger ----------------------
def update_log(msg, cb=None, level="INFO"):
    """
    更新日志，并推送到前端
    如果 cb 存在，调用回调推送日志；否则，打印到控制台
    """
    if cb:
        cb(f"[{level}] {msg}")  # 通过回调将日志推送到前端
    else:
        print(f"[{level}] {msg}")

# ---------------------- LLMHandler ----------------------
def build_prompt(task, gen_sample, dpd_sample):
    return (
        "请根据下面的嵌段共聚物模拟需求及示例代码，生成两个完整Python程序："
        "GenDSAMST.py 和 DSA_DPD.py，均应包含关键 print 输出，格式以代码块返回。"
        f"[用户需求]:\n{task}\n"
        f"[示例 - GenDSAMST]:\n{gen_sample}\n"
        f"[示例 - DSA_DPD]:\n{dpd_sample}"
    )

def call_llm(prompt, model="deepseek-chat"):
    try:
        api_key = os.getenv(DEEPSEEK_API_KEY_ENV)
        if not api_key:
            return f"Missing environment variable: {DEEPSEEK_API_KEY_ENV}"
        client = OpenAI(api_key=api_key, base_url="https://api.deepseek.com")
        response = client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": prompt}],
            stream=False
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        return f"LLM error: {e}"

def extract_codes(text):
    return re.findall(r"```python\s*\n(.*?)\n```", text, re.DOTALL | re.IGNORECASE)

def save_code(code, filename):
    with open(filename, "w", encoding="utf-8") as f:
        f.write(code)

# ---------------------- RemoteHandler ----------------------
def upload(remote_path, local_path, cb=None):
    transport = paramiko.Transport((REMOTE_HOST, REMOTE_PORT))
    transport.connect(username=REMOTE_USER, password=REMOTE_PASS)
    sftp = paramiko.SFTPClient.from_transport(transport)
    remote_dir = posixpath.dirname(remote_path)
    try:
        sftp.chdir(remote_dir)
    except IOError:
        sftp.mkdir(remote_dir)
    sftp.put(local_path, remote_path)
    sftp.close()
    transport.close()
    update_log(f"上传 {local_path} 到远程 {remote_path}", cb)

def run_remote(command, cb=None):
    ssh = paramiko.SSHClient()
    ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    ssh.connect(REMOTE_HOST, port=REMOTE_PORT, username=REMOTE_USER, password=REMOTE_PASS)
    stdin, stdout, stderr = ssh.exec_command(command)
    out = stdout.read().decode()
    err = stderr.read().decode()
    ssh.close()
    update_log("远程命令执行完毕", cb)
    return out, err

def poll_log(remote_path, cb=None):
    start = time.time()
    while time.time() - start < REMOTE_TIMEOUT:
        try:
            transport = paramiko.Transport((REMOTE_HOST, REMOTE_PORT))
            transport.connect(username=REMOTE_USER, password=REMOTE_PASS)
            sftp = paramiko.SFTPClient.from_transport(transport)
            with sftp.open(remote_path, "r") as f:
                content = f.read().decode()
                if SUCCESS_KEYWORD in content:
                    return True, content
            sftp.close()
            transport.close()
        except Exception as e:
            update_log(f"日志读取失败: {e}", cb)
        time.sleep(POLL_INTERVAL)
    return False, "超时"

def download_mst(remote_file, local_file, cb=None):
    transport = paramiko.Transport((REMOTE_HOST, REMOTE_PORT))
    transport.connect(username=REMOTE_USER, password=REMOTE_PASS)
    sftp = paramiko.SFTPClient.from_transport(transport)
    sftp.get(remote_file, local_file)
    sftp.close()
    transport.close()
    update_log("mst 文件已下载", cb)

# ---------------------- SimulationCore ----------------------
def run_simulation_for_nlp(data, model="deepseek-chat", cb=None):
    update_log("=== 开始模拟任务 ===", cb)
    
    with open(os.path.join(SAMPLE_CODE_DIR, "GenDSAMST_sample.py"), "r", encoding="utf-8") as f:
        gen_sample = f.read()
    with open(os.path.join(SAMPLE_CODE_DIR, "DSA_DPD_sample.py"), "r", encoding="utf-8") as f:
        dpd_sample = f.read()

    prompt = build_prompt(data["description"], gen_sample, dpd_sample)

    correction_loop = 0
    while correction_loop < MAX_CORRECTION_LOOP:
        raw = call_llm(prompt, model)
        codes = extract_codes(raw)
        if len(codes) < 2:
            update_log("生成代码数量不足", cb, "ERROR")
            return None

        save_code(codes[0], "GenDSAMST.py")
        save_code(codes[1], "DSA_DPD.py")

        update_log("上传 GenDSAMST.py 到远程...", cb)
        upload(posixpath.join(REMOTE_SIM_DIR, "GenDSAMST.py"), "GenDSAMST.py", cb)
        upload(posixpath.join(REMOTE_SIM_DIR, "DSA_DPD.py"), "DSA_DPD.py", cb)

        cmd1 = f"cd {REMOTE_SIM_DIR} && {CONDA_ACTIVATION} && nohup python GenDSAMST.py > {REMOTE_LOG_FILE} 2>&1 &"
        run_remote(cmd1, cb)
        
        success, log = poll_log(posixpath.join(REMOTE_SIM_DIR, REMOTE_LOG_FILE), cb)
        if success:
            cmd2 = f"cd {REMOTE_SIM_DIR} && {CONDA_ACTIVATION} && nohup python DSA_DPD.py >> {REMOTE_LOG_FILE} 2>&1 &"
            run_remote(cmd2, cb)
            success, log = poll_log(posixpath.join(REMOTE_SIM_DIR, REMOTE_LOG_FILE), cb)
            if success:
                break
        correction_loop += 1
        update_log(f"第 {correction_loop} 次修正", cb)

    if not success:
        update_log("模拟失败，达到最大修正次数", cb, "ERROR")
        return None

    remote_mst = posixpath.join(REMOTE_SIM_DIR, "output.mst")
    remote_mst_rename = posixpath.join(REMOTE_SIM_DIR, f"{data['task_id']}.mst")
    
    # 重命名远程output.mst为{task_id}.mst
    run_remote(f"mv {remote_mst} {remote_mst_rename}", cb)

    local_mst = os.path.join("app", "result", f"{data['task_id']}.mst")
    download_mst(remote_mst_rename, local_mst, cb)
    update_log("mst 文件已下载", cb)
    return local_mst

# ---------------------- 接口入口 ----------------------
def start_simulation(data, model="deepseek-chat", cb=None):
    thread = threading.Thread(target=run_simulation_for_nlp, args=(data, model, cb))
    thread.start()
    return "任务已开始"
