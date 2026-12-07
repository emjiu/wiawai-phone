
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

/* =================================
   桌面数据保存
================================= */

function saveDesktop() {
  localStorage.setItem('desk_positions', JSON.stringify(DESK.positions));
  localStorage.setItem('desk_widgets', JSON.stringify(DESK.widgets));
  localStorage.setItem('desk_folders', JSON.stringify(DESK.folders));
  localStorage.setItem('desk_order', JSON.stringify(DESK.order));
}

function getApps() {
  return desktop ? [...desktop.querySelectorAll('.app-icon')] : [];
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

  items.forEach(item => {
    if (!DESK.order.includes(item.id) && !isFolderMember(item.id)) {
      DESK.order.push(item.id);
    }
  });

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

/* =================================
   文件夹
================================= */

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

      if (app) app.click();
    });
  });
}

function createDesktopFolder(idA, idB) {
  const appA = getApps().find(a => getAppId(a) === idA);
  const appB = getApps().find(a => getAppId(a) === idB);

  if (!appA || !appB || idA === idB) return;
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

/* =================================
   桌面排列
================================= */


function arrangeDesktop(skipSave) {
  if (!desktop) return;

  ensureItemOrder();

  const cellW = getGridWidth();
  const occupied = new Set();
  const items = getAllItems();
  const itemMap = new Map(items.map(item => [item.id, item]));

  // 隐藏已经放进文件夹的应用
  getApps().forEach(app => {
    app.style.display = isFolderMember(getAppId(app)) ? 'none' : '';
  });

  // 检查指定网格区域是否可以放置
  function canPlace(col, row, cols, rows) {
    if (col < 0 || col + cols > GRID.columns || row < 0) {
      return false;
    }

    for (let y = row; y < row + rows; y++) {
      for (let x = col; x < col + cols; x++) {
        if (occupied.has(`${x},${y}`)) {
          return false;
        }
      }
    }

    return true;
  }

  // 占据网格
  function occupy(col, row, cols, rows) {
    for (let y = row; y < row + rows; y++) {
      for (let x = col; x < col + cols; x++) {
        occupied.add(`${x},${y}`);
      }
    }
  }

  // 从当前游标开始，寻找第一个能放下的位置
  function findSlot(size, startCursor) {
    let cursor = startCursor;

    while (cursor < GRID.columns * 300) {
      const col = cursor % GRID.columns;
      const row = Math.floor(cursor / GRID.columns);

      if (canPlace(col, row, size.cols, size.rows)) {
        return { col, row };
      }

      cursor++;
    }

    return null;
  }

  let cursor = 0;

  DESK.order.forEach(id => {
    const item = itemMap.get(id);

    if (!item || !item.el) return;

    if (item.type === 'app' && isFolderMember(id)) return;

    const size = getItemSize(item);
    const slot = findSlot(size, cursor);

    if (!slot) return;

    const { col, row } = slot;

    // 组件和图标共同占用网格
    occupy(col, row, size.cols, size.rows);

    // 游标继续向后寻找，避免覆盖大组件
    cursor = row * GRID.columns + col + size.cols;

    const x = col * cellW;
    const y = GRID.top + row * GRID.cellHeight;

    if (item.type === 'app' || item.type === 'folder') {
      item.el.style.left = `${x + (cellW - 65) / 2}px`;
      item.el.style.top = `${y}px`;
    }

    if (item.type === 'widget') {
      const widget = DESK.widgets.find(w => w.id === id);
      const widgetWidth = cellW * size.cols - 8;

      item.el.style.left = `${x + 4}px`;
      item.el.style.top = `${y}px`;
      item.el.style.width = `${widgetWidth}px`;

      if (widget?.type === 'photo') {
        item.el.style.height = `${widgetWidth}px`;
      } else {
        item.el.style.height =
          `${GRID.cellHeight * size.rows - 8}px`;
      }
    }

    DESK.positions[id] = {
      col,
      row,
      x: col / GRID.columns,
      y: y / desktop.clientHeight
    };
  });

  if (!skipSave) {
    saveDesktop();
  }
}


    if (!found) return;

    occupy(col, row, size.cols, size.rows);
    cursor = row * GRID.columns + col + size.cols;

    const x = col * cellW;
    const y = GRID.top + row * GRID.cellHeight;

    if (item.type === 'app' || item.type === 'folder') {
      item.el.style.left = `${x + (cellW - 65) / 2}px`;
      item.el.style.top = `${y}px`;
    }

    if (item.type === 'widget') {
      const widget = DESK.widgets.find(w => w.id === id);
      const widgetWidth = cellW * size.cols - 8;

      item.el.style.left = `${x + 4}px`;
      item.el.style.top = `${y}px`;
      item.el.style.width = `${widgetWidth}px`;

      if (widget?.type === 'photo') {
        item.el.style.height = `${widgetWidth}px`;
      } else {
        item.el.style.height = `${GRID.cellHeight * size.rows - 8}px`;
      }
    }

    DESK.positions[id] = {
      col,
      row,
      x: col / GRID.columns,
      y: y / desktop.clientHeight
    };
  });

  if (!skipSave) saveDesktop();
}

