# Builds rooms of the 3D world:  python build.py living            (model, bake, export)
#                                python build.py living --look out.jpg [--fast]   (only render a still, to check the modelling)
import sys, os, importlib, time, json, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, sys.path[0] + '/rooms')
import w3
from materials import M
a = sys.argv[1:]; names = [x for i, x in enumerate(a) if not x.startswith('--') and not (i and a[i - 1] in ('--look', '--eye', '--at', '--fov', '--groups', '--size', '--samples', '--res'))]; opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
json.dump(M, open(os.path.join(w3.HERE, '../../src/world/materials.json'), 'w'), separators=(',', ':'))
for n in names:
    t = time.time(); w3.reset(n); mod = importlib.import_module(n); cfg = mod.build() or {}; print(n, 'modelled', f'{time.time() - t:.0f}s', flush=True)
    if '--look' in a:
        v = lambda k: tuple(float(x) for x in opt(k).split(',')) if k in a else None; w, h = (int(x) for x in opt('--res', '1000x558').split('x'))
        w3.preview(opt('--look'), w, h, int(opt('--samples', 20)), tuple(opt('--groups', 'day,sun,lamp').split(',')), v('--eye'), v('--at'), float(opt('--fov', 0)) or None); print('look', f'{time.time() - t:.0f}s'); continue
    w3.finish(); print('faces', sum(len(o.data.polygons) for o in w3.st.join.values()), {k: len(o.data.polygons) for k, o in w3.st.join.items()}, flush=True)
    size = int(opt('--size', cfg.get('size', 2048))); w3.unwrap(size) if ('', 'map') in w3.st.join else None; print('unwrapped', f'{time.time() - t:.0f}s', flush=True)
    w3.bake(size, int(opt('--samples', cfg.get('samples', 160))), cfg.get('layers')); w3.reflections(); w3.export()
    subprocess.run(['node', os.path.join(w3.HERE, 'pack.mjs'), f'/tmp/w3_{n}.glb', f'{w3.OUT}/{n}.glb'], check=True, cwd=os.environ.get('W3_NODE', w3.HERE)); print(n, 'done', f'{time.time() - t:.0f}s', flush=True)
