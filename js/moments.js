function loadMoments() {
  const data = localStorage.getItem('wechat_moments');
  if (data) momentsData = JSON.parse(data);
  
  const cover = localStorage.getItem('moments_cover');
  if (cover) {
      momentsCoverBase64 = cover;
      document.getElementById('momentsCoverImg').src = cover;
      document.getElementById('momentsCoverImg').style.display = 'block';
  }
}

function saveMoments() {
  localStorage.setItem('wechat_moments', JSON.stringify(momentsData));
}

function loadMomentsConfig() {
  const conf = localStorage.getItem('ai_moments_config');
  if (conf) {
      aiMomentsConfig = JSON.parse(conf);
      if (!aiMomentsConfig.blockedCommenters) aiMomentsConfig.blockedCommenters = []; 
  }
  document.getElementById('aiPostIntervalInput').value = aiMomentsConfig.interval || 60;
}

function handleMomentsScroll(el) {
  const topBar = document.getElementById('momentsTopBar');
  const title = document.getElementById('momentsTopTitle');
  const icons = topBar.querySelectorAll('svg');
  
  if (el.scrollTop > 180) {
      topBar.style.background = '#ededed';
      topBar.style.borderBottom = '1px solid #d9d9d9';
      title.style.opacity = '1';
      icons.forEach(i => i.setAttribute('stroke', '#000'));
  } else {
      topBar.style.background = 'transparent';
      topBar.style.borderBottom = 'none';
      title.style.opacity = '0';
      icons.forEach(i => i.setAttribute('stroke', '#fff'));
  }
}

