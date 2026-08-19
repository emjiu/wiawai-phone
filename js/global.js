let contacts = [];
let worldBooks = []; 
let currentContactId = null;
let editingContactId = null;
let editingWbId = null; 
let tempAvatarBase64 = '';
let isWaitingForAi = false;
let currentPasscode = ''; 

// === 核心修改：等待异步文件加载完再点亮屏幕 ===
document.addEventListener('DOMContentLoaded', async () => {
  // 1. 马上计算时间并渲染，以免时间区域空白
  initLockScreen();
  
  // 2. 加载基础数据
  loadSettings();
  loadContacts();
  loadWorldBooks();
  renderContacts();
  renderChats();
  renderWorldBooks();
  
  // 3. 等待大文件（如字体）从本地数据库读取并渲染完成
  await loadTheme(); 
  
  // 4. 一切准备就绪，像手机开机一样淡入显示页面
  document.getElementById('app').style.opacity = '1';
});

function initLockScreen() {
  updateClock();
  setInterval(updateClock, 1000);
  
  let savedPasscode = localStorage.getItem('lock_passcode');
  if (savedPasscode) {
      document.getElementById('lsPasscodeTitle').innerText = '输入密码';
  }

  const lockScreen = document.getElementById('lockScreen');
  let startY = 0;
  let isDragging = false;

  lockScreen.addEventListener('touchstart', (e) => {
    if (lockScreen.classList.contains('show-passcode')) return;
    startY = e.touches[0].clientY;
    isDragging = true;
  });

  lockScreen.addEventListener('touchend', (e) => {
    if (!isDragging) return;
    isDragging = false;
    let endY = e.changedTouches[0].clientY;
    if (startY - endY > 50) {
        showPasscodeInput();
    }
  });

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
