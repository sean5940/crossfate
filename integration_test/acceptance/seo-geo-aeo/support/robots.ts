/**
 * RFC 9309 robots.txt 판정. 구현과 무관한 독립 도우미다.
 */

interface Group {
  agents: string[];
  rules: { allow: boolean; path: string }[];
}

function parseGroups(text: string): Group[] {
  const groups: Group[] = [];
  let current: Group | null = null;
  let lastWasAgent = false;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (line === "") continue;
    const idx = line.indexOf(":");
    if (idx < 0) continue;
    const field = line.slice(0, idx).trim().toLowerCase();
    const value = line.slice(idx + 1).trim();
    if (field === "user-agent") {
      if (!current || !lastWasAgent) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
      continue;
    }
    lastWasAgent = false;
    if (!current) continue;
    if (field === "allow") current.rules.push({ allow: true, path: value });
    else if (field === "disallow") current.rules.push({ allow: false, path: value });
  }
  return groups;
}

export function robotsAllows(text: string, userAgent: string, path: string): boolean {
  const groups = parseGroups(text);
  const name = userAgent.toLowerCase();
  const matched = groups.filter((g) => g.agents.includes(name));
  const chosen = matched.length > 0 ? matched : groups.filter((g) => g.agents.includes("*"));
  let best: { allow: boolean; length: number } | null = null;
  for (const g of chosen) {
    for (const rule of g.rules) {
      if (rule.path === "" || !path.startsWith(rule.path)) continue;
      const length = rule.path.length;
      if (!best || length > best.length || (length === best.length && rule.allow)) {
        best = { allow: rule.allow, length };
      }
    }
  }
  return best ? best.allow : true;
}

/** Sitemap 줄의 값만 모아 낸다. */
export function robotsSitemaps(text: string): string[] {
  const out: string[] = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const m = /^\s*sitemap\s*:\s*(\S+)/i.exec(rawLine);
    if (m && m[1]) out.push(m[1]);
  }
  return out;
}
