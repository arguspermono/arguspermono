import fs from "node:fs";
import path from "node:path";

const username = process.env.GH_USER || "arguspermono";
const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "";
const generatedAt = new Date();
const year = generatedAt.getUTCFullYear();

const PALETTE = {
  white: "#F4F6F8",
  blue: "#2563EB",
  red: "#EF4444",
  yellow: "#FACC15",
  bg: "#070B14",
  panel: "#0F172A",
  track: "#1E293B",
  border: "#263449",
  muted: "#64748B",
  label: "#94A3B8",
  meta: "#CBD5E1",
};

const FONT_STACK = "'JetBrains Mono', 'IBM Plex Mono', ui-monospace, monospace";
const MARQUEE_FONT = "'Arial Black', 'Impact', 'Inter', 'Helvetica Neue', sans-serif";
const ACCENT_CYCLE = [PALETTE.blue, PALETTE.yellow, PALETTE.white, PALETTE.red];
const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const HERO_ROLES = [
  { label: "Backend Developer", bg: PALETTE.blue, fg: PALETTE.white },
  { label: "Mobile Developer", bg: PALETTE.yellow, fg: PALETTE.bg },
  { label: "Unity Developer", bg: PALETTE.white, fg: PALETTE.bg },
  { label: "3D Artist", bg: PALETTE.red, fg: PALETTE.white },
];