/* =================================
   桌面编辑状态
================================= */

function initDesktop() {
  if (!desktop || !widgetLayer) return;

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
    startY: rect.top - deskRect.top,

    // 记录手指最初按下的位置
    pointerStartX: e.clientX,
    pointerStartY: e.clientY
  };

  DESK.anchor = {};

  getAllItems().forEach(item => {
    if (item.el && item.el !== el) {
      DESK.anchor[item.id] = {
        left: item.el.style.left,
        top: item.el.style.top
      };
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

  if (Math.hypot(
    e.clientX - (rect.left + DESK.dragging.offsetX + DESK.dragging.startX),
    e.clientY - (rect.top + DESK.dragging.offsetY + DESK.dragging.startY)
  ) < 5) return;

  el.style.left = `${x}px`;
  el.style.top = `${y}px`;

  DESK.moved = true;

  clearFolderTarget();

  reorderDesktopItem(DESK.dragging.id, x, y);
  arrangeDesktop(true);

  el.style.left = `${x}px`;
  el.style.top = `${y}px`;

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

  // 根据拖动位置计算目标网格
  const targetCol = Math.max(0, Math.min(
    GRID.columns - 1,
    Math.floor((x + 32) / cellW)
  ));

  const targetRow = Math.max(0, Math.floor(
    (y - GRID.top + 40) / GRID.cellHeight
  ));

  const targetCell = targetRow * GRID.columns + targetCol;

  const items = getAllItems();
  const itemMap = new Map(items.map(item => [item.id, item]));

  // 暂时排除正在拖动的项目
  const remainingOrder = DESK.order.filter(v => v !== id);

  const occupied = new Set();

  function canPlace(col, row, cols, rows) {
    if (col < 0 || col + cols > GRID.columns) return false;

    for (let yy = row; yy < row + rows; yy++) {
      for (let xx = col; xx < col + cols; xx++) {
        if (occupied.has(`${xx},${yy}`)) return false;
      }
    }

    return true;
  }

  function occupy(col, row, cols, rows) {
    for (let yy = row; yy < row + rows; yy++) {
      for (let xx = col; xx < col + cols; xx++) {
        occupied.add(`${xx},${yy}`);
      }
    }
  }

  let cursor = 0;
  let insertIndex = remainingOrder.length;

  for (let i = 0; i < remainingOrder.length; i++) {
    const otherId = remainingOrder[i];
    const item = itemMap.get(otherId);

    if (!item || !item.el) continue;
    if (item.type === 'app' && isFolderMember(otherId)) continue;

    const size = getItemSize(item);

    let slot = null;

    while (cursor < GRID.columns * 300) {
      const col = cursor % GRID.columns;
      const row = Math.floor(cursor / GRID.columns);

      if (canPlace(col, row, size.cols, size.rows)) {
        slot = { col, row };
        break;
      }

      cursor++;
    }

    if (!slot) continue;

    const { col, row } = slot;

    // 判断目标位置是否在这个项目占据的区域内
    let targetInside = false;

    for (let yy = row; yy < row + size.rows; yy++) {
      for (let xx = col; xx < col + size.cols; xx++) {
        if (yy * GRID.columns + xx === targetCell) {
          targetInside = true;
        }
      }
    }

    const itemStart = row * GRID.columns + col;

    if (targetCell <= itemStart || targetInside) {
      insertIndex = i;
      break;
    }

    occupy(col, row, size.cols, size.rows);

    cursor = row * GRID.columns + col + size.cols;
  }

  // 将拖动项目插入新位置
  const newOrder = [...remainingOrder];

  newOrder.splice(insertIndex, 0, id);

  DESK.order = newOrder;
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
  clearFolderTarget();

  DESK.dragging = null;
  DESK.anchor = null;

  arrangeDesktop();
  saveDesktop();
}

/* =================================
   桌面拖拽事件
================================= */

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

  DESK.dragStart = { x: startX, y: startY };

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

/* =================================
   小组件样式库
================================= */

const DESK_WIDGET_TYPES = [
  {
    type: 'profile',
    name: '个人主页',
    description: '大尺寸个人资料卡片',
    size: '4 列 · 3 行'
  },
  {
    type: 'number',
    name: '数字卡片',
    description: '数字与文字信息',
    size: '2 列 · 2 行'
  },
  {
    type: 'horizontal',
    name: '横向资料卡',
    description: '图片与文字组合',
    size: '4 列 · 2 行'
  },
  {
    type: 'photo',
    name: '照片组件',
    description: '正方形纯照片展示',
    size: '2 列 · 2 行'
  },
  {
    type: 'grid',
    name: '四宫格卡片',
    description: '图片与文字组合布局',
    size: '4 列 · 2 行'
  }
];

function createWidgetData(type) {
  return {
    id: 'widget_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
    type,
    title: 'Your Name',
    subtitle: '@your_id',
    text1: '写下你的个性签名',
    text2: '喜欢的事情',
    text3: '来自某个地方',
    number: '26',
    image: '',
    cover: '',
    customStyle: null
  };
}

function getWidgetGalleryPreview(type) {
  const previews = {
    profile: `
      <div class="wg-preview-profile">
        <div class="wg-preview-cover"></div>
        <div class="wg-preview-avatar"></div>
        <b>Your Name</b>
        <small>@your_id</small>
        <span>个人主页介绍</span>
      </div>
    `,
    number: `
      <div class="wg-preview-number">
        <small>MY NUMBER</small>
        <strong>26</strong>
        <span>Some title</span>
      </div>
    `,
    horizontal: `
      <div class="wg-preview-horizontal">
        <div class="wg-preview-image"></div>
        <div>
          <b>Your Name</b>
          <small>@your_id</small>
          <hr>
          <small>Some information</small>
        </div>
      </div>
    `,
    photo: `
      <div class="wg-preview-photo"></div>
    `,
    grid: `
      <div class="wg-preview-grid">
        <span>TEXT</span>
        <div></div>
        <span>INFO</span>
        <span>HELLO</span>
      </div>
    `
  };

  return previews[type] || '';
}

function openDesktopWidgetGallery() {
  if (!desktop || !widgetLayer) return;

  enterDesktopEdit();

  const editor = document.getElementById('desktopWidgetEditor');
  if (!editor) {
    alert('找不到 desktopWidgetEditor，请检查 HTML。');
    return;
  }

  editor.innerHTML = `
    <div class="widget-editor-panel widget-gallery-panel">
      <div class="widget-editor-heading">
        <h2>添加小组件</h2>
        <button type="button" id="closeWidgetGallery">×</button>
      </div>

      <p class="widget-gallery-desc">选择一个样式添加到桌面</p>

      <div class="widget-gallery-list">
        ${DESK_WIDGET_TYPES.map(item => `
          <button
            type="button"
            class="widget-gallery-item"
            data-add-widget="${item.type}"
          >
            <div class="widget-gallery-preview">
              ${getWidgetGalleryPreview(item.type)}
            </div>
            <div class="widget-gallery-info">
              <b>${item.name}</b>
              <span>${item.description}</span>
              <small>${item.size}</small>
            </div>
            <span class="widget-gallery-plus">＋</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;

  editor.classList.add('show');

  editor.querySelector('#closeWidgetGallery').onclick = () => {
    editor.classList.remove('show');
  };

  editor.querySelectorAll('[data-add-widget]').forEach(button => {
    button.onclick = () => {
      const type = button.dataset.addWidget;
      const data = createWidgetData(type);

      DESK.widgets.push(data);
      DESK.order.push(data.id);

      saveDesktop();
      renderDesktopWidgets();

      editor.classList.remove('show');

      // 添加完成后继续保持桌面编辑状态
      enterDesktopEdit();
    };
  });
}

/* =================================
   小组件编辑器
================================= */

function getWidgetTypeName(type) {
  const item = DESK_WIDGET_TYPES.find(v => v.type === type);
  return item?.name || '小组件';
}

function widgetInput(id, label, value, placeholder = '') {
  return `
    <label>${label}</label>
    <input
      id="${id}"
      value="${escapeDesk(value)}"
      placeholder="${escapeDesk(placeholder)}"
    >
  `;
}

function widgetTextarea(id, label, value, placeholder = '') {
  return `
    <label>${label}</label>
    <textarea
      id="${id}"
      placeholder="${escapeDesk(placeholder)}"
    >${escapeDesk(value)}</textarea>
  `;
}

function widgetFile(id, label, currentImage) {
  return `
    <label>${label}</label>
    <input type="file" id="${id}" accept="image/*">
    ${currentImage ? '<small class="widget-image-hint">已设置图片，不重新选择则保留原图</small>' : ''}
  `;
}

function readWidgetImage(input) {
  return new Promise((resolve, reject) => {
    const file = input?.files?.[0];

    if (!file) {
      resolve(null);
      return;
    }

    const reader = new FileReader();

    reader.onerror = () => reject(new Error('图片读取失败'));

    reader.onload = e => {
      const img = new Image();

      img.onerror = () => reject(new Error('图片格式无法读取'));

      img.onload = () => {
        const canvas = document.createElement('canvas');
        const max = 900;
        const scale = Math.min(1, max / Math.max(img.width, img.height));

        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };

      img.src = e.target.result;
    };

    reader.readAsDataURL(file);
  });
}

function addDesktopWidget(id) {
  const old = DESK.widgets.find(w => w.id === id);
  if (!old) return;

  const data = old;
  const editor = document.getElementById('desktopWidgetEditor');

  if (!editor) return;

  let fields = '';

  if (data.type === 'profile') {
    fields = `
      ${widgetInput('wTitle', '名字 / 标题', data.title)}
      ${widgetInput('wSubtitle', '副标题 / ID', data.subtitle)}
      ${widgetTextarea('wText1', '个性签名', data.text1)}
      ${widgetInput('wText3', '位置 / 来自', data.text3)}
      ${widgetFile('wImage', '上传头像', data.image)}
      ${widgetFile('wCover', '上传顶部背景照片', data.cover)}
    `;
  }

  if (data.type === 'number') {
    fields = `
      ${widgetInput('wSubtitle', '顶部小标题', data.subtitle)}
      ${widgetInput('wNumber', '显示数字', data.number)}
      ${widgetInput('wTitle', '主标题', data.title)}
      ${widgetInput('wText1', '补充文字', data.text1)}
    `;
  }

  if (data.type === 'horizontal') {
    fields = `
      ${widgetInput('wTitle', '名字 / 标题', data.title)}
      ${widgetInput('wSubtitle', '副标题', data.subtitle)}
      ${widgetInput('wText1', '文字内容一', data.text1)}
      ${widgetInput('wText2', '文字内容二', data.text2)}
      ${widgetFile('wImage', '上传图片', data.image)}
    `;
  }

  if (data.type === 'photo') {
    fields = `
      <div class="widget-photo-editor-preview">
        ${data.image
          ? `<img src="${data.image}" alt="当前照片">`
          : '<span>＋</span>'}
      </div>
      ${widgetFile('wImage', '更换照片', data.image)}
    `;
  }

  if (data.type === 'grid') {
    fields = `
      ${widgetInput('wTitle', '标题', data.title)}
      ${widgetInput('wText1', '文字内容一', data.text1)}
      ${widgetInput('wText2', '文字内容二', data.text2)}
      ${widgetInput('wText3', '文字内容三', data.text3)}
      ${widgetFile('wImage', '上传图片', data.image)}
    `;
  }

  editor.innerHTML = `
    <div class="widget-editor-panel">
      <div class="widget-editor-heading">
        <h2>编辑${getWidgetTypeName(data.type)}</h2>
        <button type="button" id="closeWidgetEditor">×</button>
      </div>

      <div class="widget-editor-fields">
        ${fields}
      </div>

      <button type="button" id="saveWidgetBtn">保存修改</button>

      <button
        type="button"
        id="restoreWidgetStyleBtn"
        class="widget-restore-style"
      >恢复原生样式</button>

      <button
        type="button"
        id="deleteWidgetBtn"
        class="widget-delete"
      >删除组件</button>

      <button
        type="button"
        id="cancelWidgetBtn"
        class="widget-cancel"
      >取消</button>
    </div>
  `;

  editor.classList.add('show');

  const closeEditor = () => {
    editor.classList.remove('show');
  };

  editor.querySelector('#closeWidgetEditor').onclick = closeEditor;
  editor.querySelector('#cancelWidgetBtn').onclick = closeEditor;

  /* 保存 */
  editor.querySelector('#saveWidgetBtn').onclick = async () => {
    const saveButton = editor.querySelector('#saveWidgetBtn');
    saveButton.disabled = true;
    saveButton.textContent = '保存中…';

    try {
      const getValue = fieldId => {
        const input = editor.querySelector('#' + fieldId);
        return input ? input.value : data[fieldId.replace('w', '').toLowerCase()];
      };

      const imageInput = editor.querySelector('#wImage');
      const coverInput = editor.querySelector('#wCover');

      const newImage = await readWidgetImage(imageInput);
      const newCover = await readWidgetImage(coverInput);

      if (newImage !== null) data.image = newImage;
      if (newCover !== null) data.cover = newCover;

      if (data.type !== 'photo') {
        const fieldsToSave = [
          'wTitle',
          'wSubtitle',
          'wText1',
          'wText2',
          'wText3',
          'wNumber'
        ];

        fieldsToSave.forEach(fieldId => {
          const input = editor.querySelector('#' + fieldId);
          if (input) {
            const key = fieldId.replace('w', '').toLowerCase();
            data[key] = input.value;
          }
        });
      }

      saveDesktop();
      renderDesktopWidgets();
      closeEditor();

      enterDesktopEdit();
    } catch (error) {
      alert(error.message || '图片保存失败，请重试');
      saveButton.disabled = false;
      saveButton.textContent = '保存修改';
    }
  };

  /* 恢复原生样式 */
  editor.querySelector('#restoreWidgetStyleBtn').onclick = () => {
    restoreDesktopWidgetNativeStyle(data.id);
    closeEditor();
  };

  /* 删除 */
  editor.querySelector('#deleteWidgetBtn').onclick = () => {
    if (!confirm('确定删除这个小组件吗？')) return;

    DESK.widgets = DESK.widgets.filter(w => w.id !== data.id);
    DESK.order = DESK.order.filter(v => v !== data.id);
    delete DESK.positions[data.id];

    saveDesktop();
    renderDesktopWidgets();
    closeEditor();

    enterDesktopEdit();
  };
}

/* =================================
   恢复原生样式
================================= */

function restoreDesktopWidgetNativeStyle(id) {
  const widget = DESK.widgets.find(w => w.id === id);
  if (!widget) return;

  // 清除组件保存的自定义样式覆盖，不动用户内容和图片
  widget.customStyle = null;
  widget.style = null;

  const el = widgetLayer.querySelector(`[data-widget-id="${id}"]`);

  if (el) {
    el.className = `desktop-widget widget-${widget.type}`;
    el.removeAttribute('style');
  }

  saveDesktop();
  renderDesktopWidgets();
  arrangeDesktop();

  enterDesktopEdit();
}

/* =================================
   HTML 特殊字符处理
================================= */

function escapeDesk(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[c]);
}

/* =================================
   绘制桌面组件
================================= */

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
          ${image ? `<img class="widget-avatar" src="${image}">` : ''}
          <h3>${escapeDesk(w.title)}</h3>
          <p>${escapeDesk(w.subtitle)}</p>
          <p>${escapeDesk(w.text1)}</p>
          <p>📍 ${escapeDesk(w.text3)}</p>
        </div>
      `;
    }

    if (w.type === 'number') {
      el.innerHTML = `
        <p>${escapeDesk(w.subtitle)}</p>
        <strong>${escapeDesk(w.number)}</strong>
        <p>${escapeDesk(w.title)}</p>
        <p>${escapeDesk(w.text1)}</p>
      `;
    }

    if (w.type === 'horizontal') {
      el.innerHTML = `
        ${image ? `<img src="${image}">` : ''}
        <div class="widget-lines">
          <b>${escapeDesk(w.title)}</b><br>
          ${escapeDesk(w.subtitle)}<hr>
          ${escapeDesk(w.text1)}<hr>
          ${escapeDesk(w.text2)}
        </div>
      `;
    }

    if (w.type === 'photo') {
      el.innerHTML = image
        ? `<img class="widget-photo-image" src="${image}" alt="照片">`
        : `<div class="widget-photo-empty">＋</div>`;
    }

    if (w.type === 'grid') {
      el.innerHTML = `
        <span>${escapeDesk(w.text1)}</span>
        ${image ? `<img src="${image}">` : ''}
        <span>${escapeDesk(w.text2)}</span>
        <span>${escapeDesk(w.text3)}</span>
        <span>${escapeDesk(w.title)}</span>
      `;
    }

    el.addEventListener('click', e => {
      if (!DESK.moved) {
        e.stopPropagation();
        addDesktopWidget(w.id);
      }
    });

    widgetLayer.appendChild(el);
  });

  arrangeDesktop();
}

/* =================================
   小组件预览样式
================================= */

(function installWidgetGalleryStyles() {
  if (document.getElementById('deskWidgetExtraStyles')) return;

  const style = document.createElement('style');
  style.id = 'deskWidgetExtraStyles';

  style.textContent = `
    .desktop-widget.widget-photo {
      display: block !important;
      overflow: hidden !important;
      padding: 0 !important;
      box-sizing: border-box;
      border-radius: 20px;
    }

    .desktop-widget.widget-photo .widget-photo-image {
      display: block !important;
      width: 100% !important;
      height: 100% !important;
      object-fit: cover !important;
      border-radius: inherit;
    }

    .desktop-widget.widget-photo .widget-photo-empty {
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      font-size: 30px;
      color: rgba(255,255,255,.85);
      background: rgba(255,255,255,.18);
    }

    .widget-editor-heading {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 18px;
    }

    .widget-editor-heading h2 {
      margin: 0;
    }

    .widget-editor-heading button {
      width: 34px;
      height: 34px;
      border: 0;
      border-radius: 50%;
      font-size: 22px;
      background: rgba(128,128,128,.15);
    }

    .widget-gallery-desc {
      opacity: .65;
      margin-bottom: 16px;
    }

    .widget-gallery-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .widget-gallery-item {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      padding: 12px;
      border: 1px solid rgba(128,128,128,.18);
      border-radius: 16px;
      background: rgba(128,128,128,.08);
      color: inherit;
      text-align: left;
    }

    .widget-gallery-preview {
      width: 100px;
      height: 76px;
      flex-shrink: 0;
      overflow: hidden;
      border-radius: 10px;
      background: rgba(128,128,128,.12);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .widget-gallery-info {
      display: flex;
      flex: 1;
      min-width: 0;
      flex-direction: column;
      gap: 5px;
    }

    .widget-gallery-info span,
    .widget-gallery-info small {
      font-size: 12px;
      opacity: .65;
    }

    .widget-gallery-plus {
      font-size: 24px;
      opacity: .7;
    }

    .wg-preview-profile,
    .wg-preview-number,
    .wg-preview-horizontal,
    .wg-preview-grid {
      width: 100%;
      height: 100%;
      padding: 8px;
      box-sizing: border-box;
      background: rgba(128,128,128,.12);
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 4px;
      overflow: hidden;
      font-size: 9px;
    }

    .wg-preview-cover {
      height: 18px;
      background: rgba(128,128,128,.35);
      border-radius: 5px;
    }

    .wg-preview-avatar {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: rgba(128,128,128,.5);
    }

    .wg-preview-number strong {
      font-size: 26px;
    }

    .wg-preview-horizontal {
      flex-direction: row;
      align-items: center;
      gap: 8px;
    }

    .wg-preview-image {
      width: 35px;
      height: 45px;
      flex-shrink: 0;
      border-radius: 5px;
      background: rgba(128,128,128,.4);
    }

    .wg-preview-horizontal > div:last-child {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .wg-preview-photo {
      width: 68px;
      height: 68px;
      border-radius: 9px;
      background: linear-gradient(135deg, #b8c7bd, #798e9b);
    }

    .wg-preview-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      grid-template-rows: 1fr 1fr;
    }

    .wg-preview-grid span,
    .wg-preview-grid div {
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(128,128,128,.15);
      border-radius: 4px;
    }

    .widget-restore-style {
      background: #777 !important;
      color: white !important;
      margin-top: 8px;
    }

    .widget-cancel {
      background: #888 !important;
      color: white !important;
    }

    .widget-photo-editor-preview {
      width: 130px;
      height: 130px;
      margin: 10px auto 18px;
      border-radius: 18px;
      overflow: hidden;
      display: flex;
      justify-content: center;
      align-items: center;
      background: rgba(128,128,128,.15);
      font-size: 32px;
    }

    .widget-photo-editor-preview img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .widget-image-hint {
      display: block;
      opacity: .6;
      font-size: 12px;
      margin-top: 5px;
    }
  `;

  document.head.appendChild(style);
})();

/* =================================
   窗口变化与初始化
================================= */

window.addEventListener('resize', () => {
  if (desktop && desktop.classList.contains('active')) {
    arrangeDesktop();
  }
});

window.addEventListener('load', initDesktop);
