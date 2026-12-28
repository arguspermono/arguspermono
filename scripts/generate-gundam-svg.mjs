import fs from "node:fs";
import path from "node:path";

const username = process.env.GH_USER || "arguspermono";
const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "";
const generatedAt = new Date();
const year = generatedAt.getUTCFullYear();

// Flat RX-78 Gundam tokens on flat dark surfaces
const PALETTE = {
  white: "#F4F6F8",
  blue: "#2563EB",
  red: "#EF4444",
  yellow: "#FACC15",
  bg: "#0B0F19",
  panel: "#111827",
  track: "#1E293B",
  rule: "#1E293B",
  muted: "#64748B",
  label: "#94A3B8",
  meta: "#CBD5E1",
};

const FONT_STACK = "'JetBrains Mono', 'IBM Plex Mono', ui-monospace, monospace";
const ACCENT_CYCLE = [PALETTE.blue, PALETTE.yellow, PALETTE.white, PALETTE.red];
const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const HERO_ROLES = [
  { label: "Backend Developer", bg: PALETTE.blue, fg: PALETTE.white },
  { label: "Mobile Developer", bg: PALETTE.yellow, fg: PALETTE.bg },
  { label: "Unity Developer", bg: PALETTE.white, fg: PALETTE.bg },
  { label: "3D Artist", bg: PALETTE.red, fg: PALETTE.white },
];

