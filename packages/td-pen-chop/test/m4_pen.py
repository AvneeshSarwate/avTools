# Milestone 4, pen part: needs a person using the pen in the TD window.
# Two instances: A with defaults, B with Normalize Tilt and Hold Last Value on.
# Recording starts when the pen first comes into range and stops after
# INRANGE_SEC of in-range time or RECORD_SEC overall. Writes m4_pen_result.json
# and quits TD. Run through make_fixture_toe.ps1 with -QuitAfterFrames 0.
import time

# A wrapper fixture can set FIXTURE_NAME and INRANGE_SEC_OVERRIDE before exec'ing this.
FIXTURE = globals().get('FIXTURE_NAME', 'm4_pen')
exec(open(r'C:\Users\avnee\avTools\packages\td-pen-chop\test\_common.py').read(), globals())

WAIT_SEC = 180
RECORD_SEC = 180
INRANGE_SEC = globals().get('INRANGE_SEC_OVERRIDE', 30)

a, a_ichop, a_idat = new_pen_chop('pen_a', 0)
b, b_ichop, b_idat = new_pen_chop('pen_b', 200, Normalizetilt=True, Holdlastvalue=True)

A_KEYS = ('pressure', 'tiltx', 'tilty', 'rotation', 'down', 'inrange', 'barrel', 'eraser', 'screenx', 'screeny')
_m4 = {'start': time.perf_counter(), 'rec_start': None, 'last': None, 'inrange_sec': 0.0, 'rows': []}


def _rng(vals):
	return [min(vals), max(vals)] if vals else None


def _finish(reason):
	rows = _m4['rows']
	col = {k: [r[k] for r in rows] for k in rows[0]} if rows else {}
	inr = [r for r in rows if r['inrange'] >= 0.5]
	hover = [r for r in inr if r['down'] < 0.5]
	down = [r for r in rows if r['down'] >= 0.5]

	def transitions(key, frm, to):
		return sum(1 for i in range(1, len(rows)) if (rows[i - 1][key] >= 0.5) == frm and (rows[i][key] >= 0.5) == to)

	# Normalize Tilt: B reads the same shared state in the same frame.
	norm_err = max((abs(r['b_tiltx'] - r['tiltx'] / 90.0) for r in rows), default=0)
	# Hold Last Value: while down B equals A; after a lift B keeps a nonzero value.
	hold_down_err = max((abs(r['b_pressure'] - r['pressure']) for r in down), default=0)
	after_lift = []
	seen_down = False
	for r in rows:
		seen_down = seen_down or r['down'] >= 0.5
		if seen_down and r['down'] < 0.5:
			after_lift.append(r['b_pressure'])
	data = {
		'reason': reason,
		'record_sec': (time.perf_counter() - _m4['rec_start']) if _m4['rec_start'] else 0,
		'inrange_sec': _m4['inrange_sec'],
		'frames': len(rows),
		'frames_inrange': len(inr),
		'frames_hover': len(hover),
		'frames_down': len(down),
		'enter_range': transitions('inrange', False, True),
		'leave_range': transitions('inrange', True, False),
		'strokes': transitions('down', False, True),
		'tiltx_range': _rng([r['tiltx'] for r in inr]),
		'tilty_range': _rng([r['tilty'] for r in inr]),
		'tilt_while_hover_nonzero': sum(1 for r in hover if r['tiltx'] != 0 or r['tilty'] != 0),
		'rotation_range': _rng([r['rotation'] for r in inr]),
		'frames_barrel': sum(1 for r in rows if r['barrel'] >= 0.5),
		'barrel_presses': transitions('barrel', False, True),
		'frames_eraser': sum(1 for r in rows if r['eraser'] >= 0.5),
		'eraser_uses': transitions('eraser', False, True),
		'frames_eraser_down': sum(1 for r in down if r['eraser'] >= 0.5),
		'screenx_range': _rng([r['screenx'] for r in inr]),
		'screeny_range': _rng([r['screeny'] for r in inr]),
		'frames_out_of_range_nonzero': sum(1 for r in rows if r['inrange'] < 0.5 and (r['pressure'] or r['down'] or r['barrel'] or r['eraser'])),
		'normalize_max_err': norm_err,
		'hold_while_down_max_err': hold_down_err,
		'hold_after_lift_frames': len(after_lift),
		'hold_after_lift_zero_frames': sum(1 for v in after_lift if v == 0),
		'a_info': chans(a_ichop),
		'a_infodat': info_rows(a_idat),
		'warnings': a.warnings(),
		'errors': a.errors(),
		'rows': [[round(r['t'], 3)] + [round(r[k], 4) for k in A_KEYS] + [round(r['b_pressure'], 4), round(r['b_tiltx'], 4)] for r in rows],
		'row_keys': ['t'] + list(A_KEYS) + ['b_pressure', 'b_tiltx'],
	}
	write_result(data)
	project.quit(force=True)


def _tick():
	now = time.perf_counter()
	va = chans(a)
	vb = chans(b)
	if _m4['rec_start'] is None:
		if va['inrange'] >= 0.5:
			_m4['rec_start'] = now
		elif now - _m4['start'] > WAIT_SEC:
			_m4['rec_start'] = now
			_finish('pen never came into range within %d s' % WAIT_SEC)
			return
	if _m4['rec_start'] is not None:
		row = {k: va[k] for k in A_KEYS}
		row.update(t=now - _m4['rec_start'], b_pressure=vb['pressure'], b_tiltx=vb['tiltx'])
		_m4['rows'].append(row)
		if va['inrange'] >= 0.5 and _m4['last'] is not None:
			_m4['inrange_sec'] += now - _m4['last']
		_m4['last'] = now
		if _m4['inrange_sec'] >= INRANGE_SEC:
			_finish('recorded %d s in range' % INRANGE_SEC)
			return
		if now - _m4['rec_start'] > RECORD_SEC:
			_finish('recording window of %d s ended' % RECORD_SEC)
			return
	run('args[0]()', _tick, delayFrames=1)


run('args[0]()', _tick, delayFrames=30)
