import { spawnSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';

// Reuse Git's existing login in memory. Never log or persist the credential.
const auth = spawnSync('git', ['credential', 'fill'], {
  input: 'protocol=https\nhost=github.com\n\n', encoding: 'utf8',
  env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
});
if (auth.status !== 0) throw new Error('GitHub authentication is unavailable.');
const credential = Object.fromEntries(auth.stdout.trim().split(/\r?\n/).map(line => {
  const i = line.indexOf('='); return [line.slice(0, i), line.slice(i + 1)];
}));
if (!credential.password) throw new Error('GitHub credential is missing.');
const route = process.argv[2] || '/repos/altunyusu312-cell/mobil-vip-version';
if (!route.startsWith('/repos/altunyusu312-cell/mobil-vip-version')) throw new Error('Unexpected repository');
const response = await fetch(`https://api.github.com${route}`, {
  redirect: process.argv[3] ? 'manual' : 'follow',
  signal: AbortSignal.timeout(120000),
  headers: { Authorization: `Bearer ${credential.password}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
});
if (process.argv[3] === '--inspect') {
  console.log(JSON.stringify({status:response.status,host:response.headers.get('location') ? new URL(response.headers.get('location')).hostname : null}));
  process.exit(0);
}
if (response.status === 302 && process.argv[3]) {
  const location = response.headers.get('location');
  const config = `url = "${location.replaceAll('\\', '\\\\').replaceAll('"', '\\"')}"\n`;
  const download = spawnSync(process.platform === 'win32' ? 'curl.exe' : 'curl', [
    '--location', '--fail', '--silent', '--connect-timeout', '20', '--max-time', '120',
    '--config', '-', '--output', process.argv[3],
  ], { input:config, encoding:'utf8', timeout:130000 });
  if (download.status !== 0) throw new Error(`Artifact download failed (${download.status}).`);
  console.log('GitHub artifact downloaded.');
  process.exit(0);
}
if (!response.ok) throw new Error(`GitHub request failed: ${response.status}`);
if (process.argv[3]) {
  await writeFile(process.argv[3], Buffer.from(await response.arrayBuffer()));
  console.log('GitHub artifact downloaded.');
} else {
  const data = await response.json();
  if (data.workflow_runs) console.log(JSON.stringify(data.workflow_runs.map(r => ({ id: r.id, status: r.status, conclusion: r.conclusion, head_sha: r.head_sha, html_url: r.html_url })), null, 2));
  else if (data.jobs) console.log(JSON.stringify(data.jobs.map(j => ({ id:j.id, name:j.name, status:j.status, conclusion:j.conclusion, created_at:j.created_at,started_at:j.started_at,labels:j.labels,runner_name:j.runner_name, steps:j.steps?.map(s => ({name:s.name,status:s.status,conclusion:s.conclusion})) })), null, 2));
  else if (data.artifacts) console.log(JSON.stringify(data.artifacts.map(a => ({id:a.id,name:a.name,expired:a.expired,size_in_bytes:a.size_in_bytes})),null,2));
  else if (data.check_runs) console.log(JSON.stringify(data.check_runs.map(c => ({id:c.id,status:c.status,conclusion:c.conclusion,output:c.output})),null,2));
  else console.log(JSON.stringify({id:data.id,private:data.private,default_branch:data.default_branch,permissions:data.permissions,status:data.status,conclusion:data.conclusion,html_url:data.html_url,created_at:data.created_at,updated_at:data.updated_at,run_started_at:data.run_started_at,enabled:data.enabled,allowed_actions:data.allowed_actions}));
}
