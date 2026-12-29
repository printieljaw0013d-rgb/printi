import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AppError } from '../../middlewares/error-handler.js';
import { MAX_UPLOAD_BYTES } from '../../config/uploads.js';

export const catalogUploadRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../uploads');
const catalogFolder = path.join(catalogUploadRoot, 'catalog');
const MAX_FILE_BYTES = MAX_UPLOAD_BYTES;

export interface IncomingCatalogImage {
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

export function validateCatalogImage(file: IncomingCatalogImage) {
  const extension = extensionOf(file.originalname);
  if (!['png', 'jpg', 'jpeg', 'webp'].includes(extension)) {
    throw new AppError(400, 'FILE_TYPE_INVALID', 'Formats acceptés : PNG, JPG, WEBP.');
  }
  if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
    throw new AppError(400, 'FILE_TOO_LARGE', 'Chaque image doit faire au maximum 4 Mo.');
  }

  const valid =
    (extension === 'png' && looksLikePng(file.buffer)) ||
    (['jpg', 'jpeg'].includes(extension) && looksLikeJpeg(file.buffer)) ||
    (extension === 'webp' && looksLikeWebp(file.buffer));

  if (!valid) {
    throw new AppError(400, 'FILE_CONTENT_INVALID', 'Le contenu du fichier ne correspond pas à son format.');
  }

  return extension === 'jpeg' ? 'jpg' : extension;
}

export function storeCatalogImage(prefix: string, file: IncomingCatalogImage) {
  const extension = validateCatalogImage(file);
  mkdirSync(catalogFolder, { recursive: true });
  const filename = `${prefix}-${Date.now()}.${extension}`;
  writeFileSync(path.join(catalogFolder, filename), file.buffer);
  return `/uploads/catalog/${filename}`;
}
