import sharp from 'sharp';
import { writeFileSync } from 'fs';

const { width, height } = await sharp('public/logo.png').metadata();

const cropWidth = Math.round(width * 0.318);

const cropped = await sharp('public/logo.png')
  .extract({ left: 0, top: 0, width: cropWidth, height })
  .extend({
    top: 10,
    bottom: 14,
    left: 8,
    right: 12,
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  })
  .png()
  .toBuffer();

writeFileSync('public/logo-a.png', cropped);

const meta = await sharp(cropped).metadata();
console.log(`logo-a.png created: ${meta.width}x${meta.height}`);
