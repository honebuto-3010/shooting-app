// ============================
// 背景変数
// ============================
let cloudOffset = 0;
let leafOffset = 0;

// 昼・夕方・夜
let timeOfDay = "day";

// 季節（"normal" | "autumn" | "winter" | "spring"）
let season = "normal";

// 季節ごとのカラーパレット一括管理
const SEASON_THEMES = {
    // 通常の緑（夏・新緑）
    normal: {
        mountain: { main: "#263c22", far: "#4e7f46", front: "#3a6b35" },
        base: "#2b4a26",
        forest: { far: "#356835", mid: "#2a5d2a", front: "#1f4f1f" }
    },
    // ① 紅葉（秋）
    autumn: {
        mountain: { main: "#5c1d16", far: "#d97228", front: "#9e351b" },
        base: "#4a2816",
        forest: { far: "#7a3b1e", mid: "#592b15", front: "#3d1e10" }
    },
    // ② 雪山（冬）
    winter: {
        mountain: { main: "#7a92a8", far: "#eef4f8", front: "#b8cce0" },
        base: "#cfdbe6",
        forest: { far: "#dce8f2", mid: "#a3b8cc", front: "#566b7d" }
    },
    // ③ 桜・春（spring）上品な和風の桜色に調整
    spring: {
        mountain: {
            main:  "#486b46",
            far:   "#f4c2d7",
            front: "#d88ea8"
        },
        base: "#3e6338",
        forest: {
            far:   "#e8a8c0",
            mid:   "#558246",
            front: "#264d24"
        }
    }
};

// ============================
// 背景キャッシュ用（裏Canvas）
// ============================
const bgCacheCanvas = document.createElement("canvas");
const bgCtx = bgCacheCanvas.getContext("2d");
let cachedStageIndex = -1;

function updateBackground(dt) {
    cloudOffset += 0.5 * dt;
    leafOffset += 2 * dt;
}

// ============================
// 静止背景の描画ヘルパー関数
// ============================
function drawNobori(c, x, y, scale = 1.0) {
    const w = 9 * scale;
    const h = 30 * scale;
    const poleH = 45 * scale;

    c.fillStyle = "#555555";
    c.fillRect(x, y, 3 * scale, poleH);
    c.fillRect(x, y + 2 * scale, 12 * scale, 2 * scale);

    c.fillStyle = "#ffffff";
    c.fillRect(x + 3 * scale, y + 4 * scale, w, h);

    c.fillStyle = "#333333";
    c.fillRect(x + 6 * scale, y + 9 * scale, 3 * scale, 3 * scale);
    c.fillRect(x + 6 * scale, y + 16 * scale, 3 * scale, 3 * scale);
}

function drawTorii(c, x, y, w, h) {
    c.fillStyle = "#c83232";
    c.fillRect(x + w * 0.15, y + h * 0.3, w * 0.12, h * 0.7);
    c.fillRect(x + w * 0.73, y + h * 0.3, w * 0.12, h * 0.7);
    c.fillRect(x + w * 0.08, y + h * 0.45, w * 0.84, h * 0.14);

    c.fillStyle = "#ffffff";
    c.fillRect(x + w * 0.43, y + h * 0.3, w * 0.14, h * 0.25);

    c.fillStyle = "#222831";
    c.fillRect(x, y, w, h * 0.22);

    c.fillStyle = "#f2c94c";
    c.fillRect(x + w * 0.05, y + h * 0.22, w * 0.9, h * 0.08);
}

function drawChaya(c, x, y) {
    c.fillStyle = "#4a3219";
    c.fillRect(x + 6, y - 6, 4, 6);
    c.fillRect(x + 34, y - 6, 4, 6);

    c.fillStyle = "#b8292f";
    c.fillRect(x + 2, y - 10, 40, 4);

    c.fillStyle = "#ffffff";
    c.fillRect(x + 12, y - 13, 4, 3);
    c.fillStyle = "#7cb342";
    c.fillRect(x + 13, y - 13, 2, 1);

    c.fillStyle = "#3e2723";
    c.fillRect(x + 28, y - 34, 3, 28);

    c.fillStyle = "#d32f2f";
    c.beginPath();
    c.moveTo(x + 8, y - 28);
    c.lineTo(x + 51, y - 28);
    c.lineTo(x + 29.5, y - 38);
    c.closePath();
    c.fill();

    c.fillStyle = "#ffffff";
    c.fillRect(x + 9, y - 28, 41, 1.5);
}

