/* =================================
   WaiWai 自定义桌面系统
================================= */

function deskRead(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

const DESK = {
  positions: deskRead('desk_positions', {}),
  widgets: deskRead('desk_widgets', []),
  folders: deskRead('desk_folders', []),
  order: deskRead('desk_order', []),
  editing: false,
  timer: null,
  dragging: null,
  moved: false,
  folderTarget: null,
  folderTimer: null,
  dragStart: null,
  anchor: null
};

const desktop = document.getElementById('desktop');
const widgetLayer = document.getElementById('desktopWidgetLayer');

const GRID = {
  columns: 4,
  cellHeight: 100,
  top: 20,
  gap: 0
};

function saveDesktop() {
  localStorage.setItem('desk_positions', JSON.stringify(DESK.positions));
  localStorage.setItem('desk_widgets', JSON.stringify(DESK.widgets));
  localStorage.setItem('desk_folders', JSON.stringify(DESK.folders));
  localStorage.setItem('desk_order', JSON.stringify(DESK.order));
}

function getApps() {
  return [...desktop.querySelectorAll('.app-icon')];
}

function getAppId(el) {
  return el.dataset.deskId;
}

function getAllItems() {
  const apps = getApps().map(el => ({
    id: getAppId(el),
    type: 'app',
    el
  }));

  const widgets = DESK.widgets.map(w => ({
    id: w.id,
    type: 'widget',
    el: widgetLayer.querySelector(`[data-widget-id="${w.id}"]`)
  }));

  const folders = DESK.folders.map(f => ({
    id: f.id,
    type: 'folder',
    el: desktop.querySelector(`[data-folder-id="${f.id}"]`)
  }));

  return [...apps, ...widgets, ...folders];
}

function getItemSize(item) {
  if (item.type === 'app' || item.type === 'folder') {
    return { cols: 1, rows: 1 };
  }

  const w = DESK.widgets.find(v => v.id === item.id);
  if (!w) return { cols: 2, rows: 2 };

  if (['profile', 'horizontal', 'grid'].includes(w.type)) {
    return {
      cols: 4,
      rows: w.type === 'profile' ? 3 : 2
    };
  }

  return { cols: 2, rows: 2 };
}

function getGridWidth() {
  return desktop.clientWidth / GRID.columns;
}

function isFolderMember(id) {
  return DESK.folders.some(f => f.apps.includes(id));
}

function ensureItemOrder() {
  const items = getAllItems();
  const ids = items.map(v => v.id);

  DESK.order = DESK.order.filter(id => ids.includes(id));

  // 将还没有记录的项目加入排列
  items.forEach(item => {
    if (!DESK.order.includes(item.id) && !isFolderMember(item.id)) {
      DESK.order.push(item.id);
    }
  });

  // 旧版本坐标迁移：按原位置从上到下、从左到右排序
  if (!localStorage.getItem('desk_order')) {
    DESK.order.sort((a, b) => {
      const pa = DESK.positions[a] || { x: 0, y: 0 };
      const pb = DESK.positions[b] || { x: 0, y: 0 };

      if (Math.abs(pa.y - pb.y) > 0.04) {
        return pa.y - pb.y;
      }

      return pa.x - pb.x;
    });
  }
}

function renderDesktopFolders() {
  desktop.querySelectorAll('.desktop-folder').forEach(el => el.remove());

  DESK.folders.forEach(folder => {
    const el = document.createElement('div');
    el.className = 'desktop-folder';
    el.dataset.folderId = folder.id;

    const preview = folder.apps.slice(0, 9).map(id => {
      const app = getApps().find(a => getAppId(a) === id);
      const icon = app?.querySelector('.icon');
      return `<span>${icon?.textContent?.trim()?.slice(0, 2) || '·'}</span>`;
    }).join('');

    el.innerHTML = `
      <div class="desktop-folder-preview">${preview}</div>
      <div class="desktop-folder-name">${escapeDesk(folder.name)}</div>
    `;

    el.addEventListener('click', e => {
      if (DESK.editing) {
        e.stopPropagation();
        openDesktopFolder(folder.id);
      }
    });

    desktop.appendChild(el);
  });
}

function renderFolderOverlay() {
  let overlay = document.getElementById('desktopFolderOverlay');

  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'desktopFolderOverlay';
    desktop.appendChild(overlay);
  }

  return overlay;
}