function handleMomentsCover(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const maxSize = 800;
      let width = img.width, height = img.height;
      if (width > height && width > maxSize) { height *= maxSize / width; width = maxSize; } 
      else if (height > maxSize) { width *= maxSize / height; height = maxSize; }
      canvas.width = width; canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      
      momentsCoverBase64 = canvas.toDataURL('image/jpeg', 0.8);
      document.getElementById('momentsCoverImg').src = momentsCoverBase64;
      document.getElementById('momentsCoverImg').style.display = 'block';
      localStorage.setItem('moments_cover', momentsCoverBase64);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

let currentSelectMode = ''; 
let selectedMentions = [];
let selectedVisibility = [];

function openPostMomentView() {
  document.getElementById('momentTextInput').value = '';
  document.getElementById('momentLocInput').value = '';
  
  selectedMentions = [];
  selectedVisibility = [];
  document.getElementById('momentMentionInput').value = '';
  document.getElementById('momentVisInput').value = '';
  
  tempMomentImgBase64 = '';
  document.getElementById('momentImgPreview').style.display = 'none';
  document.getElementById('momentImgPlus').style.display = 'block';
  
  openView('postMomentView');
}

function handleMomentImg(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const maxSize = 800;
      let width = img.width, height = img.height;
      if (width > height && width > maxSize) { height *= maxSize / width; width = maxSize; } 
      else if (height > maxSize) { width *= maxSize / height; height = maxSize; }
      canvas.width = width; canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      
      tempMomentImgBase64 = canvas.toDataURL('image/jpeg', 0.8);
      document.getElementById('momentImgPreview').src = tempMomentImgBase64;
      document.getElementById('momentImgPreview').style.display = 'block';
      document.getElementById('momentImgPlus').style.display = 'none';
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function openMomentContactSelect(mode) {
  currentSelectMode = mode;
  document.getElementById('momentContactSelectTitle').innerText = mode === 'mention' ? '提醒谁看' : '不给谁看';
  
  const container = document.getElementById('momentContactSelectList');
  container.innerHTML = '';
  
  contacts.forEach(c => {
    const item = document.createElement('div');
    item.className = 'list-item';
    const isSelected = mode === 'mention' ? selectedMentions.includes(c.name) : selectedVisibility.includes(c.name);
    item.style.background = isSelected ? '#e8f4ff' : '#fff';
    
    item.onclick = () => {
        if (mode === 'mention') {
            if (selectedMentions.includes(c.name)) selectedMentions = selectedMentions.filter(n => n !== c.name);
            else selectedMentions.push(c.name);
            document.getElementById('momentMentionInput').value = selectedMentions.join(', ');
        } else {
            if (selectedVisibility.includes(c.name)) selectedVisibility = selectedVisibility.filter(n => n !== c.name);
            else selectedVisibility.push(c.name);
            document.getElementById('momentVisInput').value = selectedVisibility.join(', ');
        }
        openView('postMomentView'); 
    };
    
    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    if (c.avatar) avatar.innerHTML = `<img src="${c.avatar}" style="width:100%;height:100%;object-fit:cover;">`;
    else avatar.innerText = c.name.charAt(0);
    
    const info = document.createElement('div');
    info.className = 'info';
    info.innerHTML = `<div class="name">${c.name}</div>`;
    
    item.appendChild(avatar);
    item.appendChild(info);
    container.appendChild(item);
  });
  
  openView('momentContactSelectView');
}

function publishMoment() {
  const text = document.getElementById('momentTextInput').value.trim();
  if (!text && !tempMomentImgBase64) return alert('不能发表空的动态哦');

  const location = document.getElementById('momentLocInput').value.trim();

  const newMoment = {
      id: Date.now(),
      senderId: 'me', 
      text: text,
      img: tempMomentImgBase64,
      location: location,
      mentions: selectedMentions,
      blocks: selectedVisibility,
      time: new Date().getTime(),
      aiHandled: false, 
      likes: [],
      comments: []
  };
  momentsData.unshift(newMoment);
  saveMoments();
  
  prependNewMomentToDOM(newMoment);
  openView('momentsView');
  setTimeout(aiMomentsCronJob, 2000); 
}

function buildSingleMomentHTML(m) {
    let name = '未知', avatarSrc = '我';
    if (m.senderId === 'me') {
        name = myProfile.name || '我';
        avatarSrc = myProfile.avatar ? `<img src="${myProfile.avatar}" style="width:100%;height:100%;object-fit:cover;">` : name.charAt(0);
    } else {
        const c = contacts.find(x => x.id === m.senderId);
        if (c) {
            name = c.name;
            avatarSrc = c.avatar ? `<img src="${c.avatar}" style="width:100%;height:100%;object-fit:cover;">` : name.charAt(0);
        }
    }
    
    let tagsHtml = '';
    if (m.location) tagsHtml += `<span class="moment-tag">📍 ${m.location}</span>`;
    if (m.mentions && m.mentions.length > 0) tagsHtml += `<span class="moment-tag">@ ${m.mentions.join(',')}</span>`;
    
    // === 核心修改：去除红色的纯文字提示，全部转移到图标上 ===
    // (原本这行判断 if (m.blocks && m.blocks.length > 0) ... 被删除了)

    let likesHtml = '';
    if (m.likes && m.likes.length > 0) {
        likesHtml = `<div class="moment-likes"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg> <span>${m.likes.join(', ')}</span></div>`;
    }
    
    let commentsHtml = '';
    if (m.comments && m.comments.length > 0) {
        commentsHtml = m.comments.map(com => {
            const replyStr = com.replyTo ? ` 回复 <span class="moment-comment-name">${com.replyTo}</span>` : '';
            return `<div class="moment-comment-line" onclick="openCommentInput(${m.id}, '${com.name}')"><span class="moment-comment-name">${com.name}</span>${replyStr}: ${com.text}</div>`;
        }).join('');
    }
    
    let interactAreaHtml = '';
    if (likesHtml || commentsHtml) {
        interactAreaHtml = `<div class="moment-comments-area">${likesHtml}${commentsHtml}</div>`;
    }
    
    // === 核心修改：控制底部操作区的图标排列顺序 ===
    let deleteHtml = '';
    let blockIconHtml = '';
    
    // 如果设置了屏蔽可见性，渲染灰蓝色的双人图标
    if (m.blocks && m.blocks.length > 0) {
        blockIconHtml = `<span class="moment-block-icon" title="屏蔽了: ${m.blocks.join(',')}">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                         </span>`;
    }
    
    // 如果是自己发的朋友圈，渲染垃圾桶
    if (m.senderId === 'me') {
        deleteHtml = `<span class="moment-delete-icon" onclick="deleteMoment(${m.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#576b95" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                      </span>`;
    }

    return `
      <div class="moment-item" id="moment_${m.id}">
         <div class="moment-avatar">${avatarSrc}</div>
         <div class="moment-body">
            <div class="moment-name">${name}</div>
            ${m.text ? `<div class="moment-text">${m.text}</div>` : ''}
            ${m.img ? `<img class="moment-img" src="${m.img}">` : ''}
            ${tagsHtml ? `<div class="moment-tags-container">${tagsHtml}</div>` : ''}
            
            <div class="moment-time-action">
              <div class="moment-time">
                  ${getTimeAgo(m.time)} 
                  ${blockIconHtml}
                  ${deleteHtml}
              </div>
              <div class="moment-interact-btn" onclick="toggleMomentMenu(${m.id})">
                 <svg width="16" height="16" viewBox="0 0 24 24"><circle cx="6" cy="12" r="2"></circle><circle cx="18" cy="12" r="2"></circle></svg>
              </div>
              <div class="moment-menu" id="menu_${m.id}">
                 <div class="moment-menu-item" onclick="likeMoment(${m.id})"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>点赞</div>
                 <div class="moment-menu-divider"></div>
                 <div class="moment-menu-item" onclick="openCommentInput(${m.id}, null)"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>评论</div>
              </div>
            </div>
            ${interactAreaHtml}
         </div>
      </div>
    `;
}

function updateMomentDOM(id) {
    const m = momentsData.find(x => x.id === id);
    const oldEl = document.getElementById(`moment_${id}`);
    if (!oldEl || !m) return;
    
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = buildSingleMomentHTML(m);
    const newEl = tempDiv.firstElementChild;
    
    const interactArea = newEl.querySelector('.moment-comments-area');
    if (interactArea) interactArea.classList.add('animate-pop'); 

    oldEl.replaceWith(newEl);
}

function prependNewMomentToDOM(m) {
    const feed = document.getElementById('momentsFeed');
    if (feed.innerHTML.includes('点击右上角相机')) feed.innerHTML = '';
    
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = buildSingleMomentHTML(m);
    const newEl = tempDiv.firstElementChild;
    newEl.classList.add('animate-pop'); 
    
    feed.insertBefore(newEl, feed.firstChild);
}

function renderMomentsFeed() {
  const feed = document.getElementById('momentsFeed');
  feed.innerHTML = '';
  
  if(momentsData.length === 0) {
    feed.innerHTML = '<div style="text-align:center; color:#999; padding:40px 20px;">点击右上角相机发表你的第一条动态吧</div>';
    return;
  }
  
  momentsData.forEach(m => {
      feed.innerHTML += buildSingleMomentHTML(m);
  });
}

function getTimeAgo(time) {
    const diff = Math.floor((new Date().getTime() - time) / 60000); 
    if (diff < 1) return '刚刚';
    if (diff < 60) return diff + '分钟前';
    if (diff < 1440) return Math.floor(diff / 60) + '小时前';
    return Math.floor(diff / 1440) + '天前';
}

function deleteMoment(id) {
    if(confirm('确定要删除这条朋友圈吗？')) {
        momentsData = momentsData.filter(m => m.id !== id);
        saveMoments();
        const el = document.getElementById(`moment_${id}`);
        if(el) el.remove();
        if(momentsData.length === 0) renderMomentsFeed();
    }
}

function toggleMomentMenu(id) {
    const menus = document.querySelectorAll('.moment-menu');
    menus.forEach(m => {
        if (m.id !== `menu_${id}`) m.classList.remove('show');
    });
    document.getElementById(`menu_${id}`).classList.toggle('show');
}

function likeMoment(id) {
    const m = momentsData.find(x => x.id === id);
    if (!m.likes) m.likes = [];
    const myName = myProfile.name || '我';
    if (m.likes.includes(myName)) m.likes = m.likes.filter(n => n !== myName); 
    else m.likes.push(myName);
    
    saveMoments();
    updateMomentDOM(id); 
}

let activeCommentMomentId = null;
let activeCommentReplyTo = null; 

function openCommentInput(id, replyToName = null) {
    toggleMomentMenu(id); 
    activeCommentMomentId = id;
    activeCommentReplyTo = replyToName;
    const bar = document.getElementById('momentCommentBar');
    bar.style.display = 'flex';
    const input = document.getElementById('momentCommentInput');
    input.value = '';
    input.placeholder = replyToName ? `回复 ${replyToName}:` : '评论...';
    input.focus();
}

function submitMomentComment() {
    const text = document.getElementById('momentCommentInput').value.trim();
    if (!text || !activeCommentMomentId) return;
    
    const m = momentsData.find(x => x.id === activeCommentMomentId);
    if (!m.comments) m.comments = [];
    
    m.comments.push({
        name: myProfile.name || '我',
        replyTo: activeCommentReplyTo, 
        text: text,
        isUser: true, 
        aiHandled: false 
    });
    
    saveMoments();
    document.getElementById('momentCommentInput').value = '';
    document.getElementById('momentCommentBar').style.display = 'none';
    
    updateMomentDOM(activeCommentMomentId); 
    setTimeout(aiMomentsCronJob, 1000);
}

document.getElementById('momentCommentInput').addEventListener('blur', function() {
    setTimeout(() => { document.getElementById('momentCommentBar').style.display = 'none'; }, 150); 
});

document.getElementById('momentCommentInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') { e.preventDefault(); submitMomentComment(); }
});

