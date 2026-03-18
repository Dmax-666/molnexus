  # -*- coding: utf-8 -*-
"""
自动化嵌段共聚物自组装模拟仿真流程
------------------------------------------------
该模块实现以下功能：
1. 根据用户任务描述和示例代码，构造 prompt 并调用 DeepSeek API 生成满足条件的两个模拟代码文件；
2. 从 API 返回内容中提取代码块，分别保存为 GenDSAMST.py 与 DSA_DPD.py；
3. 利用 Paramiko 将生成的代码上传至远程主机，并通过 nohup 命令后台运行，依次执行；
4. 检查远程执行结果（例如读取日志文件中的成功提示），若失败则反馈给大模型进行修改（反馈循环有限次）；
5. 通过日志回调函数将当前状态返回给 UI。
"""

import os
import re
import time
import posixpath
import paramiko
import threading
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

# ----------------------
# 配置参数
# ----------------------
DEEPSEEK_API_KEY_ENV = "DEEPSEEK_API_KEY"

# 远程主机信息
REMOTE_HOST = "10.158.145.224"
REMOTE_PORT = 22
REMOTE_USER = "lijf"
REMOTE_PASS = os.getenv("REMOTE_PWD", "")
REMOTE_SIM_DIR = "/home/home_public/lijf/simulation_project"  # 远程存放模拟代码的目录

MAX_CORRECTION_LOOP = 5   # 限制反馈修改代码的最大次数
SUCCESS_KEYWORD = "Simulation Completed Successfully"  # 成功标志关键字
REMOTE_LOG_FILE = "simulation.log"  # 远程日志文件名
POLL_INTERVAL = 10  # 轮询间隔（秒）
REMOTE_TIMEOUT = 600  # 远程执行最大等待时间（秒）

# 激活 conda 环境的命令
CONDA_ACTIVATION = "source /home/home_public/miniconda3/etc/profile.d/conda.sh && conda activate pgmd"

# 示例代码存放目录
SAMPLE_CODE_DIR = "C:\\Users\\user\\Desktop\\challenge cup\\DSA\\sample"   # 包含 GenDSAMST_sample.py 与 DSA_DPD_sample.py

# 用于去重日志输出的全局字典
_last_logged = {}

def update_log_callback(message, log_callback=None):
    """
    更新日志输出。如果消息内容为重复（例如"日志文件尚未创建，等待中..."），只输出一次。
    """
    key = None
    if message.startswith("日志文件尚未创建"):
        key = "log_not_created"
    if key:
        if _last_logged.get(key) == message:
            return  # 相同提示已记录，不再输出
        else:
            _last_logged[key] = message
    else:
        _last_logged.pop("log_not_created", None)
    if log_callback:
        log_callback(message)
    else:
        print(message)

def extract_two_python_codes(response_text):
    """
    从 DeepSeek 返回的文本中提取所有位于 ```python ... ``` 块中的代码，
    返回列表，要求至少包含两个代码块。
    """
    codes = re.findall(r"```python\s*\n(.*?)\n```", response_text, re.DOTALL | re.IGNORECASE)
    return [code.strip() for code in codes]

def call_deepseek_api(prompt, model="deepseek-chat"):
    """
    调用 DeepSeek API，使用 OpenAI SDK 调用 DeepSeek 服务。
    返回大模型的输出（字符串）。
    """
    try:
        api_key = os.getenv(DEEPSEEK_API_KEY_ENV)
        if not api_key:
            return f"Missing environment variable: {DEEPSEEK_API_KEY_ENV}"
        client = OpenAI(api_key=api_key, base_url="https://api.deepseek.com")
        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are a helpful assistant"},
                {"role": "user", "content": prompt},
            ],
            stream=False
        )
        temp = response.choices[0].message.content
        return temp.strip()
    except Exception as e:
        return f"Error calling deepseek API: {e}"

