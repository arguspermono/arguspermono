import fs from "node:fs";
import path from "node:path";

const username = process.env.GH_USER || "arguspermono";
const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "";
const generatedAt = new Date();
const year = generatedAt.getUTCFullYear();
const colors = ["#F4F6F8", "#2563EB", "#FACC15", "#EF4444"];
const builds = [
  { name: "AURA-AGENT", detail: "MULTIMODAL CLAIM VERIFICATION", status: "CLOUD RUN / VERTEX AI" },
  { name: "WARNET", detail: "CIVIC TICKETING / RECEIPT OCR", status: "STACK 2026 SEMIFINALIST" },
  { name: "MBG ARCADE", detail: "UNITY + ARDUINO CONTROLLER", status: "SERIAL / COM LINK" },
  { name: "PARKCORE", detail: "SMART-PARKING SIMULATOR", status: "IOT / 3D DIGITAL TWIN" },
  { name: "MEDIAPENS + ENT CREWS", detail: "CAMPUS MEDIA / WEBAR", status: "PCFEST 2026 · 3RD PLACE" },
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
<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="432" viewBox="0 0 1120 432" overflow="hidden" role="img" aria-labelledby="title desc">
  <title id="title">${displayName} // RX-PROFILE</title>
  <desc id="desc">Pilot profile, internship availability, technical disciplines, and a Gundam-inspired mobile suit emblem.</desc>
  <defs>
    <clipPath id="copy-bounds"><rect x="32" y="28" width="684" height="286"/></clipPath>
    <clipPath id="emblem-bounds"><rect x="760" y="28" width="328" height="300"/></clipPath>
    <clipPath id="stack-bounds"><rect x="32" y="326" width="1056" height="92"/></clipPath>
  </defs>
  <rect x="16" y="16" width="1088" height="400" rx="10" fill="#070B14" stroke="#263449"/>
  <path d="M16 16H1104V20H16z" fill="#2563EB"/>
  <path d="M744 36V312" stroke="#263449"/>
  <g id="copy-column" clip-path="url(#copy-bounds)" overflow="hidden" font-family="monospace">
    <text x="52" y="52" fill="#FACC15" font-size="11" letter-spacing="2">PILOT RECORD / PENS · SURABAYA</text>
    <text x="52" y="128" fill="none" stroke="#F4F6F8" stroke-width="1.1" font-family="Arial,sans-serif" font-weight="700" font-size="56" textLength="620" lengthAdjust="spacingAndGlyphs">${displayName.toUpperCase()}</text>
    <text x="54" y="158" fill="#CBD5E1" font-size="11">@${handle} · D4 TEKNOLOGI REKAYASA MULTIMEDIA · YEAR 3</text>
    <text x="54" y="180" fill="#94A3B8" font-size="10">PENS, SURABAYA · FORMER CHAIRMAN &amp; WEBMASTER, ENT PENS · 2024–2026</text>
    <path d="M54 196H704" stroke="#263449"/>
    <text x="54" y="223" fill="#FACC15" font-size="11" letter-spacing="1">OPEN FOR A 6-MONTH INTERNSHIP</text>
    <text x="54" y="248" fill="#F4F6F8" font-family="Arial,sans-serif" font-size="17" font-weight="700">JAN–JUN 2027</text>
    <text x="54" y="271" fill="#CBD5E1" font-size="10">BACKEND / FULL-STACK · UNITY GAME DEV · AI/CV · IOT/AR</text>
  </g>
  <g id="emblem-column" clip-path="url(#emblem-bounds)" overflow="hidden">
    <rect x="784" y="48" width="280" height="254" rx="4" fill="#0F172A" stroke="#263449"/>
    <g id="mecha" transform="translate(844 67) scale(1.05)" fill="none" stroke="#2563EB" stroke-width="2">
      <path d="M87 0L144 53 122 83 160 133 120 154 107 208 74 187 41 210 35 161 0 137 29 99 10 61 53 48z"/>
      <path d="M54 48L29 5 70 31 87 0 101 35 144 9 120 54M30 99L76 84 122 98M41 161L76 138 107 161M76 84V138"/>
      <path d="M53 48L43 79 61 91 101 91 119 75 101 45z" fill="#070B14"/>
      <path d="M70 31L87 0 101 35" stroke="#FACC15" stroke-width="5"/>
      <path d="M29 99L0 137 35 161M122 98L160 133 107 161" stroke="#EF4444" stroke-width="4"/>
    </g>
    <text x="924" y="320" text-anchor="middle" fill="#94A3B8" font-family="monospace" font-size="9" letter-spacing="1.5">RX-78 / MULTIMEDIA SYSTEMS</text>
  </g>
  <rect x="16" y="326" width="1088" height="90" fill="#0F172A"/>
  <g id="stack-column" clip-path="url(#stack-bounds)" overflow="hidden" font-family="monospace">
    <text x="52" y="350" fill="#FACC15" font-size="10" letter-spacing="1.5">STACK / SYSTEMS</text>
    <text x="52" y="372" fill="#F4F6F8" font-size="9.5">WEB  PHP · Laravel · Python · FastAPI · React · Vue · Tailwind · Flutter</text>
    <text x="52" y="392" fill="#CBD5E1" font-size="9.5">DATA / AI  MySQL · PostgreSQL / Supabase · OpenCV · TensorFlow · PyTorch</text>
    <text x="52" y="410" fill="#CBD5E1" font-size="9.5">3D / IOT  Unity · C# · Blender · Arduino · ESP32</text>
  </g>
</svg>
`;
}

function buildStats({ user, repos, stars, pullRequests, commits, streak, days, dataSource }) {
  const languages = new Map();
  for (const repo of repos) {
    if (repo.language) languages.set(repo.language, (languages.get(repo.language) || 0) + 1);
  }
  const rankedLanguages = [...languages.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  const maxLanguageCount = Math.max(1, ...rankedLanguages.map(([, count]) => count));
  const languageRows = rankedLanguages.length
    ? rankedLanguages.map(([language, count], index) => {
      const y = 140 + index * 20;
      const barWidth = Math.round((count / maxLanguageCount) * 190);
      return `<text x="560" y="${y}" fill="#E2E8F0" font-size="10">${escapeXml(language.slice(0, 16))}</text>
      <rect x="728" y="${y - 8}" width="190" height="7" rx="2" fill="#1E293B"/>
      <rect x="728" y="${y - 8}" width="${barWidth}" height="7" rx="2" fill="${colors[index % colors.length]}"/>
      <text x="932" y="${y}" fill="#94A3B8" font-size="9">${count} REPO${count === 1 ? "" : "S"}</text>`;
    }).join("\n")
    : `<text x="560" y="140" fill="#94A3B8" font-size="10">NO PUBLIC LANGUAGE DATA</text>`;

  const metrics = [
    {
      label: dataSource === "github-contribution-calendar" ? `${year} COMMITS` : "RECENT PUSH COMMITS",
      value: commits,
      note: dataSource === "github-contribution-calendar" ? "CONTRIBUTION CALENDAR · YTD" : "PUBLIC PUSH EVENTS · RECENT",
      color: "#F4F6F8",
    },
    { label: "PULL REQUESTS", value: pullRequests, note: "AUTHORED · GITHUB SEARCH", color: "#2563EB" },
    { label: "PUBLIC REPOSITORIES", value: repos.length, note: "OWNED · NON-FORK", color: "#F4F6F8" },
    {
      label: "PUBLIC REPO STARS",
      value: stars,
      note: stars === 0 ? "NO PUBLIC STARS YET" : "SUM ACROSS OWNED REPOS",
      color: "#EF4444",
    },
  ];
  const metricClipPaths = [];
  const metricCards = metrics.map((metric, index) => {
    const x = 48 + (index % 2) * 234;
    const y = 90 + Math.floor(index / 2) * 166;
    const clipId = `metric-clip-${index}`;
    metricClipPaths.push(`<clipPath id="${clipId}"><rect x="${x + 8}" y="${y + 8}" width="204" height="138"/></clipPath>`);
    return `<g data-metric-box="${x},${y},220,154" clip-path="url(#${clipId})">
      <rect x="${x}" y="${y}" width="220" height="154" rx="4" fill="#0F172A" stroke="#263449"/>
      <rect x="${x}" y="${y}" width="3" height="154" fill="${metric.color}"/>
      <text x="${x + 16}" y="${y + 29}" fill="#94A3B8" font-size="9" letter-spacing=".7">${escapeXml(metric.label)}</text>
      <text x="${x + 16}" y="${y + 82}" fill="${metric.color}" font-size="31" font-weight="700">${escapeXml(metric.value)}</text>
      <text x="${x + 16}" y="${y + 129}" fill="#94A3B8" font-size="8.5">${escapeXml(metric.note)}</text>
    </g>`;
  }).join("\n");
  const buildRows = builds.map((build, index) => {
    const y = 270 + index * 29;
    const accent = colors[index % colors.length];
    return `<g>
      <text x="560" y="${y}" fill="${accent}" font-size="9" font-weight="700">${escapeXml(build.name)}</text>
      <text x="680" y="${y}" fill="#94A3B8" font-size="9">${escapeXml(build.detail)}</text>
      <text x="1068" y="${y}" text-anchor="end" fill="${accent}" font-size="8">${escapeXml(build.status)}</text>
      <path d="M560 ${y + 10}H1068" stroke="#1E293B"/>
    </g>`;
  }).join("\n");
  const scope = dataSource === "github-contribution-calendar"
    ? `${year} CONTRIBUTIONS · YTD${streak > 1 ? ` · ${streak}-DAY STREAK` : ""}`
    : `PUBLIC PUSH EVENTS · RECENT WINDOW${streak > 1 ? ` · ${streak}-DAY STREAK` : ""}`;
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
<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="496" viewBox="0 0 1120 496" overflow="hidden" role="img" aria-labelledby="title desc">
  <title id="title">Gundam profile telemetry for ${escapeXml(user.login)}</title>
  <desc id="desc">Four GitHub KPIs, CH-01 language allocation, and five featured build milestones.</desc>
  <defs>
    <clipPath id="left-panel-clip"><rect x="32" y="72" width="486" height="374"/></clipPath>
    <clipPath id="right-panel-clip"><rect x="540" y="72" width="548" height="374"/></clipPath>
    ${metricClipPaths.join("\n")}
  </defs>
  <rect x="16" y="16" width="1088" height="472" rx="10" fill="#070B14" stroke="#263449"/>
  <path d="M16 16H1104V20H16z" fill="#2563EB"/>
  <text x="32" y="47" fill="#FACC15" font-size="10" letter-spacing="1.5">02 // TELEMETRY</text>
  <text x="1080" y="47" text-anchor="end" fill="#94A3B8" font-size="9">${escapeXml(scope)}</text>
  <g id="metrics-panel" clip-path="url(#left-panel-clip)" overflow="hidden">
    <rect x="32" y="72" width="486" height="374" rx="4" fill="#0F172A" stroke="#263449"/>
  ${metricCards}
  </g>
  <g id="language-build-panel" clip-path="url(#right-panel-clip)" overflow="hidden">
    <rect x="540" y="72" width="548" height="374" rx="4" fill="#0F172A" stroke="#263449"/>
  <text x="560" y="103" fill="#FACC15" font-size="10" letter-spacing="1.2">CH-01 / LANG</text>
  <text x="1068" y="103" text-anchor="end" fill="#64748B" font-size="8">PUBLIC REPOSITORY COUNTS</text>
  ${languageRows}
  <path d="M560 218H1068" stroke="#263449"/>
  <text x="560" y="242" fill="#FACC15" font-size="10" letter-spacing="1.2">ACTIVE BUILDS</text>
  <text x="1068" y="242" text-anchor="end" fill="#64748B" font-size="8">STATUS / MILESTONE</text>
  <path d="M560 253H1068" stroke="#263449"/>
  ${buildRows}
  </g>
  <path d="M32 462H1088" stroke="#263449"/>
  <text x="32" y="481" fill="#64748B" font-size="8">SOURCE / GITHUB REST${token ? " + GRAPHQL" : " · REST FALLBACK"}</text>
  <text x="1080" y="481" text-anchor="end" fill="#64748B" font-size="8">ARGUSPERMONO · PENS</text>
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
