// Machine-readable information for search engines and AI assistants:
// - lastModified: date of the last commit that touched a page's content (sitemap <lastmod>, JSON-LD dateModified);
// - structuredData: schema.org JSON-LD (Person, Organization, Article, Event, PodcastEpisode, …) built
//   only from the CMS content, so it stays in step with what the pages say;
// - plain: CMS text without markup, for llms.txt.
// Laura's Person and Sistematica's Organization have fixed @id URLs, so both sites describe the same entities.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import yaml from "js-yaml";
import { loadFiles, loadFolder } from "./content-collections.js";

// "*at*", "&shy;", Markdown links and HTML tags removed: "Revo&shy;lution" -> "Revolution"
export const plain = (s) =>
  String(s ?? "")
    .replace(/&shy;|­/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

// Talks are known by month ("May 2026"): the CMS date field always needs a day, so only year and month are used.
const isoMonth = (d) => (d ? new Date(d).toISOString().slice(0, 7) : undefined);

// Newest commit date (ISO 8601) among the given files and folders; the build date if git has no answer.
const dates = new Map();
export function lastModified(paths) {
  const files = [].concat(paths || []).filter(Boolean).map((p) => String(p).replace(/^\.\//, ""));
  const key = files.join("|");
  if (!dates.has(key)) {
    let date = "";
    try {
      date = execFileSync("git", ["log", "-1", "--format=%cI", "--", ...files], { encoding: "utf8" }).trim();
    } catch {}
    dates.set(key, date || new Date().toISOString());
  }
  return dates.get(key);
}

// Content of both sites, so each one can describe the shared entities (Laura, Sistematica) in full.
const settingsOf = (id) => yaml.load(fs.readFileSync(`content/${id}/settings.yml`, "utf8"));
const abs = (p, base) => (p ? new URL(p, base).href : undefined);
const clean = (o) => JSON.parse(JSON.stringify(o)); // drops undefined values

function entities() {
  const laura = settingsOf("laura");
  const sis = settingsOf("sistematica");
  const lauraPages = loadFiles("content/laura/pages");
  const sisPages = loadFiles("content/sistematica/pages");
  const roles = loadFolder("content/shared/roles");
  const ids = {
    person: `${laura.url}/#person`,
    org: `${sis.url}/#organization`,
    lauraSite: `${laura.url}/#website`,
    sisSite: `${sis.url}/#website`,
    podcast: `${laura.url}/moral-revolution/#podcast`,
    cohost: laura.cohost?.url || `${laura.url}/#cohost`,
  };
  // Tony Annett: one Person with both names, so "Tony" and "Anthony" Annett read as the same man
  const cohost = laura.cohost && clean({
    "@type": "Person",
    "@id": ids.cohost,
    name: laura.cohost.name,
    alternateName: laura.cohost.formal_name,
    url: laura.cohost.url,
  });
  const about = sisPages.home.about;
  const org = (r) =>
    r.organization.startsWith("Sistematica")
      ? { "@id": ids.org }
      : r.organization.startsWith("Columbia")
        ? { "@type": "CollegeOrUniversity", name: "Columbia University", department: { "@type": "Organization", name: "School of International and Public Affairs (SIPA)" }, url: "https://www.sipa.columbia.edu/" }
        : { "@type": "Organization", name: r.organization, url: r.link_url };
  const orgRoles = roles.filter((r) => r.link_url && /^https?:/.test(r.link_url));
  const columbia = roles.find((r) => r.organization.startsWith("Columbia"));
  const themes = String(lauraPages.home.hero.themes_line || "").split("·").map((s) => s.trim()).filter(Boolean);

  const person = {
    "@type": "Person",
    "@id": ids.person,
    name: laura.title,
    honorificSuffix: "PhD",
    url: `${laura.url}/`,
    image: abs(lauraPages.home.hero.photo, laura.url),
    description: plain(about.bio.split(/\n\s*\n/)[0]),
    jobTitle: roles.map((r) => `${r.role}, ${plain(r.organization)}`),
    worksFor: orgRoles.filter((r) => r.group === "Advisory & investment" || r === columbia).map(org),
    affiliation: orgRoles.filter((r) => r.group === "Boards & other initiatives").map(org),
    alumniOf: [...new Set((laura.education || []).filter((e) => !/visiting/i.test(e.degree)).map((e) => e.institution))]
      .map((name) => ({ "@type": "CollegeOrUniversity", name })),
    hasCredential: (laura.education || []).filter((e) => !/visiting/i.test(e.degree)).map((e) => ({
      "@type": "EducationalOccupationalCredential",
      name: [e.degree, e.field].filter(Boolean).join(", "),
      credentialCategory: /master|phd|msc|laurea|ba\b/i.test(e.degree) ? "degree" : undefined,
      recognizedBy: { "@type": "CollegeOrUniversity", name: e.institution },
    })),
    // Past roles from the CMS career list, as roles with dates (schema.org OrganizationRole)
    knowsAbout: [...themes, ...(lauraPages.teaching.research?.interests || [])],
    address: { "@type": "PostalAddress", addressLocality: "New York", addressRegion: "NY", addressCountry: "US" },
    sameAs: [laura.links.linkedin, laura.links.substack, columbia?.link_url].filter(Boolean),
    contactPoint: { "@type": "ContactPoint", contactType: "Talks, interviews, collaborations", url: `${laura.url}/#contact` },
    knows: cohost ? { "@id": ids.cohost } : undefined,
  };

  const h = sisPages.home;
  const organization = {
    "@type": ["Organization", "ProfessionalService"],
    "@id": ids.org,
    name: `${sis.title} Research & Advisory`,
    alternateName: sis.title,
    url: `${sis.url}/`,
    description: plain(h.hero.lead),
    slogan: plain(h.hero.subtitle),
    image: abs(sis.share_image, sis.url),
    // The owl mark (logo "civetta squadrata O2"), square, from sites/sistematica/static/logo.png
    logo: { "@type": "ImageObject", url: `${sis.url}/logo.png`, width: 512, height: 512 },
    founder: { "@id": ids.person },
    address: { "@type": "PostalAddress", addressLocality: "New York", addressRegion: "NY", addressCountry: "US" },
    knowsAbout: h.practice_areas.map((a) => plain(a.title)),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "What we do",
      itemListElement: h.practice_areas.map((a) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: plain(a.title), description: plain(a.text.split(/\n\s*\n/)[0]) },
      })),
    },
    contactPoint: { "@type": "ContactPoint", contactType: "Inquiries", url: `${sis.url}/#contact` },
  };

  return { laura, sis, ids, person, organization, lauraPages, cohost };
}

