// ==========================================
// Canvas
// ==========================================

const canvas = document.getElementById("gameCanvas");

canvas.width = 450;
canvas.height = 650;

const ctx = canvas.getContext("2d");

// ==========================================
// ゲーム状態
// ==========================================

let score = 0;
let gameOver = false;

let currentStageIndex = 0;
let currentStage = 1;

let bossSpawned = false;
let stageCleared = false;

let gateWidth = 0;
let gateState = "closed";

let paused = false;
// ==========================================
// 御朱印コレクション
// ==========================================

let collectedGoshuin = [];

// ==========================================
// プレイヤー
// ==========================================

const player = {
    x: canvas.width / 2 - 15,
    y: canvas.height - 50,
    width: 30,
    height: 30,
    speed: 5,
    color: "#00ffcc"
};

// ==========================================
// ボス
// ==========================================
const boss = {
    x: 0,
    y: -100,
    width: 60,
    height: 60,
    speed: 1.5,
    direction: 1,
    hp: 8,
    maxHp: 8,
    color: "#ff00ff"
};

// ==========================================
// 弾
// ==========================================

const bullets = [];
const bulletSpeed = 7;

// ==========================================
// 敵
// ==========================================

const enemies = [];
const enemySpeed = 2;
let spawnTimer = 0;


// ==========================================
// ボス弾
// ==========================================

const bossBullets = [];
const bossBulletSpeed = 4;

// ==========================================
//スマホのスクロールを完全禁止
// =========================================
document.addEventListener(
    "touchmove",
    (e) => {
        e.preventDefault();
    },
    { passive: false }
);

// ==========================================
// キー入力
// ==========================================

window.addEventListener("keydown", (e) => {
    keys[e.key] = true;
});

window.addEventListener("keyup", (e) => {
    keys[e.key] = false;
});

window.addEventListener("keydown", (e) => {

    if (e.key === " " && !gameOver && !stageCleared) {

        bullets.push({
            x: player.x + player.width / 2 - 2,
            y: player.y,
            width: 4,
            height: 10,
            color: "#ff0055"
        });

    }

    if (e.key === "r" && gameOver) {

        playBGM("stage");

        resetGame(true);
    }
});

// ==========================================
// 汎用関数
// ==========================================

function checkCollision(rect1, rect2) {

    return (
        rect1.x < rect2.x + rect2.width &&
        rect1.x + rect1.width > rect2.x &&
        rect1.y < rect2.y + rect2.height &&
        rect1.y + rect1.height > rect2.y
    );
}

function getCurrentTempleName() {

    const currentTemple = TEMPLES[currentStageIndex];

    return currentTemple
        ? currentTemple.name
        : "不明";
}

function getBossKanjiNumber() {

    const temple = TEMPLES[currentStageIndex];

    return temple
        ? convertToKanji(temple.id)
        : "主";
}

// ==========================================
// ステージ管理
// ==========================================

function initNextStage() {

    playBGM("stage");

    const currentTemple = TEMPLES[currentStageIndex];

    if (!currentTemple) return;

    const mainTempleNameEl =
        document.getElementById("gameTempleName");

    if (mainTempleNameEl) {
        mainTempleNameEl.textContent =
            currentTemple.name;
    }

}

// ==========================================
// 妖怪スプライトキャッシュ
// ==========================================
const enemySprites = {};

