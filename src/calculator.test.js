import { calculateDamage, calcFinalStat } from './calculator.js';

function assertClose(actual, expected, tolerance = 1) {
  if (Math.abs(actual - expected) > tolerance) {
    throw new Error(`Expected ${expected}, got ${actual}`);
  }
}

// Test stat calculation: (600 + 500) * 1.466 = 1612.6
assertClose(calcFinalStat(600, 500, 46.6, 0), 1612.6, 0.1);

// Test with default example values from KQM-style calc
const result = calculateDamage({
  scalingStat: 'atk',
  useDirectStat: false,
  baseStat: 600,
  weaponStat: 500,
  statPercent: 46.6,
  statFlat: 0,
  skillMv: 200,
  extraMv: 0,
  extraDmg: 0,
  critRate: 70,
  critDmg: 120,
  elementalDmg: 38.8,
  allTypeDmg: 0,
  dotDmg: 0,
  charLevel: 80,
  enemyLevel: 80,
  enemyRes: 20,
  resPen: 0,
  elementalVuln: 0,
  allTypeVuln: 0,
  dmgReduction: 0,
  toughnessBroken: false,
});

// Base = 200% * 1612.6 = 3225.2
assertClose(result.baseDmg, 3225.2, 0.5);
assertClose(result.scalingValue, 1612.6, 0.1);

// DEF multiplier at equal level 80: (80+20)/((80+20)+(80+20)) = 100/200 = 0.5
assertClose(result.defMultiplier, 0.5, 0.001);

// RES: 1 - (0.2 - 0) = 0.8
assertClose(result.resMultiplier, 0.8, 0.001);

// DMG boost: 1 + 0.388 = 1.388
assertClose(result.dmgBoostMultiplier, 1.388, 0.001);

// Broken: 0.9
assertClose(result.brokenMultiplier, 0.9, 0.001);

// Avg crit: 1 + 0.7 * 1.2 = 1.84
assertClose(result.avgCritMultiplier, 1.84, 0.001);

// Non-crit: 3225.2 * 1.388 * 0.5 * 0.8 * 1 * 1 * 0.9 = ~1610
assertClose(result.nonCritDmg, 1610.3, 5);

console.log('All calculator tests passed!');
console.log('Sample result:', {
  baseDmg: result.baseDmg.toFixed(1),
  avgDmg: result.avgDmg.toFixed(1),
  nonCritDmg: result.nonCritDmg.toFixed(1),
  critDmg: result.critDmgValue.toFixed(1),
});
