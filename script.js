let contacts = [];
let worldBooks = []; 

let currentContactId = null;
let editingContactId = null;
let editingWbId = null; 
let tempAvatarBase64 = '';
let isWaitingForAi = false;

document.addEventListener('DOMContentLoaded', () => {
  loadTheme(); 
  loadSettings();
  loadContacts();
  loadWorldBooks();
  renderContacts();
  renderChats();
  renderWorldBooks();
});

function openView(viewId) {
  // 1. 强制收起软键盘，并修复 iOS 页面上移的空白偏移
  if (document.activeElement) {
    document.activeElement.blur();
  }
  window.scrollTo(0, 0);
  document.body.scrollTop = 0;

  // 2. 切换视图
  document.querySelectorAll('.view').forEach(el => el.classList.remove('active'));
  document.getElementById(viewId).classList.add('active');
  
  if (viewId !== 'chatRoom') {
     isWaitingForAi = false;
     updateSendButtonState();
  }
  if (viewId === 'worldBookMainView') {
    renderWorldBooks();
  }
}

// === 核心修改：动态切换顶部按钮功能 ===
function switchTab(tabName) {
  const tabs = document.querySelectorAll('.tab-item');
  tabs.forEach(t => t.classList.remove('active'));
  
  const actionBtn = document.getElementById('wechatActionBtn');
  
  if (tabName === 'chats') {
    tabs[0].classList.add('active');
    document.getElementById('tabChats').style.display = 'block';
    document.getElementById('tabContacts').style.display = 'none';
    document.getElementById('wechatTitle').innerText = '微信';
    // 在微信栏，点击+号发起聊天
    actionBtn.innerText = '＋聊天';
    actionBtn.onclick = openSelectContactView;
    renderChats();
  } else {
    tabs[1].classList.add('active');
    document.getElementById('tabChats').style.display = 'none';
    document.getElementById('tabContacts').style.display = 'block';
    document.getElementById('wechatTitle').innerText = '通讯录';
    // 在通讯录栏，点击+号添加角色
    actionBtn.innerText = '＋添加';
    actionBtn.onclick = () => openContactForm();
    renderContacts();
  }
}

// === 核心修改：从通讯录选择角色发起聊天 ===
function openSelectContactView() {
  const container = document.getElementById('selectContactListContainer');
  container.innerHTML = '';
  contacts.forEach(c => {
    const item = document.createElement('div');
    item.className = 'list-item';
    item.onclick = () => openChatRoom(c.id);
    
    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    if (c.avatar) avatar.innerHTML = `<img src="${c.avatar}" style="width:100%;height:100%;object-fit:cover;">`;
    else avatar.innerText = c.name.charAt(0);
    
    const info = document.createElement('div');
    info.className = 'info';
    info.innerHTML = `<div class="name">${c.name}</div><div class="desc">${c.persona}</div>`;
    
    item.appendChild(avatar);
    item.appendChild(info);
    container.appendChild(item);
  });
  openView('selectContactView');
}

// === 系统美化功能 (Theme) ===
function loadTheme() {
  const savedWallpaper = localStorage.getItem('theme_wallpaper');
  if (savedWallpaper) applyThemeWallpaper(savedWallpaper);
  
  loadCustomFontFromDB(); 
  
  const savedIcons = JSON.parse(localStorage.getItem('theme_icons') || '{}');
  applyThemeIcons(savedIcons);
}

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

// --- IndexedDB 字体数据库支持 ---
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

// === 世界书管理 ===
function loadWorldBooks() {
  const data = localStorage.getItem('wechat_worldbooks');
  if (data) worldBooks = JSON.parse(data);
}

function saveWorldBooks() {
  localStorage.setItem('wechat_worldbooks', JSON.stringify(worldBooks));
}

function toggleWbTriggerMode() {
  const mode = document.getElementById('formWbTriggerMode').value;
  document.getElementById('wbKeywordGroup').style.display = mode === 'always' ? 'none' : 'block';
}

