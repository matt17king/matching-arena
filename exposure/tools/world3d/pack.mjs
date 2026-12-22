// Shrinks a built room for the web. node pack.mjs <built folder> <destination folder> <name>   (W3 names the folder with the tools)
import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url'; import fs from 'node:fs'; import path from 'node:path';
const [, , src, dst, name] = process.argv, req = createRequire(path.join(process.env.W3, 'node_modules/@gltf-transform/cli/package.json'));
const get = async m => import(pathToFileURL(req.resolve(m)));
const { NodeIO } = await get('@gltf-transform/core'), { ALL_EXTENSIONS } = await get('@gltf-transform/extensions'), F = await get('@gltf-transform/functions'), { MeshoptEncoder, MeshoptDecoder } = await get('meshoptimizer'), sharp = (await get('sharp')).default;
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder }), doc = await io.read(path.join(src, 'room.glb'));
const mine = new Set(fs.readdirSync(path.join(process.env.W3, 'tx')).map(f => f.replace(/\.jpg$/, ''))), big = JSON.parse(fs.readFileSync(path.join(src, 'room.json'))).sharp || [];
await doc.transform(F.dedup(), F.prune({ keepAttributes: true, keepLeaves: true, keepSolidTextures: true }));
// the world's own surfaces stay sharp; textures on small bought-in things are cut to the size they are seen at
for (const t of doc.getRoot().listTextures()) {
  const n = t.getName() || '', slots = F.listTextureSlots(t), data = slots.some(s => /normal|Rough|occlusion/i.test(s)) && !slots.some(s => /baseColor|emissive/i.test(s)), own = mine.has(n), hero = big.some(b => (t.getURI() + n).includes(b));
  const size = own ? (data ? 768 : 1024) : hero ? 1024 : data ? 256 : 512, im = sharp(t.getImage()), meta = await im.metadata();
  t.setImage(await im.resize({ width: size, height: size, fit: 'inside', withoutEnlargement: true }).webp({ quality: data ? 78 : 84, alphaQuality: 85, effort: 5 }).toBuffer()).setMimeType('image/webp').setURI('');
}
const { EXTTextureWebP } = await get('@gltf-transform/extensions'); doc.createExtension(EXTTextureWebP).setRequired(true);
await doc.transform(F.weld(), F.reorder({ encoder: MeshoptEncoder }), F.quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 13, quantizeGeneric: 12 }));
const { EXTMeshoptCompression } = await get('@gltf-transform/extensions'); doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
fs.mkdirSync(dst, { recursive: true }); await io.write(path.join(dst, name + '.glb'), doc);
await sharp(path.join(src, 'light.png')).webp({ quality: 88, effort: 6, smartSubsample: true }).toFile(path.join(dst, name + '.webp')); fs.copyFileSync(path.join(src, 'room.json'), path.join(dst, name + '.json'));
const tex = doc.getRoot().listTextures().reduce((n, t) => n + t.getImage().byteLength, 0);
console.log(name, 'textures', (tex / 1e6).toFixed(1) + 'MB', 'whole', (fs.statSync(path.join(dst, name + '.glb')).size / 1e6).toFixed(1) + 'MB', 'light', (fs.statSync(path.join(dst, name + '.webp')).size / 1e3 | 0) + 'KB');
