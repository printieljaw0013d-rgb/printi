import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CustomizationFileResult } from '@printi/shared';
import { AppError } from '../../middlewares/error-handler.js';

const uploadRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../uploads/customizations');
const MAX_FILE_BYTES = 5 * 1024 * 1024;

export interface IncomingCustomizationFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

function extensionOf(filename: string) {
  return filename.split('.').pop()?.toLowerCase() ?? '';
}

function looksLikePng(buffer: Buffer) {
  return buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
}

function looksLikeJpeg(buffer: Buffer) {
  return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
}

function looksLikeWebp(buffer: Buffer) {
  return buffer.length >= 12 && buffer.subarray(0, 4).toString('utf8') === 'RIFF' && buffer.subarray(8, 12).toString('utf8') === 'WEBP';
}

function looksLikeSvg(buffer: Buffer) {
  const text = buffer.subarray(0, 300).toString('utf8').trimStart().toLowerCase();
  return text.startsWith('<svg') || text.startsWith('<?xml');
}

export function storeCustomizationFile(file: IncomingCustomizationFile): CustomizationFileResult {
  const extension = extensionOf(file.originalname);
  if (!['png', 'jpg', 'jpeg', 'webp', 'svg'].includes(extension)) {
    throw new AppError(400, 'FILE_TYPE_INVALID', 'Formats acceptés : PNG, JPG, WEBP, SVG.');
  }
  if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
    throw new AppError(400, 'FILE_TOO_LARGE', 'Chaque image doit faire au maximum 5 Mo.');
  }

  const valid =
    (extension === 'png' && looksLikePng(file.buffer)) ||
    (['jpg', 'jpeg'].includes(extension) && looksLikeJpeg(file.buffer)) ||
    (extension === 'webp' && looksLikeWebp(file.buffer)) ||
    (extension === 'svg' && looksLikeSvg(file.buffer));

  if (!valid) {
    throw new AppError(400, 'FILE_CONTENT_INVALID', 'Le contenu du fichier ne correspond pas à son format.');
  }

  mkdirSync(uploadRoot, { recursive: true });
  const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filename = `${Date.now()}-${safeName}`;
  writeFileSync(path.join(uploadRoot, filename), file.buffer);
  return { name: file.originalname, url: `/uploads/customizations/${filename}` };
}