function openDesktopFolder(folderId) {
  const folder = DESK.folders.find(f => f.id === folderId);
  if (!folder) return;

  const overlay = renderFolderOverlay();

  const appHTML = folder.apps.map(id => {
    const app = getApps().find(a => getAppId(a) === id);
    if (!app) return '';

    const icon = app.querySelector('.icon');
    const label = app.querySelector('.label')?.textContent || '';

    return `
      <div class="desktop-folder-app" data-folder-app="${id}">
        <div class="icon">${icon?.innerHTML || ''}</div>
        <div class="label">${escapeDesk(label)}</div>
        <button data-remove-app="${id}">移出</button>
      </div>
    `;
  }).join('');

  overlay.innerHTML = `
    <div class="desktop-folder-panel">
      <div class="desktop-folder-header">
        <input id="folderNameInput" value="${escapeDesk(folder.name)}">
        <button id="closeFolderBtn">×</button>
      </div>
      <div class="desktop-folder-apps">${appHTML}</div>
      <div class="desktop-folder-hint">长按桌面图标可编辑和整理桌面</div>
    </div>
  `;

  overlay.classList.add('show');

  overlay.querySelector('#closeFolderBtn').onclick = () => {
    overlay.classList.remove('show');
  };

  overlay.querySelector('#folderNameInput').onchange = e => {
    folder.name = e.target.value.trim() || '文件夹';
    saveDesktop();
    renderDesktopFolders();
  };

  overlay.querySelectorAll('[data-remove-app]').forEach(btn => {
    btn.onclick = () => {
      const id = btn.dataset.removeApp;
      folder.apps = folder.apps.filter(v => v !== id);

      if (folder.apps.length === 0) {
        DESK.folders = DESK.folders.filter(f => f.id !== folder.id);
        DESK.order = DESK.order.filter(v => v !== folder.id);
      } else if (folder.apps.length === 1) {
        const remaining = folder.apps[0];
        const index = DESK.order.indexOf(folder.id);
        DESK.order[index] = remaining;
        DESK.folders = DESK.folders.filter(f => f.id !== folder.id);
      }

      if (!DESK.order.includes(id)) {
        DESK.order.push(id);
      }

      saveDesktop();
      overlay.classList.remove('show');
      renderDesktopFolders();
      arrangeDesktop();
    };
  });

  overlay.querySelectorAll('[data-folder-app]').forEach(item => {
    item.addEventListener('click', e => {
      if (e.target.closest('button')) return;

      const id = item.dataset.folderApp;
      const app = getApps().find(a => getAppId(a) === id);

      overlay.classList.remove('show');

      if (app) {
        app.click();
      }
    });
  });
}

function createDesktopFolder(idA, idB) {
  const appA = getApps().find(a => getAppId(a) === idA);
  const appB = getApps().find(a => getAppId(a) === idB);

  if (!appA || !appB || idA === idB) return;

  // 已在同一文件夹中则不重复创建
  if (isFolderMember(idA) || isFolderMember(idB)) return;

  const folder = {
    id: 'folder_' + Date.now(),
    name: '文件夹',
    apps: [idA, idB]
  };

  const index = Math.min(
    DESK.order.indexOf(idA),
    DESK.order.indexOf(idB)
  );

  DESK.order = DESK.order.filter(id => id !== idA && id !== idB);
  DESK.order.splice(Math.max(0, index), 0, folder.id);

  DESK.folders.push(folder);

  saveDesktop();
  renderDesktopFolders();
  arrangeDesktop();
}