document.addEventListener('click', function(e) {
    if (!e.target.closest('.moment-interact-btn') && !e.target.closest('.moment-menu')) {
        document.querySelectorAll('.moment-menu').forEach(m => m.classList.remove('show'));
    }
});

function openMomentsConsoleView() {
    const allowList = document.getElementById('aiMomentsBotList');
    const blockList = document.getElementById('aiMomentsBlockList');
    const forceSelect = document.getElementById('forcePostSelect');
    
    allowList.innerHTML = ''; blockList.innerHTML = ''; forceSelect.innerHTML = '<option value="">(挑选一个角色)</option>';
    
    if (contacts.length === 0) {
        allowList.innerHTML = '<div style="color:#999; font-size:13px; padding: 10px;">暂无 AI 角色</div>';
        blockList.innerHTML = '<div style="color:#999; font-size:13px; padding: 10px;">暂无 AI 角色</div>';
    } else {
        contacts.forEach(c => {
            const isAllowed = aiMomentsConfig.allowedBots.includes(c.id);
            const allowDiv = document.createElement('div');
            allowDiv.className = 'bot-scroll-item';
            allowDiv.innerHTML = `<input type="checkbox" value="${c.id}" class="ai-allow-cb" ${isAllowed ? 'checked' : ''}><span class="bot-scroll-item-name">${c.name}</span>`;
            allowDiv.onclick = function(e) { if (e.target.tagName !== 'INPUT') { const cb = this.querySelector('input'); cb.checked = !cb.checked; } };
            allowList.appendChild(allowDiv);
            
            const isBlocked = aiMomentsConfig.blockedCommenters.includes(c.id);
            const blockDiv = document.createElement('div');
            blockDiv.className = 'bot-scroll-item';
            blockDiv.innerHTML = `<input type="checkbox" value="${c.id}" class="ai-block-cb" ${isBlocked ? 'checked' : ''}><span class="bot-scroll-item-name">${c.name}</span>`;
            blockDiv.onclick = function(e) { if (e.target.tagName !== 'INPUT') { const cb = this.querySelector('input'); cb.checked = !cb.checked; } };
            blockList.appendChild(blockDiv);
            
            forceSelect.innerHTML += `<option value="${c.id}">${c.name}</option>`;
        });
    }
    openView('momentsConsoleView');
}

