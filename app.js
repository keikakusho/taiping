const words = [
  { word: "Snow Man", typing: "snowman" },
  { word: "岩本照", typing: "iwamotohikaru" },
  { word: "深澤辰哉", typing: "fukazawatatsuya" },
  { word: "ラウール", typing: "rauru" },
  { word: "渡辺翔太", typing: "watanabeshota" },
  { word: "向井康二", typing: "mukaikoji" },
  { word: "阿部亮平", typing: "aberyohei" },
  { word: "目黒蓮", typing: "meguroren" },
  { word: "宮舘涼太", typing: "miyadatoryota" },
  { word: "佐久間大介", typing: "sakumadaisuke" },
  { word: "D.D.", typing: "dd" },
  { word: "KISSIN' MY LIPS", typing: "kissinmylips" },
  { word: "Grandeur", typing: "grandeur" },
  { word: "HELLO HELLO", typing: "hellohello" },
  { word: "Secret Touch", typing: "secrettouch" },
  { word: "ブラザービート", typing: "burazaabeeto" },
  { word: "オレンジkiss", typing: "orenjikissu" },
  { word: "タペストリー", typing: "tapesutorii" },
  { word: "Dangerholic", typing: "dangerholic" },
  { word: "LOVE TRIGGER", typing: "lovetrigger" },
  { word: "We'll go together", typing: "wellgotogether" },
  { word: "君は僕のもの", typing: "kimihabokunomono" },
  { word: "BREAKOUT", typing: "breakout" },
  { word: "EMPIRE", typing: "empire" },
  { word: "Snow Labo. S2", typing: "snowlabos2" },
  { word: "i DO ME", typing: "idome" },
  { word: "RAYS", typing: "rays" },
  { word: "JUICY", typing: "juicy" },
  { word: "slow…", typing: "slow" },
  { word: "ナミダの海を越えて行け", typing: "namidanoumiwokoeteyuke" },
  { word: "EVOLUTION", typing: "evolution" },
  { word: "Party! Party! Party!", typing: "partypartyparty" },
  { word: "Cry out", typing: "cryout" },
  { word: "終わらない Memories", typing: "owaranaimemories" },
  { word: "Stories", typing: "stories" },
  { word: "Make It Hot", typing: "makeithot" },
  { word: "Lock on!", typing: "lockon" },
  { word: "Crazy F-R-E-S-H Beat", typing: "crazyfreshbeat" },
  { word: "ZIG ZAG LOVE", typing: "zigzaglove" },
  { word: "Vanishing Over", typing: "vanishingover" },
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
  romajiElement.textContent = currentWord.typing;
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

function handleInput() {
  if (!running || !currentWord) return;
  if (Date.now() >= endAt) {
    finishGame();
    return;
  }

  const value = input.value.toLowerCase();
  const target = currentWord.typing;
  let validLength = 0;

  while (validLength < value.length && validLength < target.length &&
    value[validLength] === target[validLength]) {
    validLength += 1;
  }

  if (validLength > acceptedValue.length) {
    for (let index = acceptedValue.length; index < validLength; index += 1) {
      playTypingSound();
    }
  }

  const validValue = value.slice(0, validLength);
  acceptedValue = validValue;
  if (validValue !== value) {
    input.value = validValue;
    setFeedback("ローマ字を確認してね", "error");
    wordPanel.classList.remove("shake");
    void wordPanel.offsetWidth;
    wordPanel.classList.add("shake");
  }
  progressElement.style.width = `${(validLength / target.length) * 100}%`;

  if (validLength === target.length) {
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
  setFeedback("ローマ字で入力しよう！");
  deck = shuffledWords();
  currentWord = undefined;
  nextWord();
  endAt = Date.now() + 60_000;
  input.focus();
  timerId = window.setInterval(updateTime, 100);
}

input.addEventListener("input", handleInput);
startButton.addEventListener("click", startGame);
