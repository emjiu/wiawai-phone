* { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
html, body { width: 100%; height: 100%; max-width: 100vw; overflow: hidden; overflow-x: hidden; background-color: #f7f7f7; }

#app { width: 100%; height: 100%; height: 100dvh; position: relative; overflow: hidden; }

.view { 
  position: absolute; top: 0; left: 0; width: 100%; height: 100%; 
  background: #fff; transform: translateX(100%); 
  transition: transform 0.25s ease-in-out, visibility 0.25s; 
  display: flex; flex-direction: column; z-index: 1; visibility: hidden; 
}
.view.active { transform: translateX(0); z-index: 10; visibility: visible; }

.nav-bar { position: relative; height: 50px; background: #ededed; display: flex; align-items: center; justify-content: space-between; padding: 0 15px; border-bottom: 1px solid #d9d9d9; flex-shrink: 0; }
.nav-bar .back-btn, .nav-bar .action-btn { color: #07c160; font-size: 16px; cursor: pointer; user-select: none; position: relative; z-index: 2; }
.nav-bar .title { position: absolute; left: 50%; transform: translateX(-50%); font-weight: 600; font-size: 17px; color: #000; display: flex; flex-direction: column; align-items: center; justify-content: center; width: 60%; text-align: center; z-index: 1; }
.typing-status { font-size: 11px; color: #888; font-weight: normal; margin-top: 2px; display: none; }

#desktop { background: linear-gradient(135deg, #2c3e50 0%, #000000 100%); padding: 40px 20px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; align-content: start; transform: translateX(0); z-index: 1; transition: background 0.3s; }
.app-icon { display: flex; flex-direction: column; align-items: center; cursor: pointer; }

/* === 核心修改：桌面软件图标的毛玻璃风 === */
.app-icon .icon { 
  width: 60px; height: 60px; border-radius: 14px; margin-bottom: 8px; 
  display: flex; justify-content: center; align-items: center; font-size: 28px; color: white; overflow: hidden;
  /* 取消原来的纯色背景，换成半透明白 + 强力模糊 */
  background: rgba(255, 255, 255, 0.25) !important;
  backdrop-filter: blur(12px) saturate(120%);
  -webkit-backdrop-filter: blur(12px) saturate(120%);
  /* 增加高光边框和一点点阴影让它立体 */
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
}
.app-icon .label { color: #fff; font-size: 12px; text-shadow: 0 1px 3px rgba(0,0,0,0.5); }

/* 原本定义颜色的 class 留作后备，不再用作桌面图标背景，但在设置预览中可能用到 */
.bg-wechat { background: #07c160; } .bg-settings { background: #636e72; } .bg-worldbook { background: #e1b12c; } .bg-theme { background: #ff4757; } 

.tab-content { flex: 1; overflow-y: auto; background: #f7f7f7; }
.tab-bar { height: 55px; background: #f7f7f7; border-top: 1px solid #e5e5e5; display: flex; justify-content: space-around; align-items: center; flex-shrink: 0; }
.tab-item { display: flex; flex-direction: column; align-items: center; color: #999; font-size: 11px; cursor: pointer; }
.tab-item.active { color: #07c160; }
.tab-item .tab-icon { font-size: 20px; margin-bottom: 2px; }

.list-item { display: flex; align-items: center; padding: 12px 15px; background: #fff; border-bottom: 1px solid #f0f0f0; cursor: pointer; }
.list-item:active { background: #ececec; }
.list-item .avatar { width: 45px; height: 45px; border-radius: 6px; background: #07c160; color: white; display: flex; justify-content: center; align-items: center; font-size: 20px; font-weight: bold; margin-right: 12px; flex-shrink: 0; overflow: hidden; }
.list-item .info { flex: 1; overflow: hidden; }
.list-item .name { font-size: 16px; color: #000; margin-bottom: 4px; display: flex; align-items: center; flex-wrap: wrap; gap: 4px; }
.list-item .desc { font-size: 13px; color: #888; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

#chatRoom { background: #f3f3f3; }
.chat-history { flex: 1; overflow-y: auto; padding: 15px; display: flex; flex-direction: column; gap: 15px; }
.message { display: flex; max-width: 85%; }
.message.user { align-self: flex-end; flex-direction: row-reverse; }
.message.bot { align-self: flex-start; }
.msg-avatar { width: 38px; height: 38px; border-radius: 4px; background: #ccc; flex-shrink: 0; display: flex; justify-content: center; align-items: center; color: white; font-weight: bold; overflow: hidden; }
.message.user .msg-avatar { background: #007aff; }
.message.bot .msg-avatar { background: #07c160; }
.bubble { padding: 10px 14px; border-radius: 8px; font-size: 15px; line-height: 1.4; word-break: break-all; margin: 0 10px; }
.message.user .bubble { background: #95ec69; color: #000; }
.message.bot .bubble { background: #fff; color: #000; }
.chat-input-area { background: #f6f6f6; border-top: 1px solid #e5e5e5; padding: 10px 15px; display: flex; gap: 10px; align-items: center; }
.chat-input-area textarea { flex: 1; border: 1px solid #ddd; border-radius: 4px; padding: 8px; font-size: 16px; resize: none; max-height: 80px; outline: none; }
.send-btn { background: #07c160; color: white; border: none; border-radius: 4px; padding: 8px 16px; font-size: 16px; cursor: pointer; }

.form-container { padding: 20px; display: flex; flex-direction: column; gap: 15px; overflow-y: auto; }
.form-group label { display: block; font-size: 14px; color: #666; margin-bottom: 6px; }
.form-group input, .form-group textarea, .form-group select { width: 100%; padding: 10px; border: 1px solid #d9d9d9; border-radius: 6px; font-size: 16px; outline: none; background: #fff; }
.form-group textarea { height: 80px; resize: vertical; }
.submit-btn { width: 100%; background: #07c160; color: white; border: none; border-radius: 6px; padding: 12px; font-size: 16px; font-weight: 600; cursor: pointer; text-align: center; }
.chat-btn { width: 100%; background: #007aff; color: white; border: none; border-radius: 6px; padding: 12px; font-size: 16px; font-weight: 600; cursor: pointer; margin-top: 5px; }
.delete-btn { width: 100%; background: #fff; color: #ff3b30; border: 1px solid #ff3b30; border-radius: 6px; padding: 12px; font-size: 16px; font-weight: 600; cursor: pointer; margin-top: 5px; text-align: center; }
.avatar-uploader { width: 80px; height: 80px; border-radius: 8px; background: #e5e5e5; display: flex; justify-content: center; align-items: center; cursor: pointer; overflow: hidden; border: 1px dashed #ccc; margin-bottom: 5px; }
.avatar-uploader img { width: 100%; height: 100%; object-fit: cover; }
.avatar-uploader span { font-size: 12px; color: #888; }
.icon-list-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; text-align: center; margin-top: 10px; }
.icon-edit-item { display: flex; flex-direction: column; align-items: center; cursor: pointer; }

/* 美化页面的预览小图标也加上毛玻璃 */
.icon-preview { 
  width: 50px; height: 50px; border-radius: 12px; display: flex; justify-content: center; align-items: center; 
  font-size: 24px; color: white; margin-bottom: 5px; overflow: hidden; 
  background: rgba(255, 255, 255, 0.25) !important;
  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}
.icon-edit-item span { font-size: 12px; color: #333; }
.password-wrapper { position: relative; width: 100%; }
.password-wrapper input { padding-right: 40px !important; }
.toggle-eye { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); cursor: pointer; font-size: 18px; user-select: none; color: #666; }

/* === 锁屏样式结构 (仿 iOS 毛玻璃动画) === */
.lock-screen-overlay {
  position: absolute; top: 0; left: 0; width: 100%; height: 100%; 
  z-index: 999; overflow: hidden;
  transition: transform 0.6s cubic-bezier(0.25, 1, 0.5, 1);
}
.lock-screen-overlay.unlocked { transform: translateY(-100%); }

.lock-bg {
  position: absolute; top: -5%; left: -5%; width: 110%; height: 110%;
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  background-size: cover !important; background-position: center !important;
  z-index: 1; transition: filter 0.4s ease, transform 0.4s ease;
}
.lock-screen-overlay.show-passcode .lock-bg {
  filter: blur(25px) brightness(0.7); transform: scale(1.05);
}

.lock-content-main {
  position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 2;
  display: flex; flex-direction: column; justify-content: space-between;
  transition: opacity 0.3s ease, transform 0.4s ease;
}
.lock-screen-overlay.show-passcode .lock-content-main {
  opacity: 0; transform: translateY(-30px); pointer-events: none;
}

.lock-top { margin-top: 12vh; display: flex; flex-direction: column; align-items: center; color: white; text-shadow: 0 1px 4px rgba(0,0,0,0.3); }

/* === 核心修改：锁屏顶部的毛玻璃小锁 === */
#lockIcon { 
  font-size: 18px; margin-bottom: 12px; transition: opacity 0.3s;
  /* 毛玻璃圆角矩形 */
  width: 40px; height: 40px; border-radius: 12px;
  display: flex; justify-content: center; align-items: center;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(15px) saturate(150%);
  -webkit-backdrop-filter: blur(15px) saturate(150%);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.lock-time { font-size: 75px; font-weight: 200; line-height: 1; letter-spacing: 1px; }
.lock-date { font-size: 18px; margin-top: 10px; font-weight: 400; letter-spacing: 1px; }

.lock-bottom-hint { padding-bottom: 4vh; cursor: pointer; }
.swipe-text { text-align: center; color: rgba(255,255,255,0.8); font-size: 13px; margin-bottom: 10px; letter-spacing: 1px; animation: pulse 2.5s infinite; }
.swipe-bar { width: 130px; height: 5px; background: white; border-radius: 10px; margin: 0 auto; box-shadow: 0 1px 3px rgba(0,0,0,0.3); }
@keyframes pulse { 0%, 100% { opacity: 0.5; transform: translateY(0); } 50% { opacity: 1; transform: translateY(-5px); } }

.lock-content-passcode {
  position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 3;
  display: flex; flex-direction: column; justify-content: center;
  opacity: 0; transform: translateY(50px); pointer-events: none;
  transition: opacity 0.4s ease, transform 0.4s ease;
}
.lock-screen-overlay.show-passcode .lock-content-passcode {
  opacity: 1; transform: translateY(0); pointer-events: auto;
}

.passcode-title { text-align: center; color: rgba(255,255,255,0.9); font-size: 16px; margin-bottom: 25px; letter-spacing: 1px; }
.passcode-dots { display: flex; justify-content: center; gap: 22px; margin-bottom: 45px; }
.passcode-dots .dot { width: 13px; height: 13px; border-radius: 50%; border: 1.5px solid white; transition: background 0.1s; }
.passcode-dots .dot.filled { background: white; }
.passcode-dots.shake { animation: shake 0.4s; }
@keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-15px); } 50% { transform: translateX(15px); } 75% { transform: translateX(-15px); } }

.keypad { display: grid; grid-template-columns: repeat(3, 75px); gap: 15px 25px; justify-content: center; }
.key { width: 75px; height: 75px; border-radius: 50%; background: rgba(255,255,255,0.2); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); display: flex; justify-content: center; align-items: center; color: white; font-size: 34px; font-weight: 400; cursor: pointer; transition: background 0.1s; }
.key:active { background: rgba(255,255,255,0.4); }
.key.cancel, .key.delete { background: transparent; backdrop-filter: none; box-shadow: none; font-size: 18px; font-weight: 500; }
.key.cancel:active, .key.delete:active { background: rgba(255,255,255,0.1); }
