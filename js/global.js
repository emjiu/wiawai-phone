let contacts = [];
let worldBooks = []; 
let currentContactId = null;
let editingContactId = null;
let editingWbId = null; 
let tempAvatarBase64 = '';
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

// === 核心新增：通知队列管理器与后台进程集 ===
window.generatingContacts = new Set(); // 允许多个 AI 同时在后台生成消息
let notifications = [];

document.addEventListener('DOMContentLoaded', async () => {
  loadNotifications();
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
  
  setTimeout(() => {
    const app = document.getElementById('app');
    const bootScreen = document.getElementById('bootBlackScreen');
    app.style.opacity = '1';
    if(bootScreen) {
      bootScreen.style.opacity = '0';
      setTimeout(() => { bootScreen.style.display = 'none'; }, 250);
    }
  }, 50);
  
  setInterval(aiMomentsCronJob, 20000); 
});

// === 通知渲染与持久化 ===
function loadNotifications() {
    const data = localStorage.getItem('wechat_notifications');
    if (data) notifications = JSON.parse(data);
    renderNotifications();
}

function pushNotification(title, body, avatarBase64) {
    notifications.unshift({id: Date.now(), title, body, avatar: avatarBase64, time: Date.now()});
    if(notifications.length > 50) notifications.pop(); // 最多存50条
    localStorage.setItem('wechat_notifications', JSON.stringify(notifications));
    renderNotifications();
}

function renderNotifications() {
    const list = document.getElementById('notificationList');
    if(!list) return;
    list.innerHTML = '';
    
    // 只取最新的 10 条展示在锁屏上
    notifications.slice(0, 10).forEach(n => {
        let ava = n.avatar ? `<img src="${n.avatar}" style="width:100%;height:100%;object-fit:cover;">` : `<div style="width:100%;height:100%;background:#000;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:bold;">${n.title.charAt(0)}</div>`;
        list.innerHTML += `
            <div class="notification-item">
                <div class="notif-icon">${ava}</div>
                <div class="notif-content">
                    <div class="notif-header"><span class="notif-title">${n.title}</span><span class="notif-time">刚刚</span></div>
                    <div class="notif-desc">${n.body}</div>
                </div>
            </div>
        `;
    });
}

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
    
    // 向上滑动
    if (startY - endY > 50) {
        // === 核心逻辑：如果在通知中心模式下拉（免密），直接上滑退回桌面 ===
        if (lockScreen.classList.contains('nc-mode')) {
            lockScreen.classList.add('unlocked');
            lockScreen.classList.remove('nc-mode');
        } else {
            // 普通锁屏，要求输密码
            showPasscodeInput();
        }
    }
  });
  
  document.getElementById('lockHintBtn').addEventListener('click', () => {
      if (lockScreen.classList.contains('nc-mode')) {
          lockScreen.classList.add('unlocked');
          lockScreen.classList.remove('nc-mode');
      } else {
          showPasscodeInput();
      }
  });

  // === 核心新增：桌面顶部下拉，呼出通知中心 ===
  const ncTrigger = document.getElementById('ncTrigger');
  let ncStartY = 0, isNcDragging = false;
  ncTrigger.addEventListener('touchstart', (e) => {
      ncStartY = e.touches[0].clientY;
      isNcDragging = true;
  });
  
  window.addEventListener('touchend', (e) => {
      if(!isNcDragging) return;
      isNcDragging = false;
      let endY = e.changedTouches[0].clientY;
      // 下拉超过 40 像素，激活下拉通知中心
      if(endY - ncStartY > 40) {
          lockScreen.classList.remove('unlocked');
          lockScreen.classList.remove('show-passcode');
          lockScreen.classList.add('nc-mode');
          renderNotifications();
      }
  });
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
