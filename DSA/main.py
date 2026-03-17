import requests
import config
import re
import ssh_tool
import time

def get_llm_response(prompt, model_name):
    api_key = config.LLM_API_KEYS[model_name]
    url = "https://api.deepseek.com/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    data = {
        "model": model_name,
        "messages": [{"role": "user", "content": prompt}],
        "max_tokens": 4000
    }
    response = requests.post(url, json=data).json()
    return response['choices'][0]['message']['content']

def generate_simulation_codes(prompt, model_name, errors=None):
    gen_example = open("examples/GenMST_example.py").read()
    dsa_example = open("examples/DSA_DPD_example.py").read()

    content = f"""
用户需求：
{prompt}

以下是示例代码：

<<<GenMST_example>>>
{gen_example}
<<<END>>>

<<<DSA_DPD_example>>>
{dsa_example}
<<<END>>>

请严格按照以下格式生成代码：

<<<GenMST.py>>>
# 代码内容
<<<END>>>

<<<DSA_DPD.py>>>
# 代码内容
<<<END>>>
"""
    if errors:
        prompt += f"\n注意，之前执行出现以下错误：{errors}，请修正。"

    return get_llm_response(prompt, model_name)

def parse_llm_response(response_text):
    gen_code = re.search(r"<<<GenMST.py>>>(.*?)<<<END>>>", response_text, re.DOTALL).group(1).strip()
    dsa_code = re.search(r"<<<DSA_DPD.py>>>(.*?)<<<END>>>", response_text, re.DOTALL).group(1).strip()
    return gen_code, dsa_code

def main_simulation(user_prompt, model_name):
    ssh_client = ssh_tool.create_ssh_client(config.REMOTE_HOST, config.REMOTE_USER, config.REMOTE_PWD)

    previous_errors = None
    max_attempts = 5
    attempt = 0

    while attempt < max_attempts:
        llm_response = generate_simulation_codes(user_prompt, model_name, previous_errors)
        gen_code, dsa_code = parse_llm_response(llm_response)

        open("GenMST.py", "w").write(gen_code)
        open("DSA_DPD.py", "w").write(dsa_code)

        ssh_tool.upload_file(ssh_client, "GenMST.py", config.REMOTE_DIR + "GenMST.py")
        stdout, stderr = ssh_tool.execute_remote(ssh_client, f"cd {config.REMOTE_DIR}; python GenMST.py")

        if stderr:
            previous_errors = stderr
            continue  # 出错重试生成

        # 检测GenMST输出文件决定是否运行DSA_DPD
        if "success" not in stdout.lower():
            previous_errors = stdout
            continue  # 若输出不含"success"则重试

        ssh_tool.upload_file(ssh_client, "DSA_DPD.py", config.REMOTE_DIR+"DSA_DPD.py")
        ssh_tool.nohup_execute_remote(ssh_client, f"cd {config.REMOTE_DIR}; python DSA_DPD.py")

        # 等待远程执行完毕并检查结果
        for _ in range(10):
            time.sleep(20)
            ssh_tool.download_file(ssh_client, config.REMOTE_DIR+"output.log", "logs/output.log")
            log_content = open("logs/output.log").read()
            if "simulation complete" in log_content.lower():
                ssh_client.close()
                return "模拟执行成功！"
            elif "error" in log_content.lower():
                previous_errors = log_content
                break  # 出现错误，重新请求LLM生成代码

        attempt += 1

    ssh_client.close()
    return "模拟失败，请检查需求或联系管理员！"
