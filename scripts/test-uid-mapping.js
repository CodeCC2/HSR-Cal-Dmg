const fs = require('fs');
const vm = require('vm');

const apiCode = fs.readFileSync('js/api.js', 'utf8');
const ctx = {};
vm.runInNewContext(apiCode, ctx);

const { detectScalingStat, parseSkillMultiplier, mapCharacterToForm, percentFromStat } = ctx;

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

assert(detectScalingStat("Deals Quantum DMG equal to 50% of Castorice's Max HP") === 'hp');
assert(detectScalingStat('Deals Lightning DMG equal to 200% of ATK') === 'atk');
assert(parseSkillMultiplier('Deals DMG equal to 70% of ATK') === 70);

const character = {
  name: 'Test',
  level: 80,
  element: { name: 'Ice' },
  statistics: [
    { field: 'atk', value: 2000, percent: false },
    { field: 'crit_rate', value: 0.7, percent: true },
    { field: 'crit_dmg', value: 1.5, percent: true },
    { field: 'ice_dmg', value: 0.388, percent: true },
  ],
  properties: [],
};

const skill = {
  id: '1',
  type: 'BPSkill',
  level: 10,
  desc: 'Deals Ice DMG equal to 200% of ATK to one enemy.',
};

const mapped = mapCharacterToForm(character, skill);
assert(mapped.scalingStat === 'atk');
assert(mapped.directStat === 2000);
assert(mapped.skillMv === 200);
assert(mapped.critDmg === 150);
assert(Math.abs(mapped.elementalDmg - 38.8) < 0.01);

console.log('UID mapping tests passed');
