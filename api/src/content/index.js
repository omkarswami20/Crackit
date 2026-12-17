// Collects every content file into one object for the seeder.
// To add content, create a file that exports `questions` (and `tracks` if it adds new ones)
// and register it here.
const fs = require('node:fs');
const path = require('node:path');
const { tracks } = require('./tracks');

const questionFiles = [
  require('./flashcards'),
  require('./js-warmup'),
  require('./js-concepts'),
  require('./js-loops'),
  require('./js-strings'),
  require('./js-depth'),
  require('./rest-api'),
  require('./cloud'),
  require('./linux-ssh'),
  require('./hosting'),
  require('./logic'),
  require('./dsa'),
  require('./dsa-more'),
  require('./react'),
  require('./node-js'),
  require('./node-structure'),
  require('./node-express'),
  require('./node-fastify'),
  require('./node-nest'),
  require('./sql'),
  require('./mongodb'),
];

// Interview answers live in content/interview/*.js, each exporting `interview` as { [questionId]: {...} }.
// They are merged in by id, so the question files stay untouched.
const interviewFiles = fs
  .readdirSync(path.join(__dirname, 'interview'))
  .filter((name) => name.endsWith('.js'))
  .sort()
  .map((name) => require(`./interview/${name}`));

function loadInterview() {
  const merged = {};
  for (const file of interviewFiles) {
    for (const [id, entry] of Object.entries(file.interview)) {
      if (merged[id]) throw new Error(`interview answer for "${id}" is defined twice`);
      merged[id] = entry;
    }
  }
  return merged;
}

function loadContent() {
  const interview = loadInterview();
  const questions = questionFiles.flatMap((file) => file.questions);
  const known = new Set(questions.map((q) => q.id));
  for (const id of Object.keys(interview)) {
    if (!known.has(id)) throw new Error(`interview answer for unknown question "${id}"`);
  }
  return {
    tracks,
    questions: questions.map((q) => (interview[q.id] ? { ...q, interview: interview[q.id] } : q)),
  };
}

module.exports = { loadContent };
