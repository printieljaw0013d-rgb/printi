import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AppError } from '../../middlewares/error-handler.js';
import { MAX_UPLOAD_BYTES } from '../../config/uploads.js';

const uploadRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../uploads/quotes');

const ALLOWED_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'webp']);
const MAX_FILE_BYTES = MAX_UPLOAD_BYTES;
const MAX_FILES = 1;

export interface IncomingQuoteFile {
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

export function decodeUploadFilename(name: string) {
  if ([...name].some((char) => char.charCodeAt(0) > 255)) {
    return name;
  }
  const decoded = Buffer.from(name, 'latin1').toString('utf8');
  return decoded.includes('\uFFFD') ? name : decoded;
}

export function safeContentDisposition(name: string) {
  const repaired = decodeUploadFilename(name);
  const ascii = repaired.replace(/[^\x20-\x7E]/g, '_').replace(/["\\]/g, '_') || 'photo';
  return `inline; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(repaired)}`;
}

export function validateQuoteFiles(files: IncomingQuoteFile[]) {
  if (files.length < 1) {
    throw new AppError(400, 'FILE_REQUIRED', 'Ajoutez une photo de référence.');
  }
  if (files.length > MAX_FILES) {
    throw new AppError(400, 'TOO_MANY_FILES', 'Ajoutez une seule photo de référence.');
  }

  for (const file of files) {
    const extension = extensionOf(file.originalname);
    if (!ALLOWED_EXTENSIONS.has(extension)) {
      throw new AppError(400, 'FILE_TYPE_INVALID', 'Formats acceptés : PNG, JPG, WEBP.');
    }
    if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
      throw new AppError(400, 'FILE_TOO_LARGE', 'La photo doit faire au maximum 4 Mo.');
    }

    const valid =
      (extension === 'png' && looksLikePng(file.buffer)) ||
      (['jpg', 'jpeg'].includes(extension) && looksLikeJpeg(file.buffer)) ||
      (extension === 'webp' && looksLikeWebp(file.buffer));

    if (!valid) {
      throw new AppError(400, 'FILE_CONTENT_INVALID', 'Le contenu du fichier ne correspond pas à son format.');
    }
  }
}

export function storeQuoteFile(reference: string, file: IncomingQuoteFile) {
  const folder = path.join(uploadRoot, reference);
  mkdirSync(folder, { recursive: true });
  const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = path.join(folder, `${Date.now()}-${safeName}`);
  writeFileSync(storagePath, file.buffer);
  return storagePath;
}
