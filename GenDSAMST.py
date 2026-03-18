import numpy as np
from poetry import molgen
import pygamd

# 定义盒子尺寸
LL = [50, 50, 20]
z_mat = 1.1 - LL[2]/2

# 定义障碍物位置和尺寸
Cs = [[6-25, 8-25], [30-25, 8-25], [18-25, 40-25]]
Shs = [7, 5, 5]

def special_shape(xc, yc, rc, rc2, h, Lz, x, y, z):
    """定义圆锥台障碍物形状"""
    if z + Lz/2 >= h:
        return 0
    r = rc + (rc2 - rc)/h * (z + Lz/2)
    if (x - xc)**2 + (y - yc)**2 < r**2:
        return 1
    return 0

def special_shape2(z_mat, x, y, z):
    """定义底部垫层"""
    if z < z_mat:
        return 1
    return 0

def gen_cols(LL, Cs, Shs):
    """生成障碍物和垫层的MST内容"""
    Lx, Ly, Lz = LL
    dx = dy = dz = 0.5
    rc, rc2, h = Shs
    
    particles = []
    x_values = np.arange(-Lx/2, Lx/2, dx)
    y_values = np.arange(-Ly/2, Ly/2, dy)
    z_values = np.arange(-Lz/2, Lz/2, dz)
    
    for x in x_values:
        for y in y_values:
            for z in z_values:
                if special_shape2(z_mat, x, y, z) == 1:
                    particles.append([x, y, z, 'M'])
                for (xc, yc) in Cs:
                    if special_shape(xc, yc, rc, rc2, h, Lz, x, y, z) == 1:
                        particles.append([x, y, z, 'F'])
    
    # 生成MST文件内容
    mst_content = f"""mst_version 1.0
num_particles
{len(particles)}
timestep
0
dimension
3
box
{Lx} {Ly} {Lz}
position
"""
    for p in particles:
        mst_content += f"{p[0]} {p[1]} {p[2]}\n"
    
    mst_content += "type\n"
    for p in particles:
        mst_content += f"{p[3]}\n"
    
    return mst_content

print("开始生成障碍物MST文件...")
mst_BC = gen_cols(LL, Cs, Shs)
with open("special_shape_box.mst", "w") as f:
    f.write(mst_BC)
print("障碍物MST文件已保存: special_shape_box.mst")

print("开始生成二嵌段共聚物...")
mol1 = molgen.Molecule(10)
mol1.setParticleTypes("A,A,A,A,A,B,B,B,B,B")
mol1.setTopology("0-1,1-2,2-3,3-4,4-5,5-6,6-7,7-8,8-9")
mol1.setBondLength(0.75)
mol1.setMass(1.0)

gen = molgen.Generators(LL[0], LL[1], LL[2])
gen.addMolecule(mol1, 3500)
gen.outPutMST("diblock")
print("二嵌段共聚物MST文件已保存: diblock.mst")

print("开始过滤与障碍物重叠的分子...")
diblock_mst = pygamd.snapshot.read("diblock.mst")
diblock_positions = diblock_mst.data.position
diblock_types = diblock_mst.data.type
block_size = 10

filtered_positions = []
filtered_types = []

i = 0
while i < len(diblock_positions):
    overlapping = False
    for j in range(block_size):
        x, y, z = diblock_positions[i + j]
        for (xc, yc) in Cs:
            if special_shape(xc, yc, Shs[0], Shs[1], Shs[2], LL[2], x, y, z) == 1 or special_shape2(z_mat, x, y, z) == 1:
                overlapping = True
                break
        if overlapping:
            break
    if not overlapping:
        for j in range(block_size):
            filtered_positions.append(diblock_positions[i + j])
            filtered_types.append(diblock_types[i + j])
    i += block_size

print(f"过滤后剩余分子数: {len(filtered_positions)}")

diblock_mst.data.position = filtered_positions
diblock_mst.data.type = filtered_types
diblock_mst.npa = len(filtered_positions)

print("开始合并所有粒子...")
boundary_mst = pygamd.snapshot.read("special_shape_box.mst")
combined_positions = np.concatenate((diblock_mst.data.position, boundary_mst.data.position))
combined_types = np.concatenate((diblock_mst.data.type, boundary_mst.data.type))

combined_mst_content = f"""mst_version 1.0
num_particles
{len(combined_positions)}
timestep
0
dimension
3
box
{LL[0]} {LL[1]} {LL[2]}
position
"""

for p in combined_positions:
    combined_mst_content += f"{p[0]} {p[1]} {p[2]}\n"
combined_mst_content += "type\n"
combined_mst_content += "\n".join(combined_types)
combined_mst_content += "\n"
combined_mst_content += "mass\n"
for i in range(len(diblock_mst.data.position)):
    combined_mst_content += f"1\n"
for i in range(len(boundary_mst.data.position)):
    combined_mst_content += f"100000000\n"
combined_mst_content += "\n"
combined_mst_content += "bond\n"
Init_No_diblock = 0
for p in diblock_mst.data.bond:
    combined_mst_content += f"{p[0]} {p[1]+Init_No_diblock} {p[2]+Init_No_diblock}\n"

with open("DSA_SIM.mst", "w") as f:
    f.write(combined_mst_content)
print("最终MST文件已保存: DSA_SIM.mst")
print(f"总粒子数: {len(combined_positions)}")