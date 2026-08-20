/**
 * 住家防空安全監控系統
 * 隱私保護版：無需真實經緯度或住家地址，完全保障隱私
 */

const CONFIG = {
  // ── 畫面顯示名稱（如需自訂名稱，修改這裡即可）──
  homeName: '自宅全天候防護網',     // 頂部顯示名稱
  centerLabel: '自宅防護中心',      // 雷達中心文字

  // ── 「隨機發現無人機」設定 ──
  // 0 = 永遠安全（回到原本行為）、0.25 = 每 4 次約 1 次、1 = 每次都發現
  alertChance: 0.25,

  // ── 動畫時間（毫秒）──
  scanDuration: 1800,   // 掃描中
  clearDuration: 2400,  // 清除中
};

// 發現無人機時，畫面各處要換成的文字（想改語氣改這裡）
const THREAT_TEXT = {
  statusLabel: '偵測到 1 架',
  bannerIcon: '🟡',
  bannerTitle: '偵測到 1 架無人機',
  bannerSub: '防護罩已自動阻擋 • 請按下方按鈕清除',
  droneCount: '1 架',
  droneNote: '(已被阻擋)',
  shieldStatus: '阻擋中',
  shieldNote: '(訊號已切斷)',
};

const el = {};
const SAFE_TEXT = {};   // 開頁時先把「安全狀態」的原始文字備份起來，清除後原樣還原
let timer = null;       // 進行中的計時器，避免連點疊加

document.addEventListener('DOMContentLoaded', () => {
  cacheElements();
  backupSafeText();
  updateDisplay();
  bindEvents();
});

function cacheElements() {
  [
    'app', 'homeLocationDisplay', 'centerHomeLabel',
    'statusLabel', 'bannerIcon', 'bannerTitle', 'bannerSub',
    'droneCount', 'droneNote', 'shieldStatus', 'shieldNote',
    'radarSweep', 'radarBlip', 'blipLabel',
    'btnDeepScan', 'scanModal', 'scanningState', 'alertState',
    'clearingState', 'scanResultState', 'btnClearThreat', 'btnCloseModal',
    'alertDistance', 'alertBearing', 'clearBarFill', 'clearStepText',
    'resultHeadline', 'resultMessage',
  ].forEach((id) => { el[id] = document.getElementById(id); });
}

function backupSafeText() {
  Object.keys(THREAT_TEXT).forEach((key) => {
    if (el[key]) SAFE_TEXT[key] = el[key].textContent;
  });
}

function updateDisplay() {
  if (el.homeLocationDisplay) el.homeLocationDisplay.textContent = CONFIG.homeName;
  if (el.centerHomeLabel) el.centerHomeLabel.textContent = CONFIG.centerLabel;
}

/* --------------------------------------------------------------------------
   事件綁定
   -------------------------------------------------------------------------- */
function bindEvents() {
  if (!el.btnDeepScan || !el.scanModal) return;

  el.btnDeepScan.addEventListener('click', startScan);
  el.btnClearThreat.addEventListener('click', startClear);
  el.btnCloseModal.addEventListener('click', closeModal);

  // 只有在「結果畫面」時才能點背景關閉；掃描中與警告中都不能跳過
  el.scanModal.addEventListener('click', (e) => {
    if (e.target === el.scanModal && !el.scanResultState.classList.contains('hidden')) {
      closeModal();
    }
  });
}

/* --------------------------------------------------------------------------
   步驟 1：掃描中 → 擲骰決定「安全」或「發現無人機」
   -------------------------------------------------------------------------- */
function startScan() {
  clearTimeout(timer);
  showState('scanningState');
  el.scanModal.classList.remove('hidden');
  if (el.radarSweep) el.radarSweep.classList.add('fast-sweep');

  timer = setTimeout(() => {
    if (Math.random() < CONFIG.alertChance) {
      showThreat();
    } else {
      showSafeResult();
    }
  }, CONFIG.scanDuration);
}

/* --------------------------------------------------------------------------
   步驟 2：發現無人機（畫面同步進入警戒色，雷達出現紅點）
   -------------------------------------------------------------------------- */
function showThreat() {
  const distance = 320 + Math.floor(Math.random() * 620);   // 320m ~ 940m，永遠在防護邊界內
  const bearing = Math.floor(Math.random() * 360);

  el.alertDistance.textContent = distance + ' 公尺';
  el.alertBearing.textContent = String(bearing).padStart(3, '0') + '°';

  placeBlip(distance, bearing);
  setThreatMode(true);
  showState('alertState');
}

// 依距離與方位，把紅點畫在雷達上（雷達半徑 = 1000m）
function placeBlip(distance, bearing) {
  if (!el.radarBlip) return;
  const radians = (bearing - 90) * Math.PI / 180;   // 0° 朝上（正北）
  const ratio = (distance / 1000) * 50;             // 換算成容器百分比
  el.radarBlip.style.left = (50 + ratio * Math.cos(radians)) + '%';
  el.radarBlip.style.top = (50 + ratio * Math.sin(radians)) + '%';
  if (el.blipLabel) el.blipLabel.textContent = distance + 'm';
}

/* --------------------------------------------------------------------------
   步驟 3：立即清除（一定成功，不會失敗）
   -------------------------------------------------------------------------- */
function startClear() {
  showState('clearingState');
  el.clearBarFill.style.transition = 'none';
  el.clearBarFill.style.width = '0%';

  const steps = ['正在鎖定目標訊號...', '啟動電磁驅離波...', '確認空域淨空...'];
  let step = 0;
  el.clearStepText.textContent = steps[0];

  // 進度條跑滿 clearDuration
  requestAnimationFrame(() => {
    el.clearBarFill.style.transition = 'width ' + CONFIG.clearDuration + 'ms linear';
    el.clearBarFill.style.width = '100%';
  });

  const stepTimer = setInterval(() => {
    step += 1;
    if (step < steps.length) el.clearStepText.textContent = steps[step];
  }, CONFIG.clearDuration / steps.length);

  timer = setTimeout(() => {
    clearInterval(stepTimer);
    setThreatMode(false);          // 畫面還原成全綠安全狀態
    showSafeResult(true);
  }, CONFIG.clearDuration);
}

/* --------------------------------------------------------------------------
   步驟 4：安全結果（一般檢查完 / 清除完成，兩種標題）
   -------------------------------------------------------------------------- */
function showSafeResult(afterClear) {
  el.resultHeadline.textContent = afterClear ? '清除完成：已經趕走了！' : '檢查完畢：非常安全！';
  el.resultMessage.textContent = afterClear
    ? '「無人機已經被防護罩趕走，家裡周圍現在完全淨空，請安心！」'
    : '「家裡周圍非常安全，沒有任何東西在看，請安心！」';
  showState('scanResultState');
}

/* --------------------------------------------------------------------------
   共用小工具
   -------------------------------------------------------------------------- */
function showState(activeId) {
  ['scanningState', 'alertState', 'clearingState', 'scanResultState'].forEach((id) => {
    el[id].classList.toggle('hidden', id !== activeId);
  });
}

// 切換整頁的「警戒 / 安全」外觀
function setThreatMode(on) {
  el.app.classList.toggle('threat-mode', on);
  if (el.radarBlip) el.radarBlip.classList.toggle('hidden', !on);
  Object.keys(THREAT_TEXT).forEach((key) => {
    if (el[key]) el[key].textContent = on ? THREAT_TEXT[key] : SAFE_TEXT[key];
  });
}

function closeModal() {
  clearTimeout(timer);
  el.scanModal.classList.add('hidden');
  if (el.radarSweep) el.radarSweep.classList.remove('fast-sweep');
}
