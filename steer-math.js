// 方向盤的計算（不碰畫面，方便單獨測試）
// 輸入：兩隻手的 21 個關節點（MediaPipe 座標，0~1，鏡頭畫面沒有左右翻轉）
// 輸出：方向盤角度（度，正的＝往右轉）

const PALM = [0, 5, 9, 13, 17];

export function palmCenter(lm) {
    let x = 0, y = 0;
    for (const i of PALM) { x += lm[i].x; y += lm[i].y; }
    return { x: x / PALM.length, y: y / PALM.length };
}

// aspect = 畫面寬 / 高。回傳角度：方向盤往右轉（右手往下、左手往上）是正的
export function wheelAngle(handA, handB, aspect = 16 / 9) {
    const a = palmCenter(handA), b = palmCenter(handB);
    // 換成「照鏡子」的座標：x 大＝在駕駛的右手邊
    const pa = { x: (1 - a.x) * aspect, y: a.y };
    const pb = { x: (1 - b.x) * aspect, y: b.y };
    const [L, R] = pa.x < pb.x ? [pa, pb] : [pb, pa];
    return Math.atan2(R.y - L.y, R.x - L.x) * 180 / Math.PI;
}

export const DEAD_DEG = 12;  // 方向盤斜不到 12 度就當直走
export const FULL_DEG = 40;  // 斜 40 度以上就是轉到底

// 回傳 { dir: 'forward'|'left'|'right', amount: 0~1 }
export function steerFromAngle(deg) {
    const abs = Math.abs(deg);
    if (abs < DEAD_DEG) return { dir: 'forward', amount: 0 };
    const amount = Math.min(1, (abs - DEAD_DEG) / (FULL_DEG - DEAD_DEG));
    return { dir: deg > 0 ? 'right' : 'left', amount };
}

// 一個週期裡，多少比例的時間送「轉彎」，其他時間送「前進」，讓車子走弧線、轉得比較慢
// 轉一點點：約 1/4 時間在轉；轉到底：全部時間都在轉
export function turnShare(amount) {
    return 0.25 + 0.75 * amount;
}

// 依時間決定這一刻要送什麼（週期 periodMs 內，前段送轉彎、後段送前進）
export function commandAt(steer, tMs, periodMs = 600) {
    if (steer.dir === 'forward') return 'forward';
    const phase = (tMs % periodMs) / periodMs;
    return phase < turnShare(steer.amount) ? steer.dir : 'forward';
}
