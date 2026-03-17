import numpy as np
from poetry import molgen
import pygamd

"""
special_shape is used to define the matress at the bottom. The matress is represented by a number of atoms (M).
special_shape2 is used to define a type of obstacle (the Frustum of a cone).
You can also add your obstacle shape using special_shapei
NOTE:
(i) all special_shape should be represented using some atoms. You can use 'F','G'...
(ii) You should ensure that all other added molecules cannot enter this obstacles
"""

# obstacles' (xc,yc)'s
Cs = [[6-25, 8-25], [30-25, 8-25],[18-25,40-25]]

Shs=[7,5,5] # [r1,r2,h] r1: bottom radius; r2:upper radius; h: height of the Frustum of a cone

LL=[50,50,20] # box size
z_mat = 1.1-LL[2]/2 # z<z_mat is the matress

"""
unless you are asked to remove the matress, please keep the matress specified by special_shape.
"""

def special_shape(xc, yc,rc,rc2,h,Lz, x, y, z):
    if z + Lz / 2 >= h:
        return 0
    r = rc + (rc2 - rc) / h * (z + Lz / 2)
    if (x - xc) ** 2 + (y - yc) ** 2 < r ** 2:
        return 1
    return 0

def special_shape2(z_mat, x, y, z):
    if z<z_mat:
        return 1
    return 0


def gen_cols(LL,Cs,Shs):
    Lx=LL[0];Ly=LL[1];Lz=LL[2]
    dx = dy = dz = 0.5
    rc = Shs[0]
    rc2 = Shs[1]
    h = Shs[2]
     # example positions for protrusions

    particles = []
    x_values = np.arange(-Lx/2, Lx/2, dx)
    y_values = np.arange(-Ly/2, Ly/2, dy)
    z_values = np.arange(-Lz/2, Lz/2, dz)
    for x in x_values:
        for y in y_values:
            for z in z_values:
                if special_shape2(z_mat, x, y, z)==1:
                    particles.append([x,y,z,'M'])
                for (xc, yc) in Cs:
                    if special_shape(xc, yc,rc,rc2,h,Lz,x, y, z) == 1:
                        particles.append([x, y, z, 'F'])
    # Generating the MST file content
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
        mst_content += f"{p[3]} \n"
    return mst_content


mst_BC=gen_cols(LL,Cs,Shs)
# Save the MST content to a file
with open("special_shape_box.mst", "w") as f:
    f.write(mst_BC)


mol1=molgen.Molecule(10)#particle number
mol1.setParticleTypes("A,A,A,A,A,B,B,B,B,B")#type
mol1.setTopology("0-1,1-2,2-3,3-4,4-5,5-6,6-7,7-8,8-9")#topology
mol1.setBondLength(0.75)#bond length
mol1.setMass(1.0)#mass

gen=molgen.Generators(LL[0],LL[1],LL[2]) # box size in x, y, and z direction
gen.addMolecule(mol1,3500)#molecule, the number of molecules
gen.outPutMST("diblock") #file name
# 删除与凸起边界重叠的二嵌段共聚物
filtered_positions = []
filtered_types = []

# 读取生成的二嵌段共聚物
diblock_mst = pygamd.snapshot.read("diblock.mst")

diblock_positions = diblock_mst.data.position
diblock_types=diblock_mst.data.type
block_size = 10  # 一个二嵌段共聚物的分子数

"""
Below codes are used to ensure that other atoms, polymers will not enter those obstacles
"""

i = 0
while i < len(diblock_positions):
    overlapping = False
    for j in range(block_size):
        x, y, z = diblock_positions[i + j]
        for (xc, yc) in Cs:
            if special_shape(xc, yc, Shs[0], Shs[1], Shs[2],LL[2], x, y, z) == 1 or special_shape2(z_mat, x, y, z)==1:
                overlapping = True
                break
        if overlapping:
            break
    if not overlapping:
        for j in range(block_size):
            filtered_positions.append(diblock_positions[i + j])
            filtered_types.append(diblock_types[i + j])
    i += block_size

# 更新 diblock_mst
diblock_mst.data.position = filtered_positions
diblock_mst.data.type = filtered_types
diblock_mst.npa = len(filtered_positions)


boundary_mst = pygamd.snapshot.read("special_shape_box.mst")
"""
when concatenate positions and types, boundary_mst (obstacles) should be placed at the end.
"""
combined_positions = np.concatenate((diblock_mst.data.position,boundary_mst.data.position))
combined_types = np.concatenate((diblock_mst.data.type,boundary_mst.data.type ))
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
combined_mst_content +='\n'
combined_mst_content += "mass\n"
for i in range(len(diblock_mst.data.position)):
    combined_mst_content += f"{1} \n"
for i in range(len(boundary_mst.data.position)):
    combined_mst_content += f"{100000000} \n"
combined_mst_content +='\n'
combined_mst_content += "bond\n"
Init_No_diblock = 0
for p in diblock_mst.data.bond:
    combined_mst_content += f"{p[0]} {p[1]+Init_No_diblock} {p[2]+Init_No_diblock}\n"
"""
If more other atoms, molecules or polymers(diblock,homopoly,other copoly) are presented,
you should be careful about the atom labelling. the following example is about how to add more bonds
if a polymer CCCC is added
Init_No_CCCC = Init_No_diblock+len(diblock_mst.data.position)
for p in cccc_mst.data.bond:
    combined_mst_content += f"{p[0]} {p[1]+Init_No_cccc} {p[2]+Init_No_cccc}\n"
"""


# 保存合并后的 MST 文件
with open("DSA_SIM.mst", "w") as f:
    f.write(combined_mst_content)
