// 게임 상태 관리
const state = {
    faith: 0,
    troops: 0,
    supplies: 0,
    maxFaith: 100,
    maxTroops: 100,
    maxSupplies: 100,
    currentCityIndex: 0,
    conquestProgress: 0,
};

// 도시 데이터
const cities = [
    {
        name: "여리고 (Jericho)",
        desc: "견고한 성벽이 가로막고 있습니다. 믿음으로 성벽 주위를 도십시오.",
        targetProgress: 7,
        faithReq: 20,
        troopsReq: 5,
        supplyReq: 10,
        reward: { faith: 50, supplies: 30 },
        visualEmoji: "🏰"
    },
    {
        name: "아이 (Ai)",
        desc: "작은 성읍이지만 자만은 금물입니다. 철저한 준비가 필요합니다.",
        targetProgress: 50,
        faithReq: 30,
        troopsReq: 40,
        supplyReq: 30,
        reward: { troops: 20, supplies: 50 },
        visualEmoji: "🏔️"
    },
    {
        name: "기브온 (Gibeon)",
        desc: "지혜로운 선택이 필요한 시점입니다.",
        targetProgress: 100,
        faithReq: 50,
        troopsReq: 60,
        supplyReq: 50,
        reward: { faith: 100, troops: 50 },
        visualEmoji: "🏺"
    }
];

// DOM 요소
const elements = {
    faithBar: document.querySelector('#res-faith .bar'),
    faithVal: document.querySelector('#res-faith .value'),
    troopsBar: document.querySelector('#res-troops .bar'),
    troopsVal: document.querySelector('#res-troops .value'),
    suppliesBar: document.querySelector('#res-supplies .bar'),
    suppliesVal: document.querySelector('#res-supplies .value'),
    cityName: document.getElementById('city-name'),
    cityDesc: document.getElementById('city-desc'),
    cityVisual: document.getElementById('city-visual'),
    conquestBar: document.getElementById('conquest-progress'),
    msgLog: document.querySelector('#message-log p'),
    modal: document.getElementById('modal'),
    modalTitle: document.getElementById('modal-title'),
    modalMsg: document.getElementById('modal-message'),
    modalClose: document.getElementById('modal-close'),
};

// 버튼들
const buttons = {
    pray: document.getElementById('btn-pray'),
    train: document.getElementById('btn-train'),
    forage: document.getElementById('btn-forage'),
    attack: document.getElementById('btn-attack'),
};

// 초기화
function init() {
    updateUI();
    loadCity(0);

    buttons.pray.addEventListener('click', () => action('faith', 5, "간절히 기도하여 신앙을 회복합니다. ✨"));
    buttons.train.addEventListener('click', () => action('troops', 5, "군사들이 강인하게 훈련됩니다. ⚔️"));
    buttons.forage.addEventListener('click', () => action('supplies', 5, "들에서 보급품을 확보합니다. 🌾"));
    buttons.attack.addEventListener('click', startBattle);

    elements.modalClose.addEventListener('click', () => elements.modal.classList.add('hidden'));
}

// 리소스 액션
function action(type, amount, msg) {
    if (state[type] < state['max' + type.charAt(0).toUpperCase() + type.slice(1)]) {
        state[type] += amount;
        if (state[type] > state['max' + type.charAt(0).toUpperCase() + type.slice(1)]) {
            state[type] = state['max' + type.charAt(0).toUpperCase() + type.slice(1)];
        }
        updateUI();
        logMessage(msg);

        // 시각적 피드백
        const btn = buttons[type === 'faith' ? 'pray' : type === 'troops' ? 'train' : 'forage'];
        btn.style.transform = 'translateY(-5px)';
        setTimeout(() => btn.style.transform = 'translateY(0)', 100);
    } else {
        logMessage("이미 충분합니다.");
    }
}

// 전투/정복 로직
function startBattle() {
    const city = cities[state.currentCityIndex];

    if (state.faith >= city.faithReq && state.troops >= city.troopsReq && state.supplies >= city.supplyReq) {
        // 성공 가능성 계산 (신앙이 높을수록 가속)
        state.faith -= city.faithReq;
        state.troops -= Math.floor(city.troopsReq * 0.5);
        state.supplies -= city.supplyReq;

        state.conquestProgress += Math.floor(100 / city.targetProgress);

        if (state.conquestProgress >= 100) {
            state.conquestProgress = 100;
            updateUI();
            conquerSuccess(city);
        } else {
            logMessage(`${city.name} 공략 중... 진척도 상승! 🚩`);
            elements.cityVisual.classList.add('shake');
            setTimeout(() => elements.cityVisual.classList.remove('shake'), 500);
            updateUI();
        }
    } else {
        logMessage("자원이 부족합니다! 더 준비하십시오.");
        shakeResourceBars();
    }
}

function conquerSuccess(city) {
    elements.modalTitle.innerText = `${city.name} 정복 성공!`;
    elements.modalMsg.innerText = `하나님의 도우심으로 ${city.name}을(를) 정복했습니다.\n포상: 신앙 +${city.reward.faith || 0}, 군병 +${city.reward.troops || 0}, 보급 +${city.reward.supplies || 0}`;
    elements.modal.classList.remove('hidden');

    // 리워드 지급
    if (city.reward.faith) state.faith = Math.min(state.maxFaith, state.faith + city.reward.faith);
    if (city.reward.troops) state.troops = Math.min(state.maxTroops, state.troops + city.reward.troops);
    if (city.reward.supplies) state.supplies = Math.min(state.maxSupplies, state.supplies + city.reward.supplies);

    // 다음 도시 준비
    state.currentCityIndex++;
    state.conquestProgress = 0;

    if (state.currentCityIndex < cities.length) {
        loadCity(state.currentCityIndex);
    } else {
        elements.modalTitle.innerText = "가나안 정복 완료!";
        elements.modalMsg.innerText = "모든 약속의 땅을 정복했습니다! 당신은 진정한 믿음의 지도자입니다.";
        state.currentCityIndex = 0; // 루프 혹은 종료
    }
    updateUI();
}

// UI 업데이트
function updateUI() {
    elements.faithBar.style.width = (state.faith / state.maxFaith * 100) + '%';
    elements.faithVal.innerText = state.faith;

    elements.troopsBar.style.width = (state.troops / state.maxTroops * 100) + '%';
    elements.troopsVal.innerText = state.troops;

    elements.suppliesBar.style.width = (state.supplies / state.maxSupplies * 100) + '%';
    elements.suppliesVal.innerText = state.supplies;

    elements.conquestBar.style.width = state.conquestProgress + '%';
}

function loadCity(index) {
    const city = cities[index];
    elements.cityName.innerText = city.name;
    elements.cityDesc.innerText = city.desc;
    elements.cityVisual.innerText = city.visualEmoji;
    elements.cityVisual.style.fontSize = "5rem";
}

function logMessage(msg) {
    elements.msgLog.style.opacity = 0;
    setTimeout(() => {
        elements.msgLog.innerText = msg;
        elements.msgLog.style.opacity = 1;
    }, 200);
}

function shakeResourceBars() {
    document.getElementById('resource-bar').classList.add('shake');
    setTimeout(() => document.getElementById('resource-bar').classList.remove('shake'), 500);
}

window.onload = init;
