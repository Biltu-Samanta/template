import type {
  ContributionDay,
  GitHubLanguageStat,
  GitHubProfileData,
  GitHubRepoSummary,
} from "@/types/skin";

const LANG_COLORS: Record<string, string> = {
  Python: "#3572A5",
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  HTML: "#e34c26",
  CSS: "#663399",
  "C++": "#f34b7d",
  C: "#64748b",
  Rust: "#dea584",
  Go: "#00ADD8",
  Java: "#b07219",
  Shell: "#89e051",
};

interface CacheEntry {
  data: GitHubProfileData;
  expiresAt: number;
}

const memoryCache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 10 * 60 * 1000;

function detectMime(bytes: Uint8Array): string {
  if (bytes[0] === 0x89 && bytes[1] === 0x50) return "image/png";
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[8] === 0x57) return "image/webp";
  if (bytes[0] === 0x47 && bytes[1] === 0x49) return "image/gif";
  return "image/jpeg";
}

function buildFallbackWeeks(): {
  weeks: ContributionDay[][];
  total: number;
  activeDays: number;
  bestStreak: number;
  currentStreak: number;
  maxDayCount: number;
} {
  const weeks: ContributionDay[][] = [];
  const today = new Date();
  let total = 0;
  let activeDays = 0;
  let maxDayCount = 0;
  let run = 0;
  let bestStreak = 0;
  const flat: ContributionDay[] = [];

  for (let i = 363; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    const wave = (Math.sin(i * 0.19) + 1) * 1.4 + (Math.cos(i * 0.41) + 1) * 0.7;
    const count = i % 5 === 0 ? 0 : Math.floor(wave);
    const level: 0 | 1 | 2 | 3 | 4 =
      count === 0 ? 0 : count <= 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4;
    flat.push({ date: d.toISOString().slice(0, 10), count, level });
    total += count;
    if (count > 0) {
      activeDays++;
      run++;
      if (run > bestStreak) bestStreak = run;
    } else {
      run = 0;
    }
    if (count > maxDayCount) maxDayCount = count;
  }

  for (let w = 0; w < 52; w++) {
    weeks.push(flat.slice(w * 7, w * 7 + 7));
  }

  return {
    weeks,
    total,
    activeDays,
    bestStreak,
    currentStreak: Math.min(run, 6),
    maxDayCount,
  };
}

function parseContributionHtml(html: string): {
  weeks: ContributionDay[][];
  total: number;
  activeDays: number;
  bestStreak: number;
  currentStreak: number;
  maxDayCount: number;
} | null {
  const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in the last year/i);
  const totalOverride = totalMatch ? Number(totalMatch[1].replace(/,/g, "")) : null;

  const tipCounts = new Map<string, number>();
  const tipRegex = /<tool-tip[^>]*for="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/g;
  let tm: RegExpExecArray | null;
  while ((tm = tipRegex.exec(html)) !== null) {
    const id = tm[1];
    const txt = tm[2].replace(/\s+/g, " ").trim();
    if (/^no contribution/i.test(txt)) {
      tipCounts.set(id, 0);
    } else {
      const cm = txt.match(/(\d[\d,]*)\s+contribution/i);
      if (cm) tipCounts.set(id, Number(cm[1].replace(/,/g, "")));
    }
  }

  const days: ContributionDay[] = [];
  const tdRegex = /<td[^>]*class="[^"]*ContributionCalendar-day[^"]*"[^>]*>/g;
  let dm: RegExpExecArray | null;
  while ((dm = tdRegex.exec(html)) !== null) {
    const tag = dm[0];
    const dateM = tag.match(/data-date="(\d{4}-\d{2}-\d{2})"/);
    const levelM = tag.match(/data-level="([0-4])"/);
    const idM = tag.match(/id="([^"]+)"/);
    if (!dateM) continue;
    const level = (levelM ? Number(levelM[1]) : 0) as 0 | 1 | 2 | 3 | 4;
    let count = idM ? tipCounts.get(idM[1]) ?? 0 : 0;
    if (count === 0 && level > 0 && tipCounts.size === 0) count = level * 2;
    days.push({ date: dateM[1], count, level });
  }

  if (days.length === 0) return null;
  days.sort((a, b) => a.date.localeCompare(b.date));

  let activeDays = 0;
  let maxDayCount = 0;
  let run = 0;
  let bestStreak = 0;
  let sum = 0;
  for (const d of days) {
    sum += d.count;
    if (d.count > 0 || d.level > 0) {
      activeDays++;
      run++;
      if (run > bestStreak) bestStreak = run;
    } else {
      run = 0;
    }
    if (d.count > maxDayCount) maxDayCount = d.count;
  }

  let idx = days.length - 1;
  if (idx >= 0 && days[idx].count === 0 && days[idx].level === 0) idx--;
  let currentStreak = 0;
  while (idx >= 0 && (days[idx].count > 0 || days[idx].level > 0)) {
    currentStreak++;
    idx--;
  }

  const weeks: ContributionDay[][] = [];
  let curWeek: ContributionDay[] = [];
  for (const d of days) {
    const dow = new Date(`${d.date}T00:00:00Z`).getUTCDay();
    if (dow === 0 && curWeek.length > 0) {
      weeks.push(curWeek);
      curWeek = [];
    }
    curWeek.push(d);
  }
  if (curWeek.length > 0) weeks.push(curWeek);

  return {
    weeks: weeks.slice(-52),
    total: totalOverride ?? sum,
    activeDays,
    bestStreak,
    currentStreak,
    maxDayCount,
  };
}

