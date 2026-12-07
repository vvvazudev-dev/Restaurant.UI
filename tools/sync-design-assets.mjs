import { readFile, writeFile } from 'node:fs/promises';
const tokens = await readFile(new URL('../shared/design-system/tokens.css', import.meta.url), 'utf8');
const guest = tokens.match(/--guest-background:\s*(#[\da-f]+);/i)?.[1];
if (!guest) throw new Error('Guest background token is missing');
const files = [new URL('../Restaurant.Customer/src/index.html', import.meta.url), new URL('../Restaurant.Customer/public/manifest.webmanifest', import.meta.url)];
for (const file of files) {
  const source = await readFile(file, 'utf8');
  const next = file.pathname.endsWith('.html')
    ? source.replace(/(<meta name="theme-color" content=")[^"]+/, `$1${guest}`)
    : source.replace(/("(?:theme_color|background_color)": ")[^"]+/g, `$1${guest}`);
  if (process.argv.includes('--check')) { if (next !== source) throw new Error(`Design metadata is stale: ${file.pathname}`); }
  else if (next !== source) await writeFile(file, next);
}
