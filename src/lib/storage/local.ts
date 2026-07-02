import { mkdir, writeFile } from 'node:fs/promises';
import { join, extname } from 'node:path';

const UPLOAD_DIR = process.env.UPLOAD_DIR ?? './uploads';

export interface SavedFile {
  storageKey: string;
  url: string;
}

/**
 * Saves a file under UPLOAD_DIR/<kind>/<generatedName> and returns the key/URL
 * to persist on the owning Asset/Export row. Swappable later for an S3-backed
 * implementation behind the same signature.
 */
export async function saveFile(
  kind: 'images' | 'audio' | 'exports',
  filename: string,
  bytes: Buffer,
): Promise<SavedFile> {
  const dir = join(process.cwd(), UPLOAD_DIR, kind);
  await mkdir(dir, { recursive: true });

  const ext = extname(filename) || '';
  const generatedName = `${crypto.randomUUID()}${ext}`;
  const storageKey = `${kind}/${generatedName}`;

  await writeFile(join(dir, generatedName), bytes);

  return { storageKey, url: `/api/assets/file/${storageKey}` };
}
