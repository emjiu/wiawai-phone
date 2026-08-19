let contacts = [];
let worldBooks = []; 
let currentContactId = null;
let editingContactId = null;
let editingWbId = null; 
let tempAvatarBase64 = '';
let isWaitingForAi = false;
let currentPasscode = ''; 

let myProfile = { name: '我', wechatId: '未设置', signature: '这个人很懒，什么都没写...', avatar: '' };
let tempMyAvatarBase64 = ''; 

let momentsData = [];
let momentsCoverBase64 = '';
let tempMomentImgBase64 = '';

// === 核心修改：新增禁止评论名单 blockedCommenters ===
let aiMomentsConfig = {
    interval: 60, 
    replyDelay: 5, 
    allowedBots: [], 
    blockedCommenters: [] 
};

document.addEventListener('DOMContentLoaded', async () => {
  initLockScreen();
  loadSettings();
  loadContacts();
  loadWorldBooks();
  loadMyProfile();
  
  loadMoments();
  loadMomentsConfig(); 
  
  renderContacts();
  renderChats();
  renderWorldBooks();
  await loadTheme(); 
  document.getElementById('app').style.opacity = '1';
  
  setInterval(aiMomentsCronJob, 20000); 
});

function initLockScreen() {
  updateClock();
  setInterval(updateClock, 1000);
  let savedPasscode = localStorage.getItem('lock_passcode');
  if (savedPasscode) document.getElementById('lsPasscodeTitle').innerText = '输入密码';

  const lockScreen = document.getElementById('lockScreen');
  let startY = 0, isDragging = false;

  lockScreen.addEventListener('touchstart', (e) => {
    if (lockScreen.classList.contains('show-passcode')) return;
    startY = e.touches[0].clientY;
    isDragging = true;
  });
  lockScreen.addEventListener('touchend', (e) => {
    if (!isDragging) return;
    isDragging = false;
    let endY = e.changedTouches[0].clientY;
    if (startY - endY > 50) showPasscodeInput();
  });
  document.getElementById('lockHintBtn').addEventListener('click', showPasscodeInput);
}

function showPasscodeInput() { document.getElementById('lockScreen').classList.add('show-passcode'); }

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
