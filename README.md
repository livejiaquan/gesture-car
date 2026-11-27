# 手勢開車

用電腦鏡頭比手勢，開 micro:bit 小車（Yahboom Tiny:bit）。核果資訊學苑高雄校 Micro:bit 小車班用。

網址：https://livejiaquan.github.io/gesture-car/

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

只有 `index.html`（畫面）和 `app.js`（程式）兩個檔，不用安裝任何東西。改完 push，一兩分鐘後網址就更新。
