const fs = require("fs");
let files = {};
for (const path of [
  "index.html",
  "style.css",
  "app.js",
  "locales.js",
  "admin.html",
  "admin.js",
  "admin.css",
  "maintenance.html",
  ...fs.readdirSync("assets").map((p) => "assets/" + p),
]) {
  const mime = {
    png: "image/png",
    js: "application/javascript; charset=utf-8",
    html: "text/html; charset=utf-8",
    css: "text/css; charset=utf-8",
    woff2: "font/woff2",
    svg: "image/svg+xml",
    webp: "image/webp",
    txt: "text/plain; charset=utf-8",
  }[path.split(".").pop()];
  files["/" + path] = [mime, fs.readFileSync(path, "base64")];
}
fs.mkdirSync(".tools", { recursive: true });
fs.writeFileSync(
  ".tools/_worker.js",
  "const files=" +
    JSON.stringify(files) +
    ";const builds=" +
    fs.readFileSync("builds.json", "utf8") +
    ";" +
    fs.readFileSync("server.js", "utf8"),
);
