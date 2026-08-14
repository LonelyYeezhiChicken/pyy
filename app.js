/**
 * 住家防空安全監控系統
 * 隱私保護版：無需真實經緯度或住家地址，完全保障隱私
 */

// 畫面顯示名稱（如需自訂名稱，修改這裡即可）
const CONFIG = {
  homeName: '自宅全天候防護網',     // 頂部顯示名稱
  centerLabel: '自宅防護中心',      // 雷達中心文字
};

document.addEventListener('DOMContentLoaded', () => {
  updateDisplay();
  initScanButton();
});

function updateDisplay() {
  const topDisplay = document.getElementById('homeLocationDisplay');
  const centerLabel = document.getElementById('centerHomeLabel');
  if (topDisplay) topDisplay.textContent = CONFIG.homeName;
  if (centerLabel) centerLabel.textContent = CONFIG.centerLabel;
}

// 立即檢查空域安全 (安撫按鈕互動)
function initScanButton() {
  const btnScan = document.getElementById('btnDeepScan');
  const modal = document.getElementById('scanModal');
  const scanningState = document.getElementById('scanningState');
  const scanResultState = document.getElementById('scanResultState');
  const btnCloseModal = document.getElementById('btnCloseModal');
  const radarSweep = document.getElementById('radarSweep');

  if (!btnScan || !modal) return;

  btnScan.addEventListener('click', () => {
    modal.classList.remove('hidden');
    scanningState.classList.remove('hidden');
    scanResultState.classList.add('hidden');

    // 雷達加速旋轉
    if (radarSweep) radarSweep.classList.add('fast-sweep');

    // 1.8 秒後直接顯示安全確認
    setTimeout(() => {
      scanningState.classList.add('hidden');
      scanResultState.classList.remove('hidden');
    }, 1800);
  });

  // 關閉視窗
  btnCloseModal.addEventListener('click', () => {
    modal.classList.add('hidden');
    if (radarSweep) radarSweep.classList.remove('fast-sweep');
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal && !scanResultState.classList.contains('hidden')) {
      modal.classList.add('hidden');
      if (radarSweep) radarSweep.classList.remove('fast-sweep');
    }
  });
}
