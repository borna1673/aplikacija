const breathLevels = [4, 5, 6, 7, 8, 9, 10];
let levelIdx = parseInt(localStorage.getItem("matea_breath_level") || "0", 10);
if (isNaN(levelIdx) || levelIdx < 0 || levelIdx >= breathLevels.length) levelIdx = 0;

let isInhale = true;
let elapsedInPhase = 0;
let breathInterval = null;
let isBreathing = false;

const circleEl = document.getElementById("breath-circle");
const phaseEl = document.getElementById("breath-phase");
const secEl = document.getElementById("breath-sec");
const pillEl = document.getElementById("breath-level-pill");
const coachEl = document.getElementById("breath-coach");
const toggleBtnEl = document.getElementById("breath-toggle-btn");

function syncBreathUI() {
  const secTarget = breathLevels[levelIdx];
  localStorage.setItem("matea_breath_level", String(levelIdx));
  pillEl.textContent = `Runda ${levelIdx + 1}/${breathLevels.length} • Udah ${secTarget}s / Izdah ${secTarget}s`;
  circleEl.style.setProperty("--anim-duration", `${secTarget}s`);

  if (!isBreathing && elapsedInPhase === 0 && isInhale) {
    phaseEl.textContent = "SPREMNO";
    secEl.textContent = secTarget;
    circleEl.classList.remove("inhale", "exhale");
    coachEl.textContent = `Tu sam s tobom. Krećemo s ${secTarget}s udaha i ${secTarget}s izdaha.`;
    return;
  }

  secEl.textContent = Math.max(1, secTarget - elapsedInPhase);
  if (isInhale) {
    phaseEl.textContent = "UDAH";
    coachEl.textContent = `Polako udiši i broji do ${secTarget}...`;
  } else {
    phaseEl.textContent = "IZDAH";
    coachEl.textContent = `Polako ispuštaj zrak i broji do ${secTarget}...`;
  }
}

function applyCircleMotion() {
  circleEl.classList.remove("inhale", "exhale");
  void circleEl.offsetWidth;
  circleEl.classList.add(isInhale ? "inhale" : "exhale");
}

function stepBreath() {
  const secTarget = breathLevels[levelIdx];
  elapsedInPhase++;
  if (elapsedInPhase >= secTarget) {
    elapsedInPhase = 0;
    if (isInhale) {
      isInhale = false;
      applyCircleMotion();
    } else {
      isInhale = true;
      if (levelIdx < breathLevels.length - 1) levelIdx++;
      syncBreathUI();
      applyCircleMotion();
      return;
    }
  }
  syncBreathUI();
}

function toggleBreathing() {
  if (isBreathing) {
    clearInterval(breathInterval);
    breathInterval = null;
    isBreathing = false;
    toggleBtnEl.textContent = "Nastavi";
    phaseEl.textContent = "PAUZA";
    coachEl.textContent = "Zastali smo. Kad budeš spremna, idemo dalje.";
  } else {
    isBreathing = true;
    toggleBtnEl.textContent = "Pauziraj";
    elapsedInPhase = 0;
    syncBreathUI();
    applyCircleMotion();
    breathInterval = setInterval(stepBreath, 1000);
  }
}

function resetBreathing() {
  clearInterval(breathInterval);
  breathInterval = null;
  isBreathing = false;
  levelIdx = 0;
  isInhale = true;
  elapsedInPhase = 0;
  toggleBtnEl.textContent = "Pokreni";
  syncBreathUI();
}

function skipBreathLevel() {
  levelIdx = (levelIdx + 1) % breathLevels.length;
  isInhale = true;
  elapsedInPhase = 0;
  syncBreathUI();
  if (isBreathing) applyCircleMotion();
}

function setQuickCalm() {
  clearInterval(breathInterval);
  breathInterval = null;
  isBreathing = false;
  levelIdx = 0;
  isInhale = true;
  elapsedInPhase = 0;
  toggleBtnEl.textContent = "Pokreni";
  syncBreathUI();
  coachEl.textContent = "Brzi reset na 4s udah / 4s izdah.";
}

syncBreathUI();