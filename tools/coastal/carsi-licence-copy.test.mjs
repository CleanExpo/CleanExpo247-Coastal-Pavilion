import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// CARSI is an IICRC CEC provider. It does not deliver IICRC exam prep, IICRC courses or IICRC
// certification, and "accredited" is only ever said as "IICRC CEC accredited". Getting this wrong
// can cost CARSI its licence to sell courses (CARSI CLAUDE.md, IICRC CEC terminology).
const html = fs.readFileSync(process.env.HALL_HTML || new URL('../../index.html', import.meta.url), 'utf8');

test('no banned CARSI / IICRC phrasing in the hall copy', () => {
  for (const [re, label] of [
    [/exam[\s-]*prep/i, 'IICRC exam prep'],
    [/iicrc[\s-]+(certification[\s-]+|certified[\s-]+)?courses?\b/i, 'IICRC course(s)'],
    [/(get|become)[\s-]+iicrc[\s-]+certified/i, 'get IICRC certified'],
    [/certified[\s-]+with[\s-]+carsi/i, 'certified with CARSI'],
    [/\b\d+(\.\d+)?\s*cecs?\b/i, 'a CEC-hour claim'],
  ]) assert.doesNotMatch(html, re, `found ${label}`);
});

test('"accredited" is always paired with "IICRC CEC"', () => {
  const bare = [...html.matchAll(/(?<!IICRC CEC )accredit/gi)].map((m) => html.slice(m.index - 30, m.index + 30));
  assert.deepEqual(bare, []);
});

test('the approved CARSI replacements are on the calendar and the theatre sign', () => {
  assert.ok(html.includes("'Wed  CARSI · Restoration training'"));
  assert.ok(html.includes("['CARSI THEATRE','IICRC CEC ACCREDITED TRAINING',"));
});

test('no CARSI course link is branded with an IICRC discipline acronym', () => {
  assert.deepEqual(html.match(/carsi\.com\.au\/courses\/(wrt|asd|amrt|fsrt|cct|tcst)-[\w-]*/gi), null);
});
