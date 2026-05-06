"use strict";

// 食材を、スーパーの売り場ごとに仕分けるゲームです。
const foods = [
  { name: "りんご", icon: "🍎", category: "青果", hint: "果物" },
  { name: "バナナ", icon: "🍌", category: "青果", hint: "果物" },
  { name: "じゃがいも", icon: "🥔", category: "青果", hint: "野菜" },
  { name: "玉ねぎ", icon: "🧅", category: "青果", hint: "野菜" },
  { name: "とうもろこし", icon: "🌽", category: "青果", hint: "野菜" },
  { name: "牛肉", icon: "🥩", category: "肉・魚", hint: "肉" },
  { name: "鶏肉", icon: "🍗", category: "肉・魚", hint: "肉" },
  { name: "魚", icon: "🐟", category: "肉・魚", hint: "魚" },
  { name: "えび", icon: "🦐", category: "肉・魚", hint: "魚介" },
  { name: "寿司ネタ", icon: "🍣", category: "肉・魚", hint: "魚介" },
  { name: "牛乳", icon: "🥛", category: "乳製品", hint: "ミルク" },
  { name: "ヨーグルト", icon: "🥣", category: "乳製品", hint: "ミルク" },
  { name: "チーズ", icon: "🧀", category: "乳製品", hint: "ミルク" },
  { name: "バター", icon: "🧈", category: "乳製品", hint: "ミルク" },
  { name: "アイス", icon: "🍨", category: "冷凍", hint: "デザート" },
  { name: "冷凍うどん", icon: "🍜", category: "冷凍", hint: "冷凍食品" },
  { name: "冷凍ピザ", icon: "🍕", category: "冷凍", hint: "冷凍食品" },
  { name: "冷凍ベリー", icon: "🫐", category: "冷凍", hint: "冷凍食品" }
];

const startScreen = document.querySelector("#startScreen");
const gameScreen = document.querySelector("#gameScreen");
const resultScreen = document.querySelector("#resultScreen");
const scoreText = document.querySelector("#scoreText");
const comboText = document.querySelector("#comboText");
const missText = document.querySelector("#missText");
const timerLabel = document.querySelector("#timerLabel");
const timeText = document.querySelector("#timeText");
const modeText = document.querySelector("#modeText");
const foodIcon = document.querySelector("#foodIcon");
const foodName = document.querySelector("#foodName");
const foodHint = document.querySelector("#foodHint");
const feedbackText = document.querySelector("#feedbackText");
const resultModeText = document.querySelector("#resultModeText");
const resultTitle = document.querySelector("#resultTitle");
const resultScoreLabel = document.querySelector("#resultScoreLabel");
const resultScore = document.querySelector("#resultScore");
const resultMaxCombo = document.querySelector("#resultMaxCombo");
const resultMiss = document.querySelector("#resultMiss");
const retryButton = document.querySelector("#retryButton");
const backToStartButton = document.querySelector("#backToStartButton");

const game = {
  mode: "time",
  score: 0,
  combo: 0,
  maxCombo: 0,
  misses: 0,
  timeLeft: 60,
  streak: 0,
  currentFood: null,
  lastFoodName: "",
  timerId: 0,
  feedbackTimerId: 0,
  isPlaying: false
};

// iPhone Safariの表示領域に合わせて、下部バーに隠れにくくします。
function setAppHeight() {
  const height = window.visualViewport ? window.visualViewport.height : window.innerHeight;
  document.documentElement.style.setProperty("--app-height", `${height}px`);
}

function showScreen(screen) {
  startScreen.classList.toggle("is-hidden", screen !== "start");
  gameScreen.classList.toggle("is-hidden", screen !== "game");
  resultScreen.classList.toggle("is-hidden", screen !== "result");
}

function startGame(mode) {
  clearInterval(game.timerId);
  clearTimeout(game.feedbackTimerId);

  game.mode = mode;
  game.score = 0;
  game.combo = 0;
  game.maxCombo = 0;
  game.misses = 0;
  game.timeLeft = 60;
  game.streak = 0;
  game.currentFood = null;
  game.lastFoodName = "";
  game.isPlaying = true;

  modeText.textContent = mode === "time" ? "タイムアタック 60秒" : "エンドレス ミスするまで";
  timerLabel.textContent = mode === "time" ? "時間" : "連続";
  timeText.textContent = mode === "time" ? "60" : "0";

  showScreen("game");
  showFeedback("");
  pickNextFood();
  updateHud();

  if (mode === "time") {
    game.timerId = setInterval(tickTimer, 1000);
  }
}

function tickTimer() {
  game.timeLeft -= 1;
  updateHud();

  if (game.timeLeft <= 0) {
    finishGame();
  }
}

function pickNextFood() {
  const candidates = foods.filter((food) => food.name !== game.lastFoodName);
  const nextFood = candidates[Math.floor(Math.random() * candidates.length)];

  game.currentFood = nextFood;
  game.lastFoodName = nextFood.name;
  foodIcon.textContent = nextFood.icon;
  foodName.textContent = nextFood.name;
  foodHint.textContent = nextFood.hint;
}

function chooseCategory(category) {
  if (!game.isPlaying) {
    return;
  }

  if (category === game.currentFood.category) {
    game.score += 1;
    game.combo += 1;
    game.streak += 1;
    game.maxCombo = Math.max(game.maxCombo, game.combo);
    showFeedback("正解 +1");
    pickNextFood();
  } else {
    game.misses += 1;
    game.combo = 0;
    showFeedback(`正解は${game.currentFood.category}`, true);

    if (game.mode === "endless") {
      finishGame();
      return;
    }

    pickNextFood();
  }

  updateHud();
}

function showFeedback(message, isWrong = false) {
  clearTimeout(game.feedbackTimerId);
  feedbackText.textContent = message;
  feedbackText.classList.toggle("is-wrong", isWrong);
  feedbackText.classList.toggle("is-visible", message.length > 0);

  if (message.length > 0) {
    game.feedbackTimerId = window.setTimeout(() => {
      feedbackText.classList.remove("is-visible");
    }, 850);
  }
}

function updateHud() {
  scoreText.textContent = game.score;
  comboText.textContent = game.combo;
  missText.textContent = game.misses;

  if (game.mode === "time") {
    timeText.textContent = Math.max(0, game.timeLeft);
  } else {
    timeText.textContent = game.streak;
  }
}

function finishGame() {
  clearInterval(game.timerId);
  game.isPlaying = false;

  resultModeText.textContent = game.mode === "time" ? "タイムアタック結果" : "エンドレス結果";
  resultTitle.textContent = game.mode === "time" ? "時間切れ" : "品出し終了";
  resultScoreLabel.textContent = game.mode === "time" ? "スコア" : "正解数";
  resultScore.textContent = game.score;
  resultMaxCombo.textContent = game.maxCombo;
  resultMiss.textContent = game.misses;
  showScreen("result");
}

document.querySelectorAll("[data-start-mode]").forEach((button) => {
  button.addEventListener("click", () => startGame(button.dataset.startMode));
});

document.querySelectorAll("[data-category]").forEach((button) => {
  button.addEventListener("click", () => chooseCategory(button.dataset.category));
});

retryButton.addEventListener("click", () => startGame(game.mode));
backToStartButton.addEventListener("click", () => {
  clearInterval(game.timerId);
  game.isPlaying = false;
  showScreen("start");
});

window.addEventListener("resize", setAppHeight);
window.addEventListener("orientationchange", setAppHeight);

if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", setAppHeight);
}

setAppHeight();