// Compact 14x14 crisp monochrome/accent inline vector icons for tech stack chips
const TECH_ICON = {
  code: (c) => `<path d="M5 3.5L1.5 7 5 10.5M9 3.5L12.5 7 9 10.5" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  web: (c) => `<circle cx="7" cy="7" r="5" fill="none" stroke="${c}" stroke-width="1.4"/><path d="M2.2 7H11.8M7 2a7 7 0 0 1 0 10M7 2a7 7 0 0 0 0 10" fill="none" stroke="${c}" stroke-width="1.1"/>`,
  bolt: (c) => `<path d="M8.2 1.5L3 8h4l-1.2 4.5L11 6H7z" fill="${c}"/>`,
  layers: (c) => `<path d="M7 2L1.5 5 7 8l5.5-3zM1.5 8.2L7 11.2l5.5-3" fill="none" stroke="${c}" stroke-width="1.4" stroke-linejoin="round"/>`,
  phone: (c) => `<rect x="4" y="1.8" width="6" height="10.4" rx="1.2" fill="none" stroke="${c}" stroke-width="1.4"/><circle cx="7" cy="10.2" r="0.7" fill="${c}"/>`,
  db: (c) => `<ellipse cx="7" cy="3.6" rx="4.5" ry="1.8" fill="none" stroke="${c}" stroke-width="1.3"/><path d="M2.5 3.6v6.8c0 1 2 1.8 4.5 1.8s4.5-.8 4.5-1.8V3.6M2.5 7c0 1 2 1.8 4.5 1.8s4.5-.8 4.5-1.8" fill="none" stroke="${c}" stroke-width="1.2"/>`,
  eye: (c) => `<path d="M1.5 7s2.2-3.6 5.5-3.6S12.5 7 12.5 7 10.3 10.6 7 10.6 1.5 7 1.5 7z" fill="none" stroke="${c}" stroke-width="1.3"/><circle cx="7" cy="7" r="1.6" fill="${c}"/>`,
  spark: (c) => `<path d="M7 1.5L8.4 5.6 12.5 7 8.4 8.4 7 12.5 5.6 8.4 1.5 7 5.6 5.6z" fill="${c}"/>`,
  cube: (c) => `<path d="M7 1.8L12 4.6v4.8L7 12.2 2 9.4V4.6z" fill="none" stroke="${c}" stroke-width="1.3" stroke-linejoin="round"/><path d="M2 4.6L7 7.4l5-2.8M7 7.4v4.8" fill="none" stroke="${c}" stroke-width="1.1"/>`,
  chip: (c) => `<rect x="4" y="4" width="6" height="6" rx="1" fill="none" stroke="${c}" stroke-width="1.3"/><path d="M5.5 1.5v2.5M8.5 1.5v2.5M5.5 10v2.5M8.5 10v2.5M1.5 5.5H4M1.5 8.5H4M10 5.5h2.5M10 8.5h2.5" stroke="${c}" stroke-width="1.1"/>`,
  cloud: (c) => `<path d="M4.2 10.5h6.2a2.4 2.4 0 0 0 .3-4.8A3.2 3.2 0 0 0 4.5 5a2.6 2.6 0 0 0-.3 5.5z" fill="none" stroke="${c}" stroke-width="1.3" stroke-linejoin="round"/>`,
  git: (c) => `<circle cx="4" cy="3.5" r="1.4" fill="none" stroke="${c}" stroke-width="1.2"/><circle cx="4" cy="10.5" r="1.4" fill="none" stroke="${c}" stroke-width="1.2"/><circle cx="10" cy="7" r="1.4" fill="none" stroke="${c}" stroke-width="1.2"/><path d="M4 4.9v4.2M4 4.9c0 2 2 2.1 4.6 2.1" fill="none" stroke="${c}" stroke-width="1.2"/>`,
  box: (c) => `<rect x="2" y="5" width="3.2" height="3.2" fill="${c}"/><rect x="5.4" y="5" width="3.2" height="3.2" fill="${c}" opacity="0.8"/><rect x="8.8" y="5" width="3.2" height="3.2" fill="${c}" opacity="0.65"/><rect x="5.4" y="1.6" width="3.2" height="3.2" fill="${c}" opacity="0.5"/>`,
};

const STACK_GROUPS = [
  {
    label: "WEB & APP",
    color: PALETTE.blue,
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
    name: "Aura-Agent",
    focus: "Multimodal claim verification",
    badge: "Cloud Run & Vertex AI",
    color: PALETTE.white,
  },
  {
    name: "MBG Arcade",
    focus: "Unity game and Arduino serial link",
    badge: "Hardware Controller",
    color: PALETTE.yellow,
  },
  {
    name: "ParkCore",
    focus: "IoT smart parking digital twin",
    badge: "3D Simulator",
    color: PALETTE.red,
  },
  {
    name: "MediaPENS & ENT Crews",
    focus: "Campus media and WebAR experience",
    badge: "PCFEST 2026 3rd Place",
    color: PALETTE.blue,
  },
];

const SOCIAL_ICONS = {
  portfolio: (c) => `<circle cx="10" cy="10" r="8" fill="none" stroke="${c}" stroke-width="1.8"/><path d="M2.5 10h15M10 2a11 11 0 0 1 0 16M10 2a11 11 0 0 0 0 16" fill="none" stroke="${c}" stroke-width="1.5"/>`,
  instagram: (c) => `<rect x="2.5" y="2.5" width="15" height="15" rx="4.2" fill="none" stroke="${c}" stroke-width="1.8"/><circle cx="10" cy="10" r="3.6" fill="none" stroke="${c}" stroke-width="1.7"/><circle cx="14.3" cy="5.7" r="1" fill="${c}"/>`,
  itch: (c) => `<path d="M3.2 4.5h13.6l1.3 3.1a2 2 0 0 1-3.9.6 2 2 0 0 1-4.2 0 2 2 0 0 1-4.2 0 2 2 0 0 1-3.9-.6z" fill="none" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/><path d="M3.5 9.8v6.2a1.4 1.4 0 0 0 1.4 1.4h10.2a1.4 1.4 0 0 0 1.4-1.4V9.8" fill="none" stroke="${c}" stroke-width="1.6"/><path d="M7.6 13.8h4.8M10 11.4v4.8" stroke="${c}" stroke-width="1.4" stroke-linecap="round"/>`,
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

function buildLinkBadge(iconKey, label, accent, width = 308) {
  const iconSvg = SOCIAL_ICONS[iconKey](accent);
  const contentApproxW = label.length * 8.4 + 34;
  const startX = Math.max(20, Math.round((width - contentApproxW) / 2));
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="46" viewBox="0 0 ${width} 46" role="img" aria-label="${escapeXml(label)}">
  <rect x="1" y="1" width="${width - 2}" height="44" rx="8" fill="${PALETTE.panel}" stroke="${PALETTE.border}"/>
  <rect x="1" y="1" width="4" height="44" rx="2" fill="${accent}"/>
  <g transform="translate(${startX} 13)">${iconSvg}</g>
  <text x="${startX + 30}" y="28" fill="${PALETTE.white}" font-family="${FONT_STACK}" font-size="13.5" font-weight="700" letter-spacing="0.3">${escapeXml(label)}</text>
</svg>
`;
}