// Uniform 12x12 monochrome icons for for-the-badge style tech chips
const TECH_ICON = {
  code: (c) => `<path d="M4.2 2.8L1.2 6l3 3.2M7.8 2.8l3 3.2-3 3.2" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  web: (c) => `<circle cx="6" cy="6" r="4.5" fill="none" stroke="${c}" stroke-width="1.3"/><path d="M1.8 6h8.4M6 1.5a6.2 6.2 0 0 1 0 9M6 1.5a6.2 6.2 0 0 0 0 9" fill="none" stroke="${c}" stroke-width="1.1"/>`,
  bolt: (c) => `<path d="M7 1.2L2.4 7h3.5L4.8 10.8 9.6 5H6.1z" fill="${c}"/>`,
  layers: (c) => `<path d="M6 1.8L1.4 4.5 6 7.2l4.6-2.7zM1.4 7.3L6 10l4.6-2.7" fill="none" stroke="${c}" stroke-width="1.3" stroke-linejoin="round"/>`,
  phone: (c) => `<rect x="3.4" y="1.4" width="5.2" height="9.2" rx="1" fill="none" stroke="${c}" stroke-width="1.3"/><circle cx="6" cy="8.9" r="0.65" fill="${c}"/>`,
  db: (c) => `<ellipse cx="6" cy="3" rx="4" ry="1.5" fill="none" stroke="${c}" stroke-width="1.2"/><path d="M2 3v6c0 .8 1.8 1.5 4 1.5s4-.7 4-1.5V3M2 6c0 .8 1.8 1.5 4 1.5s4-.7 4-1.5" fill="none" stroke="${c}" stroke-width="1.1"/>`,
  eye: (c) => `<path d="M1.2 6s1.9-3.1 4.8-3.1S10.8 6 10.8 6 8.9 9.1 6 9.1 1.2 6 1.2 6z" fill="none" stroke="${c}" stroke-width="1.2"/><circle cx="6" cy="6" r="1.4" fill="${c}"/>`,
  spark: (c) => `<path d="M6 1.2L7.3 4.7 10.8 6 7.3 7.3 6 10.8 4.7 7.3 1.2 6 4.7 4.7z" fill="${c}"/>`,
  cube: (c) => `<path d="M6 1.4L10.4 4v4L6 10.6 1.6 8V4z" fill="none" stroke="${c}" stroke-width="1.2" stroke-linejoin="round"/><path d="M1.6 4L6 6.5 10.4 4M6 6.5v4.1" fill="none" stroke="${c}" stroke-width="1.05"/>`,
  chip: (c) => `<rect x="3.4" y="3.4" width="5.2" height="5.2" rx="0.8" fill="none" stroke="${c}" stroke-width="1.2"/><path d="M4.8 1.2v2.2M7.2 1.2v2.2M4.8 8.6v2.2M7.2 8.6v2.2M1.2 4.8h2.2M1.2 7.2h2.2M8.6 4.8h2.2M8.6 7.2h2.2" stroke="${c}" stroke-width="1"/>`,
  cloud: (c) => `<path d="M3.6 9.2h5.4a2.1 2.1 0 0 0 .25-4.2A2.8 2.8 0 0 0 3.9 4.4a2.25 2.25 0 0 0-.3 4.8z" fill="none" stroke="${c}" stroke-width="1.2" stroke-linejoin="round"/>`,
  git: (c) => `<circle cx="3.4" cy="3" r="1.2" fill="none" stroke="${c}" stroke-width="1.1"/><circle cx="3.4" cy="9" r="1.2" fill="none" stroke="${c}" stroke-width="1.1"/><circle cx="8.6" cy="6" r="1.2" fill="none" stroke="${c}" stroke-width="1.1"/><path d="M3.4 4.2v3.6M3.4 4.2c0 1.6 1.6 1.8 4 1.8" fill="none" stroke="${c}" stroke-width="1.1"/>`,
  box: (c) => `<rect x="1.6" y="4.5" width="2.7" height="2.7" fill="${c}"/><rect x="4.6" y="4.5" width="2.7" height="2.7" fill="${c}" opacity="0.82"/><rect x="7.6" y="4.5" width="2.7" height="2.7" fill="${c}" opacity="0.65"/><rect x="4.6" y="1.5" width="2.7" height="2.7" fill="${c}" opacity="0.5"/>`,
};

const STACK_GROUPS = [
  {
    label: "WEB & APP",
    color: PALETTE.blue,
    iconFg: PALETTE.white,
    items: [
      { name: "PHP", icon: "code" },
      { name: "Laravel", icon: "layers" },
      { name: "Python", icon: "code" },
      { name: "FastAPI", icon: "bolt" },
      { name: "React", icon: "web" },
      { name: "Vue", icon: "layers" },
      { name: "Tailwind", icon: "spark" },
      { name: "Flutter", icon: "phone" },
    ],
  },
  {
    label: "DATA & AI",
    color: PALETTE.yellow,
    iconFg: PALETTE.bg,
    items: [
      { name: "MySQL", icon: "db" },
      { name: "PostgreSQL", icon: "db" },
      { name: "Supabase", icon: "bolt" },
      { name: "OpenCV", icon: "eye" },
      { name: "TensorFlow", icon: "spark" },
      { name: "PyTorch", icon: "spark" },
    ],
  },
  {
    label: "GAME & 3D",
    color: PALETTE.white,
    iconFg: PALETTE.bg,
    items: [
      { name: "Unity", icon: "cube" },
      { name: "C#", icon: "code" },
      { name: "C++", icon: "code" },
      { name: "Blender", icon: "cube" },
      { name: "WebAR", icon: "eye" },
    ],
  },
  {
    label: "IOT & CLOUD",
    color: PALETTE.red,
    iconFg: PALETTE.white,
    items: [
      { name: "Arduino", icon: "chip" },
      { name: "ESP32", icon: "chip" },
      { name: "Docker", icon: "box" },
      { name: "Cloud Run", icon: "cloud" },
      { name: "Vertex AI", icon: "spark" },
      { name: "Git", icon: "git" },
    ],
  },
];

const ACTIVE_BUILDS = [
  {
    name: "PT Prima Visi Globalindo",
    focus: "Backend engineering internship",
    badge: "BACKEND INTERN",
    color: PALETTE.white,
    fg: PALETTE.bg,
  },
  {
    name: "ENT PENS",
    focus: "Student organization leadership & web",
    badge: "CHAIR & WEBMASTER",
    color: PALETTE.yellow,
    fg: PALETTE.bg,
  },
  {
    name: "WarNet",
    focus: "Civic ticketing and receipt OCR",
    badge: "STACK 2026 SEMIFINALIST",
    color: PALETTE.blue,
    fg: PALETTE.white,
  },
  {
    name: "MediaPENS & ENT Crews",
    focus: "Campus media and WebAR experience",
    badge: "PCFEST 2026 3RD PLACE",
    color: PALETTE.blue,
    fg: PALETTE.white,
  },
  {
    name: "Aura-Agent",
    focus: "Multimodal claim verification",
    badge: "CLOUD RUN & VERTEX AI",
    color: PALETTE.white,
    fg: PALETTE.bg,
  },
  {
    name: "MBG Arcade",
    focus: "Unity game and Arduino serial link",
    badge: "HARDWARE CONTROLLER",
    color: PALETTE.yellow,
    fg: PALETTE.bg,
  },
  {
    name: "ParkCore",
    focus: "IoT smart parking digital twin",
    badge: "3D SIMULATOR",
    color: PALETTE.red,
    fg: PALETTE.white,
  },
];

const SOCIAL_ICONS = {
  portfolio: (c) => `<circle cx="9" cy="9" r="7" fill="none" stroke="${c}" stroke-width="1.6"/><path d="M2.4 9h13.2M9 2a9.8 9.8 0 0 1 0 14M9 2a9.8 9.8 0 0 0 0 14" fill="none" stroke="${c}" stroke-width="1.3"/>`,
  instagram: (c) => `<rect x="2.2" y="2.2" width="13.6" height="13.6" rx="3.6" fill="none" stroke="${c}" stroke-width="1.6"/><circle cx="9" cy="9" r="3.2" fill="none" stroke="${c}" stroke-width="1.5"/><circle cx="12.9" cy="5.1" r="0.9" fill="${c}"/>`,
  itch: (c) => `<path d="M2.8 4h12.4l1.1 2.8a1.8 1.8 0 0 1-3.5.55 1.8 1.8 0 0 1-3.8 0 1.8 1.8 0 0 1-3.8 0 1.8 1.8 0 0 1-3.5-.55z" fill="none" stroke="${c}" stroke-width="1.4" stroke-linejoin="round"/><path d="M3.2 8.8v5.6a1.2 1.2 0 0 0 1.2 1.2h9.2a1.2 1.2 0 0 0 1.2-1.2V8.8" fill="none" stroke="${c}" stroke-width="1.4"/><path d="M6.8 12.4h4.4M9 10.2v4.4" stroke="${c}" stroke-width="1.3" stroke-linecap="round"/>`,
};

const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "arguspermono-gundam-profile",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

async function fetchJson(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { ...headers, ...options.headers } });
  if (!response.ok) {
    throw new Error(`GitHub API returned HTTP ${response.status} for ${url}`);
  }
  return response.json();
}

function escapeXml(value) {
  return String(value).replace(/[<>&"']/g, (char) => {
    const entities = { "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" };
    return entities[char];
  });
}

function computeStreaks(days) {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  let longest = 0;
  let running = 0;
  let activeDays = 0;
  for (const day of sorted) {
    if (day.contributionCount > 0) {
      running += 1;
      activeDays += 1;
      if (running > longest) longest = running;
    } else {
      running = 0;
    }
  }
  const activeDates = new Set(sorted.filter((d) => d.contributionCount > 0).map((d) => d.date));
  const cursor = new Date(`${generatedAt.toISOString().slice(0, 10)}T00:00:00Z`);
  if (!activeDates.has(cursor.toISOString().slice(0, 10))) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  let current = 0;
  while (activeDates.has(cursor.toISOString().slice(0, 10))) {
    current += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return { current, longest, activeDays };
}

function monthTotals(days) {
  const totals = new Array(12).fill(0);
  for (const day of days) {
    const date = new Date(`${day.date}T00:00:00Z`);
    if (date.getUTCFullYear() === year) totals[date.getUTCMonth()] += day.contributionCount;
  }
  return totals;
}

function loadLogoDataUri() {
  const logoPath = path.resolve("assets/img/logo-w.png");
  if (!fs.existsSync(logoPath)) return null;
  const buf = fs.readFileSync(logoPath);
  return `data:image/png;base64,${buf.toString("base64")}`;
}

// Flat for-the-badge style social link badge (left solid icon cap + right flat surface, no double borders)
function buildLinkBadge(iconKey, label, accent, iconFg, width = 308) {
  const capW = 48;
  const iconSvg = SOCIAL_ICONS[iconKey](iconFg);
  const clipId = `badge-clip-${iconKey}`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="42" viewBox="0 0 ${width} 42" role="img" aria-label="${escapeXml(label)}">
  <defs>
    <clipPath id="${clipId}"><rect x="0" y="0" width="${width}" height="42" rx="6"/></clipPath>
  </defs>
  <g clip-path="url(#${clipId})">
    <rect x="0" y="0" width="${width}" height="42" fill="${PALETTE.panel}"/>
    <rect x="0" y="0" width="${capW}" height="42" fill="${accent}"/>
    <g transform="translate(15 12)">${iconSvg}</g>
    <text x="${capW + Math.round((width - capW) / 2)}" y="25.5" text-anchor="middle" fill="${PALETTE.white}" font-family="${FONT_STACK}" font-size="13" font-weight="700" letter-spacing="0.2">${escapeXml(label)}</text>
  </g>
</svg>
`;
}

