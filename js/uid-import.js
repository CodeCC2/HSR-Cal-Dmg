let playerData = null;
let selectedCharacter = null;

const uidInput = document.getElementById('uidInput');
const fetchBtn = document.getElementById('fetchUidBtn');
const uidStatus = document.getElementById('uidStatus');
const playerInfo = document.getElementById('playerInfo');
const characterGrid = document.getElementById('characterGrid');
const skillSelectRow = document.getElementById('skillSelectRow');
const importedSkillSelect = document.getElementById('importedSkillSelect');
const applyImportBtn = document.getElementById('applyImportBtn');

function setStatus(message, type = 'info') {
  uidStatus.textContent = message;
  uidStatus.className = `uid-status ${type}`;
}

function setFieldValue(id, value) {
  const el = document.getElementById(id);
  if (!el) return;

  if (el.type === 'checkbox') {
    el.checked = Boolean(value);
  } else {
    el.value = value;
  }

  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

function renderCharacters(characters) {
  characterGrid.innerHTML = characters
    .map(
      (character) => `
      <button
        type="button"
        class="character-card"
        data-character-id="${character.id}"
        aria-label="${character.name}"
      >
        <img
          class="character-icon"
          src="https://api.mihomo.me/${character.icon}"
          alt=""
          loading="lazy"
          onerror="this.style.display='none'"
        />
        <span class="character-name">${character.name}</span>
        <span class="character-meta">Lv.${character.level} · E${character.rank || 0}</span>
      </button>
    `,
    )
    .join('');

  characterGrid.querySelectorAll('.character-card').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.characterId;
      selectCharacter(id);
    });
  });
}

function selectCharacter(characterId) {
  if (!playerData) return;

  selectedCharacter = playerData.characters.find((c) => c.id === characterId);
  if (!selectedCharacter) return;

  characterGrid.querySelectorAll('.character-card').forEach((card) => {
    card.classList.toggle('selected', card.dataset.characterId === characterId);
  });

  const skills = getDamageSkills(selectedCharacter);
  const options = skills.map(formatSkillOption);

  importedSkillSelect.innerHTML = options
    .map((opt) => `<option value="${opt.id}">${opt.label}</option>`)
    .join('');

  skillSelectRow.classList.remove('hidden');
  applyImportBtn.disabled = options.length === 0;

  if (options.length > 0) {
    applyImportedBuild();
  }
}

function applyImportedBuild() {
  if (!selectedCharacter) return;

  const skillId = importedSkillSelect.value;
  const skill = selectedCharacter.skills.find((s) => s.id === skillId);
  if (!skill) return;

  const mapped = mapCharacterToForm(selectedCharacter, skill);

  setFieldValue('useDirectStat', true);
  setFieldValue('element', mapped.element);
  setFieldValue('scalingStat', mapped.scalingStat);
  setFieldValue('directStat', mapped.directStat);
  setFieldValue('skillMv', mapped.skillMv);
  setFieldValue('extraMv', mapped.extraMv);
  setFieldValue('extraDmg', mapped.extraDmg);
  setFieldValue('critRate', Number(mapped.critRate.toFixed(1)));
  setFieldValue('critDmg', Number(mapped.critDmg.toFixed(1)));
  setFieldValue('elementalDmg', Number(mapped.elementalDmg.toFixed(1)));
  setFieldValue('allTypeDmg', mapped.allTypeDmg);
  setFieldValue('dotDmg', mapped.dotDmg);
  setFieldValue('charLevel', mapped.charLevel);

  if (window.HSRApp) {
    window.HSRApp.refresh();
  }

  const mvNote = mapped.skillMv ? '' : ' (กรุณาตรวจสอบ Skill MV ด้วยตนเอง)';
  setStatus(`โหลด ${selectedCharacter.name} สำเร็จ${mvNote}`, 'success');
}

async function handleFetch() {
  const uid = uidInput.value.trim();
  if (!/^\d{5,12}$/.test(uid)) {
    setStatus('กรุณาใส่ UID ที่ถูกต้อง (ตัวเลข 5–12 หลัก)', 'error');
    return;
  }

  fetchBtn.disabled = true;
  setStatus('กำลังดึงข้อมูล...', 'loading');
  characterGrid.innerHTML = '';
  skillSelectRow.classList.add('hidden');
  playerInfo.classList.add('hidden');
  selectedCharacter = null;

  try {
    playerData = await fetchPlayerData(uid);
    const characters = playerData.characters || [];

    if (characters.length === 0) {
      setStatus('ไม่พบตัวละคร — ตรวจสอบว่าใส่ตัวละครใน Showcase แล้ว', 'error');
      return;
    }

    const player = playerData.player || {};
    playerInfo.textContent = `${player.nickname || 'Traveler'} · Lv.${player.level || '?'} · ${characters.length} ตัวละคร`;
    playerInfo.classList.remove('hidden');

    renderCharacters(characters);
    setStatus('ดึงข้อมูลสำเร็จ — เลือกตัวละครที่ต้องการ', 'success');
  } catch (error) {
    setStatus(error.message || 'เกิดข้อผิดพลาด', 'error');
  } finally {
    fetchBtn.disabled = false;
  }
}

fetchBtn.addEventListener('click', handleFetch);
uidInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    handleFetch();
  }
});
importedSkillSelect.addEventListener('change', applyImportedBuild);
applyImportBtn.addEventListener('click', applyImportedBuild);
