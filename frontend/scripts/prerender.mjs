// Build-time pre-render. Runs after `vite build`: renders the public routes to static HTML in Node
// (Vite SSR build + react-dom/server), no browser needed. Every failure only logs a warning and
// leaves the normal SPA output in dist/ untouched, so `npm run build` still succeeds.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const ssrDir = join(root, "dist-ssr");
const ROUTES = [
  "/", "/gateway", "/cohorts", "/vendors", "/network", "/solutions", "/games",
  "/about", "/portfolio", "/insights", "/events", "/apply", "/terms", "/privacy",
];

// Tags that SEO.tsx (react-helmet-async) writes per page. The ones in index.html are the home defaults
// and are replaced by each page's own.
const HEAD_TAGS = [
  /<title>[\s\S]*?<\/title>\s*/,
  /<meta\s+name="description"[^>]*>\s*/,
  /<meta\s+property="og:(?:title|description|image|url|type|site_name|locale)"[^>]*>\s*/g,
  /<meta\s+name="twitter:(?:card|title|description|image)"[^>]*>\s*/g,
  /<link\s+rel="canonical"[^>]*>\s*/g,
];

const warn = (msg) => console.warn(`\n[prerender] WARNING: ${msg}\n[prerender] Keeping the normal SPA output.`);

const run = async () => {
  const indexPath = join(dist, "index.html");
  if (!existsSync(indexPath)) throw new Error("dist/index.html not found (run vite build first)");
  const template = readFileSync(indexPath, "utf8");
  // Written first, before anything can fail: nginx falls back to it. Unknown routes (login, dashboard, 404...) fall back to this untouched SPA shell, not to the pre-rendered home.
  writeFileSync(join(dist, "spa.html"), template);

  if (!/<div id="root">[\s\S]*?<\/div><\/div>/.test(template)) throw new Error("root placeholder not found in dist/index.html");

  console.log("[prerender] building the server bundle...");
  execFileSync(
    process.execPath,
    [join(root, "node_modules/vite/bin/vite.js"), "build", "--ssr", "src/entry-server.tsx", "--outDir", "dist-ssr", "--logLevel", "warn"],
    { cwd: root, stdio: "inherit", env: { ...process.env, NODE_ENV: "production" } },
  );
  const { render } = await import(pathToFileURL(join(ssrDir, "entry-server.js")).href);

  // Render everything first and write only if all routes worked: no half pre-rendered site.
  const pages = [];
  for (const route of ROUTES) {
    const { html, head } = await render(route);
    if (!/<main[\s>]/.test(html) || !/<title[^>]*>[^<]+<\/title>/.test(head) || !head.includes("canonical")) throw new Error(`route ${route} rendered no page content`);
    pages.push({ route, html, head });
  }

  // Inline the app stylesheet into pre-rendered pages: the content paints without waiting for a
  // render-blocking CSS request. spa.html keeps the normal <link>, so other routes still use the cached file.
  let pageTemplate = template;
  const cssLink = template.match(/<link rel="stylesheet" crossorigin href="(\/assets\/index-[^"]+\.css)">/);
  if (cssLink) {
    const css = readFileSync(join(dist, cssLink[1].slice(1)), "utf8").replace(/<\/style/gi, "<\\/style");
    pageTemplate = template.replace(cssLink[0], () => `<style data-inline="${cssLink[1]}">${css}</style>`);
  }

  for (const { route, html, head } of pages) {
    let out = pageTemplate;
    for (const re of HEAD_TAGS) out = out.replace(re, "");
    out = out.replace("</head>", `${head}\n</head>`);
    out = out.replace(/<div id="root">[\s\S]*?<\/div><\/div>/, () => `<div id="root" data-prerendered="${route}">${html}</div>`);
    if (route === "/") {
      writeFileSync(indexPath, out);
      continue;
    }
    // Two copies: dist/<route>.html (served by nginx `$uri.html`, no redirect) and dist/<route>/index.html
    // (served by `$uri/`, which makes nginx answer 301 to "/<route>/"). Keeping both means an older nginx
    // config still works; with `$uri.html` first, the canonical URL (no slash) answers 200 directly.
    writeFileSync(join(dist, `${route.slice(1)}.html`), out);
    const file = join(dist, route.slice(1), "index.html");
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, out);
  }
  console.log(`[prerender] wrote ${pages.length} pages`);
};

try {
  await run();
} catch (err) {
  warn(err instanceof Error ? err.message : String(err));
} finally {
  rmSync(ssrDir, { recursive: true, force: true });
}