// Typed entries for the Speaking & Press list. Events only where a date exists: an event needs one.
function speakingItem(item, ids, cohost) {
  // Laura, plus Tony Annett when the entry names him (by either name)
  const people = [{ "@id": ids.person }];
  if (cohost && [cohost.name, cohost.alternateName].some((n) => n && String(item.abstract || "").includes(n.split(" ").pop()))) {
    people.push({ "@id": ids.cohost });
  }
  const base = { name: plain(item.title), description: plain(item.abstract), url: item.link_url || undefined };
  const outlet = { "@type": "Organization", name: item.outlet };
  const date = isoMonth(item.date);
  switch (item.type) {
    case "Podcast":
      return { "@type": "PodcastEpisode", ...base, partOfSeries: { "@type": "PodcastSeries", name: item.outlet }, actor: people };
    case "Letter":
    case "Article":
      return { "@type": "Article", ...base, headline: plain(item.title), author: people, publisher: outlet, datePublished: date };
    default:
      return date
        ? { "@type": "Event", ...base, startDate: date, organizer: outlet, location: { "@type": "Place", name: item.outlet }, performer: people }
        : { "@type": "CreativeWork", ...base, genre: item.type, publisher: outlet, contributor: people };
  }
}

// The whole JSON-LD graph of one page. `d` holds the page's template data.
export function structuredData(d) {
  const { laura, sis, ids, person, organization, lauraPages, cohost } = entities();
  const isLaura = d.site.id === "laura";
  const pageUrl = abs(d.page.url, d.site.url);
  const website = isLaura
    ? { "@type": "WebSite", "@id": ids.lauraSite, url: `${laura.url}/`, name: laura.title, description: laura.description, inLanguage: laura.lang, publisher: { "@id": ids.person }, about: { "@id": ids.person } }
    : { "@type": "WebSite", "@id": ids.sisSite, url: `${sis.url}/`, name: organization.name, description: sis.description, inLanguage: sis.lang, publisher: { "@id": ids.org }, about: { "@id": ids.org } };

  const kind = d.schema || "WebPage";
  const webpage = {
    "@type": kind,
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: d.fullTitle,
    description: d.description || d.site.description,
    inLanguage: d.site.lang,
    isPartOf: { "@id": website["@id"] },
    about: { "@id": isLaura ? ids.person : ids.org },
    dateModified: d.lastmod,
  };
  if (kind === "ProfilePage") webpage.mainEntity = { "@id": ids.person };
  if (!isLaura) webpage.mainEntity = { "@id": ids.org };

  const graph = [website, webpage, person, organization, ...(cohost ? [cohost] : [])];

  if (d.page.url === "/speaking/" && d.speaking?.length) {
    webpage.mainEntity = { "@type": "ItemList", itemListElement: d.speaking.map((item, i) => ({ "@type": "ListItem", position: i + 1, item: speakingItem(item, ids, cohost) })) };
  }
  if (d.page.url === "/moral-revolution/") {
    const mr = lauraPages.writing;
    const series = {
      "@type": "PodcastSeries",
      "@id": ids.podcast,
      name: "Moral Revolution Podcast",
      description: plain(mr.hero.intro),
      url: laura.links.substack,
      webFeed: laura.links.substack_feed,
      sameAs: [laura.links.apple_podcasts, laura.links.spotify],
      author: [{ "@id": ids.person }, cohost ? { "@id": ids.cohost } : undefined].filter(Boolean),
    };
    graph.push(series);
    const items = d.substack?.items || [];
    if (items.length) {
      webpage.mainEntity = {
        "@type": "ItemList",
        name: plain(mr.substack.title),
        itemListElement: items.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: p.type === "podcast"
            ? { "@type": "PodcastEpisode", name: p.title, url: p.link, datePublished: p.date, description: p.excerpt, partOfSeries: { "@id": ids.podcast } }
            : { "@type": "BlogPosting", headline: p.title, url: p.link, datePublished: p.date, description: p.excerpt },
        })),
      };
    }
  }
  // "</" would end the <script> element early.
  return JSON.stringify(clean({ "@context": "https://schema.org", "@graph": graph })).replace(/<\//g, "<\\/");
}
