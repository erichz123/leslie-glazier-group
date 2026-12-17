import { defineConfig } from 'astro/config';
import fs from 'node:fs';
const redirects = JSON.parse(fs.readFileSync('./src/data/redirects.json', 'utf8'));
export default defineConfig({ site: 'https://leslieglaziergroup.com', trailingSlash: 'always', redirects });
