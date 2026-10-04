import crypto from 'node:crypto';
import path from 'node:path';

export const sha = value => crypto.createHash('sha256').update(value).digest('hex');
export const stable = value => JSON.stringify(value, (_, item) => item && typeof item === 'object' && !Array.isArray(item)
  ? Object.fromEntries(Object.entries(item).sort(([a], [b]) => a.localeCompare(b))) : item);
export const hashObject = value => sha(stable(value));
export const OWNED_REPOSITORIES = Object.freeze({
  'CleanExpo/CleanExpo247-Coastal-Pavilion': 1404058134,
  'CleanExpo/DR-NRPG': 1056606402,
  'CleanExpo/CARSI': 1171262846,
  'CleanExpo/RestoreAssist': 1078569568,
  'CleanExpo/CCW-CRM': 1132441841,
  'CleanExpo/Unite-Group': 1195653032,
  'CleanExpo/Disaster-Recovery': 1043639583,
  'CleanExpo/Synthex': 1031531685,
  'CleanExpo/ATO': 1137187407,
  'CleanExpo/Pi-Dev-Ops': 1203131792
});
export const CHECKS = Object.freeze({
  'node-syntax': {kind: 'parse-only', repository: '*'},
  'expo-contracts': {kind: 'supervised-execution', repository: 'CleanExpo/CleanExpo247-Coastal-Pavilion', paths: [
    'tools/purchases/purchase-cli.test.mjs', 'tools/purchases/host-adapter.test.mjs',
    'tools/coastal/expo-advice.test.mjs', 'tools/coastal/expo-commercial.test.mjs'
  ]},
  'expo-launch-contracts': {kind: 'supervised-execution', repository: 'CleanExpo/CleanExpo247-Coastal-Pavilion', paths: [
    'tools/launch/contract.test.mjs', 'tools/launch/market-config.test.mjs', 'tools/launch/recovery-preview.test.mjs'
  ]},
  'task-node-tests': {kind: 'supervised-execution', repository: '*'}
});
export function relativePath(value) {
  return typeof value === 'string' && value.length > 0 && value.length <= 300 &&
    !path.posix.isAbsolute(value) && !value.includes('\\') && !/[\x00-\x1f\x7f]/.test(value) &&
    path.posix.normalize(value) === value && value.split('/').every(part => part && part !== '..' && part !== '.' && part !== '.git' && part !== 'node_modules');
}
export function secretPath(value) {
  return /(?:^|\/)(?:\.env(?:\.[^/]+)?|auth\.json|credentials(?:\.[^/]+)?|\.npmrc|\.pypirc|\.mcp\.json|private-config\.json|id_(?:rsa|ed25519)|[^/]+\.(?:pem|p12|pfx))$/i.test(value) &&
    !/(?:[.-](?:example|sample|template))$/i.test(value);
}
export function protectedPath(value) {
  return value.startsWith('tools/automation/') || value.startsWith('.github/') ||
    /(?:^|\/)(?:AGENTS(?:\.override)?\.md|CLAUDE\.md|SOURCE-OF-TRUTH\.md|\.gitattributes|\.gitmodules|package\.json|package-lock\.json|pnpm-lock\.yaml|yarn\.lock|launch-tasks\.json)$/.test(value) ||
    value.startsWith('.portfolio/');
}
export function repositoryIdentity(origin) {
  let identity;
  if (/^git@github\.com:[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(?:\.git)?$/.test(origin)) identity = origin.slice('git@github.com:'.length);
  else {
    let url;
    try { url = new URL(origin); } catch { throw Error('Repository origin is not an approved GitHub identity'); }
    if (!['https:', 'ssh:'].includes(url.protocol) || url.hostname !== 'github.com' || url.password ||
      (url.protocol === 'https:' && url.username) || (url.protocol === 'ssh:' && url.username !== 'git') || url.search || url.hash || url.port) {
      throw Error('Repository origin is not an approved GitHub identity');
    }
    identity = url.pathname.replace(/^\//, '');
  }
  return identity.replace(/\.git$/, '');
}
const hex = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
export function validateProfile(profile, expectedHash) {
  if (!hex(expectedHash) || hashObject(profile) !== expectedHash) throw Error('Trusted profile hash mismatch');
  if (profile.schemaVersion !== 1 || OWNED_REPOSITORIES[profile.repository] !== profile.repositoryId) throw Error('Repository identity is outside the owned allowlist');
  if (profile.enabled !== true) throw Error('Repository profile is disabled until current source instructions/checks are independently reviewed');
  if (!/^[a-f0-9]{40}$/.test(profile.expectedHead)) throw Error('Profile requires an exact full source commit');
  if (!Array.isArray(profile.checkIds) || !profile.checkIds.length || new Set(profile.checkIds).size !== profile.checkIds.length) throw Error('Profile requires fixed registered checks');
  if (!Array.isArray(profile.allowedPrefixes) || !profile.allowedPrefixes.length || profile.allowedPrefixes.some(prefix => !prefix.endsWith('/') || !relativePath(prefix.slice(0, -1)))) throw Error('Profile requires reviewed output directory scopes');
  if (profile.repository === 'CleanExpo/Unite-Group' && profile.allowedPrefixes.some(prefix => !prefix.startsWith('apps/web/'))) throw Error('Unite-Group output scope must remain within canonical apps/web');
  for (const id of profile.checkIds) {
    if (!CHECKS[id] || !['*', profile.repository].includes(CHECKS[id].repository)) throw Error('Check is not registered for this repository');
  }
  if (!profile.instructionHashes || typeof profile.instructionHashes !== 'object' || Array.isArray(profile.instructionHashes) ||
    Object.entries(profile.instructionHashes).some(([file, hash]) => !relativePath(file) || secretPath(file) || !hex(hash))) throw Error('Profile instruction hashes are invalid');
  if (!profile.ancestorInstructionHashes || typeof profile.ancestorInstructionHashes !== 'object' || Array.isArray(profile.ancestorInstructionHashes) ||
    Object.entries(profile.ancestorInstructionHashes).some(([file, hash]) => !path.isAbsolute(file) || !/^(?:AGENTS(?:\.override)?\.md|CLAUDE\.md|SOURCE-OF-TRUTH\.md)$/.test(path.basename(file)) || !hex(hash))) throw Error('Profile requires explicit ancestor instruction hashes, including an empty map when none exist');
  for (const field of ['migrationPolicy', 'releasePolicy', 'rollbackPolicy', 'independentReviewPolicy']) {
    if (typeof profile[field] !== 'string' || profile[field].length < 20) throw Error(`Reviewed ${field} is required`);
  }
  if (typeof profile.reviewEvidence !== 'string' || !profile.reviewEvidence.trim()) throw Error('Profile needs independent source-policy review evidence');
  return profile;
}
export function validateTask(task, profile, expectedHash) {
  if (!hex(expectedHash) || hashObject(task) !== expectedHash) throw Error('Trusted task hash mismatch');
  if (task.schemaVersion !== 1 || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(task.id) || task.repository !== profile.repository || task.profileHash !== hashObject(profile)) throw Error('Task/profile repository contract mismatch');
  if (typeof task.title !== 'string' || !task.title.trim() || typeof task.workerId !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/.test(task.workerId)) throw Error('Task title/worker identity is required');
  if (task.timeoutMs !== undefined && (!Number.isInteger(task.timeoutMs) || task.timeoutMs < 1000 || task.timeoutMs > 900000)) throw Error('Task worker deadline must be a bounded integer between 1000 and 900000ms');
  if (!Array.isArray(task.paths) || !task.paths.length || task.paths.length > 30 || new Set(task.paths.map(entry => entry.path)).size !== task.paths.length) throw Error('Task needs distinct reviewed output paths');
  for (const entry of task.paths) {
    if (!relativePath(entry.path) || secretPath(entry.path) || protectedPath(entry.path) || !profile.allowedPrefixes.some(prefix => entry.path.startsWith(prefix)) || !['create', 'modify', 'delete'].includes(entry.operation) || !['100644', '100755'].includes(entry.mode)) throw Error('Task output path/type is not allowed');
    if (entry.operation === 'create' ? entry.beforeHash !== null : !hex(entry.beforeHash)) throw Error('Task requires exact before hashes, including explicit create absence');
    if (!Number.isInteger(entry.maxBytes) || entry.maxBytes < 1 || entry.maxBytes > 20_000_000) throw Error('Task file byte limit is invalid');
  }
  if (!Array.isArray(task.referencePaths) || task.referencePaths.length > 50 || task.referencePaths.some(file => !relativePath(file) || secretPath(file))) throw Error('Task reference paths are invalid');
  if (!Array.isArray(task.checkIds) || !task.checkIds.length || new Set(task.checkIds).size !== task.checkIds.length || task.checkIds.some(id => !profile.checkIds.includes(id))) throw Error('Task check ids must come from the reviewed profile');
  if (!task.checkIds.some(id => CHECKS[id].kind === 'supervised-execution' && CHECKS[id].paths?.length)) throw Error('Feature task requires a reviewed immutable baseline executable check');
  const immutableChecks = task.checkIds.flatMap(id => CHECKS[id].paths || []);
  if (task.paths.some(entry => immutableChecks.includes(entry.path))) throw Error('Worker cannot modify baseline verifier tests');
  if (task.checkIds.includes('task-node-tests') && (!Array.isArray(task.testPaths) || !task.testPaths.length || task.testPaths.some(file => !task.paths.some(entry => entry.path === file && entry.operation !== 'delete') || !file.endsWith('.test.mjs')))) throw Error('Task tests must be explicit allowed test artifacts');
  if (!Array.isArray(task.acceptance) || !task.acceptance.length || new Set(task.acceptance.map(item => item.id)).size !== task.acceptance.length || task.acceptance.some(item => !/^[A-Za-z0-9_-]{1,80}$/.test(item.id) || typeof item.scenario !== 'string' || !item.scenario.trim() || !task.checkIds.includes(item.checkId))) throw Error('Task needs independently verifiable acceptance scenarios');
  return task;
}
export function validateReview(review, {task, sealed, checksHash, trustedHash}) {
  if (!hex(trustedHash) || hashObject(review) !== trustedHash) throw Error('Supervisor-supplied independent review hash mismatch');
  if (review.schemaVersion !== 1 || review.decision !== 'accepted' || review.taskHash !== sealed.taskHash || review.profileHash !== sealed.profileHash || review.sourceLeaseHash !== sealed.sourceLeaseHash || review.candidateCommit !== sealed.candidateCommit || review.artifactHash !== sealed.artifactHash || review.checksHash !== checksHash) throw Error('Independent review is not bound to this exact candidate and source');
  if (typeof review.reviewerId !== 'string' || !review.reviewerId.trim() || review.reviewerId === task.workerId || review.provenance?.issuer !== 'trusted-supervisor' || typeof review.provenance?.evidence !== 'string' || !review.provenance.evidence.trim()) throw Error('Independent review requires trusted supervisor provenance separate from worker');
  if (!Array.isArray(review.acceptanceResults) || review.acceptanceResults.length !== task.acceptance.length || task.acceptance.some(item => !review.acceptanceResults.some(result => result.id === item.id && result.passed === true && hex(result.evidenceHash)))) throw Error('Independent acceptance results are missing or failed');
  return review;
}
