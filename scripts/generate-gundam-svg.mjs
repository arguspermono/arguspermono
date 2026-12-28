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
};

const FONT_STACK = "'JetBrains Mono', 'IBM Plex Mono', ui-monospace, monospace";
const ACCENT_CYCLE = [PALETTE.blue, PALETTE.yellow, PALETTE.white, PALETTE.red];
const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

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
console.log(`Generated assets/gundam-stats.svg and assets/gundam-data.json (${data.scope}).`);