function createEnemySprites() {

    const kasaCanvas = document.createElement("canvas");
    kasaCanvas.width = 30;
    kasaCanvas.height = 30;

    const c = kasaCanvas.getContext("2d");

    // --- 【昼】白い笠お化け（一つ目） ---

    c.fillStyle = "#8c583a";
    c.fillRect(13, 18, 4, 10);
    c.fillRect(10, 27, 10, 3);

    c.fillStyle = "#5c3a21";
    c.fillRect(13, 0, 4, 4);

    c.fillStyle = "#ffffff";
    c.strokeStyle = "#adb5bd";
    c.lineWidth = 1.5;

    c.beginPath();
    c.moveTo(15, 3);
    c.lineTo(1, 19);
    c.lineTo(29, 19);
    c.closePath();
    c.fill();
    c.stroke();

    c.fillStyle = "#ffffff";
    c.beginPath();
    c.arc(15, 12, 4.5, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    c.fillStyle = "#111111";
    c.beginPath();
    c.arc(15, 13, 2, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = "#ff4d4d";
    c.fillRect(17, 19, 4, 6);

    // 保存
    enemySprites.kasa = kasaCanvas;

    // ----------------------------------
    // カラス天狗
    // ----------------------------------
    const tenguCanvas = document.createElement("canvas");
    tenguCanvas.width = 40;
    tenguCanvas.height = 40;

    const t = tenguCanvas.getContext("2d");

    // 羽
    t.fillStyle = "#1a1a1a";

    t.beginPath();
    t.moveTo(16, 18);
    t.lineTo(0, 12);
    t.lineTo(7, 26);
    t.closePath();
    t.fill();

    t.beginPath();
    t.moveTo(24, 18);
    t.lineTo(40, 12);
    t.lineTo(33, 26);
    t.closePath();
    t.fill();

    // 体
    t.fillStyle = "#263238";
    t.fillRect(14, 15, 12, 14);

    // 目
    t.fillStyle = "#ffffff";
    t.fillRect(16, 18, 2, 2);
    t.fillRect(22, 18, 2, 2);
    t.fillRect(16, 23, 2, 2);
    t.fillRect(22, 23, 2, 2);

    // 頭
    t.fillStyle = "#111111";
    t.fillRect(14, 6, 12, 9);

    // とさか
    t.fillStyle = "#d32f2f";
    t.fillRect(17, 2, 6, 4);

    // 赤目
    t.fillStyle = "#ff1744";
    t.fillRect(17, 8, 1.5, 2);
    t.fillRect(22, 8, 1.5, 2);

    // くちばし
    t.fillStyle = "#fbc02d";
    t.beginPath();
    t.moveTo(17, 15);
    t.lineTo(23, 15);
    t.lineTo(20, 20);
    t.closePath();
    t.fill();

    enemySprites.tengu = tenguCanvas;

    // ----------------------------------
    // 提灯お化け
    // ----------------------------------
    const chochinCanvas = document.createElement("canvas");
    chochinCanvas.width = 40;
    chochinCanvas.height = 40;

    const ch = chochinCanvas.getContext("2d");

    // 本体
    ch.fillStyle = "#e53935";
    ch.fillRect(10, 8, 20, 22);

    ch.fillStyle = "#ffb300";
    ch.fillRect(13, 11, 14, 16);

    // 上下の黒帯
    ch.fillStyle = "#212121";
    ch.fillRect(12, 5, 16, 3);
    ch.fillRect(12, 30, 16, 3);

    // 持ち手
    ch.strokeStyle = "#757575";
    ch.lineWidth = 1.5;

    ch.beginPath();
    ch.arc(20, 3, 3, 0, Math.PI * 2);
    ch.stroke();

    // 目
    ch.fillStyle = "#ffffff";
    ch.fillRect(14, 12, 5, 5);
    ch.fillRect(21, 12, 5, 5);

    ch.fillStyle = "#000000";
    ch.fillRect(16, 14, 2, 2);
    ch.fillRect(23, 14, 2, 2);

    // 口
    ch.fillStyle = "#212121";
    ch.fillRect(13, 20, 14, 4);

    // 舌
    ch.fillStyle = "#ff4081";
    ch.fillRect(18, 22, 4, 7);

    enemySprites.chochin = chochinCanvas;

    // ----------------------------------
    // ばけ狸
    // ----------------------------------
    const tanukiCanvas = document.createElement("canvas");
    tanukiCanvas.width = 40;
    tanukiCanvas.height = 40;

    const ta = tanukiCanvas.getContext("2d");

    // 胴体
    ta.fillStyle = "#795548";
    ta.fillRect(12, 18, 16, 15);

    ta.fillStyle = "#ffe0b2";
    ta.fillRect(14, 21, 12, 10);

    // 頭
    ta.fillStyle = "#795548";
    ta.fillRect(13, 10, 14, 9);

    // アイマスク
    ta.fillStyle = "#3e2723";
    ta.fillRect(14, 12, 5, 4);
    ta.fillRect(21, 12, 5, 4);

    // 目
    ta.fillStyle = "#ffffff";
    ta.fillRect(15, 13, 3, 2);
    ta.fillRect(22, 13, 3, 2);

    ta.fillStyle = "#ff1744";
    ta.fillRect(16, 13, 1.5, 2);
    ta.fillRect(23, 13, 1.5, 2);

    // 眉
    ta.fillStyle = "#111111";
    ta.fillRect(15, 11, 4, 1.5);
    ta.fillRect(21, 11, 4, 1.5);

    // 鼻
    ta.fillStyle = "#111111";
    ta.fillRect(19, 16, 2, 2);

    // 口
    ta.fillStyle = "#ffe0b2";
    ta.fillRect(17, 16, 6, 3);

    // 陣笠
    ta.fillStyle = "#212121";
    ta.beginPath();
    ta.moveTo(20, 3);
    ta.lineTo(8, 11);
    ta.lineTo(32, 11);
    ta.closePath();
    ta.fill();

    // 金ライン
    ta.fillStyle = "#fbc02d";
    ta.fillRect(9, 10, 22, 1.5);
    ta.fillRect(18.5, 6, 3, 3);

    enemySprites.tanuki = tanukiCanvas;

    // ----------------------------------
    // 木の葉天狗（秋）
    // ----------------------------------
    const konohaCanvas = document.createElement("canvas");
    konohaCanvas.width = 40;
    konohaCanvas.height = 40;

    const k = konohaCanvas.getContext("2d");

    // 羽
    k.fillStyle = "#f27d24";

    k.beginPath();
    k.moveTo(14, 20);
    k.lineTo(2, 14);
    k.lineTo(8, 26);
    k.closePath();
    k.fill();

    k.beginPath();
    k.moveTo(26, 20);
    k.lineTo(38, 14);
    k.lineTo(32, 26);
    k.closePath();
    k.fill();

    // モミジ本体
    k.fillStyle = "#d93829";

    k.beginPath();
    k.moveTo(20, 2);
    k.lineTo(30, 17);
    k.lineTo(26, 28);
    k.lineTo(14, 28);
    k.lineTo(10, 17);
    k.closePath();
    k.fill();

    // 中央模様
    k.fillStyle = "#f2c94c";
    k.fillRect(15, 11, 10, 10);

    // 目
    k.fillStyle = "#ffffff";
    k.fillRect(14, 12, 4, 4);
    k.fillRect(22, 12, 4, 4);

    k.fillStyle = "#111111";
    k.fillRect(16, 13, 2, 2);
    k.fillRect(23, 13, 2, 2);

    // 鼻
    k.fillStyle = "#b71c1c";
    k.fillRect(19, 16, 3, 5);

    enemySprites.konoha = konohaCanvas;

    // ----------------------------------
    // つらら小僧（冬）
    // ----------------------------------
    const tsuraraCanvas = document.createElement("canvas");
    tsuraraCanvas.width = 40;
    tsuraraCanvas.height = 40;

    const ts = tsuraraCanvas.getContext("2d");

    // 本体
    ts.fillStyle = "#4fc3f7";

    ts.beginPath();
    ts.moveTo(9, 5);
    ts.lineTo(31, 5);
    ts.lineTo(20, 30);
    ts.closePath();
    ts.fill();

    // ハイライト
    ts.fillStyle = "#b3e5fc";

    ts.beginPath();
    ts.moveTo(11, 6);
    ts.lineTo(20, 6);
    ts.lineTo(20, 28);
    ts.closePath();
    ts.fill();

    // 雪
    ts.fillStyle = "#ffffff";
    ts.fillRect(8, 2, 24, 5);
    ts.fillRect(11, 0, 18, 3);

    // 目
    ts.fillStyle = "#01579b";
    ts.fillRect(14, 13, 4, 4);
    ts.fillRect(22, 13, 4, 4);

    ts.fillStyle = "#ffffff";
    ts.fillRect(15, 14, 1, 1);
    ts.fillRect(23, 14, 1, 1);

    // 口
    ts.fillStyle = "#0277bd";
    ts.fillRect(16, 20, 8, 2);

    enemySprites.tsurara = tsuraraCanvas;

}
// ==========================================
// ザコ敵を生成
// ==========================================
function spawnEnemy() {

    enemies.push({
        x: Math.random() * (canvas.width - 30),
        y: -30,
        width: 30,
        height: 30,
        sprite: "enemy"
    });
}

// ==========================================
// ボス出現
// ==========================================

function spawnBoss() {

    playBGM("boss");

    bossSpawned = true;

    boss.x = canvas.width / 2 - boss.width / 2;
    boss.y = 50;

    const stageNo = currentStageIndex + 1;

    boss.hp = 8;
    boss.maxHp = boss.hp;

    boss.speed = 1.5 + (stageNo * 0.1);

    boss.direction = 1;

    gateWidth = canvas.width / 2;
    gateState = "opening";

}

function startNextStage() {

    playBGM("stage");

    stageCleared = false;
    bossSpawned = false;

    score = 0;

    bullets.length = 0;
    enemies.length = 0;
    bossBullets.length = 0;

    boss.y = -100;

    gateWidth = 0;
    gateState = "closed";

    player.x = canvas.width / 2 - 15;
    player.y = canvas.height - 50;

}

// ==========================================
// リセット
// ==========================================

function resetGame(fullReset = false) {

    if (typeof bgmStarted !== "undefined" && bgmStarted) {
        playBGM("stage");
    }

    if (fullReset) {

        currentStageIndex = 0;

        collectedGoshuin.length = 0;
    }

    score = 0;
    gameOver = false;

    stageCleared = false;
    bossSpawned = false;

    gateWidth = 0;
    gateState = "closed";

    player.x = canvas.width / 2 - 15;
    player.y = canvas.height - 50;

    bullets.length = 0;
    enemies.length = 0;
    bossBullets.length = 0;

    boss.y = -100;
}

let restartBtnVisible = false;
let lastTime = 0;

// メインのゲームループ
function animate(timestamp) {
    requestAnimationFrame(animate);

    if (Math.random() < 0.001) {
        console.log(
            "enemies:", enemies.length,
            "bullets:", bullets.length,
            "bossBullets:", bossBullets.length
        );
    }

    // 初回フレームの基準時間をセット
    if (!lastTime) {
        lastTime = timestamp;
    }
    // 60fps(16.67ms)を基準「1.0」とした経過時間倍率（最大2.0で制限）
    const dt = Math.min((timestamp - lastTime) / (1000 / 60), 2.0);
    lastTime = timestamp;

    if (!gameOver && restartBtnVisible) {
        document.getElementById("restartBtn").style.display = "none";
        restartBtnVisible = false;
    }

    //ポーズボタンと再開ボタンの実装
    if (paused) {
        ctx.fillStyle = "white";
        ctx.font = "24px sans-serif";
        ctx.textAlign = "center";

        ctx.fillText(
            "PAUSE",
            canvas.width / 2,
            canvas.height / 2
        );

        return;
    }

    // A. ゲームオーバー画面の描画
    if (gameOver) {
        if (!restartBtnVisible) {
            document.getElementById("restartBtn").style.display = "block";
            restartBtnVisible = true;
        }
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "white";
        ctx.font = "24px Arial, sans-serif";
        ctx.fillText("GAME OVER", canvas.width / 2 - 70, canvas.height / 2 - 40);

        ctx.fillStyle = "#ffcc00";
        ctx.font = "16px Arial, sans-serif";
        ctx.fillText(`集めた御朱印: ${collectedGoshuin.length} / 88 枚`, canvas.width / 2 - 85, canvas.height / 2 + 10);

        ctx.fillStyle = "white";
        ctx.fillText("RESTARTボタンで再挑戦", canvas.width / 2 - 70, canvas.height / 2 + 50);
        return;
    }


    // B. ステージクリアモーダル表示中の背景描画
    if (stageCleared) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.01)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        return;
    }

    // --- ここから通常のゲーム計算・描画 ---
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    //背景画像の描画
    updateBackground(dt);
    drawBackground();

    // 1. プレイヤーの移動処理
    if (((keys?.["ArrowLeft"]) || (keys?.["a"]) || moveLeft) && player.x > 0) {
        player.x -= player.speed * dt;
    }

    if (((keys?.["ArrowRight"]) || (keys?.["d"]) || moveRight) && player.x < canvas.width - player.width) {
        player.x += player.speed * dt;
    }

    // プレイヤーの描画（お遍路さん）
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(player.x + 5, player.y + 10, player.width - 10, player.height - 10);
    ctx.fillStyle = "#e0b060";
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2, player.y);
    ctx.lineTo(player.x, player.y + 12);
    ctx.lineTo(player.x + player.width, player.y + 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffcc00";
    ctx.fillRect(player.x + player.width - 4, player.y + 12, 3, player.height - 12);

    // 2. 弾の移動と描画（お札ミサイル）
    for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].y -= bulletSpeed * dt;

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(bullets[i].x, bullets[i].y, bullets[i].width, bullets[i].height);
        ctx.strokeStyle = "#cc3333";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bullets[i].x + bullets[i].width / 2, bullets[i].y + 2);
        ctx.lineTo(bullets[i].x + bullets[i].width / 2, bullets[i].y + bullets[i].height - 2);
        ctx.stroke();

        if (bullets[i].y < 0) {
            bullets.splice(i, 1);
        }
    }

    // 3. 敵（ザコ・ボス）の出現と管理
    if (score >= 100 && !bossSpawned) {
        spawnBoss();
    }

    spawnTimer++;
    if (!bossSpawned) {
        if (spawnTimer % 40 === 0) {
            spawnEnemy();
        }

    } else {
        if (spawnTimer % 120 === 0) {
            spawnEnemy();
        }
    }

    // ボスが存在する場合の移動と描画
    if (bossSpawned) {
        // 門が開いている間はボスは動かない
        if (gateState === "open") {
            // 移動量（もし dt が異常値でも安全なように 1.0 を基準に計算）
            const moveStep = (boss.speed || 1.5) * (boss.direction || 1) * (dt || 1);
            boss.x += moveStep;

            // 左端の跳ね返り
            if (boss.x <= 0) {
                boss.x = 0;
                boss.direction = 1;
            }
            // 右端の跳ね返り（canvas.width = 450, boss.width = 60 → 390）
            else if (boss.x >= canvas.width - boss.width) {
                boss.x = canvas.width - boss.width;
                boss.direction = -1;
            }
        }


        // --- ボスのグラフィック（御朱印の呪印）描画 ---
        let pulse = Math.sin(spawnTimer * 0.15) * 6;
        // ==========================================
        // 県別カラー（外枠）
        // ==========================================
        let bossColor = "#cc3333"; // 徳島

        if (currentStageIndex <= 22) {
            bossColor = "#cc3333"; // 徳島（赤）
        } else if (currentStageIndex <= 38) {
            bossColor = "#7b1fa2"; // 高知（紫）
        } else if (currentStageIndex <= 64) {
            bossColor = "#1565c0"; // 愛媛（青）
        } else {
            bossColor = "#d4af37"; // 香川（金）
        }

        // ==========================================
        // 季節カラー（オーラ）
        // ==========================================
        // オーラカラー
        let auraColor = "rgba(70, 0, 120, 0.45)";
        if (season === "autumn") {
            auraColor = "rgba(90, 0, 160, 0.45)";
        }
        else if (season === "winter") {
            auraColor = "rgba(0, 60, 180, 0.45)";
        }
        else if (season === "spring") {
            auraColor = "rgba(120, 0, 180, 0.45)";
        }
        else {
            auraColor = "rgba(50, 0, 120, 0.45)";
        }
        ctx.fillStyle = auraColor;
        ctx.beginPath();
        ctx.arc(boss.x + boss.width / 2, boss.y + boss.height / 2, boss.width / 2 + 25 + pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgba(20, 20, 20, 0.9)";
        ctx.fillRect(boss.x - 5, boss.y - 5, boss.width + 10, boss.height + 10);
        ctx.strokeStyle = bossColor;
        ctx.lineWidth = 4;
        ctx.strokeRect(boss.x, boss.y, boss.width, boss.height);
        ctx.lineWidth = 1;
        ctx.strokeRect(boss.x + 5, boss.y + 5, boss.width - 10, boss.height - 10);

        ctx.fillStyle = bossColor;
        ctx.font = "10px sans-serif";
        ctx.fillText("卍", boss.x + 8, boss.y + 18);
        ctx.fillText("卍", boss.x + boss.width - 18, boss.y + 18);
        ctx.fillText("卍", boss.x + 8, boss.y + boss.height - 8);
        ctx.fillText("卍", boss.x + boss.width - 18, boss.y + boss.height - 8);

        let bossText = getBossKanjiNumber();
        ctx.fillStyle = "#000000";
        ctx.font = "bold 42px 'Hiragino Mincho ProN', 'MS Mincho', serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(bossText, boss.x + boss.width / 2 + 3, boss.y + boss.height / 2 + 3);

        ctx.fillStyle = bossColor;
        ctx.fillText(bossText, boss.x + boss.width / 2, boss.y + boss.height / 2);
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";

        // ボスのHPバー描画
        ctx.fillStyle = "red";
        ctx.fillRect(boss.x, boss.y - 15, boss.width, 6);
        ctx.fillStyle = "green";
        ctx.fillRect(boss.x, boss.y - 15, boss.width * (boss.hp / boss.maxHp), 6);

        // 自機とボスの衝突判定
        if (checkCollision(player, boss) && gateState === "open") {
            gameOver = true;
        }

        // 弾とボスの衝突判定（門が開いている時だけ当たる）
        for (let j = bullets.length - 1; j >= 0; j--) {
            if (checkCollision(bullets[j], boss) && gateState === "open") {

                playSE("damage", 0.15); //仮のBGM設定中

                bullets.splice(j, 1);
                boss.hp--;
                if (boss.hp <= 0 && !stageCleared) {
                    boss.hp = 0;
                    stageCleared = true;
                    bossSpawned = false;

                    stopBGM();

                    const currentTempleId = TEMPLES[currentStageIndex].id;
                    if (!collectedGoshuin.includes(currentTempleId)) {
                        collectedGoshuin.push(currentTempleId);

                        localStorage.setItem(
                            "collectedGoshuin",
                            JSON.stringify(collectedGoshuin)
                        );
                    }

                    showGoshuinModal();
                    break;
                }
            }
        }

        // --- ボスの攻撃処理（門が開いている時だけ発射・移動） ---
        if (gateState === "open") {
            if (spawnTimer % 50 === 0) {
                bossBullets.push({
                    x: boss.x + boss.width / 2 - 8,
                    y: boss.y + boss.height,
                    width: 16,
                    height: 16,
                    color: "#cc0000",
                    text: "怨"
                });
            }
        }
        for (let k = bossBullets.length - 1; k >= 0; k--) {
            const b = bossBullets[k];
            b.y += bossBulletSpeed * dt;

            // --- ここから鬼火の描画 ---
            let fireColor = "#d6336c"; // 昼（青背景に映える鮮やかな赤紫）
            if (timeOfDay === "evening") {
                fireColor = "#7048e8"; // 夕方（オレンジ背景にくっきり見える濃い紫）
            } else if (timeOfDay === "night") {
                fireColor = "#22b8cf"; // 夜（暗闇に怪しく光る青白い人魂）
            }

            const w = b.width || 16;
            const h = b.height || 16;
            const centerX = b.x + w / 2;
            const centerY = b.y + h / 2;
            const radius = Math.min(w, h) * 0.45;

            // 1. 外側の炎
            ctx.fillStyle = fireColor;
            ctx.strokeStyle = "#1a1a1a";
            ctx.lineWidth = 1.5;

            ctx.beginPath();
            ctx.arc(centerX, centerY + 2, radius, 0, Math.PI * 2);
            ctx.moveTo(centerX - radius, centerY + 2);
            ctx.lineTo(centerX, b.y);
            ctx.lineTo(centerX + radius, centerY + 2);
            ctx.fill();
            ctx.stroke();

            // 2. 中心の白い光の芯
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(centerX, centerY + 2, radius * 0.5, 0, Math.PI * 2);
            ctx.fill();
            // --- ここまで鬼火の描画 ---

            if (checkCollision(player, b)) {
                stopBGM();
                playSE("gameOver");
                gameOver = true;
            }
            if (b.y > canvas.height) {
                bossBullets.splice(k, 1);
            }
        }
    } // ← これが「if (bossSpawned) {」を閉じる大事なカッコです！

    // --- 「開門」アニメーション演出 ---
    if (gateState === "opening") {
        if (gateWidth > 0) {
            gateWidth -= 4;
        } else {
            gateWidth = 0;
            gateState = "open";
        }
    }

    if (gateState === "opening" && gateWidth > 0) {
        ctx.fillStyle = "#3a2214";
        ctx.fillRect(0, 0, gateWidth, canvas.height);
        ctx.strokeStyle = "#cc3333";
        ctx.lineWidth = 4;
        ctx.strokeRect(0, 0, gateWidth, canvas.height);

        ctx.fillRect(canvas.width - gateWidth, 0, gateWidth, canvas.height);
        ctx.strokeRect(canvas.width - gateWidth, 0, gateWidth, canvas.height);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 40px 'Hiragino Mincho ProN', 'MS Mincho', serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("開 門", canvas.width / 2, canvas.height / 2);
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
    }

    // 4. ザコ敵(笠おばけ、カラス天狗、提灯おばけ）の移動と描画、衝突判定
    // ==========================================
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        enemy.y += enemySpeed * dt;

        // ★季節ごとの特殊な動き（秋は落ち葉のように左右にゆらゆら揺れる）
        if (season === "autumn") {
            enemy.x += Math.sin(enemy.y * 0.05 + i) * 0.8;
        }

        const centerX = enemy.x + 15;
        const centerY = enemy.y + 15;

        // 季節・時間帯ごとの妖怪描画
        if (season === "autumn") {

            ctx.drawImage(
                enemySprites.konoha,
                enemy.x - 5,
                enemy.y - 5
            );

        } else if (season === "spring") {

            ctx.drawImage(
                enemySprites.tanuki,
                enemy.x - 5,
                enemy.y - 5
            );

        } else if (season === "winter") {

            ctx.drawImage(
                enemySprites.tsurara,
                enemy.x - 5,
                enemy.y - 5
            );

        } else {

            // normal（通常ステージ）

            if (timeOfDay === "day") {

                ctx.drawImage(
                    enemySprites.kasa,
                    enemy.x,
                    enemy.y
                );

            } else if (timeOfDay === "evening") {

                ctx.drawImage(
                    enemySprites.tengu,
                    enemy.x - 5,
                    enemy.y - 5
                );

            } else {

                ctx.drawImage(
                    enemySprites.chochin,
                    enemy.x - 5,
                    enemy.y - 5
                );

            }

        }

        // プレイヤーとザコ敵の衝突判定
        if (checkCollision(player, enemy)) {
            stopBGM();
            playSE("gameOver");
            gameOver = true;
        }

        // 弾とザコ敵の当たり判定
        for (let j = bullets.length - 1; j >= 0; j--) {
            if (enemies[i] && checkCollision(bullets[j], enemies[i])) {
                playSE("damage", 0.15);
                enemies.splice(i, 1);
                bullets.splice(j, 1);
                if (!bossSpawned) {
                    score += 10;
                }
                break;
            }
        }

        // 画面外へ出たらザコ敵を削除
        if (enemies[i] && enemies[i].y > canvas.height) {
            enemies.splice(i, 1);
        }

    }
    // 5. UI（情報）の表示
    ctx.font = "16px Arial, sans-serif";
    ctx.fillStyle = "white";
    ctx.fillText(`第 ${currentStageIndex + 1} 番札所 【${getCurrentTempleName()}】`, 20, 30);

    if (bossSpawned === false) {
        //100点達成したら文字を黄色にする
        ctx.fillStyle = (score >= 100) ? "#ffdd44" : "white";
        ctx.fillText(`煩悩退散: ${Math.min(100, score)} / 100`, 20, 55);
    } else {
        //白い縁取りの設定
        ctx.strokeStyle = "white";
        ctx.lineWidth = 4; //縁取りの太さ
        ctx.lineJoin = "round"; //角を丸くしてキレイに見せる
        ctx.strokeText(`★ ボス出現：煩悩の主 ★`, 10, 55);

        //内側の赤文字
        ctx.fillStyle = "#ff2222";
        ctx.fillText(`★ ボス出現：煩悩の主 ★`, 10, 55);
    }

}
// 初期化を行ってからループアニメーションを開始
const params = new URLSearchParams(window.location.search);

if (params.get("continue") === "true") {
    loadGame();
} else {
    resetGame(true);
}

// まず静止背景を1回だけ生成して初期画面を描画
drawBackground();

// 妖怪スプライト生成
createEnemySprites();

// ブラウザの初期負荷が落ち着いてから（0.3秒後）BGMとループを開始
setTimeout(() => {
    playBGM("stage");
    animate();
}, 300);
