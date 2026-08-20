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
  // === 核心修复：安全解除黑屏的函数 ===
  const turnOnScreen = () => {
    const app = document.getElementById('app');
    const bootScreen = document.getElementById('bootBlackScreen');
    if (app) app.style.opacity = '1';
    if (bootScreen && bootScreen.style.display !== 'none') {
      bootScreen.style.opacity = '0';
      setTimeout(() => { bootScreen.style.display = 'none'; }, 250);
    }
  };

  // 兜底安全锁：无论发生什么严重的阻断错误，1.5秒后强制撕掉黑幕，绝对防卡死！
  const safeTimer = setTimeout(turnOnScreen, 1500);

  try {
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
    
    // 给数据库加载加一个“超时器”，最多只等 1 秒，不等了直接亮屏
    await Promise.race([
        loadTheme(),
        new Promise(resolve => setTimeout(resolve, 1000))
    ]);
    
  } catch (error) {
    console.error("启动时发生异常，但不影响亮屏:", error);
  } finally {
    // 正常执行完毕，清除兜底锁，平滑亮屏
    clearTimeout(safeTimer);
    setTimeout(turnOnScreen, 50);
  }
  
  setInterval(aiMomentsCronJob, 20000); 
});

// === 通知管理与堆叠渲染 ===
function loadNotifications() {
    const data = localStorage.getItem('wechat_notifications');
    if (data) notifications = JSON.parse(data);
    renderNotifications();
}

function pushNotification(title, body, avatarBase64, contactId) {
    notifications.unshift({id: Date.now(), title, body, avatar: avatarBase64, contactId: contactId, time: Date.now()});
    if(notifications.length > 50) notifications.pop(); 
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
    
    notifications.slice(0, 10).forEach(n => {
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

function initLockScreen() {
  updateClock();
  setInterval(updateClock, 1000);
  let savedPasscode = localStorage.getItem('lock_passcode');
  if (savedPasscode) document.getElementById('lsPasscodeTitle').innerText = '输入密码';

  const lockScreen = document.getElementById('lockScreen');
  const lockMain = document.getElementById('lockMain');
  let lsStartY = 0, lsDragging = false;

  lockScreen.addEventListener('touchstart', (e) => {
    if (e.target.closest('.notification-item-wrapper')) return; 
    if (lockScreen.classList.contains('show-passcode')) return;
    
    lsStartY = e.touches[0].clientY;
    lsDragging = true;
    
    if (lockScreen.classList.contains('nc-mode')) {
        lockScreen.style.transition = 'none';
    } else {
        lockMain.style.transition = 'none';
    }
  });
  
  lockScreen.addEventListener('touchmove', (e) => {
    if (!lsDragging) return;
    let dy = e.touches[0].clientY - lsStartY;
    
    if (lockScreen.classList.contains('nc-mode')) {
        if (dy < 0) { 
            let percentage = (dy / window.innerHeight) * 100;
            lockScreen.style.transform = `translateY(${percentage}%)`;
        }
    } else {
        if (dy < 0) {
            lockMain.style.transform = `translateY(${dy}px)`;
        }
    }
  });

  lockScreen.addEventListener('touchend', (e) => {
    if (!lsDragging) return;
    lsDragging = false;
    let dy = e.changedTouches[0].clientY - lsStartY;
    
    if (lockScreen.classList.contains('nc-mode')) {
        lockScreen.style.transition = 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)';
        if (dy < -60) {
            lockScreen.style.transform = `translateY(-100%)`;
            setTimeout(() => { 
                lockScreen.classList.add('unlocked');
                lockScreen.classList.remove('nc-mode');
                lockScreen.style.transform = ''; 
            }, 500);
        } else {
            lockScreen.style.transform = 'translateY(0%)';
            setTimeout(() => { lockScreen.style.transform = ''; }, 500);
        }
    } else {
        lockMain.style.transition = 'opacity 0.3s ease, transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)';
        if (dy < -60) {
            lockMain.style.transform = ''; 
            showPasscodeInput();
        } else {
            lockMain.style.transform = ''; 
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
