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
// SE
//==========================================
const se = {
    shot: new Audio("sounds/shot.mp3"),
    enemyHit: new Audio("sounds/enemyHit.mp3"),
    damage: new Audio("sounds/damage.mp3"),
    clear: new Audio("sounds/clear.mp3"),
    pause: new Audio("sounds/pause.mp3"),
    gameOver: new Audio("sounds/gameover.mp3"),
    daishi: new Audio("sounds/daishi.mp3")
};

se.shot.volume = 0.2;

//==========================================
// BGM再生
//==========================================
function playBGM(name) {

    stopBGM();

    if (!bgm[name]) return;

    bgm[name].currentTime = 0;
    bgm[name].play().catch(() => {
        // 画面操作前の自動再生ブロックによるエラーを防止し、次のタップで再生する
        const resumeBGM = () => {
            if (bgm[name] && bgm[name].paused) {
                bgm[name].play().catch(() => {});
            }
        };
        document.addEventListener("pointerdown", resumeBGM, { once: true });
    });
}

//========================================
// BGM停止
//=========================================
function stopBGM() {

    Object.values(bgm).forEach(audio => {

        audio.pause();
        audio.currentTime = 0;

    });
}

// =======================================
// BGM全て再生停止
// =======================================
function stopAllBGM() {
    Object.values(bgm).forEach(audio => {
        audio.pause();
        audio.currentTime = 0;
    });
}

//========================================
// SE再生（連続再生でも音が詰まらずクリアに鳴る改良版）
//========================================
function playSE(name, volume = 1.0) {

    if (!se[name]) return;

    // 音声を複製して再生することで、連射や連続撃破でも音が途切れず自然に鳴る
    const soundClone = se[name].cloneNode();
    soundClone.volume = se[name].volume * volume; // 元の音量 × 指定倍率
    soundClone.play().catch(() => {
        // スマホなどで連続再生制限にかかった場合のエラー防止
    });
}