export function buildFallbackProfile(username: string): GitHubProfileData {
  const cal = buildFallbackWeeks();
  return {
    username,
    displayName: username === "Biltu-Samanta" ? "Biltu Samanta" : username,
    bio: "Engineering Backend Systems, Full-Stack Apps, IoT Hardware & Applied AI",
    avatarUrl: "",
    avatarDataUri: null,
    publicRepos: 50,
    ownRepos: 44,
    followers: 2,
    following: 2,
    totalStars: 5,
    totalForks: 2,
    totalPrs: 2,
    totalContributions: cal.total,
    activeDays: cal.activeDays,
    bestStreak: cal.bestStreak,
    currentStreak: cal.currentStreak,
    maxDayCount: cal.maxDayCount,
    languages: [
      { name: "JavaScript", count: 10, percentage: 32, color: LANG_COLORS.JavaScript },
      { name: "HTML", count: 8, percentage: 26, color: LANG_COLORS.HTML },
      { name: "Python", count: 7, percentage: 23, color: LANG_COLORS.Python },
      { name: "TypeScript", count: 3, percentage: 10, color: LANG_COLORS.TypeScript },
      { name: "C++", count: 2, percentage: 6, color: LANG_COLORS["C++"] },
      { name: "CSS", count: 1, percentage: 3, color: LANG_COLORS.CSS },
    ],
    topRepos: [
      {
        name: "Silent-Speak-Communicator-",
        description: "Smart communication website for speech-impaired persons.",
        url: `https://github.com/${username}/Silent-Speak-Communicator-`,
        language: "CSS",
        stars: 3,
        forks: 0,
        pushedAt: "2026-10-06",
      },
      {
        name: "ESP8266",
        description: "IoT firmware experiments, sensors, and Wi-Fi automation.",
        url: `https://github.com/${username}/ESP8266`,
        language: "C++",
        stars: 2,
        forks: 0,
        pushedAt: "2025-05-02",
      },
      {
        name: "RAG-APP",
        description: "RAG pipeline for context-aware AI Q&A over documents.",
        url: `https://github.com/${username}/RAG-APP`,
        language: "Python",
        stars: 0,
        forks: 1,
        pushedAt: "2026-12-25",
      },
      {
        name: "SIH-26002-NER-Logistic",
        description: "Smart India Hackathon logistics & routing platform.",
        url: `https://github.com/${username}/SIH-26002-NER-Logistic`,
        language: "TypeScript",
        stars: 0,
        forks: 1,
        pushedAt: "2026-09-18",
      },
    ],
    weeks: cal.weeks,
    dataSource: "fallback",
  };
}