function drawAzumaya(c, x, y) {
    c.fillStyle = "#7a7a7a";
    c.fillRect(x + 2, y - 3, 56, 3);

    c.fillStyle = "#4e342e";
    c.fillRect(x + 12, y - 24, 3, 21);
    c.fillRect(x + 45, y - 24, 3, 21);

    c.fillStyle = "#8d6e63";
    c.fillRect(x + 10, y - 9, 40, 3);
    c.fillRect(x + 14, y - 6, 3, 3);
    c.fillRect(x + 43, y - 6, 3, 3);

    c.fillStyle = "#6d4c41";
    c.fillRect(x + 6, y - 24, 4, 21);
    c.fillRect(x + 50, y - 24, 4, 21);

    c.fillStyle = "#37474f";
    c.beginPath();
    c.moveTo(x, y - 24);
    c.lineTo(x + 60, y - 24);
    c.lineTo(x + 44, y - 38);
    c.lineTo(x + 16, y - 38);
    c.closePath();
    c.fill();

    c.fillStyle = "#263238";
    c.fillRect(x + 15, y - 40, 30, 2);
}

function drawGojunoto(c, x, y, type = "wood") {
    const colors = type === "wood" ? {
        base: "#7a7a7a",
        wall: "#6d4c41",
        pillar: "#4e342e",
        roof: "#37474f",
        sorin: "#b0bec5"
    } : {
        base: "#8d8d8d",
        wall: "#f5f5f5",
        pillar: "#c62828",
        roof: "#263238",
        sorin: "#fbc02d"
    };

    c.fillStyle = colors.base;
    c.fillRect(x + 4, y - 5, 36, 5);

    for (let i = 0; i < 5; i++) {
        const layerY = y - 5 - (i * 13);
        const shrink = i * 2.5;

        const wallW = 28 - shrink;
        const wallX = x + 22 - (wallW / 2);
        const roofW = 42 - (shrink * 1.2);
        const roofX = x + 22 - (roofW / 2);

        c.fillStyle = colors.wall;
        c.fillRect(wallX, layerY - 8, wallW, 8);

        c.fillStyle = colors.pillar;
        c.fillRect(wallX, layerY - 8, 2, 8);
        c.fillRect(wallX + wallW - 2, layerY - 8, 2, 8);
        c.fillRect(x + 21, layerY - 8, 2, 8);

        c.fillStyle = colors.roof;
        c.beginPath();
        c.moveTo(roofX, layerY - 8);
        c.lineTo(roofX + roofW, layerY - 8);
        c.lineTo(roofX + roofW - 5, layerY - 13);
        c.lineTo(roofX + 5, layerY - 13);
        c.closePath();
        c.fill();
    }

    const topY = y - 5 - (5 * 13);
    c.fillStyle = colors.sorin;
    c.fillRect(x + 21, topY - 16, 2, 16);
    c.fillRect(x + 19, topY - 11, 6, 1.5);
    c.fillRect(x + 19, topY - 7, 6, 1.5);
}

function drawMountainTemple(c, x, y) {
    c.fillStyle = "#7a7a7a";
    c.fillRect(x - 22, y - 5, 44, 5);

    c.fillStyle = "#f5f5f5";
    c.fillRect(x - 18, y - 17, 36, 12);
    c.fillStyle = "#c62828";
    c.fillRect(x - 18, y - 17, 3, 12);
    c.fillRect(x - 6, y - 17, 2, 12);
    c.fillRect(x + 4, y - 17, 2, 12);
    c.fillRect(x + 15, y - 17, 3, 12);

    c.fillStyle = "#263238";
    c.beginPath();
    c.moveTo(x - 25, y - 17);
    c.lineTo(x + 25, y - 17);
    c.lineTo(x + 15, y - 27);
    c.lineTo(x - 15, y - 27);
    c.closePath();
    c.fill();

    c.fillStyle = "#fbc02d";
    c.fillRect(x - 15, y - 28, 30, 2);
}