function renderWorldBooks() {
  const container = document.getElementById('wbListContainer');
  container.innerHTML = '';
  
  if (worldBooks.length === 0) {
    container.innerHTML = '<div style="text-align:center; padding: 30px; color: #999; font-size: 14px;">暂无世界书词条，点击右上角添加</div>';
    return;
  }

  worldBooks.forEach(wb => {
    const item = document.createElement('div');
    item.className = 'list-item';
    item.onclick = () => openWorldBookForm(wb.id);

    const icon = document.createElement('div');
    icon.className = 'avatar';
    icon.style.background = '#e1b12c';
    icon.style.fontSize = '14px';
    icon.innerText = 'W';

    let bindName = '🌍全局';
    if (wb.bindContactId && wb.bindContactId !== 'all') {
      let c = contacts.find(x => x.id === wb.bindContactId);
      bindName = c ? `👤 ${c.name}` : '👤 已删角色';
    }
    let triggerModeName = wb.triggerMode === 'always' ? '⚡常驻' : '🔑关键词';
    let tagsHTML = `<span style="font-size:10px; background:#e8f4ff; color:#007aff; padding:2px 4px; border-radius:4px;">${bindName}</span>
                    <span style="font-size:10px; background:#fff2e8; color:#ff9500; padding:2px 4px; border-radius:4px;">${triggerModeName}</span>`;
    
    let keyHTML = wb.triggerMode === 'always' ? '(全部消息强制注入)' : wb.keywords.join(', ');

    const info = document.createElement('div');
    info.className = 'info';
    info.innerHTML = `<div class="name">${tagsHTML} <span style="font-size:15px;">${keyHTML}</span></div><div class="desc">${wb.content}</div>`;

    item.appendChild(icon);
    item.appendChild(info);
    container.appendChild(item);
  });
}

function openWorldBookForm(wbId = null) {
  editingWbId = wbId;
  
  const bindSelect = document.getElementById('formWbBindContact');
  bindSelect.innerHTML = '<option value="all">🌍 全局有效 (所有角色)</option>';
  contacts.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.innerText = '👤 仅针对角色: ' + c.name;
    bindSelect.appendChild(opt);
  });

  const titleEl = document.getElementById('wbFormTitle');
  const keywordInput = document.getElementById('formWbKeywords');
  const contentInput = document.getElementById('formWbContent');
  const posSelect = document.getElementById('formWbPosition');
  const triggerModeSelect = document.getElementById('formWbTriggerMode');
  const delBtn = document.getElementById('deleteWbBtn');

  if (wbId) {
    const wb = worldBooks.find(x => x.id === wbId);
    titleEl.innerText = '修改词条';
    keywordInput.value = wb.keywords ? wb.keywords.join(',') : '';
    contentInput.value = wb.content;
    posSelect.value = wb.position || 'system_after';
    triggerModeSelect.value = wb.triggerMode || 'keyword';
    bindSelect.value = wb.bindContactId || 'all';
    delBtn.style.display = 'block';
  } else {
    titleEl.innerText = '添加词条';
    keywordInput.value = '';
    contentInput.value = '';
    posSelect.value = 'system_after';
    triggerModeSelect.value = 'keyword';
    bindSelect.value = 'all';
    delBtn.style.display = 'none';
  }
  
  toggleWbTriggerMode();
  openView('worldBookFormView');
}

