// Collects every content file into one object for the seeder.
// To add content, create a file that exports `questions` (and `tracks` if it adds new ones)
// and register it here.
const { tracks } = require('./tracks');

const questionFiles = [
  require('./flashcards'),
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

function loadContent() {
  return {
    tracks,
    questions: questionFiles.flatMap((file) => file.questions),
  };
}

module.exports = { loadContent };