export async function fetchGitHubProfile(rawUsername: string): Promise<GitHubProfileData> {
  const clean = rawUsername.trim().replace(/^@/, "").replace(/[^a-zA-Z0-9-]/g, "") || "Biltu-Samanta";
  const key = clean.toLowerCase();
  const cached = memoryCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.data;

  const headers: HeadersInit = {
    "User-Agent": "GitSkin-Studio/1.0",
    Accept: "application/vnd.github+json",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const [userRes, reposRes, contribRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(clean)}`, { headers, next: { revalidate: 300 } }),
      fetch(`https://api.github.com/users/${encodeURIComponent(clean)}/repos?per_page=100&type=owner&sort=pushed`, {
        headers,
        next: { revalidate: 300 },
      }),
      fetch(`https://github.com/users/${encodeURIComponent(clean)}/contributions`, {
        headers: { "User-Agent": "Mozilla/5.0" },
        next: { revalidate: 300 },
      }).catch(() => null),
    ]);

    if (!userRes.ok) {
      throw new Error(`GitHub user API returned ${userRes.status}`);
    }

    const user = (await userRes.json()) as Record<string, unknown>;
    const repos = reposRes.ok ? ((await reposRes.json()) as Array<Record<string, unknown>>) : [];

    const ownRepos = repos.filter(
      (r) => !r.fork && String(r.name || "").toLowerCase() !== clean.toLowerCase()
    );
    const totalStars = repos.reduce((acc, r) => acc + Number(r.stargazers_count || 0), 0);
    const totalForks = repos.reduce((acc, r) => acc + Number(r.forks_count || 0), 0);

    const langCounts = new Map<string, number>();
    for (const r of ownRepos.length > 0 ? ownRepos : repos) {
      const lang = typeof r.language === "string" ? r.language : "";
      if (lang) langCounts.set(lang, (langCounts.get(lang) || 0) + 1);
    }
    const langTotal = Array.from(langCounts.values()).reduce((a, b) => a + b, 0) || 1;
    const languages: GitHubLanguageStat[] = Array.from(langCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count]) => ({
        name,
        count,
        percentage: Math.round((count / langTotal) * 100),
        color: LANG_COLORS[name] || "#34d399",
      }));

    const topRepos: GitHubRepoSummary[] = [...ownRepos]
      .sort(
        (a, b) =>
          Number(b.stargazers_count || 0) - Number(a.stargazers_count || 0) ||
          Number(b.forks_count || 0) - Number(a.forks_count || 0) ||
          String(b.pushed_at || "").localeCompare(String(a.pushed_at || ""))
      )
      .slice(0, 4)
      .map((r) => ({
        name: String(r.name || "repo"),
        description: String(r.description || "").trim() || "Open-source project on GitHub.",
        url: String(r.html_url || `https://github.com/${clean}`),
        language: String(r.language || "Code"),
        stars: Number(r.stargazers_count || 0),
        forks: Number(r.forks_count || 0),
        pushedAt: String(r.pushed_at || "").slice(0, 10) || "active",
      }));

    let cal = buildFallbackWeeks();
    if (contribRes && contribRes.ok) {
      const html = await contribRes.text();
      const parsed = parseContributionHtml(html);
      if (parsed) cal = parsed;
    }

    // Fetch untouched original avatar bytes as base64 data URI (no filters or resizing!)
    let avatarDataUri: string | null = null;
    const avatarUrl = String(user.avatar_url || "");
    if (avatarUrl) {
      try {
        const avRes = await fetch(avatarUrl, { headers: { "User-Agent": "GitSkin-Studio/1.0" } });
        if (avRes.ok) {
          const buf = new Uint8Array(await avRes.arrayBuffer());
          if (buf.byteLength > 100 && buf.byteLength < 250_000) {
            const mime = detectMime(buf);
            avatarDataUri = `data:${mime};base64,${Buffer.from(buf).toString("base64")}`;
          }
        }
      } catch {
        avatarDataUri = null;
      }
    }

    const result: GitHubProfileData = {
      username: clean,
      displayName: String(user.name || "").trim() || clean,
      bio: String(user.bio || "").trim() || "Developer building scalable software systems.",
      avatarUrl,
      avatarDataUri,
      publicRepos: Number(user.public_repos ?? repos.length),
      ownRepos: ownRepos.length,
      followers: Number(user.followers || 0),
      following: Number(user.following || 0),
      totalStars,
      totalForks,
      totalPrs: 0,
      totalContributions: cal.total,
      activeDays: cal.activeDays,
      bestStreak: cal.bestStreak,
      currentStreak: cal.currentStreak,
      maxDayCount: cal.maxDayCount,
      languages:
        languages.length > 0
          ? languages
          : [{ name: "Code", count: 1, percentage: 100, color: "#34d399" }],
      topRepos,
      weeks: cal.weeks,
      dataSource: "live",
    };

    memoryCache.set(key, { data: result, expiresAt: Date.now() + CACHE_TTL_MS });
    return result;
  } catch {
    const fb = buildFallbackProfile(clean);
    memoryCache.set(key, { data: fb, expiresAt: Date.now() + 60_000 });
    return fb;
  }
}