function drawNiomon(c, x, y) {
    c.fillStyle = "#7a7a7a";
    c.fillRect(x - 24, y - 4, 16, 4);
    c.fillRect(x + 8, y - 4, 16, 4);

    c.fillStyle = "#b71c1c";
    c.fillRect(x - 22, y - 26, 12, 22);
    c.fillRect(x + 10, y - 26, 12, 22);

    c.fillStyle = "#3e2723";
    c.fillRect(x - 19, y - 22, 6, 15);
    c.fillRect(x + 13, y - 22, 6, 15);

    c.fillStyle = "rgba(0, 0, 0, 0.25)";
    c.fillRect(x - 10, y - 24, 20, 20);

    c.fillStyle = "#c62828";
    c.fillRect(x - 24, y - 28, 48, 4);
    c.fillStyle = "#212121";
    c.fillRect(x - 4, y - 27, 8, 6);
    c.fillStyle = "#fbc02d";
    c.fillRect(x - 2, y - 25, 4, 2);

    c.fillStyle = "#37474f";
    c.beginPath();
    c.moveTo(x - 30, y - 28);
    c.lineTo(x + 30, y - 28);
    c.lineTo(x + 18, y - 40);
    c.lineTo(x - 18, y - 40);
    c.closePath();
    c.fill();

    c.fillStyle = "#263238";
    c.fillRect(x - 18, y - 42, 36, 2);
}

function drawToro(c, x, y, scale = 1.0) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);

    c.fillStyle = "#7a7a7a";
    c.fillRect(0, -6, 24, 6);

    c.fillStyle = "#999999";
    c.fillRect(8, -22, 8, 16);

    c.fillStyle = "#7a7a7a";
    c.fillRect(4, -26, 16, 4);

    c.fillStyle = "#555555";
    c.fillRect(6, -36, 12, 10);
    c.fillStyle = "#ffcc33";
    c.fillRect(9, -34, 6, 6);

    c.fillStyle = "#666666";
    c.beginPath();
    c.moveTo(-2, -36);
    c.lineTo(26, -36);
    c.lineTo(12, -46);
    c.closePath();
    c.fill();

    c.fillStyle = "#888888";
    c.fillRect(10, -49, 4, 3);

    c.restore();
}

