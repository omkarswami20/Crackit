// Usage: node scripts/check-interview.js <chunk-name> [--ids-file path]
// Checks one interview chunk file: ids belong to the chunk, nothing is missing, fields and lengths are sane.
const fs = require('node:fs');
const path = require('node:path');
const { loadQuestionsForCheck } = (() => {
  const files = fs.readdirSync(path.join(__dirname, '../src/content')).filter((n) => n.endsWith('.js'));
  return {
    loadQuestionsForCheck() {
      const out = [];
      for (const f of files) {
        if (['index.js', 'schema.js', 'sandbox.js', 'helpers.js', 'tracks.js'].includes(f)) continue;
        const mod = require(`../src/content/${f}`);
        if (Array.isArray(mod.questions)) out.push(...mod.questions);
      }
      return out;
    },
  };
})();

const chunk = process.argv[2];
if (!chunk) {
  console.error('usage: node scripts/check-interview.js <chunk-name>');
  process.exit(2);
}
const idsFile = path.join(process.env.SCRATCH || 'C:/Users/omkarxo/AppData/Local/Temp/claude/s/972171741498/scratchpad', 'chunks', `${chunk}.json`);
const expected = JSON.parse(fs.readFileSync(idsFile, 'utf8')).map((q) => q.id);
const byId = new Map(loadQuestionsForCheck().map((q) => [q.id, q]));
const { interview } = require(`../src/content/interview/${chunk}.js`);

const problems = [];
const words = (s) => String(s).trim().split(/\s+/).length;
for (const id of expected) if (!interview[id]) problems.push(`missing ${id}`);
for (const id of Object.keys(interview)) if (!expected.includes(id)) problems.push(`unexpected id ${id}`);
for (const id of expected) {
  const e = interview[id];
  const q = byId.get(id);
  if (!e || !q) continue;
  const flash = q.type === 'flashcard';
  const range = (field, lo, hi) => {
    if (typeof e[field] !== 'string') return problems.push(`${id}: ${field} missing`);
    const n = words(e[field]);
    if (n < lo || n > hi) problems.push(`${id}: ${field} is ${n} words (want ${lo}-${hi})`);
  };
  if (flash) { range('say', 20, 70); range('hinglish', 30, 90); }
  else { range('say', 50, 125); range('hinglish', 60, 150); }
  if (!flash) {
    if (!Array.isArray(e.basics) || e.basics.length < 3 || e.basics.length > 5) problems.push(`${id}: basics needs 3-5 items`);
    if (!Array.isArray(e.followUps) || e.followUps.length < 2 || e.followUps.length > 3) problems.push(`${id}: followUps needs 2-3 items`);
    else e.followUps.forEach((f, i) => { if (!f.q || !f.a) problems.push(`${id}: followUps[${i}] needs q and a`); });
    if (!Array.isArray(e.avoid) || e.avoid.length < 2 || e.avoid.length > 3) problems.push(`${id}: avoid needs 2-3 items`);
  }
  const text = JSON.stringify(e);
  if (/[\u2014\u2013]/.test(text)) problems.push(`${id}: contains an em/en dash, use a comma or hyphen`);
  if (/[\u0900-\u097F]/.test(text)) problems.push(`${id}: contains devanagari, use Roman script`);
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`OK ${chunk}: ${expected.length} questions`);
