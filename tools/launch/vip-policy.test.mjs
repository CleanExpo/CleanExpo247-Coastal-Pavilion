import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveVipPolicy, reviewedMeritScore, proposeMeritRecognition } from './vip-policy.mjs';

const now = '2026-10-04T00:00:00Z';
const packageRecord = {
  approved: true, taxTermsReviewed: true, merchantBindingReviewed: true,
  taxBehavior: 'exclusive', supportOwnerAssigned: true,
  currency: 'AUD', amountMinor: 1100, interval: 'month', version: 'synthetic-test-v1',
  includedBenefits: ['VIP01', 'VIP02', 'VIP03'],
};
const subscription = {
  providerEvidenceVerified: true, merchantMatches: true, priceMatches: true,
  verifiedBillingCountry: 'AU', currency: 'AUD', priceAmountMinor: 1100,
  priceTaxBehavior: 'exclusive', invoiceTaxVerified: true,
  invoiceBaseMinor: 1100, invoiceTaxMinor: 110, invoiceGrossMinor: 1210,
  packageVersion: 'synthetic-test-v1', status: 'active', paidThrough: '2026-11-04T00:00:00Z',
};
const availability = {
  VIP01: { released: true, reviewedPublishedPackCount: 2 },
  VIP02: { released: true }, VIP03: { released: true },
};
const evaluate = changes => resolveVipPolicy({ now, packageRecord, subscription, availability, ...changes });

test('paid-expiry/cancellation cannot remove the free baseline or user export', () => {
  const active = evaluate({});
  const expired = evaluate({ subscription: { ...subscription, status: 'cancelled', paidThrough: '2026-10-03T00:00:00Z' } });
  assert.equal(active.activeVip, true);
  assert.equal(expired.activeVip, false);
  assert.deepEqual(expired.free, active.free);
  assert.ok(expired.free.includes('public.walking'));
  assert.ok(expired.free.includes('account.export-delete'));
});

test('unsupported regions, mismatched merchant/price and untrusted client flags grant no VIP', () => {
  for (const replacement of [
    { verifiedBillingCountry: 'US' }, { verifiedBillingCountry: 'CA' },
    { currency: 'USD' }, { merchantMatches: false }, { priceMatches: false },
    { providerEvidenceVerified: false, clientVip: true }, { priceAmountMinor: 1099 },
  ]) assert.equal(evaluate({ subscription: { ...subscription, ...replacement } }).activeVip, false);
  assert.equal(evaluate({ subscription: { ...subscription, verifiedBillingCountry: 'NZ' } }).activeVip, true);
});

test('unreviewed content prevents sale; existing member receives available benefits with remedy required', () => {
  const onePack = evaluate({ availability: { ...availability, VIP01: { released: true, reviewedPublishedPackCount: 1 } } });
  assert.equal(onePack.canSellReviewedAnzPackage, false);
  assert.equal(onePack.purchasedCoreDeliveryNeedsRemedy, true);
  const partial = evaluate({ availability: { ...availability, VIP02: { released: false } } });
  assert.equal(partial.canSellReviewedAnzPackage, false);
  assert.deepEqual(partial.deliveredBenefitIds, ['VIP01', 'VIP03']);
});

test('exclusive base and verified gross invoice must agree; owner-stated linkage alone is insufficient', () => {
  for (const replacement of [
    { priceTaxBehavior: 'inclusive' }, { invoiceTaxVerified: false },
    { invoiceBaseMinor: 1210 }, { invoiceTaxMinor: -1 },
    { invoiceTaxMinor: 1.5 }, { invoiceGrossMinor: 1100 },
    { invoiceGrossMinor: 1210.5 },
  ]) assert.equal(evaluate({ subscription: { ...subscription, ...replacement } }).activeVip, false);
  const noReadback = evaluate({ packageRecord: { ...packageRecord, merchantBindingReviewed: false } });
  assert.equal(noReadback.canSellReviewedAnzPackage, false);
  assert.equal(noReadback.activeVip, false);
  // Synthetic zero-tax NZ case demonstrates verification, not real NZ tax treatment.
  const verifiedZeroTax = { ...subscription, verifiedBillingCountry: 'NZ', invoiceTaxMinor: 0, invoiceGrossMinor: 1100 };
  assert.equal(evaluate({ subscription: verifiedZeroTax }).activeVip, true);
  assert.equal(evaluate({ subscription: { ...verifiedZeroTax, invoiceTaxVerified: false } }).activeVip, false);
});

