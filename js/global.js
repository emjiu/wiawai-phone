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
let aiMomentsConfig = { interval: 60, allowedBots: [], blockedCommenters: [] };

window.generatingContacts = new Set(); 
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

function loadNotifications() {
    const data = localStorage.getItem('wechat_notifications');
    if (data) notifications = JSON.parse(data);
    renderNotifications();
}

function pushNotification(title, body, avatarBase64, contactId) {
    notifications.push({id: Date.now(), title, body, avatar: avatarBase64, contactId: contactId, time: Date.now()});
    if(notifications.length > 50) notifications.shift(); 
    localStorage.setItem('wechat_notifications', JSON.stringify(notifications));
    renderNotifications();
}

function deleteNotification(id) {
    notifications = notifications.filter(n => n.id !== id);
    localStorage.setItem('wechat_notifications', JSON.stringify(notifications));
    renderNotifications();
}

function openChatFromNotification(contactId) {
    const lockScreen = document.getElementById('lockScreen');
    lockScreen.style.transition = 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)';
    lockScreen.style.transform = 'translateY(-100%)';
    setTimeout(() => {
        lockScreen.classList.add('unlocked');
        lockScreen.classList.remove('nc-mode');
        lockScreen.style.transform = '';
        openChatRoom(contactId);
    }, 400); 
}

function renderNotifications() {
    const list = document.getElementById('notificationList');
    if(!list) return;
    list.innerHTML = '';
    
    const recentNotifs = notifications.slice(-10);
    
    recentNotifs.forEach(n => {
        let ava = n.avatar ? `<img src="${n.avatar}" style="width:100%;height:100%;object-fit:cover;">` : `<div style="width:100%;height:100%;background:#000;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:bold;">${n.title.charAt(0)}</div>`;
        
        const wrapper = document.createElement('div');
        wrapper.className = 'notification-item-wrapper';
        wrapper.id = `notif_${n.id}`;
        
        wrapper.innerHTML = `
            <div class="notif-delete-bg">删除</div>
            <div class="notification-item">
                <div class="notif-icon">${ava}</div>
                <div class="notif-content">
                    <div class="notif-header"><span class="notif-title">${n.title}</span><span class="notif-time">刚刚</span></div>
                    <div class="notif-desc">${n.body}</div>
                </div>
            </div>
        `;
        
        const itemObj = wrapper.querySelector('.notification-item');
        let startX = 0, currentX = 0;
        
        itemObj.addEventListener('touchstart', e => {
            startX = e.touches[0].clientX;
            currentX = 0;
        });
        
        itemObj.addEventListener('touchmove', e => {
            if (!list.classList.contains('expanded')) return;
            currentX = e.touches[0].clientX - startX;
            if (currentX < 0) {
                itemObj.style.transform = `translateX(${currentX}px)`;
                e.preventDefault(); 
            }
        });
        
        itemObj.addEventListener('touchend', e => {
            if (!list.classList.contains('expanded')) {
                if (Math.abs(currentX) < 10) list.classList.add('expanded');
                return;
            }
            if (currentX < -60) {
                itemObj.style.transform = `translateX(-100%)`;
                setTimeout(() => deleteNotification(n.id), 300);
            } else {
                itemObj.style.transform = `translateX(0)`;
                if (currentX > -10 && n.contactId) openChatFromNotification(n.contactId);
            }
            currentX = 0;
        });
        
        list.appendChild(wrapper);
    });
}


