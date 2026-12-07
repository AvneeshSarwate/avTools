# Milestones 2-3 fixture: needs a person drawing with the pen in the TD window.
# Waits up to WAIT_SEC for the first pen-down, then records `pressure` and
# `down` every frame until DOWN_SEC of pen contact has accumulated or
# RECORD_SEC has passed, writes m23_result.json next to this script and quits
# TD. Run through make_fixture_toe.ps1 with -QuitAfterFrames 0.
import json
import os
import shutil
import time

REPO_PKG = r'C:\Users\avnee\avTools\packages\td-pen-chop'
SRC_DLL = os.path.join(REPO_PKG, 'build', 'Release', 'PenInputCHOP.dll')
OUT = os.path.join(REPO_PKG, 'test', 'm23_result.json')
WAIT_SEC = 180
RECORD_SEC = 120
DOWN_SEC = 10

load_dir = os.path.join(REPO_PKG, 'build', 'td-load')
os.makedirs(load_dir, exist_ok=True)
dll = os.path.join(load_dir, 'PenInputCHOP_%d.dll' % int(time.time()))
shutil.copyfile(SRC_DLL, dll)

base = op('/project1') or op('/')
for name in ('pen_m23', 'pen_m23_info'):
	if base.op(name):
		base.op(name).destroy()

chop = base.create(cplusplusCHOP, 'pen_m23')
chop.par.plugin = dll
chop.nodeX, chop.nodeY = 0, -400
chop.viewer = True

info = base.create(infoDAT, 'pen_m23_info')
info.par.op = chop.path
info.nodeX, info.nodeY = 200, -400

_m23 = {'start': time.perf_counter(), 'rec_start': None, 'samples': [], 'down_sec': 0.0, 'last': None}


def _m23_finish(reason):
	samples = _m23['samples']
	down_p = [p for (_, p, d) in samples if d >= 0.5]
	lifts = lifts_zero = strokes = 0
	pressure_while_up = 0
	max_jump = 0.0
	for i, (_, p, d) in enumerate(samples):
		if d < 0.5 and p > 0:
			pressure_while_up += 1
		if i == 0:
			continue
		pp, pd = samples[i - 1][1], samples[i - 1][2]
		if pd < 0.5 <= d:
			strokes += 1
		if pd >= 0.5 > d:
			lifts += 1
			lifts_zero += 1 if p == 0 else 0
		if pd >= 0.5 and d >= 0.5:
			max_jump = max(max_jump, abs(p - pp))
	info_rows = {row[0].val: row[1].val for row in info.rows()}
	data = {
		'reason': reason,
		'record_sec': (time.perf_counter() - _m23['rec_start']) if _m23['rec_start'] else 0,
		'down_sec': _m23['down_sec'],
		'frames': len(samples),
		'frames_down': len(down_p),
		'strokes': strokes,
		'lifts': lifts,
		'lifts_with_zero_pressure': lifts_zero,
		'frames_pressure_while_up': pressure_while_up,
		'max_pressure': max(down_p) if down_p else 0,
		'min_pressure_down': min(down_p) if down_p else 0,
		'distinct_frame_pressures_down': len(set(down_p)),
		'max_frame_jump_down': max_jump,
		'info': info_rows,
		'warnings': chop.warnings(),
		'errors': chop.errors(),
		'samples': [[round(t, 4), round(p, 5), int(d)] for (t, p, d) in samples],
	}
	with open(OUT, 'w') as f:
		json.dump(data, f, indent=1)
	project.quit(force=True)


def _m23_tick():
	now = time.perf_counter()
	p = chop['pressure'].eval()
	d = chop['down'].eval()
	if _m23['rec_start'] is None:
		if d >= 0.5:
			_m23['rec_start'] = now
		elif now - _m23['start'] > WAIT_SEC:
			_m23_finish('no pen-down within %d s' % WAIT_SEC)
			return
	if _m23['rec_start'] is not None:
		_m23['samples'].append((now - _m23['rec_start'], p, d))
		if d >= 0.5 and _m23['last'] is not None:
			_m23['down_sec'] += now - _m23['last']
		_m23['last'] = now
		if _m23['down_sec'] >= DOWN_SEC:
			_m23_finish('recorded %d s of contact' % DOWN_SEC)
			return
		if now - _m23['rec_start'] > RECORD_SEC:
			_m23_finish('recording window of %d s ended' % RECORD_SEC)
			return
	run('args[0]()', _m23_tick, delayFrames=1)


run('args[0]()', _m23_tick, delayFrames=30)
