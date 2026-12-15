import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
const page=name=>fileURLToPath(new URL(name,import.meta.url));
export default defineConfig({build:{rolldownOptions:{input:{main:page('./index.html'),studio:page('./studio.html'),director:page('./director.html'),assets:page('./ball-preview.html'),capabilities:page('./capabilities.html')}}}});
