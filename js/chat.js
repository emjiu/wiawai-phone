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

// === 核心修改：维持输入框激活状态，防止键盘掉落 ===
function updateSendButtonState() {
  const btn = document.getElementById('sendMsgBtn');
  const input = document.getElementById('msgInput');
  
  if (isWaitingForAi) {
    btn.innerText = '生成回复';
    input.value = '';
    // 提示用户此时再按一次换行即可生成
    input.placeholder = '直接点击回车键生成回复...';
    // 关键：不要设为 true，这样软键盘就不会缩回去
    input.disabled = false; 
    btn.style.backgroundColor = '#333'; 
  } else {
    btn.innerText = '发送';
    input.placeholder = '输入内容...';
    input.disabled = false;
    btn.style.backgroundColor = '#000'; 
  }
  
  // 只要处于聊天室界面，就努力保持输入框的焦点
  if (document.getElementById('chatRoom').classList.contains('active')) {
      input.focus();
  }
}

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

async function sendMessage() {
  if (!currentContactId) return;

  if (!isWaitingForAi) {
    // 阶段1：发送用户的文字
    const input = document.getElementById('msgInput');
    const text = input.value.trim();
    if (!text) return;

    const contact = contacts.find(c => c.id === currentContactId);
    contact.history.push({ sender: 'user', text: text });
    saveContacts();
    renderMessages();
    
    // 切换到等待生成状态
    isWaitingForAi = true;
    updateSendButtonState();
    
  } else {
    // 阶段2：请求 AI 接口生成回复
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

    const sendBtn = document.getElementById('sendMsgBtn');
    const inputArea = document.getElementById('msgInput');
    
    // 只有在真正请求接口的时候，才完全禁用按钮和输入框
    sendBtn.disabled = true;
    inputArea.disabled = true; 
    sendBtn.innerText = '生成中...';
    sendBtn.style.backgroundColor = '#999';
    
    // 生成期间：改变顶部名字为“正在输入中”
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
      contact.history.push({ sender: 'bot', text: botReply });
      
    } catch (error) {
      contact.history.push({ sender: 'bot', text: `❌ 出错了: ${error.message}` });
    } finally {
      // 恢复名字
      chatTitleEl.innerText = contact.name;
      
      // 恢复状态
      isWaitingForAi = false;
      sendBtn.disabled = false;
      inputArea.disabled = false; // 解除锁定
      
      updateSendButtonState();
      saveContacts();
      renderMessages();
    }
  }
}

// === 核心修改：接管单次回车键 (Enter) 的逻辑 ===
document.getElementById('msgInput').addEventListener('keydown', function(e) {
  // 如果按下的是回车键，且没有按住 Shift 键（允许 Shift+Enter 换行），且没有在使用输入法打字
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault(); // 阻止原本的默认换行行为
    
    const text = this.value.trim();
    
    if (!isWaitingForAi) {
      // 状态1：准备发消息。必须框里有字才允许发送
      if (text) {
          sendMessage();
      }
    } else {
      // 状态2：等待AI回复。此时如果框里没字，按回车直接触发生成
      if (!text) {
          sendMessage();
      }
    }
  }
});