def save_code_to_file(code_str, filename):
    """将代码字符串保存到指定文件"""
    with open(filename, "w", encoding="utf-8") as f:
        f.write(code_str)

def ensure_remote_dir(sftp, remote_dir, log_callback=None):
    """确保远程目录存在，不存在则创建"""
    try:
        sftp.chdir(remote_dir)
    except IOError:
        update_log_callback(f"远程目录 {remote_dir} 不存在，尝试创建...", log_callback)
        try:
            sftp.mkdir(remote_dir)
            update_log_callback(f"远程目录 {remote_dir} 创建成功。", log_callback)
        except Exception as e:
            update_log_callback(f"创建远程目录失败: {e}", log_callback)

def upload_file_to_remote(local_path, remote_path, log_callback=None):
    """使用 Paramiko 将本地文件上传至远程主机"""
    update_log_callback(f"上传 {local_path} 到远程：{remote_path} ...", log_callback)
    try:
        transport = paramiko.Transport((REMOTE_HOST, REMOTE_PORT))
        transport.connect(username=REMOTE_USER, password=REMOTE_PASS)
        sftp = paramiko.SFTPClient.from_transport(transport)
        remote_dir = posixpath.dirname(remote_path)
        ensure_remote_dir(sftp, remote_dir, log_callback)
        sftp.put(local_path, remote_path)
        sftp.close()
        transport.close()
        update_log_callback(f"上传 {local_path} 成功！", log_callback)
        return True
    except Exception as e:
        update_log_callback(f"上传文件失败: {e}", log_callback)
        return False

def execute_remote_command(command, log_callback=None):
    """利用 Paramiko 执行远程命令，并返回输出"""
    update_log_callback(f"在远程主机执行命令: {command}", log_callback)
    try:
        ssh = paramiko.SSHClient()
        ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        ssh.connect(REMOTE_HOST, port=REMOTE_PORT, username=REMOTE_USER, password=REMOTE_PASS)
        stdin, stdout, stderr = ssh.exec_command(command)
        out = stdout.read().decode("utf-8")
        err = stderr.read().decode("utf-8")
        ssh.close()
        # 不再重复输出“远程命令执行完毕”，仅记录一次
        update_log_callback("远程命令执行完毕。", log_callback)
        return out, err
    except Exception as e:
        update_log_callback(f"执行远程命令失败: {e}", log_callback)
        return "", str(e)

def poll_remote_log(remote_log_path, timeout=REMOTE_TIMEOUT, log_callback=None):
    """
    轮询读取远程日志文件，先检测文件是否存在，避免重复报错，
    如果日志文件存在则读取内容，并检查是否包含 SUCCESS_KEYWORD。
    为避免重复输出“日志文件尚未创建”提示，仅在首次检测时输出一次。
    """
    update_log_callback("开始轮询远程日志文件以检查模拟是否成功...", log_callback)
    start_time = time.time()
    not_created_logged = False
    while time.time() - start_time < timeout:
        try:
            transport = paramiko.Transport((REMOTE_HOST, REMOTE_PORT))
            transport.connect(username=REMOTE_USER, password=REMOTE_PASS)
            sftp = paramiko.SFTPClient.from_transport(transport)
            try:
                sftp.stat(remote_log_path)
            except IOError:
                if not not_created_logged:
                    update_log_callback("日志文件尚未创建，等待中...", log_callback)
                    not_created_logged = True
                sftp.close()
                transport.close()
                time.sleep(POLL_INTERVAL)
                continue
            with sftp.open(remote_log_path, "r") as remote_file:
                log_content = remote_file.read().decode("utf-8")
            sftp.close()
            transport.close()
            if SUCCESS_KEYWORD in log_content:
                return True, log_content
        except Exception as e:
            update_log_callback(f"读取远程日志失败: {e}", log_callback)
        time.sleep(POLL_INTERVAL)
    return False, "超时未检测到成功标志。"

