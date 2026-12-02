//==========================================
// BGM
//==========================================
const bgm = {
    stage: new Audio("sounds/stage.mp3"),
    boss: new Audio("sounds/boss.mp3"),
    title: new Audio("sounds/title.mp3"),
    goshuin: new Audio("sounds/goshuin.mp3")
};

bgm.stage.loop = true;
bgm.boss.loop = true;
bgm.title.loop = true;
bgm.goshuin.loop = true;

//==========================================
//SE
//==========================================
const se = {
    shot: new Audio("sounds/shot.mp3"),
    enemyHit: new Audio("sounds/enemyHit.mp3"),
    damage: new Audio("sounds/damage.mp3"),
    clear: new Audio("sounds/clear.mp3"),
    pause: new Audio("sounds/pause.mp3"),
    reset: new Audio("sounds/reset.mp3"),
    gameOver: new Audio("sounds/gameover.mp3")
};

se.shot.volume = 0.2;
//==========================================
//BGM再生
//==========================================
function playBGM(name) {

    console.log("playBGM呼び出し:", name);

    stopBGM();

    if(!bgm[name]) {
        console.log("BGM未登録");
        return;
    }
    bgm[name].currentTime = 0;
    bgm[name].play()
       .then(() => {
        console.log("再生成功");
       })
       .catch(error => {
        console.log("再生失敗", error);
       });
}

///========================================
//BGM停止
//=========================================
function stopBGM() {

    Object.values(bgm).forEach(audio => {

        audio.pause();
        audio.currentTime = 0;

    });
}

function stopAllBGM() {
    Object.values(bgm).forEach(audio => {
        audio.pause();
        audio.currentTime = 0;
    });
}

//========================================
// SE再生（スマホでもフリーズしないプール＆クールダウン版）
//========================================
const sePools = {};      // 使い回し用のAudioを入れておく箱
const lastPlayTimes = {}; // 最後に鳴らした時間を記録する箱
const POOL_SIZE = 3;      // 同時に重ねる最大数（スマホは3〜4が安全）

function playSE(name, volume = 1.0) {
    if (!se[name]) return;

    const now = Date.now();
    // 1. 同じ音が 60ミリ秒（0.06秒）以内に連続で呼ばれたら間引く（スマホ負荷対策）
    if (lastPlayTimes[name] && now - lastPlayTimes[name] < 60) {
        return;
    }
    lastPlayTimes[name] = now;

    // 2. 初回だけ使い回し用のAudioを3つ作成してプールする（これ以上増えない！）
    if (!sePools[name]) {
        sePools[name] = {
            index: 0,
            list: Array.from({ length: POOL_SIZE }, () => se[name].cloneNode())
        };
    }

    // 3. プールの中から次のAudioを取り出して巻き戻して再生
    const pool = sePools[name];
    const audio = pool.list[pool.index];
    pool.index = (pool.index + 1) % POOL_SIZE; // 0 -> 1 -> 2 -> 0 と循環

    audio.pause();
    audio.currentTime = 0;
    audio.volume = se[name].volume * volume;
    audio.play().catch(() => {
        // スマホの再生制限エラーを無視
    });
}
