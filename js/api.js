const API_ENDPOINTS = {
  local: 'http://localhost:8787/api/mihomo',
  vercel: 'https://hsr-cal-dmg.vercel.app/api/mihomo',
};

function resolveApiBase() {
  const host = window.location.hostname;

  if (host === 'localhost' || host === '127.0.0.1') {
    return API_ENDPOINTS.local;
  }

  if (host.endsWith('.vercel.app')) {
    return '/api/mihomo';
  }

  return API_ENDPOINTS.vercel;
}

async function fetchPlayerData(uid, lang = 'en') {
  const base = resolveApiBase();
  const url = `${base}?uid=${encodeURIComponent(uid)}&lang=${lang}`;

  const response = await fetch(url);

  if (!response.ok) {
    let message = 'ไม่สามารถดึงข้อมูลได้';
    try {
      const body = await response.json();
      message = body.error || message;
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }

  return response.json();
}

const ELEMENT_MAP = {
  Physical: 'physical',
  Fire: 'fire',
  Ice: 'ice',
  Lightning: 'lightning',
  Wind: 'wind',
  Quantum: 'quantum',
  Imaginary: 'imaginary',
};

const ELEMENT_DMG_FIELD = {
  physical: 'physical_dmg',
  fire: 'fire_dmg',
  ice: 'ice_dmg',
  lightning: 'lightning_dmg',
  wind: 'wind_dmg',
  quantum: 'quantum_dmg',
  imaginary: 'imaginary_dmg',
};

const SKILL_TYPE_LABELS = {
  Normal: 'Basic ATK',
  BPSkill: 'Skill',
  Ultra: 'Ultimate',
  Talent: 'Talent',
  Technique: 'Technique',
  Maze: 'Technique',
};

function statMap(list) {
  const map = {};
  (list || []).forEach((item) => {
    map[item.field] = item;
  });
  return map;
}

function percentFromStat(item) {
  if (!item) return 0;
  return item.percent ? item.value * 100 : item.value;
}

function detectScalingStat(description) {
  const text = description || '';
  if (/max hp/i.test(text)) return 'hp';
  if (/\bdef\b/i.test(text) && !/defeat|defenseless/i.test(text)) return 'def';
  return 'atk';
}

function parseSkillMultiplier(description) {
  const match = (description || '').match(/(\d+(?:\.\d+)?)\s*%/);
  return match ? Number(match[1]) : null;
}

function getElementalDmg(character, elementId) {
  const field = ELEMENT_DMG_FIELD[elementId];
  const stats = statMap(character.statistics);
  const props = statMap(character.properties);

  const fromStats = stats[field];
  const fromProps = props[field];

  if (fromStats) return percentFromStat(fromStats);
  if (fromProps) return percentFromStat(fromProps);
  return 0;
}

function getDamageSkills(character) {
  return (character.skills || []).filter((skill) => {
    const type = skill.type || '';
    return ['Normal', 'BPSkill', 'Ultra', 'Talent', 'Technique', 'Maze'].includes(type);
  });
}

function mapCharacterToForm(character, skill) {
  const elementId = ELEMENT_MAP[character.element?.name] || 'physical';
  const stats = statMap(character.statistics);
  const scalingStat = detectScalingStat(skill?.desc || skill?.simple_desc || '');
  const scalingValue = stats[scalingStat]?.value || 0;
  const parsedMv = parseSkillMultiplier(skill?.desc || skill?.simple_desc || '');

  return {
    element: elementId,
    scalingStat,
    useDirectStat: true,
    directStat: Math.round(scalingValue),
    skillMv: parsedMv ?? '',
    extraMv: 0,
    extraDmg: 0,
    critRate: percentFromStat(stats.crit_rate),
    critDmg: percentFromStat(stats.crit_dmg),
    elementalDmg: getElementalDmg(character, elementId),
    allTypeDmg: 0,
    dotDmg: 0,
    charLevel: character.level || 80,
  };
}

function formatSkillOption(skill) {
  const label = SKILL_TYPE_LABELS[skill.type] || skill.type_text || skill.type;
  const mv = parseSkillMultiplier(skill.desc || skill.simple_desc || '');
  const mvText = mv ? ` (${mv}%)` : '';
  return {
    id: skill.id,
    label: `${label} Lv.${skill.level}${mvText}`,
    skill,
  };
}
