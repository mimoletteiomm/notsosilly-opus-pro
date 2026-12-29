import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';
import type { StudioConfig } from '../src/types';
import { buildV4ExtensionFiles, type ExtensionPatchInfo } from './extensionV4';

const BASE_DIR = path.resolve(process.cwd(), 'extension-base');

export type PatchRecord = ExtensionPatchInfo;

export function buildPatchedExtensionFiles(config: StudioConfig) {
  return buildV4ExtensionFiles(config);
}

export async function createExtensionZipBuffer(config: StudioConfig): Promise<Buffer> {
  const files = buildV4ExtensionFiles(config);
  const zip = new JSZip();
  const root = zip.folder('notsosilly-opus-pro')!;

  root.file('manifest.json', files.manifestJson);
  root.file('index.js', files.indexJs);
  root.file('style.css', files.styleCss);
  root.file('README-FR.md', files.readmeFr);
  root.file('prompt-model-deepseek.md', files.promptRulesMd);
  root.file('opus-pro-config.json', files.configJson);

  const licensePath = path.join(BASE_DIR, 'LICENSE');
  if (fs.existsSync(licensePath)) {
    root.file('LICENSE', fs.readFileSync(licensePath));
  }

  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 6 } });
}