// ==========================================
// 動かない景色を裏Canvasに1回だけ描き込む関数
// ==========================================
function buildStaticBackgroundCache() {
    bgCacheCanvas.width = canvas.width;
    bgCacheCanvas.height = canvas.height;

    const c = bgCtx;
    const w = bgCacheCanvas.width;
    const h = bgCacheCanvas.height;

    // 時間帯制御
    const cycle = currentStageIndex % 3;
    if (cycle === 0) {
        timeOfDay = "day";
    } else if (cycle === 1) {
        timeOfDay = "evening";
    } else {
        timeOfDay = "night";
    }

    // 空
    let skyColor = "#2E86C1";
    if (timeOfDay === "evening") {
        skyColor = "#E06A3A";
    } else if (timeOfDay === "night") {
        skyColor = "#102040";
    }

    c.fillStyle = skyColor;
    c.fillRect(0, 0, w, h);

    if (timeOfDay === "night") {
        c.fillStyle = "#FFFFCC";
        c.beginPath();
        c.arc(280, 60, 20, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = "#102040";
        c.beginPath();
        c.arc(288, 60, 18, 0, Math.PI * 2);
        c.fill();
    }

    if (timeOfDay === "day") {
        c.fillStyle = "#eb5f08";
        c.beginPath();
        c.arc(300, 60, 18, 0, Math.PI * 2);
        c.fill();
    }

    if (timeOfDay === "evening") {
        c.strokeStyle = "#222222";
        c.lineWidth = 2;

        c.beginPath();
        c.moveTo(250, 60);
        c.lineTo(262, 48);
        c.lineTo(274, 60);

        c.moveTo(274, 60);
        c.lineTo(286, 48);
        c.lineTo(298, 60);
        c.stroke();

        // カラス①
        c.beginPath();
        c.moveTo(170, 85);
        c.lineTo(178, 77);
        c.lineTo(186, 85);

        c.moveTo(186, 85);
        c.lineTo(194, 77);
        c.lineTo(202, 85);
        c.stroke();

        // カラス②
        c.beginPath();
        c.moveTo(90, 65);
        c.lineTo(96, 59);
        c.lineTo(102, 65);

        c.moveTo(102, 65);
        c.lineTo(108, 59);
        c.lineTo(114, 65);
        c.stroke();
    }

    // 季節制御
    const seasonCycle = Math.floor(currentStageIndex / 3) % 4;
    if (seasonCycle === 0) {
        season = "normal";
    } else if (seasonCycle === 1) {
        season = "autumn";
    } else if (seasonCycle === 2) {
        season = "winter";
    } else {
        season = "spring";
    }

    const theme = SEASON_THEMES[season];
    let farMountainColor = theme.mountain.far;
if (timeOfDay === "evening" && season === "autumn") {
farMountainColor = "#4e7f46";
}
// 山
c.fillStyle = theme.mountain.main;
c.beginPath();
c.moveTo(-50, 280);
c.lineTo(90, 90);
c.lineTo(230, 280);
c.fill();
c.beginPath();
c.moveTo(120, 280);
c.lineTo(240, 40);
c.lineTo(360, 280);
c.fill();
c.beginPath();
c.moveTo(250, 280);
c.lineTo(420, 70);
c.lineTo(590, 280);
c.fill();
// 遠くの山
c.fillStyle = farMountainColor;
for (let x = -50; x < w + 100; x += 80) {
c.beginPath();
c.moveTo(x, 220);
c.lineTo(x + 40, 170);
c.lineTo(x + 80, 220);
c.fill();
}
// 手前の山
c.fillStyle = theme.mountain.front;
const frontMountains = [
{ x: -40, peak: 175 },
{ x: 140, peak: 155 },
{ x: 340, peak: 180 }
];
frontMountains.forEach(m => {
c.beginPath();
c.moveTo(m.x, 250);
c.lineTo(m.x + 60, m.peak);
c.lineTo(m.x + 120, 250);
c.fill();
});
// のぼり＆鳥居
drawNobori(c, 72, 230, 1.0);
drawNobori(c, 262, 218, 0.85);
drawNobori(c, 274, 224, 0.85);
drawNobori(c, 332, 220, 0.85);
drawNobori(c, 344, 226, 0.85);
drawTorii(c, 285, 222, 42, 26);
// 山道・地面のベース
c.fillStyle = theme.base;
c.fillRect(0, 280, w, h - 280);
// 川
c.fillStyle = "#1E5282";
c.fillRect(0, 395, w, 70);
const riverGrad = c.createLinearGradient(0, 395, 0, 465);
riverGrad.addColorStop(0, "rgba(120, 200, 255, 0.25)");
riverGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.05)");
riverGrad.addColorStop(1, "rgba(10, 25, 50, 0.25)");
c.fillStyle = riverGrad;
c.fillRect(0, 395, w, 70);
// 水面反射
const sunReflections = [
{ x: 292, y: 400, w: 32, color: "rgba(255, 235, 160, 0.45)" },
{ x: 282, y: 409, w: 48, color: "rgba(255, 215, 130, 0.35)" },
{ x: 290, y: 420, w: 40, color: "rgba(255, 245, 190, 0.30)" },
{ x: 278, y: 433, w: 56, color: "rgba(255, 255, 255, 0.25)" },
{ x: 295, y: 447, w: 34, color: "rgba(255, 225, 150, 0.22)" },
{ x: 288, y: 458, w: 42, color: "rgba(255, 255, 255, 0.18)" }
];
sunReflections.forEach(ref => {
c.fillStyle = ref.color;
c.fillRect(ref.x, ref.y, ref.w, 2);
});
// 川の水面のキラキラ
const sparkles = [
{ x: 40, y: 405, w: 50, alpha: 0.55 },
{ x: 115, y: 412, w: 18, alpha: 0.80 },
{ x: 180, y: 415, w: 70, alpha: 0.50 },
{ x: 260, y: 402, w: 40, alpha: 0.65 },
{ x: 365, y: 410, w: 45, alpha: 0.60 },
{ x: 65, y: 430, w: 25, alpha: 0.75 },
{ x: 145, y: 438, w: 35, alpha: 0.55 },
{ x: 350, y: 435, w: 20, alpha: 0.85 },
{ x: 90, y: 448, w: 60, alpha: 0.50 },
{ x: 210, y: 452, w: 45, alpha: 0.65 },
{ x: 380, y: 455, w: 30, alpha: 0.70 }
];
sparkles.forEach(s => {
c.fillStyle = `rgba(220, 245, 255, ${s.alpha})`;
c.fillRect(s.x, s.y, s.w, 2);
c.fillStyle = "rgba(255, 255, 255, 0.9)";
c.fillRect(s.x + s.w + 4, s.y, 3, 2);
});
// 山道（土の道／冬は雪道）
if (season === "winter") {
c.fillStyle = "#e3edf5";
c.fillRect(0, 465, w, 75);
c.fillStyle = "#c5d6e6";
c.fillRect(0, 465, w, 4);
c.fillRect(40, 490, 50, 3);
c.fillRect(160, 515, 70, 3);
c.fillRect(290, 485, 45, 3);
} else {
c.fillStyle = "#8c7355";
c.fillRect(0, 465, w, 75);
}
// お茶所＆東屋＆お地蔵様
drawChaya(c, 210, 515);
drawAzumaya(c, 15, 520);
const jizoX = w - 30;
const jizoY = 445;
c.fillStyle = "#666666";
c.fillRect(jizoX - 8, jizoY + 14, 16, 5);
c.fillStyle = "#999999";
c.fillRect(jizoX - 6, jizoY + 2, 12, 12);
c.beginPath();
c.arc(jizoX, jizoY, 5, 0, Math.PI * 2);
c.fill();
c.fillStyle = "#d93829";
c.fillRect(jizoX - 5, jizoY + 4, 10, 6);
// 奥森
c.fillStyle = theme.forest.far;
for (let x = -15; x < w; x += 30) {
c.beginPath();
c.moveTo(x, 320);
c.lineTo(x + 15, 290);
c.lineTo(x + 30, 320);
c.fill();
}
// 後ろ側の森
c.fillStyle = theme.forest.mid;
for (let x = -15; x < w; x += 30) {
c.beginPath();
c.moveTo(x, 380);
c.lineTo(x + 15, 350);
c.lineTo(x + 30, 380);
c.fill();
}
// 五重塔
drawGojunoto(c, 15, 388, "wood");
drawGojunoto(c, w - 59, 388, "red");
// 一番手前の森
c.fillStyle = theme.mountain.front;
for (let x = 0; x < w; x += 30) {
const height = (x / 30) % 2 === 0 ? 20 : 35;
c.beginPath();
c.moveTo(x, 400);
c.lineTo(x + 15, 400 - height);
c.lineTo(x + 30, 400);
c.fill();
}
// 遍路道＆石
c.fillStyle = "#a9a9a9";
c.fillRect(0, h - 80, w, 80);
c.fillStyle = "#808080";
c.fillRect(40, h - 95, 20, 10);
c.fillRect(150, h - 100, 30, 15);
c.fillRect(290, h - 110, 45, 20);
c.fillRect(290, h - 120, 25, 10);
// 山頂のお寺＆仁王門＆ロープウェイのワイヤー（静止部分）
const templeX = w / 2;
const templeY = 115;
drawMountainTemple(c, templeX, templeY);
const gateX = w - 65;
const gateY = 525;
drawNiomon(c, gateX, gateY);
const startX = gateX - 15;
const startY = gateY - 25;
const endX = templeX + 18;
const endY = templeY - 12;
c.strokeStyle = "rgba(40, 40, 40, 0.8)";
c.lineWidth = 1.5;
c.beginPath();
c.moveTo(startX, startY);
c.lineTo(endX, endY);
c.stroke();
c.strokeStyle = "rgba(200, 200, 200, 0.5)";
c.lineWidth = 1;
c.beginPath();
c.moveTo(startX, startY + 2);
c.lineTo(endX, endY + 2);
c.stroke();
// 石畳の線
c.strokeStyle = "#333333";
c.lineWidth = 1;
for (let y = h - 80; y < h; y += 20) {
let offset = (y / 20 % 2) * 10;
for (let x = -20; x < w + 20; x += 20) {
c.strokeRect(x + offset, y, 20, 20);
}
}
// 石灯籠＆道標
drawToro(c, 20, 565, 1.0);
drawToro(c, 75, 558, 0.7);
drawToro(c, w - 92, 558, 0.7);
drawToro(c, w - 44, 565, 1.0);
c.fillStyle = "#cfcfcf";
c.fillRect(40, 220, 8, 40);
c.fillStyle = "#222";
c.fillRect(38, 225, 12, 3);
c.fillStyle = "#A9A9A9";
for (let x = 0; x < w; x += 40) {
c.fillRect(x, h - 45, 20, 4);
}
cachedStageIndex = currentStageIndex;
}
// ==========================================
// 毎フレームの背景描画（超軽量・高速版）
// ==========================================
function drawBackground() {
// ステージが変わった時（または初回）だけ静止背景を描き直す
if (cachedStageIndex !== currentStageIndex) {
buildStaticBackgroundCache();
}
// 1. 静止背景を一瞬でコピー
ctx.drawImage(bgCacheCanvas, 0, 0);
// 2. 冬の動物：雪道のキツネ（尻尾の揺れ）
if (season === "winter") {
const x = 165;
const y = 512;
const tailWag = Math.sin(leafOffset * 0.04) * 1.5;
ctx.fillStyle = "#e66c2c";
ctx.fillRect(x - 10, y - 9 + tailWag, 9, 6);
ctx.fillStyle = "#ffffff";
ctx.fillRect(x - 12, y - 10 + tailWag, 4, 5);
ctx.fillStyle = "#e66c2c";
ctx.fillRect(x - 3, y - 12, 9, 12);
ctx.fillStyle = "#ffffff";
ctx.fillRect(x + 3, y - 10, 3, 8);
ctx.fillStyle = "#e66c2c";
ctx.fillRect(x - 2, y - 19, 10, 8);
ctx.fillRect(x - 1, y - 22, 3, 3);
ctx.fillRect(x + 4, y - 22, 3, 3);
ctx.fillStyle = "#222222";
ctx.fillRect(x - 1, y - 22, 2, 1.5);
ctx.fillRect(x + 5, y - 22, 2, 1.5);
ctx.fillStyle = "#ffffff";
ctx.fillRect(x + 3, y - 15, 5, 4);
ctx.fillStyle = "#111111";
ctx.fillRect(x + 4, y - 17, 2, 2);
ctx.fillRect(x + 8, y - 15, 2, 2);
}
// 3. 秋のススキ（風揺れ）
if (season === "autumn") {
const susukiList = [
{ x: 45, y: 402, scale: 0.9 },
{ x: 65, y: 403, scale: 1.1 },
{ x: 120, y: 401, scale: 0.85 },
{ x: 280, y: 402, scale: 1.0 },
{ x: 305, y: 403, scale: 0.9 },
{ x: 360, y: 401, scale: 1.05 }
];
susukiList.forEach(s => {
ctx.save();
ctx.translate(s.x, s.y);
ctx.scale(s.scale, s.scale);
const sway = Math.sin(leafOffset * 0.05 + s.x) * 2;
ctx.strokeStyle = "#8c6239";
ctx.lineWidth = 1.5;
ctx.beginPath();
ctx.moveTo(0, 0);
ctx.quadraticCurveTo(-4, -10, -8 + sway, -18);
ctx.stroke();
ctx.beginPath();
ctx.moveTo(0, 0);
ctx.quadraticCurveTo(0, -12, 1 + sway, -24);
ctx.stroke();
ctx.beginPath();
ctx.moveTo(0, 0);
ctx.quadraticCurveTo(4, -10, 9 + sway, -19);
ctx.stroke();
ctx.fillStyle = "#f2d16b";
ctx.fillRect(-11 + sway, -22, 5, 7);
ctx.fillRect(-1 + sway, -28, 5, 8);
ctx.fillRect(7 + sway, -23, 5, 7);
ctx.fillStyle = "#fff5cc";
ctx.fillRect(-10 + sway, -22, 3, 3);
ctx.fillRect(0 + sway, -28, 3, 4);
ctx.fillRect(8 + sway, -23, 3, 3);
ctx.restore();
});
}
// 4. ロープウェイのゴンドラ（動く本体のみ）
const templeX = canvas.width / 2;
const templeY = 115;
const gateX = canvas.width - 65;
const gateY = 525;
const startX = gateX - 15;
const startY = gateY - 25;
const endX = templeX + 18;
const endY = templeY - 12;
const progress = (Math.sin(Date.now() * 0.0004) + 1) / 2;
const gx = startX + (endX - startX) * progress;
const gy = startY + (endY - startY) * progress;
ctx.fillStyle = "#424242";
ctx.fillRect(gx - 1, gy, 2, 7);
ctx.fillStyle = "#d32f2f";
ctx.fillRect(gx - 8, gy + 7, 16, 5);
ctx.fillStyle = "#ffffff";
ctx.fillRect(gx - 8, gy + 12, 16, 5);
ctx.fillStyle = "#81d4fa";
ctx.fillRect(gx - 6, gy + 8, 3, 3);
ctx.fillRect(gx - 1.5, gy + 8, 3, 3);
ctx.fillRect(gx + 3, gy + 8, 3, 3);
// 5. 雲
ctx.fillStyle = "white";
let cloudY1 = (50 + cloudOffset) % (canvas.height + 60) - 60;
ctx.fillRect(80, cloudY1 + 8, 50, 8);
ctx.fillRect(90, cloudY1, 25, 8);
ctx.fillRect(70, cloudY1 + 5, 20, 8);
ctx.fillRect(120, cloudY1 + 5, 20, 8);
ctx.fillRect(85, cloudY1 + 16, 40, 6);
let cloudY2 = (180 + cloudOffset) % (canvas.height + 80) - 80;
ctx.fillRect(240, cloudY2 + 8, 60, 8);
ctx.fillRect(255, cloudY2, 25, 8);
ctx.fillRect(230, cloudY2 + 5, 20, 8);
ctx.fillRect(290, cloudY2 + 5, 20, 8);
ctx.fillRect(250, cloudY2 + 16, 45, 6);
let cloudY3 = (320 + cloudOffset) % (canvas.height + 100) - 100;
ctx.fillRect(140, cloudY3 + 8, 50, 8);
ctx.fillRect(150, cloudY3, 25, 8);
ctx.fillRect(130, cloudY3 + 5, 20, 8);
ctx.fillRect(180, cloudY3 + 5, 20, 8);
ctx.fillRect(145, cloudY3 + 16, 35, 6);
let cloudY4 = (500 + cloudOffset) % (canvas.height + 120) - 120;
ctx.fillRect(40, cloudY4 + 8, 40, 8);
ctx.fillRect(50, cloudY4, 20, 8);
ctx.fillRect(30, cloudY4 + 5, 15, 8);
ctx.fillRect(70, cloudY4 + 5, 15, 8);
ctx.fillRect(45, cloudY4 + 16, 30, 6);
// 6. 季節ごとの舞い散るエフェクト
let particleColor1 = "#b87733";
let particleColor2 = "#d4a017";
let pWidth = 8;
let pHeight = 5;
if (season === "normal") {
if (timeOfDay === "night") {
particleColor1 = "#ccff90";
particleColor2 = "#ffff8d";
pWidth = 4;
pHeight = 4;
} else {
particleColor1 = "#7cb342";
particleColor2 = "#ffee58";
pWidth = 7;
pHeight = 5;
}
} else if (season === "spring") {
particleColor1 = "#ffb7c5";
particleColor2 = "#ff8fa3";
pWidth = 6;
pHeight = 4;
} else if (season === "winter") {
particleColor1 = "#ffffff";
particleColor2 = "#e1f5fe";
pWidth = 4;
pHeight = 4;
}
ctx.fillStyle = particleColor1;
ctx.fillRect(60, (100 + leafOffset) % canvas.height, pWidth, pHeight);
ctx.fillRect(220, (260 + leafOffset) % canvas.height, pWidth + 2, pHeight + 1);
ctx.fillRect(320, (420 + leafOffset) % canvas.height, pWidth, pHeight);
ctx.fillStyle = particleColor2;
ctx.fillRect(140, (180 + leafOffset) % canvas.height, pWidth, pHeight);
ctx.fillRect(280, (340 + leafOffset) % canvas.height, pWidth + 2, pHeight + 1);
}
