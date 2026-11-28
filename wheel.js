// 方向盤版：兩手握空氣方向盤 → 網頁算角度 → USB 轉接 micro:bit → 無線電 → L6-1 遙控車
// 車子和轉接板程式跟手勢版一樣，不用重燒。轉彎變慢的做法：一個週期裡交替送「轉彎」和「前進」。
import { FilesetResolver, GestureRecognizer, DrawingUtils } from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/vision_bundle.mjs';
import { wheelAngle, steerFromAngle } from './steer-math.js';

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task';

const START_MS = 150;     // 兩手要握住多久才開始走
const LOSE_MS = 150;      // 手不見多久就停（短短閃一下不算）
const BRAKE_MS = 60;      // 張開手掌煞車：幾乎立刻生效
const SEND_EVERY_MS = 100;

const CMD_TEXT = { forward: '前進', backward: '後退', left: '左轉', right: '右轉', pause: '停' };

const $ = (id) => document.getElementById(id);
const video = $('video');
const canvas = $('overlay');
const ctx = canvas.getContext('2d');

let recognizer = null;
let lastVideoTime = -1;
let mode = 'pause';          // pause / drive / back
let wantMode = 'pause';
let wantSince = 0;
let steer = { dir: 'forward', amount: 0 };
let angle = 0;
let lastSent = 0;
let sentCmd = 'pause';

// ---------- micro:bit（Web Serial） ----------
let writer = null;
async function connectMicrobit() {
    const port = await navigator.serial.requestPort();
    await port.open({ baudRate: 115200 });
    writer = port.writable.getWriter();
}
async function sendLine(text) {
    if (!writer) return;
    try {
        await writer.write(new TextEncoder().encode(text + '\n'));
    } catch (e) {
        console.warn('[micro:bit] 傳送失敗', e);
        writer = null;
        $('carStatus').textContent = '車子斷線了，請重新連接';
        $('carStatus').className = 'status';
        $('connect').style.display = '';
    }
}

function render(cmd, info) {
    $('cmd').textContent = CMD_TEXT[cmd];
    $('seen').textContent = info;
    const big = $('bigCmd');
    if (big) big.textContent = CMD_TEXT[cmd];
    const w = $('wheel');
    w.style.transform = `rotate(${mode === 'drive' ? angle : 0}deg)`;
    w.classList.toggle('on', mode === 'drive');
    const bar = $('steerBar');
    if (bar) {
        const pct = mode === 'drive' && steer.dir !== 'forward' ? steer.amount * 50 + 8 : 0;
        bar.style.width = pct + '%';
        bar.style.left = steer.dir === 'left' ? (50 - pct) + '%' : '50%';
    }
}

function tick() {
    if (recognizer && video.readyState >= 2 && video.currentTime !== lastVideoTime) {
        lastVideoTime = video.currentTime;
        const now = performance.now();
        const res = recognizer.recognizeForVideo(video, now);

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const du = new DrawingUtils(ctx);
        for (const lm of res.landmarks) {
            du.drawConnectors(lm, GestureRecognizer.HAND_CONNECTIONS, { color: '#5fbf6a', lineWidth: 4 });
            du.drawLandmarks(lm, { color: '#f39a3d', radius: 3 });
        }

        let want = 'pause';
        let info = '把兩隻手舉起來，像握方向盤';
        // 煞車：兩隻手都張開才算（只有一隻手鬆開不算，避免開到一半一直誤煞、走走停停）
        const open = res.gestures.filter((g) => g?.[0]?.categoryName === 'Open_Palm' && g[0].score > 0.6).length;
        const braking = res.landmarks.length >= 2 && open >= 2;
        if (braking) {
            want = 'brake';
            info = '張開手掌：煞車';
        } else if (res.landmarks.length >= 2) {
            angle = wheelAngle(res.landmarks[0], res.landmarks[1], video.videoWidth / Math.max(1, video.videoHeight));
            steer = steerFromAngle(angle);
            want = 'drive';
            info = steer.dir === 'forward' ? '方向盤擺正：直走' : `方向盤往${steer.dir === 'left' ? '左' : '右'} ${Math.round(Math.abs(angle))} 度`;
        } else if (res.landmarks.length === 1) {
            const name = res.gestures[0]?.[0]?.categoryName;
            if (name === 'Thumb_Down') { want = 'back'; info = '倒讚：後退'; }
            else info = '只看到一隻手：停';
        }

        if (want !== wantMode) { wantMode = want; wantSince = now; }
        const need = want === 'brake' ? BRAKE_MS : want === 'pause' ? LOSE_MS : START_MS;
        if (wantMode !== mode && now - wantSince >= need) mode = wantMode;

        // 方向盤指令 D,數字：-100（左轉到底）～ 0（直走）～ 100（右轉到底）
        // 車子要燒「方向盤版」程式：兩輪都往前，內側輪比較慢，邊走邊轉
        let cmd = 'pause';
        if (mode === 'drive') {
            const v = steer.dir === 'forward' ? 0 : Math.round(steer.amount * 100) * (steer.dir === 'left' ? -1 : 1);
            cmd = 'D,' + v;
        }
        else if (mode === 'back') cmd = 'backward';
        render(mode === 'drive' ? (steer.dir === 'forward' ? 'forward' : steer.dir) : cmd, info);

        if (writer && (now - lastSent >= SEND_EVERY_MS || cmd !== sentCmd)) {
            lastSent = now;
            sentCmd = cmd;
            sendLine(cmd);
        }
    }
    requestAnimationFrame(tick);
}

async function start() {
    const msg = $('startMsg');
    try {
        msg.textContent = '打開鏡頭中…';
        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 }, audio: false });
        video.srcObject = stream;
        await video.play();
        msg.textContent = '下載手勢模型中…';
        const files = await FilesetResolver.forVisionTasks(WASM);
        recognizer = await GestureRecognizer.createFromOptions(files, {
            baseOptions: { modelAssetPath: MODEL, delegate: 'GPU' },
            runningMode: 'VIDEO',
            numHands: 2,
        });
        $('start').style.display = 'none';
        requestAnimationFrame(tick);
    } catch (e) {
        console.error(e);
        msg.textContent = '打不開：' + (e instanceof Error ? e.message : String(e));
    }
}

function stopAll() {
    mode = 'pause';
    wantMode = 'pause';
    wantSince = performance.now();
    sentCmd = 'pause';
    sendLine('pause');
    render('pause', '按了全部停');
}

$('startBtn').addEventListener('click', start);
$('stop').addEventListener('click', stopAll);
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); stopAll(); }
});
const connectBtn = $('connect');
if (!('serial' in navigator)) {
    connectBtn.disabled = true;
    $('carStatus').textContent = '這個瀏覽器不能連 micro:bit，請用電腦版 Chrome 或 Edge';
}
connectBtn.addEventListener('click', async () => {
    try {
        await connectMicrobit();
        $('carStatus').textContent = '車子已連線';
        $('carStatus').className = 'status on';
        connectBtn.style.display = 'none';
    } catch (e) {
        console.warn(e);
        $('carStatus').textContent = '沒有連上，再按一次「連接 micro:bit」';
    }
});
render('pause', '把兩隻手舉起來，像握方向盤');
