import sharp from 'sharp';
import { copyFileSync } from 'fs';

// Use the user's standalone A logo (place source at public/logo-a-source.png)
const source = 'public/logo-a-source.png';
const output = 'public/logo-a.png';

copyFileSync(source, output);

const { data, info } = await sharp(output).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

for (let i = 0; i < data.length; i += 4) {
  const r = data[i];
  const g = data[i + 1];
  const b = data[i + 2];
  const max = Math.max(r, g, b);

  if (max < 35) {
    data[i + 3] = 0;
  } else if (max < 80) {
    const alpha = Math.round(((max - 35) / 45) * 255);
    data[i + 3] = Math.min(data[i + 3], alpha);
  }
}

const processed = await sharp(data, {
  raw: { width: info.width, height: info.height, channels: 4 },
})
  .trim({ threshold: 8 })
  .extend({
    top: 4,
    bottom: 4,
    left: 4,
    right: 4,
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  })
  .png()
  .toBuffer();

await sharp(processed).toFile(output);
console.log('Processed logo-a.png from user source');
