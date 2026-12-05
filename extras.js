// 每一頁都載入這個檔：
// 1. 頁首標題旁邊的小分頁，切換三個版本
// 2. 右下角「程式下載」小選單：micro:bit 程式與網頁原始碼
(function () {
  const here = location.pathname.split('/').pop() || 'index.html';
  const pages = [
    ['index.html', '手勢'],
    ['fpv.html', '手勢＋車上鏡頭'],
    ['wheel.html', '方向盤'],
    ['keyboard.html', '鍵盤'],
  ];
  const css = `
  .vtabs { display:inline-flex; gap:2px; background:#0c100b; border:1px solid #2f3a2c; border-radius:999px; padding:2px; font-size:13px; }
  .vtabs a { color:#a9b2a4; text-decoration:none; padding:4px 12px; border-radius:999px; }
  .vtabs a:hover { color:#f3f1e8; }
  .vtabs a.cur { background:#2c3829; color:#f3f1e8; font-weight:700; }
  .xm { position:fixed; right:14px; bottom:12px; z-index:50; font-size:13px; font-family:inherit; }
  .xm summary { list-style:none; cursor:pointer; background:#2c3829; color:#f3f1e8; padding:5px 12px; border-radius:999px; opacity:.7; }
  .xm summary::-webkit-details-marker { display:none; }
  .xm[open] summary, .xm summary:hover { opacity:1; }
  .xm .box { position:absolute; right:0; bottom:36px; width:300px; background:#1b2219; border:1px solid #2f3a2c; border-radius:14px; padding:12px 14px; box-shadow:0 10px 30px rgba(0,0,0,.5); color:#f3f1e8; line-height:1.7; font-size:14px; }
  .xm h4 { margin:6px 0 2px; font-size:13px; color:#a9b2a4; font-weight:600; }
  .xm a { color:#9fd6a6; }
  .xm small { color:#a9b2a4; display:block; line-height:1.5; margin-top:6px; }`;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  // 版本小分頁：放在頁首標題後面
  const nav = document.createElement('nav');
  nav.className = 'vtabs';
  for (const [file, label] of pages) {
    const a = document.createElement('a');
    a.href = './' + file;
    a.textContent = label;
    if (file === here) a.className = 'cur';
    nav.appendChild(a);
  }
  const h1 = document.querySelector('header h1');
  if (h1) h1.after(nav);

  // 右下角程式下載（內容固定，沒有外來資料）
  const el = document.createElement('details');
  el.className = 'xm';
  el.innerHTML = `<summary>程式下載</summary><div class="box">
    <h4>轉接板（控制端，USB 插電腦）</h4>
    <a href="https://makecode.microbit.org/_cWAX738KkLPe" target="_blank" rel="noopener">MakeCode 打開</a>　<a href="./microbit/bridge.hex" download="手勢開車_轉接板.hex">下載 hex</a>
    <h4>車子（被控制端，L6-1 遙控車，群組 1）</h4>
    <a href="https://makecode.microbit.org/_eH5L4k2gEYx7" target="_blank" rel="noopener">MakeCode 打開</a>　<a href="./microbit/car.hex" download="手勢開車_車子.hex">下載 hex</a>
    <h4>車子（方向盤版，邊走邊轉，也相容手勢版）</h4>
    <a href="./microbit/car_wheel.ts" target="_blank" rel="noopener">程式碼</a>　<small style="display:inline">MakeCode 新專案加 Tinybit 擴充，貼到 JavaScript</small>
    <h4>網頁原始碼</h4>
    <a href="https://github.com/livejiaquan/gesture-car" target="_blank" rel="noopener">GitHub</a>　<a href="https://github.com/livejiaquan/gesture-car/archive/refs/heads/main.zip">下載 zip</a>
    <small>燒錄建議用 MakeCode 的 Download 直接燒，拖曳 hex 有時會出 521 錯誤。<br>車上鏡頭從 GitHub 開會被瀏覽器擋：在網址列左邊的網站設定把「不安全的內容」改成允許，或下載 zip 在自己電腦開。</small>
  </div>`;
  document.body.appendChild(el);
})();
