// === ui.js 完整代码 ===

function openView(viewId) {
  if (document.activeElement) {
    document.activeElement.blur();
  }
  window.scrollTo(0, 0);
  document.body.scrollTop = 0;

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

function switchTab(tabName) {
  const tabs = document.querySelectorAll('.tab-item');
  tabs.forEach(t => t.classList.remove('active'));
  
  const actionBtn = document.getElementById('wechatActionBtn');
  
  if (tabName === 'chats') {
    tabs[0].classList.add('active');
    document.getElementById('tabChats').style.display = 'block';
    document.getElementById('tabContacts').style.display = 'none';
    document.getElementById('wechatTitle').innerText = '微信';
    actionBtn.innerText = '＋聊天';
    actionBtn.onclick = openSelectContactView;
    renderChats();
  } else {
    tabs[1].classList.add('active');
    document.getElementById('tabChats').style.display = 'none';
    document.getElementById('tabContacts').style.display = 'block';
    document.getElementById('wechatTitle').innerText = '通讯录';
    actionBtn.innerText = '＋添加';
    actionBtn.onclick = () => openContactForm();
    renderContacts();
  }
}

// === 新增：切换 API Key 可见状态的小眼睛 ===
function toggleApiKeyVisibility() {
  const input = document.getElementById('apiKeyInput');
  const eye = document.getElementById('apiKeyEye');
  if (input.type === 'password') {
    input.type = 'text';
    eye.innerText = '🙈'; // 闭眼图标
  } else {
    input.type = 'password';
    eye.innerText = '👁️'; // 睁眼图标
  }
}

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