test('immutable canonical package versions are required on both reviewed package and billing record', () => {
  const noPackageVersion = { ...packageRecord }; delete noPackageVersion.version;
  const noBillingVersion = { ...subscription }; delete noBillingVersion.packageVersion;
  const bothMissing = evaluate({ packageRecord: noPackageVersion, subscription: noBillingVersion });
  assert.equal(bothMissing.activeVip, false);
  assert.equal(bothMissing.canSellReviewedAnzPackage, false);
  for (const version of [undefined, null, '', ' ', 'synthetic-test-v1 ', 'Uppercase', {}, 7]) {
    assert.equal(evaluate({ packageRecord: { ...packageRecord, version }, subscription: { ...subscription, packageVersion: version } }).activeVip, false);
  }
  assert.equal(evaluate({ subscription: noBillingVersion }).activeVip, false);
  assert.equal(evaluate({ subscription: { ...subscription, packageVersion: 'different-version' } }).activeVip, false);
});

test('reviewed package contains unique phase-one inclusions and all core benefits; phase two never delivers', () => {
  const anyReleased = { ...availability, VIP04: { released: true }, VIP05: { released: true }, VIP07: { released: true }, VIP08: { released: true }, unknown: { released: true } };
  for (const includedBenefits of [
    undefined, null, 'VIP01', [], ['VIP01', 'VIP02'],
    ['VIP01', 'VIP02', 'VIP03', 'VIP03'],
    ['VIP07', 'VIP08'], ['VIP01', 'VIP02', 'VIP03', 'VIP07'],
    ['VIP01', 'VIP02', 'VIP03', 'VIP08'], ['VIP01', 'VIP02', 'VIP03', 'unknown'],
  ]) {
    const result = evaluate({ packageRecord: { ...packageRecord, includedBenefits }, availability: anyReleased });
    assert.equal(result.canSellReviewedAnzPackage, false);
    assert.equal(result.activeVip, false);
    assert.deepEqual(result.deliveredBenefitIds, []);
    assert.equal(result.chanceCampaignEnabled, false);
    assert.equal(result.onchainMintEnabled, false);
  }
  const result = evaluate({ packageRecord: { ...packageRecord, includedBenefits: ['VIP01', 'VIP02', 'VIP03', 'VIP04', 'VIP05'] }, availability: anyReleased });
  assert.deepEqual(result.deliveredBenefitIds, ['VIP01', 'VIP02', 'VIP03', 'VIP04', 'VIP05']);
  assert.equal(result.canSellReviewedAnzPackage, true);
});

test('reviewed pack count must be a safe integer without string or boolean coercion', () => {
  for (const reviewedPublishedPackCount of [undefined, null, '2', Infinity, NaN, 2.5, -1, 0, 1, true, Number.MAX_SAFE_INTEGER + 1]) {
    const result = evaluate({ availability: { ...availability, VIP01: { released: true, reviewedPublishedPackCount } } });
    assert.equal(result.canSellReviewedAnzPackage, false);
    assert.equal(result.purchasedCoreDeliveryNeedsRemedy, true);
  }
  assert.equal(evaluate({ availability: { ...availability, VIP01: { released: true, reviewedPublishedPackCount: 2 } } }).canSellReviewedAnzPackage, true);
});

