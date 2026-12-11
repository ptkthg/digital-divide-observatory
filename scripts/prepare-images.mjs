import sharp from 'sharp';
import { stat, unlink } from 'node:fs/promises';

const files = ['rural-smartphone.webp', 'digital-classroom.webp', 'rural-broadband-source.jpg'];
for (const name of files) {
  const path = `public/images/${name}`;
  const meta = await sharp(path).metadata();
  const size = (await stat(path)).size;
  console.log(name, meta.format, meta.width, meta.height, size);
}
await sharp('public/images/rural-broadband-source.jpg').resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 78 }).toFile('public/images/rural-broadband.webp');
await unlink('public/images/rural-broadband-source.jpg');
