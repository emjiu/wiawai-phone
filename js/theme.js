// === 主题加载 ===
async function loadTheme() {
  const savedWallpaper = localStorage.getItem('theme_wallpaper');
  if (savedWallpaper) applyThemeWallpaper(savedWallpaper);

  const savedLockWp = localStorage.getItem('theme_lock_wallpaper');
  if (savedLockWp) applyLockWallpaper(savedLockWp);

  // 读取自定义字体
  await loadCustomFontFromDB();

  // 读取自定义图标
  const savedIcons = JSON.parse(
    localStorage.getItem('theme_icons') || '{}'
  );
  applyThemeIcons(savedIcons);

  // === 新增：加载全局美化设置 ===
  loadGlobalAppearance();
}
  
  // 等待 IndexedDB 数据库完成字体的读取
  await loadCustomFontFromDB(); 
  
  const savedIcons = JSON.parse(localStorage.getItem('theme_icons') || '{}');
  applyThemeIcons(savedIcons);
}

function applyLockWallpaper(base64) {
  const lockBg = document.getElementById('lockBg');
  const preview = document.getElementById('lockWpPreview');
  const placeholder = document.getElementById('lockWpPlaceholder');
  if (base64) {
    lockBg.style.background = `url(${base64})`;
    if(preview) { preview.src = base64; preview.style.display = 'block'; placeholder.style.display = 'none'; }
  } else {
    lockBg.style.background = 'linear-gradient(135deg, #2c3e50 0%, #000000 100%)';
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

function applyThemeWallpaper(base64) {
  const desktop = document.getElementById('desktop');
  const preview = document.getElementById('wallpaperPreview');
  const placeholder = document.getElementById('wallpaperPlaceholder');
  if (base64) {
    desktop.style.background = `url(${base64}) no-repeat center center / cover`;
    if(preview) { preview.src = base64; preview.style.display = 'block'; placeholder.style.display = 'none'; }
  } else {
    desktop.style.background = 'linear-gradient(135deg, #222222 0%, #000000 100%)';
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
  
  const fontNameHint = document.getElementById('currentFontName');
  
  if (fontBlob) {
    currentFontUrl = URL.createObjectURL(fontBlob);
    styleEl.innerHTML = `
      @font-face { font-family: 'WaiWaiCustomFont'; src: url('${currentFontUrl}'); }
      * { font-family: 'WaiWaiCustomFont', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif !important; }
    `;
    let savedFontName = localStorage.getItem('theme_font_name');
    if (fontNameHint && savedFontName) {
        fontNameHint.innerHTML = `当前字体: <strong style="color:#000;">${savedFontName}</strong>`;
    }
  } else {
    styleEl.innerHTML = '';
    if (fontNameHint) fontNameHint.innerHTML = `当前字体: 默认系统字体`;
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
      // 添加容错：即使发生错误也解开阻塞，让屏幕亮起
      request.onerror = () => resolve(); 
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
    
    localStorage.setItem('theme_font_name', file.name);
    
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
  
  localStorage.removeItem('theme_font_name');
  applyThemeFont(null);
  document.getElementById('fontInput').value = '';
}

const defaultApps = [
  { 
    id: 'wechat', bg: 'bg-wechat', 
    svg: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>` 
  },
  { 
    id: 'worldbook', bg: 'bg-worldbook', 
    svg: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>` 
  },
  { 
    id: 'theme', bg: 'bg-theme', 
    svg: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="white"/><circle cx="17.5" cy="10.5" r=".5" fill="white"/><circle cx="8.5" cy="7.5" r=".5" fill="white"/><circle cx="6.5" cy="12.5" r=".5" fill="white"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>` 
  },
  { 
    id: 'settings', bg: 'bg-settings', 
    svg: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>` 
  }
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
      if(deskIcon) { deskIcon.innerHTML = app.svg; deskIcon.style.background = ''; deskIcon.className = `icon ${app.bg}`; }
      if(editIcon) { editIcon.innerHTML = app.svg; editIcon.style.background = ''; editIcon.className = `icon-preview ${app.bg}`; }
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

/* =========================================
   OnceTalk 全局美化设置
========================================= */

// 默认颜色
const GLOBAL_THEME_DEFAULTS = {
  clockColor: '#FFFFFF',
  iconColor: '#FFFFFF',
  showAppNames: true
};

// 读取全局美化设置
function loadGlobalAppearance() {
  const clockColor =
    localStorage.getItem('theme_clock_color') ||
    GLOBAL_THEME_DEFAULTS.clockColor;

  const iconColor =
    localStorage.getItem('theme_icon_color') ||
    GLOBAL_THEME_DEFAULTS.iconColor;

  const showAppNames =
    localStorage.getItem('theme_show_app_names') !== 'false';

  applyLockClockColor(clockColor);
  applyDesktopIconColor(iconColor);
  applyAppNameVisibility(showAppNames);

  // 同步颜色选择器
  const clockPicker = document.getElementById('lockClockColorPicker');
  const iconPicker = document.getElementById('desktopIconColorPicker');

  if (clockPicker) clockPicker.value = clockColor;
  if (iconPicker) iconPicker.value = iconColor;

  const nameToggle = document.getElementById('appNameToggle');
  if (nameToggle) nameToggle.checked = showAppNames;
}


/* =========================================
   1. 锁屏时钟颜色
========================================= */

function applyLockClockColor(color) {
  if (!color) return;

  document.documentElement.style.setProperty(
    '--lock-clock-color',
    color
  );

  const selectors = [
    '#lockTime',
    '#lockClock',
    '#lockScreenTime',
    '.lock-time',
    '.lock-clock',
    '.lockscreen-time'
  ];

  document.querySelectorAll(selectors.join(',')).forEach(el => {
    el.style.color = color;
  });
}

function updateLockClockColor(color) {
  if (!color) return;

  localStorage.setItem('theme_clock_color', color);
  applyLockClockColor(color);
}


/* =========================================
   2. 桌面图标颜色
   App 名称颜色自动跟随图标颜色
========================================= */

function applyDesktopIconColor(color) {
  if (!color) return;

  document.documentElement.style.setProperty(
    '--desktop-icon-color',
    color
  );

  document.documentElement.style.setProperty(
    '--desktop-app-name-color',
    color
  );

  // 只修改默认图标底色，不覆盖用户上传的图片图标
  document.querySelectorAll('.app-icon .icon').forEach(icon => {
    if (!icon.querySelector('img')) {
      icon.style.backgroundColor = color;
    }
  });

  // 兼容桌面图标使用 desk-icon-xxx 的结构
  if (typeof defaultApps !== 'undefined') {
    defaultApps.forEach(app => {
      const icon = document.getElementById(`desk-icon-${app.id}`);

      if (icon && !icon.querySelector('img')) {
        icon.style.backgroundColor = color;
      }
    });
  }

  // App 名称颜色跟随图标颜色
  applyDesktopAppNameColor(color);
}

function applyDesktopAppNameColor(color) {
  const selectors = [
    '.app-icon .app-name',
    '.app-icon .app-label',
    '.app-icon .icon-name',
    '.app-icon .app-title',
    '.app-icon > span:last-child'
  ];

  document.querySelectorAll(selectors.join(',')).forEach(el => {
    el.style.color = color;
  });
}

function updateDesktopIconColor(color) {
  if (!color) return;

  localStorage.setItem('theme_icon_color', color);
  applyDesktopIconColor(color);
}


/* =========================================
   3. App 名称显示 / 隐藏
========================================= */

function applyAppNameVisibility(show) {
  const desktop = document.getElementById('desktop');

  if (desktop) {
    desktop.classList.toggle('hide-app-names', !show);
    desktop.dataset.appNamesHidden = show ? 'false' : 'true';
  }

  const selectors = [
    '.app-icon .app-name',
    '.app-icon .app-label',
    '.app-icon .icon-name',
    '.app-icon .app-title',
    '.app-icon > span:last-child'
  ];

  document.querySelectorAll(selectors.join(',')).forEach(el => {
    el.style.display = show ? '' : 'none';
  });

  const toggle = document.getElementById('appNameToggle');
  if (toggle) toggle.checked = show;
}

function updateAppNameVisibility(show) {
  const enabled = Boolean(show);

  localStorage.setItem(
    'theme_show_app_names',
    enabled ? 'true' : 'false'
  );

  applyAppNameVisibility(enabled);
}


/* =========================================
   4. 恢复全局美化默认设置
========================================= */

function resetGlobalAppearance() {
  if (!confirm('确定恢复全局美化的默认设置吗？')) {
    return;
  }

  localStorage.removeItem('theme_clock_color');
  localStorage.removeItem('theme_icon_color');
  localStorage.removeItem('theme_show_app_names');

  loadGlobalAppearance();
}
