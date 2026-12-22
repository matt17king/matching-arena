// Shrinks an exported room: light kept per corner goes to bytes, everything else is quantised and compressed (meshopt).
// Needs @gltf-transform/core, /functions, /extensions and meshoptimizer (installed beside this file, or point W3_NODE at them).
import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url'; import { statSync } from 'node:fs';
const req = createRequire(process.cwd() + '/x.js'), get = async n => import(pathToFileURL(req.resolve(n)).href);
const { NodeIO, Accessor } = await get('@gltf-transform/core'), { ALL_EXTENSIONS, EXTMeshoptCompression } = await get('@gltf-transform/extensions'), { quantize, reorder, weld, dedup, prune } = await get('@gltf-transform/functions'), { MeshoptEncoder, MeshoptDecoder } = await get('meshoptimizer');
await MeshoptEncoder.ready; const [, , src, dst] = process.argv, io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(src);
const uvs = new Set(); let reach = 1;   // texture coordinates run past 0..1, so they are squeezed into it and the page multiplies them back
for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
  if (m.getName().endsWith('|none') || p.getAttribute('_DAY') || p.getAttribute('_LAMP')) p.setAttribute('TEXCOORD_1', null);
  const uv = p.getAttribute('TEXCOORD_0'); if (uv && !uvs.has(uv)) { uvs.add(uv); for (const v of uv.getArray()) reach = Math.max(reach, Math.abs(v)); }
  for (const s of p.listSemantics()) {
    if (/^_(DAY|LAMP)$/.test(s)) { // light kept per corner: already square-rooted, so a byte is enough
      const a = p.getAttribute(s), n = a.getCount(), from = a.getArray(), k = a.getElementSize(), f = from instanceof Float32Array ? 255 : from instanceof Uint16Array ? 255 / 65535 : 1, d = new Uint8Array(n * 4).fill(255);
      for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) d[i * 4 + c] = Math.min(255, Math.max(0, Math.round(from[i * k + c] * f)));
      p.setAttribute(s, doc.createAccessor().setType(Accessor.Type.VEC4).setArray(d).setNormalized(true));
    } else if (/^(COLOR|_)/.test(s)) p.setAttribute(s, null);
  }
}
reach = 2 ** Math.ceil(Math.log2(reach)); for (const uv of uvs) { const f = uv.getArray(), q = new Uint16Array(f.length); for (let i = 0; i < f.length; i++) q[i] = Math.round((f[i] / reach * .5 + .5) * 65535); uv.setArray(q).setNormalized(true); }
doc.getRoot().getAsset().extras = { uv: reach };
await doc.transform(dedup({ propertyTypes: ['Accessor', 'Mesh'] }), weld(), prune({ keepAttributes: true, keepLeaves: true }), reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 16, quantizationVolume: 'mesh', pattern: /^(POSITION|NORMAL|TEXCOORD)/ }));
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
await io.write(dst, doc); console.log('packed', (statSync(src).size / 1e6).toFixed(1), 'MB ->', (statSync(dst).size / 1e6).toFixed(2), 'MB');
