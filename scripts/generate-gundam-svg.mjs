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
const ACCENT_CYCLE = [PALETTE.blue, PALETTE.yellow, PALETTE.white, PALETTE.red];
const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const STACK_GROUPS = [
  {
    label: "WEB AND APP",
    color: PALETTE.blue,
    items: ["PHP", "Laravel", "Python", "FastAPI", "React", "Vue", "Tailwind", "Flutter"],
  },
  {
    label: "DATA AND AI",
    color: PALETTE.yellow,
    items: ["MySQL", "PostgreSQL", "Supabase", "OpenCV", "TensorFlow", "PyTorch"],
  },
  {
    label: "GAME AND 3D",
    color: PALETTE.white,
    items: ["Unity", "C#", "C++", "Blender", "WebAR"],
  },
  {
    label: "IOT AND CLOUD",
    color: PALETTE.red,
    items: ["Arduino", "ESP32", "Docker", "Cloud Run", "Vertex AI", "Git"],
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

function loadAsciiPortrait() {
  const asciiPath = path.resolve("assets/avatar-ascii.json");
  if (!fs.existsSync(asciiPath)) return null;
  return JSON.parse(fs.readFileSync(asciiPath, "utf8"));
}

function renderAsciiSvg(ascii, boxX, boxY, boxW, boxH) {
  if (!ascii?.asciiRows?.length) {
    return `<text x="${boxX + boxW / 2}" y="${boxY + boxH / 2}" text-anchor="middle" fill="${PALETTE.muted}" font-size="10">Run avatar ASCII script</text>`;
  }
  const shadeColors = [
    "#0F172A",
    "#1E3A8A",
    PALETTE.blue,
    "#60A5FA",
    PALETTE.meta,
    PALETTE.white,
  ];
  const { cols, rows, asciiRows, shadeRows } = ascii;
  const charW = 6.2;
  const lineH = 8.4;
  const artW = cols * charW;
  const artH = rows * lineH;
  const startX = boxX + (boxW - artW) / 2;
  const startY = boxY + (boxH - artH) / 2 + 7;

  const lines = asciiRows.map((row, y) => {
    const shades = shadeRows[y] || [];
    let spans = "";
    let runColor = null;
    let runText = "";
    const flush = () => {
      if (!runText) return;
      spans += `<tspan fill="${runColor}">${escapeXml(runText)}</tspan>`;
      runText = "";
    };
    for (let x = 0; x < row.length; x += 1) {
      const ch = row[x];
      const bucket = Math.max(0, Math.min(shadeColors.length - 1, shades[x] ?? 0));
      const color = ch === " " ? shadeColors[0] : shadeColors[bucket];
      if (color !== runColor) {
        flush();
        runColor = color;
      }
      runText += ch;
    }
    flush();
    return `<text x="${startX.toFixed(1)}" y="${(startY + y * lineH).toFixed(1)}" font-size="7.6" xml:space="preserve" textLength="${artW.toFixed(1)}" lengthAdjust="spacing">${spans}</text>`;
  });
  return lines.join("\n    ");
}

function buildHero(user) {
  const handle = escapeXml(user.login);
  const tickerText = "PYTHON  ✦  FASTAPI  ✦  UNITY  ✦  C#  ✦  REACT  ✦  VUE  ✦  FLUTTER  ✦  OPENCV  ✦  ESP32";
  const ascii = loadAsciiPortrait();
  const asciiMarkup = renderAsciiSvg(ascii, 766, 76, 304, 232);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="440" viewBox="0 0 1120 440" overflow="hidden" role="img" aria-labelledby="title desc">
  <title id="title">Arya Bagus Permono Profile</title>
  <desc id="desc">Editorial pilot dossier for Arya Bagus Permono with ASCII avatar portrait from GitHub, Surabaya availability, and discipline strip.</desc>
  <defs>
    <clipPath id="header-bounds"><rect x="32" y="18" width="1056" height="38"/></clipPath>
    <clipPath id="copy-bounds"><rect x="32" y="64" width="688" height="278"/></clipPath>
    <clipPath id="portrait-bounds"><rect x="758" y="72" width="320" height="240"/></clipPath>
    <clipPath id="ticker-bounds"><rect x="32" y="352" width="1056" height="68"/></clipPath>
  </defs>

  <rect x="16" y="16" width="1088" height="408" rx="10" fill="${PALETTE.bg}" stroke="${PALETTE.border}"/>
  <path d="M26 16H1094V20H26z" fill="${PALETTE.blue}"/>

  <g id="header-bar" clip-path="url(#header-bounds)" font-family="${FONT_STACK}">
    <text x="52" y="43" fill="${PALETTE.meta}" font-size="10.5" letter-spacing="1.2">@${handle.toUpperCase()}</text>
    <text x="560" y="43" text-anchor="middle" fill="${PALETTE.label}" font-size="10.5" letter-spacing="1.4">(PILOT DOSSIER)</text>
    <text x="1068" y="43" text-anchor="end" fill="${PALETTE.meta}" font-size="10.5" letter-spacing="1.2">BASED IN SURABAYA</text>
    <path d="M36 58H1084" stroke="${PALETTE.border}"/>
  </g>

  <path d="M740 72V334" stroke="${PALETTE.border}"/>

  <g id="copy-column" clip-path="url(#copy-bounds)" font-family="${FONT_STACK}">
    <rect x="52" y="88" width="12" height="12" rx="1.5" fill="${PALETTE.yellow}"/>
    <text x="74" y="99" fill="${PALETTE.yellow}" font-size="12" font-weight="700" letter-spacing="2">HI, I&apos;M</text>

    <text x="52" y="162" fill="${PALETTE.white}" font-size="56" font-weight="800" letter-spacing="1">ARYA BAGUS</text>
    <rect x="384" y="148" width="13" height="13" rx="1.5" fill="${PALETTE.yellow}"/>

    <text x="52" y="200" fill="${PALETTE.blue}" font-size="22" font-weight="700" letter-spacing="1.5">MULTIMEDIA</text>
    <text x="52" y="228" fill="${PALETTE.blue}" font-size="22" font-weight="700" letter-spacing="1.5">ENGINEER</text>

    <text x="52" y="264" fill="${PALETTE.meta}" font-size="11">D4 Teknologi Rekayasa Multimedia, Year 3 at PENS Surabaya</text>
    <text x="52" y="284" fill="${PALETTE.label}" font-size="10.5">Former Chairman and Webmaster, ENT PENS (2024 to 2026)</text>

    <path d="M52 300H694" stroke="${PALETTE.border}"/>
    <rect x="52" y="313" width="7" height="7" fill="${PALETTE.red}"/>
    <text x="67" y="321" fill="${PALETTE.yellow}" font-size="10.5" font-weight="700" letter-spacing="0.8">INTERNSHIP JAN TO JUN 2027</text>
    <text x="694" y="321" text-anchor="end" fill="${PALETTE.meta}" font-size="10">Backend · Full Stack · Unity · AI and IoT</text>
  </g>

  <g id="portrait-column" font-family="${FONT_STACK}">
    <rect x="762" y="74" width="312" height="236" rx="6" fill="#05080F" stroke="${PALETTE.border}"/>
    <path d="M762 88V74H776M1060 74H1074V88M762 296V310H776M1060 310H1074V296" fill="none" stroke="${PALETTE.yellow}" stroke-width="1.5"/>
    <g clip-path="url(#portrait-bounds)">
    ${asciiMarkup}
    </g>
    <text x="918" y="328" text-anchor="middle" fill="${PALETTE.label}" font-size="9.5" letter-spacing="1.2">GITHUB AVATAR ASCII</text>
  </g>

  <path d="M16 352H1104V414A10 10 0 0 1 1094 424H26A10 10 0 0 1 16 414Z" fill="${PALETTE.yellow}"/>
  <g id="ticker-strip" clip-path="url(#ticker-bounds)" font-family="${FONT_STACK}">
    <text x="560" y="393" text-anchor="middle" fill="${PALETTE.bg}" font-size="14.5" font-weight="800" letter-spacing="1.6">${tickerText}</text>
  </g>
</svg>
`;
}

function buildStack() {
  const rows = STACK_GROUPS.map((group, rowIndex) => {
    const y = 78 + rowIndex * 38;
    let cursorX = 204;
    const chips = group.items.map((item) => {
      const chipW = Math.max(58, Math.round(item.length * 7.8 + 26));
      const chip = `<g>
      <rect x="${cursorX}" y="${y}" width="${chipW}" height="26" rx="4" fill="${PALETTE.panel}" stroke="${PALETTE.border}"/>
      <rect x="${cursorX + 9}" y="${y + 10}" width="6" height="6" rx="1" fill="${group.color}"/>
      <text x="${cursorX + 21}" y="${y + 17}" fill="${PALETTE.white}" font-size="10">${escapeXml(item)}</text>
    </g>`;
      cursorX += chipW + 10;
      return chip;
    }).join("\n    ");

    return `<text x="44" y="${y + 17}" fill="${group.color}" font-size="10" font-weight="700" letter-spacing="1">${escapeXml(group.label)}</text>
    ${chips}`;
  }).join("\n  ");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="248" viewBox="0 0 1120 248" overflow="hidden" role="img" aria-labelledby="title desc">
  <title id="title">Tech Stack Matrix</title>
  <desc id="desc">Grouped technologies across web, backend, data, AI, game development, 3D, IoT, and cloud.</desc>

  <rect x="16" y="16" width="1088" height="216" rx="10" fill="${PALETTE.bg}" stroke="${PALETTE.border}"/>
  <path d="M26 16H1094V20H26z" fill="${PALETTE.blue}"/>

  <g font-family="${FONT_STACK}">
    <text x="44" y="48" fill="${PALETTE.yellow}" font-size="11.5" font-weight="700" letter-spacing="1.4">TECH STACK</text>
    <text x="1076" y="48" text-anchor="end" fill="${PALETTE.label}" font-size="9.5">Core Tools and Platforms</text>
    <path d="M44 60H1076" stroke="${PALETTE.border}"/>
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
      const y = 128 + index * 24;
      const barWidth = Math.max(6, Math.round((count / maxLanguageCount) * 230));
      const share = Math.round((count / totalTaggedRepos) * 100);
      return `<text x="560" y="${y}" fill="${PALETTE.white}" font-size="10.5">${escapeXml(language.slice(0, 14))}</text>
      <rect x="698" y="${y - 8}" width="230" height="8" rx="2" fill="${PALETTE.track}"/>
      <rect x="698" y="${y - 8}" width="${barWidth}" height="8" rx="2" fill="${ACCENT_CYCLE[index % ACCENT_CYCLE.length]}"/>
      <text x="1068" y="${y}" text-anchor="end" fill="${PALETTE.label}" font-size="9.5">${count} repo${count === 1 ? "" : "s"} (${share}%)</text>`;
    }).join("\n")
    : `<text x="560" y="128" fill="${PALETTE.label}" font-size="10">No public language metadata</text>`;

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
    const x = 48 + (index % 2) * 234;
    const y = 88 + Math.floor(index / 2) * 86;
    return `<g>
      <rect x="${x}" y="${y}" width="220" height="74" rx="5" fill="${PALETTE.bg}" stroke="${PALETTE.border}"/>
      <rect x="${x}" y="${y}" width="3" height="74" rx="1" fill="${metric.color}"/>
      <text x="${x + 16}" y="${y + 22}" fill="${PALETTE.label}" font-size="8.5" letter-spacing="0.8">${escapeXml(metric.label)}</text>
      <text x="${x + 16}" y="${y + 50}" fill="${metric.color}" font-size="24" font-weight="700">${escapeXml(metric.value)}</text>
      <text x="${x + 16}" y="${y + 65}" fill="${PALETTE.muted}" font-size="8">${escapeXml(metric.note)}</text>
    </g>`;
  }).join("\n");

  // Smooth contribution area chart (bottom full-width panel)
  const chartLeft = 72;
  const chartRight = 1054;
  const chartTop = 326;
  const chartBottom = 434;
  const chartH = chartBottom - chartTop;
  const stepX = (chartRight - chartLeft) / 11;

  const gridLevels = [0, 0.25, 0.5, 0.75, 1];
  const gridLines = gridLevels.map((level) => {
    const y = chartBottom - level * chartH;
    const val = Math.round(level * maxMonth);
    return `<line x1="${chartLeft}" y1="${y.toFixed(1)}" x2="${chartRight}" y2="${y.toFixed(1)}" stroke="${PALETTE.track}" stroke-dasharray="${level === 0 ? "none" : "4 4"}"/>
    <text x="${chartLeft - 10}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="${PALETTE.muted}" font-size="8.5">${val}</text>`;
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
      ? `<text x="${pt.x.toFixed(1)}" y="${(pt.y - 10).toFixed(1)}" text-anchor="middle" fill="${PALETTE.white}" font-size="8.5" font-weight="700">${pt.count}</text>`
      : "";
    return `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${pt.count === 0 ? 2.5 : 3.8}" fill="${fill}" stroke="${PALETTE.bg}" stroke-width="1.5"/>
    ${labelText}
    <text x="${pt.x.toFixed(1)}" y="${chartBottom + 18}" text-anchor="middle" fill="${PALETTE.muted}" font-size="9">${pt.label}</text>`;
  }).join("\n    ");

  const scopeParts = [
    isCalendar ? `${year} Contribution Calendar` : "Public Repository Snapshot",
    ...(streak > 1 ? [`${streak} day streak`] : []),
  ];
  const scope = scopeParts.join(" · ");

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
<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="518" viewBox="0 0 1120 518" overflow="hidden" role="img" aria-labelledby="title desc">
  <title id="title">GitHub Statistics for ${escapeXml(user.login)}</title>
  <desc id="desc">Key GitHub statistics, primary language allocation, and smooth 2026 monthly contribution area graph.</desc>
  <defs>
    <linearGradient id="contrib-fill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${PALETTE.red}" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="${PALETTE.red}" stop-opacity="0.02"/>
    </linearGradient>
  </defs>

  <rect x="16" y="16" width="1088" height="486" rx="10" fill="${PALETTE.bg}" stroke="${PALETTE.border}"/>
  <path d="M26 16H1094V20H26z" fill="${PALETTE.blue}"/>

  <g font-family="${FONT_STACK}">
    <text x="36" y="48" fill="${PALETTE.yellow}" font-size="11.5" font-weight="700" letter-spacing="1.4">STATISTICS</text>
    <text x="1084" y="48" text-anchor="end" fill="${PALETTE.label}" font-size="9.5">${escapeXml(scope)}</text>
  </g>

  <g id="metrics-panel" font-family="${FONT_STACK}">
    <rect x="32" y="72" width="486" height="190" rx="6" fill="${PALETTE.panel}" stroke="${PALETTE.border}"/>
    ${metricCards}
  </g>

  <g id="language-panel" font-family="${FONT_STACK}">
    <rect x="540" y="72" width="548" height="190" rx="6" fill="${PALETTE.panel}" stroke="${PALETTE.border}"/>
    <text x="560" y="99" fill="${PALETTE.yellow}" font-size="10.5" font-weight="700" letter-spacing="1.2">LANGUAGE ALLOCATION</text>
    <text x="1068" y="99" text-anchor="end" fill="${PALETTE.muted}" font-size="8.5">PUBLIC REPOS</text>
    ${languageRows}
  </g>

  <g id="contribution-graph" font-family="${FONT_STACK}">
    <rect x="32" y="278" width="1056" height="192" rx="6" fill="${PALETTE.panel}" stroke="${PALETTE.border}"/>
    <text x="52" y="304" fill="${PALETTE.yellow}" font-size="10.5" font-weight="700" letter-spacing="1.2">${year} CONTRIBUTION GRAPH</text>
    <text x="1068" y="304" text-anchor="end" fill="${PALETTE.muted}" font-size="8.5">${totalYearContributions} contributions across ${activeDays} active days</text>
    ${gridLines}
    <path d="${area}" fill="url(#contrib-fill)"/>
    <path d="${line}" fill="none" stroke="${PALETTE.red}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
    ${dots}
  </g>

  <path d="M32 482H1088" stroke="${PALETTE.border}"/>
  <g font-family="${FONT_STACK}">
    <text x="36" y="495" fill="${PALETTE.muted}" font-size="8.5">Source GitHub ${isCalendar ? "GraphQL and REST" : "REST API"}</text>
    <text x="1084" y="495" text-anchor="end" fill="${PALETTE.muted}" font-size="8.5">${escapeXml(user.login)} · PENS Surabaya</text>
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
fs.writeFileSync(path.join(outputDir, "gundam-hero.svg"), buildHero(user), "utf8");
fs.writeFileSync(path.join(outputDir, "gundam-stack.svg"), buildStack(), "utf8");
fs.writeFileSync(path.join(outputDir, "gundam-stats.svg"), svg, "utf8");
fs.writeFileSync(path.join(outputDir, "gundam-data.json"), `${JSON.stringify(data)}\n`, "utf8");
console.log(`Generated hero, stack, and stats SVGs (${data.scope}).`);
