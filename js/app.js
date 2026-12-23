function switchTab(tabId, btn) {
  document.querySelectorAll(".tab-content").forEach(el => el.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach(el => el.classList.remove("active"));
  document.getElementById(tabId).classList.add("active");
  btn.classList.add("active");

  if (tabId === "tab-coupon") {
    renderCouponsUI();
    initScratchCard();
  }
}

function switchSubtab(panelId, btn) {
  document.querySelectorAll(".subtab-panel").forEach(el => el.classList.remove("active"));
  document.querySelectorAll(".subtab-btn").forEach(el => el.classList.remove("active"));
  document.getElementById(panelId).classList.add("active");
  btn.classList.add("active");
}

function getDateKey(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function updateOccasionBadge() {
  const now = new Date();
  const day = now.getDate();
  const month = now.getMonth() + 1;
  const badge = document.getElementById("occasion-badge");

  if (month === 3 && day === 29) {
    badge.textContent = "Sretan ti rođendan, pekmez moj! 🎂❤️";
  } else if (month === 8 && day === 22) {
    const years = now.getFullYear() - APP_DATA.relationshipStart[0];
    badge.textContent = years >= 1 ? `Sretna ti godišnjica (${years}.), ljubavi ❤️` : "Sretan ti mjesec, ljubavi ❤️";
  } else if (day === 22) {
    badge.textContent = "Sretan ti mjesec, ljubavi ❤️";
  } else if (month === 12 && day >= 24 && day <= 26) {
    badge.textContent = "Sretan Božić, ljubavi 🎄";
  } else {
    badge.textContent = "Za moju Mateu 🎄❤️";
  }
}

const [sy, sm, sd] = APP_DATA.relationshipStart;
const startDate = new Date(sy, sm - 1, sd, 0, 0, 0);

function updateTimer() {
  const diff = Math.max(0, new Date() - startDate);
  document.getElementById("days").textContent = Math.floor(diff / 86400000);
  document.getElementById("hours").textContent = Math.floor((diff / 3600000) % 24);
  document.getElementById("minutes").textContent = Math.floor((diff / 60000) % 60);
  document.getElementById("seconds").textContent = Math.floor((diff / 1000) % 60);
}

function getDayOfYear(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff =
    date -
    start +
    (start.getTimezoneOffset() - date.getTimezoneOffset()) * 60 * 1000;
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

function getTodayMessage(date = new Date()) {
  const messages = Array.isArray(APP_DATA?.dailyMessages365)
    ? APP_DATA.dailyMessages365
    : Array.isArray(window.APP_DATA?.dailyMessages365)
      ? window.APP_DATA.dailyMessages365
      : [];

  if (!messages.length) {
    return "Pekmez, danas ti šaljem veliki zagrljaj.";
  }

  const isBirthday = date.getDate() === 29 && date.getMonth() === 2; // 29.03.
  if (isBirthday) {
    return messages[messages.length - 1];
  }

  const pool = messages.length > 1 ? messages.slice(0, -1) : messages;
  const idx = ((getDayOfYear(date) - 1) % pool.length + pool.length) % pool.length;
  return pool[idx] || messages[0];
}

function getDailyMessage() {
  return getTodayMessage();
}

function initDailyCard() {
  const today = getDateKey(0);
  const savedDate = localStorage.getItem("matea_daily_date");
  const streak = parseInt(localStorage.getItem("matea_daily_streak") || "0", 10);
  const now = new Date();

  document.getElementById("daily-date").textContent = `${now.getDate()}.${now.getMonth() + 1}.${now.getFullYear()}.`;
  document.getElementById("daily-streak").textContent = `🔥 Niz: ${streak} dana`;

  if (savedDate === today) {
    document.getElementById("daily-box").textContent = getDailyMessage();
    document.getElementById("daily-btn").textContent = "Otvoreno danas ❤️";
  }
}

function openDailyCard() {
  const today = getDateKey(0);
  const yesterday = getDateKey(-1);
  const savedDate = localStorage.getItem("matea_daily_date");
  let streak = parseInt(localStorage.getItem("matea_daily_streak") || "0", 10);

  if (savedDate !== today) {
    streak = savedDate === yesterday ? streak + 1 : 1;
    localStorage.setItem("matea_daily_date", today);
    localStorage.setItem("matea_daily_streak", String(streak));
  }

  document.getElementById("daily-box").textContent = getDailyMessage();
  document.getElementById("daily-streak").textContent = `🔥 Niz: ${streak} dana`;
  document.getElementById("daily-btn").textContent = "Otvoreno danas ❤️";
}

function selectSong(key, btn) {
  document.querySelectorAll(".mood-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  const s = APP_DATA.songs[key];
  document.getElementById("song-title").textContent = s.title;
  document.getElementById("song-note").textContent = s.note;
  document.getElementById("song-link").href = s.link;
}

function renderLetters() {
  const list = document.getElementById("letters-list");
  list.innerHTML = APP_DATA.letters.map(l => `
    <div class="envelope" onclick="this.classList.toggle('open')">
      <div class="envelope-title"><span>💌 ${l.title}</span><span>+</span></div>
      <div class="envelope-body">${l.body}</div>
    </div>
  `).join("");
}

function newReason() {
  const r = APP_DATA.reasons;
  document.getElementById("reason-box").textContent = r[Math.floor(Math.random() * r.length)];
}

function initSnow() {
  const snow = document.getElementById("snow");
  for (let i = 0; i < 24; i++) {
    const flake = document.createElement("div");
    flake.className = "flake";
    flake.textContent = "❄";
    flake.style.left = Math.random() * 100 + "vw";
    flake.style.fontSize = (Math.random() * 10 + 10) + "px";
    flake.style.animationDuration = (Math.random() * 6 + 6) + "s";
    flake.style.animationDelay = (Math.random() * 6) + "s";
    snow.appendChild(flake);
  }
}

updateOccasionBadge();
updateTimer();
setInterval(updateTimer, 1000);
initDailyCard();
selectSong("our", document.querySelector(".mood-btn"));
renderLetters();
initSnow();