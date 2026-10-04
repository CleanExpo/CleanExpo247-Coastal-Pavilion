import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {hashObject, relativePath, repositoryIdentity, secretPath, sha} from './registry.mjs';

export const LIMITS = Object.freeze({files: 30000, bytes: 500_000_000, fileBytes: 100_000_000, depth: 40});
export const cleanEnvironment = () => ({PATH: '/usr/bin:/bin:/usr/sbin:/sbin', LANG: 'C', LC_ALL: 'C',
  GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null', GIT_NO_REPLACE_OBJECTS: '1', GIT_TERMINAL_PROMPT: '0', GIT_OPTIONAL_LOCKS: '0'});
export const gitObjectId = (type, bytes) => crypto.createHash('sha1').update(`${type} ${bytes.length}\0`).update(bytes).digest('hex');
const GIT_OPTIONS = ['-c', 'core.hooksPath=/dev/null', '-c', 'core.fsmonitor=false', '-c', 'core.attributesFile=/dev/null',
  '-c', 'core.excludesFile=/dev/null', '-c', 'core.autocrlf=false', '-c', 'core.safecrlf=false',
  '-c', 'diff.external=', '-c', 'credential.helper=', '-c', 'commit.gpgsign=false', '-c', 'submodule.recurse=false', '-c', 'protocol.allow=never'];
export function git(cwd, args, input) {
  const result = spawnSync('/usr/bin/git', [...GIT_OPTIONS, ...args], {cwd, input, env: cleanEnvironment(),
    timeout: 30000, maxBuffer: LIMITS.fileBytes + 1_000_000, encoding: null, stdio: ['pipe', 'pipe', 'pipe']});
  // Never echo Git stderr or origin/config values: they can contain private paths or embedded credentials.
  if (result.error || result.status !== 0) throw Error(`Fixed local Git operation failed (${args[0]}, exit ${result.status ?? 'none'})`);
  return result.stdout;
}
export function userDirectory(directory, {existing = true} = {}) {
  if (!path.isAbsolute(directory) || path.normalize(directory) !== directory) throw Error('An absolute canonical directory is required');
  if (typeof process.getuid !== 'function' || process.getuid() === 0) throw Error('Pipeline requires a normal user identity');
  let cursor = path.parse(directory).root;
  for (const part of directory.slice(cursor.length).split('/').filter(Boolean)) {
    cursor = path.join(cursor, part);
    if (!fs.existsSync(cursor)) { if (existing || cursor !== directory) throw Error('Directory parent is missing'); continue; }
    const stat = fs.lstatSync(cursor);
    if (stat.isSymbolicLink() || !stat.isDirectory()) throw Error('Directory contains a link or non-directory parent');
  }
  if (existing && (fs.realpathSync(directory) !== directory || fs.statSync(directory).uid !== process.getuid())) throw Error('Directory must be canonical and owned by the current user');
  return directory;
}
export function regularFile(root, file, {missing = false} = {}) {
  if (!relativePath(file)) throw Error('Unsafe relative file path');
  let cursor = root;
  const parts = file.split('/');
  for (let index = 0; index < parts.length; index++) {
    cursor = path.join(cursor, parts[index]);
    if (!fs.existsSync(cursor)) {
      // lstat, rather than exists alone, catches dangling symlinks.
      try { fs.lstatSync(cursor); throw Error('Dangling link refused'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
      if (missing) return null;
      throw Error(`Required file missing: ${file}`);
    }
    const stat = fs.lstatSync(cursor);
    if (stat.isSymbolicLink() || (index < parts.length - 1 ? !stat.isDirectory() : !stat.isFile() || stat.nlink !== 1)) throw Error('Only regular unlinked files are permitted');
  }
  return cursor;
}
export function fileRecord(root, file, {missing = false, maxBytes = LIMITS.fileBytes} = {}) {
  const full = regularFile(root, file, {missing});
  if (!full) return null;
  const stat = fs.statSync(full);
  if (stat.size > maxBytes || stat.mode & 0o7000 || stat.uid !== process.getuid()) throw Error('File size, ownership or special permission bits are unsafe');
  return {path: file, hash: sha(fs.readFileSync(full)), mode: stat.mode & 0o111 ? '100755' : '100644', bytes: stat.size};
}
export function parseTree(buffer) {
  const records = buffer.toString('utf8').split('\0').filter(Boolean).map(line => {
    const match = /^(100644|100755) blob ([a-f0-9]{40})\t(.+)$/.exec(line);
    if (!match || !relativePath(match[3]) || secretPath(match[3])) throw Error('Source tree contains a secret, link, gitlink or unsupported path/type');
    return {path: match[3], mode: match[1], oid: match[2]};
  });
  if (!records.length || records.length > LIMITS.files || new Set(records.map(item => item.path)).size !== records.length) throw Error('Source tree entry count is invalid');
  return records.sort((a, b) => a.path.localeCompare(b.path));
}
function rejectIncludedConfig(root) {
  const dotGit = path.join(root, '.git');
  const stat = fs.lstatSync(dotGit);
  if (stat.isSymbolicLink()) throw Error('Source Git metadata link refused');
  let gitDirectory = dotGit;
  if (stat.isFile()) {
    const text = fs.readFileSync(dotGit, 'utf8');
    const match = /^gitdir: ([^\r\n]+)\n?$/.exec(text);
    if (!match) throw Error('Unsupported source Git metadata');
    gitDirectory = path.resolve(root, match[1]);
  }
  let commonDirectory = gitDirectory;
  if (fs.existsSync(path.join(gitDirectory, 'commondir'))) commonDirectory = path.resolve(gitDirectory, fs.readFileSync(path.join(gitDirectory, 'commondir'), 'utf8').trim());
  for (const file of [path.join(commonDirectory, 'config'), path.join(gitDirectory, 'config.worktree')]) {
    if (!fs.existsSync(file)) continue;
    const cfg = fs.lstatSync(file);
    if (!cfg.isFile() || cfg.isSymbolicLink() || cfg.size > 1_000_000 || /\[\s*include(?:If)?(?:\s|\])/i.test(fs.readFileSync(file, 'utf8'))) throw Error('Source Git config includes or unsafe metadata require separate operator review');
  }
}
export function sourceLease(root, profile, task, gitCommand = git) {
  userDirectory(root);
  if (gitCommand === git) rejectIncludedConfig(root);
  const topLevel = gitCommand(root, ['rev-parse', '--show-toplevel']).toString('utf8').trim();
  if (topLevel !== root) throw Error('Source must be the explicit repository root');
  const identity = repositoryIdentity(gitCommand(root, ['config', '--no-includes', '--get', 'remote.origin.url']).toString('utf8').trim());
  if (identity !== profile.repository) throw Error('Source origin does not match the reviewed repository identity');
  const head = gitCommand(root, ['rev-parse', '--verify', 'HEAD']).toString('utf8').trim();
  if (head !== profile.expectedHead) throw Error('Source HEAD changed or does not match reviewed profile');
  const tree = parseTree(gitCommand(root, ['ls-tree', '-rz', '--full-tree', 'HEAD']));
  const indexHash = sha(gitCommand(root, ['ls-files', '--stage', '-z']));
  // Do not run status/diff: source clean/process filters can execute while normalising a dirty working tree.
  // No exclude rules are evaluated, so untracked .gitignore contents/links are not read either.
  const untrackedPathsHash = sha(gitCommand(root, ['ls-files', '--others', '-z']));
  const records = tree.map(entry => ({...entry, current: fileRecord(root, entry.path, {missing: true})}));
  const byPath = new Map(records.map(entry => [entry.path, entry]));
  for (const entry of task.paths) {
    const source = byPath.get(entry.path);
    if (entry.operation === 'create') {
      // A collision is rejected using metadata only; never hash an untracked/ignored existing output.
      if (source || regularFile(root, entry.path, {missing: true})) throw Error('Reviewed create path already exists in source/index or untracked source');
    } else {
      if (!source) throw Error('Task output source must be tracked before hashing its contents');
      const current = fileRecord(root, entry.path, {missing: true, maxBytes: entry.maxBytes});
      if (!current || current.hash !== entry.beforeHash || sha(gitCommand(root, ['cat-file', 'blob', source.oid])) !== entry.beforeHash || source.mode !== current.mode) throw Error('Task output source is dirty or differs from reviewed before hash');
    }
  }
  const requiredInstructions = new Set();
  const applicableDirectories = new Set(['.']);
  for (const file of [...task.paths.map(entry => entry.path), ...task.referencePaths]) {
    let parent = path.posix.dirname(file);
    while (parent !== '.') { applicableDirectories.add(parent); parent = path.posix.dirname(parent); }
  }
  const instructionNames = ['AGENTS.md', 'AGENTS.override.md', 'CLAUDE.md', 'SOURCE-OF-TRUTH.md'];
  for (const directory of applicableDirectories) for (const name of instructionNames) {
    const file = directory === '.' ? name : `${directory}/${name}`, full = path.join(root, file);
    let stat; try { stat = fs.lstatSync(full); } catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    if (!stat.isFile() || stat.isSymbolicLink() || stat.nlink !== 1 || !byPath.has(file) || !Object.hasOwn(profile.instructionHashes, file)) throw Error('Applicable filesystem instructions are untracked/ignored or absent from reviewed profile');
    requiredInstructions.add(file);
  }
  for (const entry of records) {
    if (!/(?:^|\/)(?:AGENTS(?:\.override)?\.md|CLAUDE\.md|SOURCE-OF-TRUTH\.md)$/.test(entry.path)) continue;
    const parent = path.posix.dirname(entry.path);
    if (parent === '.' || [...task.paths.map(item => item.path), ...task.referencePaths].some(file => file.startsWith(`${parent}/`))) requiredInstructions.add(entry.path);
  }
  for (const file of requiredInstructions) if (!Object.hasOwn(profile.instructionHashes, file)) throw Error('Applicable source instructions are missing from reviewed profile');
  for (const [file, hash] of Object.entries(profile.instructionHashes)) {
    const entry = byPath.get(file);
    if (!entry || entry.current?.hash !== hash || sha(gitCommand(root, ['cat-file', 'blob', entry.oid])) !== hash) throw Error('Reviewed source instructions changed or are dirty');
  }
  for (const file of task.referencePaths) if (!byPath.has(file)) throw Error('Task reference is not a tracked source file');
  const ancestorInstructions = {};
  let ancestor = path.dirname(root);
  while (true) {
    for (const name of instructionNames) {
      const full = path.join(ancestor, name);
      let stat; try { stat = fs.lstatSync(full); } catch (error) { if (error.code === 'ENOENT') continue; throw error; }
      // No unreviewed instruction contents are read; the trusted profile must explicitly admit the exact file first.
      if (!stat.isFile() || stat.isSymbolicLink() || stat.nlink !== 1 || stat.size > 32768 || !Object.hasOwn(profile.ancestorInstructionHashes, full)) throw Error('Existing ancestor instructions require explicit independent profile admission');
      const hash = sha(fs.readFileSync(full));
      if (hash !== profile.ancestorInstructionHashes[full]) throw Error('Reviewed ancestor instructions changed');
      ancestorInstructions[full] = hash;
    }
    if (ancestor === path.parse(root).root) break;
    ancestor = path.dirname(ancestor);
  }
  if (Object.keys(profile.ancestorInstructionHashes).some(file => !Object.hasOwn(ancestorInstructions, file))) throw Error('Reviewed ancestor instruction file is absent or is not a source ancestor');
  const totalBytes = records.reduce((sum, item) => sum + (item.current?.bytes || 0), 0);
  if (totalBytes > LIMITS.bytes) throw Error('Source snapshot exceeds reviewed total byte limit');
  const statusHash = hashObject({indexHash, untrackedPathsHash, tracked: records.map(item => [item.path, item.current?.hash || null, item.current?.mode || null])});
  const lease = {schemaVersion: 1, repository: identity, repositoryId: profile.repositoryId, head, indexHash, statusHash, untrackedPathsHash, ancestorInstructions,
    files: records.map(({path: file, mode, oid, current}) => ({path: file, mode, oid, currentHash: current?.hash || null, currentMode: current?.mode || null, bytes: current?.bytes || 0}))};
  return {...lease, hash: hashObject(lease)};
}
export function assertLease(root, profile, task, expected, gitCommand = git) {
  if (sourceLease(root, profile, task, gitCommand).hash !== expected.hash) throw Error('Source lease changed; stop and rebuild against freshly reviewed source');
}
export function inventory(root, gitFileHash = null) {
  const files = [], directories = []; let totalBytes = 0;
  function walk(folder, depth) {
    if (depth > LIMITS.depth) throw Error('Candidate nesting exceeds limit');
    for (const name of fs.readdirSync(folder).sort()) {
      const full = path.join(folder, name), file = path.relative(root, full).split(path.sep).join('/');
      if (file === '.git') {
        const stat = fs.lstatSync(full);
        if (!stat.isFile() || stat.isSymbolicLink() || stat.nlink !== 1 || !gitFileHash || sha(fs.readFileSync(full)) !== gitFileHash) throw Error('Candidate Git control file changed');
        continue;
      }
      const stat = fs.lstatSync(full);
      if (!relativePath(file) || secretPath(file) || stat.isSymbolicLink()) throw Error('Candidate contains a forbidden path or link');
      if (stat.isDirectory()) { directories.push(file); walk(full, depth + 1); }
      else {
        const record = fileRecord(root, file);
        files.push(record); totalBytes += record.bytes;
        if (files.length > LIMITS.files || totalBytes > LIMITS.bytes) throw Error('Candidate inventory exceeds limit');
      }
    }
  }
  walk(root, 0);
  return {files: files.sort((a, b) => a.path.localeCompare(b.path)), directories: directories.sort()};
}
export function validateCandidate(task, baseline, actual) {
  const before = new Map(baseline.files.map(item => [item.path, item]));
  const after = new Map(actual.files.map(item => [item.path, item]));
  const allowed = new Map(task.paths.map(item => [item.path, item]));
  const changed = [];
  for (const file of new Set([...before.keys(), ...after.keys()])) {
    const a = before.get(file) || null, b = after.get(file) || null;
    if (a?.hash === b?.hash && a?.mode === b?.mode) continue;
    const contract = allowed.get(file);
    if (!contract) throw Error('Candidate changed a file outside the reviewed task paths');
    const operation = !a ? 'create' : !b ? 'delete' : 'modify';
    if (contract.operation !== operation || (a?.hash || null) !== contract.beforeHash || (b && (b.mode !== contract.mode || b.bytes > contract.maxBytes))) throw Error('Candidate violates reviewed operation/hash/mode/size contract');
    changed.push({path: file, operation, beforeHash: a?.hash || null, afterHash: b?.hash || null, mode: b?.mode || a.mode, bytes: b?.bytes || 0});
  }
  if (!changed.length || changed.length !== task.paths.length) throw Error('Candidate must implement every reviewed output operation with an actual change');
  const permittedDirectories = new Set(baseline.directories);
  for (const file of allowed.keys()) {
    let parent = path.posix.dirname(file);
    while (parent !== '.') { permittedDirectories.add(parent); parent = path.posix.dirname(parent); }
  }
  if (actual.directories.some(dir => !permittedDirectories.has(dir))) throw Error('Candidate added a directory outside reviewed output ancestors');
  return changed.sort((a, b) => a.path.localeCompare(b.path));
}
