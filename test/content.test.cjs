const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const source = ['dictionary.js', 'translate.js', 'content.js'].map((file) =>
  fs.readFileSync(path.join(__dirname, '..', file), 'utf8')
).join('\n');

test('restores NAT service type after a property-only update', () => {
  const selector = 'input#service_type_ctrl[type=text][readonly]';
  let readonly = true;
  const field = {
    value: '端口映射',
    matches: (query) => query === selector && readonly,
  };
  const location = { hash: '#/more/nat' };
  const timers = new Map();
  let nextTimer = 0;
  let hashchange;

  vm.runInNewContext(source, {
    document: {
      documentElement: {},
      getElementById: (id) => id === 'service_type_ctrl' ? field : null,
    },
    location,
    Node: { TEXT_NODE: 3, ELEMENT_NODE: 1 },
    MutationObserver: class { observe() {} },
    window: { addEventListener: (_, listener) => { hashchange = listener; } },
    setInterval: (callback) => {
      timers.set(++nextTimer, callback);
      return nextTimer;
    },
    clearInterval: (id) => timers.delete(id),
  });

  assert.equal(field.value, 'Перенаправление портов');
  field.value = '端口映射';
  for (const refresh of timers.values()) refresh();
  assert.equal(field.value, 'Перенаправление портов');

  readonly = false;
  field.value = '端口映射';
  for (const refresh of timers.values()) refresh();
  assert.equal(field.value, '端口映射');

  location.hash = '#/home';
  hashchange();
  assert.equal(timers.size, 0);
});
