const crypto = require('crypto');

const store = new Map();

function key(input) {
  return crypto.createHash('sha256').update(JSON.stringify(input)).digest('hex');
}

module.exports = {
  get(input) { return store.get(key(input)) ?? null; },
  set(input, value) { store.set(key(input), value); return value; },
};