function saveWorldBook() {
  const triggerMode = document.getElementById('formWbTriggerMode').value;
  const bindContactId = document.getElementById('formWbBindContact').value;
  const keywordStr = document.getElementById('formWbKeywords').value.trim();
  const content = document.getElementById('formWbContent').value.trim();
  const position = document.getElementById('formWbPosition').value;

  if (!content) return alert('请填写插入内容！');
  if (triggerMode === 'keyword' && !keywordStr) return alert('关键词触发模式下，必须填写关键词！');
  
  let keywords = [];
  if (triggerMode === 'keyword') {
    keywords = keywordStr.replace(/，/g, ',').split(',').map(k => k.trim()).filter(k => k);
  }

  if (editingWbId) {
    const wb = worldBooks.find(x => x.id === editingWbId);
    wb.triggerMode = triggerMode;
    wb.bindContactId = bindContactId;
    wb.keywords = keywords;
    wb.content = content;
    wb.position = position;
  } else {
    worldBooks.push({
      id: 'wb_' + Date.now(),
      triggerMode: triggerMode,
      bindContactId: bindContactId,
      keywords: keywords,
      content: content,
      position: position
    });
  }
  saveWorldBooks();
  openView('worldBookMainView');
}

function deleteWorldBook() {
  if(confirm('确定要删除这个词条吗？')) {
    worldBooks = worldBooks.filter(wb => wb.id !== editingWbId);
    saveWorldBooks();
    openView('worldBookMainView');
  }
}

// === API 设置管理 ===
function loadSettings() {
  document.getElementById('apiKeyInput').value = localStorage.getItem('apiKey') || '';
  document.getElementById('apiUrlInput').value = localStorage.getItem('apiUrl') || 'https://api.openai.com/v1';
  const savedModel = localStorage.getItem('apiModel');
  if (savedModel) {
    const sel = document.getElementById('apiModelInput');
    sel.innerHTML = `<option value="${savedModel}">${savedModel}</option>`;
    sel.value = savedModel;
  }
}

function saveSettings() {
  localStorage.setItem('apiKey', document.getElementById('apiKeyInput').value.trim());
  localStorage.setItem('apiUrl', document.getElementById('apiUrlInput').value.trim());
  localStorage.setItem('apiModel', document.getElementById('apiModelInput').value.trim());
  alert('配置已保存！');
  openView('desktop');
}

function showStatus(text, color = '#666') {
  const div = document.getElementById('statusInfo');
  div.style.display = 'block';
  div.style.color = color;
  div.innerText = text;
}

