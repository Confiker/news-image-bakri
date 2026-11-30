// News-image entry for make.fun (Node 22, standard library only).
// The entry is one picture, entry.png beside this file: a newspaper front
// page summing up the world news of Sunday 29 November 2026. This program
// copies it to /output/entry.png (MAKEFUN_OUTPUT_DIR stands in for /output
// outside the grader) and reports on stderr any gate limit the picture is
// past, so a local run shows it before submitting. The gate itself refuses a
// picture past the limits; this program copies it either way.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { closeSync, copyFileSync, fstatSync, mkdirSync, openSync, readSync } from 'node:fs';
import { join } from 'node:path';

const picture = new URL('./entry.png', import.meta.url);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
copyFileSync(picture, join(outDir, 'entry.png'));

for (const line of pictureRefusals(picture, { maxBytes: 1048576, maxWidth: 1024, maxHeight: 1024 })) {
  console.error(line);
}

/**
 * One line per gate limit the picture at `file` is past, under a line naming
 * the picture: its bytes (`picture cap:`), its pixel size read from the PNG's
 * IHDR chunk or the JPEG's frame header, or no PNG or JPEG at all
 * (`picture:`). Empty when the picture is within every limit. Reads at most
 * the first 4 MiB of the file.
 */
function pictureRefusals(
  file: URL,
  limits: { maxBytes: number; maxWidth: number; maxHeight: number },
): string[] {
  const fd = openSync(file, 'r');
  let bytes: number;
  let head: Buffer;
  try {
    bytes = fstatSync(fd).size;
    head = Buffer.alloc(Math.min(bytes, 4 * 1024 * 1024));
    head = head.subarray(0, readSync(fd, head, 0, head.length, 0));
  } finally {
    closeSync(fd);
  }
  const name = file.pathname.slice(file.pathname.lastIndexOf('/') + 1);
  const size = pictureSize(head);
  const found: string[] = [];
  if (bytes > limits.maxBytes) {
    found.push(`picture cap: ${name} is ${bytes.toLocaleString('en-US')} bytes (max ${limits.maxBytes.toLocaleString('en-US')})`);
  }
  if (size === null) {
    found.push(`picture: ${name} is neither a PNG nor a JPEG whose size can be read (by its first bytes, whatever its name says)`);
  } else if (size.width > limits.maxWidth || size.height > limits.maxHeight) {
    found.push(`picture cap: ${name} is ${size.width}x${size.height} pixels (max ${limits.maxWidth}x${limits.maxHeight})`);
  } else if (size.width < 1 || size.height < 1) {
    found.push(`picture cap: ${name} is ${size.width}x${size.height} pixels (min 1x1)`);
  }
  if (found.length === 0) return [];
  const facts = size === null
    ? `${bytes.toLocaleString('en-US')} bytes`
    : `${bytes.toLocaleString('en-US')} bytes, ${size.width}x${size.height} pixels`;
  return [
    `main.ts: copied ${name} (${facts}), but the gate refuses it (${found.length === 1 ? '1 reason' : `${found.length} reasons`}):`,
    ...found.map((line) => `  ${line}`),
  ];
}

/** A PNG's or a JPEG's width and height in pixels from its first bytes, or null when it is neither. */
function pictureSize(b: Uint8Array): { width: number; height: number } | null {
  const u16 = (at: number): number => (b[at]! << 8) | b[at + 1]!;
  const u32 = (at: number): number => ((b[at]! << 24) | (b[at + 1]! << 16) | (b[at + 2]! << 8) | b[at + 3]!) >>> 0;
  const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length >= 24 && pngMagic.every((v, i) => b[i] === v) && String.fromCharCode(...b.subarray(12, 16)) === 'IHDR') {
    return { width: u32(16), height: u32(20) };
  }
  if (b.length < 3 || b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) return null;
  // A JPEG: walk its segments to the first frame header (SOF0-SOF15 except DHT, JPG, DAC).
  let at = 2;
  while (at + 9 <= b.length && b[at] === 0xff) {
    const m = b[at + 1]!;
    if (m === 0xff) at += 1;
    else if (m === 0x01 || (m >= 0xd0 && m <= 0xd8)) at += 2;
    else if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { width: u16(at + 7), height: u16(at + 5) };
    else if (m === 0xd9 || m === 0xda) return null;
    else at += 2 + u16(at + 2);
  }
  return null;
}
