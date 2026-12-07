# Milestone 4, automated part (no pen needed): parameters, Info CHOP, and the
# shared hook's reference count across two instances. Writes m4_params_result.json
# and quits TD. Run through make_fixture_toe.ps1 with -QuitAfterFrames 0.
FIXTURE = 'm4_params'
exec(open(r'C:\Users\avnee\avTools\packages\td-pen-chop\test\_common.py').read(), globals())

a, a_ichop, a_idat = new_pen_chop('pen_a', 0)
b, b_ichop, b_idat = new_pen_chop('pen_b', 200, Normalizetilt=True, Holdlastvalue=True)

_m4 = {'steps': [], 'checks': {}}


def _snap(label):
	ia = chans(a_ichop)
	_m4['steps'].append({
		'step': label,
		'a': chans(a) if a.valid else None,
		'b': chans(b) if b.valid else None,
		'a_info': ia,
		'a_infodat': info_rows(a_idat),
	})
	return ia


def _check(name, ok):
	_m4['checks'][name] = bool(ok)


# Each step sets parameters, then the next step (10 frames later) reads them.
def _s0():
	ia = _snap('both active')
	_check('both hookok', _m4['steps'][-1]['a']['hookok'] == 1 and _m4['steps'][-1]['b']['hookok'] == 1)
	_check('refcount 2', ia.get('refcount') == 2)
	_check('samethread', ia.get('samethread') == 1)
	_check('par names', all(hasattr(a.par, n) for n in ('Active', 'Normalizetilt', 'Holdlastvalue')))
	a.par.Active = False
	run('args[0]()', _s1, delayFrames=10)


def _s1():
	ia = _snap('a inactive')
	st = _m4['steps'][-1]
	_check('a off: a hookok 0', st['a']['hookok'] == 0)
	_check('a off: b keeps hook', st['b']['hookok'] == 1)
	_check('a off: refcount 1', ia.get('refcount') == 1)
	_check('a off: pen channels zero', all(st['a'][k] == 0 for k in ('pressure', 'tiltx', 'tilty', 'down', 'inrange')))
	b.par.Active = False
	run('args[0]()', _s2, delayFrames=10)


def _s2():
	ia = _snap('both inactive')
	st = _m4['steps'][-1]
	_check('both off: hook removed', st['a']['hookok'] == 0 and st['b']['hookok'] == 0)
	_check('both off: refcount 0', ia.get('refcount') == 0)
	_check('both off: hook_thread 0', st['a_infodat'].get('hook_thread') == '0')
	a.par.Active = True
	b.par.Active = True
	run('args[0]()', _s3, delayFrames=10)


def _s3():
	ia = _snap('both reactivated')
	st = _m4['steps'][-1]
	_check('reactivated: hookok', st['a']['hookok'] == 1 and st['b']['hookok'] == 1)
	_check('reactivated: refcount 2', ia.get('refcount') == 2)
	b.destroy()
	run('args[0]()', _s4, delayFrames=10)


def _s4():
	ia = _snap('b deleted')
	st = _m4['steps'][-1]
	_check('b deleted: refcount 1', ia.get('refcount') == 1)
	_check('b deleted: a keeps hook', st['a']['hookok'] == 1)
	_m4['info_chop_channels'] = list(chans(a_ichop).keys())
	_m4['channels'] = list(st['a'].keys())
	_m4['warnings'] = a.warnings()
	_m4['errors'] = a.errors()
	_m4['passed'] = all(_m4['checks'].values())
	write_result(_m4)
	project.quit(force=True)


run('args[0]()', _s0, delayFrames=30)