function saveMomentsConsole() {
    aiMomentsConfig.interval = parseInt(document.getElementById('aiPostIntervalInput').value) || 60;
    
    const allowCbs = document.querySelectorAll('.ai-allow-cb:checked');
    aiMomentsConfig.allowedBots = Array.from(allowCbs).map(cb => cb.value);
    
    const blockCbs = document.querySelectorAll('.ai-block-cb:checked');
    aiMomentsConfig.blockedCommenters = Array.from(blockCbs).map(cb => cb.value);
    
    localStorage.setItem('ai_moments_config', JSON.stringify(aiMomentsConfig));
    openView('wechatView'); 
}

async function aiMomentsCronJob() {
    if (!aiMomentsConfig || !aiMomentsConfig.allowedBots || aiMomentsConfig.allowedBots.length === 0) return; 
    
    const apiKey = localStorage.getItem('apiKey');
    let apiUrl = localStorage.getItem('apiUrl'); 
    const apiModel = localStorage.getItem('apiModel');
    if (!apiKey || !apiUrl || !apiModel) return; 
    
    apiUrl = apiUrl.trim().replace(/\/+$/, '');
    if (!apiUrl.endsWith('/chat/completions')) apiUrl += '/chat/completions';
    
    const now = Date.now();
    let needsSave = false;
    
    for (let m of momentsData) {
        if (m.senderId === 'me' && !m.aiHandled) {
            m.aiHandled = true; 
            needsSave = true;
            
            const validBots = aiMomentsConfig.allowedBots.filter(id => !aiMomentsConfig.blockedCommenters.includes(id));
            if (validBots.length > 0) {
                const botId = validBots[Math.floor(Math.random() * validBots.length)];
                const bot = contacts.find(c => c.id === botId);
                if (bot && (!m.blocks || !m.blocks.includes(bot.name))) {
                    triggerAiInteraction(apiUrl, apiKey, apiModel, bot, m, "post", null);
                }
            }
        }
        
        if (m.comments) {
            for (let c of m.comments) {
                if (c.isUser && !c.aiHandled) {
                    c.aiHandled = true;
                    needsSave = true;
                    
                    let targetBotName = c.replyTo; 
                    if (!targetBotName && m.senderId !== 'me') {
                        const poster = contacts.find(x => x.id === m.senderId);
                        if (poster) targetBotName = poster.name;
                    }
                    
                    if (targetBotName) {
                        const bot = contacts.find(x => x.name === targetBotName);
                        if (bot && aiMomentsConfig.allowedBots.includes(bot.id) && !aiMomentsConfig.blockedCommenters.includes(bot.id)) {
                            triggerAiInteraction(apiUrl, apiKey, apiModel, bot, m, "comment", c.text);
                        }
                    }
                }
            }
        }
    }
    
    if (needsSave) saveMoments();
    
    const lastPostTime = parseInt(localStorage.getItem('ai_last_post_time') || '0');
    if (now - lastPostTime > (aiMomentsConfig.interval || 60) * 60000) {
        localStorage.setItem('ai_last_post_time', now.toString());
        const randomBotId = aiMomentsConfig.allowedBots[Math.floor(Math.random() * aiMomentsConfig.allowedBots.length)];
        triggerAiGenerateMoment(apiUrl, apiKey, apiModel, randomBotId);
    }
}