function arrangeDesktop() {
  if (!desktop) return;

  ensureItemOrder();

  const cellW = getGridWidth();
  const occupied = [];

  const items = getAllItems();

  const itemMap = new Map(items.map(item => [item.id, item]));

  // 文件夹内部的 App 不显示在桌面
  getApps().forEach(app => {
    app.style.display = isFolderMember(getAppId(app)) ? 'none' : '';
  });

  function canPlace(col, row, cols, rows) {
    if (col + cols > GRID.columns) return false;

    for (let y = row; y < row + rows; y++) {
      for (let x = col; x < col + cols; x++) {
        if (occupied.some(p => p.x === x && p.y === y)) {
          return false;
        }
      }
    }

    return true;
  }

  function occupy(col, row, cols, rows) {
    for (let y = row; y < row + rows; y++) {
      for (let x = col; x < col + cols; x++) {
        occupied.push({ x, y });
      }
    }
  }

  let cursor = 0;

  DESK.order.forEach(id => {
    const item = itemMap.get(id);
    if (!item || !item.el) return;

    if (item.type === 'app' && isFolderMember(id)) return;

    const size = getItemSize(item);

    let col = 0;
    let row = 0;
    let found = false;

    while (!found && row < 100) {
      col = cursor % GRID.columns;
      row = Math.floor(cursor / GRID.columns);

      if (canPlace(col, row, size.cols, size.rows)) {
        found = true;
      } else {
        cursor++;
      }
    }

    if (!found) return;

    occupy(col, row, size.cols, size.rows);
    cursor = row * GRID.columns + col + size.cols;

    const x = col * cellW;
    const y = GRID.top + row * GRID.cellHeight;

    if (item.type === 'app') {
      item.el.style.left = `${x + (cellW - 65) / 2}px`;
      item.el.style.top = `${y}px`;
    }

    if (item.type === 'folder') {
      item.el.style.left = `${x + (cellW - 65) / 2}px`;
      item.el.style.top = `${y}px`;
    }

    if (item.type === 'widget') {
      item.el.style.left = `${x + 4}px`;
      item.el.style.top = `${y}px`;
      item.el.style.width = `${cellW * size.cols - 8}px`;
      item.el.style.height = `${GRID.cellHeight * size.rows - 8}px`;
    }

    DESK.positions[id] = {
      col,
      row,
      x: col / GRID.columns,
      y: y / desktop.clientHeight
    };
  });

  saveDesktop();
}

function initDesktop() {
  getApps().forEach((icon, i) => {
    if (!icon.dataset.deskId) {
      const label = icon.querySelector('.label')?.textContent?.trim();
      icon.dataset.deskId = label || `app_${i}`;
    }
  });

  renderDesktopWidgets();
  renderDesktopFolders();
  ensureItemOrder();
  arrangeDesktop();
}

function enterDesktopEdit() {
  if (DESK.editing) return;

  DESK.editing = true;
  desktop.classList.add('editing');
}

function exitDesktopEdit() {
  DESK.editing = false;
  desktop.classList.remove('editing');

  document.querySelectorAll('.desktop-drop-target').forEach(el => {
    el.classList.remove('desktop-drop-target');
  });

  saveDesktop();
}

function getDragItem(e) {
  return e.target.closest('.app-icon, .desktop-widget');
}

function startDesktopDrag(el, e) {
  const rect = el.getBoundingClientRect();
  const deskRect = desktop.getBoundingClientRect();

  DESK.dragging = {
    el,
    id: el.dataset.deskId || el.dataset.widgetId,
    offsetX: e.clientX - rect.left,
    offsetY: e.clientY - rect.top,
    startX: rect.left - deskRect.left,
    startY: rect.top - deskRect.top
  };

  // 记录其余元素的原位快照，拖拽全程锁定，避免周围元素滑动让位
  DESK.anchor = {};
  getAllItems().forEach(item => {
    if (item.el && item.el !== el) {
      DESK.anchor[item.id] = { left: item.el.style.left, top: item.el.style.top };
    }
  });

  DESK.moved = false;
  el.classList.add('dragging');
}

function clearFolderTarget() {
  clearTimeout(DESK.folderTimer);
  DESK.folderTimer = null;

  document.querySelectorAll('.desktop-drop-target').forEach(el => {
    el.classList.remove('desktop-drop-target');
  });

  DESK.folderTarget = null;
}

