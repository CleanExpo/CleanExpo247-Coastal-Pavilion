import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// CARSI is an IICRC CEC provider. It does not deliver IICRC exam prep, IICRC courses or IICRC
// certification, and "accredited" is only ever said as "IICRC CEC accredited". Getting this wrong
// can cost CARSI its licence to sell courses (CARSI CLAUDE.md, IICRC CEC terminology).
const html = fs.readFileSync(process.env.HALL_HTML || new URL('../../index.html', import.meta.url), 'utf8');

const RULES = [
  [/iicrc[\s-]+exam|exam[\s-]*prep/i, 'IICRC exam prep'],
  [/iicrc[\s-]+(certification[\s-]+|certified[\s-]+)?courses?\b/i, 'IICRC course(s)'],
  [/iicrc[\s-]+certif(y|ied|ication|ications)\b/i, 'IICRC certification'],
  [/certified[\s-]+with[\s-]+carsi/i, 'certified with CARSI'],
  [/\bcecs?[\s-]+(hours?|credits?|points?)\b|\bearn(s|ed|ing)?\s+(\S+\s+){0,3}?cecs?\b|\b(\d+(\.\d+)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|several|multiple)\s*(iicrc\s+)?cecs?\b/i, 'a CEC-hour claim'],
  [/(?<!IICRC CEC )accredit/i, 'Accredited without IICRC CEC'],
];
const violations = (text) => RULES.filter(([re]) => re.test(text)).map(([, label]) => label);

test('no banned CARSI / IICRC phrasing in the hall copy', () => {
  const found = RULES.flatMap(([re, label]) => {
    const g = new RegExp(re.source, 'gi');
    return [...html.matchAll(g)].map((m) => `${label}: ${html.slice(m.index - 30, m.index + 40)}`);
  });
  assert.deepEqual(found, []);
});

test('the approved CARSI replacements are on the calendar and the theatre sign', () => {
  assert.ok(html.includes("'Wed  CARSI · Restoration training'"));
  assert.ok(html.includes("['CARSI THEATRE','IICRC CEC ACCREDITED TRAINING',"));
});

test('no CARSI course link is branded with an IICRC discipline acronym', () => {
  assert.deepEqual(html.match(/carsi\.com\.au\/courses\/(wrt|asd|amrt|fsrt|cct|tcst)-[\w-]*/gi), null);
});

test('planted controls: each banned sample is caught by its own rule', () => {
  for (const [sample, label] of [
    ['CARSI provides IICRC certification.', 'IICRC certification'],
    ['Get IICRC-certified today', 'IICRC certification'],
    ['CARSI · IICRC exam prep', 'IICRC exam prep'],
    ['Book the IICRC exam with us', 'IICRC exam prep'],
    ['Our IICRC courses start Monday', 'IICRC course(s)'],
    ['an IICRC certification course', 'IICRC course(s)'],
    ['get certified with CARSI', 'certified with CARSI'],
    ['Earn 8 CEC hours', 'a CEC-hour claim'],
    ['Earn CEC hours with CARSI', 'a CEC-hour claim'],
    ['CARSI courses include eight CEC hours', 'a CEC-hour claim'],
    ['Earn 2 CECs', 'a CEC-hour claim'],
    ['Get CEC credits on every course', 'a CEC-hour claim'],
    ['Each module earns CECs', 'a CEC-hour claim'],
    ['worth twelve IICRC CECs', 'a CEC-hour claim'],
    ['ACCREDITED TRAINING', 'Accredited without IICRC CEC'],
    ['IICRC Accredited courses', 'Accredited without IICRC CEC'],
  ]) assert.ok(violations(sample).includes(label), `${label} missed: ${sample}`);
});

test('planted controls: approved CARSI copy raises nothing', () => {
  for (const sample of [
    'CARSI · Restoration training',
    'IICRC CEC ACCREDITED TRAINING',
    'IICRC CEC accredited provider',
    'Availability and IICRC CEC eligibility are listed on each course.',
    'Restoration courses · check course CEC eligibility',
    'CEC eligibility on approved courses',
  ]) assert.deepEqual(violations(sample), [], sample);
});
