// Writes the web variants of one photo to assets/photos/<id>/{480,960,1440}.{webp,jpg}
// (see docs/photos.md).
//
//   npm run photos:process -- <input.jpg> <id>
//
// All metadata is dropped, including GPS, except the EXIF Artist and Copyright
// tags. Prints the pixel size of the largest variant as JSON.
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import exifReader from 'exif-reader';
import sharp from 'sharp';

export const WIDTHS = [480, 960, 1440];

const PHOTOS_DIR = fileURLToPath(new URL('../../assets/photos/', import.meta.url));
const FORMATS = {
  webp: { quality: 80 },
  jpg: { quality: 80, mozjpeg: true },
};

// The EXIF tags to carry over to every variant, in the shape withExif() takes.
function credits(exif) {
  if (!exif) return {};
  const { Image = {} } = exifReader(exif);
  const kept = Object.fromEntries(
    ['Artist', 'Copyright']
      .filter((tag) => Image[tag])
      .map((tag) => [tag, String(Image[tag])]),
  );
  return Object.keys(kept).length ? { IFD0: kept } : {};
}

// `input` is a file path or a Buffer. Returns { width, height } of the largest
// variant. A source narrower than a variant's width is never upscaled.
export async function processImage(input, id, { outDir = PHOTOS_DIR } = {}) {
  if (!/^[\w-]+$/.test(id)) {
    throw new Error(`Invalid image id "${id}": use letters, digits, "-", and "_"`);
  }

  const exif = credits((await sharp(input).metadata()).exif);
  const dir = path.join(outDir, id);
  await mkdir(dir, { recursive: true });

  let largest;
  for (const width of WIDTHS) {
    // autoOrient() applies the EXIF rotation, which is not copied to the output.
    const resized = sharp(input)
      .autoOrient()
      .resize({ width, withoutEnlargement: true })
      .flatten({ background: '#fff' })
      .withExif(exif);

    for (const [format, options] of Object.entries(FORMATS)) {
      const file = path.join(dir, `${width}.${format}`);
      const info = await resized.clone().toFormat(format, options).toFile(file);
      largest = { width: info.width, height: info.height };
    }
  }
  return largest;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [input, id, ...rest] = process.argv.slice(2);
  if (!input || !id || rest.length) {
    console.error('Usage: node scripts/photos/process.mjs <input.jpg> <id>');
    process.exit(1);
  }
  try {
    console.log(JSON.stringify(await processImage(input, id)));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
