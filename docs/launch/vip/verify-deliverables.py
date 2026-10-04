#!/usr/bin/env python3
"""Verify a fixed, curated research allowlist; never discover publishable files."""
import hashlib
import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ALLOWED = {
    'proposal.md', 'benefit-catalogue.json', 'regulatory-evidence.md',
    'integration-proposal.md', 'practitioner-pack-001.md',
    'practitioner-pack-002.md', 'content-review.md',
    'phase2-programmes.md', 'recognition-preview.svg', 'sources.md',
    'vip-policy.mjs', 'vip-policy.test.mjs', 'research-receipt.json',
    'PUBLISH.md', 'verify-deliverables.py',
}
manifest = json.loads((ROOT / 'publish-manifest.json').read_text())
assert manifest['status'] == 'review-draft-not-approved-or-live'
artifacts = manifest['artifacts']
assert len(artifacts) == len(ALLOWED), 'Unexpected artifact count'
assert {artifact['file'] for artifact in artifacts} == ALLOWED, 'Publication allowlist changed'
for artifact in artifacts:
    name = artifact['file']
    path = ROOT.parents[2] / 'tools/launch' / name if name.endswith('.mjs') else ROOT / name
    assert path.parent == (ROOT.parents[2] / 'tools/launch' if name.endswith('.mjs') else ROOT) and path.is_file() and not path.is_symlink(), name
    data = path.read_bytes()
    assert hashlib.sha256(data).hexdigest() == artifact['sha256'], f'Stale hash: {name}'
    assert len(data) == artifact['bytes'], f'Stale length: {name}'
    text = data.decode('utf-8')
    assert not re.search(r'<(?:!doctype\s+html|/?(?:html|head|body)(?:\s|>))', text, re.I), f'Raw HTML: {name}'
    if path.suffix == '.json':
        json.loads(text)
    if path.suffix == '.svg':
        assert ET.fromstring(text).tag == '{http://www.w3.org/2000/svg}svg', name

catalogue = json.loads((ROOT / 'benefit-catalogue.json').read_text())
assert catalogue['price']['amountMinor'] == 1100
assert catalogue['price']['taxTreatment'] == 'exclusive-base-plus-applicable-tax'
assert catalogue['price']['taxPolicySource'] == 'TODO/01-stripe-payment-links.md'
assert catalogue['price']['activePhase'] == {'countries': ['AU', 'NZ'], 'currency': 'AUD'}
assert catalogue['price']['futurePhase']['amountMinor'] == 1100
assert catalogue['price']['futurePhase']['salesEnabled'] is False
receipt = json.loads((ROOT / 'research-receipt.json').read_text())
assert receipt['commercialDecision']['amountOrTaxPolicyReapprovalRequired'] is False
assert receipt['commercialDecision']['providerReadbackEstablishedByThisWork'] is False
assert receipt['validation']['passed'] == 12 and receipt['validation']['failed'] == 0
source_urls = re.findall(r'^- \[.*\]\((https://[^)]+)\)', (ROOT / 'sources.md').read_text(), re.M)
assert len(source_urls) == len(set(source_urls)) == receipt['fetchedPrimaryPages'] == 26
print(f'PASS: {len(artifacts)} curated artifacts, 26 linked primary sources, no raw HTML; fixed exclusive-base ANZ policy. Live readiness remains unverified.')
