// === 联系人和聊天管理 ===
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
  
  // 打开聊天室时清空残留文字，并重置按钮状态
  document.getElementById('msgInput').value = '';
  updateSendButtonState();
  
  const contact = contacts.find(c => c.id === contactId);
  document.getElementById('chatRoomTitle').innerText = contact.name; 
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

// === 核心修改 1：动态判定输入框状态，自动变换发送按钮的文字和颜色 ===
function updateSendButtonState() {
  const btn = document.getElementById('sendMsgBtn');
  const input = document.getElementById('msgInput');
  const text = input.value.trim();
  
  // 如果 API 正在请求中，全面锁定
  if (isWaitingForAi) {
    btn.innerText = '生成中...';
    input.disabled = true;
    btn.disabled = true;
    btn.style.backgroundColor = '#999'; 
  } else {
    // 恢复激活
    input.disabled = false;
    btn.disabled = false;
    
    // 如果框里没字，就是触发AI的状态
    if (text === '') {
      btn.innerText = '生成回复';
      btn.style.backgroundColor = '#333'; 
    } else {
      // 框里有字，就是发送用户消息的状态
      btn.innerText = '发送';
      btn.style.backgroundColor = '#000'; 
    }
    
    // 强制聚焦点，防止iOS键盘掉落
    if (document.getElementById('chatRoom').classList.contains('active')) {
        input.focus();
    }
  }
}

// 实时侦测输入框文字变化，改变按钮状态
document.getElementById('msgInput').addEventListener('input', function() {
    if (!isWaitingForAi) {
        updateSendButtonState();
    }
});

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

// === 核心修改 2：整合发送和生成的逻辑 ===
async function sendMessage() {
  if (!currentContactId || isWaitingForAi) return;

  const input = document.getElementById('msgInput');
  const text = input.value.trim();
  const contact = contacts.find(c => c.id === currentContactId);

  // 【阶段 1】如果框里有文字：只发送给界面，不去请求接口！
  if (text) {
    contact.history.push({ sender: 'user', text: text });
    saveContacts();
    renderMessages();
    
    input.value = '';
    updateSendButtonState(); // 清空文字后，按钮会自动变回“生成回复”
    return; // 结束执行，不去调用AI
  }

  // 【阶段 2】如果框里没文字：说明用户想让 AI 说话了！
  const apiKey = localStorage.getItem('apiKey') || '';
  let apiUrl = localStorage.getItem('apiUrl'); 
  const apiModel = localStorage.getItem('apiModel');

  if (!apiUrl || !apiModel) {
    alert('请先在桌面【设置】中配置 API 接口和选择模型！');
    return;
  }

  apiUrl = apiUrl.trim().replace(/\/+$/, '');
  if (!apiUrl.endsWith('/chat/completions')) apiUrl += '/chat/completions';
  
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

  // 锁定 UI，标记为正在生成
  isWaitingForAi = true;
  updateSendButtonState();
  
  const chatTitleEl = document.getElementById('chatRoomTitle');
  chatTitleEl.innerText = '对方正在输入中…';

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      body: JSON.stringify({ model: apiModel, messages: messagesPayload, temperature: 0.7 })
    });

    const data = await response.json();
    if (data.error) throw new Error(data.error.message || '接口调用异常');

    const botReply = data.choices[0].message.content;
    const splitMessages = botReply.split(/\n+/).map(msg => msg.trim()).filter(msg => msg.length > 0);
    
    splitMessages.forEach(msg => {
        contact.history.push({ sender: 'bot', text: msg });
    });
    
  } catch (error) {
    contact.history.push({ sender: 'bot', text: `❌ 出错了: ${error.message}` });
  } finally {
    chatTitleEl.innerText = contact.name;
    // 恢复锁定状态
    isWaitingForAi = false;
    updateSendButtonState();
    saveContacts();
    renderMessages();
  }
}

// === 核心修改 3：监听单次回车直接触发逻辑 ===
document.getElementById('msgInput').addEventListener('keydown', function(e) {
  // 如果按下回车，且没有按住 Shift (保留Shift+Enter换行)，且不在拼音输入法选词中
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault(); 
    if (!isWaitingForAi) {
      sendMessage(); // 这里会自动根据有没有字去判断是发送还是生成
    }
  }
});