function buildRotatingRolePills() {
  const cycleSec = 12;
  const pillX = 116;
  const pillY = 72;
  const pillH = 28;
  const pillW = 196; // Unified width so header never shifts visually
  return HERO_ROLES.map((role, i) => {
    const slot = 1 / HERO_ROLES.length;
    const t0 = (i * slot).toFixed(4);
    const t1 = (i * slot + 0.03).toFixed(4);
    const t2 = ((i + 1) * slot - 0.04).toFixed(4);
    const t3 = ((i + 1) * slot).toFixed(4);

    let keyTimes;
    let values;
    if (i === 0) {
      keyTimes = `0;${t2};${t3};1`;
      values = "1;1;0;0";
    } else if (i === HERO_ROLES.length - 1) {
      keyTimes = `0;${t0};${t1};0.96;1`;
      values = "0;0;1;1;0";
    } else {
      keyTimes = `0;${t0};${t1};${t2};${t3};1`;
      values = "0;0;1;1;0;0";
    }

    return `<g opacity="${i === 0 ? 1 : 0}">
      <rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="4" fill="${role.bg}"/>
      <text x="${pillX + pillW / 2}" y="${pillY + 18.5}" text-anchor="middle" fill="${role.fg}" font-family="${FONT_STACK}" font-size="13" font-weight="700" letter-spacing="0.3">${escapeXml(role.label)}</text>
      <animate attributeName="opacity" values="${values}" keyTimes="${keyTimes}" dur="${cycleSec}s" repeatCount="indefinite"/>
    </g>`;
  }).join("\n    ");
}

