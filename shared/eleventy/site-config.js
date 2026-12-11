// Shared Eleventy setup used by every site in this repo.
// Each site has a tiny sites/<site>/eleventy.config.js that calls this with its id.
// Paths are relative to the repo root: always run Eleventy from there (see npm scripts).
import fs from "node:fs";
import yaml from "js-yaml";
import path from "node:path";
import { imageSize } from "image-size";
import { configurePerformance } from "./performance.js";
import { loadFolder, loadFiles, md, setOwnUrls, isExternal } from "./content-collections.js";
import { lastModified, structuredData, plain } from "./seo.js";

const SM = '<span class="sm">Sistem<i>at</i>ica</span>';
const brand = (s) => esc(s).replace(/Sistem(?:\(at\)|at)ica/g, SM);
// Style "Sistematica" in the text parts of HTML that is already safe (e.g. rendered Markdown)
const brandHtml = (html) => String(html ?? "").replace(/>[^<]*/g, (t) => t.replace(/Sistem(?:\(at\)|at)ica/g, SM));
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function configureSite(eleventyConfig, site) {
  const contentDir = `content/${site}`;

  // YAML data files (content/<site>/*.yml, sites/<site>/src/_data/*.yml)
  eleventyConfig.addDataExtension("yml,yaml", (contents) => yaml.load(contents));

  // Site settings (default theme, name, ...) live with the content so the CMS can edit them.
  eleventyConfig.addGlobalData("site", () => ({
    id: site,
    ...yaml.load(fs.readFileSync(`${contentDir}/settings.yml`, "utf8")),
  }));

  // Public URL of every site, for cross-links (e.g. urls.sistematica in the laura footer)
  const urls = Object.fromEntries(
    fs.readdirSync("content", { withFileTypes: true })
      .filter((d) => d.isDirectory() && fs.existsSync(`content/${d.name}/settings.yml`))
      .map((d) => [d.name, yaml.load(fs.readFileSync(`content/${d.name}/settings.yml`, "utf8")).url])
  );
  eleventyConfig.addGlobalData("urls", urls);
  setOwnUrls(urls);

  // Page texts (one file per page, edited in the CMS "Pages" collection): pages.home, pages.about, …
  eleventyConfig.addGlobalData("pages", () => loadFiles(`${contentDir}/pages`));
  // Page texts of every site (llms.txt of one site describes the other too): sitePages.sistematica.home, …
  eleventyConfig.addGlobalData("sitePages", () =>
    Object.fromEntries(Object.keys(urls).map((id) => [id, loadFiles(`content/${id}/pages`)]))
  );

  // CMS collections (Markdown files in content/). Available in every template of every site.
  eleventyConfig.addGlobalData("speaking", () => loadFolder("content/laura/speaking"));
  eleventyConfig.addGlobalData("roles", () => loadFolder("content/shared/roles"));
  eleventyConfig.addGlobalData("collaborations", () => loadFolder("content/sistematica/collaborations"));

  // Shared static assets
  eleventyConfig.addPassthroughCopy({
    "shared/fonts": "fonts",
    // Images uploaded through the CMS (media_folder in sites/laura/src/admin/config.yml)
    "content/media": "media",
  });
  // Site-specific static assets, if any
  if (fs.existsSync(`sites/${site}/static`)) {
    eleventyConfig.addPassthroughCopy({ [`sites/${site}/static`]: "/" });
  }

  eleventyConfig.addWatchTarget("shared/");
  eleventyConfig.addWatchTarget(`${contentDir}/`);
  eleventyConfig.addWatchTarget("content/shared/");
  eleventyConfig.addWatchTarget("content/media/");

  eleventyConfig.addFilter("year", () => new Date().getFullYear());

  // Long text from the CMS (Markdown) -> HTML. External links open in a new tab; "Sistematica" is styled.
  eleventyConfig.addFilter("md", (s) => (s ? brandHtml(md.render(String(s))) : ""));

  // Headings and short lines typed in the CMS: escape, keep "&shy;" (where a long word may break),
  // style the word "Sistematica" and turn *word* into italics.
  // *word* becomes <i>word</i> (e.g. "Climate change *at* work").
  eleventyConfig.addFilter("soft", (s) =>
    brand(s).replace(/&amp;shy;/g, "&shy;").replace(/\*([^*]+)\*/g, "<i>$1</i>")
  );


  // width="…" height="…" for an image under /media/ (read from the file, so the page doesn't jump while loading)
  const sizes = new Map();
  eleventyConfig.addFilter("imgSize", (src) => {
    if (!src || !src.startsWith("/media/")) return "";
    if (!sizes.has(src)) {
      try {
        const { width, height } = imageSize(fs.readFileSync(path.join("content/media", src.slice(7))));
        sizes.set(src, ` width="${width}" height="${height}"`);
      } catch {
        sizes.set(src, "");
      }
    }
    return sizes.get(src);
  });

  // Wrap the word "Sistematica" in the brand markup (Sistem<i>at</i>ica). Input is escaped first.
  eleventyConfig.addFilter("brand", brand);

  // Spoken name of a title split over several lines: ["Revo&shy;", "lution"] -> "Revolution"
  eleventyConfig.addFilter("titleName", (lines) =>
    (lines || [])
      .map((l) => String(l).replace(/\*/g, ""))
      .reduce((out, l) => (/(&shy;|\u00AD|-)$/.test(out) ? out.replace(/(&shy;|\u00AD|-)$/, "") + l : out ? `${out} ${l}` : l), "")
      .replace(/&shy;|\u00AD/g, "")
  );

  // Newest podcast episode in the Substack data, if any
  eleventyConfig.addFilter("latestEpisode", (items) => (items || []).find((i) => i.type === "podcast"));

  // "2026-11-10" -> "November 10, 2026"
  eleventyConfig.addFilter("longDate", (d) =>
    new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })
  );

  // For search engines and AI assistants (see seo.js): last content change, JSON-LD, plain text
  eleventyConfig.addFilter("lastModified", lastModified);
  eleventyConfig.addFilter("structuredData", structuredData);
  eleventyConfig.addFilter("plain", plain);

  // Absolute URL on this site, for canonical links, social tags and the sitemap
  eleventyConfig.addFilter("absUrl", (p, base) => new URL(p, base).href);

  // Pages every site gets from one shared definition
  const utilityPage = (permalink, key) => ({
    layout: `layouts/${site}.njk`,
    permalink,
    noindex: true,
    eleventyExcludeFromCollections: true,
    eleventyComputed: {
      title: (d) => d.pages[key].title,
      description: (d) => d.pages[key].description,
    },
  });
  const statusPage = (key) => `{% set s = pages["${key}"] %}{% include "partials/status-page.njk" %}`;
  eleventyConfig.addTemplate("404.njk", statusPage("not-found"), utilityPage("/404.html", "not-found"));
  eleventyConfig.addTemplate("thanks.njk", statusPage("thanks"), utilityPage("/thanks/", "thanks"));
  // Legal notice and privacy policy: same template on every site, text from content/<site>/pages/
  const legalPage = (key) => `{% set s = pages["${key}"] %}{% include "partials/legal-page.njk" %}`;
  for (const [key, permalink] of [["legal", "/legal/"], ["privacy", "/privacy/"]]) {
    if (!fs.existsSync(`${contentDir}/pages/${key}.md`)) continue;
    eleventyConfig.addTemplate(`${key}.njk`, legalPage(key), {
      layout: `layouts/${site}.njk`,
      permalink,
      styles: ["pages.css"],
      bodyClass: "pg-off",
      schema: "WebPage",
      sources: [`${contentDir}/pages/${key}.md`],
      eleventyComputed: {
        title: (d) => d.pages[key].title,
        description: (d) => d.pages[key].description,
      },
    });
  }
  eleventyConfig.addTemplate("sitemap.njk", `{% include "partials/sitemap.njk" %}`, {
    permalink: "/sitemap.xml",
    eleventyExcludeFromCollections: true,
  });
  eleventyConfig.addTemplate("llms.njk", `{% include "partials/llms-${site}.njk" %}`, {
    permalink: "/llms.txt",
    eleventyExcludeFromCollections: true,
  });
  eleventyConfig.addTemplate("robots.njk", `{% include "partials/robots.njk" %}`, {
    permalink: "/robots.txt",
    eleventyExcludeFromCollections: true,
  });

  // Links: arrows are decorative (and can move on hover); new tabs are announced to screen readers.
  eleventyConfig.addTransform("link-details", function (html) {
    if (!(this.page.outputPath || "").endsWith(".html")) return html;
    return html.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/g, (all, attrs, inner) => {
      const body = inner.replace(/[↗→]/g, '<span class="arr" aria-hidden="true">$&</span>');
      const note = /\btarget="_blank"/.test(attrs) ? '<span class="sr-only"> (opens in a new tab)</span>' : "";
      return `<a${attrs}>${body}${note}</a>`;
    });
  });

  // llms.txt is plain text: undo the HTML escaping that Nunjucks applies to every {{ value }}.
  eleventyConfig.addTransform("plain-text", function (text) {
    if (!(this.page.outputPath || "").endsWith(".txt")) return text;
    return text
      .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
      .replace(/\n{3,}/g, "\n\n");
  });

  // "2026-05-01" -> "May 2026" (talks are known by month; the CMS date field always needs a day)
  eleventyConfig.addFilter("monthYear", (d) =>
    new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", timeZone: "UTC" })
  );

  // Runs after the link transform: responsive images, bundled CSS and JS.
  configurePerformance(eleventyConfig, site);

  // A link is external if it is absolute and does not point to one of our own sites.
  eleventyConfig.addFilter("isExternal", isExternal);

  return {
    dir: {
      input: `sites/${site}/src`,
      includes: "../../../shared/_includes",
      data: "_data",
      output: `sites/${site}/_site`,
    },
    templateFormats: ["njk", "md", "html"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
