import fs from "node:fs";
import path from "node:path";

const username = process.env.GH_USER || "arguspermono";
const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "";
const generatedAt = new Date();
const year = generatedAt.getUTCFullYear();

// Strict 5-color palette: Black, White, Blue, Red, Yellow
const PALETTE = {
  black: "#000000",
  white: "#FFFFFF",
  blue: "#2563EB",
  red: "#EF4444",
  yellow: "#FACC15",
};

const FONT_STACK = "'Space Grotesk', ui-sans-serif, system-ui, sans-serif";
const ACCENT_CYCLE = [PALETTE.blue, PALETTE.yellow, PALETTE.white, PALETTE.red];
const MONTH_NAMES = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const SELECTED_WORK = [
  { name: "PT Prima Visi Globalindo", focus: "Backend engineering and API systems", badge: "Backend Intern", color: PALETTE.white, fg: PALETTE.black },
  { name: "ENT PENS", focus: "Organization leadership and campus web", badge: "Chair & Webmaster", color: PALETTE.yellow, fg: PALETTE.black },
  { name: "WarNet", focus: "Civic ticketing and receipt OCR", badge: "STACK 2026 Semifinalist", color: PALETTE.blue, fg: PALETTE.white },
  { name: "MediaPENS & ENT Crews", focus: "Campus media and WebAR experience", badge: "PCFEST 2026 3rd Place", color: PALETTE.blue, fg: PALETTE.white },
  { name: "Aura Agent", focus: "Multimodal claim verification", badge: "Cloud Run & Vertex AI", color: PALETTE.white, fg: PALETTE.black },
  { name: "MBG Arcade", focus: "Unity game and Arduino serial link", badge: "Hardware Controller", color: PALETTE.yellow, fg: PALETTE.black },
  { name: "ParkCore", focus: "IoT smart parking digital twin", badge: "3D Simulator", color: PALETTE.red, fg: PALETTE.white },
];

const TOOLBOX = [
  {
    label: "Web & App",
    color: PALETTE.blue,
    fg: PALETTE.white,
    items: [
      { name: "PHP", icon: "php" },
      { name: "Laravel", icon: "laravel" },
      { name: "Python", icon: "python" },
      { name: "FastAPI", icon: "fastapi" },
      { name: "React", icon: "react" },
      { name: "Vue", icon: "vue" },
      { name: "Tailwind", icon: "tailwind" },
      { name: "Flutter", icon: "flutter" },
    ],
  },
  {
    label: "Data & AI",
    color: PALETTE.yellow,
    fg: PALETTE.black,
    items: [
      { name: "MySQL", icon: "mysql" },
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "Supabase", icon: "supabase" },
      { name: "OpenCV", icon: "opencv" },
      { name: "TensorFlow", icon: "tensorflow" },
      { name: "PyTorch", icon: "pytorch" },
    ],
  },
  {
    label: "Game & 3D",
    color: PALETTE.white,
    fg: PALETTE.black,
    items: [
      { name: "Unity", icon: "unity" },
      { name: "C#", icon: "csharp" },
      { name: "C++", icon: "cpp" },
      { name: "Blender", icon: "blender" },
      { name: "WebAR", icon: "webar" },
    ],
  },
  {
    label: "IoT & Cloud",
    color: PALETTE.red,
    fg: PALETTE.white,
    items: [
      { name: "Arduino", icon: "arduino" },
      { name: "ESP32", icon: "esp32" },
      { name: "Google Cloud", icon: "googlecloud" },
      { name: "Git", icon: "git" },
    ],
  },
];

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

// Calm staggered SMIL opacity reveal (10s cycle, subtle settle, never frantic)
function calmFade(startFrac, peakFrac, dur = "10s") {
  const s = Math.max(0, Math.min(0.85, startFrac)).toFixed(3);
  const p = Math.max(0.02, Math.min(0.95, peakFrac)).toFixed(3);
  if (Number(s) === 0) {
    return `<animate attributeName="opacity" values="0.35;1;1" keyTimes="0;${p};1" dur="${dur}" repeatCount="indefinite"/>`;
  }
  return `<animate attributeName="opacity" values="0.35;0.35;1;1" keyTimes="0;${s};${p};1" dur="${dur}" repeatCount="indefinite"/>`;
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
  return `data:image/png;base64,${fs.readFileSync(logoPath).toString("base64")}`;
}