function buildHero(user) {
  const handle = escapeXml(user.login);
  const logoUri = loadLogoDataUri();

  // Marquee clipped inside safe horizontal padding (x=36..924) so edges never clip awkwardly
  const marqueeLine = "BACKEND DEVELOPER   ■   MOBILE DEVELOPER   ■   UNITY DEVELOPER   ■   3D ARTIST   ■   ";
  const charW = 14.4;
  const loopWidth = Math.round(marqueeLine.length * charW);
  const cycleMarkup = `<text x="0" y="382" xml:space="preserve" textLength="${loopWidth}" lengthAdjust="spacing" fill="${PALETTE.bg}" font-family="${FONT_STACK}" font-size="18" font-weight="700" letter-spacing="0.8">${escapeXml(marqueeLine)}</text>`;

  const logoMarkup = logoUri
    ? `<image href="${logoUri}" x="716" y="102" width="184" height="184" preserveAspectRatio="xMidYMid meet"/>`
    : `<text x="808" y="200" text-anchor="middle" fill="${PALETTE.white}" font-family="${FONT_STACK}" font-size="36" font-weight="800">ARGS</text>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="412" viewBox="0 0 960 412" overflow="hidden" role="img" aria-labelledby="title desc">
  <title id="title">Arya Bagus Permono</title>
  <desc id="desc">Hero banner for Arya Bagus Permono with rotating role pill, ARGS logo, Surabaya availability, and padded role marquee.</desc>
  <defs>
    <clipPath id="marquee-clip">
      <rect x="36" y="352" width="888" height="46"/>
    </clipPath>
  </defs>

  <rect x="0" y="0" width="960" height="412" rx="10" fill="${PALETTE.bg}"/>
  <path d="M10 0H950A10 10 0 0 1 960 10V4H0V10A10 10 0 0 1 10 0Z" fill="${PALETTE.blue}"/>

  <g font-family="${FONT_STACK}">
    <text x="36" y="38" fill="${PALETTE.meta}" font-size="12" font-weight="700" letter-spacing="1">@${handle.toUpperCase()}</text>
    <text x="924" y="38" text-anchor="end" fill="${PALETTE.meta}" font-size="12" font-weight="700" letter-spacing="1">SURABAYA, ID</text>
    <line x1="36" y1="52" x2="924" y2="52" stroke="${PALETTE.rule}" stroke-width="1"/>
  </g>

  <line x1="664" y1="72" x2="664" y2="320" stroke="${PALETTE.rule}" stroke-width="1"/>

  <g id="copy-column" font-family="${FONT_STACK}">
    <text x="36" y="91" fill="${PALETTE.yellow}" font-size="14" font-weight="700" letter-spacing="0.8">HI, I&apos;M</text>
    ${buildRotatingRolePills()}

    <text x="36" y="160" fill="${PALETTE.white}" font-size="56" font-weight="800" letter-spacing="0.4">ARYA BAGUS</text>
    <text x="36" y="196" fill="${PALETTE.blue}" font-size="22" font-weight="700" letter-spacing="1">MULTIMEDIA ENGINEER</text>

    <text x="36" y="232" fill="${PALETTE.meta}" font-size="13">D4 Teknologi Rekayasa Multimedia, Year 3 · PENS Surabaya</text>
    <text x="36" y="253" fill="${PALETTE.label}" font-size="12.5">Former Chair &amp; Webmaster, ENT PENS (2024 to 2026)</text>

    <line x1="36" y1="274" x2="636" y2="274" stroke="${PALETTE.rule}" stroke-width="1"/>

    <rect x="36" y="290" width="8" height="8" rx="1" fill="${PALETTE.red}"/>
    <text x="54" y="298.5" fill="${PALETTE.yellow}" font-size="12.5" font-weight="700" letter-spacing="0.6">INTERNSHIP · JAN TO JUN 2027 · EAST JAVA</text>
    <text x="36" y="320" fill="${PALETTE.meta}" font-size="12.5">Backend · Full Stack · Unity · AI &amp; CV · IoT &amp; AR</text>
  </g>

  <g id="logo-column">
    <rect x="692" y="78" width="232" height="232" rx="8" fill="${PALETTE.panel}"/>
    ${logoMarkup}
  </g>

  <path d="M0 350H960V402A10 10 0 0 1 950 412H10A10 10 0 0 1 0 402Z" fill="${PALETTE.white}"/>
  <rect x="0" y="347" width="960" height="3" fill="${PALETTE.yellow}"/>
  <g clip-path="url(#marquee-clip)">
    <g>
      <animateTransform attributeName="transform" type="translate" from="36 0" to="${36 - loopWidth} 0" dur="34s" repeatCount="indefinite"/>
      <g transform="translate(0 0)">${cycleMarkup}</g>
      <g transform="translate(${loopWidth} 0)">${cycleMarkup}</g>
    </g>
  </g>
</svg>
`;
}

