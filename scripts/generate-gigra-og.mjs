import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const htmlPath = resolve('scripts/gigra-og.html');
const outputPath = resolve('public/gigra/og-1200x630.png');
const profileDir = mkdtempSync(join(tmpdir(), 'gigra-og-'));

try {
  execFileSync(
    chromePath,
    [
      '--headless=new',
      '--hide-scrollbars',
      `--user-data-dir=${profileDir}`,
      '--force-device-scale-factor=1',
      '--window-size=1200,630',
      `--screenshot=${outputPath}`,
      pathToFileURL(htmlPath).href,
    ],
    { stdio: 'inherit' },
  );

  const buf = readFileSync(outputPath);
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (width !== 1200 || height !== 630) {
    throw new Error(`Unexpected OG dimensions: ${width}x${height} (expected 1200x630)`);
  }
  console.log(`Generated ${outputPath} (${width}x${height}, ${buf.length} bytes).`);
} finally {
  rmSync(profileDir, { recursive: true, force: true });
}
