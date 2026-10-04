// Local policy demonstration only. Callers here supply synthetic trusted records;
// production must authenticate and derive all billing/content facts server-side.
export const freeBaseline = Object.freeze([
  'public.walking', 'public.accessible-content', 'account.basic-saved-work',
  'account.export-delete', 'public.merit-eligibility',
]);
export const coreBenefitIds = Object.freeze(['VIP01', 'VIP02', 'VIP03']);
const phaseOneBenefitIds = new Set([...coreBenefitIds, 'VIP04', 'VIP05']);

export function resolveVipPolicy({ now, packageRecord, subscription, availability = {} }) {
  const instant = Date.parse(now);
  if (!Number.isFinite(instant)) throw new TypeError('Use an explicit ISO check time');
  const offeredIds = packageRecord?.includedBenefits;
  const reviewedInclusions = Array.isArray(offeredIds)
    && offeredIds.length === new Set(offeredIds).size
    && offeredIds.every(id => phaseOneBenefitIds.has(id))
    && coreBenefitIds.every(id => offeredIds.includes(id));
  const packageReady = packageRecord?.approved === true
    && isCanonicalId(packageRecord.version)
    && reviewedInclusions
    && packageRecord.taxTermsReviewed === true
    && packageRecord.merchantBindingReviewed === true
    && packageRecord.taxBehavior === 'exclusive'
    && packageRecord.supportOwnerAssigned === true
    && packageRecord.currency === 'AUD'
    && packageRecord.amountMinor === 1100
    && packageRecord.interval === 'month';
  const contentReady = coreBenefitIds.every(id => availability[id]?.released === true)
    && Number.isSafeInteger(availability.VIP01?.reviewedPublishedPackCount)
    && availability.VIP01.reviewedPublishedPackCount >= 2;
  const countryAllowed = ['AU', 'NZ'].includes(subscription?.verifiedBillingCountry);
  const trustedBilling = subscription?.providerEvidenceVerified === true
    && subscription?.merchantMatches === true
    && subscription?.priceMatches === true
    && subscription?.currency === 'AUD'
    && subscription?.priceAmountMinor === 1100
    && subscription?.priceTaxBehavior === 'exclusive'
    && subscription?.invoiceTaxVerified === true
    && subscription?.invoiceBaseMinor === 1100
    && Number.isSafeInteger(subscription?.invoiceTaxMinor)
    && subscription.invoiceTaxMinor >= 0
    && Number.isSafeInteger(subscription?.invoiceGrossMinor)
    && subscription.invoiceGrossMinor === 1100 + subscription.invoiceTaxMinor
    && isCanonicalId(subscription?.packageVersion)
    && subscription?.packageVersion === packageRecord?.version;
  const paidPeriod = Date.parse(subscription?.paidThrough);
  const permittedPaidStatus = ['active', 'cancel-at-period-end'].includes(subscription?.status);
  const verifiedGrace = subscription?.status === 'past-due'
    && subscription?.gracePolicyVerified === true
    && Date.parse(subscription?.approvedGraceThrough) > instant;
  const active = packageReady && countryAllowed && trustedBilling
    && ((permittedPaidStatus && paidPeriod > instant) || verifiedGrace);
  const delivered = active
    ? offeredIds.filter(id => availability[id]?.released === true)
    : [];
  return Object.freeze({
    scope: 'local-prototype-not-a-live-entitlement',
    free: freeBaseline,
    canSellReviewedAnzPackage: packageReady && contentReady,
    activeVip: active,
    deliveredBenefitIds: Object.freeze(delivered),
    purchasedCoreDeliveryNeedsRemedy: active && !contentReady,
    internationalPaidEnabled: false,
    chanceCampaignEnabled: false,
    onchainMintEnabled: false,
  });
}

const weights = Object.freeze({ evidence: 35, professionalBoundaries: 35, usefulness: 20, accessibility: 10 });
// Synthetic canonical IDs, not user-entered display names or authentication.
const isCanonicalId = value => typeof value === 'string'
  && /^[a-z0-9][a-z0-9._:-]{0,127}$/.test(value);

export function reviewedMeritScore(entry) {
  if (!isCanonicalId(entry?.id) || !isCanonicalId(entry?.authorId)) {
    throw new Error('VALID_SUBMISSION_AND_AUTHOR_IDS_REQUIRED');
  }
  if (entry?.eligibilityVerified !== true || entry?.rulesAccepted !== true
      || entry?.rightsReviewed !== true || entry?.privacyReviewed !== true) {
    throw new Error('MERIT_ENTRY_NOT_REVIEWED');
  }
  if (!Array.isArray(entry.reviews) || entry.reviews.length !== 2
      || !entry.reviews.every(review => isCanonicalId(review?.reviewerId))
      || new Set(entry.reviews.map(r => r.reviewerId)).size !== 2) {
    throw new Error('TWO_DISTINCT_REVIEWERS_REQUIRED');
  }
  return entry.reviews.reduce((total, review) => {
    if (review.authorised !== true || review.conflictClear !== true
        || review.reviewerId === entry.authorId) {
      throw new Error('REVIEWER_NOT_AUTHORISED_OR_CONFLICTED');
    }
    const score = Object.entries(weights).reduce((subtotal, [key, weight]) => {
      const value = review.scores?.[key];
      if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 5) {
        throw new Error('INVALID_REVIEW_SCORE');
      }
      return subtotal + value / 5 * weight;
    }, 0);
    return total + score;
  }, 0) / 2;
}

export function proposeMeritRecognition(entries) {
  if (!Array.isArray(entries)) throw new TypeError('MERIT_ENTRIES_ARRAY_REQUIRED');
  if (entries.length === 0) return { kind: 'no-decision', entryIds: [] };
  if (!entries.every(entry => isCanonicalId(entry?.id))) {
    throw new Error('VALID_SUBMISSION_AND_AUTHOR_IDS_REQUIRED');
  }
  if (new Set(entries.map(entry => entry.id)).size !== entries.length) {
    throw new Error('UNIQUE_SUBMISSION_IDS_REQUIRED');
  }
  const scored = entries.map(entry => ({ id: entry.id, score: reviewedMeritScore(entry) }));
  const highest = Math.max(...scored.map(entry => entry.score));
  return {
    kind: 'reviewed-merit-proposal-not-issued',
    selection: 'highest-reviewed-score-shared-if-tied-no-random-draw',
    entryIds: scored.filter(entry => entry.score === highest).map(entry => entry.id),
    score: highest,
  };
}
