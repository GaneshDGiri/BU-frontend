import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import * as esbuild from 'esbuild';

const rootDir = process.cwd();
const outDir = path.join(rootDir, 'vcreatek-cockpit-local');
const cssOutDir = path.join(outDir, 'css');
const jsOutDir = path.join(outDir, 'js');
const assetsOutDir = path.join(outDir, 'assets');

const logoSrcPath = path.join(rootDir, 'public', 'assets', 'aistudio', 'VCT_Logo_e8102323.png');
if (!fs.existsSync(logoSrcPath)) {
  throw new Error(`Logo file not found at ${logoSrcPath}`);
}

// 1. Build Tailwind CSS via Vite
execSync('npm run build', { stdio: 'inherit', cwd: rootDir });

const distAssetsDir = path.join(rootDir, 'dist', 'assets');
const cssFiles = fs.readdirSync(distAssetsDir).filter((f) => f.endsWith('.css'));
if (cssFiles.length === 0) {
  throw new Error('No compiled CSS file found in dist/assets');
}
const cssContent = cssFiles
  .map((f) => fs.readFileSync(path.join(distAssetsDir, f), 'utf8'))
  .join('\n');

// 2. Bundle application JS as browser IIFE so it works directly via file:// AND local HTTP servers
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

// 3. Create clean folder structure: index.html, css/styles.css, js/app.js, assets/VCT_Logo_e8102323.png
fs.mkdirSync(cssOutDir, { recursive: true });
fs.mkdirSync(jsOutDir, { recursive: true });
fs.mkdirSync(assetsOutDir, { recursive: true });

fs.writeFileSync(path.join(cssOutDir, 'styles.css'), cssContent, 'utf8');
fs.writeFileSync(path.join(jsOutDir, 'app.js'), jsContent, 'utf8');
fs.copyFileSync(logoSrcPath, path.join(assetsOutDir, 'VCT_Logo_e8102323.png'));

const indexHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>VCreaTek BU Profitability Cockpit</title>
    <meta name="description" content="Enterprise role-based Business Unit profitability, staffing, financial governance, and health score cockpit prototype for VCreaTek." />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700&family=Public+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="./css/styles.css" />
  </head>
  <body class="bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 antialiased">
    <div id="root"></div>
    <script>
      window.__VCT_LOGO_SRC__ = "./assets/VCT_Logo_e8102323.png";
    </script>
    <script src="./js/app.js"></script>
  </body>
</html>
`;

fs.writeFileSync(path.join(outDir, 'index.html'), indexHtml, 'utf8');

const readmeTxt = `VCreaTek BU Profitability Cockpit - Local Machine Package
==========================================================

Folder Contents:
- index.html                     Main HTML entry point
- css/styles.css                 Compiled Tailwind CSS stylesheet
- js/app.js                      Complete interactive application bundle (all 35 screens, 9 roles, Chart.js, Excel XLSX parser)
- assets/VCT_Logo_e8102323.png   Uploaded VCreaTek brand logo

How to Run on Your Local Machine:
1. Option A (Direct Open): Double-click index.html to open directly in Chrome, Edge, or Firefox.
   All dashboards, filters, charts, staffing edits, what-if simulations, approvals, and Excel file uploads work offline.
2. Option B (Local Web Server): Run one of the commands below inside this folder:
   - Python:  python -m http.server 8080
   - Node.js: npx serve .
   Then open http://localhost:8080 in your browser.
`;

fs.writeFileSync(path.join(outDir, 'README.txt'), readmeTxt, 'utf8');

console.log('Generated separate HTML/CSS/JS local folder at:', outDir);