async function fetchModels() {
  let baseUrl = document.getElementById('apiUrlInput').value.trim();
  const apiKey = document.getElementById('apiKeyInput').value.trim();
  if (!baseUrl) return alert('请先填写【API 基础地址】！');

  baseUrl = baseUrl.replace(/\/+$/, '');
  if (baseUrl.endsWith('/chat/completions')) baseUrl = baseUrl.replace('/chat/completions', '');

  const selectEl = document.getElementById('apiModelInput');
  selectEl.innerHTML = '<option value="">正在获取...</option>';
  showStatus('⏳ 正在向接口请求...', '#ff9500');

  let models = [];
  try {
    const urlObj = new URL(baseUrl);
    const origin = urlObj.origin;
    const headers = { 'Content-Type': 'application/json' };
    if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`;

    let isLocalOllama = false;
    try {
      const oRes = await fetch(origin + '/api/tags');
      if (oRes.ok) {
        const oData = await oRes.json();
        if (oData.models) {
          models = oData.models.map(m => m.name);
          isLocalOllama = true;
        }
      }
    } catch (e) { }

    if (!isLocalOllama) {
      const cRes = await fetch(baseUrl + '/models', { headers });
      if (cRes.ok) {
        const cData = await cRes.json();
        if (cData.data) models = cData.data.map(m => m.id);
      } else {
        throw new Error('HTTP ' + cRes.status);
      }
    }

    if (models.length > 0) {
      showStatus(`✅ 成功获取 ${models.length} 个模型！`, '#07c160');
      selectEl.innerHTML = '';
      models.forEach(m => {
        const opt = document.createElement('option');
        opt.value = m;
        opt.innerText = m;
        selectEl.appendChild(opt);
      });
      const savedModel = localStorage.getItem('apiModel');
      if (savedModel && models.includes(savedModel)) selectEl.value = savedModel;
    } else {
      showStatus('❌ 接口连接成功，但没有返回任何可用模型。', 'red');
      selectEl.innerHTML = '<option value="">未获取到模型</option>';
    }
  } catch (error) {
    showStatus(`❌ 获取失败: ${error.message}`, 'red');
    selectEl.innerHTML = '<option value="">获取失败</option>';
  }
}

// === 联系人与聊天记录管理 ===
function loadContacts() {
  const data = localStorage.getItem('wechat_contacts');
  if (data) {
    contacts = JSON.parse(data);
  } else {
    contacts = [{
      id: 'default_1',
      name: '小助手',
      persona: '你是一个热心的AI助理，用简短友好的语言回答问题。',
      greeting: '你好！我是小助手，请问有什么可以帮您？',
      avatar: '',
      history: [{ sender: 'bot', text: '你好！我是小助手，请问有什么可以帮您？' }]
    }];
    saveContacts();
  }
}

function saveContacts() {
  localStorage.setItem('wechat_contacts', JSON.stringify(contacts));
}

function handleAvatarUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const maxSize = 200;
      let width = img.width, height = img.height;
      if (width > height && width > maxSize) { height *= maxSize / width; width = maxSize; } 
      else if (height > maxSize) { width *= maxSize / height; height = maxSize; }
      canvas.width = width; canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      
      tempAvatarBase64 = canvas.toDataURL('image/jpeg', 0.8);
      document.getElementById('avatarPreview').src = tempAvatarBase64;
      document.getElementById('avatarPreview').style.display = 'block';
      document.getElementById('avatarPlaceholder').style.display = 'none';
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function openContactForm(contactId = null) {
  editingContactId = contactId;
  const titleEl = document.getElementById('contactFormTitle');
  const nameInput = document.getElementById('formContactName');
  const personaInput = document.getElementById('formContactPersona');
  const greetingInput = document.getElementById('formContactGreeting');
  const avatarPreview = document.getElementById('avatarPreview');
  const avatarPlaceholder = document.getElementById('avatarPlaceholder');
  const goChatBtn = document.getElementById('goChatBtn');
  const delBtn = document.getElementById('deleteContactBtn');

  if (contactId) {
    const c = contacts.find(x => x.id === contactId);
    titleEl.innerText = '修改联系人资料';
    nameInput.value = c.name;
    personaInput.value = c.persona;
    greetingInput.value = c.greeting || '';
    tempAvatarBase64 = c.avatar || '';
    goChatBtn.style.display = 'block';
    delBtn.style.display = 'block';
  } else {
    titleEl.innerText = '添加新角色';
    nameInput.value = '';
    personaInput.value = '';
    greetingInput.value = '';
    tempAvatarBase64 = '';
    goChatBtn.style.display = 'none';
    delBtn.style.display = 'none';
  }
  
  if (tempAvatarBase64) {
    avatarPreview.src = tempAvatarBase64;
    avatarPreview.style.display = 'block';
    avatarPlaceholder.style.display = 'none';
  } else {
    avatarPreview.src = '';
    avatarPreview.style.display = 'none';
    avatarPlaceholder.style.display = 'block';
  }
  openView('contactFormView');
}

function saveContact() {
  const name = document.getElementById('formContactName').value.trim();
  const persona = document.getElementById('formContactPersona').value.trim();
  const greeting = document.getElementById('formContactGreeting').value.trim();

  if (!name || !persona) return alert('请填写名字和人设！');

  if (editingContactId) {
    const c = contacts.find(x => x.id === editingContactId);
    c.name = name;
    c.persona = persona;
    c.greeting = greeting;
    c.avatar = tempAvatarBase64;
  } else {
    const newContact = {
      id: 'contact_' + Date.now(),
      name: name,
      persona: persona,
      greeting: greeting,
      avatar: tempAvatarBase64,
      history: []
    };
    if (greeting) newContact.history.push({ sender: 'bot', text: greeting });
    contacts.push(newContact);
  }
  saveContacts();
  switchTab('contacts');
  openView('wechatView');
}

function goToChatFromForm() {
  if (editingContactId) openChatRoom(editingContactId);
}

function deleteContact() {
  if(confirm('确定要删除这个角色吗？')) {
    contacts = contacts.filter(c => c.id !== editingContactId);
    saveContacts();
    switchTab('contacts');
    openView('wechatView');
  }
}

function renderContacts() {
  const container = document.getElementById('contactListContainer');
  container.innerHTML = '';
  contacts.forEach(c => {
    const item = document.createElement('div');
    item.className = 'list-item';
    item.onclick = () => openContactForm(c.id);
    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    if (c.avatar) avatar.innerHTML = `<img src="${c.avatar}" style="width:100%;height:100%;object-fit:cover;">`;
    else avatar.innerText = c.name.charAt(0);
    const info = document.createElement('div');
    info.className = 'info';
    info.innerHTML = `<div class="name">${c.name}</div><div class="desc">${c.persona}</div>`;
    item.appendChild(avatar);
    item.appendChild(info);
    container.appendChild(item);
  });
}

function renderChats() {
  const container = document.getElementById('chatListContainer');
  container.innerHTML = '';
  contacts.forEach(c => {
    const item = document.createElement('div');
    item.className = 'list-item';
    item.onclick = () => openChatRoom(c.id);
    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    if (c.avatar) avatar.innerHTML = `<img src="${c.avatar}" style="width:100%;height:100%;object-fit:cover;">`;
    else avatar.innerText = c.name.charAt(0);
    let lastMsg = '暂无消息';
    if (c.history.length > 0) lastMsg = c.history[c.history.length - 1].text;
    const info = document.createElement('div');
    info.className = 'info';
    info.innerHTML = `<div class="name">${c.name}</div><div class="desc">${lastMsg}</div>`;
    item.appendChild(avatar);
    item.appendChild(info);
    container.appendChild(item);
  });
}

function openChatRoom(contactId) {
  currentContactId = contactId;
  isWaitingForAi = false;
  updateSendButtonState();
  const contact = contacts.find(c => c.id === contactId);
  document.getElementById('chatRoomTitle').innerText = contact.name;
  document.getElementById('typingStatus').style.display = 'none';
  renderMessages();
  openView('chatRoom');
}

function renderMessages() {
  const historyContainer = document.getElementById('chatHistory');
  historyContainer.innerHTML = '';
  const contact = contacts.find(c => c.id === currentContactId);

  contact.history.forEach(msg => {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${msg.sender}`;
    
    const avatarDiv = document.createElement('div');
    avatarDiv.className = 'msg-avatar';
    if (msg.sender === 'user') {
      avatarDiv.innerText = '我';
    } else {
      if (contact.avatar) avatarDiv.innerHTML = `<img src="${contact.avatar}" style="width:100%;height:100%;object-fit:cover;">`;
      else avatarDiv.innerText = contact.name.charAt(0);
    }

    const bubbleDiv = document.createElement('div');
    bubbleDiv.className = 'bubble';
    bubbleDiv.innerText = msg.text;

    msgDiv.appendChild(avatarDiv);
    msgDiv.appendChild(bubbleDiv);
    historyContainer.appendChild(msgDiv);
  });
  historyContainer.scrollTop = historyContainer.scrollHeight;
}

