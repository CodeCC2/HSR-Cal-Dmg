const form = document.getElementById('calcForm');
const elementSelect = document.getElementById('element');
const scalingStatSelect = document.getElementById('scalingStat');
const useDirectStatCheckbox = document.getElementById('useDirectStat');
const statBreakdown = document.getElementById('statBreakdown');
const directStatField = document.getElementById('directStatField');
const elementBadge = document.getElementById('elementBadge');
const breakdownList = document.getElementById('breakdownList');

const displays = {
  scalingValue: document.getElementById('scalingValueDisplay'),
  avgDmg: document.getElementById('avgDmg'),
  nonCritDmg: document.getElementById('nonCritDmg'),
  critDmgValue: document.getElementById('critDmgValue'),
};

const dynamicLabels = {
  directStat: document.getElementById('directStatLabel'),
  elementalDmg: document.getElementById('elementalDmgLabel'),
  enemyRes: document.getElementById('enemyResLabel'),
  elementalVuln: document.getElementById('elementalVulnLabel'),
};

function formatNumber(value, decimals = 0) {
  if (!Number.isFinite(value)) return '—';
  return value.toLocaleString('th-TH', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function formatPercent(value) {
  return `${(value * 100).toFixed(2)}%`;
}

function getElementInfo(elementId) {
  return ELEMENTS.find((e) => e.id === elementId) ?? ELEMENTS[3];
}

function getScalingLabel(statId) {
  return SCALING_STATS.find((s) => s.id === statId)?.label ?? 'ATK';
}

function updateElementTheme() {
  const element = getElementInfo(elementSelect.value);
  document.documentElement.style.setProperty('--accent', element.color);
  elementBadge.textContent = element.label;
  elementBadge.style.borderColor = element.color;
  elementBadge.style.color = element.color;

  dynamicLabels.elementalDmg.textContent = `${element.label} DMG %`;
  dynamicLabels.enemyRes.textContent = `${element.label} RES %`;
  dynamicLabels.elementalVuln.textContent = `${element.label} Vulnerability %`;
}

function updateScalingLabels() {
  const label = getScalingLabel(scalingStatSelect.value);
  dynamicLabels.directStat.textContent = `${label} รวม`;
}

function toggleStatMode() {
  const direct = useDirectStatCheckbox.checked;
  statBreakdown.classList.toggle('hidden', direct);
  directStatField.classList.toggle('hidden', !direct);
}

function readFormData() {
  const data = {};
  const formData = new FormData(form);
  for (const [key, value] of formData.entries()) {
    if (key === 'useDirectStat' || key === 'toughnessBroken') {
      data[key] = true;
    } else {
      data[key] = value;
    }
  }
  data.useDirectStat = useDirectStatCheckbox.checked;
  data.toughnessBroken = document.getElementById('toughnessBroken').checked;
  return data;
}

function renderBreakdown(result) {
  const items = [
    { label: 'Base DMG', value: formatNumber(result.baseDmg), mult: null },
    { label: 'DMG% Multiplier', value: formatPercent(result.dmgBoostMultiplier), mult: '×' },
    { label: 'DEF Multiplier', value: formatPercent(result.defMultiplier), mult: '×' },
    { label: 'RES Multiplier', value: formatPercent(result.resMultiplier), mult: '×' },
    { label: 'Vulnerability', value: formatPercent(result.vulnerabilityMultiplier), mult: '×' },
    { label: 'DMG Mitigation', value: formatPercent(result.dmgMitigationMultiplier), mult: '×' },
    { label: 'Broken Multiplier', value: formatPercent(result.brokenMultiplier), mult: '×' },
    { label: 'CRIT (เฉลี่ย)', value: formatPercent(result.avgCritMultiplier), mult: '×' },
    { label: 'รวม Multiplier', value: formatPercent(result.totalMultiplier * result.avgCritMultiplier), mult: '=' },
  ];

  breakdownList.innerHTML = items
    .map(
      (item) => `
      <div class="breakdown-item">
        <dt>${item.label}</dt>
        <dd>${item.mult ? `<span class="mult">${item.mult}</span>` : ''}${item.value}</dd>
      </div>
    `,
    )
    .join('');
}

function recalculate() {
  const input = readFormData();
  const result = calculateDamage(input);

  displays.scalingValue.textContent = formatNumber(result.scalingValue);
  displays.avgDmg.textContent = formatNumber(result.avgDmg);
  displays.nonCritDmg.textContent = formatNumber(result.nonCritDmg);
  displays.critDmgValue.textContent = formatNumber(result.critDmgValue);

  renderBreakdown(result);
}

function init() {
  updateElementTheme();
  updateScalingLabels();
  toggleStatMode();
  recalculate();

  form.addEventListener('input', recalculate);
  form.addEventListener('change', () => {
    updateElementTheme();
    updateScalingLabels();
    toggleStatMode();
    recalculate();
  });
}

window.HSRApp = {
  refresh() {
    updateElementTheme();
    updateScalingLabels();
    toggleStatMode();
    recalculate();
  },
  recalculate,
};

init();
