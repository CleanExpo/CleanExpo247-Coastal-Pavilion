// Pure receipt projection. Linear is a mirror; it never supplies execution authority.
import {createHash} from 'node:crypto';

export const linearSha256 = value => createHash('sha256').update(value, 'utf8').digest('hex');
const canonical = value => Array.isArray(value) ? value.map(canonical)
  : object(value) ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
export const linearTaskSha256 = task => linearSha256(JSON.stringify(canonical(task)));
export const linearDocuments = Object.freeze([
  {sourceFile: 'intent.md', title: 'Coastal Expo launch intent'},
  {sourceFile: 'build.md', title: 'Coastal Expo build contract'},
  {sourceFile: 'plan.md', title: 'Coastal Expo execution plan'},
  {sourceFile: 'docs/launch/release-gates.md', title: 'Coastal Expo release gates'},
  {sourceFile: 'docs/launch/promotion.md', title: 'Coastal Expo promotion and recruitment'},
  {sourceFile: 'docs/launch/system-inventory.md', title: 'Coastal Expo owned-product inventory'},
].map(Object.freeze));

const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const uuid = value => typeof value === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value);
const alias = value => typeof value === 'string' && /^[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)+$/i.test(value);
const localKey = value => typeof value === 'string' && /^L\d+$/i.test(value);
const remoteId = value => typeof value === 'string' && value.length <= 128 && !localKey(value) && (uuid(value) || alias(value));
const issueId = value => remoteId(value) && (uuid(value) || /^[A-Z][A-Z0-9]*-\d+$/i.test(value));
const text = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 500 && !/[\x00-\x1f\x7f]/.test(value);
const keyOf = value => typeof value === 'string' ? value.toLowerCase() : null;
const sha256 = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const stateNames = Object.freeze({pending: 'Backlog', blocked: 'Backlog', in_progress: 'In Progress', completed: 'Done'});
export const expectedLinearState = state => stateNames[state] ?? null;

export function allowedLinearUrl(value, kind) {
  if (typeof value !== 'string' || value.length > 2048 || /[\x00-\x20\x7f\\]/.test(value)) return null;
  let url;
  try { url = new URL(value); } catch { return null; }
  if (url.protocol !== 'https:' || url.hostname !== 'linear.app' || url.username || url.password || url.port) return null;
  const parts = url.pathname.split('/').filter(Boolean);
  if (parts.length < 2) return null;
  if (kind === 'issue' && !/\/issue\/([A-Z][A-Z0-9]*-\d+)(?:\/|$)/i.test(url.pathname)) return null;
  if (kind === 'project' && !parts.includes('project')) return null;
  // Document URLs have multiple provider-supported route shapes; do not invent one.
  if (kind === 'document' && (parts.includes('issue') || parts.includes('project'))) return null;
  return url.href;
}

function sameSet(actual, expected, normalise = value => value) {
  return Array.isArray(actual) && actual.length === expected.length
    && new Set(actual.map(normalise)).size === actual.length
    && expected.every(value => actual.map(normalise).includes(normalise(value)));
}

function dependenciesAgree(actual, required, ownedIdentities) {
  const normalise = id => ownedIdentities.get(keyOf(id)) ?? keyOf(id);
  if (!Array.isArray(actual) || required.some(id => !id) || actual.some(id => !issueId(id))
    || new Set(actual.map(normalise)).size !== actual.length) return false;
  const requiredKeys = new Set(required.map(normalise)), actualKeys = new Set(actual.map(normalise));
  return required.every(id => actualKeys.has(normalise(id)))
    && actual.every(id => requiredKeys.has(normalise(id)) || !ownedIdentities.has(keyOf(id)));
}

