#!/usr/bin/env node

import fs from 'node:fs/promises';
import path from 'node:path';

const username = process.argv[2] || 'BataraKresn';
const rootDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const seedPath = path.join(rootDir, 'seed', 'projects.json');

const FEATURED_PRIORITY = new Set([
  'ansible-server-automation',
  'Pentest-Fullstack',
  'Kong-API-Gateway',
  'docker-hadoop-airflow-spark',
  'elasticsearch-metrics',
  'database-storage',
]);

const EXCLUDED_REPOS = new Set([
  'kiosk-touchscreen-app',
  'cms-kiosk',
  'kiosk-dpr',
]);

const KEYWORD_STACK = [
  ['docker', 'Docker'],
  ['kubernetes', 'Kubernetes'],
  ['k8s', 'Kubernetes'],
  ['ansible', 'Ansible'],
  ['terraform', 'Terraform'],
  ['jenkins', 'Jenkins'],
  ['grafana', 'Grafana'],
  ['prometheus', 'Prometheus'],
  ['elastic', 'ElasticSearch'],
  ['postgres', 'PostgreSQL'],
  ['mysql', 'MySQL'],
  ['mongo', 'MongoDB'],
  ['airflow', 'Airflow'],
  ['hadoop', 'Hadoop'],
  ['spark', 'Spark'],
  ['gateway', 'API Gateway'],
  ['pentest', 'Security'],
  ['ci', 'CI/CD'],
  ['cd', 'CI/CD'],
  ['deploy', 'Deployment'],
  ['automation', 'Automation'],
];

function prettifyName(name) {
  return name
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function inferRole(repo) {
  const source = `${repo.name} ${repo.description || ''}`.toLowerCase();
  if (/pentest|security/.test(source)) return 'Security / DevOps Engineer';
  if (/data|hadoop|spark|airflow/.test(source)) return 'Data Platform Engineer';
  if (/kiosk|frontend|app/.test(source) && /cms|api|backend/.test(source)) return 'Fullstack Developer';
  if (/cluster|database|mysql|postgres|mongo/.test(source)) return 'Database / DevOps Engineer';
  return 'DevOps Engineer';
}

function inferStack(repo) {
  const stack = new Set();
  if (repo.language) stack.add(repo.language);

  const source = `${repo.name} ${repo.description || ''}`.toLowerCase();
  for (const [keyword, label] of KEYWORD_STACK) {
    if (source.includes(keyword)) stack.add(label);
  }

  if (!stack.size) stack.add('Software Engineering');
  return Array.from(stack).slice(0, 8);
}

function toProject(repo, featured) {
  const created = repo.created_at?.slice(0, 10);
  const pushed = repo.pushed_at?.slice(0, 10);
  const fallbackDesc = `Repository ${repo.full_name} untuk implementasi ${prettifyName(repo.name)}.`;

  return {
    title: prettifyName(repo.name),
    slug: repo.name.toLowerCase(),
    shortDesc: repo.description || fallbackDesc,
    longDesc: `${repo.description || fallbackDesc} Disinkronkan otomatis dari GitHub pada ${new Date().toISOString().slice(0, 10)}.`,
    role: inferRole(repo),
    startDate: created,
    endDate: pushed,
    techStack: inferStack(repo),
    links: {
      github: repo.html_url,
      demo: repo.homepage || '',
    },
    featured,
  };
}

async function fetchRepos(user) {
  const headers = {
    'User-Agent': 'portfolio-sync-script',
    Accept: 'application/vnd.github+json',
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const url = `https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100&sort=updated`;
  const res = await fetch(url, { headers });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`GitHub API error ${res.status}: ${text}`);
  }
  return res.json();
}

async function main() {
  const reposRaw = await fetchRepos(username);
  const repos = reposRaw
    .filter((repo) => !repo.fork && !repo.archived && !EXCLUDED_REPOS.has(repo.name))
    .sort((a, b) => new Date(b.pushed_at || b.updated_at) - new Date(a.pushed_at || a.updated_at));

  const priorityFeatured = Array.from(FEATURED_PRIORITY).filter((name) => repos.some((repo) => repo.name === name));
  const fallbackFeatured = repos
    .map((repo) => repo.name)
    .filter((name) => !priorityFeatured.includes(name));

  const featuredSet = new Set([...priorityFeatured, ...fallbackFeatured].slice(0, 6));

  const projects = repos.map((repo) => toProject(repo, featuredSet.has(repo.name)));

  await fs.writeFile(seedPath, `${JSON.stringify(projects, null, 2)}\n`, 'utf8');
  console.log(`Synced ${projects.length} projects for @${username} -> ${seedPath}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
