
/* =================================
   WaiWai 自定义桌面系统
================================= */

const DESK = {
  positions: JSON.parse(localStorage.getItem('desk_positions') || '{}'),
  widgets: JSON.parse(localStorage.getItem('desk_widgets') || '[]'),
  editing: false,
  timer: null,
  dragging: null,
  moved: false
};

const desktop = document.getElementById('desktop');
const widgetLayer = document.getElementById('desktopWidgetLayer');

function saveDesktop() {
  localStorage.setItem('desk_positions', JSON.stringify(DESK.positions));
  localStorage.setItem('desk_widgets', JSON.stringify(DESK.widgets));
}

// 初始化桌面图标位置
function initDesktop() {
  const icons = [...desktop.querySelectorAll('.app-icon')];
  const width = desktop.clientWidth;

  icons.forEach((icon, i) => {
    const id = icon.querySelector('.label')?.textContent || String(i);

    if (!DESK.positions[id]) {
      const col = i % 4;
      const row = Math.floor(i / 4);
      DESK.positions[id] = {
        x: (col + 0.5) * 0.25,
        y: 0.10 + row * 0.105
      };
    }

    const p = DESK.positions[id];
    icon.style.left = `calc(${p.x * 100}% - 32px)`;
    icon.style.top = `${p.y * desktop.clientHeight}px`;
    icon.dataset.deskId = id;
  });

  renderDesktopWidgets();
}

// 进入编辑模式
function enterDesktopEdit() {
  if (DESK.editing) return;

  DESK.editing = true;
  desktop.classList.add('editing');
}

// 退出编辑模式
function exitDesktopEdit() {
  DESK.editing = false;
  desktop.classList.remove('editing');
  saveDesktop();
}

// 拖动开始
function startDesktopDrag(el, e) {
  const rect = el.getBoundingClientRect();

  DESK.dragging = {
    el,
    offsetX: e.clientX - rect.left,
    offsetY: e.clientY - rect.top
  };
}

// 拖动过程
function moveDesktopDrag(e) {
  if (!DESK.editing || !DESK.dragging) return;

  const el = DESK.dragging.el;
  const rect = desktop.getBoundingClientRect();

  let x = e.clientX - rect.left - DESK.dragging.offsetX;
  let y = e.clientY - rect.top - DESK.dragging.offsetY;

  x = Math.max(0, Math.min(x, rect.width - el.offsetWidth));
  y = Math.max(55, Math.min(y, rect.height - el.offsetHeight - 20));

  el.style.left = x + 'px';
  el.style.top = y + 'px';

  DESK.moved = true;
}

// 桌面长按与拖动
desktop.addEventListener('pointerdown', e => {
  const el = e.target.closest('.app-icon, .desktop-widget');
  if (!el || e.target.closest('#desktopEditTools')) return;

  DESK.moved = false;

  if (DESK.editing) {
    if (el.classList.contains('desktop-widget')) {
      if (e.target.closest('.widget-delete')) return;
    }
    startDesktopDrag(el, e);
    el.setPointerCapture?.(e.pointerId);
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
    if (Math.abs(e.movementX) + Math.abs(e.movementY) > 8) {
      clearTimeout(DESK.timer);
      DESK.timer = null;
    }
  }

  moveDesktopDrag(e);
});

function finishDesktopDrag() {
  clearTimeout(DESK.timer);
  DESK.timer = null;

  if (DESK.dragging) {
    const el = DESK.dragging.el;
    const rect = desktop.getBoundingClientRect();
    const id = el.dataset.deskId || el.dataset.widgetId;

    if (id) {
      DESK.positions[id] = {
  x: el.classList.contains('app-icon')
    ? (parseFloat(el.style.left) + el.offsetWidth / 2) / rect.width
    : parseFloat(el.style.left) / rect.width,

  y: parseFloat(el.style.top) / rect.height
};

      if (el.dataset.widgetId) {
        const w = DESK.widgets.find(v => v.id === id);
        if (w) {
          w.x = DESK.positions[id].x;
          w.y = DESK.positions[id].y;
        }
      }
    }

    DESK.dragging = null;
    saveDesktop();
  }
}

desktop.addEventListener('pointerup', finishDesktopDrag);
desktop.addEventListener('pointercancel', finishDesktopDrag);

// 编辑模式禁止误打开 App
desktop.addEventListener('click', e => {
  if (DESK.editing) {
    const icon = e.target.closest('.app-icon');
    if (icon) {
      e.preventDefault();
      e.stopPropagation();
    }
  }
}, true);

// 阻止长按弹出浏览器菜单
desktop.addEventListener('contextmenu', e => {
  if (e.target.closest('.app-icon, .desktop-widget')) {
    e.preventDefault();
  }
});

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

    const p = DESK.positions[w.id] || {x:w.x, y:w.y};
    el.style.left = `${p.x * 100}%`;
    el.style.top = `${p.y * desktop.clientHeight}px`;

    el.addEventListener('click', e => {
      if (DESK.editing && !DESK.moved) {
        e.stopPropagation();
        addDesktopWidget(w.id);
      }
    });

    widgetLayer.appendChild(el);
  });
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
