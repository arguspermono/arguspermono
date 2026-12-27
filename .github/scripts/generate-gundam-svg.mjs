import fs from "node:fs";
import path from "node:path";

const username = process.env.GH_USER || "arguspermono";
const token = process.env.GH_TOKEN || "";

const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "arguspermono-gundam-stats",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

async function fetchJson(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

const user = await fetchJson(`https://api.github.com/users/${username}`);
const repos = await fetchJson(
  `https://api.github.com/users/${username}/repos?per_page=100&sort=updated`
);

const publicRepos = repos.filter((r) => !r.fork);
const totalStars = publicRepos.reduce((acc, r) => acc + (r.stargazers_count || 0), 0);

const langCount = new Map();
for (const r of publicRepos) {
  if (r.language) {
    langCount.set(r.language, (langCount.get(r.language) || 0) + 1);
  }
}
const topLangs = [...langCount.entries()]
  .sort((a, b) => b[1] - a[1])
  .slice(0, 4);

const langLines = topLangs
  .map(([lang, count], idx) => {
    const y = 136 + idx * 24;
    const barW = Math.min(220, Math.max(28, count * 28));
    const colors = ["#F4F6F8", "#1D4ED8", "#FACC15", "#DC2626"];
    return `
      <text x="415" y="${y}" fill="#E2E8F0" font-size="12" font-family="ui-monospace,monospace">${lang}</text>
      <rect x="505" y="${y - 11}" width="${barW}" height="12" rx="2" fill="${colors[idx % colors.length]}" />
      <text x="${513 + barW}" y="${y}" fill="#94A3B8" font-size="11" font-family="ui-monospace,monospace">${count}</text>
    `;
  })
  .join("");

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="820" height="250" viewBox="0 0 820 250">
  <rect width="820" height="250" rx="10" fill="#0B101B" stroke="#1D4ED8" stroke-width="2" />
  <rect x="0" y="0" width="820" height="8" rx="4" fill="#DC2626" />
  <rect x="24" y="24" width="10" height="36" fill="#FACC15" />

  <text x="46" y="39" fill="#FACC15" font-size="11" letter-spacing="2" font-family="ui-monospace,monospace">RX-78 TELEMETRY // GITHUB PROFILE</text>
  <text x="46" y="61" fill="#F4F6F8" font-size="22" font-weight="700" font-family="ui-monospace,monospace">${username}</text>

  <line x1="24" y1="80" x2="796" y2="80" stroke="#1E293B" stroke-width="1.5" />

  <!-- Left panel: metrics -->
  <text x="46" y="114" fill="#94A3B8" font-size="12" font-family="ui-monospace,monospace">PUBLIC REPOS</text>
  <text x="230" y="114" fill="#F4F6F8" font-size="15" font-weight="700" font-family="ui-monospace,monospace">${publicRepos.length}</text>

  <text x="46" y="146" fill="#94A3B8" font-size="12" font-family="ui-monospace,monospace">TOTAL STARS</text>
  <text x="230" y="146" fill="#FACC15" font-size="15" font-weight="700" font-family="ui-monospace,monospace">${totalStars}</text>

  <text x="46" y="178" fill="#94A3B8" font-size="12" font-family="ui-monospace,monospace">FOLLOWERS</text>
  <text x="230" y="178" fill="#60A5FA" font-size="15" font-weight="700" font-family="ui-monospace,monospace">${user.followers ?? 0}</text>

  <text x="46" y="210" fill="#94A3B8" font-size="12" font-family="ui-monospace,monospace">INTERNSHIP WINDOW</text>
  <text x="230" y="210" fill="#F87171" font-size="13" font-weight="700" font-family="ui-monospace,monospace">JAN–JUN 2027</text>

  <!-- Divider -->
  <line x1="385" y1="98" x2="385" y2="226" stroke="#334155" stroke-dasharray="4 4" />

  <!-- Right panel: languages -->
  <text x="415" y="108" fill="#F4F6F8" font-size="13" font-weight="700" font-family="ui-monospace,monospace">TOP REPO LANGUAGES</text>
  ${langLines || '<text x="415" y="140" fill="#94A3B8" font-size="12" font-family="ui-monospace,monospace">No language data</text>'}
</svg>
`;

const outDir = path.resolve("assets");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "gundam-stats.svg"), svg.trim() + "\n", "utf8");
console.log("Generated assets/gundam-stats.svg");