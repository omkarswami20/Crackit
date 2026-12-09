const fs = require('node:fs');
const path = require('node:path');
const { createClient } = require('@libsql/client');

// Creates the libSQL client. Local file URLs get their folder created.
function createDb({ url, authToken } = {}) {
  if (!url) throw new Error('Database url is required');

  if (url.startsWith('file:') && !url.includes(':memory:')) {
    const filePath = url.slice('file:'.length);
    fs.mkdirSync(path.dirname(path.resolve(filePath)), { recursive: true });
  }

  return createClient({ url, authToken });
}

module.exports = { createDb };