function updateSendButtonState() {
  const btn = document.getElementById('sendMsgBtn');
  const input = document.getElementById('msgInput');
  if (isWaitingForAi) {
    btn.innerText = '生成回复';
    input.value = '';
    input.placeholder = '点击右侧按钮生成AI回复...';
    input.disabled = true;
    btn.style.backgroundColor = '#007aff';
  } else {
    btn.innerText = '发送';
    input.placeholder = '发送消息...';
    input.disabled = false;
    btn.style.backgroundColor = '#07c160';
    
    if (document.getElementById('chatRoom').classList.contains('active')) {
        input.focus();
    }
  }
}

// === 核心逻辑: 世界书拼装 ===
function extractWorldBookInjects(textContext, contactId) {
    let injections = { system_before: [], system_after: [], user_before: [], user_after: [] };
    
    worldBooks.forEach(wb => {
        if (wb.bindContactId && wb.bindContactId !== 'all' && wb.bindContactId !== contactId) return; 
        
        let triggered = false;
        if (wb.triggerMode === 'always') triggered = true;
        else if (wb.keywords && wb.keywords.length > 0) triggered = wb.keywords.some(kw => textContext.includes(kw));
        
        if (triggered && injections[wb.position]) injections[wb.position].push(wb.content);
    });
    return injections;
}