function moveDesktopDrag(e) {
  if (!DESK.editing || !DESK.dragging) return;

  const el = DESK.dragging.el;
  const rect = desktop.getBoundingClientRect();

  let x = e.clientX - rect.left - DESK.dragging.offsetX;
  let y = e.clientY - rect.top - DESK.dragging.offsetY;

  x = Math.max(0, Math.min(x, rect.width - el.offsetWidth));
  y = Math.max(0, Math.min(y, rect.height - el.offsetHeight));

  el.style.left = `${x}px`;
  el.style.top = `${y}px`;

  DESK.moved = true;

  // 锁定其余元素位置，拖拽过程中不滑动让位
  if (DESK.anchor) {
    getAllItems().forEach(item => {
      if (item.el && DESK.anchor[item.id]) {
        item.el.style.left = DESK.anchor[item.id].left;
        item.el.style.top = DESK.anchor[item.id].top;
      }
    });
  }

  clearFolderTarget();

  // 只有 App 拖到 App 上才触发创建文件夹
  if (!el.classList.contains('app-icon')) return;

  const centerX = e.clientX;
  const centerY = e.clientY;

  const target = getApps().find(app => {
    if (app === el || isFolderMember(getAppId(app))) return false;

    const r = app.getBoundingClientRect();

    return centerX >= r.left &&
      centerX <= r.right &&
      centerY >= r.top &&
      centerY <= r.bottom;
  });

  if (target) {
    target.classList.add('desktop-drop-target');
    DESK.folderTarget = target;

    DESK.folderTimer = setTimeout(() => {
      if (!DESK.dragging || !DESK.folderTarget) return;

      createDesktopFolder(
        getAppId(el),
        getAppId(DESK.folderTarget)
      );

      DESK.dragging = null;
      el.classList.remove('dragging');
      clearFolderTarget();
    }, 650);
  }
}

function reorderDesktopItem(id, x, y) {
  const cellW = getGridWidth();

  const col = Math.max(0, Math.min(
    GRID.columns - 1,
    Math.floor((x + 32) / cellW)
  ));

  const row = Math.max(0, Math.floor(
    (y - GRID.top + 40) / GRID.cellHeight
  ));

  const items = DESK.order.filter(v => v !== id);
  const targetIndex = Math.min(
    items.length,
    row * GRID.columns + col
  );

  items.splice(targetIndex, 0, id);
  DESK.order = items;
}

function finishDesktopDrag() {
  clearTimeout(DESK.timer);
  DESK.timer = null;

  if (!DESK.dragging) {
    clearFolderTarget();
    return;
  }

  const drag = DESK.dragging;
  const el = drag.el;

  el.classList.remove('dragging');

  const rect = desktop.getBoundingClientRect();

  const x = parseFloat(el.style.left) || 0;
  const y = parseFloat(el.style.top) || GRID.top;

  clearFolderTarget();

  if (DESK.moved) {
    reorderDesktopItem(drag.id, x, y);

    // 只把被拖的元素落到目标格，其余元素保持原位，不整体补位让位
    const cellW = getGridWidth();
    const col = Math.max(0, Math.min(
      GRID.columns - 1,
      Math.floor((x + 32) / cellW)
    ));
    const row = Math.max(0, Math.floor(
      (y - GRID.top + 40) / GRID.cellHeight
    ));

    if (el.classList.contains('desktop-widget')) {
      const size = getItemSize({ type: 'widget', id: drag.id });
      el.style.left = `${col * cellW + 4}px`;
      el.style.top = `${GRID.top + row * GRID.cellHeight}px`;
      el.style.width = `${cellW * size.cols - 8}px`;
      el.style.height = `${GRID.cellHeight * size.rows - 8}px`;
    } else {
      el.style.left = `${col * cellW + (cellW - 65) / 2}px`;
      el.style.top = `${GRID.top + row * GRID.cellHeight}px`;
    }

    DESK.positions[drag.id] = { col, row };
  }

  DESK.dragging = null;
  DESK.anchor = null;

  saveDesktop();
}

