function loadTheme() {
  const savedWallpaper = localStorage.getItem('theme_wallpaper');
  if (savedWallpaper) applyThemeWallpaper(savedWallpaper);
  
  const savedLockWp = localStorage.getItem('theme_lock_wallpaper');
  if (savedLockWp) applyLockWallpaper(savedLockWp);
  
  loadCustomFontFromDB(); 
  
  const savedIcons = JSON.parse(localStorage.getItem('theme_icons') || '{}');
  applyThemeIcons(savedIcons);
}

// 锁屏壁纸功能
function applyLockWallpaper(base64) {
  const lockScreen = document.getElementById('lockScreen');
  const preview = document.getElementById('lockWpPreview');
  const placeholder = document.getElementById('lockWpPlaceholder');
  if (base64) {
    lockScreen.style.background = `url(${base64}) no-repeat center center / cover`;
    if(preview) { preview.src = base64; preview.style.display = 'block'; placeholder.style.display = 'none'; }
  } else {
    lockScreen.style.background = 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)';
    if(preview) { preview.src = ''; preview.style.display = 'none'; placeholder.style.display = 'block'; }
  }
}

function uploadLockWallpaper(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const maxSize = 1080;
      let width = img.width, height = img.height;
      if (width > maxSize || height > maxSize) {
        if (width > height) { height *= maxSize / width; width = maxSize; } 
        else { width *= maxSize / height; height = maxSize; }
      }
      canvas.width = width; canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      const base64 = canvas.toDataURL('image/jpeg', 0.6); 
      
      try {
        localStorage.setItem('theme_lock_wallpaper', base64);
        applyLockWallpaper(base64);
      } catch(err) {
        alert('壁纸尺寸太大导致存储失败，请尝试选择较小的图片。');
      }
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function resetLockWallpaper() {
  localStorage.removeItem('theme_lock_wallpaper');
  applyLockWallpaper(null);
}

// 桌面壁纸功能
function applyThemeWallpaper(base64) {
  const desktop = document.getElementById('desktop');
  const preview = document.getElementById('wallpaperPreview');
  const placeholder = document.getElementById('wallpaperPlaceholder');
  if (base64) {
    desktop.style.background = `url(${base64}) no-repeat center center / cover`;
    if(preview) { preview.src = base64; preview.style.display = 'block'; placeholder.style.display = 'none'; }
  } else {
    desktop.style.background = 'linear-gradient(135deg, #2c3e50 0%, #000000 100%)';
    if(preview) { preview.src = ''; preview.style.display = 'none'; placeholder.style.display = 'block'; }
  }
}

function uploadThemeWallpaper(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const maxSize = 1080;
      let width = img.width, height = img.height;
      if (width > maxSize || height > maxSize) {
        if (width > height) { height *= maxSize / width; width = maxSize; } 
        else { width *= maxSize / height; height = maxSize; }
      }
      canvas.width = width; canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      const base64 = canvas.toDataURL('image/jpeg', 0.6); 
      
      try {
        localStorage.setItem('theme_wallpaper', base64);
        applyThemeWallpaper(base64);
      } catch(err) {
        alert('壁纸尺寸太大导致存储失败，请尝试选择较小的图片。');
      }
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function resetThemeWallpaper() {
  localStorage.removeItem('theme_wallpaper');
  applyThemeWallpaper(null);
}

const DB_NAME = 'WaiWaiDB';
const DB_VERSION = 1;
let currentFontUrl = null;

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('assets')) {
        db.createObjectStore('assets');
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function applyThemeFont(fontBlob) {
  let styleEl = document.getElementById('customFontStyle');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'customFontStyle';
    document.head.appendChild(styleEl);
  }
  
  if (currentFontUrl) {
    URL.revokeObjectURL(currentFontUrl);
    currentFontUrl = null;
  }

  if (fontBlob) {
    currentFontUrl = URL.createObjectURL(fontBlob);
    styleEl.innerHTML = `
      @font-face { font-family: 'WaiWaiCustomFont'; src: url('${currentFontUrl}'); }
      * { font-family: 'WaiWaiCustomFont', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif !important; }
    `;
  } else {
    styleEl.innerHTML = '';
  }
}

async function loadCustomFontFromDB() {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction('assets', 'readonly');
      const store = tx.objectStore('assets');
      const request = store.get('theme_font_file');
      request.onsuccess = () => {
        if (request.result) applyThemeFont(request.result);
        resolve();
      };
    });
  } catch (err) {
    console.error('无法读取字体数据库', err);
  }
}

async function uploadThemeFont(event) {
  const file = event.target.files[0];
  if (!file) return;

  try {
    document.getElementById('fontInput').disabled = true;
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction('assets', 'readwrite');
      const store = tx.objectStore('assets');
      const request = store.put(file, 'theme_font_file');
      request.onsuccess = () => resolve();
      request.onerror = () => reject(tx.error);
    });

    applyThemeFont(file);
    alert('字体更换成功！(支持大文件)');
  } catch (err) {
    alert('保存字体失败！可能是浏览器禁止了本地数据库操作。');
  } finally {
    document.getElementById('fontInput').disabled = false;
    event.target.value = '';
  }
}

async function resetThemeFont() {
  try {
    const db = await openDB();
    await new Promise((resolve) => {
      const tx = db.transaction('assets', 'readwrite');
      const store = tx.objectStore('assets');
      const request = store.delete('theme_font_file');
      request.onsuccess = () => resolve();
    });
  } catch (err) {}
  
  applyThemeFont(null);
  document.getElementById('fontInput').value = '';
}

const defaultApps = [
  { id: 'wechat', emoji: '💬', bg: 'bg-wechat' },
  { id: 'worldbook', emoji: '📖', bg: 'bg-worldbook' },
  { id: 'theme', emoji: '🎨', bg: 'bg-theme' },
  { id: 'settings', emoji: '⚙️', bg: 'bg-settings' }
];

function applyThemeIcons(iconsObj) {
  defaultApps.forEach(app => {
    const deskIcon = document.getElementById(`desk-icon-${app.id}`);
    const editIcon = document.getElementById(`edit-icon-${app.id}`);
    
    if (iconsObj[app.id]) {
      const imgHtml = `<img src="${iconsObj[app.id]}" style="width:100%; height:100%; object-fit:cover; border-radius:14px;">`;
      if(deskIcon) { deskIcon.innerHTML = imgHtml; deskIcon.style.background = 'transparent'; }
      if(editIcon) { editIcon.innerHTML = imgHtml; editIcon.style.background = 'transparent'; }
    } else {
      if(deskIcon) { deskIcon.innerHTML = app.emoji; deskIcon.style.background = ''; deskIcon.className = `icon ${app.bg}`; }
      if(editIcon) { editIcon.innerHTML = app.emoji; editIcon.style.background = ''; editIcon.className = `icon-preview ${app.bg}`; }
    }
  });
}

function uploadThemeIcon(appId, event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = 120; canvas.height = 120; 
      ctx.drawImage(img, 0, 0, 120, 120);
      const base64 = canvas.toDataURL('image/png', 0.9);
      
      let icons = JSON.parse(localStorage.getItem('theme_icons') || '{}');
      icons[appId] = base64;
      try {
        localStorage.setItem('theme_icons', JSON.stringify(icons));
        applyThemeIcons(icons);
      } catch(err) {
        alert('图标存储失败');
      }
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function resetThemeIcons() {
  if(confirm('确定要恢复所有应用的默认图标吗？')) {
    localStorage.removeItem('theme_icons');
    applyThemeIcons({});
  }
}
