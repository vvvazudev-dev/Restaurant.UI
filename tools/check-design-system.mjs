import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const violations = [];
async function visit(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', '.git', '.angular', 'public'].includes(entry.name)) continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) { await visit(file); continue; }
    if (!/\.(css|scss)$/.test(file) || file === path.join(root, 'shared/design-system/tokens.css')) continue;
    const text = await readFile(file, 'utf8');
    if (/#[\da-f]{3,8}\b|\b(?:white|black)\b\s*[;)]/i.test(text)) violations.push(`${path.relative(root, file)}: use shared color tokens`);
    if (/font-family\s*:/.test(text) && !/font-family\s*:\s*var\(--font\)/.test(text)) violations.push(`${file}: use shared font token`);
    if (file !== path.join(root, 'shared/design-system/components.css')) {
      for (const rule of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        if (/\bbutton\b|\.action\b/.test(rule[1]) && /(?:background|color|border(?:-radius)?|font(?:-size|-weight)?|min-height)\s*:/.test(rule[2])) violations.push(`${file}: shared button styling belongs in components.css`);
      }
    }
    if (/@media[^\{]*(?:768|1199|1200)px/.test(text)) violations.push(`${file}: use shared Sass breakpoints`);
  }
}
await visit(path.join(root, 'shared'));
for (const app of ['Restaurant.GlobalAdmin', 'Restaurant.Portal', 'Restaurant.Customer']) await visit(path.join(root, app, 'src'));
const skill = path.join(root, '.agents/skills/restaurant-ui/SKILL.md');
const content = await readFile(skill, 'utf8');
if (!/^---\nname: restaurant-ui\ndescription: .+\n---/m.test(content)) violations.push('Invalid restaurant-ui skill metadata');
for (const match of content.matchAll(/\]\((references\/[^)]+)\)/g)) await readFile(path.resolve(path.dirname(skill), match[1]), 'utf8');
if (violations.length) { console.error(violations.join('\n')); process.exitCode = 1; }
else console.log('Design-system source checks and local skill metadata/references passed. Runtime skill discovery requires separate evidence.');
