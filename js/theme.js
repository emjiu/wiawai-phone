
/* =========================================
   OnceTalk 主题系统
   修复版：壁纸、字体、图标、全局美化
========================================= */


/* =========================================
   一、默认应用图标
========================================= */

const defaultApps = [
  {
    id: 'wechat',
    bg: 'bg-wechat',
    svg: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`
  },
  {
    id: 'worldbook',
    bg: 'bg-worldbook',
    svg: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`
  },
  {
    id: 'theme',
    bg: 'bg-theme',
    svg: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="white"/><circle cx="17.5" cy="10.5" r=".5" fill="white"/><circle cx="8.5" cy="7.5" r=".5" fill="white"/><circle cx="6.5" cy="12.5" r=".5" fill="white"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`
  },
  {
    id: 'settings',
    bg: 'bg-settings',
    svg: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>`
  }
];


/* =========================================
   二、主题加载
========================================= */

async function loadTheme() {
  // 桌面壁纸
  try {
    const savedWallpaper = localStorage.getItem('theme_wallpaper');
    applyThemeWallpaper(savedWallpaper || null);
  } catch (err) {
    console.error('读取桌面壁纸失败', err);
  }

  // 锁屏壁纸
  try {
    const savedLockWp = localStorage.getItem('theme_lock_wallpaper');
    applyLockWallpaper(savedLockWp || null);
  } catch (err) {
    console.error('读取锁屏壁纸失败', err);
  }

  // 自定义字体
  await loadCustomFontFromDB();

  // 自定义图标
  try {
    const savedIcons = JSON.parse(
      localStorage.getItem('theme_icons') || '{}'
    );
    applyThemeIcons(savedIcons);
  } catch (err) {
    console.error('读取自定义图标失败', err);
    applyThemeIcons({});
  }

  // 全局美化
  loadGlobalAppearance();
}


/* =========================================
   三、锁屏壁纸
========================================= */

function applyLockWallpaper(base64) {
  const lockBg = document.getElementById('lockBg');
  const preview = document.getElementById('lockWpPreview');
  const placeholder = document.getElementById('lockWpPlaceholder');

  if (lockBg) {
    if (base64) {
      lockBg.style.backgroundImage = `url("${base64}")`;
      lockBg.style.backgroundRepeat = 'no-repeat';
      lockBg.style.backgroundPosition = 'center center';
      lockBg.style.backgroundSize = 'cover';
    } else {
      lockBg.style.backgroundImage =
        'linear-gradient(135deg, #2c3e50 0%, #000000 100%)';
      lockBg.style.backgroundRepeat = '';
      lockBg.style.backgroundPosition = '';
      lockBg.style.backgroundSize = '';
    }
  }

  if (preview && placeholder) {
    if (base64) {
      preview.src = base64;
      preview.style.display = 'block';
      placeholder.style.display = 'none';
    } else {
      preview.src = '';
      preview.style.display = 'none';
      placeholder.style.display = 'block';
    }
  }
}


function uploadLockWallpaper(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    alert('请选择图片文件。');
    event.target.value = '';
    return;
  }

  const reader = new FileReader();

  reader.onload = (e) => {
    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      const maxSize = 1080;
      let width = img.width;
      let height = img.height;

      if (width > maxSize || height > maxSize) {
        const ratio = Math.min(
          maxSize / width,
          maxSize / height
        );

        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);

      const base64 = canvas.toDataURL('image/jpeg', 0.6);

      try {
        localStorage.setItem('theme_lock_wallpaper', base64);
        applyLockWallpaper(base64);
      } catch (err) {
        alert('壁纸保存失败，可能是浏览器存储空间不足，请换一张较小的图片。');
      }
    };

    img.onerror = () => alert('图片读取失败，请换一张图片。');
    img.src = e.target.result;
  };

  reader.onerror = () => alert('图片文件读取失败。');
  reader.readAsDataURL(file);
  event.target.value = '';
}


function resetLockWallpaper() {
  localStorage.removeItem('theme_lock_wallpaper');
  applyLockWallpaper(null);
}


/* =========================================
   四、桌面壁纸
========================================= */

function applyThemeWallpaper(base64) {
  const desktop = document.getElementById('desktop');
  const preview = document.getElementById('wallpaperPreview');
  const placeholder = document.getElementById('wallpaperPlaceholder');

  if (desktop) {
    if (base64) {
      desktop.style.backgroundImage = `url("${base64}")`;
      desktop.style.backgroundRepeat = 'no-repeat';
      desktop.style.backgroundPosition = 'center center';
      desktop.style.backgroundSize = 'cover';
    } else {
      desktop.style.backgroundImage =
        'linear-gradient(135deg, #222222 0%, #000000 100%)';
      desktop.style.backgroundRepeat = '';
      desktop.style.backgroundPosition = '';
      desktop.style.backgroundSize = '';
    }
  }

  if (preview && placeholder) {
    if (base64) {
      preview.src = base64;
      preview.style.display = 'block';
      placeholder.style.display = 'none';
    } else {
      preview.src = '';
      preview.style.display = 'none';
      placeholder.style.display = 'block';
    }
  }
}


