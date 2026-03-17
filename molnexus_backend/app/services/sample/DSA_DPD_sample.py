import numpy as np
import pygamd
from numba import cuda


def mst_write(mst,filename):
    mst_content = f"""mst_version 1.0
    num_particles
    {len(mst.pos)}
    timestep
    {num_steps}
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


# 读取合并后的 MST 文件
mst = pygamd.snapshot.read("DSA_SIM.mst")

# 创建应用程序
app = pygamd.application.dynamics(info=mst, dt=0.02)

# 添加力场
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
fb = pygamd.force.bond(info=mst, func='harmonic')
fb.setParams(bond_type = 'A-A', param=[4.0, 0.0])# param=[k, r0]
fb.setParams(bond_type = 'A-B', param=[4.0, 0.0])# param=[k, r0]
fb.setParams(bond_type = 'B-B', param=[4.0, 0.0])# param=[k, r0]
app.add(fb)
# 添加恒温器
gw = pygamd.integration.gwvv(info=mst, group=['A','B'])
app.add(gw)

# 添加数据输出模块
dm = pygamd.dump.mst(info=mst, group=['A', 'B','F','M'], file='p.mst', period=10000)
app.add(dm)

di = pygamd.dump.data(info=mst, group='all', file='data.log', period=100)
app.add(di)

# 设置 F 和 M 分子的初始位置和索引
positions = mst.data.position
initial_positions = positions.copy()
f_indices = np.array([i for i, t in enumerate(mst.data.type) if t in ['F', 'M']])


# 运行模拟并定期复原 F 和 M 分子位置
num_steps = 100*10001
steps_per_run = 10000

for step in range(0, num_steps, steps_per_run):
    app.run(steps_per_run)
    mst_write(mst,'p'+str(step)+'.mst')
    print('p'+str(step)+'.mst'+' saved')