// Flat for-the-badge style tech chips: solid colored left icon cap + flat dark surface label
function buildStack() {
  const capW = 24;
  const rows = STACK_GROUPS.map((group, rowIndex) => {
    const y = 78 + rowIndex * 46;
    let cursorX = 148;
    const chips = group.items.map((item, itemIndex) => {
      const labelW = Math.max(36, Math.round(item.name.length * 7.2 + 14));
      const chipW = capW + labelW;
      const iconMarkup = TECH_ICON[item.icon](group.iconFg);
      const chipId = `chip-${rowIndex}-${itemIndex}`;
      const chip = `<g clip-path="url(#${chipId})">
      <rect x="${cursorX}" y="${y}" width="${chipW}" height="30" fill="${PALETTE.panel}"/>
      <rect x="${cursorX}" y="${y}" width="${capW}" height="30" fill="${group.color}"/>
      <g transform="translate(${cursorX + 6} ${y + 9})">${iconMarkup}</g>
      <text x="${cursorX + capW + Math.round(labelW / 2)}" y="${y + 19.5}" text-anchor="middle" fill="${PALETTE.white}" font-size="11" font-weight="700">${escapeXml(item.name)}</text>
    </g>`;
      const clip = `<clipPath id="${chipId}"><rect x="${cursorX}" y="${y}" width="${chipW}" height="30" rx="4"/></clipPath>`;
      cursorX += chipW + 6;
      return { chip, clip };
    });

    return {
      clips: chips.map((c) => c.clip).join("\n    "),
      markup: `<text x="36" y="${y + 19.5}" fill="${group.color}" font-size="11.5" font-weight="700" letter-spacing="0.8">${escapeXml(group.label)}</text>
    ${chips.map((c) => c.chip).join("\n    ")}`,
    };
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="270" viewBox="0 0 960 270" overflow="hidden" role="img" aria-labelledby="title desc">
  <title id="title">Tech Stack</title>
  <desc id="desc">Uniform flat badges grouped across web, data and AI, game and 3D, and IoT and cloud.</desc>
  <defs>
    ${rows.map((r) => r.clips).join("\n    ")}
  </defs>

  <rect x="0" y="0" width="960" height="270" rx="10" fill="${PALETTE.bg}"/>
  <path d="M10 0H950A10 10 0 0 1 960 10V4H0V10A10 10 0 0 1 10 0Z" fill="${PALETTE.blue}"/>

  <g font-family="${FONT_STACK}">
    <text x="36" y="42" fill="${PALETTE.yellow}" font-size="13.5" font-weight="700" letter-spacing="1.2">TECH STACK</text>
    <text x="924" y="42" text-anchor="end" fill="${PALETTE.label}" font-size="11.5">Core Tools &amp; Platforms</text>
    <line x1="36" y1="56" x2="924" y2="56" stroke="${PALETTE.rule}" stroke-width="1"/>
    ${rows.map((r) => r.markup).join("\n    ")}
  </g>
</svg>
`;
}

function buildSmoothAreaPath(points, baselineY) {
  if (!points.length) return { line: "", area: "" };
  let line = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    line += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  const last = points[points.length - 1];
  const first = points[0];
  const area = `${line} L ${last.x.toFixed(1)} ${baselineY.toFixed(1)} L ${first.x.toFixed(1)} ${baselineY.toFixed(1)} Z`;
  return { line, area };
}

function buildStats({ user, repos, stars, pullRequests, commits, days, dataSource }) {
  const languages = new Map();
  for (const repo of repos) {
    if (repo.language) languages.set(repo.language, (languages.get(repo.language) || 0) + 1);
  }
  const rankedLanguages = [...languages.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const totalTaggedRepos = Math.max(1, [...languages.values()].reduce((sum, count) => sum + count, 0));
  const maxLanguageCount = Math.max(1, ...rankedLanguages.map(([, count]) => count));

  const languageRows = rankedLanguages.length
    ? rankedLanguages.map(([language, count], index) => {
      const y = 128 + index * 29;
      const barWidth = Math.max(8, Math.round((count / maxLanguageCount) * 168));
      const share = Math.round((count / totalTaggedRepos) * 100);
      return `<text x="504" y="${y}" fill="${PALETTE.white}" font-size="12.5" font-weight="700">${escapeXml(language.slice(0, 12))}</text>
      <rect x="614" y="${y - 9}" width="168" height="8" rx="2" fill="${PALETTE.track}"/>
      <rect x="614" y="${y - 9}" width="${barWidth}" height="8" rx="2" fill="${ACCENT_CYCLE[index % ACCENT_CYCLE.length]}"/>
      <text x="904" y="${y}" text-anchor="end" fill="${PALETTE.label}" font-size="11">${count} repo${count === 1 ? "" : "s"} (${share}%)</text>`;
    }).join("\n")
    : `<text x="504" y="128" fill="${PALETTE.label}" font-size="12">No public language data</text>`;

  const monthly = monthTotals(days);
  const maxMonth = Math.max(1, ...monthly);
  const totalYearContributions = monthly.reduce((sum, value) => sum + value, 0);
  const { current: streak, longest: longestStreak, activeDays } = computeStreaks(days);
  const isCalendar = dataSource === "github-contribution-calendar";

  const metrics = [
    {
      label: isCalendar ? `${year} COMMITS` : "RECENT COMMITS",
      value: commits,
      note: isCalendar ? `${totalYearContributions} total contributions` : "Public push events",
      color: commits > 0 ? PALETTE.white : PALETTE.label,
    },
    {
      label: "PULL REQUESTS",
      value: pullRequests,
      note: "Authored via GitHub",
      color: PALETTE.blue,
    },
    {
      label: "REPOSITORIES",
      value: repos.length,
      note: "Owned public repos",
      color: PALETTE.white,
    },
    longestStreak > 1
      ? { label: "LONGEST STREAK", value: `${longestStreak}d`, note: `${activeDays} active days`, color: PALETTE.yellow }
      : { label: "LANGUAGES", value: languages.size, note: "Primary repo stacks", color: PALETTE.yellow },
  ];

  const metricCards = metrics.map((metric, index) => {
    const x = 36 + (index % 2) * 218;
    const y = 76 + Math.floor(index / 2) * 98;
    return `<g data-metric-box="${x},${y},206,86">
      <rect x="${x}" y="${y}" width="206" height="86" rx="6" fill="${PALETTE.panel}"/>
      <rect x="${x}" y="${y}" width="3" height="86" rx="1" fill="${metric.color}"/>
      <text x="${x + 18}" y="${y + 24}" fill="${PALETTE.label}" font-size="10.5" font-weight="700" letter-spacing="0.6">${escapeXml(metric.label)}</text>
      <text x="${x + 18}" y="${y + 56}" fill="${metric.color}" font-size="29" font-weight="700">${escapeXml(metric.value)}</text>
      <text x="${x + 18}" y="${y + 74}" fill="${PALETTE.muted}" font-size="10">${escapeXml(metric.note)}</text>
    </g>`;
  }).join("\n");

  const chartLeft = 72;
  const chartRight = 900;
  const chartTop = 332;
  const chartBottom = 452;
  const chartH = chartBottom - chartTop;
  const stepX = (chartRight - chartLeft) / 11;

  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((level) => {
    const y = chartBottom - level * chartH;
    const val = Math.round(level * maxMonth);
    return `<line x1="${chartLeft}" y1="${y.toFixed(1)}" x2="${chartRight}" y2="${y.toFixed(1)}" stroke="${PALETTE.track}" stroke-dasharray="${level === 0 ? "none" : "4 4"}"/>
    <text x="${chartLeft - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="${PALETTE.muted}" font-size="10.5">${val}</text>`;
  }).join("\n    ");

  const points = monthly.map((count, index) => ({
    x: chartLeft + index * stepX,
    y: chartBottom - (count / maxMonth) * chartH,
    count,
    label: MONTH_LABELS[index],
  }));
  const { line, area } = buildSmoothAreaPath(points, chartBottom);

  const dots = points.map((pt) => {
    const isPeak = pt.count > 0 && pt.count >= maxMonth * 0.45;
    const fill = pt.count === 0 ? PALETTE.track : (isPeak ? PALETTE.red : PALETTE.blue);
    const labelText = isPeak || pt.count >= 15
      ? `<text x="${pt.x.toFixed(1)}" y="${(pt.y - 11).toFixed(1)}" text-anchor="middle" fill="${PALETTE.white}" font-size="10.5" font-weight="700">${pt.count}</text>`
      : "";
    return `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${pt.count === 0 ? 3 : 4.2}" fill="${fill}"/>
    ${labelText}
    <text x="${pt.x.toFixed(1)}" y="${chartBottom + 20}" text-anchor="middle" fill="${PALETTE.muted}" font-size="10.5">${pt.label}</text>`;
  }).join("\n    ");

  const scope = [
    isCalendar ? `${year} Contribution Calendar` : "Public Repository Snapshot",
    ...(streak > 1 ? [`${streak} day streak`] : []),
  ].join(" · ");

  const data = {
    username: user.login,
    year,
    dataSource,
    scope,
    commits,
    pullRequests,
    streak,
    longestStreak,
    activeDays,
    publicRepos: repos.length,
    stars,
    languageCount: languages.size,
    contributionDays: days,
    monthlyContributions: monthly,
    generatedAt: generatedAt.toISOString(),
  };

  // Flat solid fill (no linearGradient) under the contribution curve
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="524" viewBox="0 0 960 524" overflow="hidden" role="img" aria-labelledby="title desc">
  <title id="title">GitHub Statistics for ${escapeXml(user.login)}</title>
  <desc id="desc">Flat RX-78 GitHub statistics, primary language allocation, and monthly contribution graph.</desc>

  <rect x="0" y="0" width="960" height="524" rx="10" fill="${PALETTE.bg}"/>
  <path d="M10 0H950A10 10 0 0 1 960 10V4H0V10A10 10 0 0 1 10 0Z" fill="${PALETTE.blue}"/>

  <g font-family="${FONT_STACK}">
    <text x="36" y="42" fill="${PALETTE.yellow}" font-size="13.5" font-weight="700" letter-spacing="1.2">STATISTICS</text>
    <text x="924" y="42" text-anchor="end" fill="${PALETTE.label}" font-size="11.5">${escapeXml(scope)}</text>
    <line x1="36" y1="56" x2="924" y2="56" stroke="${PALETTE.rule}" stroke-width="1"/>
  </g>

  <g id="metrics-panel" font-family="${FONT_STACK}">
    ${metricCards}
  </g>

  <g id="language-panel" font-family="${FONT_STACK}">
    <rect x="480" y="76" width="444" height="184" rx="6" fill="${PALETTE.panel}"/>
    <text x="504" y="102" fill="${PALETTE.yellow}" font-size="11.5" font-weight="700" letter-spacing="0.8">LANGUAGES</text>
    <text x="904" y="102" text-anchor="end" fill="${PALETTE.muted}" font-size="10">PUBLIC REPOS</text>
    ${languageRows}
  </g>

  <g id="contribution-graph" font-family="${FONT_STACK}">
    <rect x="36" y="276" width="888" height="212" rx="6" fill="${PALETTE.panel}"/>
    <text x="56" y="304" fill="${PALETTE.yellow}" font-size="11.5" font-weight="700" letter-spacing="0.8">${year} CONTRIBUTION GRAPH</text>
    <text x="904" y="304" text-anchor="end" fill="${PALETTE.muted}" font-size="10.5">${totalYearContributions} contributions across ${activeDays} active days</text>
    ${gridLines}
    <path d="${area}" fill="${PALETTE.red}" fill-opacity="0.10"/>
    <path d="${line}" fill="none" stroke="${PALETTE.red}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
    ${dots}
  </g>

  <g font-family="${FONT_STACK}">
    <text x="36" y="509" fill="${PALETTE.muted}" font-size="10">Source GitHub ${isCalendar ? "GraphQL and REST" : "REST API"}</text>
    <text x="924" y="509" text-anchor="end" fill="${PALETTE.muted}" font-size="10">${escapeXml(user.login)} · PENS Surabaya</text>
  </g>
</svg>
`;

  return { svg, data };
}

function buildActiveBuilds() {
  const chipW = 196;
  const chipX = 908 - chipW;
  const rows = ACTIVE_BUILDS.map((build, index) => {
    const y = 76 + index * 48;
    return `<g>
      <rect x="36" y="${y}" width="888" height="40" rx="5" fill="${PALETTE.panel}"/>
      <rect x="36" y="${y}" width="3" height="40" rx="1" fill="${build.color}"/>
      <text x="56" y="${y + 24.5}" fill="${PALETTE.white}" font-size="13" font-weight="700">${escapeXml(build.name)}</text>
      <text x="316" y="${y + 24.5}" fill="${PALETTE.label}" font-size="12">${escapeXml(build.focus)}</text>
      <rect x="${chipX}" y="${y + 8}" width="${chipW}" height="24" rx="4" fill="${build.color}"/>
      <text x="${chipX + chipW / 2}" y="${y + 24}" text-anchor="middle" fill="${build.fg}" font-size="10.5" font-weight="700" letter-spacing="0.3">${escapeXml(build.badge)}</text>
    </g>`;
  }).join("\n    ");

  const height = 94 + ACTIVE_BUILDS.length * 48;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="${height}" viewBox="0 0 960 ${height}" overflow="hidden" role="img" aria-labelledby="title desc">
  <title id="title">Active Builds &amp; Milestones</title>
  <desc id="desc">Key engineering roles, competition milestones, and active builds by Arya Bagus Permono.</desc>

  <rect x="0" y="0" width="960" height="${height}" rx="10" fill="${PALETTE.bg}"/>
  <path d="M10 0H950A10 10 0 0 1 960 10V4H0V10A10 10 0 0 1 10 0Z" fill="${PALETTE.blue}"/>

  <g font-family="${FONT_STACK}">
    <text x="36" y="42" fill="${PALETTE.yellow}" font-size="13.5" font-weight="700" letter-spacing="1.2">ACTIVE BUILDS</text>
    <text x="924" y="42" text-anchor="end" fill="${PALETTE.label}" font-size="11.5">Roles &amp; Milestones</text>
    <line x1="36" y1="56" x2="924" y2="56" stroke="${PALETTE.rule}" stroke-width="1"/>
    ${rows}
  </g>
</svg>
`;
}

