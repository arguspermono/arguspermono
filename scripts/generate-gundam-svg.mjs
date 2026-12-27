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

function currentStreak(days) {
  const activeDates = new Set(days.filter((day) => day.contributionCount > 0).map((day) => day.date));
  const cursor = new Date(`${generatedAt.toISOString().slice(0, 10)}T00:00:00Z`);
  if (!activeDates.has(cursor.toISOString().slice(0, 10))) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
    if (!activeDates.has(cursor.toISOString().slice(0, 10))) return 0;
  }

  let streak = 0;
  while (activeDates.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

function monthTotals(days) {
  const totals = new Array(12).fill(0);
  for (const day of days) {
    const date = new Date(`${day.date}T00:00:00Z`);
    if (date.getUTCFullYear() === year) totals[date.getUTCMonth()] += day.contributionCount;
  }
  return totals;
}

function buildHero(user) {
  const handle = escapeXml(user.login);
  const tickerText = "PYTHON  ✦  FASTAPI  ✦  UNITY  ✦  C#  ✦  REACT  ✦  VUE  ✦  FLUTTER  ✦  OPENCV  ✦  ESP32";
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="440" viewBox="0 0 1120 440" overflow="hidden" role="img" aria-labelledby="title desc">
  <title id="title">Arya Bagus Permono Profile</title>
  <desc id="desc">Editorial pilot dossier for Arya Bagus Permono with Surabaya availability, Gundam RX 78 emblem, and discipline strip.</desc>
  <defs>
    <clipPath id="header-bounds"><rect x="32" y="18" width="1056" height="38"/></clipPath>
    <clipPath id="copy-bounds"><rect x="32" y="64" width="688" height="278"/></clipPath>
    <clipPath id="emblem-bounds"><rect x="756" y="64" width="332" height="278"/></clipPath>
    <clipPath id="ticker-bounds"><rect x="32" y="352" width="1056" height="68"/></clipPath>
    <pattern id="emblem-grid" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M20 0H0V20" fill="none" stroke="#1E293B" stroke-width="0.75"/>
    </pattern>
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

  <g id="emblem-column" clip-path="url(#emblem-bounds)" font-family="${FONT_STACK}">
    <rect x="772" y="76" width="300" height="232" rx="6" fill="${PALETTE.panel}" stroke="${PALETTE.border}"/>
    <rect x="773" y="77" width="298" height="230" rx="5" fill="url(#emblem-grid)" opacity="0.65"/>
    <path d="M772 90V76H786M1058 76H1072V90M772 294V308H786M1058 308H1072V294" fill="none" stroke="${PALETTE.yellow}" stroke-width="1.5"/>

    <g id="mecha" transform="translate(842 96)" stroke-linejoin="round" stroke-linecap="round">
      <!-- Neck / collar frame -->
      <path d="M52 178L36 196H124L108 178Z" fill="${PALETTE.blue}" fill-opacity="0.28" stroke="${PALETTE.blue}" stroke-width="1.8"/>
      <!-- Side cheek armor & vulcan vents -->
      <path d="M36 96L26 122L38 156L54 176H106L122 156L134 122L124 96" fill="#0B1324" stroke="${PALETTE.blue}" stroke-width="1.8"/>
      <!-- Helmet outer crown (Armor White) -->
      <path d="M40 94L44 58L66 42H94L116 58L120 94L112 108H48Z" fill="${PALETTE.bg}" stroke="${PALETTE.white}" stroke-width="2"/>
      <!-- Center forehead crest ridge -->
      <path d="M72 34H88L92 86H68Z" fill="${PALETTE.panel}" stroke="${PALETTE.white}" stroke-width="1.6"/>
      <!-- Forehead main camera -->
      <rect x="75" y="42" width="10" height="14" rx="1.5" fill="${PALETTE.blue}"/>
      <!-- Visor recess & glowing dual eyes -->
      <path d="M46 106H114L108 124H52Z" fill="${PALETTE.bg}" stroke="${PALETTE.blue}" stroke-width="1.5"/>
      <path d="M56 114L72 118M104 114L88 118" stroke="${PALETTE.yellow}" stroke-width="3.2"/>
      <!-- Faceplate & breathing vents -->
      <path d="M54 124H106L98 164H62Z" fill="${PALETTE.white}" fill-opacity="0.1" stroke="${PALETTE.white}" stroke-width="1.8"/>
      <path d="M68 140H92M70 150H90" stroke="${PALETTE.blue}" stroke-width="1.6"/>
      <!-- Chin guard (Signal Red) -->
      <path d="M70 162H90L87 178H73Z" fill="${PALETTE.red}" stroke="${PALETTE.red}" stroke-width="1.4"/>
      <!-- Iconic V-Fin crest (V-Fin Yellow) -->
      <path d="M80 86L10 38L16 32L80 72L144 32L150 38L80 86Z" fill="${PALETTE.yellow}" stroke="${PALETTE.yellow}" stroke-width="1.5"/>
      <!-- Center red forehead jewel -->
      <path d="M80 62L90 80L80 94L70 80Z" fill="${PALETTE.red}" stroke="${PALETTE.white}" stroke-width="1.2"/>
      <!-- Side ear antenna accents -->
      <path d="M26 118H36M124 118H134" stroke="${PALETTE.blue}" stroke-width="2.4"/>
    </g>

    <text x="922" y="328" text-anchor="middle" fill="${PALETTE.label}" font-size="9.5" letter-spacing="1.4">RX 78 SYSTEMS EMBLEM</text>
  </g>

  <path d="M16 352H1104V414A10 10 0 0 1 1094 424H26A10 10 0 0 1 16 414Z" fill="${PALETTE.yellow}"/>
  <g id="ticker-strip" clip-path="url(#ticker-bounds)" font-family="${FONT_STACK}">
    <text x="560" y="393" text-anchor="middle" fill="${PALETTE.bg}" font-size="14.5" font-weight="800" letter-spacing="1.6">${tickerText}</text>
  </g>
</svg>
`;
}

function buildStats({ user, repos, stars, pullRequests, commits, streak, days, dataSource }) {
  const languages = new Map();
  for (const repo of repos) {
    if (repo.language) languages.set(repo.language, (languages.get(repo.language) || 0) + 1);
  }
  const rankedLanguages = [...languages.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const totalTaggedRepos = Math.max(1, [...languages.values()].reduce((sum, count) => sum + count, 0));
  const maxLanguageCount = Math.max(1, ...rankedLanguages.map(([, count]) => count));

  const languageRows = rankedLanguages.length
    ? rankedLanguages.map(([language, count], index) => {
      const y = 132 + index * 24;
      const barWidth = Math.max(6, Math.round((count / maxLanguageCount) * 230));
      const share = Math.round((count / totalTaggedRepos) * 100);
      return `<text x="560" y="${y}" fill="${PALETTE.white}" font-size="10.5">${escapeXml(language.slice(0, 14))}</text>
      <rect x="698" y="${y - 8}" width="230" height="8" rx="2" fill="${PALETTE.track}"/>
      <rect x="698" y="${y - 8}" width="${barWidth}" height="8" rx="2" fill="${ACCENT_CYCLE[index % ACCENT_CYCLE.length]}"/>
      <text x="1068" y="${y}" text-anchor="end" fill="${PALETTE.label}" font-size="9.5">${count} repo${count === 1 ? "" : "s"} (${share}%)</text>`;
    }).join("\n")
    : `<text x="560" y="132" fill="${PALETTE.label}" font-size="10">No public language metadata</text>`;

  const monthly = monthTotals(days);
  const maxMonth = Math.max(1, ...monthly);
  const hasCalendarActivity = monthly.some((count) => count > 0);
  const monthBars = monthly.map((count, index) => {
    const slotWidth = 42;
    const barWidth = 24;
    const x = 564 + index * slotWidth;
    const chartBottom = 352;
    const barHeight = count === 0 ? 4 : Math.max(8, Math.round((count / maxMonth) * 58));
    const fill = count === 0 ? PALETTE.track : (count >= maxMonth * 0.7 ? PALETTE.red : count >= maxMonth * 0.4 ? PALETTE.yellow : PALETTE.blue);
    return `<rect x="${x}" y="${chartBottom - barHeight}" width="${barWidth}" height="${barHeight}" rx="2" fill="${fill}"/>
    <text x="${x + barWidth / 2}" y="${chartBottom + 16}" text-anchor="middle" fill="${PALETTE.muted}" font-size="8.5">${MONTH_LABELS[index]}</text>`;
  }).join("\n");

  const isCalendar = dataSource === "github-contribution-calendar";
  const fourthCard = stars > 0
    ? { label: "STARS", value: stars, note: "Across public repos", color: PALETTE.red }
    : { label: "LANGUAGES", value: languages.size, note: "Primary repo stacks", color: PALETTE.yellow };

  const metrics = [
    { label: "REPOSITORIES", value: repos.length, note: "Owned public repos", color: PALETTE.white },
    { label: "PULL REQUESTS", value: pullRequests, note: "Authored via GitHub", color: PALETTE.blue },
    {
      label: isCalendar ? `${year} COMMITS` : "RECENT COMMITS",
      value: commits,
      note: isCalendar ? "Contribution calendar" : (commits > 0 ? "Public push events" : "GraphQL token needed"),
      color: commits > 0 ? PALETTE.white : PALETTE.label,
    },
    fourthCard,
  ];

  const metricClipPaths = [];
  const metricCards = metrics.map((metric, index) => {
    const x = 48 + (index % 2) * 234;
    const y = 88 + Math.floor(index / 2) * 146;
    const clipId = `metric-clip-${index}`;
    metricClipPaths.push(`<clipPath id="${clipId}"><rect x="${x + 6}" y="${y + 6}" width="208" height="122"/></clipPath>`);
    return `<g data-metric-box="${x},${y},220,134" clip-path="url(#${clipId})">
      <rect x="${x}" y="${y}" width="220" height="134" rx="5" fill="${PALETTE.bg}" stroke="${PALETTE.border}"/>
      <rect x="${x}" y="${y}" width="3" height="134" rx="1" fill="${metric.color}"/>
      <text x="${x + 18}" y="${y + 29}" fill="${PALETTE.label}" font-size="9.5" letter-spacing="0.8">${escapeXml(metric.label)}</text>
      <text x="${x + 18}" y="${y + 76}" fill="${metric.color}" font-size="34" font-weight="700">${escapeXml(metric.value)}</text>
      <text x="${x + 18}" y="${y + 112}" fill="${PALETTE.muted}" font-size="9">${escapeXml(metric.note)}</text>
    </g>`;
  }).join("\n");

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
    publicRepos: repos.length,
    stars,
    languageCount: languages.size,
    contributionDays: days,
    monthlyContributions: monthly,
    generatedAt: generatedAt.toISOString(),
  };

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="444" viewBox="0 0 1120 444" overflow="hidden" role="img" aria-labelledby="title desc">
  <title id="title">GitHub Telemetry for ${escapeXml(user.login)}</title>
  <desc id="desc">Repository KPIs, primary language allocation, and monthly contribution summary.</desc>
  <defs>
    <clipPath id="left-panel-clip"><rect x="32" y="72" width="486" height="318"/></clipPath>
    <clipPath id="right-panel-clip"><rect x="540" y="72" width="548" height="318"/></clipPath>
    ${metricClipPaths.join("\n")}
  </defs>

  <rect x="16" y="16" width="1088" height="412" rx="10" fill="${PALETTE.bg}" stroke="${PALETTE.border}"/>
  <path d="M26 16H1094V20H26z" fill="${PALETTE.blue}"/>

  <g font-family="${FONT_STACK}">
    <text x="36" y="48" fill="${PALETTE.yellow}" font-size="11.5" font-weight="700" letter-spacing="1.4">TELEMETRY</text>
    <text x="1084" y="48" text-anchor="end" fill="${PALETTE.label}" font-size="9.5">${escapeXml(scope)}</text>
  </g>

  <g id="metrics-panel" clip-path="url(#left-panel-clip)" font-family="${FONT_STACK}">
    <rect x="32" y="72" width="486" height="318" rx="6" fill="${PALETTE.panel}" stroke="${PALETTE.border}"/>
    ${metricCards}
  </g>

  <g id="language-build-panel" clip-path="url(#right-panel-clip)" font-family="${FONT_STACK}">
    <rect x="540" y="72" width="548" height="318" rx="6" fill="${PALETTE.panel}" stroke="${PALETTE.border}"/>
    <text x="560" y="102" fill="${PALETTE.yellow}" font-size="10.5" font-weight="700" letter-spacing="1.2">LANGUAGE ALLOCATION</text>
    <text x="1068" y="102" text-anchor="end" fill="${PALETTE.muted}" font-size="8.5">PUBLIC REPOS</text>
    ${languageRows}

    <path d="M560 256H1068" stroke="${PALETTE.border}"/>
    <text x="560" y="280" fill="${PALETTE.yellow}" font-size="10.5" font-weight="700" letter-spacing="1.2">MONTHLY ACTIVITY</text>
    <text x="1068" y="280" text-anchor="end" fill="${PALETTE.muted}" font-size="8.5">${hasCalendarActivity ? `${year} COMMITS` : "AWAITING CALENDAR TOKEN"}</text>
    ${monthBars}
  </g>

  <path d="M32 406H1088" stroke="${PALETTE.border}"/>
  <g font-family="${FONT_STACK}">
    <text x="36" y="421" fill="${PALETTE.muted}" font-size="8.5">Source GitHub ${isCalendar ? "GraphQL and REST" : "REST API"}</text>
    <text x="1084" y="421" text-anchor="end" fill="${PALETTE.muted}" font-size="8.5">${escapeXml(user.login)} · PENS Surabaya</text>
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
  console.warn(`GraphQL contribution telemetry unavailable; using public REST activity instead. ${error.message}`);
}
if (!contributionData) contributionData = await fetchRestFallback();

const stars = repos.reduce((total, repo) => total + (repo.stargazers_count || 0), 0);
const { svg, data } = buildStats({
  user,
  repos,
  stars,
  ...contributionData,
  streak: currentStreak(contributionData.days),
});
const outputDir = path.resolve("assets");
fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(path.join(outputDir, "gundam-hero.svg"), buildHero(user), "utf8");
fs.writeFileSync(path.join(outputDir, "gundam-stats.svg"), svg, "utf8");
fs.writeFileSync(path.join(outputDir, "gundam-data.json"), `${JSON.stringify(data)}\n`, "utf8");
console.log(`Generated assets/gundam-hero.svg and assets/gundam-stats.svg (${data.scope}).`);