def run_simulation(simulation_task, model="deepseek-chat", log_callback=None):
    update_log_callback("=== 模拟自动化流程开始 ===", log_callback)
    correction_loop = 0

    # 读取示例代码内容
    try:
        with open(os.path.join(SAMPLE_CODE_DIR, "GenDSAMST_sample.py"), "r", encoding="utf-8") as f:
            gen_sample = f.read()
    except Exception as e:
        update_log_callback(f"读取 GenDSAMST 示例代码失败: {e}", log_callback)
        return

    try:
        with open(os.path.join(SAMPLE_CODE_DIR, "DSA_DPD_sample.py"), "r", encoding="utf-8") as f:
            dpd_sample = f.read()
    except Exception as e:
        update_log_callback(f"读取 DSA_DPD 示例代码失败: {e}", log_callback)
        return

    # 构造 prompt，要求返回两个代码块，分别生成 GenDSAMST.py 与 DSA_DPD.py
    prompt = (
        "请根据下面的嵌段共聚物二嵌段自组装模拟需求及示例代码，生成两个完整、可执行的 Python 程序。"
        "第一个程序用于生成分子模拟 mst 文件，请保存为 GenDSAMST.py；"
        "第二个程序基于 GenDSAMST.py 生成的文件执行后续模拟，请保存为 DSA_DPD.py。"
        "要求严格按照用户要求生成代码，并确保包含必要的 print 语句显示关键输出。"
        "每个程序的代码必须以 ```python 开始，以 ``` 结束。"
        "\n[用户需求]：\n" + simulation_task +
        "\n[示例代码 - GenDSAMST]：\n" + gen_sample +
        "\n[示例代码 - DSA_DPD]：\n" + dpd_sample
    )
    update_log_callback("调用 DeepSeek API 生成代码……", log_callback)
    response_text = call_deepseek_api(prompt, model)
    codes = extract_two_python_codes(response_text)
    if len(codes) < 2:
        update_log_callback("DeepSeek 未返回有效的两个代码块！", log_callback)
        update_log_callback("返回内容：" + response_text, log_callback)
        return

    code_gen, code_dpd = codes[0], codes[1]

    # 将生成的代码记录到日志中
    update_log_callback("生成的 GenDSAMST.py 代码如下：", log_callback)
    update_log_callback(code_gen, log_callback)
    update_log_callback("生成的 DSA_DPD.py 代码如下：", log_callback)
    update_log_callback(code_dpd, log_callback)

    # 保存到本地
    save_code_to_file(code_gen, "GenDSAMST.py")
    save_code_to_file(code_dpd, "DSA_DPD.py")
    update_log_callback("已生成 GenDSAMST.py 与 DSA_DPD.py 文件。", log_callback)

    # 使用 posixpath 构造远程路径
    remote_gen_path = posixpath.join(REMOTE_SIM_DIR, "GenDSAMST.py")
    remote_dpd_path = posixpath.join(REMOTE_SIM_DIR, "DSA_DPD.py")
    remote_log_path = posixpath.join(REMOTE_SIM_DIR, REMOTE_LOG_FILE)

    # 上传文件至远程主机
    if not upload_file_to_remote("GenDSAMST.py", remote_gen_path, log_callback):
        update_log_callback("上传 GenDSAMST.py 失败，终止流程。", log_callback)
        return
    if not upload_file_to_remote("DSA_DPD.py", remote_dpd_path, log_callback):
        update_log_callback("上传 DSA_DPD.py 失败，终止流程。", log_callback)
        return

    # 执行 GenDSAMST.py，先激活 conda 环境后再运行
    remote_command_gen = f"cd {REMOTE_SIM_DIR} && {CONDA_ACTIVATION} && nohup python GenDSAMST.py > {REMOTE_LOG_FILE} 2>&1 &"
    execute_remote_command(remote_command_gen, log_callback)

    # 轮询检查 GenDSAMST.py 的执行结果
    success, log_content = poll_remote_log(remote_log_path, log_callback=log_callback)
    while not success and correction_loop < MAX_CORRECTION_LOOP:
        correction_loop += 1
        update_log_callback(f"第 {correction_loop} 次反馈：GenDSAMST 模拟执行未成功，反馈错误给大模型……", log_callback)
        feedback_prompt = (
            "前一个程序运行失败，请根据以下错误信息及任务要求修正代码。代码输出必须符合要求，"
            "并且代码必须以 ```python 开始，以 ``` 结束。\n[错误信息]：\n" + log_content +
            "\n[用户需求]：\n" + simulation_task +
            "\n[示例代码 - GenDSAMST]：\n" + gen_sample
        )
        response_text = call_deepseek_api(feedback_prompt, model)
        codes = extract_two_python_codes(response_text)
        if len(codes) < 1:
            update_log_callback("大模型反馈未返回有效代码，退出！", log_callback)
            return
        code_gen = codes[0]
        save_code_to_file(code_gen, "GenDSAMST.py")
        update_log_callback("已更新 GenDSAMST.py 文件。", log_callback)
        if not upload_file_to_remote("GenDSAMST.py", remote_gen_path, log_callback):
            update_log_callback("重新上传 GenDSAMST.py 失败，退出。", log_callback)
            return
        execute_remote_command(remote_command_gen, log_callback)
        success, log_content = poll_remote_log(remote_log_path, log_callback=log_callback)
    if not success:
        update_log_callback("GenDSAMST.py 执行失败，达到最大反馈次数，退出流程。", log_callback)
        return
    update_log_callback("GenDSAMST.py 执行成功！", log_callback)

    # 执行 DSA_DPD.py，先激活 conda 环境后再运行（追加日志输出）
    remote_command_dpd = f"cd {REMOTE_SIM_DIR} && {CONDA_ACTIVATION} && nohup python DSA_DPD.py >> {REMOTE_LOG_FILE} 2>&1 &"
    execute_remote_command(remote_command_dpd, log_callback)
    success, log_content = poll_remote_log(remote_log_path, log_callback=log_callback)
    correction_loop = 0
    while not success and correction_loop < MAX_CORRECTION_LOOP:
        correction_loop += 1
        update_log_callback(f"第 {correction_loop} 次反馈：DSA_DPD 模拟执行未成功，反馈错误给大模型……", log_callback)
        feedback_prompt = (
            "前一个程序运行失败，请根据以下错误信息及任务要求修正代码。代码输出必须符合要求，"
            "并且代码必须以 ```python 开始，以 ``` 结束。\n[错误信息]：\n" + log_content +
            "\n[用户需求]：\n" + simulation_task +
            "\n[示例代码 - DSA_DPD]：\n" + dpd_sample
        )
        response_text = call_deepseek_api(feedback_prompt, model)
        codes = extract_two_python_codes(response_text)
        if len(codes) < 1:
            update_log_callback("大模型反馈未返回有效代码，退出！", log_callback)
            return
        code_dpd = codes[0]
        save_code_to_file(code_dpd, "DSA_DPD.py")
        update_log_callback("已更新 DSA_DPD.py 文件。", log_callback)
        if not upload_file_to_remote("DSA_DPD.py", remote_dpd_path, log_callback):
            update_log_callback("重新上传 DSA_DPD.py 失败，退出。", log_callback)
            return
        execute_remote_command(remote_command_dpd, log_callback)
        success, log_content = poll_remote_log(remote_log_path, log_callback=log_callback)
    if not success:
        update_log_callback("DSA_DPD.py 执行失败，达到最大反馈次数，退出流程。", log_callback)
        return
    update_log_callback("DSA_DPD.py 执行成功！", log_callback)

    update_log_callback("=== 模拟自动化流程全部完成 ===", log_callback)
    return

def start_simulation(simulation_task, model, log_callback=None):
    thread = threading.Thread(target=run_simulation, args=(simulation_task, model, log_callback))
    thread.start()
