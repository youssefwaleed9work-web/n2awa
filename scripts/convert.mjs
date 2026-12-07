import fs from "node:fs";
const src = fs.readFileSync("reference/original-design.html", "utf8").split("\n");
const seg = (a, b) => src.slice(a - 1, b).join("\n");

function conv(h) {
  // videos
  h = h.replace(/<video src="([^"]+)" poster="([^"]+)" autoplay="" muted="" loop="" playsinline="" ((?:aria-hidden|aria-label)="[^"]*") style="([^"]*)"><\/video>/g,
    (_, s, p, a, st) => `<AutoVideo src="${s}" poster="${p}" ${a} style={st("${st}")} />`);
  // comments
  h = h.replace(/<!--\s*(.*?)\s*-->/g, "{/* $1 */}");
  // style
  h = h.replace(/ style="([^"]*)"/g, (_, s) => ` style={st(${JSON.stringify(s)})}`);
  h = h.replace(/ class="/g, ' className="');
  h = h.replace(/stroke-width=/g, "strokeWidth=").replace(/stroke-linecap=/g, "strokeLinecap=").replace(/stroke-linejoin=/g, "strokeLinejoin=");
  h = h.replace(/<(img|input)([^>]*?)>/g, (m, t, a) => (a.endsWith("/") ? m : `<${t}${a} />`));
  h = h.replace(/<br>/g, "<br />");
  return h;
}
const wrap = (name, body, imports = "") => `import { st } from "@/lib/st";\n${imports}\nexport default function ${name}() {\n  return (\n<>\n${body}\n</>\n  );\n}\n`;

fs.writeFileSync("components/home/Hero.tsx", wrap("Hero", conv(seg(186, 200)), 'import AutoVideo from "@/components/AutoVideo";'));
fs.writeFileSync("components/home/About.tsx", wrap("About", conv(seg(202, 230))));
fs.writeFileSync("components/home/Craft.tsx", wrap("Craft", conv(seg(424, 454)), 'import AutoVideo from "@/components/AutoVideo";'));
fs.writeFileSync("components/home/CorporateRaw.tsx", wrap("Corporate", conv(seg(456, 475))));
fs.writeFileSync("components/FooterRaw.tsx", wrap("Footer", conv(seg(536, 545))));
