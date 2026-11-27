// 手勢開車：MediaPipe 手勢辨識 → 網頁顯示 →（可選）USB 轉接 micro:bit → 無線電 → L6 遙控車
// 車子程式：L6-1 車子教師完成版（1 秒沒收到指令會自己停）。
// 純網頁、不用建置：直接改這個檔案，push 上 GitHub 就更新。
import { FilesetResolver, GestureRecognizer, DrawingUtils } from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/vision_bundle.mjs';

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task';

const CMD_TEXT = { forward: '前進', backward: '後退', left: '左轉', right: '右轉', pause: '停' };
const CMD_CLASS = { forward: 'go', backward: 'go', left: 'turn', right: 'turn', pause: 'halt' };
const GESTURE_TEXT = {
    Thumb_Up: '比讚', Thumb_Down: '倒讚', Open_Palm: '張開手掌', Closed_Fist: '握拳',
    Pointing_Up: '食指朝上', Victory: 'YA', ILoveYou: '我愛你', None: '看不出來',
};

const HOLD_MS = 300;      // 同一個手勢要維持多久才算
const SEND_EVERY_MS = 150; // 多久送一次指令給車子

const $ = (id) => document.getElementById(id);
const video = $('video');
const canvas = $('overlay');
const ctx = canvas.getContext('2d');

let recognizer = null;
let current = 'pause';
let candidate = 'pause';
let candidateSince = 0;
let lastSent = 0;
let lastVideoTime = -1;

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

// ---------- 手勢判斷 ----------
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// 指尖比第二指節離手腕遠，就算伸直
function extended(lm, tip, pip) {
    return dist(lm[0], lm[tip]) > dist(lm[0], lm[pip]) * 1.1;
}

// 只伸食指、而且食指橫著指：回傳 left / right；不是就回傳 null
function pointingSide(lm) {
    const index = extended(lm, 8, 6);
    const others = extended(lm, 12, 10) || extended(lm, 16, 14) || extended(lm, 20, 18);
    if (!index || others) return null;
    const aspect = video.videoWidth / Math.max(1, video.videoHeight);
    const dx = (lm[8].x - lm[5].x) * aspect;
    const dy = lm[8].y - lm[5].y;
    if (Math.abs(dx) < Math.abs(dy) * 1.2) return null;
    // 鏡頭沒有左右翻轉：往自己的右邊指，畫面上的 x 會變小
    return dx < 0 ? 'right' : 'left';
}

function decide(name, lm) {
    if (!lm) return 'pause';
    const side = pointingSide(lm);
    if (side) return side;
    if (name === 'Thumb_Up') return 'forward';
    if (name === 'Thumb_Down') return 'backward';
    return 'pause';
}

function render(cmd, seen) {
    $('cmd').textContent = CMD_TEXT[cmd];
    $('seen').textContent = seen;
    $('now').className = 'now ' + CMD_CLASS[cmd];
    document.querySelectorAll('.row').forEach((r) => {
        r.classList.toggle('active', r.dataset.cmd === cmd);
    });
}

function tick() {
    if (recognizer && video.readyState >= 2 && video.currentTime !== lastVideoTime) {
        lastVideoTime = video.currentTime;
        const now = performance.now();
        const res = recognizer.recognizeForVideo(video, now);

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const lm = res.landmarks[0];
        if (lm) {
            const du = new DrawingUtils(ctx);
            du.drawConnectors(lm, GestureRecognizer.HAND_CONNECTIONS, { color: '#5fbf6a', lineWidth: 4 });
            du.drawLandmarks(lm, { color: '#f39a3d', radius: 4 });
        }

        const name = res.gestures[0]?.[0]?.categoryName ?? 'None';
        const want = decide(name, lm);
        if (want !== candidate) {
            candidate = want;
            candidateSince = now;
        }
        if (candidate !== current && now - candidateSince >= HOLD_MS) {
            current = candidate;
        }
        const side = lm ? pointingSide(lm) : null;
        const seen = !lm ? '還沒看到手' : side ? (side === 'left' ? '食指指左邊' : '食指指右邊') : (GESTURE_TEXT[name] ?? name);
        render(current, seen);

        if (writer && now - lastSent >= SEND_EVERY_MS) {
            lastSent = now;
            sendLine(current);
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
            numHands: 1,
        });
        $('start').style.display = 'none';
        requestAnimationFrame(tick);
    } catch (e) {
        console.error(e);
        msg.textContent = '打不開：' + (e instanceof Error ? e.message : String(e));
    }
}

function stopAll() {
    current = 'pause';
    candidate = 'pause';
    candidateSince = performance.now();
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
render('pause', '還沒看到手');