// Loads official Simple Icons SVG and tints strictly to our 5-color fg token
function loadIconMarkup(key, fgColor, size = 15) {
  if (key === "webar") {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${fgColor}" stroke-width="2.2" stroke-linejoin="round"><path d="M12 2L21 7v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/></svg>`;
  }
  const iconPath = path.resolve("assets/icons", `${key}.svg`);
  if (!fs.existsSync(iconPath)) return "";
  const raw = fs.readFileSync(iconPath, "utf8");
  const pathMatch = raw.match(/<path[^>]*d="([^"]+)"/i);
  if (!pathMatch) return "";
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24"><path d="${pathMatch[1]}" fill="${fgColor}"/></svg>`;
}

function buildHero(user) {
  const logoUri = loadLogoDataUri();
  // Exact center of right container (x=712, y=32, w=216, h=240 -> cx=820, cy=152)
  const logoSize = 152;
  const logoX = 712 + (216 - logoSize) / 2;
  const logoY = 32 + (240 - logoSize) / 2;
  const logoMarkup = logoUri
    ? `<image href="${logoUri}" x="${logoX}" y="${logoY}" width="${logoSize}" height="${logoSize}" preserveAspectRatio="xMidYMid meet">${calmFade(0.06, 0.16)}</image>`
    : `<text x="820" y="160" text-anchor="middle" fill="${PALETTE.white}" font-size="34" font-weight="700">ARGS</text>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="304" viewBox="0 0 960 304" overflow="hidden" role="img" aria-labelledby="title desc">
  <title id="title">Arya Bagus Permono</title>
  <desc id="desc">Profile header and availability summary for Arya Bagus Permono.</desc>
  <defs>
    <clipPath id="hero-reveal">
      <rect x="56" y="76" width="600" height="58">
        <animate attributeName="width" values="0;600;600" keyTimes="0;0.1;1" dur="10s" repeatCount="indefinite"/>
      </rect>
    </clipPath>
  </defs>

  <rect x="0" y="0" width="960" height="304" rx="10" fill="${PALETTE.black}"/>
  <g font-family="${FONT_STACK}">
    <rect x="32" y="32" width="664" height="240" rx="6" fill="${PALETTE.white}" fill-opacity="0.06"/>
    <text x="56" y="68" fill="${PALETTE.yellow}" font-size="12" font-weight="700" letter-spacing="1.2">ABOUT${calmFade(0, 0.05)}</text>
    <g clip-path="url(#hero-reveal)">
      <text x="56" y="122" fill="${PALETTE.white}" font-size="46" font-weight="700">Arya Bagus Permono${calmFade(0.02, 0.1)}</text>
    </g>
    <text x="56" y="156" fill="${PALETTE.blue}" font-size="17" font-weight="700">Multimedia Engineer in Surabaya${calmFade(0.05, 0.13)}</text>
    <text x="56" y="190" fill="${PALETTE.white}" fill-opacity="0.82" font-size="14">D4 Teknologi Rekayasa Multimedia, 3rd year at PENS${calmFade(0.08, 0.16)}</text>
    <text x="56" y="214" fill="${PALETTE.white}" fill-opacity="0.72" font-size="13.5">Ex Team Leader &amp; Webmaster of ENT PENS${calmFade(0.1, 0.18)}</text>
    <g>
      <rect x="56" y="232" width="380" height="26" rx="4" fill="${PALETTE.yellow}"/>
      <text x="246" y="249.5" text-anchor="middle" fill="${PALETTE.black}" font-size="12" font-weight="700">Open for Internship Jan to Jun 2027, East Java</text>
      ${calmFade(0.12, 0.2)}
    </g>

    <rect x="712" y="32" width="216" height="240" rx="6" fill="${PALETTE.white}" fill-opacity="0.06"/>
    ${logoMarkup}
  </g>
</svg>
`;
}

function buildWork() {
  const rowH = 44;
  const gap = 8;
  const startY = 76;
  const badgeW = 196;
  const badgeX = 908 - badgeW;
  const rows = SELECTED_WORK.map((item, i) => {
    const y = startY + i * (rowH + gap);
    const delay = 0.02 + i * 0.025;
    return `<g>
      <rect x="32" y="${y}" width="896" height="${rowH}" rx="6" fill="${PALETTE.white}" fill-opacity="0.06"/>
      <rect x="32" y="${y}" width="4" height="${rowH}" rx="1" fill="${item.color}"/>
      <text x="54" y="${y + 27}" fill="${PALETTE.white}" font-size="14" font-weight="700">${escapeXml(item.name)}</text>
      <text x="310" y="${y + 27}" fill="${PALETTE.white}" fill-opacity="0.75" font-size="13">${escapeXml(item.focus)}</text>
      <rect x="${badgeX}" y="${y + 10}" width="${badgeW}" height="24" rx="4" fill="${item.color}"/>
      <text x="${badgeX + badgeW / 2}" y="${y + 26}" text-anchor="middle" fill="${item.fg}" font-size="11" font-weight="700">${escapeXml(item.badge)}</text>
      ${calmFade(delay, delay + 0.06)}
    </g>`;
  }).join("\n    ");
  const height = startY + SELECTED_WORK.length * (rowH + gap) + 24;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="${height}" viewBox="0 0 960 ${height}" overflow="hidden" role="img" aria-labelledby="title desc">
  <title id="title">Selected Work</title>
  <desc id="desc">Selected roles, competition milestones, and engineering projects.</desc>

  <rect x="0" y="0" width="960" height="${height}" rx="10" fill="${PALETTE.black}"/>
  <g font-family="${FONT_STACK}">
    <text x="36" y="48" fill="${PALETTE.yellow}" font-size="12" font-weight="700" letter-spacing="1.2">SELECTED WORK${calmFade(0, 0.05)}</text>
    <text x="924" y="48" text-anchor="end" fill="${PALETTE.white}" fill-opacity="0.65" font-size="12">Roles and Milestones${calmFade(0.02, 0.07)}</text>
    ${rows}
  </g>
</svg>
`;
}

function buildToolbox() {
  const startY = 78;
  const rowStep = 48;
  const chipH = 32;
  const rows = TOOLBOX.map((group, r) => {
    const y = startY + r * rowStep;
    let cx = 148;
    const chips = group.items.map((item) => {
      const iconSize = 14;
      const w = Math.max(64, Math.round(item.name.length * 7.6 + 38));
      const iconSvg = loadIconMarkup(item.icon, group.fg, iconSize);
      const markup = `<g>
        <rect x="${cx}" y="${y}" width="${w}" height="${chipH}" rx="5" fill="${group.color}"/>
        <g transform="translate(${cx + 10} ${y + (chipH - iconSize) / 2})">${iconSvg}</g>
        <text x="${cx + 30}" y="${y + 20.5}" fill="${group.fg}" font-size="11.5" font-weight="700">${escapeXml(item.name)}</text>
      </g>`;
      cx += w + 7;
      return markup;
    }).join("\n      ");
    const delay = 0.03 + r * 0.04;
    return `<g>
      <text x="52" y="${y + 20.5}" fill="${group.color}" font-size="12" font-weight="700">${escapeXml(group.label)}</text>
      ${chips}
      ${calmFade(delay, delay + 0.08)}
    </g>`;
  }).join("\n    ");

  const cardBottomPad = 28;
  const cardH = (startY - 30) + TOOLBOX.length * rowStep - (rowStep - chipH) + cardBottomPad;
  const height = 30 + cardH + 28;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="${height}" viewBox="0 0 960 ${height}" overflow="hidden" role="img" aria-labelledby="title desc">
  <title id="title">Toolbox</title>
  <desc id="desc">Grouped technologies with official brand logos in flat 5-color Space Grotesk cards.</desc>

  <rect x="0" y="0" width="960" height="${height}" rx="10" fill="${PALETTE.black}"/>
  <g font-family="${FONT_STACK}">
    <rect x="32" y="30" width="896" height="${cardH}" rx="6" fill="${PALETTE.white}" fill-opacity="0.06"/>
    <text x="52" y="56" fill="${PALETTE.yellow}" font-size="12" font-weight="700" letter-spacing="1.2">TOOLBOX${calmFade(0, 0.05)}</text>
    ${rows}
  </g>
</svg>
`;
}

function buildStats({ user, repos, stars, pullRequests, commits, days, dataSource }) {
  const languages = new Map();
  for (const repo of repos) {
    if (repo.language) languages.set(repo.language, (languages.get(repo.language) || 0) + 1);
  }
  const rankedLanguages = [...languages.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const totalTaggedRepos = Math.max(1, [...languages.values()].reduce((sum, count) => sum + count, 0));

  const monthly = monthTotals(days);
  const totalYearContributions = monthly.reduce((sum, value) => sum + value, 0);
  const { current: streak, longest: longestStreak, activeDays } = computeStreaks(days);
  const isCalendar = dataSource === "github-contribution-calendar";

  const kpis = [
    { label: "COMMITS", value: commits, color: PALETTE.white },
    { label: "PULL REQS", value: pullRequests, color: PALETTE.blue },
    { label: "REPOS", value: repos.length, color: PALETTE.white },
    longestStreak > 1
      ? { label: "BEST STREAK", value: `${longestStreak}D`, color: PALETTE.yellow }
      : { label: "LANGUAGES", value: languages.size, color: PALETTE.yellow },
  ];

  const kpiMarkup = kpis.map((kpi, idx) => {
    const x = 52 + idx * 224;
    const d = 0.02 + idx * 0.03;
    return `<g>
      <text x="${x}" y="82" fill="${kpi.color}" font-size="32" font-weight="700">${escapeXml(kpi.value)}</text>
      <text x="${x}" y="102" fill="${PALETTE.white}" font-size="11" font-weight="500" letter-spacing="0.8">${escapeXml(kpi.label)}</text>
      ${calmFade(d, d + 0.07)}
    </g>`;
  }).join("\n    ");

  const segments = 20;
  const segW = 24;
  const segGap = 5;
  const segStartX = 166;
  const maxLangShare = Math.max(0.01, ...rankedLanguages.map(([, c]) => c / totalTaggedRepos));

  const langMarkup = rankedLanguages.length
    ? rankedLanguages.map(([language, count], idx) => {
      const y = 186 + idx * 30;
      const pct = Math.round((count / totalTaggedRepos) * 100);
      const filled = Math.max(1, Math.round(((count / totalTaggedRepos) / maxLangShare) * segments));
      const fillCol = ACCENT_CYCLE[idx % ACCENT_CYCLE.length];
      const d = 0.05 + idx * 0.03;

      let blocks = "";
      for (let s = 0; s < segments; s += 1) {
        const bx = segStartX + s * (segW + segGap);
        blocks += `<rect x="${bx}" y="${y - 11}" width="${segW}" height="12" rx="1.5" fill="${s < filled ? fillCol : PALETTE.white}" fill-opacity="${s < filled ? 1 : 0.1}"/>`;
      }

      return `<g>
      <text x="52" y="${y}" fill="${PALETTE.white}" font-size="13" font-weight="700">${escapeXml(language.slice(0, 12))}</text>
      ${blocks}
      <text x="908" y="${y}" text-anchor="end" fill="${PALETTE.white}" font-size="12" font-weight="500">${count} repo${count === 1 ? "" : "s"} (${pct}%)</text>
      ${calmFade(d, d + 0.08)}
    </g>`;
    }).join("\n    ")
    : `<text x="52" y="186" fill="${PALETTE.white}" font-size="12">No public language data</text>`;

  // Full-width 52-week x 7-day calendar with BIG legible cells & ALL 7 weekday labels
  const sortedDays = [...days].sort((a, b) => a.date.localeCompare(b.date));
  const firstOfYear = new Date(Date.UTC(year, 0, 1));
  const firstWeekday = firstOfYear.getUTCDay();
  const weekCount = Math.ceil((sortedDays.length + firstWeekday) / 7);
  const maxDayCount = Math.max(1, ...sortedDays.map((d) => d.contributionCount));
  const cellSize = 12;
  const cellGap = 3;
  const pitch = cellSize + cellGap;
  const gridX = 94;
  const gridY = 414;

  let monthLabelsMarkup = "";
  for (let month = 0; month < 12; month += 1) {
    const firstOfMonth = new Date(Date.UTC(year, month, 1));
    const dayOfYear = Math.floor((firstOfMonth - firstOfYear) / 86400000);
    const weekCol = Math.floor((dayOfYear + firstWeekday) / 7);
    if (weekCol < weekCount) {
      const mx = gridX + weekCol * pitch;
      monthLabelsMarkup += `<text x="${mx}" y="${gridY - 12}" fill="${PALETTE.white}" fill-opacity="0.78" font-size="10.5" font-weight="700">${MONTH_NAMES[month]}</text>`;
    }
  }

  const weekdayLabelsMarkup = DAY_NAMES.map((label, row) => (
    `<text x="${gridX - 10}" y="${gridY + row * pitch + 9.5}" text-anchor="end" fill="${PALETTE.white}" fill-opacity="0.68" font-size="9.5" font-weight="500">${label}</text>`
  )).join("\n    ");

  let gridCells = "";
  sortedDays.forEach((day) => {
    const date = new Date(`${day.date}T00:00:00Z`);
    const dayOfYear = Math.floor((date - firstOfYear) / 86400000);
    const col = Math.floor((dayOfYear + firstWeekday) / 7);
    const row = date.getUTCDay();
    const cx = gridX + col * pitch;
    const cy = gridY + row * pitch;
    const count = day.contributionCount;
    let fill = PALETTE.white;
    let opacity = 0.09;
    if (count > 0) {
      const ratio = count / maxDayCount;
      fill = ratio >= 0.65 ? PALETTE.red : ratio >= 0.32 ? PALETTE.yellow : PALETTE.blue;
      opacity = 1;
    }
    gridCells += `<rect x="${cx}" y="${cy}" width="${cellSize}" height="${cellSize}" rx="2" fill="${fill}" fill-opacity="${opacity}"/>`;
  });

  const scope = isCalendar ? `${year} Contribution Calendar` : "Public Repository Snapshot";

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
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="632" viewBox="0 0 960 632" overflow="hidden" role="img" aria-labelledby="title desc">
  <title id="title">GitHub Telemetry for ${escapeXml(user.login)}</title>
  <desc id="desc">Flat KPI strip, segmented language block meters, and full-year 7-day activity calendar.</desc>

  <rect x="0" y="0" width="960" height="632" rx="10" fill="${PALETTE.black}"/>

  <g font-family="${FONT_STACK}">
    <rect x="32" y="32" width="896" height="90" rx="6" fill="${PALETTE.white}" fill-opacity="0.06"/>
    ${kpiMarkup}
  </g>

  <g font-family="${FONT_STACK}">
    <rect x="32" y="138" width="896" height="202" rx="6" fill="${PALETTE.white}" fill-opacity="0.06"/>
    <text x="52" y="160" fill="${PALETTE.yellow}" font-size="11" font-weight="700" letter-spacing="1">LANGUAGES</text>
    <text x="908" y="160" text-anchor="end" fill="${PALETTE.white}" fill-opacity="0.65" font-size="11">${escapeXml(scope)}</text>
    ${langMarkup}
  </g>

  <g font-family="${FONT_STACK}">
    <rect x="32" y="356" width="896" height="248" rx="6" fill="${PALETTE.white}" fill-opacity="0.06"/>
    <text x="52" y="382" fill="${PALETTE.yellow}" font-size="11" font-weight="700" letter-spacing="1">${year} CONTRIBUTION CALENDAR</text>
    ${monthLabelsMarkup}
    ${weekdayLabelsMarkup}
    ${gridCells}

    <line x1="52" y1="538" x2="908" y2="538" stroke="${PALETTE.white}" stroke-opacity="0.14" stroke-width="1"/>

    <g>
      <text x="52" y="562" fill="${PALETTE.white}" fill-opacity="0.7" font-size="10.5" letter-spacing="0.8">THIS YEAR</text>
      <text x="52" y="586" fill="${PALETTE.white}" font-size="22" font-weight="700">${totalYearContributions} contributions</text>
      <text x="370" y="562" fill="${PALETTE.white}" fill-opacity="0.7" font-size="10.5" letter-spacing="0.8">ACTIVE DAYS</text>
      <text x="370" y="586" fill="${PALETTE.blue}" font-size="22" font-weight="700">${activeDays} days</text>
      <text x="640" y="562" fill="${PALETTE.white}" fill-opacity="0.7" font-size="10.5" letter-spacing="0.8">LONGEST STREAK</text>
      <text x="640" y="586" fill="${PALETTE.yellow}" font-size="22" font-weight="700">${longestStreak} days</text>
      ${calmFade(0.12, 0.22)}
    </g>
  </g>
</svg>
`;

  return { svg, data };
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
fs.writeFileSync(path.join(outputDir, "profile-hero.svg"), buildHero(user), "utf8");
fs.writeFileSync(path.join(outputDir, "profile-work.svg"), buildWork(), "utf8");
fs.writeFileSync(path.join(outputDir, "profile-toolbox.svg"), buildToolbox(), "utf8");
fs.writeFileSync(path.join(outputDir, "gundam-stats.svg"), svg, "utf8");
fs.writeFileSync(path.join(outputDir, "gundam-data.json"), `${JSON.stringify(data)}\n`, "utf8");
console.log(`Generated unified 5-color SVGs with official logos & 7-day calendar (${data.scope}).`);
