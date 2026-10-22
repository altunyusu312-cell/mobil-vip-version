import { mkdtemp, cp, mkdir, rm, access } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

// Packaging must use the real device build from Xcode, never simulator output.
if (process.platform !== 'darwin') throw new Error('IPA packaging requires the macOS build runner.');
const [source, destination] = process.argv.slice(2);
if (!source?.endsWith('.app') || !destination?.endsWith('.ipa')) {
  throw new Error('Usage: node scripts/package-ios-ipa.mjs device/App.app output.ipa');
}
const app = path.resolve(source);
const output = path.resolve(destination);
const run = (command, args) => {
  const result = spawnSync(command, args, { encoding: 'utf8' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr || `${command} failed`);
  return result.stdout.trim();
};
const plist = path.join(app, 'Info.plist');
await access(plist);
const platform = run('/usr/libexec/PlistBuddy', ['-c', 'Print :CFBundleSupportedPlatforms:0', plist]);
if (platform !== 'iPhoneOS') throw new Error(`Expected device build; got ${platform}`);
const executable = run('/usr/libexec/PlistBuddy', ['-c', 'Print :CFBundleExecutable', plist]);
await access(path.join(app, executable));
const temporary = await mkdtemp(path.join(tmpdir(), 'gokturk-ipa-'));
try {
  const payload = path.join(temporary, 'Payload');
  await mkdir(payload);
  await cp(app, path.join(payload, path.basename(app)), { recursive: true, verbatimSymlinks: true });
  await mkdir(path.dirname(output), { recursive: true });
  run('/usr/bin/ditto', ['-c', '-k', '--keepParent', '--norsrc', payload, output]);
  const contents = run('/usr/bin/unzip', ['-Z1', output]).split('\n');
  if (!contents.includes(`Payload/${path.basename(app)}/Info.plist`)) {
    throw new Error('Invalid IPA: missing Payload application');
  }
  console.log(`Unsigned device IPA created: ${path.basename(output)}. Personal signing is required.`);
} finally {
  await rm(temporary, { recursive: true, force: true });
}