function identities(records, key, kind, problems) {
  const byKey = new Map(), ids = new Map(), urls = new Map();
  for (const record of records) {
    if (!object(record) || !text(record[key])) { problems.push(`${kind}-record-invalid`); continue; }
    const list = byKey.get(record[key]) ?? []; list.push(record); byKey.set(record[key], list);
    if (remoteId(record.remoteId)) ids.set(keyOf(record.remoteId), (ids.get(keyOf(record.remoteId)) ?? 0) + 1);
    const url = allowedLinearUrl(record.remoteUrl, kind);
    const reference = kind === 'issue' && url ? /\/issue\/([^/]+)/i.exec(new URL(url).pathname)?.[1].toLowerCase() : url;
    if (reference) urls.set(reference, (urls.get(reference) ?? 0) + 1);
  }
  const known = new Map();
  for (const [stable, recordsForKey] of byKey) {
    if (recordsForKey.length !== 1) { problems.push(`${kind}-stable-key-duplicate`); continue; }
    const record = recordsForKey[0], url = allowedLinearUrl(record.remoteUrl, kind);
    const reference = kind === 'issue' && url ? /\/issue\/([^/]+)/i.exec(new URL(url).pathname)?.[1].toLowerCase() : url;
    const validId = kind === 'issue' ? issueId(record.remoteId) : remoteId(record.remoteId);
    const aliasAgrees = kind !== 'issue' || uuid(record.remoteId) || keyOf(record.remoteId) === reference;
    if (!validId || !url || !aliasAgrees) { problems.push(`${kind}-identity-invalid`); continue; }
    if (ids.get(keyOf(record.remoteId)) !== 1 || urls.get(reference) !== 1) { problems.push(`${kind}-remote-identity-duplicate`); continue; }
    known.set(stable, {...record, remoteUrl: url});
  }
  return known;
}

