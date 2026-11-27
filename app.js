const words = [
  { word: "Snow Man", typing: "snowman", kana: "すのーまん" },
  { word: "岩本照", typing: "iwamotohikaru", kana: "いわもとひかる" },
  { word: "深澤辰哉", typing: "fukazawatatsuya", kana: "ふかざわたつや" },
  { word: "ラウール", typing: "rauru", kana: "らうーる" },
  { word: "渡辺翔太", typing: "watanabeshota", kana: "わたなべしょうた" },
  { word: "向井康二", typing: "mukaikoji", kana: "むかいこうじ" },
  { word: "阿部亮平", typing: "aberyohei", kana: "あべりょうへい" },
  { word: "目黒蓮", typing: "megurorenn", kana: "めぐろれん" },
  { word: "宮舘涼太", typing: "miyadateryota", kana: "みやだてりょうた" },
  { word: "佐久間大介", typing: "sakumadaisuke", kana: "さくまだいすけ" },
  { word: "D.D.", typing: "dd", kana: "でぃーでぃー" },
  { word: "KISSIN' MY LIPS", typing: "kissinmylips", kana: "きっしんまいりっぷす" },
  { word: "Grandeur", typing: "grandeur", kana: "ぐらんどーる" },
  { word: "HELLO HELLO", typing: "hellohello", kana: "はろーはろー" },
  { word: "Secret Touch", typing: "secrettouch", kana: "しーくれっとたっち" },
  { word: "ブラザービート", typing: "burazaabeeto", kana: "ぶらざーびーと" },
  { word: "オレンジkiss", typing: "orenjikissu", kana: "おれんじきっす" },
  { word: "タペストリー", typing: "tapesutorii", kana: "たぺすとりー" },
  { word: "Dangerholic", typing: "dangerholic", kana: "でんじゃーほりっく" },
  { word: "LOVE TRIGGER", typing: "lovetrigger", kana: "らぶとりがー" },
  { word: "We'll go together", typing: "wellgotogether", kana: "うぃーるごーとぅぎゃざー" },
  { word: "君は僕のもの", typing: "kimihabokunomono", kana: "きみはぼくのもの" },
  { word: "BREAKOUT", typing: "breakout", kana: "ぶれいくあうと" },
  { word: "EMPIRE", typing: "empire", kana: "えんぱいあ" },
  { word: "Snow Labo. S2", typing: "snowlabos2", kana: "すのーらぼえすつー" },
  { word: "i DO ME", typing: "idome", kana: "あいどぅーみー" },
  { word: "RAYS", typing: "rays", kana: "れいず" },
  { word: "JUICY", typing: "juicy", kana: "じゅーしー" },
  { word: "slow…", typing: "slow", kana: "すろー" },
  { word: "ナミダの海を越えて行け", typing: "namidanoumiwokoeteyuke", kana: "なみだのうみをこえてゆけ" },
  { word: "EVOLUTION", typing: "evolution", kana: "えぼりゅーしょん" },
  { word: "Party! Party! Party!", typing: "partypartyparty", kana: "ぱーてぃーぱーてぃーぱーてぃー" },
  { word: "Cry out", typing: "cryout", kana: "くらいあうと" },
  { word: "終わらない Memories", typing: "owaranaimemories", kana: "おわらないめもりーず" },
  { word: "Stories", typing: "stories", kana: "すとーりーず" },
  { word: "Make It Hot", typing: "makeithot", kana: "めいくいっとほっと" },
  { word: "Lock on!", typing: "lockon", kana: "ろっくおん" },
  { word: "Crazy F-R-E-S-H Beat", typing: "crazyfreshbeat", kana: "くれいじーふれっしゅびーと" },
  { word: "ZIG ZAG LOVE", typing: "zigzaglove", kana: "じぐざぐらぶ" },
  { word: "Vanishing Over", typing: "vanishingover", kana: "ばにしんぐおーばー" },
];

const timeElement = document.querySelector("#time");
const scoreElement = document.querySelector("#score");
const bonusElement = document.querySelector("#bonus");
const wordElement = document.querySelector("#word");
const wordLabel = document.querySelector("#word-label");
const romajiElement = document.querySelector("#romaji");
const progressElement = document.querySelector("#progress");
const input = document.querySelector("#typing-input");
const feedback = document.querySelector("#feedback");
const startButton = document.querySelector("#start-button");
const wordPanel = document.querySelector("#word-panel");
const fallingLayer = document.querySelector("#falling-layer");

let deck = [];
let currentWord;
let score = 0;
let bonusSeconds = 0;
let endAt = 0;
let timerId;
let running = false;
let acceptedValue = "";
let audioContext;
let composing = false;

function normalizeInput(value) {
  return value.normalize("NFKC").toLowerCase().replace(/[\u30a1-\u30f6]/g, (character) =>
    String.fromCharCode(character.charCodeAt(0) - 0x60));
}

