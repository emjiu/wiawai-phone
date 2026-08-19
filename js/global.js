let contacts = [];
let worldBooks = []; 
let currentContactId = null;
let editingContactId = null;
let editingWbId = null; 
let tempAvatarBase64 = '';
let isWaitingForAi = false;
let currentPasscode = ''; // 锁屏输入的密码记录

document.addEventListener('DOMContentLoaded', () => {
  loadTheme(); 
  loadSettings();
  loadContacts();
  loadWorldBooks();
  renderContacts();
  renderChats();
  renderWorldBooks();
  
  initLockScreen();
});

function initLockScreen() {
  setInterval(updateClock, 1000);
  updateClock();
  
  let savedPasscode = localStorage.getItem('lock_passcode');
  if (savedPasscode) {
      document.getElementById('lsPasscodeTitle').innerText = '输入密码';
  }

  // --- 核心：触摸上滑逻辑 ---
  const lockScreen = document.getElementById('lockScreen');
  let startY = 0;
  let isDragging = false;

  lockScreen.addEventListener('touchstart', (e) => {
    // 如果已经在密码界面了，就不重复触发
    if (lockScreen.classList.contains('show-passcode')) return;
    startY = e.touches[0].clientY;
    isDragging = true;
  });

  lockScreen.addEventListener('touchend', (e) => {
    if (!isDragging) return;
    isDragging = false;
    let endY = e.changedTouches[0].clientY;
    
    // 如果向上滑动超过 50 像素，则触发密码界面
    if (startY - endY > 50) {
        showPasscodeInput();
    }
  });

  // 为了方便在电脑端测试，点击底部的提示条也能触发
  document.getElementById('lockHintBtn').addEventListener('click', showPasscodeInput);
}

function showPasscodeInput() {
  document.getElementById('lockScreen').classList.add('show-passcode');
}

function updateClock() {
  const now = new Date();
  let h = now.getHours().toString().padStart(2, '0');
  let m = now.getMinutes().toString().padStart(2, '0');
  let month = now.getMonth() + 1;
  let date = now.getDate();
  let days = ['日','一','二','三','四','五','六'];
  let day = days[now.getDay()];
  
  const lsTime = document.getElementById('lsTime');
  if(lsTime) {
      lsTime.innerText = `${h}:${m}`;
      document.getElementById('lsDate').innerText = `${month}月${date}日 星期${day}`;
  }
}
