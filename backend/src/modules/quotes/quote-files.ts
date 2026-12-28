import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AppError } from '../../middlewares/error-handler.js';

const uploadRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../uploads/quotes');

const ALLOWED_EXTENSIONS = new Set(['stl', 'obj', 'png', 'jpg', 'jpeg', 'pdf']);
const MAX_FILE_BYTES = 50 * 1024 * 1024;
const MAX_FILES = 5;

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

function looksLikePdf(buffer: Buffer) {
  return buffer.subarray(0, 4).toString('utf8') === '%PDF';
}

function looksLikeStl(buffer: Buffer) {
  const ascii = buffer.subarray(0, 80).toString('utf8').trimStart().toLowerCase();
  if (ascii.startsWith('solid')) {
    return true;
  }
  if (buffer.length < 84) {
    return false;
  }
  const triangles = buffer.readUInt32LE(80);
  return buffer.length === 84 + triangles * 50;
}

function looksLikeObj(buffer: Buffer) {
  const text = buffer.subarray(0, 400).toString('utf8');
  return /(^|\n)\s*(v|vn|vt|f|#)\s/.test(text);
}

export function validateQuoteFiles(files: IncomingQuoteFile[]) {
  if (files.length > MAX_FILES) {
    throw new AppError(400, 'TOO_MANY_FILES', 'Vous pouvez envoyer au maximum 5 fichiers.');
  }

  for (const file of files) {
    const extension = extensionOf(file.originalname);
    if (!ALLOWED_EXTENSIONS.has(extension)) {
      throw new AppError(400, 'FILE_TYPE_INVALID', 'Formats acceptés : STL, OBJ, PNG, JPG, PDF.');
    }
    if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
      throw new AppError(400, 'FILE_TOO_LARGE', 'Chaque fichier doit faire au maximum 50 Mo.');
    }

    const valid =
      (extension === 'png' && looksLikePng(file.buffer)) ||
      (['jpg', 'jpeg'].includes(extension) && looksLikeJpeg(file.buffer)) ||
      (extension === 'pdf' && looksLikePdf(file.buffer)) ||
      (extension === 'stl' && looksLikeStl(file.buffer)) ||
      (extension === 'obj' && looksLikeObj(file.buffer));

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