test('grace uses an explicit trusted policy period; overdue alone cannot extend access', () => {
  const pastDue = { ...subscription, status: 'past-due', paidThrough: '2026-10-01T00:00:00Z' };
  assert.equal(evaluate({ subscription: pastDue }).activeVip, false);
  assert.equal(evaluate({ subscription: { ...pastDue, gracePolicyVerified: true, approvedGraceThrough: '2026-10-05T00:00:00Z' } }).activeVip, true);
  assert.equal(evaluate({ subscription: { ...pastDue, gracePolicyVerified: true, approvedGraceThrough: '2026-10-03T00:00:00Z' } }).activeVip, false);
});

const entry = (id, vip = false) => ({
  id, authorId: `synthetic-author-${id}`, vip,
  eligibilityVerified: true, rulesAccepted: true, rightsReviewed: true, privacyReviewed: true,
  reviews: ['synthetic-reviewer-a', 'synthetic-reviewer-b'].map(reviewerId => ({
    reviewerId, authorised: true, conflictClear: true,
    scores: { evidence: 4, professionalBoundaries: 5, usefulness: 4, accessibility: 3 },
  })),
});

test('VIP status and payment do not alter reviewed merit; equal scores share recognition', () => {
  const free = entry('free');
  const paid = { ...entry('paid', true), amountPaidMinor: 1100, tokenOwner: true };
  assert.equal(reviewedMeritScore(free), reviewedMeritScore(paid));
  assert.deepEqual(proposeMeritRecognition([free, paid]).entryIds, ['free', 'paid']);
});

test('conflicted, duplicate, incomplete and invalid review records cannot propose merit awards', () => {
  const duplicate = entry('duplicate'); duplicate.reviews[1].reviewerId = duplicate.reviews[0].reviewerId;
  assert.throws(() => reviewedMeritScore(duplicate), /TWO_DISTINCT/);
  const conflicted = entry('conflicted'); conflicted.reviews[0].conflictClear = false;
  assert.throws(() => reviewedMeritScore(conflicted), /CONFLICTED/);
  assert.throws(() => reviewedMeritScore({ ...entry('private'), privacyReviewed: false }), /NOT_REVIEWED/);
  const invalid = entry('invalid'); invalid.reviews[0].scores.evidence = 50;
  assert.throws(() => reviewedMeritScore(invalid), /INVALID_REVIEW_SCORE/);
});

test('reviewers need canonical distinct identities and cannot review their own submissions', () => {
  for (const reviewerId of [undefined, null, '', ' ', 'synthetic-reviewer-a ', 'Synthetic-Reviewer-a', {}, 7]) {
    const invalid = entry('identity'); invalid.reviews[0].reviewerId = reviewerId;
    assert.throws(() => reviewedMeritScore(invalid), /TWO_DISTINCT_REVIEWERS_REQUIRED/);
  }
  const selfReviewed = entry('self'); selfReviewed.reviews[0].reviewerId = selfReviewed.authorId;
  assert.throws(() => reviewedMeritScore(selfReviewed), /REVIEWER_NOT_AUTHORISED_OR_CONFLICTED/);
});

test('submission IDs are required and unique even when different payloads claim one ID', () => {
  for (const id of [undefined, null, '', ' ', 'duplicate ', 'Uppercase', {}, 7]) {
    assert.throws(() => proposeMeritRecognition([entry(id)]), /VALID_SUBMISSION_AND_AUTHOR_IDS_REQUIRED/);
  }
  assert.throws(() => proposeMeritRecognition([entry('same'), { ...entry('same', true), amountPaidMinor: 1100 }]), /UNIQUE_SUBMISSION_IDS_REQUIRED/);
  assert.throws(() => reviewedMeritScore({ ...entry('author'), authorId: '' }), /VALID_SUBMISSION_AND_AUTHOR_IDS_REQUIRED/);
  assert.throws(() => proposeMeritRecognition(null), /MERIT_ENTRIES_ARRAY_REQUIRED/);
  assert.deepEqual(proposeMeritRecognition([]), { kind: 'no-decision', entryIds: [] });
});