async function fetchContributionData() {
  if (!token) return null;
  const from = `${year}-01-01T00:00:00Z`;
  const query = `query($login: String!, $from: DateTime!, $to: DateTime!, $search: String!) {
    user(login: $login) {
      contributionsCollection(from: $from, to: $to) {
        totalCommitContributions
        contributionCalendar {
          weeks { contributionDays { date contributionCount } }
        }
      }
    }
    search(query: $search, type: ISSUE, first: 1) { issueCount }
  }`;
  const result = await fetchJson("https://api.github.com/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query,
      variables: { login: username, from, to: generatedAt.toISOString(), search: `author:${username} is:pr` },
    }),
  });
  if (result.errors?.length || !result.data?.user || !result.data.search) {
    throw new Error(`GitHub GraphQL response was incomplete: ${result.errors?.map((error) => error.message).join("; ") || "missing user or pull-request search data"}`);
  }
  const collection = result.data.user.contributionsCollection;
  const days = collection.contributionCalendar.weeks.flatMap((week) => week.contributionDays);
  return {
    commits: collection.totalCommitContributions,
    pullRequests: result.data.search.issueCount,
    days,
    dataSource: "github-contribution-calendar",
  };
}

function loadCachedCalendar() {
  const cachedPath = path.resolve("assets/gundam-data.json");
  if (!fs.existsSync(cachedPath)) return null;
  const cached = JSON.parse(fs.readFileSync(cachedPath, "utf8"));
  if (cached.dataSource === "github-contribution-calendar" && cached.contributionDays?.length) {
    return {
      commits: cached.commits,
      pullRequests: cached.pullRequests,
      days: cached.contributionDays,
      dataSource: cached.dataSource,
    };
  }
  return null;
}

