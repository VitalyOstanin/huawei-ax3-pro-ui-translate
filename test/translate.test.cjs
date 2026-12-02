const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const source = ['dictionary.js', 'translate.js'].map((file) =>
  fs.readFileSync(path.join(__dirname, '..', file), 'utf8')
).join('\n');
const { translate, dictionary } = vm.runInNewContext(
  source + '\n({translate: translateRouterText, dictionary: routerDictionary})'
);

test('translates firmware labels and keeps surrounding whitespace', () => {
  assert.equal(translate('  登录密码\n'), '  Пароль для входа\n');
  assert.equal(translate('WPA3  SAE 模式'), 'Режим WPA3-SAE');
});

test('leaves unknown strings and partial matches alone', () => {
  assert.equal(translate('未收录的密码提示'), '未收录的密码提示');
  assert.equal(translate('192.168.1.1'), '192.168.1.1');
});

test('retains the firmware parameters when translating dynamic messages', () => {
  assert.equal(translate('密码有误，请重新输入。您还有3次机会。'),
    'Неверный пароль. Повторите ввод. Осталось попыток: 3.');
  assert.equal(translate('请在10秒内按下 H/WPS'), 'Нажмите H/WPS в течение 10 сек.');
});

test('every translated template uses the same placeholders as its source', () => {
  const slots = (text) => [...new Set(text.match(/\{\d+\}/gu))].sort();
  for (const [source, target] of Object.entries(dictionary)) {
    assert.deepEqual(slots(target), slots(source), source);
  }
});

test('uses the specific device uptime template before plain uptime', () => {
  assert.equal(translate('0 天 0 小时 24 分钟'), '0 д. 0 ч. 24 мин.');
  assert.equal(translate('在线: 2 天 1 小时 8 分钟'), 'В сети: 2 д. 1 ч. 8 мин.');
  assert.equal(translate('当前版本：2.1.0.203'), 'Текущая версия: 2.1.0.203');
  assert.equal(translate('2026-01-07 12:00:00\u00a0周三'), '2026-01-07 12:00:00, ср');
});
