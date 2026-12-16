import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const DEFAULT_CSV_PATHS = [
  path.join(ROOT, 'data', 'participants.csv'),
  'C:/Users/malys/.gemini/antigravity/brain/ca550a82-7352-4dc0-99f7-6d3be068a497/scratch/participants.csv',
];

function findCsvPath() {
  for (const candidate of DEFAULT_CSV_PATHS) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error('Could not find participants.csv');
}

function parseCSV(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cell);
        cell = '';
      } else if (ch === '\r' && text[i + 1] === '\n') {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = '';
      } else {
        cell += ch;
      }
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

const SERVICE_EMPTY_RE =
  /^(n\/?a|none|no|-+|–+|—+|not yet|not ready yet|i still don['’]?t have it|отдельно загружу|i have no showreel\.?\s*unfortunately)\.?$/i;

function cleanText(val) {
  if (!val) return '';
  const trimmed = String(val).replace(/\s+/g, ' ').trim();
  return SERVICE_EMPTY_RE.test(trimmed) ? '' : trimmed;
}

function isServiceEmpty(val) {
  const t = String(val || '').trim();
  return !t || SERVICE_EMPTY_RE.test(t);
}

function normalizeName(raw) {
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  // Convert pure ALL CAPS names (e.g. "SASHA ALEXANDRA", "VEERA JEGOROVA") to Title Case
  if (cleaned === cleaned.toUpperCase() && /[A-ZА-ЯЁ]/.test(cleaned)) {
    return cleaned
      .toLowerCase()
      .replace(/(^|\s|-)([a-zа-яё])/g, (m, p1, p2) => p1 + p2.toUpperCase());
  }
  return cleaned;
}

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const CITY_TO_COUNTRY = {
  london: 'UK',
  лондон: 'UK',
  bristol: 'UK',
  paris: 'France',
  berlin: 'Germany',
  moscow: 'Russia',
  'saint-petersburg': 'Russia',
  'saint petersburg': 'Russia',
  minsk: 'Belarus',
  belgrade: 'Serbia',
  'los angeles': 'USA',
  tallinn: 'Estonia',
  dublin: 'Ireland',
  oslo: 'Norway',
  barcelona: 'Spain',
  helsinki: 'Finland',
  varna: 'Bulgaria',
  riga: 'Latvia',
  meppel: 'Netherlands',
};

const COUNTRY_ALIASES = {
  'the netherlands': 'Netherlands',
  netherlands: 'Netherlands',
  uk: 'UK',
  'united kingdom': 'UK',
  великобритания: 'UK',
  france: 'France',
  germany: 'Germany',
  russia: 'Russia',
  belarus: 'Belarus',
  estonia: 'Estonia',
  serbia: 'Serbia',
  ireland: 'Ireland',
  norway: 'Norway',
  spain: 'Spain',
  finland: 'Finland',
  bulgaria: 'Bulgaria',
  latvia: 'Latvia',
  usa: 'USA',
};

const CITY_ALIASES = {
  лондон: 'London',
  'saint-petersburg': 'Saint Petersburg',
};

function normalizeCountry(raw) {
  const key = raw.trim().toLowerCase();
  return COUNTRY_ALIASES[key] || raw.trim();
}

function normalizeCity(raw) {
  const t = raw.trim();
  const key = t.toLowerCase();
  return CITY_ALIASES[key] || t;
}

function parseLocations(raw) {
  const s = cleanText(raw);
  if (!s) return [];

  // Handle patterns like "Russia/Moscow, Belarus/Minsk" or "Saint-Petersburg, Russia / Tallinn, Estonia"
  // or "Paris, France, London, UK" or "Paris, France. Moscow, Russia."
  const results = [];

  if (s.includes('/') && !s.includes(',')) {
    // e.g. unlikely, fallback
  }

  // Split multi-location separators: "/", ".", or when multiple "City, Country" pairs exist
  let chunks = [];
  if (s.includes('/')) {
    chunks = s.split('/').map((c) => c.trim()).filter(Boolean);
    // Check if form is "Russia/Moscow, Belarus/Minsk" -> parts separated by comma with "/" inside
    if (s.includes(',')) {
      const commaParts = s.split(',').map((p) => p.trim()).filter(Boolean);
      if (commaParts.every((p) => p.includes('/'))) {
        for (const cp of commaParts) {
          const [a, b] = cp.split('/').map((x) => x.trim());
          const aIsCountry = Boolean(COUNTRY_ALIASES[a.toLowerCase()]);
          const country = aIsCountry ? normalizeCountry(a) : normalizeCountry(b);
          const city = aIsCountry ? normalizeCity(b) : normalizeCity(a);
          results.push({ city, country, label: `${city}, ${country}` });
        }
        return deduplicateLocations(results);
      }
    }
  } else if (s.includes('.')) {
    chunks = s.split('.').map((c) => c.trim()).filter(Boolean);
  } else {
    chunks = [s];
  }

  for (const chunk of chunks) {
    const parts = chunk.split(',').map((p) => p.trim()).filter(Boolean);
    if (parts.length === 4) {
      // e.g. "Paris, France, London, UK"
      for (let i = 0; i < 4; i += 2) {
        const city = normalizeCity(parts[i]);
        const country = normalizeCountry(parts[i + 1]);
        results.push({ city, country, label: `${city}, ${country}` });
      }
    } else if (parts.length === 2) {
      const p0Lower = parts[0].toLowerCase();
      const p1Lower = parts[1].toLowerCase();
      if (COUNTRY_ALIASES[p0Lower] && !COUNTRY_ALIASES[p1Lower]) {
        // "Bulgaria, Varna"
        const country = normalizeCountry(parts[0]);
        const city = normalizeCity(parts[1]);
        results.push({ city, country, label: `${city}, ${country}` });
      } else {
        const city = normalizeCity(parts[0]);
        const country = normalizeCountry(parts[1]);
        results.push({ city, country, label: `${city}, ${country}` });
      }
    } else if (parts.length === 1) {
      const token = parts[0];
      const lower = token.toLowerCase();
      if (COUNTRY_ALIASES[lower]) {
        const country = normalizeCountry(token);
        results.push({ country, label: country });
      } else if (CITY_TO_COUNTRY[lower]) {
        const city = normalizeCity(token);
        const country = CITY_TO_COUNTRY[lower];
        results.push({ city, country, label: `${city}, ${country}` });
      } else if (/^russia\s+moscow$/i.test(token)) {
        results.push({ city: 'Moscow', country: 'Russia', label: 'Moscow, Russia' });
      } else if (/^paris\s+france$/i.test(token)) {
        results.push({ city: 'Paris', country: 'France', label: 'Paris, France' });
      } else {
        results.push({ country: token, label: token });
      }
    }
  }

  return deduplicateLocations(results);
}

function deduplicateLocations(locs) {
  const seen = new Set();
  return locs.filter((l) => {
    const key = l.label.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const LANG_CANONICAL = {
  russian: 'Russian',
  russia: 'Russian',
  english: 'English',
  dutch: 'Dutch',
  french: 'French',
  belarusian: 'Belarusian',
  german: 'German',
  deutsch: 'German',
  bulgarian: 'Bulgarian',
  ukranian: 'Ukrainian',
  ukrainian: 'Ukrainian',
  lithuanian: 'Lithuanian',
  estonian: 'Estonian',
  serbian: 'Serbian',
  romanian: 'Romanian',
  hebrew: 'Hebrew',
  norwegian: 'Norwegian',
  spanish: 'Spanish',
  finnish: 'Finnish',
  croatian: 'Croatian',
  swedish: 'Swedish',
};

function parseLanguages(raw) {
  const s = cleanText(raw);
  if (!s) return [];

  // Normalize common formatting typos like "Ukranian(native, (English(fluent)" or "French, (B2)"
  let normalized = s
    .replace(/,\s*\(/g, ' (')
    .replace(/\)\s+(?=[A-ZА-Я])/g, '), ')
    .replace(/\b(native|fluent|advanced|intermediate|elementary|basic|beginner|basics|good|a1|a2|b1|b2|c1|c2)\s+(?=[A-Z])/gi, '$1), ')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/\(\(/g, '(');

  // Split carefully on commas that are outside parentheses or follow a word
  const tokens = [];
  let cur = '';
  let depth = 0;
  for (const ch of normalized) {
    if (ch === '(') depth++;
    if (ch === ')' && depth > 0) depth--;
    if (ch === ',' && depth === 0) {
      if (cur.trim()) tokens.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) tokens.push(cur.trim());

  const results = [];
  for (const token of tokens) {
    // Handle chained items without comma e.g. "Lithuanian (native) russian (fluent) english (fluent)"
    const subParts = token.match(/[A-Za-zА-Яа-яЁё]+(?:\s*\([^)]*\)|\s+(?:[ABC][12]|native|fluent|basic|elementary|intermediate|advanced))?/gi) || [token];
    for (const part of subParts) {
      const m = /^([A-Za-zА-Яа-яЁё]+)\s*(?:\(([^)]*)\)|([ABC][12]|native|fluent|basic|elementary|intermediate|advanced))?$/i.exec(
        part.trim()
      );
      if (!m) continue;
      const rawName = m[1].toLowerCase();
      const name = LANG_CANONICAL[rawName];
      if (!name) continue;
      const level = (m[2] || m[3] || '').trim().replace(/^[,(\s]+|[,)\s]+$/g, '') || undefined;
      results.push({
        name,
        level,
        raw: level ? `${name} (${level})` : name,
      });
    }
  }

  // Deduplicate by language name
  const seen = new Set();
  return results.filter((l) => {
    if (seen.has(l.name)) return false;
    seen.add(l.name);
    return true;
  });
}

function parseListField(raw) {
  if (isServiceEmpty(raw)) return [];
  const lines = String(raw)
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*[*•-]\s*/, '').trim())
    .filter((l) => l && !SERVICE_EMPTY_RE.test(l));

  if (lines.length > 1) return lines;

  // Single line: split on semicolons if present
  const single = lines[0] || '';
  if (single.includes(';')) {
    return single
      .split(';')
      .map((x) => x.trim())
      .filter((x) => x && !SERVICE_EMPTY_RE.test(x));
  }
  return single ? [single] : [];
}

function parseSkills(raw) {
  if (isServiceEmpty(raw)) return [];
  const text = String(raw)
    .replace(/\r?\n/g, ', ')
    .replace(/\s*[*•]\s*/g, ', ')
    .replace(/;\s*/g, ', ')
    .replace(/\betc\.?$/i, '')
    .trim();

  // Split by comma outside parentheses
  const items = [];
  let cur = '';
  let depth = 0;
  for (const ch of text) {
    if (ch === '(') depth++;
    if (ch === ')' && depth > 0) depth--;
    if (ch === ',' && depth === 0) {
      if (cur.trim()) items.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) items.push(cur.trim());

  return items
    .map((item) => item.replace(/^and\s+/i, '').replace(/\.$/, '').trim())
    .filter((item) => item && !SERVICE_EMPTY_RE.test(item))
    .map((item) => item.charAt(0).toUpperCase() + item.slice(1));
}

function extractYouTubeEmbed(url) {
  try {
    const u = new URL(url);
    if (u.hostname === 'youtu.be') {
      const id = u.pathname.slice(1).split('/')[0];
      if (id) return `https://www.youtube-nocookie.com/embed/${id}?autoplay=0&rel=0`;
    }
    if (u.hostname.includes('youtube.com')) {
      if (u.pathname === '/watch') {
        const id = u.searchParams.get('v');
        if (id) return `https://www.youtube-nocookie.com/embed/${id}?autoplay=0&rel=0`;
      }
      if (u.pathname.startsWith('/shorts/')) {
        const id = u.pathname.split('/')[2];
        if (id) return `https://www.youtube-nocookie.com/embed/${id}?autoplay=0&rel=0`;
      }
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function extractVimeoEmbed(url) {
  try {
    const u = new URL(url);
    if (u.hostname.includes('vimeo.com')) {
      const m = /\/(\d+)/.exec(u.pathname);
      if (m) return `https://player.vimeo.com/video/${m[1]}?autoplay=0&dnt=1`;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function detectPlatform(url) {
  const lower = url.toLowerCase();
  if (lower.includes('youtu.be') || lower.includes('youtube.com')) return 'YouTube';
  if (lower.includes('vimeo.com')) return 'Vimeo';
  if (lower.includes('spotlight.com')) return 'Spotlight';
  if (lower.includes('filmmakers.eu')) return 'Filmmakers';
  if (lower.includes('e-talenta.eu')) return 'e-TALENTA';
  if (lower.includes('imdb.com')) return 'IMDb';
  if (lower.includes('linkedin.com')) return 'LinkedIn';
  if (lower.includes('drive.google.com')) return 'Google Drive';
  if (lower.includes('disk.yandex.')) return 'Yandex Disk';
  return 'Portfolio';
}

function parseLinks(raw) {
  if (isServiceEmpty(raw)) return [];
  const str = String(raw).trim();
  const urlRegex = /https?:\/\/[^\s,]+/g;
  const matches = [...str.matchAll(urlRegex)];
  if (!matches.length) return [];

  const links = [];
  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    const url = match[0].replace(/[),.;]+$/, '');
    const prevEnd = i === 0 ? 0 : matches[i - 1].index + matches[i - 1][0].length;
    const beforeText = str.slice(prevEnd, match.index).replace(/\s+/g, ' ').trim();
    const nextStart = match.index + match[0].length;
    const nextLimit = i + 1 < matches.length ? matches[i + 1].index : str.length;
    const afterText = str.slice(nextStart, nextLimit).replace(/\s+/g, ' ').trim();

    let label = '';
    if (beforeText && beforeText.length <= 45) label = beforeText;
    else if (afterText && afterText.length <= 45) label = afterText;

    const platform = detectPlatform(url);
    const embedUrl = extractYouTubeEmbed(url) || extractVimeoEmbed(url);
    links.push({
      url,
      platform,
      label: label || undefined,
      embedUrl,
      isPrimary: i === 0,
    });
  }
  return links;
}

function parsePhotos(raw) {
  if (isServiceEmpty(raw)) return [];
  const str = String(raw);
  const ids = [];
  const seen = new Set();
  const regex = /(?:[?&]id=|\/d\/)([A-Za-z0-9_-]{15,})/g;
  let m;
  while ((m = regex.exec(str)) !== null) {
    const id = m[1];
    if (!seen.has(id)) {
      seen.add(id);
      ids.push({
        id,
        url: `https://drive.google.com/thumbnail?id=${id}&sz=w1000`,
        fallbackUrl: `https://lh3.googleusercontent.com/d/${id}=w1000`,
        driveUrl: `https://drive.google.com/file/d/${id}/view`,
      });
    }
  }
  return ids;
}

function inferProfessions({ rawProfession, education, awards, skills, links }) {
  const explicit = cleanText(rawProfession);
  if (explicit) {
    const list = explicit
      .split(/[,/;]+/)
      .map((x) => x.trim())
      .filter(Boolean);
    const isCreator = list.some((p) => /режисс|сценарист|продюсер|director|writer|producer|editor|cinematographer|filmmaker/i.test(p)) &&
      !list.some((p) => /акт[её]р|actor|actress/i.test(p));
    return {
      professions: list,
      specialization: list.join(' · '),
      mediaSectionTitle: isCreator ? 'Portfolio / Selected work' : 'Showreel',
    };
  }

  const combined = [...education, ...awards, ...skills, ...links.map((l) => l.url)].join(' ').toLowerCase();

  // Check creator-focused profiles explicitly described in the spreadsheet
  if (combined.includes('screenwriting for feature films') && combined.includes('playwriting')) {
    return {
      professions: ['Screenwriter', 'Playwright', 'Creative Producer', 'Voice Actor'],
      specialization: 'Screenwriter · Playwright · Creative Producer',
      mediaSectionTitle: 'Portfolio / Selected work',
    };
  }
  if (combined.includes('film direction') && combined.includes('actor coaching')) {
    return {
      professions: ['Film Director', 'Producer', 'Screenwriter', 'Actor Coach'],
      specialization: 'Film Director · Producer · Actor Coach',
      mediaSectionTitle: 'Portfolio / Selected work',
    };
  }
  if (combined.includes('best cinematography') && combined.includes('davinci resolve')) {
    return {
      professions: ['Filmmaker', 'Editor', 'Cinematographer'],
      specialization: 'Filmmaker · Editor · Cinematographer',
      mediaSectionTitle: 'Portfolio / Selected work',
    };
  }

  const profs = ['Actor'];
  if (combined.includes('drama director')) profs.push('Drama Director');
  if (combined.includes('screenwriting')) profs.push('Screenwriter');
  if (combined.includes('producing')) profs.push('Producer');
  if (combined.includes('circus')) profs.push('Circus Performer');
  if (combined.includes('puppeteering')) profs.push('Puppeteer');
  if (combined.includes('voiceover') || combined.includes('voice-over') || combined.includes('voice over')) {
    profs.push('Voice Actor');
  }
  if (combined.includes('opera singing') || combined.includes('coloratura soprano') || combined.includes('jazz vocal')) {
    profs.push('Vocalist');
  }

  return {
    professions: profs,
    specialization: profs.join(' · '),
    mediaSectionTitle: 'Showreel',
  };
}

function main() {
  const csvPath = findCsvPath();
  const raw = fs.readFileSync(csvPath, 'utf8');
  const rows = parseCSV(raw);
  if (rows.length < 2) throw new Error('CSV contains no participant rows');

  // Parse rows and deduplicate by email (keeping latest submission per person per TZ "Одному человеку соответствует один профиль")
  const byEmail = new Map();

  for (let i = 1; i < rows.length; i++) {
    const cols = rows[i];
    const name = normalizeName(cols[1] || '');
    if (!name) continue;

    const email = cleanText(cols[3]).toLowerCase();
    const dedupeKey = email || slugify(name);

    const locations = parseLocations(cols[4]);
    const languages = parseLanguages(cols[5]);
    const education = parseListField(cols[6]);
    const awards = parseListField(cols[7]);
    const skills = parseSkills(cols[8]);
    const links = parseLinks(cols[9]);
    const photos = parsePhotos(cols[10]);

    const { professions, specialization, mediaSectionTitle } = inferProfessions({
      rawProfession: cols[12],
      education,
      awards,
      skills,
      links,
    });

    const projectsRaw = parseListField(cols[13]);
    const projects = projectsRaw.map((p) => ({ title: p }));

    const participant = {
      id: slugify(name),
      slug: slugify(name),
      name,
      professions,
      specialization,
      mediaSectionTitle,
      locations,
      countries: [...new Set(locations.map((l) => l.country))],
      languages,
      languageNames: [...new Set(languages.map((l) => l.name))],
      education,
      awards,
      skills,
      projects,
      links,
      photos,
      contactEmail: cleanText(cols[3]) || undefined,
    };

    // Overwrite earlier entry if person submitted updated questionnaire
    byEmail.set(dedupeKey, participant);
  }

  const participants = Array.from(byEmail.values());

  // Ensure unique slugs
  const seenSlugs = new Set();
  for (const p of participants) {
    let candidate = p.slug;
    let n = 2;
    while (seenSlugs.has(candidate)) {
      candidate = `${p.slug}-${n++}`;
    }
    p.slug = candidate;
    p.id = candidate;
    seenSlugs.add(candidate);
  }

  const outFile = path.join(ROOT, 'src', 'data', 'participants.json');
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(participants, null, 2), 'utf8');
  console.log(`Imported ${participants.length} unique participants into ${outFile}`);
}

main();
