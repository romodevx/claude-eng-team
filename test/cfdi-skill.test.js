'use strict';
require('./sandbox'); // first: tests never touch the real ~/.claude
/**
 * The in-house `cfdi-mx` skill trains the team on Mexican e-invoicing (CFDI). Its contract:
 * loaded on demand only (never always-loaded), every reference reachable from SKILL.md, every
 * reference dated and sourced, and the agents and commands that start invoicing work point at it.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const PAYLOAD = path.join(__dirname, '..', 'payload');
const SKILL_DIR = path.join(PAYLOAD, 'skills', 'cfdi-mx');
const REFS_DIR = path.join(SKILL_DIR, 'references');
const read = (rel) => fs.readFileSync(path.join(PAYLOAD, rel), 'utf8');
const skill = () => read('skills/cfdi-mx/SKILL.md');
const frontmatter = (text) => (text.match(/^---\n([\s\S]*?)\n---/) || [, ''])[1];

const REFERENCES = [
  'legal.md',
  'technical.md',
  'integration-modes.md',
  'complementos.md',
  'catalogs-taxes.md',
  'libraries.md',
  'pacs.md',
  'testing.md',
  'security.md',
  'go-live-checklist.md',
];
const AGENTS = ['architect', 'backend-sr', 'frontend-sr', 'db-sr', 'security', 'qa-sr', 'pm', 'product-owner'];
const ENTRY_COMMANDS = ['new-project', 'new-module', 'threat-model'];
const VERIFIED_ON = /Verified:\s*\d{4}-\d{2}-\d{2}/;

test('cfdi-mx skill has a name and a trigger-rich description', () => {
  const fm = frontmatter(skill());
  assert.match(fm, /^name: cfdi-mx$/m);
  for (const trigger of [/CFDI/, /factura/i, /timbra/i, /PAC/, /n[oó]mina/i]) {
    assert.match(fm, trigger, `description mentions ${trigger}`);
  }
});

test('SKILL.md runs an intake questionnaire and ends the decision in an ADR', () => {
  const text = skill();
  assert.match(text, /## .*Intake/i);
  assert.match(text, /## .*Decision tree/i);
  assert.match(text, /ADR/);
  for (const mode of [/stamp-only/i, /PAC seals/i, /JSON/]) assert.match(text, mode);
});

test('every reference exists, is linked from SKILL.md and carries a verification date', () => {
  const text = skill();
  for (const ref of REFERENCES) {
    const file = path.join(REFS_DIR, ref);
    assert.ok(fs.existsSync(file), `${ref} exists`);
    assert.ok(text.includes(`references/${ref}`), `SKILL.md links ${ref}`);
    assert.match(fs.readFileSync(file, 'utf8'), VERIFIED_ON, `${ref} states when it was verified`);
  }
});

test('no orphan reference files', () => {
  for (const file of fs.readdirSync(REFS_DIR)) assert.ok(REFERENCES.includes(file), `${file} is listed`);
});

test('legal and technical references cite official SAT or DOF sources', () => {
  for (const ref of ['legal.md', 'technical.md', 'complementos.md', 'catalogs-taxes.md']) {
    const text = fs.readFileSync(path.join(REFS_DIR, ref), 'utf8');
    assert.match(text, /## Sources/, `${ref} has a Sources section`);
    assert.match(text, /https?:\/\/[^\s)]*(sat\.gob\.mx|dof\.gob\.mx)/, `${ref} cites SAT or DOF`);
  }
});

test('libraries reference covers every mainstream language', () => {
  const text = fs.readFileSync(path.join(REFS_DIR, 'libraries.md'), 'utf8');
  for (const lang of ['PHP', 'Python', 'Node', 'Go', 'Java', 'C#', 'Ruby', 'Rust', 'C++']) {
    assert.ok(text.includes(lang), `libraries.md covers ${lang}`);
  }
});

test('the PAC list warns that authorization changes and tells how to re-verify it', () => {
  const text = fs.readFileSync(path.join(REFS_DIR, 'pacs.md'), 'utf8');
  assert.match(text, /revoked/i);
  assert.match(text, /re-verify/i);
});

test('the skill never ships secrets or real taxpayer key material', () => {
  for (const file of fs.readdirSync(SKILL_DIR, { recursive: true })) {
    assert.doesNotMatch(String(file), /\.(key|cer|pem|pfx|p12)$/i, `${file} is not key material`);
  }
});

const ref = (name) => fs.readFileSync(path.join(REFS_DIR, name), 'utf8');
const fences = (text, lang) => (text.match(new RegExp('```' + lang + '\\n', 'g')) || []).length;

test('integration modes show real request shapes: JSON per API layer and XML per PAC', () => {
  const text = ref('integration-modes.md');
  assert.ok(fences(text, 'json') >= 3, 'at least three JSON payload examples');
  assert.ok(fences(text, 'xml') >= 2, 'at least two XML examples');
  for (const topic of [/cancel/i, /descarga masiva/i, /retenciones/i]) assert.match(text, topic);
});

test('technical reference carries runnable sealing commands and a TFD example', () => {
  const text = ref('technical.md');
  assert.match(text, /openssl/);
  assert.match(text, /TimbreFiscalDigital/);
  assert.ok(fences(text, 'xml') >= 2, 'comprobante and timbre XML examples');
});

test('complementos reference has a worked PPD → REP example', () => {
  const text = ref('complementos.md');
  assert.match(text, /PPD/);
  assert.match(text, /ImpSaldoInsoluto/);
  assert.ok(fences(text, 'xml') >= 1);
});

test('libraries reference names installable packages and PAC SDKs per language', () => {
  const text = ref('libraries.md');
  for (const pkg of [/composer require/, /pip install/, /npm (i|install)/, /go get/, /dotnet add package/]) {
    assert.match(text, pkg, `install command ${pkg}`);
  }
  assert.match(text, /## .*PAC SDKs/i);
});

test('go get paths match the module path declared upstream (lowercase)', () => {
  for (const [, mod] of ref('libraries.md').matchAll(/go get (\S+)/g)) {
    assert.equal(mod, mod.toLowerCase(), `${mod}: Go module paths are case-sensitive`);
  }
});

test('a revoked PAC is never offered as an example without its status', () => {
  for (const file of fs.readdirSync(REFS_DIR)) {
    for (const line of ref(file).split('\n')) {
      if (/\b(SW Sapien|SW Timbrado|SmarterWeb|Finkok|Comercio Digital)\b/.test(line)) {
        assert.match(line, /revoked|revocad/i, `${file}: "${line.trim().slice(0, 80)}" must state the revocation`);
      }
    }
  }
});

for (const agent of AGENTS) {
  test(`${agent} knows when to load cfdi-mx`, () => assert.match(read(`agents/${agent}.md`), /`cfdi-mx`/));
}

for (const command of ENTRY_COMMANDS) {
  test(`/${command} routes invoicing work to cfdi-mx`, () => {
    assert.match(read(`skills/${command}/SKILL.md`), /`cfdi-mx`/);
  });
}
