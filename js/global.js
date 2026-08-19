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

let aiMomentsConfig = {
    interval: 60, 
    allowedBots: [], 
    blockedCommenters: [] 
};

// === 核心修改：双重 requestAnimationFrame 确保所有图片渲染上屏后再显示页面 ===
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
  
  // 等待字体和壁纸从 IndexedDB 异步加载
  await loadTheme(); 
  
  // 使用 requestAnimationFrame 等待浏览器完成前一帧的重绘
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
        const app = document.getElementById('app');
        const bootScreen = document.getElementById('bootBlackScreen');
        
        // 瞬间让页面变为不透明（内容已经准备好）
        app.style.opacity = '1';
        
        // 让顶层的纯黑遮罩开始平滑淡出，就像点亮屏幕
        if(bootScreen) {
          bootScreen.style.opacity = '0';
          // 动画结束后，把遮罩从页面中彻底移除，防止影响点击
          setTimeout(() => { bootScreen.style.display = 'none'; }, 600);
        }
    });
  });
  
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
