# Milestone 1 fixture. Run inside TouchDesigner (textport):
#   exec(open(r'<repo>/packages/td-pen-chop/test/m1_thread_check.py').read())
# Creates a CPlusPlus CHOP with PenInputCHOP.dll and an Info DAT on it, waits
# for frames to cook, then writes channel values, warnings and the Info DAT to
# m1_result.json next to this script. Delete the created ops afterwards.
import json
import os
import shutil
import time

REPO_PKG = r'C:\Users\avnee\avTools\packages\td-pen-chop'
SRC_DLL = os.path.join(REPO_PKG, 'build', 'Release', 'PenInputCHOP.dll')
OUT = os.path.join(REPO_PKG, 'test', 'm1_result.json')

# Copy to a unique name: TD keeps a loaded DLL locked, which would block rebuilds.
load_dir = os.path.join(REPO_PKG, 'build', 'td-load')
os.makedirs(load_dir, exist_ok=True)
dll = os.path.join(load_dir, 'PenInputCHOP_%d.dll' % int(time.time()))
shutil.copyfile(SRC_DLL, dll)

base = op('/project1') or op('/')
for name in ('pen_m1', 'pen_m1_info'):
	if base.op(name):
		base.op(name).destroy()

chop = base.create(cplusplusCHOP, 'pen_m1')
chop.par.plugin = dll
chop.nodeX, chop.nodeY = 0, -400
chop.viewer = True

info = base.create(infoDAT, 'pen_m1_info')
info.par.op = chop.path
info.nodeX, info.nodeY = 200, -400

def _pen_m1_report():
	data = {
		'dll': dll,
		'chans': {c.name: c.eval() for c in chop.chans()},
		'warnings': chop.warnings(),
		'errors': chop.errors(),
		'info': [[cell.val for cell in row] for row in info.rows()],
		'frame': absTime.frame,
	}
	with open(OUT, 'w') as f:
		json.dump(data, f, indent=1)
	print('pen_m1 wrote', OUT)

run('args[0]()', _pen_m1_report, delayFrames=180)
print('pen_m1 created; report in 180 frames')
