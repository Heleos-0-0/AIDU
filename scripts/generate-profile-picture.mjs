import sharp from 'sharp';
import { mkdir } from 'fs/promises';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const outDir = join(root, 'public', 'social');
const svgPath = join(outDir, 'aidu-profile-picture.svg');

await mkdir(outDir, { recursive: true });

const sizes = [
  { name: 'aidu-profile-picture-1080.png', size: 1080 },
  { name: 'aidu-profile-picture-512.png', size: 512 },
  { name: 'aidu-profile-picture-400.png', size: 400 },
];

for (const { name, size } of sizes) {
  await sharp(svgPath)
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toFile(join(outDir, name));
  console.log(`Created ${name} (${size}x${size})`);
}

console.log('\nSaved to public/social/');
