# 手勢開車

用電腦鏡頭比手勢，開 micro:bit 小車（Yahboom Tiny:bit）。核果資訊學苑高雄校 Micro:bit 小車班用。

網址：https://livejiaquan.github.io/gesture-car/

## 三個版本（右下角「版本／程式下載」可以切換、下載程式）

| 版本 | 網址 | 怎麼開 |
|---|---|---|
| 手勢版 | `index.html` | 比讚、倒讚、食指指左右 |
| 手勢＋車上鏡頭 | `fpv.html` | 同手勢版，大畫面改成車上 Wi-Fi 鏡頭，只看鏡頭開車 |
| 方向盤版 | `wheel.html` | 兩手握空氣方向盤，轉越斜轉越快；可接車上鏡頭 |

車上鏡頭是 http（例如 `http://192.168.0.128:81/stream`），從 GitHub 的 https 網址開會被瀏覽器擋。兩個解法：在網址列左邊的網站設定把「不安全的內容」改成允許；或下載 zip，在自己電腦用 `python3 -m http.server 3000` 開 `http://localhost:3000/fpv.html`。車上鏡頭一次只能給一個視窗看。

方向盤版送 `D,數字`（-100 左轉到底～0 直走～100 右轉到底），車子要燒 `microbit/car_wheel.ts`：兩輪都往前，內側輪變慢，邊走邊轉。這支車子程式也看得懂手勢版的 forward／left 等指令。兩手都張開手掌＝煞車，手放下＝停。

## 手勢

| 手勢 | 車子 |
|---|---|
| 比讚 | 前進 |
| 倒讚 | 後退 |
| 食指橫著指左邊／右邊 | 左轉／右轉 |
| 張開手掌、看不到手 | 停 |

空白鍵或「全部停」按鈕：立刻停。

## 需要

- 電腦版 Chrome 或 Edge（要能用鏡頭和 USB 連 micro:bit）
- 兩塊 micro:bit：
  - 轉接板，插電腦 USB：https://makecode.microbit.org/_cWAX738KkLPe （A／B 鍵改群組）
  - 車上那塊：L6-1 遙控車 https://makecode.microbit.org/_eH5L4k2gEYx7 ，群組和轉接板一樣
- 網頁按「連接 micro:bit」，選 BBC micro:bit 那個序列埠

沒有接 micro:bit 也能打開，只顯示辨識結果。

## 怎麼運作

鏡頭畫面只在這台電腦上辨識，不會上傳。手勢辨識用 Google MediaPipe Gesture Recognizer（模型從 Google 下載）；食指左右是另外用手部關鍵點判斷。網頁每 0.15 秒經 USB 送一次指令（forward / backward / left / right / pause），轉接板用無線電廣播給車子；車子 1 秒沒收到指令會自己停。

## 修改

手勢版是 `index.html`＋`app.js`，車上鏡頭版是 `fpv.html`（共用 `app.js`），方向盤版是 `wheel.html`＋`wheel.js`＋`steer-math.js`，右下角選單在 `extras.js`，micro:bit 程式在 `microbit/`。不用安裝任何東西。改完 push，一兩分鐘後網址就更新。
