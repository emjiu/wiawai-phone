* { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
html, body { width: 100%; height: 100%; max-width: 100vw; overflow: hidden; overflow-x: hidden; background-color: #f7f7f7; }
#app { width: 100%; height: 100%; height: 100dvh; position: relative; overflow: hidden; }

.view { position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: #f7f7f7; transform: translateX(100%); transition: transform 0.25s ease-in-out, visibility 0.25s; display: flex; flex-direction: column; z-index: 1; visibility: hidden; }
.view.active { transform: translateX(0); z-index: 10; visibility: visible; }

.nav-bar { position: relative; height: 50px; background: #ededed; display: flex; align-items: center; justify-content: space-between; padding: 0 15px; border-bottom: 1px solid #d9d9d9; flex-shrink: 0; }
.nav-bar .back-btn { display: flex; align-items: center; justify-content: flex-start; width: 40px; height: 100%; color: #000; cursor: pointer; user-select: none; position: relative; z-index: 2; margin-left: -5px;}
.nav-bar .action-btn { display: flex; align-items: center; justify-content: flex-end; width: 40px; height: 100%; color: #000; cursor: pointer; user-select: none; position: relative; z-index: 2; margin-right: -5px;}
.nav-bar .title { position: absolute; left: 50%; transform: translateX(-50%); font-weight: 600; font-size: 17px; color: #000; display: flex; flex-direction: column; align-items: center; justify-content: center; width: 60%; text-align: center; z-index: 1; }
.typing-status { font-size: 11px; color: #666; font-weight: normal; margin-top: 2px; display: none; }

#desktop { background: linear-gradient(135deg, #222222 0%, #000000 100%); padding: 40px 20px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; align-content: start; transform: translateX(0); z-index: 1; transition: background 0.3s; }
.app-icon { display: flex; flex-direction: column; align-items: center; cursor: pointer; }
.app-icon .icon { width: 60px; height: 60px; border-radius: 14px; margin-bottom: 8px; display: flex; justify-content: center; align-items: center; font-size: 28px; color: white; overflow: hidden; background: rgba(255, 255, 255, 0.25) !important; backdrop-filter: blur(12px) saturate(120%); -webkit-backdrop-filter: blur(12px) saturate(120%); border: 1px solid rgba(255, 255, 255, 0.3); box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15); }
.app-icon .label { color: #fff; font-size: 12px; text-shadow: 0 1px 3px rgba(0,0,0,0.5); }
.bg-wechat { background: #000; } .bg-settings { background: #222; } .bg-worldbook { background: #444; } .bg-theme { background: #666; } 

.tab-content { flex: 1; overflow-y: auto; background: #f7f7f7; }
.tab-bar { height: 55px; background: #f7f7f7; border-top: 1px solid #e5e5e5; display: flex; justify-content: space-around; align-items: center; flex-shrink: 0; }
.tab-item { display: flex; flex-direction: column; align-items: center; color: #999; font-size: 11px; cursor: pointer; }
.tab-item.active { color: #000; font-weight: 500; } 
.tab-item.active svg { stroke: #000; }
.tab-item .tab-icon { margin-bottom: 2px; display: flex; justify-content: center; align-items: center; }

.list-item { display: flex; align-items: center; padding: 12px 15px; background: #fff; border-bottom: 1px solid #f0f0f0; cursor: pointer; }
.list-item:active { background: #ececec; }
.list-item .avatar { width: 45px; height: 45px; border-radius: 6px; background: #000; color: white; display: flex; justify-content: center; align-items: center; font-size: 20px; font-weight: bold; margin-right: 12px; flex-shrink: 0; overflow: hidden; }
.list-item .info { flex: 1; overflow: hidden; }
.list-item .name { font-size: 16px; color: #000; margin-bottom: 4px; display: flex; align-items: center; flex-wrap: wrap; gap: 4px; }
.list-item .desc { font-size: 13px; color: #888; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.discover-list { background: #fff; border-top: 1px solid #f0f0f0; border-bottom: 1px solid #f0f0f0; margin-top: 15px; }
.discover-item { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; cursor: pointer; }
.discover-item:active { background: #ececec; }

.me-profile-card { display: flex; align-items: center; padding: 30px 20px; background: #fff; cursor: pointer; margin-top: 0; border-bottom: 1px solid #f0f0f0; }
.me-profile-card:active { background: #ececec; }
.me-avatar { width: 64px; height: 64px; border-radius: 8px; background: #000; color: white; display: flex; justify-content: center; align-items: center; font-size: 24px; font-weight: bold; margin-right: 15px; flex-shrink: 0; overflow: hidden; }
.me-avatar img { width: 100%; height: 100%; object-fit: cover; }
.me-info { flex: 1; overflow: hidden; display: flex; flex-direction: column; justify-content: center; gap: 5px; }
.me-name { font-size: 20px; font-weight: 600; color: #000; }
.me-wechat-id { font-size: 13px; color: #666; }
.me-signature { font-size: 13px; color: #999; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

#chatRoom { background: #f3f3f3; }
.chat-history { flex: 1; overflow-y: auto; padding: 15px; display: flex; flex-direction: column; gap: 15px; }
.message { display: flex; max-width: 85%; }
.message.user { align-self: flex-end; flex-direction: row-reverse; }
.message.bot { align-self: flex-start; }
.msg-avatar { width: 38px; height: 38px; border-radius: 4px; background: #ccc; flex-shrink: 0; display: flex; justify-content: center; align-items: center; color: white; font-weight: bold; overflow: hidden; }
.message.user .msg-avatar { background: #444; }
.message.bot .msg-avatar { background: #000; }
.bubble { padding: 10px 14px; border-radius: 8px; font-size: 15px; line-height: 1.4; word-break: break-all; margin: 0 10px; }
.message.user .bubble { background: #000; color: #fff; box-shadow: 0 1px 2px rgba(0,0,0,0.1); }
.message.bot .bubble { background: #fff; color: #000; border: 1px solid #e5e5e5; }
.chat-input-area { background: #f6f6f6; border-top: 1px solid #e5e5e5; padding: 10px 15px; display: flex; gap: 10px; align-items: center; }
.chat-input-area textarea { flex: 1; border: 1px solid #ddd; border-radius: 4px; padding: 8px; font-size: 16px; resize: none; max-height: 80px; outline: none; }
.send-btn { background: #000; color: white; border: none; border-radius: 4px; padding: 8px 16px; font-size: 16px; cursor: pointer; transition: background 0.2s; }
.send-btn:active { background: #333; }

.form-container { padding: 20px; display: flex; flex-direction: column; gap: 15px; overflow-y: auto; background: #fff; flex: 1;}
.form-group label { display: block; font-size: 14px; color: #333; margin-bottom: 6px; font-weight: 600; }
.form-group input, .form-group textarea, .form-group select { width: 100%; padding: 10px; border: 1px solid #d9d9d9; border-radius: 6px; font-size: 16px; outline: none; background: #fff; }
.form-group textarea { height: 80px; resize: vertical; }

.submit-btn { width: 100%; background: #000; color: white; border: none; border-radius: 6px; padding: 12px; font-size: 16px; font-weight: 600; cursor: pointer; text-align: center; transition: background 0.2s;}
.submit-btn:active { background: #333; }
.chat-btn { width: 100%; background: #333; color: white; border: none; border-radius: 6px; padding: 12px; font-size: 16px; font-weight: 600; cursor: pointer; margin-top: 5px; transition: background 0.2s;}
.chat-btn:active { background: #555; }
.delete-btn { width: 100%; background: #fff; color: #000; border: 1px solid #000; border-radius: 6px; padding: 12px; font-size: 16px; font-weight: 600; cursor: pointer; margin-top: 5px; text-align: center; transition: background 0.2s;}
.delete-btn:active { background: #f0f0f0; }

.avatar-uploader { width: 80px; height: 80px; border-radius: 8px; background: #e5e5e5; display: flex; justify-content: center; align-items: center; cursor: pointer; overflow: hidden; border: 1px dashed #ccc; margin-bottom: 5px; }
.avatar-uploader img { width: 100%; height: 100%; object-fit: cover; }
.avatar-uploader span { font-size: 12px; color: #888; }
.icon-list-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; text-align: center; margin-top: 10px; }
.icon-edit-item { display: flex; flex-direction: column; align-items: center; cursor: pointer; }
.icon-preview { width: 50px; height: 50px; border-radius: 12px; display: flex; justify-content: center; align-items: center; color: white; margin-bottom: 5px; overflow: hidden; box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2); }
.icon-edit-item span { font-size: 12px; color: #333; font-weight: 500; }
input[type="password"] { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif !important; letter-spacing: 3px; }
.password-wrapper { position: relative; width: 100%; }
.password-wrapper input { padding-right: 50px !important; }
.toggle-eye { position: absolute; right: 1px; top: 1px; bottom: 1px; width: 50px; display: flex; justify-content: center; align-items: center; cursor: pointer; user-select: none; background: linear-gradient(to right, rgba(255,255,255,0) 0%, rgba(255,255,255,1) 35%); border-radius: 0 5px 5px 0; }
.toggle-eye svg { stroke: #888; transition: stroke 0.2s; }
.toggle-eye:hover svg { stroke: #333; }

.theme-entry-card { border: 1px solid #d9d9d9; border-radius: 12px; padding: 24px 20px; display: flex; justify-content: space-between; align-items: center; background: #fff; cursor: pointer; box-shadow: 0 2px 12px rgba(0,0,0,0.03); transition: background 0.2s, transform 0.1s; }
.theme-entry-card:active { background: #f2f2f2; transform: scale(0.98); }
.theme-entry-left { display: flex; align-items: center; gap: 15px; }
.theme-entry-icon { width: 40px; height: 40px; background: #f0f0f0; border-radius: 10px; display: flex; justify-content: center; align-items: center; }
.theme-entry-text { display: flex; flex-direction: column; gap: 4px; }
.theme-entry-title { font-size: 18px; font-weight: 600; color: #000; }
.theme-entry-desc { font-size: 13px; color: #888; }
.theme-entry-chevron { transition: transform 0.2s; }

/* === 通知中心 / 锁屏底座样式 === */
.nc-trigger { position: absolute; top: 0; left: 0; width: 100%; height: 35px; z-index: 9999; }
.lock-screen-overlay { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 999; overflow: hidden; background-color: transparent; }
.lock-screen-overlay:not(.nc-mode) { background-color: #000; }
.lock-screen-overlay.unlocked { transform: translateY(-100%); }

.lock-bg { position: absolute; top: -10%; left: -10%; width: 120%; height: 120%; background: linear-gradient(135deg, #2c3e50 0%, #000000 100%); background-size: cover !important; background-position: center !important; z-index: 1; transition: filter 0.4s ease, transform 0.4s ease; transform: translateZ(0); }
.lock-bg::after { content: ''; position: absolute; top: 0; left: 0; width: 100%; height: 100%; backdrop-filter: blur(0px); -webkit-backdrop-filter: blur(0px); background: rgba(0, 0, 0, 0); transition: backdrop-filter 0.4s ease, -webkit-backdrop-filter 0.4s ease, background 0.4s ease; z-index: 2; }
.lock-screen-overlay.show-passcode .lock-bg { transform: scale(1.05); }
.lock-screen-overlay.show-passcode .lock-bg::after { backdrop-filter: blur(35px); -webkit-backdrop-filter: blur(35px); background: rgba(0, 0, 0, 0.45); }

/* 通知中心下拉暗化模糊背景 */
.lock-screen-overlay.nc-mode .lock-bg::after { backdrop-filter: blur(15px); -webkit-backdrop-filter: blur(15px); background: rgba(0, 0, 0, 0.25); }
.lock-screen-overlay.nc-mode #swipeText::before { content: "向上滑动关闭"; display: block; }
.lock-screen-overlay.nc-mode #swipeText { font-size: 0; }

.lock-content-main { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 3; display: flex; flex-direction: column; justify-content: space-between; transition: opacity 0.3s ease, transform 0.4s ease; }

/* === 核心修复：主锁屏上滑进入密码时的退场动画，改为飞出屏幕 === */
.lock-screen-overlay.show-passcode .lock-content-main { opacity: 0; transform: translateY(-50vh); pointer-events: none; }

.lock-top { margin-top: 10vh; display: flex; flex-direction: column; align-items: center; color: white; width: 100%; text-shadow: none; }
#lockIcon { margin-bottom: 8px; display: flex; justify-content: center; align-items: center; }
#lockIcon svg { transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
.unlocked-shake { transform: scale(1.15) translateY(-3px); }
.lock-time { font-size: 75px; font-weight: 300; line-height: 1; letter-spacing: 1px; color: #fff; }
.lock-date { font-size: 18px; margin-top: 10px; font-weight: 500; letter-spacing: 1px; color: #fff; }

@keyframes notifPopUp {
    0% { opacity: 0; transform: translateY(30px) scale(0.9); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
}
.notification-list { margin-top: 25px; width: 100%; display: flex; flex-direction: column; align-items: center; gap: 0; z-index: 10; padding-bottom: 20px;}
.notification-item-wrapper { 
    width: 92%; position: relative; 
    transition: margin-top 0.4s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.4s, transform 0.4s cubic-bezier(0.25, 1, 0.5, 1); 
    animation: notifPopUp 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; 
    transform-origin: top center; 
}

.notif-delete-bg { position: absolute; top: 0; right: 0; bottom: 0; width: 100%; background: #ff3b30; border-radius: 18px; color: white; display: flex; align-items: center; justify-content: flex-end; padding-right: 25px; z-index: 1; font-weight: 600; font-size: 15px; }

/* === 核心修复：消息卡片颜色改为极致的纯白半透明 === */
.notification-item { 
    background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(25px); -webkit-backdrop-filter: blur(25px); 
    border-radius: 18px; padding: 14px 16px; display: flex; gap: 12px; align-items: center; 
    box-shadow: 0 4px 20px rgba(0,0,0,0.08); transition: transform 0.3s ease-out; position: relative; z-index: 2;
}

.notification-list:not(.expanded) .notification-item-wrapper:nth-child(n+2) { margin-top: -65px; transform: scale(0.92); opacity: 0.85; z-index: -1; }
.notification-list:not(.expanded) .notification-item-wrapper:nth-child(n+3) { margin-top: -65px; transform: scale(0.84); opacity: 0.4; z-index: -2; }
.notification-list:not(.expanded) .notification-item-wrapper:nth-child(n+4) { opacity: 0; pointer-events: none; margin-top: -65px; z-index: -3;}

.notification-list.expanded .notification-item-wrapper { margin-top: 10px; transform: scale(1); opacity: 1; z-index: 1; }
.notification-list.expanded .notification-item-wrapper:first-child { margin-top: 0; }

.notif-icon { width: 42px; height: 42px; border-radius: 10px; overflow: hidden; flex-shrink: 0; }
.notif-content { flex: 1; overflow: hidden; display: flex; flex-direction: column; gap: 3px; }
.notif-header { display: flex; justify-content: space-between; align-items: center; }
.notif-title { font-size: 15px; font-weight: 500; color: #000; }
.notif-time { font-size: 12px; color: #666; }
.notif-desc { font-size: 14px; color: #333; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 400;}

/* 底部密码 */
.lock-bottom-hint { padding-bottom: 4vh; cursor: pointer; }
.swipe-text { text-align: center; color: rgba(255,255,255,0.8); font-size: 13px; margin-bottom: 10px; letter-spacing: 1px; animation: pulse 2.5s infinite; }
.swipe-bar { width: 130px; height: 5px; background: white; border-radius: 10px; margin: 0 auto; box-shadow: 0 1px 3px rgba(0,0,0,0.3); }
@keyframes pulse { 0%, 100% { opacity: 0.5; transform: translateY(0); } 50% { opacity: 1; transform: translateY(-5px); } }
.lock-content-passcode { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 4; display: flex; flex-direction: column; justify-content: center; opacity: 0; transform: translateY(50px); pointer-events: none; transition: opacity 0.4s ease, transform 0.4s ease; }
.lock-screen-overlay.show-passcode .lock-content-passcode { opacity: 1; transform: translateY(0); pointer-events: auto; }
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

/* 朋友圈 */
.moments-top-bar { position: absolute; top: 0; left: 0; width: 100%; height: 50px; display: flex; justify-content: space-between; align-items: center; padding: 0 15px; z-index: 10; transition: background 0.3s, border-bottom 0.3s; background: transparent; }
.moments-top-bar .back-btn, .moments-top-bar .action-btn { width: 40px; height: 100%; display: flex; align-items: center; cursor: pointer; }
.moments-top-bar .action-btn { justify-content: flex-end; }
.moments-top-bar .title { position: absolute; left: 50%; transform: translateX(-50%); font-weight: 600; font-size: 17px; color: #000; opacity: 0; transition: opacity 0.3s; pointer-events: none;}
.moments-scroll { position: absolute; top: 0; left: 0; width: 100%; height: 100%; overflow-y: auto; background: #fff; padding-bottom: 50px;}
.moments-cover { width: 100%; height: 350px; background: #333; position: relative; cursor: pointer; }
.moments-cover img { width: 100%; height: 100%; object-fit: cover; }
.moments-user-info { position: absolute; bottom: -20px; right: 15px; display: flex; align-items: flex-end; gap: 15px; }
.moments-name { color: white; font-size: 18px; font-weight: 600; text-shadow: 0 1px 3px rgba(0,0,0,0.5); margin-bottom: 25px; }
.moments-avatar { width: 70px; height: 70px; border-radius: 8px; overflow: hidden; background: #000; border: 2px solid #fff; display: flex; justify-content: center; align-items: center; color: white; font-size: 24px; font-weight: bold;}
.moments-feed { padding: 40px 0 20px; display: flex; flex-direction: column; }
.moment-item { display: flex; gap: 12px; padding: 15px; border-bottom: 1px solid #f0f0f0; }
.moment-avatar { width: 42px; height: 42px; border-radius: 6px; background: #000; color: #fff; display: flex; justify-content: center; align-items: center; font-weight: bold; overflow: hidden; flex-shrink: 0; }
.moment-body { flex: 1; min-width: 0; position: relative; }
.moment-name { color: #576b95; font-size: 16px; font-weight: 600; margin-bottom: 4px; }
.moment-text { font-size: 15px; color: #000; margin-bottom: 8px; word-break: break-all; white-space: pre-wrap; line-height: 1.5; }
.moment-img { max-width: 80%; max-height: 200px; object-fit: cover; border-radius: 4px; margin-bottom: 8px; display: block; }
.moment-tags-container { margin-bottom: 6px; display: flex; flex-wrap: wrap; gap: 8px;}
.moment-tag { color: #576b95; font-size: 12px; }
.moment-block-icon { margin-left: 6px; color: #ccc; display: flex; align-items: center; }
.moment-time-action { display: flex; justify-content: space-between; align-items: center; margin-top: 5px; position: relative;}
.moment-time { font-size: 13px; color: #999; display: flex; align-items: center; gap: 10px; }
.moment-delete-icon { cursor: pointer; display: flex; align-items: center; justify-content: center; }
.moment-delete-icon:active svg { stroke: #333; }
.moment-interact-btn { width: 32px; height: 20px; background: #f0f0f0; border-radius: 4px; display: flex; justify-content: center; align-items: center; cursor: pointer; }
.moment-interact-btn circle { fill: #576b95; }
.moment-menu { position: absolute; right: 40px; top: -8px; background: #4c5154; border-radius: 4px; display: flex; overflow: hidden; width: 0; opacity: 0; transition: width 0.2s, opacity 0.2s; white-space: nowrap; z-index: 99;}
.moment-menu.show { width: 140px; opacity: 1; }
.moment-menu-item { flex: 1; display: flex; justify-content: center; align-items: center; color: white; font-size: 13px; padding: 10px 0; cursor: pointer; gap: 5px; }
.moment-menu-item:active { background: #333; }
.moment-menu-divider { width: 1px; background: #3c4043; }
.moment-comments-area { background: #f7f7f7; border-radius: 4px; padding: 8px 10px; margin-top: 10px; }
.moment-likes { font-size: 13px; color: #576b95; font-weight: bold; margin-bottom: 5px; word-break: break-all; }
.moment-likes svg { vertical-align: middle; margin-right: 4px; margin-bottom: 2px;}
.moment-comment-line { font-size: 14px; color: #000; line-height: 1.4; margin-bottom: 3px; word-break: break-all; cursor: pointer; }
.moment-comment-line:active { background: #e5e5e5; }
.moment-comment-name { color: #576b95; font-weight: bold; }
.moment-img-uploader { width: 80px; height: 80px; background: #f0f0f0; border-radius: 4px; display: flex; justify-content: center; align-items: center; cursor: pointer; overflow: hidden; font-size: 30px; color: #999; }
.moment-img-uploader img { width: 100%; height: 100%; object-fit: cover; }
.moment-row { display: flex; justify-content: space-between; align-items: center; padding: 5px 0; }
.moment-row label { flex-shrink: 0; width: 80px; color: #333; font-weight: 500; font-size: 15px;}
.moment-row input { flex: 1; border: none; text-align: right; outline: none; font-size: 15px; padding: 0; }
.moment-comment-bar { position: absolute; bottom: 0; left: 0; width: 100%; padding: 10px 15px; background: #f6f6f6; border-top: 1px solid #e5e5e5; display: flex; gap: 10px; z-index: 100; align-items: center;}
.moment-comment-bar input { flex: 1; height: 36px; border: 1px solid #ddd; border-radius: 4px; padding: 0 10px; font-size: 15px; outline: none; }
.moment-comment-bar button { background: #07c160; color: white; border: none; border-radius: 4px; padding: 0 15px; height: 36px; font-size: 15px; cursor: pointer; }

.bot-scroll-list { max-height: 180px; overflow-y: auto; background: #fff; border: 1px solid #e5e5e5; border-radius: 8px; padding: 5px 0; }
.bot-scroll-item { display: flex; align-items: center; padding: 10px 15px; border-bottom: 1px solid #f0f0f0; cursor: pointer; }
.bot-scroll-item:last-child { border-bottom: none; }
.bot-scroll-item:active { background: #f9f9f9; }
.bot-scroll-item input[type="checkbox"] { margin-right: 12px; width: 18px; height: 18px; accent-color: #07c160; pointer-events: none; }
.bot-scroll-item-name { font-size: 15px; color: #333; }
