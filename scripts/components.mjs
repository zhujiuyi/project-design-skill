// Read only. The calling agent identifies actual UI tasks and integrates confirmed matches.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const catalog = JSON.parse(readFileSync(new URL('../references/components.json', import.meta.url), 'utf8'));
const { values } = parseArgs({ options: {
  root: { type: 'string', default: '.' }, framework: { type: 'string' },
  needs: { type: 'string' }, online: { type: 'boolean' }, help: { type: 'boolean', short: 'h' }
}});
if (values.help) {
  console.log('node components.mjs --root <app> --needs toast,table [--framework vue] [--online]');
  for (const [id, item] of Object.entries(catalog)) console.log(id, item.name, Object.keys(item.packages).join(','));
  process.exit(0);
}
const dir = resolve(values.root);
if (!existsSync(dir)) throw Error('Choose the target frontend directory.');
const read = file => JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const manifest = join(dir, 'package.json');
const pkg = existsSync(manifest) ? read(manifest) : {};
const deps = { ...pkg.peerDependencies, ...pkg.devDependencies, ...pkg.optionalDependencies, ...pkg.dependencies };
const scopes = [];
for (let p = dir; ; p = dirname(p)) {
  scopes.push(p);
  if (existsSync(join(p, '.git')) || dirname(p) === p) break;
}
const locks = ['pnpm-lock.yaml', 'yarn.lock', 'bun.lock', 'bun.lockb', 'npm-shrinkwrap.json', 'package-lock.json'];
const lockfiles = scopes.map(p => locks.filter(name => existsSync(join(p, name)))).find(list => list.length);
const frameworks = {
  react: ['react-dom', 'next', 'react-scripts', '@remix-run/react'],
  'react-native': ['react-native', 'expo'], vue: ['vue', 'nuxt', '@vue/runtime-dom'],
  angular: ['@angular/core'], solid: ['solid-js'], svelte: ['svelte', '@sveltejs/kit'],
  preact: ['preact'], lit: ['lit']
};
const detected = Object.keys(frameworks).filter(key => frameworks[key].some(dep => dep in deps));
if (!detected.length && 'react' in deps) detected.push('react');
const framework = values.framework || (detected.length === 1 ? detected[0] : undefined);
const tasks = [...new Set((values.needs || '').split(',').map(s => s.trim()).filter(Boolean))];
for (const id of tasks) if (!Object.hasOwn(catalog, id)) throw Error('Unknown UI task: ' + id);
if (framework && framework !== 'dom' && !Object.hasOwn(frameworks, framework)) throw Error('Unknown framework.');
const uiKits = Object.keys(deps).filter(name =>
  /^(antd$|ant-design-vue$|element-(plus|ui)$|vuetify$|quasar$|naive-ui$|prime(react|vue|ng)$|@mui\/|@chakra-ui\/|@mantine\/|@fluentui\/|@carbon\/|@atlaskit\/|@radix-ui\/|@headlessui\/)/.test(name));
const stack = Object.fromEntries(Object.entries(deps).filter(([k]) =>
  ['react','typescript',...Object.values(frameworks).flat()].includes(k)));
const result = { stack, detected, framework: framework || 'inspect-entry', packageManager: pkg.packageManager,
  lockfiles: lockfiles || [], uiKits, matches: [], unmatched: [] };

function localVersion(name) {
  for (const scope of scopes) {
    const file = join(scope, 'node_modules', name, 'package.json');
    if (existsSync(file)) {
      const installed = read(file);
      if (installed.name === name) return installed.version;
    }
  }
}
async function request(url, raw = false) {
  const response = await fetch(url, { headers: raw ? { Accept: 'application/vnd.github.raw+json' } : {},
    signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw Error('HTTP ' + response.status);
  return raw ? response.text() : response.json();
}
async function inspect(item, match) {
  const repo = new URL(item.github).pathname.slice(1);
  const accepted = [repo, ...(item.also || [])].map(r => r.toLowerCase());
  const version = match.installed && /^\d+\.\d+\.\d+(-[\w.-]+)?$/.test(match.installed) ? match.installed : 'latest';
  const endpoint = 'https://registry.npmjs.org/' + encodeURIComponent(match.package).replace(/^%40/, '@') + '/' + version;
  const [doc, info] = await Promise.allSettled([
    request('https://api.github.com/repos/' + repo + '/readme', true), request(endpoint)
  ]);
  if (doc.status === 'fulfilled' && doc.value.trim() && !/^\s*<(?:!doctype|html)/i.test(doc.value)) {
    const lines = doc.value.split(/\r?\n/).map(l => l.trim()).filter(l => l.length <= 180);
    const install = lines.find(l => /^(?:\$ )?(?:npm|pnpm|bun|yarn) (?:install|add|i) /.test(l) &&
      l.split(/\s+/).includes(match.package));
    const imports = lines.filter(l => l.startsWith('import ') &&
      l.match(/['"]([^'"]+)['"];?$/)?.[1] === match.package);
    match.readme = { url: item.github + '#readme', install, imports: imports.slice(0, 2) };
  } else match.readmeError = doc.reason?.message || 'No readable document';
  if (info.status === 'fulfilled') {
    const meta = info.value;
    const source = meta.repository?.url || meta.repository || '';
    const origin = String(source).match(/^(?:(?:git\+)?https:\/\/|git(?:\+ssh:\/\/git)?@)github\.com[/:]([\w.-]+\/[\w.-]+)\/?$/i)?.[1].replace(/\.git$/i, '');
    const optionalPeers = Object.keys(meta.peerDependenciesMeta || {}).filter(k => meta.peerDependenciesMeta[k].optional);
    match.registry = { query: version, version: meta.version, license: meta.license, peers: meta.peerDependencies,
      optionalPeers, engines: meta.engines, repository: source, verifiedOrigin: meta.name === match.package &&
        accepted.includes(origin?.toLowerCase()) };
  } else match.registryError = info.reason.message;
}
for (const id of tasks) {
  const item = catalog[id];
  const original = item.packages[framework];
  if (!original) {
    result.unmatched.push({ id, reason: framework ? 'no-direct-adapter' : 'verify-renderer' });
    continue;
  }
  const alternate = item.positionOnly?.[framework];
  const legacy = item.legacy?.[framework] || [];
  const declared = [original, alternate, ...legacy].filter(name => name && Object.hasOwn(deps, name));
  const name = declared[0] || original;
  const match = { id, github: item.github, package: name, declared, installed: localVersion(name),
    alternate: alternate && alternate !== name ? alternate : undefined,
    family: legacy.includes(name) ? 'existing-api' : undefined, check: item.check };
  result.matches.push(match);
}
if (values.online && result.matches.length) {
  // Only public catalogue identifiers leave the machine. Never send project files or private package names.
  const queue = [...result.matches];
  await Promise.all(Array.from({length: Math.min(3, queue.length)}, async () => {
    while (queue.length) {
      const entry = queue.shift();
      await inspect(catalog[entry.id], entry);
    }
  }));
}
console.log(JSON.stringify(result, null, 2));
