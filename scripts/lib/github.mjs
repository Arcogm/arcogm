const LEVELS = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

const QUERY = `query($login: String!) {
  user(login: $login) {
    login
    followers { totalCount }
    repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
      totalCount
      nodes { name languages(first: 10, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name } } } }
    }
    contributionsCollection { contributionCalendar {
      totalContributions
      weeks { contributionDays { date contributionCount contributionLevel weekday } }
    } }
  }
}`;

export function parseProfile(json) {
  if (json.errors?.length) throw new Error(`GitHub API: ${json.errors.map(e => e.message).join('; ')}`);
  const user = json.data?.user;
  if (!user) throw new Error('GitHub API: user not found');

  const calendar = user.contributionsCollection.contributionCalendar;
  const days = calendar.weeks.flatMap((w, week) => w.contributionDays.map(d => ({
    date: d.date, count: d.contributionCount, level: LEVELS[d.contributionLevel] ?? 1, week, weekday: d.weekday,
  })));

  let streak = 0, current = 0;
  for (const d of days) streak = Math.max(streak, (current = d.count ? current + 1 : 0));

  // The profile repo only holds this page's drawing code, so it would drown out real projects.
  const sizes = new Map();
  for (const repo of user.repositories.nodes) {
    if (repo.name.toLowerCase() === user.login.toLowerCase()) continue;
    for (const { size, node } of repo.languages.edges) sizes.set(node.name, (sizes.get(node.name) ?? 0) + size);
  }
  const bytes = [...sizes.values()].reduce((a, b) => a + b, 0);
  const languages = [...sizes].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name, size]) => ({ name, share: size / bytes }));

  return { followers: user.followers.totalCount, repos: user.repositories.totalCount, total: calendar.totalContributions, streak, languages, days };
}

export async function fetchProfile(login, token) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'profile-generator' },
    body: JSON.stringify({ query: QUERY, variables: { login } }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`GitHub API: HTTP ${res.status}`);
  return parseProfile(await res.json());
}
