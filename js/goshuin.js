//localStorageから取得
const saveData = 
    JSON.parse(localStorage.getItem("henroShooterSave")) || {};

const collectedGoshuin =
    saveData.collectedGoshuin || [];    

//納経率表示
const collectionRate =
    document.getElementById("collectionRate");

const percent =
    Math.floor((collectedGoshuin.length / 88) * 100);    
    
collectionRate.textContent =
    `${collectedGoshuin.length} / 88 (${percent}%)`;

//一覧生成（temple.js の TEMPLES を使用）
const goshuinList =
     document.getElementById("goshuinList");

TEMPLES.forEach((temple) => {

    const div = document.createElement("div");

    div.classList.add("temple");

    // 寺名ではなく固有の「id（1〜88）」で獲得判定
    if (collectedGoshuin.includes(temple.id)) {

        div.classList.add("acquired");

        div.textContent = 
           `✅ 第${temple.id}番 ${temple.name}（${temple.prefecture}）`;

    } else {

        div.textContent = 
           `□ 第${temple.id}番 ${temple.name}（${temple.prefecture}）`;

    }

    goshuinList.appendChild(div);

});

//タイトルへ戻る
document.getElementById("backButton")
     .addEventListener("click" , () => {

        playSE("pause");

        setTimeout(() => {

        window.location.href = "title.html";

    }, 300);    

});

// ==========================================
// 納経帳BGM
// ==========================================

let goshuinBGMStarted = false;

function startGoshuinBGM() {

    if (goshuinBGMStarted) return;

    goshuinBGMStarted = true;

    console.log("納経帳BGM開始");

    playBGM("goshuin");
}

document.addEventListener(
    "click",
    startGoshuinBGM,
    { once: true }
);