desktop.addEventListener('pointerdown', e => {
  const el = getDragItem(e);
  if (!el || e.target.closest('#desktopEditTools')) return;

  if (e.target.closest('.widget-delete')) return;

  DESK.moved = false;

  if (DESK.editing) {
    startDesktopDrag(el, e);
    return;
  }

  if (!el.classList.contains('app-icon')) return;

  const startX = e.clientX;
  const startY = e.clientY;

  DESK.timer = setTimeout(() => {
    enterDesktopEdit();
    startDesktopDrag(el, {
      clientX: startX,
      clientY: startY
    });
  }, 500);
});

desktop.addEventListener('pointermove', e => {
  if (DESK.timer && !DESK.dragging) {
    const start = DESK.dragStart;

    if (start && Math.hypot(
      e.clientX - start.x,
      e.clientY - start.y
    ) > 8) {
      clearTimeout(DESK.timer);
      DESK.timer = null;
    }
  }

  moveDesktopDrag(e);
});

desktop.addEventListener('pointerup', finishDesktopDrag);
desktop.addEventListener('pointercancel', finishDesktopDrag);

desktop.addEventListener('click', e => {
  if (DESK.editing) {
    const icon = e.target.closest('.app-icon');
    if (icon) {
      e.preventDefault();
      e.stopPropagation();
    }
  }
}, true);

desktop.addEventListener('contextmenu', e => {
  if (e.target.closest('.app-icon, .desktop-widget')) {
    e.preventDefault();
  }
});

window.addEventListener('resize', () => {
  if (desktop.classList.contains('active')) {
    arrangeDesktop();
  }
});

window.addEventListener('load', initDesktop);


// 组件编辑器
function addDesktopWidget(id = null) {
  const old = id ? DESK.widgets.find(w => w.id === id) : null;

  const data = old || {
    id: 'widget_' + Date.now(),
    type: 'profile',
    title: 'Your Name',
    subtitle: '@your_id',
    text1: '写下你的个性签名',
    text2: '喜欢的事情',
    text3: '来自某个地方',
    number: '26',
    image: '',
    cover: '',
    x: 0.04,
    y: 0.55
  };

  const editor = document.getElementById('desktopWidgetEditor');

  editor.innerHTML = `
    <div class="widget-editor-panel">
      <h2 style="margin-bottom:18px;">${old ? '编辑小组件' : '添加小组件'}</h2>

      <label>组件样式</label>
      <select id="wType">
        <option value="profile">个人主页卡片</option>
        <option value="number">数字文字卡片</option>
        <option value="horizontal">横向资料卡片</option>
        <option value="photo">圆形照片卡片</option>
        <option value="grid">四宫格文字卡片</option>
      </select>

      <label>名字 / 标题</label>
      <input id="wTitle" value="${escapeDesk(data.title)}">

      <label>副标题 / ID</label>
      <input id="wSubtitle" value="${escapeDesk(data.subtitle)}">

      <label>文字内容一</label>
      <textarea id="wText1">${escapeDesk(data.text1)}</textarea>

      <label>文字内容二</label>
      <input id="wText2" value="${escapeDesk(data.text2)}">

      <label>文字内容三</label>
      <input id="wText3" value="${escapeDesk(data.text3)}">

      <label>显示数字</label>
      <input id="wNumber" value="${escapeDesk(data.number)}">

      <label>上传头像 / 照片</label>
      <input type="file" id="wImage" accept="image/*">

      <label>上传顶部背景照片</label>
      <input type="file" id="wCover" accept="image/*">

      <button id="saveWidgetBtn">保存组件</button>
      ${old ? '<button id="deleteWidgetBtn" style="background:#e44;">删除组件</button>' : ''}
      <button id="cancelWidgetBtn" style="background:#888;">取消</button>
    </div>
  `;

  document.getElementById('wType').value = data.type;
  editor.classList.add('show');

  document.getElementById('cancelWidgetBtn').onclick = () => {
    editor.classList.remove('show');
  };

  let image = data.image;
  let cover = data.cover;

  function readImage(input, callback) {
    const file = input.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const max = 700;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        callback(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  document.getElementById('saveWidgetBtn').onclick = () => {
    const save = () => {
      Object.assign(data, {
        type: document.getElementById('wType').value,
        title: document.getElementById('wTitle').value,
        subtitle: document.getElementById('wSubtitle').value,
        text1: document.getElementById('wText1').value,
        text2: document.getElementById('wText2').value,
        text3: document.getElementById('wText3').value,
        number: document.getElementById('wNumber').value,
        image,
        cover
      });

      if (!old) DESK.widgets.push(data);

      saveDesktop();
      renderDesktopWidgets();
      editor.classList.remove('show');
    };

    readImage(document.getElementById('wImage'), result => {
      image = result;
      readImage(document.getElementById('wCover'), result2 => {
        cover = result2;
        save();
      });
      if (!document.getElementById('wCover').files[0]) save();
    });

    if (!document.getElementById('wImage').files[0]) {
      readImage(document.getElementById('wCover'), result => {
        cover = result;
        save();
      });
      if (!document.getElementById('wCover').files[0]) save();
    }
  };

  const deleteBtn = document.getElementById('deleteWidgetBtn');
  if (deleteBtn) {
    deleteBtn.onclick = () => {
      DESK.widgets = DESK.widgets.filter(w => w.id !== data.id);
      delete DESK.positions[data.id];
      saveDesktop();
      renderDesktopWidgets();
      editor.classList.remove('show');
    };
  }
}

function escapeDesk(value) {
  return String(value || '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;',
    '"': '&quot;', "'": '&#39;'
  })[c]);
}

