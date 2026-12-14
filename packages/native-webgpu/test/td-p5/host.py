"""Optional final check in a separate TD process using a temporary project."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

root = Path(__file__).resolve().parents[2]
tools = Path('/Applications/TouchDesigner.app/Contents/MacOS')
compiler = root.parents[1] / 'tools/td-native-build/target/release/avtools-build'
plugin = Path((root / 'build/td-plugin-path.txt').read_text().strip())
report = root / 'build/td-p5-check/host.json'
report.parent.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory(dir=report.parent) as tmp:
    folder = Path(tmp)
    project = folder / 'td-typescript'
    project.mkdir()
    subprocess.run([compiler, 'init', project], check=True, capture_output=True)
    examples = project / 'builtin-examples/TOP'
    # The three dependency comes from this package's regular npm installation.
    (project / 'node_modules').symlink_to(root / 'node_modules', target_is_directory=True)
    fixture = folder / 'P5Probe.toe'
    shutil.copy2(root / 'native/td/example/Sketch.toe', fixture)
    subprocess.run([tools / 'toeexpand', fixture], cwd=folder, capture_output=True)
    bootstrap = folder / 'P5Probe.toe.dir/project1/bootstrap.text'
    header = bootstrap.read_bytes()[:23]
    body = f'''
def onStart():
    comp = op('/project1/avtools_sketch_example')
    comp.par.Pluginpath = {str(plugin)!r}
    for name, path in [('sketch1', {str(examples / "layers.ts")!r}), ('sketch2', {str(examples / "three.ts")!r})]:
        node = comp.op(name)
        node.cook(force=True)
        node.par.Samecook = True
        node.par.Width = 320
        node.par.Height = 180
        node.par.Typescript = path
        node.cook(force=True)
'''.encode()
    bootstrap.write_bytes(header + len(body).to_bytes(4, 'big') + body)
    fixture.unlink()
    subprocess.run([tools / 'toecollapse', str(fixture)+'.toc'], cwd=folder, capture_output=True)
    subprocess.run([sys.executable, root / 'scripts/td-smoke-test.py', fixture,
                    '--seconds', '10', '--timeout', '70', '--out', report], check=True)
    data = json.loads(report.read_text())
    assert not data.get('startError') and not data.get('reportError'), data
    nodes = {node['path'].split('/')[-1]: node for node in data['operators']}
    assert set(nodes) == {'sketch1', 'sketch2'}, nodes
    for node in nodes.values():
        assert Path(node['plugin']).resolve() == plugin.resolve(), node
        assert not node['errors'] and node['size'] == [320, 180], node
        assert node['channels']['r']['max'] - node['channels']['r']['min'] > 0.1, node
    layers = nodes['sketch1']
    assert max(abs(a-b) for a,b in zip(layers['centerRGBA'], [0,0,128/255,1])) < 0.02, layers
    assert layers['channels']['g']['max'] > 0.8, layers
    print('PASS: p5 + Canvas2D layers and Three.js in TouchDesigner')
