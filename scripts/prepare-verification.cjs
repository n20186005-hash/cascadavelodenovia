const { readdirSync, readFileSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");

const meta = '<meta name="google-adsense-account" content="ca-pub-9279583389810634">';
const script = '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9279583389810634" crossorigin="anonymous"></script>';
const configuration = meta + '\n  <template data-adsense-disabled>' + script + '</template>';
let htmlPages = 0;

function configureHtml(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      configureHtml(path);
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      const html = readFileSync(path, "utf8");
      if ((html.match(/<\/head>/gi) || []).length !== 1) {
        throw new Error("Expected one head in " + path);
      }
      let content = html.replace(configuration, "");
      if (/google-adsense-account|pagead2\.googlesyndication\.com/i.test(content)) {
        throw new Error("Existing AdSense configuration in " + path);
      }
      content = content
        .replaceAll("An independent, non-profit visitor-information project.", "An independent visitor-information project.")
        .replaceAll("本网站为独立的非营利景点科普项目，", "本网站为独立的景点科普项目，")
        .replace(/<\/head>/i, "  " + configuration + "\n</head>");
      if (!html.includes(configuration)) {
        writeFileSync(path, content);
      }
      htmlPages++;
    }
  }
}

configureHtml("public");
if (!htmlPages) throw new Error("No static pages found");
console.log("Checked verification-only AdSense configuration in " + htmlPages + " static pages.");