async function triggerAiInteraction(apiUrl, apiKey, apiModel, bot, momentObj, type, userCommentText) {
    await new Promise(r => setTimeout(r, 1500 + Math.random() * 1500));

    let userPrompt = "";
    if (type === "post") {
        userPrompt = `你是：${bot.name}。\n你的朋友在朋友圈发了一条动态内容："${momentObj.text || '[仅分享了一张图片]'}"。\n任务：请作为朋友，用极其符合你人设（${bot.persona}）的口吻，在朋友圈底下简短地回复一句评论。要求极度口语化，不要任何废话前缀，直接输出回复的话即可。`;
    } else if (type === "comment") {
        userPrompt = `你是：${bot.name}。\n你的朋友在朋友圈对你评论道："${userCommentText}"。\n任务：请用完全符合你人设（${bot.persona}）的口吻，简短自然地反驳或回复他/她。要求极度口语化，像活人在社交，直接输出回复内容。`;
    }
    
    try {
        const res = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
            body: JSON.stringify({ 
                model: apiModel, 
                messages: [
                    {role:"system", content: "你现在在玩一个微信朋友圈互动扮演游戏。请忘掉AI身份，完全化身为提供给你的角色。"},
                    {role:"user", content: userPrompt}
                ], 
                temperature: 0.8 
            })
        });
        
        const data = await res.json();
        if (data.choices && data.choices.length > 0) {
            let reply = data.choices[0].message.content.replace(/\"/g, '').replace(/\[Enter\]/gi, '');
            
            if (type === "post") {
                if (!momentObj.likes) momentObj.likes = [];
                if (Math.random() > 0.3 && !momentObj.likes.includes(bot.name)) momentObj.likes.push(bot.name);
            }
            
            if (!momentObj.comments) momentObj.comments = [];
            const myName = myProfile.name || '我';
            momentObj.comments.push({ name: bot.name, replyTo: myName, text: reply });
            
            saveMoments();
            if (document.getElementById('momentsView').classList.contains('active')) {
                updateMomentDOM(momentObj.id); 
            }
        }
    } catch(e) { console.error("AI 互动失败:", e); }
}

