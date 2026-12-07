# Shared setup for the TouchDesigner fixtures; exec'd into a fixture's globals
# after it sets FIXTURE (the result name). Defines REPO_PKG, OUT, new_pen_chop().
import json
import os
import shutil
import time

REPO_PKG = r'C:\Users\avnee\avTools\packages\td-pen-chop'
OUT = os.path.join(REPO_PKG, 'test', FIXTURE + '_result.json')

# Copy to a unique name: TD keeps a loaded DLL locked, which would block rebuilds.
_load_dir = os.path.join(REPO_PKG, 'build', 'td-load')
os.makedirs(_load_dir, exist_ok=True)
DLL = os.path.join(_load_dir, 'PenInputCHOP_%d.dll' % int(time.time() * 1000))
shutil.copyfile(os.path.join(REPO_PKG, 'build', 'Release', 'PenInputCHOP.dll'), DLL)

BASE = op('/project1') or op('/')


def new_pen_chop(name, x, **pars):
	"""A CPlusPlus CHOP running the plugin, plus an Info CHOP and Info DAT on it."""
	for n in (name, name + '_infochop', name + '_infodat'):
		if BASE.op(n):
			BASE.op(n).destroy()
	chop = BASE.create(cplusplusCHOP, name)
	chop.par.plugin = DLL
	chop.nodeX, chop.nodeY = x, -400
	chop.viewer = True
	chop.cook(force=True)
	for k, v in pars.items():
		setattr(chop.par, k, v)
	ichop = BASE.create(infoCHOP, name + '_infochop')
	ichop.par.op = chop.path
	ichop.nodeX, ichop.nodeY = x, -550
	idat = BASE.create(infoDAT, name + '_infodat')
	idat.par.op = chop.path
	idat.nodeX, idat.nodeY = x, -700
	return chop, ichop, idat


def chans(chop):
	chop.cook(force=True)
	return {c.name: c.eval() for c in chop.chans()}


def info_rows(idat):
	idat.cook(force=True)
	return {row[0].val: row[1].val for row in idat.rows() if not row[0].val.startswith('window_')}


def write_result(data):
	with open(OUT, 'w') as f:
		json.dump(data, f, indent=1)
