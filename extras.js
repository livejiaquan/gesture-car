// 右下角小選單：切換版本、下載 micro:bit 程式與網頁原始碼。每一頁都載入這個檔。
(function () {
  const here = location.pathname.split('/').pop() || 'index.html';
  const pages = [
    ['index.html', '手勢版'],
    ['fpv.html', '手勢＋車上鏡頭'],
    ['wheel.html', '方向盤版'],
  ];
  const css = `
  .xm { position:fixed; right:14px; bottom:12px; z-index:50; font-size:14px; font-family:inherit; }
  .xm summary { list-style:none; cursor:pointer; background:#2c3829; color:#f3f1e8; padding:6px 14px; border-radius:999px; font-weight:700; opacity:.85; }
  .xm summary::-webkit-details-marker { display:none; }
  .xm[open] summary { opacity:1; }
  .xm .box { position:absolute; right:0; bottom:40px; width:300px; background:#1b2219; border:1px solid #2f3a2c; border-radius:14px; padding:12px 14px; box-shadow:0 10px 30px rgba(0,0,0,.5); color:#f3f1e8; line-height:1.7; }
  .xm h4 { margin:6px 0 2px; font-size:13px; color:#a9b2a4; font-weight:600; }
  .xm a { color:#9fd6a6; }
  .xm .cur { color:#f39a3d; font-weight:700; }
  .xm small { color:#a9b2a4; display:block; line-height:1.5; margin-top:6px; }`;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);
  const links = pages.map(([f, t]) => f === here ? `<span class="cur">${t}</span>` : `<a href="./${f}">${t}</a>`).join('　');
  const el = document.createElement('details');
  el.className = 'xm';
  el.innerHTML = `<summary>版本／程式下載</summary><div class="box">
    <h4>切換版本</h4>${links}
    <h4>轉接板（控制端，USB 插電腦）</h4>
    <a href="https://makecode.microbit.org/_cWAX738KkLPe" target="_blank" rel="noopener">MakeCode 打開</a>　<a href="./microbit/bridge.hex" download="手勢開車_轉接板.hex">下載 hex</a>
    <h4>車子（被控制端，L6-1 遙控車，群組 1）</h4>
    <a href="https://makecode.microbit.org/_eH5L4k2gEYx7" target="_blank" rel="noopener">MakeCode 打開</a>　<a href="./microbit/car.hex" download="手勢開車_車子.hex">下載 hex</a>
    <h4>網頁原始碼</h4>
    <a href="https://github.com/livejiaquan/gesture-car" target="_blank" rel="noopener">GitHub</a>　<a href="https://github.com/livejiaquan/gesture-car/archive/refs/heads/main.zip">下載 zip</a>
    <small>燒錄建議用 MakeCode 的 Download 直接燒，拖曳 hex 有時會出 521 錯誤。<br>車上鏡頭版從 GitHub 開時，要在網址列左邊的網站設定把「不安全的內容」改成允許，或下載 zip 在自己電腦開。</small>
  </div>`;
  document.body.appendChild(el);
})();
