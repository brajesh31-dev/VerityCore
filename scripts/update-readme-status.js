const { readFile, readdir, writeFile } = require('node:fs/promises');

const repository = process.env.GITHUB_REPOSITORY;
const api = process.env.GITHUB_API_URL;
const token = process.env.GH_TOKEN;
const start = '<!-- repository-status:start -->';
const end = '<!-- repository-status:end -->';

async function github(path, allowMissing = false) {
  const response = await fetch(`${api}/repos/${repository}${path}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
    },
  });
  if (allowMissing && response.status === 404) return null;
  if (!response.ok) throw new Error(`GitHub request failed (${response.status}): ${path}`);
  return response.json();
}

async function update() {
  if (!repository || !api || !token) throw new Error('Missing GitHub workflow environment');
  const [repo, release, ci, pages, cdn, docs] = await Promise.all([
    github(''),
    github('/releases/latest', true),
    github('/actions/workflows/ci.yml/runs?status=completed&branch=main&per_page=1'),
    github('/actions/workflows/deploy-pages.yml/runs?status=completed&branch=main&per_page=1'),
    github('/actions/workflows/cdn-check.yml/runs?status=completed&per_page=1', true),
    readdir('docs', { recursive: true }),
  ]);
  const status = (runs) => {
    const run = runs?.workflow_runs[0];
    return run ? `[${run.conclusion} (${run.head_sha.slice(0, 7)})](${run.html_url})` : 'No completed run';
  };
  const block = [
    start,
    '',
    '| GitHub data | Latest observed value |',
    '| --- | --- |',
    `| Stars / forks | ${repo.stargazers_count} / ${repo.forks_count} |`,
    `| Technical Markdown files | ${docs.filter((file) => file.endsWith('.md')).length} |`,
    `| CI | ${status(ci)} |`,
    `| Pages deployment | ${status(pages)} |`,
    `| Release | ${release ? `[Latest release](${release.html_url})` : 'No published release'} |`,
    `| CDN verification | ${status(cdn)} |`,
    '',
    end,
  ].join('\n');
  const original = await readFile('README.md', 'utf8');
  const first = original.indexOf(start);
  const last = original.indexOf(end);
  if (first < 0 || last <= first || original.lastIndexOf(start) !== first ||
      original.lastIndexOf(end) !== last) {
    throw new Error('Expected exactly one ordered pair of README status markers');
  }
  const updated = original.slice(0, first) + block + original.slice(last + end.length);
  if (updated !== original) await writeFile('README.md', updated);
}

update().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