// 绘制桌面组件
function renderDesktopWidgets() {
  widgetLayer.innerHTML = '';

  DESK.widgets.forEach(w => {
    const el = document.createElement('div');
    el.className = `desktop-widget widget-${w.type}`;
    el.dataset.widgetId = w.id;

    const image = w.image || '';
    const cover = w.cover || image;

    if (w.type === 'profile') {
      el.innerHTML = `
        <div class="widget-cover" style="background-image:url('${cover}')"></div>
        <div class="widget-profile-content">
          <img class="widget-avatar" src="${image}">
          <h3>${escapeDesk(w.title)}</h3>
          <p>${escapeDesk(w.subtitle)}</p>
          <p>${escapeDesk(w.text1)}</p>
          <p>📍 ${escapeDesk(w.text3)}</p>
        </div>`;
    }

    if (w.type === 'number') {
      el.innerHTML = `
        <p>${escapeDesk(w.subtitle)}</p>
        <strong>${escapeDesk(w.number)}</strong>
        <p>${escapeDesk(w.title)}</p>
        <p>${escapeDesk(w.text1)}</p>`;
    }

    if (w.type === 'horizontal') {
      el.innerHTML = `
        <img src="${image}">
        <div class="widget-lines">
          <b>${escapeDesk(w.title)}</b><br>
          ${escapeDesk(w.subtitle)}<hr>
          ${escapeDesk(w.text1)}<hr>
          ${escapeDesk(w.text2)}
        </div>`;
    }

    if (w.type === 'photo') {
      el.innerHTML = `
        <img src="${image}">
        <h3>${escapeDesk(w.title)}</h3>
        <p>${escapeDesk(w.subtitle)}</p>
        <p>${escapeDesk(w.text1)}</p>`;
    }

    if (w.type === 'grid') {
      el.innerHTML = `
        <span>${escapeDesk(w.text1)}</span>
        <img src="${image}">
        <span>${escapeDesk(w.text2)}</span>
        <span>${escapeDesk(w.text3)}</span>
        <span>${escapeDesk(w.title)}</span>`;
    }

    el.addEventListener('click', e => {
      if (DESK.editing && !DESK.moved) {
        e.stopPropagation();
        addDesktopWidget(w.id);
      }
    });

    widgetLayer.appendChild(el);
  });

  arrangeDesktop();
}

window.addEventListener('resize', () => {
  if (document.getElementById('desktop').classList.contains('active')) {
    initDesktop();
  }
});

// 初始化
window.addEventListener('load', () => {
  initDesktop();
});