export function projectLinearMirror(plan, receipt, {documentSha256 = null} = {}) {
  const problems = [];
  const tasks = Array.isArray(plan?.tasks) ? plan.tasks : [];
  const taskIds = tasks.map(task => task?.id);
  if (!tasks.length || taskIds.some(id => !text(id)) || new Set(taskIds).size !== tasks.length) problems.push('local-task-set-invalid');
  const records = Array.isArray(receipt?.issues) ? receipt.issues : [];
  const documents = Array.isArray(receipt?.documents) ? receipt.documents : [];
  const knownIssues = identities(records, 'stableTaskId', 'issue', problems);
  const knownDocuments = identities(documents, 'sourceFile', 'document', problems);
  const projectUrl = allowedLinearUrl(receipt?.project?.url, 'project');
  const project = remoteId(receipt?.project?.id) && text(receipt?.project?.name) && projectUrl
    ? {id: receipt.project.id, name: receipt.project.name, url: projectUrl} : null;
  const team = remoteId(receipt?.team?.id) && text(receipt?.team?.name)
    ? {id: receipt.team.id, name: receipt.team.name} : null;
  const verifiedAt = typeof receipt?.verifiedAt === 'string' && Number.isFinite(Date.parse(receipt.verifiedAt)) ? receipt.verifiedAt : null;
  if (receipt?.schemaVersion !== 2) problems.push('receipt-schema-unverified');
  if (receipt?.status !== 'published-verified') problems.push('receipt-not-verified');
  if (!project || !team || !verifiedAt) problems.push('publication-metadata-incomplete');
  if (!sameSet(records.map(record => record?.stableTaskId), taskIds)) problems.push('task-coverage-incomplete');
  if (!sameSet(documents.map(record => record?.sourceFile), linearDocuments.map(document => document.sourceFile))) problems.push('document-coverage-incomplete');
  const workspace = project ? new URL(project.url).pathname.split('/').filter(Boolean)[0] : null;
  const matchesWorkspace = record => !workspace || new URL(record.remoteUrl).pathname.split('/').filter(Boolean)[0] === workspace;
  const ownedRemoteIds = new Map();
  for (const record of knownIssues.values()) {
    const canonicalId = keyOf(record.remoteId);
    ownedRemoteIds.set(canonicalId, canonicalId);
    ownedRemoteIds.set(/\/issue\/([^/]+)/i.exec(new URL(record.remoteUrl).pathname)[1].toLowerCase(), canonicalId);
  }
  const issues = tasks.map(task => {
    const record = knownIssues.get(task.id), reasons = [];
    if (!record) reasons.push('remote-identity-missing-or-ambiguous');
    else {
      if (record.readBackVerified !== true) reasons.push('read-back-unverified');
      if (!matchesWorkspace(record)) reasons.push('project-workspace-mismatch');
      if (!sha256(record.sourceTaskSha256) || record.sourceTaskSha256 !== linearTaskSha256(task)) reasons.push('source-task-changed-or-unrecorded');
      if (record.sourceState !== task.status) reasons.push('source-state-changed');
      if (!expectedLinearState(task.status) || record.remoteState !== expectedLinearState(task.status)) reasons.push('remote-state-mismatch');
      const dependencies = Array.isArray(task.dependencies) ? task.dependencies : [];
      if (!sameSet(record.dependsOnStableIds, dependencies)) reasons.push('source-dependencies-changed');
      const remoteDependencies = dependencies.map(id => knownIssues.get(id)?.remoteId);
      if (!dependenciesAgree(record.blockedByRemoteIds, remoteDependencies, ownedRemoteIds)) reasons.push('remote-dependencies-mismatch');
    }
    return {stableTaskId: task.id, remoteId: record?.remoteId ?? null, remoteUrl: record?.remoteUrl ?? null,
      remoteIdentifier: record ? /\/issue\/([^/]+)/i.exec(new URL(record.remoteUrl).pathname)[1] : null,
      currentSourceState: task.status, recordedSourceState: record?.sourceState ?? null,
      remoteState: record?.remoteState ?? null, expectedRemoteState: expectedLinearState(task.status),
      sourceTaskSha256: linearTaskSha256(task), recordedTaskSha256: record?.sourceTaskSha256 ?? null,
      blockedByRemoteIds: Array.isArray(record?.blockedByRemoteIds) ? [...record.blockedByRemoteIds] : [],
      readBackVerified: record?.readBackVerified === true, synced: reasons.length === 0, reasons};
  });
  const projectedDocuments = linearDocuments.map(document => {
    const record = knownDocuments.get(document.sourceFile);
    const recordedHash = sha256(record?.sourceSha256) ? record.sourceSha256 : null;
    const contentMatches = documentSha256 === null ? null : !!recordedHash && recordedHash === documentSha256[document.sourceFile];
    return {...document, remoteId: record?.remoteId ?? null, remoteUrl: record?.remoteUrl ?? null,
      recordedSourceSha256: recordedHash, currentSourceSha256: documentSha256?.[document.sourceFile] ?? null, contentMatches,
      readBackVerified: record?.readBackVerified === true,
      synced: !!record && record.readBackVerified === true && matchesWorkspace(record) && contentMatches === true};
  });
  if (issues.some(issue => !issue.synced)) problems.push('issues-need-sync');
  if (projectedDocuments.some(document => !document.synced)) problems.push('documents-need-sync');
  const synced = problems.length === 0;
  const hasPublication = knownIssues.size > 0 || knownDocuments.size > 0 || ['published-verified', 'published-needs-sync'].includes(receipt?.status);
  const publicationStatus = synced ? 'published-verified' : hasPublication ? 'published-needs-sync'
    : receipt?.status === 'blocked-authentication' ? 'blocked-authentication' : 'not-published';
  return {publicationStatus, synced, verifiedAt, project, team, issues, documents: projectedDocuments,
    verifiedIssueCount: issues.filter(issue => issue.synced).length,
    verifiedDocumentCount: projectedDocuments.filter(document => document.synced).length,
    reasons: [...new Set(problems)], executionSource: 'launch-tasks.json',
    verificationScope: documentSha256 === null
      ? 'Remote identities, read-back flags, complete source task fingerprints, states and dependencies. Document content is last recorded read-back, not compared with current bytes. Local queue remains authoritative.'
      : 'Remote identities, read-back flags, complete source task fingerprints, states, dependencies and all six current document byte hashes. Local queue remains authoritative.'};
}
