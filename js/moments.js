// === 朋友圈逻辑管理 ===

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

// 监听朋友圈页面的滚动，实现透明导航栏变色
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

// 更换朋友圈背景封面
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

// 打开发表朋友圈页面
function openPostMomentView() {
  document.getElementById('momentTextInput').value = '';
  document.getElementById('momentLocInput').value = '';
  document.getElementById('momentMentionInput').value = '';
  document.getElementById('momentVisInput').value = '';
  tempMomentImgBase64 = '';
  document.getElementById('momentImgPreview').style.display = 'none';
  document.getElementById('momentImgPlus').style.display = 'block';
  
  openView('postMomentView');
}

// 发表朋友圈的配图上传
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

// 确认发表
function publishMoment() {
  const text = document.getElementById('momentTextInput').value.trim();
  if (!text && !tempMomentImgBase64) return alert('不能发表空的动态哦');

  const location = document.getElementById('momentLocInput').value.trim();
  const mention = document.getElementById('momentMentionInput').value.trim();
  const visibility = document.getElementById('momentVisInput').value.trim();

  momentsData.unshift({
      id: Date.now(),
      text: text,
      img: tempMomentImgBase64,
      location: location,
      mention: mention,
      visibility: visibility,
      time: new Date().getTime()
  });
  
  saveMoments();
  renderMomentsFeed();
  openView('momentsView');
}

// 渲染朋友圈列表
function renderMomentsFeed() {
  const feed = document.getElementById('momentsFeed');
  feed.innerHTML = '';
  
  if(momentsData.length === 0) {
    feed.innerHTML = '<div style="text-align:center; color:#999; padding:40px 20px;">点击右上角相机发表你的第一条动态吧</div>';
    return;
  }
  
  momentsData.forEach(m => {
    const avatarSrc = myProfile.avatar ? `<img src="${myProfile.avatar}" style="width:100%;height:100%;object-fit:cover;">` : (myProfile.name ? myProfile.name.charAt(0) : '我');
    
    let tagsHtml = '';
    if(m.location) tagsHtml += `<span class="moment-tag">📍 ${m.location}</span>`;
    if(m.mention) tagsHtml += `<span class="moment-tag">@ ${m.mention}</span>`;
    if(m.visibility) tagsHtml += `<span class="moment-tag" style="color:#999;">👁️ ${m.visibility}</span>`;

    const html = `
      <div class="moment-item">
         <div class="moment-avatar">${avatarSrc}</div>
         <div class="moment-body">
            <div class="moment-name">${myProfile.name || '我'}</div>
            ${m.text ? `<div class="moment-text">${m.text}</div>` : ''}
            ${m.img ? `<img class="moment-img" src="${m.img}">` : ''}
            ${tagsHtml ? `<div class="moment-tags-container">${tagsHtml}</div>` : ''}
            <div class="moment-time">刚刚</div>
         </div>
      </div>
    `;
    feed.innerHTML += html;
  });
}