// === 核心逻辑: 发送消息 ===
async function sendMessage() {
  if (!currentContactId) return;

  if (!isWaitingForAi) {
    const input = document.getElementById('msgInput');
    const text = input.value.trim();
    if (!text) return;

    const contact = contacts.find(c => c.id === currentContactId);
    contact.history.push({ sender: 'user', text: text });
    saveContacts();
    renderMessages();
    input.value = '';
    
    isWaitingForAi = true;
    updateSendButtonState();
    
  } else {
    const apiKey = localStorage.getItem('apiKey') || '';
    let apiUrl = localStorage.getItem('apiUrl'); 
    const apiModel = localStorage.getItem('apiModel');

    if (!apiUrl || !apiModel) {
      alert('请先在桌面【设置】中配置 API 接口和选择模型！');
      isWaitingForAi = false;
      updateSendButtonState();
      return;
    }

    apiUrl = apiUrl.trim().replace(/\/+$/, '');
    if (!apiUrl.endsWith('/chat/completions')) apiUrl += '/chat/completions';

    const contact = contacts.find(c => c.id === currentContactId);
    
    let lastUserMsg = "";
    for (let i = contact.history.length - 1; i >= 0; i--) {
        if (contact.history[i].sender === 'user') {
            lastUserMsg = contact.history[i].text;
            break;
        }
    }
    
    let injections = extractWorldBookInjects(lastUserMsg, currentContactId);
    const messagesPayload = [];
    
    let systemContent = "";
    if (injections.system_before.length > 0) systemContent += injections.system_before.join("\n") + "\n\n";
    systemContent += contact.persona;
    if (injections.system_after.length > 0) systemContent += "\n\n" + injections.system_after.join("\n");
    
    messagesPayload.push({ role: "system", content: systemContent });

    const recentHistory = contact.history.slice(-10);
    
    recentHistory.forEach((m, index) => {
      let msgRole = m.sender === 'user' ? 'user' : 'assistant';
      let msgContent = m.text;
      
      if (index === recentHistory.length - 1 && msgRole === 'user') {
          let finalUserText = "";
          if (injections.user_before.length > 0) finalUserText += injections.user_before.join("\n") + "\n\n";
          finalUserText += msgContent;
          if (injections.user_after.length > 0) finalUserText += "\n\n" + injections.user_after.join("\n");
          msgContent = finalUserText;
      }
      messagesPayload.push({ role: msgRole, content: msgContent });
    });

    document.getElementById('typingStatus').style.display = 'block';
    const sendBtn = document.getElementById('sendMsgBtn');
    sendBtn.disabled = true;
    sendBtn.innerText = '生成中...';
    sendBtn.style.backgroundColor = '#999';

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({ model: apiModel, messages: messagesPayload, temperature: 0.7 })
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error.message || '接口调用异常');

      const botReply = data.choices[0].message.content;
      contact.history.push({ sender: 'bot', text: botReply });
      
    } catch (error) {
      contact.history.push({ sender: 'bot', text: `❌ 出错了: ${error.message}` });
    } finally {
      document.getElementById('typingStatus').style.display = 'none';
      isWaitingForAi = false;
      sendBtn.disabled = false;
      updateSendButtonState();
      saveContacts();
      renderMessages();
    }
  }
}

document.getElementById('msgInput').addEventListener('keypress', function(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (!isWaitingForAi) sendMessage();
  }
});