function forceSpecificAiMoment() {
    const targetBotId = document.getElementById('forcePostSelect').value;
    if (!targetBotId) return alert('请先从下拉框中选择一个角色！');
    
    const apiKey = localStorage.getItem('apiKey');
    let apiUrl = localStorage.getItem('apiUrl'); 
    const apiModel = localStorage.getItem('apiModel');
    if (!apiKey || !apiUrl || !apiModel) return alert('请先配置 API');
    
    apiUrl = apiUrl.trim().replace(/\/+$/, '');
    if (!apiUrl.endsWith('/chat/completions')) apiUrl += '/chat/completions';
    
    triggerAiGenerateMoment(apiUrl, apiKey, apiModel, targetBotId);
    alert('请求已发射 🚀 稍等片刻后刷新朋友圈即可看到。');
}

async function triggerAiGenerateMoment(apiUrl, apiKey, apiModel, botId) {
    const bot = contacts.find(c => c.id === botId);
    if (!bot) return;
    
    try {
        const res = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
            body: JSON.stringify({ 
                model: apiModel, 
                messages: [
                    {role: "system", content: "这是一个朋友圈发文扮演游戏。"},
                    {role: "user", content: `你是：${bot.name}。你的人设是：${bot.persona}。\n请完全沉浸在此人设中，自言自语发一条简短的朋友圈动态，分享你的生活、吐槽或心情。只需文字，不要带任何前置动作说明或引号。`}
                ], 
                temperature: 0.9 
            })
        });
        
        const data = await res.json();
        if (data.choices && data.choices.length > 0) {
            let text = data.choices[0].message.content.replace(/\"/g, '').replace(/\[Enter\]/gi, '\n');
            
            const newMoment = {
                id: Date.now(),
                senderId: bot.id,
                text: text,
                img: '',
                location: '',
                mentions: [],
                blocks: [],
                time: new Date().getTime(),
                likes: [],
                comments: []
            };
            momentsData.unshift(newMoment);
            saveMoments();
            localStorage.setItem('ai_last_post_time', Date.now().toString());
            
            if (document.getElementById('momentsView').classList.contains('active')) {
                prependNewMomentToDOM(newMoment);
            }
        }
    } catch(e) { console.error("AI 发圈失败:", e); }
}
