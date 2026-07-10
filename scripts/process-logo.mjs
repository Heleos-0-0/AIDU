import sharp from 'sharp';
import { writeFileSync } from 'fs';

const input = 'public/logo.png';

const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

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

const trimmed = await sharp(data, {
  raw: { width: info.width, height: info.height, channels: 4 },
})
  .trim({ threshold: 15 })
  .png()
  .toBuffer();

writeFileSync(input, trimmed);
console.log('Done');