async function fetchRestFallback() {
  const [events, pullRequestSearch] = await Promise.all([
    fetchJson(`https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=100`),
    fetchJson(`https://api.github.com/search/issues?q=${encodeURIComponent(`author:${username} is:pr`)}&per_page=1`),
  ]);
  const daysByDate = new Map();
  let commits = 0;
  for (const event of events) {
    if (event.type !== "PushEvent" || !event.created_at) continue;
    const eventDate = event.created_at.slice(0, 10);
    const count = event.payload?.commits?.length || 0;
    daysByDate.set(eventDate, (daysByDate.get(eventDate) || 0) + count);
    if (eventDate.startsWith(`${year}-`)) commits += count;
  }
  const start = new Date(Date.UTC(year, 0, 1));
  const today = new Date(`${generatedAt.toISOString().slice(0, 10)}T00:00:00Z`);
  const days = [];
  for (const date = start; date <= today; date.setUTCDate(date.getUTCDate() + 1)) {
    const dateString = date.toISOString().slice(0, 10);
    days.push({ date: dateString, contributionCount: daysByDate.get(dateString) || 0 });
  }
  return {
    commits,
    pullRequests: pullRequestSearch.total_count || 0,
    days,
    dataSource: "recent-public-push-events",
  };
}

const user = await fetchJson(`https://api.github.com/users/${encodeURIComponent(username)}`);
const repos = [];
for (let page = 1; ; page += 1) {
  const pageRepos = await fetchJson(`https://api.github.com/users/${encodeURIComponent(username)}/repos?type=owner&per_page=100&page=${page}`);
  repos.push(...pageRepos.filter((repo) => !repo.fork));
  if (pageRepos.length < 100) break;
}

