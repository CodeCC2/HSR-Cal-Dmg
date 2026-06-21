const ELEMENTS = [
  { id: 'physical', label: 'Physical', color: '#b8b8b8' },
  { id: 'fire', label: 'Fire', color: '#ff6b4a' },
  { id: 'ice', label: 'Ice', color: '#6ec8ff' },
  { id: 'lightning', label: 'Lightning', color: '#c77dff' },
  { id: 'wind', label: 'Wind', color: '#5ee6a8' },
  { id: 'quantum', label: 'Quantum', color: '#7b8cff' },
  { id: 'imaginary', label: 'Imaginary', color: '#ffd76a' },
];

const SCALING_STATS = [
  { id: 'atk', label: 'ATK' },
  { id: 'def', label: 'DEF' },
  { id: 'hp', label: 'HP' },
];

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function toPercent(value) {
  return value / 100;
}

function calcFinalStat(base, weapon, percentBonus, flatBonus) {
  return (base + weapon) * (1 + toPercent(percentBonus)) + flatBonus;
}

/**
 * @param {Record<string, number | string | boolean>} input
 */
export function calculateDamage(input) {
  const scalingStat = input.scalingStat;
  const useDirectStat = Boolean(input.useDirectStat);

  let scalingValue;
  if (useDirectStat) {
    scalingValue = Number(input.directStat) || 0;
  } else {
    scalingValue = calcFinalStat(
      Number(input.baseStat) || 0,
      Number(input.weaponStat) || 0,
      Number(input.statPercent) || 0,
      Number(input.statFlat) || 0,
    );
  }

  const skillMv = toPercent(Number(input.skillMv) || 0);
  const extraMv = toPercent(Number(input.extraMv) || 0);
  const extraDmg = Number(input.extraDmg) || 0;

  const baseDmg = (skillMv + extraMv) * scalingValue + extraDmg;

  const critRate = clamp(toPercent(Number(input.critRate) || 0), 0, 1);
  const critDmg = toPercent(Number(input.critDmg) || 0);
  const critMultiplier = 1 + critDmg;
  const avgCritMultiplier = 1 + critRate * critDmg;

  const elementalDmg = toPercent(Number(input.elementalDmg) || 0);
  const allTypeDmg = toPercent(Number(input.allTypeDmg) || 0);
  const dotDmg = toPercent(Number(input.dotDmg) || 0);
  const dmgBoostMultiplier = 1 + elementalDmg + allTypeDmg + dotDmg;

  const charLevel = Number(input.charLevel) || 80;
  const enemyLevel = Number(input.enemyLevel) || 80;
  const defMultiplier =
    (charLevel + 20) / (enemyLevel + 20 + (charLevel + 20));

  const enemyRes = toPercent(Number(input.enemyRes) || 0);
  const resPen = toPercent(Number(input.resPen) || 0);
  const resMultiplier = 1 - (enemyRes - resPen);

  const elementalVuln = toPercent(Number(input.elementalVuln) || 0);
  const allTypeVuln = toPercent(Number(input.allTypeVuln) || 0);
  const vulnerabilityMultiplier = 1 + elementalVuln + allTypeVuln;

  const dmgReduction = toPercent(Number(input.dmgReduction) || 0);
  const dmgMitigationMultiplier = 1 - dmgReduction;

  const toughnessBroken = Boolean(input.toughnessBroken);
  const brokenMultiplier = toughnessBroken ? 1.0 : 0.9;

  const totalMultiplier =
    dmgBoostMultiplier *
    defMultiplier *
    resMultiplier *
    vulnerabilityMultiplier *
    dmgMitigationMultiplier *
    brokenMultiplier;

  const nonCritDmg = baseDmg * totalMultiplier;
  const critDmgValue = baseDmg * critMultiplier * totalMultiplier;
  const avgDmg = baseDmg * avgCritMultiplier * totalMultiplier;

  return {
    scalingValue,
    baseDmg,
    critMultiplier,
    avgCritMultiplier,
    dmgBoostMultiplier,
    defMultiplier,
    resMultiplier,
    vulnerabilityMultiplier,
    dmgMitigationMultiplier,
    brokenMultiplier,
    totalMultiplier,
    nonCritDmg,
    critDmgValue,
    avgDmg,
  };
}

export { ELEMENTS, SCALING_STATS, calcFinalStat };
