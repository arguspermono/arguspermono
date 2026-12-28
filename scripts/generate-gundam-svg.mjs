import fs from "node:fs";
import path from "node:path";

const username = process.env.GH_USER || "arguspermono";
const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "";
const generatedAt = new Date();
const year = generatedAt.getUTCFullYear();

// Unified flat RX-78 Gundam tokens
const PALETTE = {
  white: "#F4F6F8",
  blue: "#2563EB",
  red: "#EF4444",
  yellow: "#FACC15",
  bg: "#0B0F19",
  panel: "#111827",
  cellEmpty: "#1E293B",
  rule: "#1E293B",
  muted: "#64748B",
  label: "#94A3B8",
};

const FONT_STACK = "'JetBrains Mono', 'IBM Plex Mono', ui-monospace, monospace";
const ACCENT_CYCLE = [PALETTE.blue, PALETTE.yellow, PALETTE.white, PALETTE.red];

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

  // 1) Top flat single-row KPI strip (inspired by GitSkins editorial layout, zero 0-star callouts)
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
    return `<g>
      <text x="${x}" y="82" fill="${kpi.color}" font-size="30" font-weight="700">${escapeXml(kpi.value)}</text>
      <text x="${x}" y="102" fill="${PALETTE.label}" font-size="10.5" font-weight="600" letter-spacing="1">${escapeXml(kpi.label)}</text>
    </g>`;
  }).join("\n    ");

  // 2) Segmented block-meter language bars (inspired by retro HUD channels, 100% flat RX-78)
  const segments = 20;
  const segW = 24;
  const segGap = 5;
  const segStartX = 166;
  const maxLangShare = Math.max(0.01, ...rankedLanguages.map(([, c]) => c / totalTaggedRepos));

  const langMarkup = rankedLanguages.length
    ? rankedLanguages.map(([language, count], idx) => {
      const y = 178 + idx * 30;
      const pct = Math.round((count / totalTaggedRepos) * 100);
      const filled = Math.max(1, Math.round(((count / totalTaggedRepos) / maxLangShare) * segments));
      const fillCol = ACCENT_CYCLE[idx % ACCENT_CYCLE.length];

      let blocks = "";
      for (let s = 0; s < segments; s += 1) {
        const bx = segStartX + s * (segW + segGap);
        blocks += `<rect x="${bx}" y="${y - 11}" width="${segW}" height="12" rx="1.5" fill="${s < filled ? fillCol : PALETTE.cellEmpty}"/>`;
      }

      return `<text x="52" y="${y}" fill="${PALETTE.white}" font-size="12.5" font-weight="700">${escapeXml(language.slice(0, 12))}</text>
      ${blocks}
      <text x="908" y="${y}" text-anchor="end" fill="${PALETTE.label}" font-size="11.5">${count} repo${count === 1 ? "" : "s"} · ${pct}%</text>`;
    }).join("\n    ")
    : `<text x="52" y="178" fill="${PALETTE.label}" font-size="12">No public language data</text>`;

  // 3) Flat 26-week contribution activity matrix (bottom panel)
  const sortedDays = [...days].sort((a, b) => a.date.localeCompare(b.date));
  const lastDays = sortedDays.slice(-182); // 26 weeks x 7 days
  const maxDayCount = Math.max(1, ...lastDays.map((d) => d.contributionCount));
  const cellSize = 18;
  const cellGap = 5;
  const gridX = 52;
  const gridY = 392;

  let gridCells = "";
  lastDays.forEach((day, idx) => {
    const col = Math.floor(idx / 7);
    const row = idx % 7;
    const cx = gridX + col * (cellSize + cellGap);
    const cy = gridY + row * (cellSize + cellGap);
    const count = day.contributionCount;
    let fill = PALETTE.cellEmpty;
    if (count > 0) {
      const ratio = count / maxDayCount;
      fill = ratio >= 0.65 ? PALETTE.red : ratio >= 0.32 ? PALETTE.yellow : PALETTE.blue;
    }
    gridCells += `<rect x="${cx}" y="${cy}" width="${cellSize}" height="${cellSize}" rx="3" fill="${fill}"/>`;
  });

  const scope = [
    isCalendar ? `${year} Contribution Calendar` : "Public Repository Snapshot",
    ...(streak > 1 ? [`${streak}d streak`] : []),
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
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="588" viewBox="0 0 960 588" overflow="hidden" role="img" aria-labelledby="title desc">
  <title id="title">GitHub Telemetry for ${escapeXml(user.login)}</title>
  <desc id="desc">Flat RX-78 KPI strip, segmented language block meters, and 26-week activity matrix.</desc>

  <rect x="0" y="0" width="960" height="588" rx="10" fill="${PALETTE.bg}"/>
  <path d="M10 0H950A10 10 0 0 1 960 10V4H0V10A10 10 0 0 1 10 0Z" fill="${PALETTE.blue}"/>

  <g font-family="${FONT_STACK}">
    <rect x="32" y="34" width="896" height="88" rx="6" fill="${PALETTE.panel}"/>
    ${kpiMarkup}
  </g>

  <g font-family="${FONT_STACK}">
    <rect x="32" y="138" width="896" height="196" rx="6" fill="${PALETTE.panel}"/>
    <text x="52" y="156" fill="${PALETTE.yellow}" font-size="10.5" font-weight="700" letter-spacing="1">LANGUAGES</text>
    <text x="908" y="156" text-anchor="end" fill="${PALETTE.muted}" font-size="10">${escapeXml(scope)}</text>
    ${langMarkup}
  </g>

  <g font-family="${FONT_STACK}">
    <rect x="32" y="350" width="896" height="218" rx="6" fill="${PALETTE.panel}"/>
    <text x="52" y="376" fill="${PALETTE.yellow}" font-size="10.5" font-weight="700" letter-spacing="1">ACTIVITY · 26 WEEKS</text>
    ${gridCells}

    <line x1="686" y1="388" x2="686" y2="548" stroke="${PALETTE.rule}" stroke-width="1"/>

    <text x="714" y="410" fill="${PALETTE.label}" font-size="10" letter-spacing="0.8">THIS YEAR</text>
    <text x="714" y="438" fill="${PALETTE.white}" font-size="24" font-weight="700">${totalYearContributions}</text>

    <text x="714" y="472" fill="${PALETTE.label}" font-size="10" letter-spacing="0.8">ACTIVE DAYS</text>
    <text x="714" y="500" fill="${PALETTE.blue}" font-size="24" font-weight="700">${activeDays} days</text>

    <text x="714" y="534" fill="${PALETTE.label}" font-size="10" letter-spacing="0.8">LONGEST STREAK</text>
    <text x="714" y="556" fill="${PALETTE.yellow}" font-size="20" font-weight="700">${longestStreak} days</text>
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
fs.writeFileSync(path.join(outputDir, "gundam-stats.svg"), svg, "utf8");
fs.writeFileSync(path.join(outputDir, "gundam-data.json"), `${JSON.stringify(data)}\n`, "utf8");
console.log(`Generated RX-78 block-meter assets/gundam-stats.svg (${data.scope}).`);
