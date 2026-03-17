import tkinter as tk
from tkinter import ttk, messagebox
import threading
import main
import config

class SimulationApp:
    def __init__(self, root):
        self.root = root
        root.title("嵌段共聚物 DSA 自动化仿真（DeepSeek版）")
        root.geometry("900x650")
        root.configure(bg="#eef2f7")

        ttk.Label(root, text="嵌段共聚物 DSA 自动仿真平台", font=("微软雅黑", 20)).pack(pady=15)

        input_frame = ttk.Frame(root, padding=10)
        input_frame.pack(fill=tk.BOTH, padx=20, pady=10, expand=True)

        ttk.Label(input_frame, text="请输入模拟需求：", font=("微软雅黑", 14)).pack(anchor="w")

        self.text_input = tk.Text(input_frame, height=15, font=("Consolas", 12))
        self.text_input.pack(fill=tk.BOTH, pady=5, expand=True)

        model_frame = ttk.Frame(root)
        model_frame.pack(fill=tk.X, padx=20, pady=5)

        ttk.Label(model_frame, text="选择语言模型：", font=("微软雅黑", 14)).pack(side=tk.LEFT)

        self.model_var = tk.StringVar(value="deepseek-chat")
        model_menu = ttk.Combobox(model_frame, textvariable=self.model_var, values=list(config.LLM_API_KEYS.keys()), state="readonly")
        model_menu.pack(side=tk.LEFT, padx=10)

        button_frame = ttk.Frame(root)
        button_frame.pack(pady=15)

        self.run_button = ttk.Button(button_frame, text="执行模拟", command=self.start_simulation_thread)
        self.run_button.pack(side=tk.LEFT, padx=10)

        self.clear_button = ttk.Button(button_frame, text="清除输入", command=self.clear_input)
        self.clear_button.pack(side=tk.LEFT, padx=10)

        self.status_label = ttk.Label(root, text="状态：等待用户输入", font=("微软雅黑", 12), foreground="blue")
        self.status_label.pack(pady=5)

    def clear_input(self):
        self.text_input.delete("1.0", tk.END)
        self.status_label.config(text="状态：输入已清空", foreground="green")

    def start_simulation_thread(self):
        prompt = self.text_input.get("1.0", tk.END).strip()
        model_name = self.model_var.get()
        if not prompt:
            messagebox.showwarning("警告", "请输入模拟需求！")
            return

        self.run_button.config(state=tk.DISABLED)
        self.status_label.config(text="状态：模拟执行中，请耐心等待...", foreground="orange")
        threading.Thread(target=self.run_simulation, args=(prompt, model_name), daemon=True).start()

    def run_simulation(self, prompt, model_name):
        result = main.main_simulation(prompt, model_name)
        self.root.after(0, lambda: self.update_ui_after_run(result))

    def update_ui_after_run(self, result):
        messagebox.showinfo("执行结果", result)
        self.status_label.config(text="状态：任务已完成，请查看结果", foreground="blue")
        self.run_button.config(state=tk.NORMAL)

if __name__ == "__main__":
    root = tk.Tk()
    app = SimulationApp(root)
    root.mainloop()
