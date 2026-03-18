import os
import re
import subprocess
import sys
import threading
import tkinter as tk
from queue import Empty, Queue
from tkinter import messagebox, scrolledtext, ttk

from dotenv import load_dotenv
from openai import OpenAI


load_dotenv()

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
TEST_RESPONSE_PATH = os.path.join(BASE_DIR, "test_response.py")
API_KEY_ENV = "DEEPSEEK_API_KEY"


def extract_python_code(response_text):
    match = re.search(r"```python\s*\n(.*?)\n```", response_text, re.DOTALL | re.IGNORECASE)
    if not match:
        return None
    return match.group(1).strip()


def extract_final_result(output_text):
    for line in reversed(output_text.splitlines()):
        line = line.strip()
        if line.startswith("FINAL_RESULT="):
            return line.split("=", 1)[1].strip()
    return None


def build_prompt(user_question):
    return (
        "你要解决一个简单的数学计算问题。"
        "请只返回一个完整可运行的 Python 代码块，不要返回解释。"
        "代码要求如下：\n"
        "1. 使用 Python 直接完成计算。\n"
        "2. 可以有中间变量。\n"
        "3. 最终必须 print 一行，格式严格为 FINAL_RESULT=<数字结果>。\n"
        "4. 除 FINAL_RESULT 这一行外，不要输出无关内容。\n"
        "5. 如果题目单位不影响计算，可直接按数学题处理。\n\n"
        f"[用户问题]\n{user_question}"
    )


def call_deepseek(prompt, model="deepseek-chat"):
    api_key = os.getenv(API_KEY_ENV)
    if not api_key:
        raise RuntimeError(f"Missing environment variable: {API_KEY_ENV}")

    client = OpenAI(api_key=api_key, base_url="https://api.deepseek.com")
    response = client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": "You are a precise coding assistant."},
            {"role": "user", "content": prompt},
        ],
        stream=False,
    )
    content = response.choices[0].message.content
    return content.strip() if content else ""


def save_code(code_text):
    with open(TEST_RESPONSE_PATH, "w", encoding="utf-8") as f:
        f.write(code_text + "\n")


def run_generated_code():
    completed = subprocess.run(
        [sys.executable, TEST_RESPONSE_PATH],
        cwd=BASE_DIR,
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    return completed.returncode, completed.stdout, completed.stderr


class MathTestApp:
    def __init__(self, root):
        self.root = root
        self.log_queue = Queue()
        self.root.title("DeepSeek 数学计算测试")
        self.root.geometry("860x680")

        frame_top = ttk.Frame(root, padding="10")
        frame_top.pack(fill=tk.BOTH, expand=False)

        ttk.Label(frame_top, text="请输入一个简单的数学计算问题：").pack(anchor=tk.W, pady=(0, 5))

        self.text_task = tk.Text(frame_top, height=7, wrap=tk.WORD)
        self.text_task.pack(fill=tk.BOTH, pady=(0, 10))

        model_frame = ttk.Frame(frame_top)
        model_frame.pack(fill=tk.X, pady=(0, 10))
        ttk.Label(model_frame, text="选择模型：").pack(side=tk.LEFT)
        self.model_var = tk.StringVar(value="deepseek-chat")
        model_options = ["deepseek-chat", "deepseek-reasoner"]
        self.model_menu = ttk.OptionMenu(model_frame, self.model_var, self.model_var.get(), *model_options)
        self.model_menu.pack(side=tk.LEFT, padx=(5, 0))

        btn_frame = ttk.Frame(frame_top)
        btn_frame.pack(fill=tk.X, pady=(0, 10))
        self.btn_run = ttk.Button(btn_frame, text="生成并计算", command=self.start_workflow)
        self.btn_run.pack(side=tk.LEFT, padx=(0, 5))
        self.btn_clear = ttk.Button(btn_frame, text="清除", command=self.clear_all)
        self.btn_clear.pack(side=tk.LEFT)

        result_frame = ttk.Frame(root, padding="10")
        result_frame.pack(fill=tk.X)
        ttk.Label(result_frame, text="最终结果：").pack(side=tk.LEFT)
        self.result_var = tk.StringVar(value="尚未执行")
        ttk.Label(result_frame, textvariable=self.result_var, foreground="blue").pack(side=tk.LEFT, padx=(8, 0))

        ttk.Label(root, text="流程日志：").pack(anchor=tk.W, padx=10)
        self.log_box = scrolledtext.ScrolledText(root, wrap=tk.WORD, height=24)
        self.log_box.pack(fill=tk.BOTH, expand=True, padx=10, pady=(0, 10))

        self.root.after(100, self.process_log_queue)

    def update_log(self, message):
        self.log_queue.put(message)

    def _append_log(self, message):
        self.log_box.insert(tk.END, message + "\n")
        self.log_box.see(tk.END)

    def process_log_queue(self):
        try:
            while True:
                message = self.log_queue.get_nowait()
                self._append_log(message)
        except Empty:
            pass
        self.root.after(100, self.process_log_queue)

    def set_result(self, value):
        self.root.after(0, self.result_var.set, value)

    def set_run_button_state(self, state):
        self.root.after(0, lambda: self.btn_run.config(state=state))

    def clear_all(self):
        self.text_task.delete("1.0", tk.END)
        self.log_box.delete("1.0", tk.END)
        self.result_var.set("尚未执行")

    def start_workflow(self):
        question = self.text_task.get("1.0", tk.END).strip()
        if not question:
            messagebox.showwarning("输入为空", "请输入一个数学计算问题。")
            return

        self.set_result("执行中")
        self.update_log("=== 数学计算测试流程开始 ===")
        self.set_run_button_state(tk.DISABLED)
        threading.Thread(
            target=self.run_workflow,
            args=(question, self.model_var.get()),
            daemon=True,
        ).start()

    def run_workflow(self, question, model):
        try:
            self.update_log("拼接 prompt ...")
            prompt = build_prompt(question)

            self.update_log("调用 DeepSeek 生成 Python 代码 ...")
            response_text = call_deepseek(prompt, model)

            code_text = extract_python_code(response_text)
            if not code_text:
                self.update_log("DeepSeek 未返回有效的 Python 代码块。")
                self.update_log("返回内容：" + response_text)
                self.set_result("失败")
                return

            self.update_log("已提取代码块，写入 test_response.py ...")
            save_code(code_text)
            self.update_log("生成的 test_response.py 代码如下：")
            self.update_log(code_text)

            self.update_log("开始运行 test_response.py ...")
            return_code, stdout, stderr = run_generated_code()

            if stdout.strip():
                self.update_log("程序标准输出：")
                self.update_log(stdout.strip())

            if stderr.strip():
                self.update_log("程序标准错误：")
                self.update_log(stderr.strip())

            if return_code != 0:
                self.update_log(f"运行失败，退出码：{return_code}")
                self.set_result("失败")
                return

            result = extract_final_result(stdout)
            if result is None:
                self.update_log("未在输出中找到 FINAL_RESULT=... 这一行。")
                self.set_result("失败")
                return

            self.update_log(f"最终计算结果：{result}")
            self.set_result(result)
            self.update_log("=== 数学计算测试流程完成 ===")
        except Exception as e:
            self.update_log(f"流程异常：{e}")
            self.set_result("失败")
        finally:
            self.set_run_button_state(tk.NORMAL)


def main():
    root = tk.Tk()
    MathTestApp(root)
    root.mainloop()


if __name__ == "__main__":
    main()