function buildRotatingRolePills() {
  const cycleSec = 12; // 3s per role
  const pillX = 122;
  const pillY = 69;
  const pillH = 30;
  return HERO_ROLES.map((role, i) => {
    const pillW = Math.max(118, Math.round(role.label.length * 9.2 + 28));
    // Keytimes for clean fade-in -> hold -> fade-out across 4 equal slots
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
      <rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="5" fill="${role.bg}"/>
      <text x="${pillX + pillW / 2}" y="${pillY + 20}" text-anchor="middle" fill="${role.fg}" font-family="${FONT_STACK}" font-size="13.5" font-weight="700" letter-spacing="0.4">${escapeXml(role.label)}</text>
      <animate attributeName="opacity" values="${values}" keyTimes="${keyTimes}" dur="${cycleSec}s" repeatCount="indefinite"/>
    </g>`;
  }).join("\n    ");
}

function buildHero(user) {
  const handle = escapeXml(user.login);
  const logoUri = loadLogoDataUri();

  // Portfolio-style running marquee (exact 4 roles, slightly slower 34s loop)
  const marqueeLine = "BACKEND DEVELOPER   ■   MOBILE DEVELOPER   ■   UNITY DEVELOPER   ■   3D ARTIST   ■   ";
  const charW = 19.8;
  const loopWidth = Math.round(marqueeLine.length * charW);
  const cycleMarkup = `<text x="0" y="388" xml:space="preserve" textLength="${loopWidth}" lengthAdjust="spacing" fill="${PALETTE.bg}" font-family="${MARQUEE_FONT}" font-size="27" font-weight="900" letter-spacing="0.4">${escapeXml(marqueeLine)}</text>`;

  const logoMarkup = logoUri
    ? `<image href="${logoUri}" x="708" y="96" width="192" height="192" preserveAspectRatio="xMidYMid meet"/>`
    : `<text x="804" y="200" text-anchor="middle" fill="${PALETTE.white}" font-family="${FONT_STACK}" font-size="36" font-weight="800">ARGS</text>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="422" viewBox="0 0 960 422" overflow="hidden" role="img" aria-labelledby="title desc">
  <title id="title">Arya Bagus Permono</title>
  <desc id="desc">Hero banner for Arya Bagus Permono with rotating role pill, ARGS logo, Surabaya availability, and animated role marquee.</desc>
  <defs>
    <clipPath id="marquee-clip">
      <path d="M12 346H948V400A10 10 0 0 1 938 410H22A10 10 0 0 1 12 400Z"/>
    </clipPath>
  </defs>

  <rect x="12" y="12" width="936" height="398" rx="10" fill="${PALETTE.bg}" stroke="${PALETTE.border}"/>
  <path d="M22 12H938V16H22z" fill="${PALETTE.blue}"/>

  <g font-family="${FONT_STACK}">
    <text x="40" y="42" fill="${PALETTE.meta}" font-size="12.5" font-weight="600" letter-spacing="1">@${handle.toUpperCase()}</text>
    <text x="920" y="42" text-anchor="end" fill="${PALETTE.meta}" font-size="12.5" font-weight="600" letter-spacing="1">SURABAYA, ID</text>
    <path d="M32 56H928" stroke="${PALETTE.border}"/>
  </g>

  <path d="M664 72V328" stroke="${PALETTE.border}"/>

  <g id="copy-column" font-family="${FONT_STACK}">
    <text x="40" y="89" fill="${PALETTE.yellow}" font-size="15" font-weight="700" letter-spacing="1.2">HI, I&apos;M</text>
    ${buildRotatingRolePills()}

    <text x="40" y="164" fill="${PALETTE.white}" font-size="60" font-weight="800" letter-spacing="0.5">ARYA BAGUS</text>

    <text x="40" y="202" fill="${PALETTE.blue}" font-size="25" font-weight="700" letter-spacing="1.2">MULTIMEDIA ENGINEER</text>

    <text x="40" y="236" fill="${PALETTE.meta}" font-size="13.5">D4 Teknologi Rekayasa Multimedia, Year 3 · PENS Surabaya</text>
    <text x="40" y="258" fill="${PALETTE.label}" font-size="13">Former Chairman &amp; Webmaster, ENT PENS (2024 to 2026)</text>

    <path d="M40 278H636" stroke="${PALETTE.border}"/>

    <rect x="40" y="294" width="8" height="8" rx="1" fill="${PALETTE.red}"/>
    <text x="58" y="303" fill="${PALETTE.yellow}" font-size="13" font-weight="700" letter-spacing="0.8">INTERNSHIP · JAN TO JUN 2027</text>
    <text x="40" y="325" fill="${PALETTE.meta}" font-size="13">Backend · Full Stack · Unity · AI &amp; CV · IoT &amp; AR</text>
  </g>

  <g id="logo-column">
    <rect x="692" y="80" width="224" height="224" rx="10" fill="${PALETTE.panel}" stroke="${PALETTE.border}"/>
    ${logoMarkup}
  </g>

  <path d="M12 346H948V400A10 10 0 0 1 938 410H22A10 10 0 0 1 12 400Z" fill="${PALETTE.white}"/>
  <rect x="12" y="344" width="936" height="3" fill="${PALETTE.yellow}"/>
  <g clip-path="url(#marquee-clip)">
    <g>
      <animateTransform attributeName="transform" type="translate" from="0 0" to="-${loopWidth} 0" dur="34s" repeatCount="indefinite"/>
      <g transform="translate(0 0)">${cycleMarkup}</g>
      <g transform="translate(${loopWidth} 0)">${cycleMarkup}</g>
    </g>
  </g>
</svg>
`;
}

function buildStack() {
  const rows = STACK_GROUPS.map((group, rowIndex) => {
    const y = 78 + rowIndex * 46;
    let cursorX = 166;
    const chips = group.items.map((item) => {
      const chipW = Math.max(66, Math.round(item.name.length * 7.8 + 34));
      const iconMarkup = TECH_ICON[item.icon](group.color);
      const chip = `<g>
      <rect x="${cursorX}" y="${y}" width="${chipW}" height="32" rx="5" fill="${PALETTE.panel}" stroke="${PALETTE.border}"/>
      <g transform="translate(${cursorX + 8} ${y + 9})">${iconMarkup}</g>
      <text x="${cursorX + 27}" y="${y + 21}" fill="${PALETTE.white}" font-size="12.5" font-weight="600">${escapeXml(item.name)}</text>
    </g>`;
      cursorX += chipW + 7;
      return chip;
    }).join("\n    ");

    return `<text x="36" y="${y + 21}" fill="${group.color}" font-size="12" font-weight="700" letter-spacing="1">${escapeXml(group.label)}</text>
    ${chips}`;
  }).join("\n  ");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="278" viewBox="0 0 960 278" overflow="hidden" role="img" aria-labelledby="title desc">
  <title id="title">Tech Stack</title>
  <desc id="desc">Technologies grouped across web, data and AI, game and 3D, and IoT and cloud with custom icons.</desc>

  <rect x="12" y="12" width="936" height="254" rx="10" fill="${PALETTE.bg}" stroke="${PALETTE.border}"/>
  <path d="M22 12H938V16H22z" fill="${PALETTE.blue}"/>

  <g font-family="${FONT_STACK}">
    <text x="36" y="46" fill="${PALETTE.yellow}" font-size="14" font-weight="700" letter-spacing="1.4">TECH STACK</text>
    <text x="924" y="46" text-anchor="end" fill="${PALETTE.label}" font-size="12">Core Tools &amp; Platforms</text>
    <path d="M36 60H924" stroke="${PALETTE.border}"/>
    ${rows}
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
      const y = 132 + index * 29;
      const barWidth = Math.max(8, Math.round((count / maxLanguageCount) * 165));
      const share = Math.round((count / totalTaggedRepos) * 100);
      return `<text x="506" y="${y}" fill="${PALETTE.white}" font-size="13" font-weight="600">${escapeXml(language.slice(0, 12))}</text>
      <rect x="618" y="${y - 9}" width="165" height="9" rx="2" fill="${PALETTE.track}"/>
      <rect x="618" y="${y - 9}" width="${barWidth}" height="9" rx="2" fill="${ACCENT_CYCLE[index % ACCENT_CYCLE.length]}"/>
      <text x="910" y="${y}" text-anchor="end" fill="${PALETTE.label}" font-size="11.5">${count} repo${count === 1 ? "" : "s"} (${share}%)</text>`;
    }).join("\n")
    : `<text x="506" y="132" fill="${PALETTE.label}" font-size="12">No public language data</text>`;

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
    const x = 44 + (index % 2) * 212;
    const y = 88 + Math.floor(index / 2) * 96;
    return `<g>
      <rect x="${x}" y="${y}" width="200" height="84" rx="6" fill="${PALETTE.bg}" stroke="${PALETTE.border}"/>
      <rect x="${x}" y="${y}" width="3.5" height="84" rx="1" fill="${metric.color}"/>
      <text x="${x + 16}" y="${y + 24}" fill="${PALETTE.label}" font-size="10.5" font-weight="600" letter-spacing="0.6">${escapeXml(metric.label)}</text>
      <text x="${x + 16}" y="${y + 56}" fill="${metric.color}" font-size="30" font-weight="700">${escapeXml(metric.value)}</text>
      <text x="${x + 16}" y="${y + 74}" fill="${PALETTE.muted}" font-size="10">${escapeXml(metric.note)}</text>
    </g>`;
  }).join("\n");

  const chartLeft = 68;
  const chartRight = 900;
  const chartTop = 344;
  const chartBottom = 468;
  const chartH = chartBottom - chartTop;
  const stepX = (chartRight - chartLeft) / 11;

  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((level) => {
    const y = chartBottom - level * chartH;
    const val = Math.round(level * maxMonth);
    return `<line x1="${chartLeft}" y1="${y.toFixed(1)}" x2="${chartRight}" y2="${y.toFixed(1)}" stroke="${PALETTE.track}" stroke-dasharray="${level === 0 ? "none" : "4 4"}"/>
    <text x="${chartLeft - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="${PALETTE.muted}" font-size="11">${val}</text>`;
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
      ? `<text x="${pt.x.toFixed(1)}" y="${(pt.y - 12).toFixed(1)}" text-anchor="middle" fill="${PALETTE.white}" font-size="11" font-weight="700">${pt.count}</text>`
      : "";
    return `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${pt.count === 0 ? 3 : 4.5}" fill="${fill}" stroke="${PALETTE.bg}" stroke-width="1.5"/>
    ${labelText}
    <text x="${pt.x.toFixed(1)}" y="${chartBottom + 20}" text-anchor="middle" fill="${PALETTE.muted}" font-size="11">${pt.label}</text>`;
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

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="546" viewBox="0 0 960 546" overflow="hidden" role="img" aria-labelledby="title desc">
  <title id="title">GitHub Statistics for ${escapeXml(user.login)}</title>
  <desc id="desc">Key GitHub statistics, primary language allocation, and smooth 2026 monthly contribution area graph.</desc>
  <defs>
    <linearGradient id="contrib-fill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${PALETTE.red}" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="${PALETTE.red}" stop-opacity="0.02"/>
    </linearGradient>
  </defs>

  <rect x="12" y="12" width="936" height="522" rx="10" fill="${PALETTE.bg}" stroke="${PALETTE.border}"/>
  <path d="M22 12H938V16H22z" fill="${PALETTE.blue}"/>

  <g font-family="${FONT_STACK}">
    <text x="36" y="46" fill="${PALETTE.yellow}" font-size="14" font-weight="700" letter-spacing="1.4">STATISTICS</text>
    <text x="924" y="46" text-anchor="end" fill="${PALETTE.label}" font-size="12">${escapeXml(scope)}</text>
  </g>

  <g id="metrics-panel" font-family="${FONT_STACK}">
    <rect x="32" y="72" width="436" height="206" rx="6" fill="${PALETTE.panel}" stroke="${PALETTE.border}"/>
    ${metricCards}
  </g>

  <g id="language-panel" font-family="${FONT_STACK}">
    <rect x="484" y="72" width="444" height="206" rx="6" fill="${PALETTE.panel}" stroke="${PALETTE.border}"/>
    <text x="506" y="102" fill="${PALETTE.yellow}" font-size="12.5" font-weight="700" letter-spacing="1">LANGUAGES</text>
    <text x="910" y="102" text-anchor="end" fill="${PALETTE.muted}" font-size="10.5">PUBLIC REPOS</text>
    ${languageRows}
  </g>

  <g id="contribution-graph" font-family="${FONT_STACK}">
    <rect x="32" y="294" width="896" height="208" rx="6" fill="${PALETTE.panel}" stroke="${PALETTE.border}"/>
    <text x="52" y="322" fill="${PALETTE.yellow}" font-size="12.5" font-weight="700" letter-spacing="1">${year} CONTRIBUTION GRAPH</text>
    <text x="908" y="322" text-anchor="end" fill="${PALETTE.muted}" font-size="11">${totalYearContributions} contributions across ${activeDays} active days</text>
    ${gridLines}
    <path d="${area}" fill="url(#contrib-fill)"/>
    <path d="${line}" fill="none" stroke="${PALETTE.red}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
    ${dots}
  </g>

  <g font-family="${FONT_STACK}">
    <text x="36" y="522" fill="${PALETTE.muted}" font-size="10.5">Source GitHub ${isCalendar ? "GraphQL and REST" : "REST API"}</text>
    <text x="924" y="522" text-anchor="end" fill="${PALETTE.muted}" font-size="10.5">${escapeXml(user.login)} · PENS Surabaya</text>
  </g>
</svg>
`;

  return { svg, data };
}

function buildActiveBuilds() {
  const rows = ACTIVE_BUILDS.map((build, index) => {
    const y = 78 + index * 54;
    const badgeW = Math.max(150, Math.round(build.badge.length * 7.4 + 28));
    const badgeX = 916 - badgeW;
    return `<g>
      <rect x="32" y="${y}" width="896" height="46" rx="6" fill="${PALETTE.panel}" stroke="${PALETTE.border}"/>
      <rect x="32" y="${y}" width="3.5" height="46" rx="1" fill="${build.color}"/>
      <text x="52" y="${y + 28}" fill="${PALETTE.white}" font-size="14" font-weight="700">${escapeXml(build.name)}</text>
      <text x="278" y="${y + 28}" fill="${PALETTE.label}" font-size="12.5">${escapeXml(build.focus)}</text>
      <rect x="${badgeX}" y="${y + 11}" width="${badgeW}" height="24" rx="4" fill="${PALETTE.bg}" stroke="${build.color}" stroke-opacity="0.7"/>
      <text x="${badgeX + badgeW / 2}" y="${y + 27}" text-anchor="middle" fill="${build.color}" font-size="11" font-weight="600">${escapeXml(build.badge)}</text>
    </g>`;
  }).join("\n    ");

  const height = 98 + ACTIVE_BUILDS.length * 54;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="${height}" viewBox="0 0 960 ${height}" overflow="hidden" role="img" aria-labelledby="title desc">
  <title id="title">Active Builds</title>
  <desc id="desc">Selected engineering builds and competition milestones by Arya Bagus Permono.</desc>

  <rect x="12" y="12" width="936" height="${height - 24}" rx="10" fill="${PALETTE.bg}" stroke="${PALETTE.border}"/>
  <path d="M22 12H938V16H22z" fill="${PALETTE.blue}"/>

  <g font-family="${FONT_STACK}">
    <text x="36" y="46" fill="${PALETTE.yellow}" font-size="14" font-weight="700" letter-spacing="1.4">ACTIVE BUILDS</text>
    <text x="924" y="46" text-anchor="end" fill="${PALETTE.label}" font-size="12">Selected Projects &amp; Milestones</text>
    <path d="M36 60H924" stroke="${PALETTE.border}"/>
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
fs.writeFileSync(path.join(outputDir, "link-portfolio.svg"), buildLinkBadge("portfolio", "aryabaguspermono.my.id", PALETTE.yellow, 308), "utf8");
fs.writeFileSync(path.join(outputDir, "link-instagram.svg"), buildLinkBadge("instagram", "@argus_.10", PALETTE.red, 308), "utf8");
fs.writeFileSync(path.join(outputDir, "link-itch.svg"), buildLinkBadge("itch", "argusknight10", PALETTE.blue, 308), "utf8");
fs.writeFileSync(path.join(outputDir, "gundam-data.json"), `${JSON.stringify(data)}\n`, "utf8");
console.log(`Generated hero, stack, stats, builds, and full-width link SVGs (${data.scope}).`);
