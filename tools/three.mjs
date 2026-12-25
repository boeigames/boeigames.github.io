// Maakt vendor/three/three.module.min.js: alleen de delen van three.js die onze bestanden gebruiken. Hoe: vendor/three/README.md
import { createRequire } from 'node:module'; import { readFileSync, readdirSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), hier = process.cwd(), esbuild = createRequire(hier + '/')('esbuild');
// Wat three.js zelf al nodig heeft, kost niets extra: die namen geven we ook mee.
const namen = new Set('Box3 DataTexture FloatType FrontSide Frustum HalfFloatType InstancedBufferAttribute Layers LinearMipmapLinearFilter Matrix3 NearestFilter NoToneMapping PCFShadowMap RGBAFormat Sphere Texture UnsignedByteType Vector4'.split(' '));
for (const f of readdirSync(repo, { recursive: true })) {
  if (!/\.(js|html)$/.test(f) || /^(\.|ontwerp|tools)|node_modules|three\.module/.test(f)) continue;
  const s = readFileSync(path.join(repo, f), 'utf8');
  for (const m of s.matchAll(/\bTHREE\.([A-Z]\w+)/g)) namen.add(m[1]);
  for (const m of s.matchAll(/import\s*\{([^}]+)\}\s*from\s*'(?:three|[^']*three\.module\.min\.js)'/g)) m[1].split(',').map(x => x.trim()).filter(Boolean).forEach(x => namen.add(x));
}
const lijst = [...namen].sort();
esbuild.buildSync({ stdin: { contents: `export { ${lijst.join(', ')} } from 'three';`, resolveDir: hier }, bundle: true, minify: true, format: 'esm', legalComments: 'inline', outfile: path.join(repo, 'vendor/three/three.module.min.js') });
console.log(`${lijst.length} namen: ${lijst.join(' ')}`);
