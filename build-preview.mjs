import { build } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
const { outputFiles } = await build({
  entryPoints: ["app.jsx"],
  bundle: true,
  write: false,
  minify: true,
  outfile: "app.js",
  loader: { ".woff2": "dataurl", ".woff": "dataurl" },
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [
    {
      name: "standalone-demo",
      setup(b) {
        b.onResolve({ filter: /^\.\/api\.mjs$/ }, () => ({
          path: path.resolve("offline-api.mjs"),
        }));
      },
    },
  ],
});
const css = outputFiles.find((f) => f.path.endsWith(".css")).text;
const js = outputFiles
  .find((f) => f.path.endsWith(".js"))
  .text.replaceAll("</script", "<\\/script");
const html = (await readFile("index.html", "utf8"))
  .replace(
    /<link[^>]+href="\/app.css"[^>]*>/,
    () => "<style>" + css + "</style>",
  )
  .replace(
    /<script[^>]+src="\/app.js"[^>]*><\/script>/,
    () => "<script>" + js + "</script>",
  );
await writeFile("Senior-Design-Workbench.html", html);
