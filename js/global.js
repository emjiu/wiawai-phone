let contacts = [];
let worldBooks = []; 
let currentContactId = null;
let editingContactId = null;
let editingWbId = null; 
let tempAvatarBase64 = '';
let isWaitingForAi = false;

// 锁屏状态
let currentPasscode = '';

document.addEventListener('DOMContentLoaded', () => {
  loadTheme(); 
  loadSettings();
  loadContacts();
  loadWorldBooks();
  renderContacts();
  renderChats();
  renderWorldBooks();
  
  // 初始化锁屏
  initLockScreen();
});

// 初始化时钟和锁屏文字
function initLockScreen() {
  setInterval(updateClock, 1000);
  updateClock();
  let savedPasscode = localStorage.getItem('lock_passcode');
  if (savedPasscode) {
      document.getElementById('lsPasscodeTitle').innerText = '输入密码';
  }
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