function uploadThemeWallpaper(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    alert('请选择图片文件。');
    event.target.value = '';
    return;
  }

  const reader = new FileReader();

  reader.onload = (e) => {
    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      const maxSize = 1080;
      let width = img.width;
      let height = img.height;

      if (width > maxSize || height > maxSize) {
        const ratio = Math.min(
          maxSize / width,
          maxSize / height
        );

        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);

      const base64 = canvas.toDataURL('image/jpeg', 0.6);

      try {
        localStorage.setItem('theme_wallpaper', base64);
        applyThemeWallpaper(base64);
      } catch (err) {
        alert('壁纸保存失败，可能是浏览器存储空间不足，请换一张较小的图片。');
      }
    };

    img.onerror = () => alert('图片读取失败，请换一张图片。');
    img.src = e.target.result;
  };

  reader.onerror = () => alert('图片文件读取失败。');
  reader.readAsDataURL(file);
  event.target.value = '';
}


function resetThemeWallpaper() {
  localStorage.removeItem('theme_wallpaper');
  applyThemeWallpaper(null);
}


/* =========================================
   五、自定义字体 IndexedDB
========================================= */

const DB_NAME = 'WaiWaiDB';
const DB_VERSION = 1;

let currentFontUrl = null;


function openDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('当前浏览器不支持 IndexedDB'));
      return;
    }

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

    styleEl.textContent = `
      @font-face {
        font-family: 'WaiWaiCustomFont';
        src: url('${currentFontUrl}');
        font-display: swap;
      }

      * {
        font-family: 'WaiWaiCustomFont',
          -apple-system,
          BlinkMacSystemFont,
          "Segoe UI",
          Roboto,
          Helvetica,
          Arial,
          sans-serif !important;
      }
    `;

    const savedFontName = localStorage.getItem('theme_font_name');

    if (fontNameHint) {
      fontNameHint.innerHTML = savedFontName
        ? `当前字体: <strong style="color:#000;">${savedFontName}</strong>`
        : '当前字体: 自定义字体';
    }
  } else {
    styleEl.textContent = '';

    if (fontNameHint) {
      fontNameHint.textContent = '当前字体: 默认系统字体';
    }
  }
}


async function loadCustomFontFromDB() {
  let db;

  try {
    db = await openDB();

    const fontBlob = await new Promise((resolve, reject) => {
      const tx = db.transaction('assets', 'readonly');
      const store = tx.objectStore('assets');
      const request = store.get('theme_font_file');

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);

      tx.onabort = () => reject(tx.error || new Error('字体读取事务失败'));
    });

    if (fontBlob) {
      applyThemeFont(fontBlob);
    } else {
      applyThemeFont(null);
    }
  } catch (err) {
    console.error('无法读取字体数据库', err);
  } finally {
    if (db) db.close();
  }
}


async function uploadThemeFont(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const input = document.getElementById('fontInput');

  try {
    if (input) input.disabled = true;

    const db = await openDB();

    await new Promise((resolve, reject) => {
      const tx = db.transaction('assets', 'readwrite');
      const store = tx.objectStore('assets');

      store.put(file, 'theme_font_file');

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('字体保存失败'));
    });

    db.close();

    localStorage.setItem('theme_font_name', file.name);

    applyThemeFont(file);
    alert('字体更换成功！');
  } catch (err) {
    console.error('保存字体失败', err);
    alert('保存字体失败，请检查浏览器存储权限或换一个字体文件。');
  } finally {
    if (input) input.disabled = false;
    event.target.value = '';
  }
}


async function resetThemeFont() {
  let db;

  try {
    db = await openDB();

    await new Promise((resolve, reject) => {
      const tx = db.transaction('assets', 'readwrite');
      const store = tx.objectStore('assets');

      store.delete('theme_font_file');

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('删除字体失败'));
    });
  } catch (err) {
    console.error('恢复默认字体时发生错误', err);
  } finally {
    if (db) db.close();
  }

  localStorage.removeItem('theme_font_name');
  applyThemeFont(null);

  const input = document.getElementById('fontInput');
  if (input) input.value = '';

  alert('已恢复默认字体。');
}


/* =========================================
   六、自定义应用图标
========================================= */

function applyThemeIcons(iconsObj) {
  iconsObj = iconsObj || {};

  defaultApps.forEach(app => {
    const deskIcon = document.getElementById(`desk-icon-${app.id}`);
    const editIcon = document.getElementById(`edit-icon-${app.id}`);

    if (iconsObj[app.id]) {
      const imgHtml = `
        <img
          src="${iconsObj[app.id]}"
          style="width:100%;height:100%;object-fit:cover;border-radius:inherit;"
        >
      `;

      if (deskIcon) {
        deskIcon.innerHTML = imgHtml;
        deskIcon.style.background = 'transparent';
      }

      if (editIcon) {
        editIcon.innerHTML = imgHtml;
        editIcon.style.background = 'transparent';
      }
    } else {
      if (deskIcon) {
        deskIcon.innerHTML = app.svg;
        deskIcon.className = `icon ${app.bg}`;
        deskIcon.style.background = '';
      }

      if (editIcon) {
        editIcon.innerHTML = app.svg;
        editIcon.className = `icon-preview ${app.bg}`;
        editIcon.style.background = '';
      }
    }
  });

  // 图标更新后重新应用用户设置的图标颜色
  const iconColor =
    localStorage.getItem('theme_icon_color') ||
    GLOBAL_THEME_DEFAULTS.iconColor;

  applyDesktopIconColor(iconColor);
}


