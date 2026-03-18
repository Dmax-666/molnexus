# -*- coding: utf-8 -*-
"""
基于 Tkinter 的自动化模拟用户界面
------------------------------------------------
该界面提供：
  - 模拟任务描述输入框
  - 模型下拉选择（可扩展更多模型）
  - “运行模拟”按钮启动自动化流程
  - “清除”按钮清空输入及日志区域
  - 日志文本框实时显示流程状态（避免重复输出相同消息）
"""

import tkinter as tk
from tkinter import ttk, messagebox, scrolledtext
from queue import Empty, Queue
import auto_simulation  # 引入自动化模块

class SimulationApp:
    def __init__(self, root):
        self.root = root
        self.log_queue = Queue()
        self.root.title("嵌段共聚物自组装模拟自动化")
        self.root.geometry("800x600")

        # 模型选择及任务描述输入
        frame_top = ttk.Frame(root, padding="10")
        frame_top.pack(fill=tk.BOTH, expand=False)

        lbl_instruction = ttk.Label(frame_top, text="请输入模拟任务描述（可包括模拟条件、要求等）：")
        lbl_instruction.pack(anchor=tk.W, pady=(0,5))

        self.text_task = tk.Text(frame_top, height=8, wrap=tk.WORD)
        self.text_task.pack(fill=tk.BOTH, pady=(0,10))

        model_frame = ttk.Frame(frame_top)
        model_frame.pack(fill=tk.X, pady=(0,10))
        ttk.Label(model_frame, text="选择大模型：").pack(side=tk.LEFT)
        self.model_var = tk.StringVar()
        self.model_var.set("deepseek-chat")  # 请确保此模型名称与 auto_simulation 中一致
        model_options = ["deepseek-chat", "deepseek-default", "model-2", "model-3"]
        self.model_menu = ttk.OptionMenu(model_frame, self.model_var, self.model_var.get(), *model_options)
        self.model_menu.pack(side=tk.LEFT, padx=(5,0))

        # 按钮区域
        btn_frame = ttk.Frame(frame_top)
        btn_frame.pack(fill=tk.X, pady=(0,10))
        self.btn_run = ttk.Button(btn_frame, text="运行模拟", command=self.run_simulation)
        self.btn_run.pack(side=tk.LEFT, padx=(0,5))
        self.btn_clear = ttk.Button(btn_frame, text="清除", command=self.clear_all)
        self.btn_clear.pack(side=tk.LEFT)

        # 日志显示区域
        lbl_log = ttk.Label(root, text="流程日志：")
        lbl_log.pack(anchor=tk.W, padx=10)
        self.log_box = scrolledtext.ScrolledText(root, wrap=tk.WORD, height=20)
        self.log_box.pack(fill=tk.BOTH, expand=True, padx=10, pady=(0,10))
        self.root.after(100, self.process_log_queue)
    
    def update_log(self, message):
        """将日志信息追加到文本框中，并保持最新输出，不重复堆积"""
        self.log_queue.put(message)

    def _append_log(self, message):
        """在主线程中安全地更新日志控件"""
        self.log_box.insert(tk.END, message + "\n")
        self.log_box.see(tk.END)

    def process_log_queue(self):
        """由主线程定时消费日志队列并刷新界面"""
        try:
            while True:
                message = self.log_queue.get_nowait()
                self._append_log(message)
        except Empty:
            pass
        self.root.after(100, self.process_log_queue)
    
    def clear_all(self):
        """清除任务描述和日志"""
        self.text_task.delete("1.0", tk.END)
        self.log_box.delete("1.0", tk.END)
    
    def run_simulation(self):
        task = self.text_task.get("1.0", tk.END).strip()
        if not task:
            messagebox.showwarning("输入为空", "请输入模拟任务描述。")
            return
        model = self.model_var.get()
        self.update_log("启动自动化模拟流程...")
        # 调用 auto_simulation 模块的 start_simulation 函数，并传入日志回调函数
        auto_simulation.start_simulation(task, model, log_callback=self.update_log)

def main():
    root = tk.Tk()
    app = SimulationApp(root)
    root.mainloop()

if __name__ == "__main__":
    main()