// === 核心修复：完美的锁屏与通知中心复合物理交互 ===
function initLockScreen() {
  updateClock();
  setInterval(updateClock, 1000);
  let savedPasscode = localStorage.getItem('lock_passcode');
  if (savedPasscode) document.getElementById('lsPasscodeTitle').innerText = '输入密码';

  const lockScreen = document.getElementById('lockScreen');
  const lockMain = document.getElementById('lockMain'); // 这是放时间的那一层
  
  let lsStartY = 0;
  let lsDragging = false;

  lockScreen.addEventListener('touchstart', (e) => {
    // 忽略通知卡片上的滑动
    if (e.target.closest('.notification-item-wrapper')) return; 
    
    // 如果已经在输入密码的界面，就不处理了
    if (lockScreen.classList.contains('show-passcode')) return;
    
    lsStartY = e.touches[0].clientY;
    lsDragging = true;
    
    // 关掉过渡动画，让手势无缝跟随
    lockScreen.style.transition = 'none';
    lockMain.style.transition = 'none';
  });
  
  lockScreen.addEventListener('touchmove', (e) => {
    if (!lsDragging) return;
    let dy = e.touches[0].clientY - lsStartY;

    if (lockScreen.classList.contains('nc-mode')) {
        // === 场景 1：通知中心模式 (下滑打开时的状态) ===
        // 只能往上推，把通知中心推回去隐藏
        if (dy < 0) { 
            let percentage = (dy / window.innerHeight) * 100;
            lockScreen.style.transform = `translateY(${percentage}%)`;
        }
    } else {
        // === 场景 2：初始锁屏模式 ===
        // 只能往上推，将时间层往上顶，漏出底下的密码键盘
        if (dy < 0) {
            // 给拖拽加点阻尼感，防止滑得太快
            let pushUp = dy * 0.8; 
            lockMain.style.transform = `translateY(${pushUp}px)`;
            lockMain.style.opacity = 1 + (pushUp / 400); // 往上推时渐渐变透明
        }
    }
  });

  lockScreen.addEventListener('touchend', (e) => {
    if (!lsDragging) return;
    lsDragging = false;
    let dy = e.changedTouches[0].clientY - lsStartY;
    
    // 手指松开时，恢复过渡动画
    lockScreen.style.transition = 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)';
    lockMain.style.transition = 'opacity 0.3s ease, transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)';
    
    if (lockScreen.classList.contains('nc-mode')) {
        // 通知中心模式：只要往上划了超过 60 像素，就彻底收起，退回桌面
        if (dy < -60) {
            lockScreen.style.transform = `translateY(-100%)`;
            setTimeout(() => { 
                lockScreen.classList.add('unlocked');
                lockScreen.classList.remove('nc-mode');
                lockScreen.style.transform = ''; 
            }, 500);
        } else {
            // 没划够力度，弹回全屏
            lockScreen.style.transform = 'translateY(0%)';
            setTimeout(() => { lockScreen.style.transform = ''; }, 500);
        }
    } else {
        // 锁屏模式：只要往上划了超过 40 像素，就触发进入密码界面
        if (dy < -40) {
            lockMain.style.transform = ''; // 清除拖拽痕迹
            lockMain.style.opacity = '';
            showPasscodeInput();
        } else {
            // 没划够力度，弹回原状
            lockMain.style.transform = 'translateY(0)';
            lockMain.style.opacity = '1';
            setTimeout(() => { 
                lockMain.style.transform = ''; 
                lockMain.style.opacity = ''; 
            }, 400);
        }
    }
  });

  // 兜底逻辑：为了防止手残没划出来，点击底部的文字也能直接唤出密码盘
  document.getElementById('lockHintBtn').addEventListener('click', () => {
      if (lockScreen.classList.contains('nc-mode')) {
          lockScreen.style.transition = 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)';
          lockScreen.style.transform = `translateY(-100%)`;
          setTimeout(() => {
             lockScreen.classList.add('unlocked');
             lockScreen.classList.remove('nc-mode');
             lockScreen.style.transform = '';
          }, 500);
      } else {
          showPasscodeInput();
      }
  });

  // 桌面顶部隐形下拉感应区
  const ncTrigger = document.getElementById('ncTrigger');
  let ncStartY = 0, isNcDragging = false;
  
  ncTrigger.addEventListener('touchstart', (e) => {
      ncStartY = e.touches[0].clientY;
      isNcDragging = true;
      lockScreen.style.transition = 'none';
      lockScreen.classList.remove('unlocked');
      lockScreen.classList.add('nc-mode');
      lockScreen.style.transform = `translateY(-100%)`;
      renderNotifications();
  });
  
  window.addEventListener('touchmove', (e) => {
      if(!isNcDragging) return;
      let dy = e.touches[0].clientY - ncStartY;
      if (dy > 0) {
          e.preventDefault(); 
          let percentage = -100 + (dy / window.innerHeight * 100);
          if (percentage > 0) percentage = 0;
          lockScreen.style.transform = `translateY(${percentage}%)`;
      }
  }, {passive: false}); 
  
  window.addEventListener('touchend', (e) => {
      if(!isNcDragging) return;
      isNcDragging = false;
      let dy = e.changedTouches[0].clientY - ncStartY;
      lockScreen.style.transition = 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)';
      
      if(dy > window.innerHeight * 0.2) { 
          lockScreen.style.transform = `translateY(0%)`;
          setTimeout(() => { lockScreen.style.transform = ''; }, 500);
      } else {
          lockScreen.style.transform = `translateY(-100%)`;
          setTimeout(() => { 
              lockScreen.classList.add('unlocked');
              lockScreen.classList.remove('nc-mode');
              lockScreen.style.transform = ''; 
          }, 500);
      }
  });
  
  // 点空白处收起通知堆叠
  document.getElementById('lockMain').addEventListener('click', (e) => {
      if (e.target.closest('.notification-item-wrapper')) return;
      const list = document.getElementById('notificationList');
      if (list && list.classList.contains('expanded')) {
          list.classList.remove('expanded');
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