function uploadThemeIcon(appId, event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  if (!defaultApps.some(app => app.id === appId)) {
    alert('找不到对应的应用图标。');
    event.target.value = '';
    return;
  }

  if (!file.type.startsWith('image/')) {
    alert('请选择图片文件。');
    event.target.value = '';
    return;
  }

  const reader = new FileReader();

  reader.onload = (e) => {
    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      canvas.width = 120;
      canvas.height = 120;

      ctx.drawImage(img, 0, 0, 120, 120);

      const base64 = canvas.toDataURL('image/png', 0.9);

      try {
        const icons = JSON.parse(
          localStorage.getItem('theme_icons') || '{}'
        );

        icons[appId] = base64;

        localStorage.setItem('theme_icons', JSON.stringify(icons));

        applyThemeIcons(icons);
      } catch (err) {
        console.error('图标保存失败', err);
        alert('图标存储失败，可能是浏览器存储空间不足。');
      }
    };

    img.onerror = () => alert('图片读取失败，请换一张图片。');
    img.src = e.target.result;
  };

  reader.onerror = () => alert('图片文件读取失败。');
  reader.readAsDataURL(file);
  event.target.value = '';
}


function resetThemeIcons() {
  if (!confirm('确定要恢复所有应用的默认图标吗？')) {
    return;
  }

  localStorage.removeItem('theme_icons');
  applyThemeIcons({});
}


/* =========================================
   七、全局美化设置
========================================= */

const GLOBAL_THEME_DEFAULTS = {
  clockColor: '#FFFFFF',
  iconColor: '#FFFFFF',
  showAppNames: true
};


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

  const clockPicker = document.getElementById('lockClockColorPicker');
  const iconPicker = document.getElementById('desktopIconColorPicker');
  const nameToggle = document.getElementById('appNameToggle');

  if (clockPicker) clockPicker.value = clockColor;
  if (iconPicker) iconPicker.value = iconColor;
  if (nameToggle) nameToggle.checked = showAppNames;
}


/* =========================================
   八、锁屏时钟颜色
========================================= */

function applyLockClockColor(color) {
  if (!color) return;

  document.documentElement.style.setProperty(
    '--lock-clock-color',
    color
  );

  // 实际锁屏时间元素 ID 是 lsTime
  const clock = document.getElementById('lsTime');

  if (clock) {
    clock.style.setProperty('color', color, 'important');
  }
}


function updateLockClockColor(color) {
  if (!color) return;

  localStorage.setItem('theme_clock_color', color);
  applyLockClockColor(color);
}


/* =========================================
   九、桌面图标颜色
   App 名称颜色自动跟随
========================================= */


      // 恢复原本 CSS 默认图标样式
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

  // 只修改默认图标内部 SVG 的颜色
  document.querySelectorAll('#desktop .app-icon .icon').forEach(icon => {
    // 跳过用户上传的图片
    if (icon.querySelector('img')) return;

    icon.querySelectorAll('svg').forEach(svg => {
      svg.style.setProperty('color', color, 'important');

      svg.querySelectorAll('*').forEach(el => {
        if (el.getAttribute('fill') !== 'none') {
          el.style.setProperty('fill', color, 'important');
        }

        if (el.hasAttribute('stroke')) {
          el.style.setProperty('stroke', color, 'important');
        }
      });
    });
  });

  if (typeof applyDesktopAppNameColor === 'function') {
    applyDesktopAppNameColor(color);
  }
}

function applyDesktopAppNameColor(color) {
  document.querySelectorAll('#desktop .app-icon .label').forEach(label => {
    label.style.setProperty('color', color, 'important');
  });
}


function updateDesktopIconColor(color) {
  if (!color) return;

  localStorage.setItem('theme_icon_color', color);
  applyDesktopIconColor(color);
}


/* =========================================
   十、App 名称显示 / 隐藏
========================================= */

function applyAppNameVisibility(show) {
  const desktop = document.getElementById('desktop');

  if (desktop) {
    desktop.classList.toggle('hide-app-names', !show);
    desktop.dataset.appNamesHidden = show ? 'false' : 'true';
  }

  // 只控制桌面 App 名称
  document.querySelectorAll('#desktop .app-icon .label').forEach(label => {
    label.style.setProperty(
      'display',
      show ? '' : 'none',
      show ? '' : 'important'
    );
  });

  const toggle = document.getElementById('appNameToggle');

  if (toggle) {
    toggle.checked = show;
  }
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
   十一、恢复全局美化默认设置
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


/* =========================================
   十二、启动主题
========================================= */

// 当前脚本在页面底部加载时，DOM 已经存在。
// 等待页面结构准备好后加载保存的主题。
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    loadTheme();
  }, { once: true });
} else {
  loadTheme();
}
