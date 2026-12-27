import fs from "node:fs";
import path from "node:path";

const username = process.env.GH_USER || "arguspermono";
const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "";
const generatedAt = new Date();
const year = generatedAt.getUTCFullYear();
const colors = ["#F4F6F8", "#2563EB", "#FACC15", "#EF4444"];
const builds = [
  { name: "AURA-AGENT", detail: "MULTIMODAL CLAIM VERIFICATION", status: "CLOUD RUN / VERTEX AI" },
  { name: "WARNET", detail: "CIVIC TICKETING + RECEIPT OCR", status: "STACK 2026 SEMIFINALIST" },
  { name: "MBG ARCADE", detail: "UNITY + ARDUINO SERIAL / COM", status: "HARDWARE LINK" },
  { name: "PARKCORE", detail: "IOT SMART PARKING + 3D TWIN", status: "DIGITAL TWIN" },
  { name: "MEDIAPENS / ENT", detail: "CAMPUS MEDIA + WEBAR", status: "PCFEST 2026 · 3RD PLACE" },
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
  const displayName = escapeXml("Arya Bagus Permono");
  const handle = escapeXml(user.login);
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="390" viewBox="0 0 1120 390" role="img" aria-labelledby="title desc">
  <title id="title">${displayName} // RX-PROFILE</title>
  <desc id="desc">Gundam-inspired pilot profile, internship availability, and technology stack marquee.</desc>
  <defs>
    <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#1E293B" stroke-width="1" opacity=".52"/></pattern>
    <linearGradient id="wash" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#2563EB" stop-opacity=".2"/><stop offset="1" stop-color="#070B14" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="1120" height="390" rx="18" fill="#070B14"/>
  <rect width="1120" height="390" rx="18" fill="url(#grid)"/>
  <rect width="1120" height="390" rx="18" fill="url(#wash)"/>
  <path d="M0 0H1120V8H0z" fill="#2563EB"/><path d="M0 8H286V12H0z" fill="#EF4444"/><path d="M286 8H382V12H286z" fill="#FACC15"/>
  <path d="M30 40V308M30 40H52M30 308H52" fill="none" stroke="#FACC15" stroke-width="3"/>
  <text x="66" y="53" fill="#FACC15" font-family="monospace" font-size="13" letter-spacing="3">PILOT FILE // PENS · SURABAYA</text>
  <text x="60" y="132" fill="none" stroke="#F4F6F8" stroke-width="1.3" font-family="Arial,sans-serif" font-weight="900" font-size="68" letter-spacing="-2">${displayName.toUpperCase()}</text>
  <text x="64" y="164" fill="#94A3B8" font-family="monospace" font-size="14" letter-spacing="2">@${handle} · D4 TEKNOLOGI REKAYASA MULTIMEDIA · YEAR 3</text>
  <text x="64" y="202" fill="#F4F6F8" font-family="Arial,sans-serif" font-size="17">Former Chairman &amp; Webmaster · ENT PENS · 2024—2026</text>
  <rect x="64" y="224" width="570" height="42" rx="4" fill="#0F172A" stroke="#2563EB"/>
  <rect x="64" y="224" width="5" height="42" fill="#EF4444"/>
  <text x="82" y="242" fill="#FACC15" font-family="monospace" font-size="11" letter-spacing="1.5">NEXT QUEST // OPEN FOR A 6-MONTH INTERNSHIP</text>
  <text x="82" y="257" fill="#F4F6F8" font-family="monospace" font-size="12">JAN—JUN 2027 · BACKEND / FULL-STACK · UNITY · AI/CV · IOT/AR</text>
  <g transform="translate(824 72)" fill="none" stroke="#2563EB" stroke-width="2" opacity=".88">
    <path d="M87 0L144 53 122 83 160 133 120 154 107 208 74 187 41 210 35 161 0 137 29 99 10 61 53 48z"/>
    <path d="M54 48L29 5 70 31 87 0 101 35 144 9 120 54M30 99L76 84 122 98M41 161L76 138 107 161M76 84V138"/>
    <path d="M53 48L43 79 61 91 101 91 119 75 101 45z" fill="#0F172A"/>
    <path d="M70 31L87 0 101 35" stroke="#FACC15" stroke-width="5"/>
    <path d="M29 99L0 137 35 161M122 98L160 133 107 161" stroke="#EF4444" stroke-width="4"/>
  </g>
  <text x="930" y="312" text-anchor="middle" fill="#64748B" font-family="monospace" font-size="10" letter-spacing="2">MOBILE SUIT // MULTIMEDIA SYSTEMS</text>
  <rect x="0" y="326" width="1120" height="64" fill="#0F172A"/>
  <text x="34" y="351" fill="#FACC15" font-family="monospace" font-size="11" letter-spacing="2">STACK // LIVE SYSTEMS</text>
  <text x="258" y="354" fill="#F4F6F8" font-family="monospace" font-size="15" letter-spacing="2">PHP  /  LARAVEL  /  PYTHON  /  FASTAPI  /  REACT  /  VUE  /  UNITY  /  C#  /  OPENCV  /  ARDUINO  /  ESP32</text>
  <text x="34" y="375" fill="#64748B" font-family="monospace" font-size="10" letter-spacing="2">SYSTEMS ENGINEERING · BACKEND · AI / CV · GAME DEV · IOT / AR</text>
  <text x="1082" y="375" text-anchor="end" fill="#EF4444" font-family="monospace" font-size="10" letter-spacing="1">RX-78 // READY</text>
</svg>
`;
}

function buildStats({ user, repos, stars, pullRequests, commits, streak, days, dataSource }) {
  const languages = new Map();
  for (const repo of repos) {
    if (repo.language) languages.set(repo.language, (languages.get(repo.language) || 0) + 1);
  }
  const rankedLanguages = [...languages.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxLanguageCount = Math.max(1, ...rankedLanguages.map(([, count]) => count));
  const languageRows = rankedLanguages.length
    ? rankedLanguages.map(([language, count], index) => {
      const y = 304 + index * 28;
      const barWidth = Math.round((count / maxLanguageCount) * 208);
      return `<text x="70" y="${y}" fill="#E2E8F0" font-size="12">${escapeXml(language.slice(0, 17))}</text>
      <rect x="205" y="${y - 11}" width="208" height="9" rx="2" fill="#1E293B"/>
      <rect x="205" y="${y - 11}" width="${barWidth}" height="9" rx="2" fill="${colors[index % colors.length]}"/>
      <text x="425" y="${y}" fill="#94A3B8" font-size="11">${count} REPO${count === 1 ? "" : "S"}</text>`;
    }).join("\n")
    : `<text x="70" y="304" fill="#94A3B8" font-size="12">NO PUBLIC LANGUAGE DATA</text>`;

  const metrics = [
    { label: dataSource === "github-contribution-calendar" ? `${year} COMMITS` : "RECENT PUSHES", value: commits, color: "#F4F6F8" },
    { label: "PULL REQUESTS", value: pullRequests, color: "#2563EB" },
    { label: "DAY STREAK", value: streak, color: "#FACC15" },
    { label: "PUBLIC REPOS", value: repos.length, color: "#F4F6F8" },
    { label: "REPO STARS", value: stars, color: "#EF4444" },
  ];
  const metricCards = metrics.map((metric, index) => {
    const x = 28 + index * 216;
    return `<g><rect x="${x}" y="112" width="204" height="86" rx="5" fill="#0F172A" stroke="#263449"/>
      <rect x="${x}" y="112" width="4" height="86" fill="${metric.color}"/>
      <text x="${x + 17}" y="140" fill="#94A3B8" font-size="10" letter-spacing="1">${metric.label}</text>
      <text x="${x + 17}" y="181" fill="${metric.color}" font-size="31" font-weight="700">${metric.value}</text></g>`;
  }).join("\n");
  const buildRows = builds.map((build, index) => {
    const y = 282 + index * 39;
    const accent = colors[index % colors.length];
    return `<g><path d="M602 ${y - 15}h7v22h-7z" fill="${accent}"/>
      <text x="622" y="${y}" fill="#F4F6F8" font-size="12" font-weight="700">${build.name}</text>
      <text x="622" y="${y + 14}" fill="#94A3B8" font-size="9">${build.detail}</text>
      <text x="1060" y="${y}" text-anchor="end" fill="${accent}" font-size="9">${build.status}</text>
      <path d="M622 ${y + 21}H1060" stroke="#1E293B"/></g>`;
  }).join("\n");
  const scope = dataSource === "github-contribution-calendar"
    ? `CONTRIBUTION CALENDAR · ${year} YTD`
    : "PUBLIC PUSH EVENTS · RECENT API WINDOW";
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
    contributionDays: days,
    monthlyContributions: monthTotals(days),
    generatedAt: generatedAt.toISOString(),
  };
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="528" viewBox="0 0 1120 528" role="img" aria-labelledby="title desc">
  <title id="title">Gundam profile telemetry for ${escapeXml(user.login)}</title>
  <desc id="desc">Five GitHub KPIs, CH-01 language allocation, and featured project build logs.</desc>
  <defs><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#1E293B" opacity=".35"/></pattern></defs>
  <rect width="1120" height="528" rx="12" fill="#070B14" stroke="#2563EB"/>
  <rect width="1120" height="528" rx="12" fill="url(#grid)"/>
  <path d="M0 0H1120V6H0z" fill="#2563EB"/><path d="M0 6H224V10H0z" fill="#EF4444"/><path d="M224 6H302V10H224z" fill="#FACC15"/>
  <text x="28" y="44" fill="#FACC15" font-size="11" letter-spacing="2">02 // TELEMETRY · PILOT @${escapeXml(user.login)}</text>
  <text x="1092" y="44" text-anchor="end" fill="#64748B" font-size="10">${scope}</text>
  ${metricCards}
  <rect x="28" y="220" width="496" height="256" rx="5" fill="#0F172A" stroke="#263449"/>
  <text x="52" y="251" fill="#FACC15" font-size="11" letter-spacing="2">CH-01 / LANG</text>
  <text x="500" y="251" text-anchor="end" fill="#64748B" font-size="9">PUBLIC REPOSITORY ALLOCATION</text>
  <path d="M52 266H500" stroke="#263449"/>
  ${languageRows}
  <text x="52" y="456" fill="#64748B" font-size="9">LANGUAGE SIGNAL · REPOSITORY COUNT</text>
  <rect x="548" y="220" width="544" height="256" rx="5" fill="#0F172A" stroke="#263449"/>
  <text x="574" y="251" fill="#FACC15" font-size="11" letter-spacing="2">04 // ACTIVE UNIT LOGS</text>
  <text x="1066" y="251" text-anchor="end" fill="#64748B" font-size="9">STATUS / MILESTONE</text>
  <path d="M574 266H1066" stroke="#263449"/>
  ${buildRows}
  <path d="M28 492H1092" stroke="#263449"/>
  <text x="28" y="513" fill="#64748B" font-size="9">SOURCE // GITHUB REST${token ? " + GRAPHQL" : " · REST FALLBACK"}</text>
  <text x="1092" y="513" text-anchor="end" fill="#EF4444" font-size="9">RX-78 // SYSTEMS NOMINAL</text>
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
    const bucket = daysByDate.get(eventDate) || 0;
    daysByDate.set(eventDate, bucket + count);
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
