// Resizes the Mess Room photos for the web (strips camera metadata, incl. location).
// Usage: node scripts/gen-mess-room.mjs <src1> <src2> ... (in display order)
import sharp from 'sharp';
const names = ['room', 'fireplace', 'detail', 'length', 'windows'];
const files = process.argv.slice(2);
for (const [i, f] of files.entries()) {
  const base = `public/mess-room/${names[i] ?? `photo-${i + 1}`}`;
  for (const w of [800, 1400]) {
    const img = sharp(f).rotate().resize({ width: w, withoutEnlargement: true });
    await img.clone().webp({ quality: 78 }).toFile(`${base}-${w}.webp`);
    await img.clone().jpeg({ quality: 80, mozjpeg: true }).toFile(`${base}-${w}.jpg`);
  }
  const m = await sharp(f).rotate().metadata();
  console.log(base, m.width, m.height);
}
