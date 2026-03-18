import numpy as np
import pygamd

def mst_write(mst, filename, step):
    """将当前快照写入MST文件"""
    mst_content = f"""mst_version 1.0
num_particles
{len(mst.pos)}
timestep
{step}
dimension
3
box
{mst.data.box[0]} {mst.data.box[1]} {mst.data.box[2]}
position
"""
    for p in mst.pos:
        mst_content += f"{p[0]} {p[1]} {p[2]}\n"
    mst_content += "type\n"
    mst_content += "\n".join(mst.data.type)
    with open(filename, "w") as f:
        f.write(mst_content)

print("开始读取MST文件...")
mst = pygamd.snapshot.read("DSA_SIM.mst")
print(f"读取完成，总粒子数: {len(mst.pos)}")

print("创建模拟应用程序...")
app = pygamd.application.dynamics(info=mst, dt=0.02)

print("设置DPD力场参数...")
fn = pygamd.force.dpd(info=mst, rcut=1.0)
fn.setParams(type_i="A", type_j="A", alpha=25.0, sigma=3.0)
fn.setParams(type_i="B", type_j="B", alpha=25.0, sigma=3.0)
fn.setParams(type_i="F", type_j="F", alpha=25.0, sigma=3.0)
fn.setParams(type_i="M", type_j="M", alpha=25.0, sigma=3.0)
fn.setParams(type_i="A", type_j="B", alpha=40.0, sigma=3.0)
fn.setParams(type_i="A", type_j="M", alpha=40.0, sigma=3.0)
fn.setParams(type_i="B", type_j="M", alpha=40.0, sigma=3.0)
fn.setParams(type_i="F", type_j="M", alpha=40.0, sigma=3.0)
fn.setParams(type_i="B", type_j="F", alpha=40.0, sigma=3.0)
fn.setParams(type_i="A", type_j="F", alpha=25.0, sigma=3.0)
app.add(fn)

print("设置键合力场...")
fb = pygamd.force.bond(info=mst, func='harmonic')
fb.setParams(bond_type='A-A', param=[4.0, 0.0])
fb.setParams(bond_type='A-B', param=[4.0, 0.0])
fb.setParams(bond_type='B-B', param=[4.0, 0.0])
app.add(fb)

print("设置积分器...")
gw = pygamd.integration.gwvv(info=mst, group=['A','B'])
app.add(gw)

print("设置数据输出...")
dm = pygamd.dump.mst(info=mst, group=['A', 'B', 'F', 'M'], file='p.mst', period=10000)
app.add(dm)

di = pygamd.dump.data(info=mst, group='all', file='data.log', period=100)
app.add(di)

print("开始模拟运行...")
num_steps = 100 * 10001
steps_per_run = 10000

for step in range(0, num_steps, steps_per_run):
    print(f"运行步骤 {step} 到 {step+steps_per_run}...")
    app.run(steps_per_run)
    mst_write(mst, f'p{step}.mst', step)
    print(f'p{step}.mst 已保存')

print("模拟完成！")