function shuffledWords() {
  const shuffled = [...words];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function nextWord() {
  if (deck.length === 0) {
    const previousWord = currentWord;
    deck = shuffledWords();
    if (deck.length > 1 && deck[deck.length - 1] === previousWord) {
      [deck[0], deck[deck.length - 1]] = [deck[deck.length - 1], deck[0]];
    }
  }

  currentWord = deck.pop();
  wordElement.textContent = currentWord.word;
  romajiElement.textContent = `${currentWord.typing} / ${currentWord.kana}`;
  input.value = "";
  acceptedValue = "";
  progressElement.style.width = "0%";
}

function playTypingSound() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  audioContext ??= new AudioContextClass();
  if (audioContext.state === "suspended") {
    audioContext.resume();
  }

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const now = audioContext.currentTime;
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(740, now);
  oscillator.frequency.exponentialRampToValueAtTime(980, now + 0.045);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.08, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.075);
}

function dropSnowman() {
  const snowman = document.createElement("img");
  snowman.className = "falling-snowman";
  snowman.src = "assets/snowman.svg";
  snowman.alt = "";
  snowman.style.left = `${8 + Math.random() * 84}%`;
  snowman.addEventListener("animationend", () => snowman.remove(), { once: true });
  fallingLayer.append(snowman);
}

function setFeedback(message, state = "") {
  feedback.textContent = message;
  feedback.className = `feedback${state ? ` ${state}` : ""}`;
}

function updateTime() {
  const remainingMs = Math.max(0, endAt - Date.now());
  timeElement.textContent = String(Math.ceil(remainingMs / 1000));
  if (remainingMs <= 0) finishGame();
}

function finishGame() {
  if (!running) return;
  running = false;
  clearInterval(timerId);
  input.disabled = true;
  startButton.disabled = false;
  startButton.textContent = "もう一度プレイ";
  wordLabel.textContent = "チャレンジ終了！";
  wordElement.textContent = `${score}語正解`;
  romajiElement.textContent = "おつかれさまでした";
  progressElement.style.width = "0%";
  setFeedback(`3語ごとのボーナスで ${bonusSeconds} 秒追加！`, "success");
}

function completeWord() {
  score += 1;
  scoreElement.textContent = String(score);
  dropSnowman();

  if (score % 3 === 0) {
    bonusSeconds += 1;
    bonusElement.textContent = String(bonusSeconds);
    endAt += 1000;
    timeElement.textContent = String(Math.ceil((endAt - Date.now()) / 1000));
    setFeedback("3語正解！ボーナス +1 秒 ❄", "success");
  } else {
    setFeedback("正解！いい調子 ❄", "success");
  }

  wordLabel.textContent = "つぎのことば";
  nextWord();
}

function handleInput(event) {
  if (composing || event?.isComposing) return;
  if (!running || !currentWord) return;
  if (Date.now() >= endAt) {
    finishGame();
    return;
  }

  const rawValue = input.value;
  const value = normalizeInput(rawValue);
  const targets = [currentWord.typing, currentWord.kana].map(normalizeInput);
  let validLength = 0;
  let matchedTarget = targets[0];

  for (const target of targets) {
    let matchedLength = 0;
    while (matchedLength < value.length && matchedLength < target.length &&
      value[matchedLength] === target[matchedLength]) {
      matchedLength += 1;
    }
    if (matchedLength > validLength) {
      validLength = matchedLength;
      matchedTarget = target;
    }
  }

  const validValue = value.slice(0, validLength);
  let sharedLength = 0;
  while (sharedLength < acceptedValue.length && sharedLength < validValue.length &&
    acceptedValue[sharedLength] === validValue[sharedLength]) {
    sharedLength += 1;
  }
  for (let index = sharedLength; index < validLength; index += 1) playTypingSound();
  acceptedValue = validValue;
  if (validLength < value.length) {
    input.value = rawValue.slice(0, validLength);
    setFeedback("ローマ字 / かなを確認してね❤️", "error");
    wordPanel.classList.remove("shake");
    void wordPanel.offsetWidth;
    wordPanel.classList.add("shake");
  }
  progressElement.style.width = `${(validLength / matchedTarget.length) * 100}%`;

  if (validLength === matchedTarget.length) {
    completeWord();
  }
}

function startGame() {
  clearInterval(timerId);
  running = true;
  score = 0;
  bonusSeconds = 0;
  scoreElement.textContent = "0";
  bonusElement.textContent = "0";
  timeElement.textContent = "60";
  startButton.disabled = true;
  startButton.textContent = "プレイ中…";
  input.disabled = false;
  wordLabel.textContent = "つぎのことば";
  setFeedback("ローマ字でも、かなでも入力できるよ！");
  deck = shuffledWords();
  currentWord = undefined;
  nextWord();
  endAt = Date.now() + 60_000;
  input.focus();
  timerId = window.setInterval(updateTime, 100);
}

input.addEventListener("input", handleInput);
input.addEventListener("compositionstart", () => { composing = true; });
input.addEventListener("compositionend", (event) => {
  composing = false;
  handleInput(event);
});
startButton.addEventListener("click", startGame);
