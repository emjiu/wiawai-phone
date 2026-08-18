// 全局变量
let contacts = [];
let worldBooks = []; 
let currentContactId = null;
let editingContactId = null;
let editingWbId = null; 
let tempAvatarBase64 = '';
let isWaitingForAi = false;

// 页面加载完毕后的初始化操作
document.addEventListener('DOMContentLoaded', () => {
  loadTheme(); 
  loadSettings();
  loadContacts();
  loadWorldBooks();
  renderContacts();
  renderChats();
  renderWorldBooks();
});