let contributionData;
try {
  contributionData = await fetchContributionData();
} catch (error) {
  console.warn(`GraphQL contribution telemetry unavailable; ${error.message}`);
}
if (!contributionData) {
  contributionData = loadCachedCalendar() || await fetchRestFallback();
}

const stars = repos.reduce((total, repo) => total + (repo.stargazers_count || 0), 0);
const { svg, data } = buildStats({
  user,
  repos,
  stars,
  ...contributionData,
});

const outputDir = path.resolve("assets");
fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(path.join(outputDir, "gundam-hero.svg"), buildHero(user), "utf8");
fs.writeFileSync(path.join(outputDir, "gundam-stack.svg"), buildStack(), "utf8");
fs.writeFileSync(path.join(outputDir, "gundam-stats.svg"), svg, "utf8");
fs.writeFileSync(path.join(outputDir, "gundam-builds.svg"), buildActiveBuilds(), "utf8");
fs.writeFileSync(path.join(outputDir, "link-portfolio.svg"), buildLinkBadge("portfolio", "aryabaguspermono.my.id", PALETTE.yellow, PALETTE.bg, 308), "utf8");
fs.writeFileSync(path.join(outputDir, "link-instagram.svg"), buildLinkBadge("instagram", "@argus_.10", PALETTE.red, PALETTE.white, 308), "utf8");
fs.writeFileSync(path.join(outputDir, "link-itch.svg"), buildLinkBadge("itch", "argusknight10", PALETTE.blue, PALETTE.white, 308), "utf8");
fs.writeFileSync(path.join(outputDir, "gundam-data.json"), `${JSON.stringify(data)}\n`, "utf8");
console.log(`Generated flat RX-78 SVGs (${data.scope}).`);
