import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import * as esbuild from 'esbuild';

const rootDir = process.cwd();
const logoPath = path.join(rootDir, 'public', 'assets', 'aistudio', 'VCT_Logo_e8102323.png');

if (!fs.existsSync(logoPath)) {
  throw new Error(`Logo file not found at ${logoPath}`);
}

// 1. Run Vite build to compile Tailwind CSS v4 utilities cleanly
execSync('npm run build', { stdio: 'inherit', cwd: rootDir });

const distAssetsDir = path.join(rootDir, 'dist', 'assets');
const cssFiles = fs.readdirSync(distAssetsDir).filter((f) => f.endsWith('.css'));
if (cssFiles.length === 0) {
  throw new Error('No CSS file generated in dist/assets');
}
const cssContent = cssFiles
  .map((f) => fs.readFileSync(path.join(distAssetsDir, f), 'utf8'))
  .join('\n');

// 2. Bundle React + TypeScript app as a self-contained IIFE script (works both over HTTP and file://)
const esbuildResult = await esbuild.build({
  entryPoints: [path.join(rootDir, 'src', 'main.tsx')],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  define: {
    'process.env.NODE_ENV': '"production"',
  },
  loader: {
    '.css': 'empty',
  },
});

const jsContent = esbuildResult.outputFiles[0].text;
const logoBase64 = fs.readFileSync(logoPath).toString('base64');
const logoDataUri = `data:image/png;base64,${logoBase64}`;

// Escape closing </script> tags inside bundled code so HTML parsing cannot break
const safeJsContent = jsContent.replace(/<\/script>/gi, '<\\/script>');
const safeCssContent = cssContent.replace(/<\/style>/gi, '<\\/style>');

const singleHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>VCreaTek BU Profitability Cockpit</title>
    <meta name="description" content="Enterprise role-based Business Unit profitability, staffing, financial governance, and health score cockpit prototype for VCreaTek." />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700&family=Public+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <style>${safeCssContent}</style>
  </head>
  <body class="bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 antialiased">
    <div id="root"></div>
    <script>window.__VCT_LOGO_DATA_URI__ = ${JSON.stringify(logoDataUri)};</script>
    <script>${safeJsContent}</script>
  </body>
</html>
`;

const rootHtmlPath = path.join(rootDir, 'VCreaTek_BU_Profitability_Cockpit.html');
const publicHtmlPath = path.join(rootDir, 'public', 'VCreaTek_BU_Profitability_Cockpit.html');

fs.writeFileSync(rootHtmlPath, singleHtml, 'utf8');
fs.writeFileSync(publicHtmlPath, singleHtml, 'utf8');

const sizeKb = (Buffer.byteLength(singleHtml, 'utf8') / 1024).toFixed(1);
console.log(`Generated standalone HTML (${sizeKb} KB):`);
console.log(` - ${rootHtmlPath}`);
console.log(` - ${publicHtmlPath}`);
