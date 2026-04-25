import sharp from "sharp";
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = join(__dirname, "../public");

const sizes = [
  { file: "icons/icon-192.png", size: 192, src: "icons/icon-192.svg" },
  { file: "icons/icon-512.png", size: 512, src: "icons/icon-512.svg" },
  { file: "icons/maskable-512.png", size: 512, src: "icons/maskable-512.svg" },
];

for (const { file, size, src } of sizes) {
  const svgBuffer = readFileSync(join(publicDir, src));
  await sharp(svgBuffer).resize(size, size).png().toFile(join(publicDir, file));
  console.log(`Generated ${file}`);
}
