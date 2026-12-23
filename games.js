/* --- CLUEDO --- */
let cluedoIdx = 0;

function renderCluedoCase() {
  const c = APP_DATA.cluedoCases[cluedoIdx];
  document.getElementById("cluedo-title").textContent = c.title;
  document.getElementById("cluedo-story").textContent = c.story;
  document.getElementById("cluedo-clues").innerHTML = c.clues.map(t => `<div class="clue-box">${t}</div>`).join("");

  const fillSelect = (id, items) => {
    const el = document.getElementById(id);
    el.innerHTML = `<option value="">-- Odaberi --</option>` + items.map(o => `<option value="${o.value}">${o.label}</option>`).join("");
  };
  fillSelect("cluedo-who", c.who);
  fillSelect("cluedo-where", c.where);
  fillSelect("cluedo-what", c.what);

  document.getElementById("cluedo-msg").textContent = "";
  document.getElementById("unlocked-photo").style.display = "none";
}

function checkCluedo() {
  const c = APP_DATA.cluedoCases[cluedoIdx];
  const who = document.getElementById("cluedo-who").value;
  const where = document.getElementById("cluedo-where").value;
  const what = document.getElementById("cluedo-what").value;
  const msg = document.getElementById("cluedo-msg");

  if (!who || !where || !what) {
    msg.textContent = "Odaberi sva tri odgovora.";
    return;
  }
  if (who === c.answer.who && where === c.answer.where && what === c.answer.what) {
    msg.textContent = "Slučaj riješen! 🔍❤️";
    const box = document.getElementById("unlocked-photo");
    const photoEl = document.getElementById("cluedo-photo");
    if (photoEl) photoEl.style.display = "none";
    document.getElementById("cluedo-win-text").textContent = c.winText;
    box.style.display = "block";
  } else {
    msg.textContent = "Nije to ta kombinacija — pročitaj tragove još jednom!";
  }
}

function nextCluedoCase() {
  cluedoIdx = (cluedoIdx + 1) % APP_DATA.cluedoCases.length;
  renderCluedoCase();
}

/* --- MINI HAY DAY FARMA (silos, mlin -> pekara, suncokreti, narudžbe i 1000 🪙 cilj) --- */
const FARM_KEY = "matea_farm_state_v4";
let selectedSeedIdx = 0;

function createDefaultFarmState() {
  return {
    coins: 0,
    xp: 0,
    silo: [0, 0, 0, 0, 0],
    flour: 0,
    bread: 0,
    millFinishAt: 0,
    bakeryFinishAt: 0,
    activeDays: [],
    lastBonusDate: null,
    bouquetUnlockedAt: null,
    plots: [
      { cropIdx: null, finishAt: 0 },
      { cropIdx: null, finishAt: 0 },
      { cropIdx: null, finishAt: 0 },
      { cropIdx: null, finishAt: 0 }
    ],
    orders: [
      { type: "bread", qty: 1, coins: 95, xp: 45 },
      { type: "crop", cropIdx: 4, qty: 2, coins: 120, xp: 50 },
      { type: "crop", cropIdx: 1, qty: 2, coins: 65, xp: 35 }
    ]
  };
}

let farmState = JSON.parse(localStorage.getItem(FARM_KEY) || "null") || createDefaultFarmState();
if (!Array.isArray(farmState.silo) || farmState.silo.length !== APP_DATA.farmCrops.length) {
  farmState.silo = APP_DATA.farmCrops.map((_, i) => farmState.silo?.[i] || 0);
}
if (!Array.isArray(farmState.plots) || farmState.plots.length !== 4) {
  farmState.plots = createDefaultFarmState().plots;
}

function saveFarmState() {
  localStorage.setItem(FARM_KEY, JSON.stringify(farmState));
}

function markActiveDay() {
  const today = getDateKey(0);
  if (!farmState.activeDays.includes(today)) {
    farmState.activeDays.push(today);
    saveFarmState();
  }
}

function refreshOrder(i) {
  const roll = Math.random();
  if (roll < 0.35) {
    const qty = 1 + Math.floor(Math.random() * 2);
    farmState.orders[i] = { type: "bread", qty, coins: qty * 95, xp: qty * 45 };
  } else {
    const cropIdx = 1 + Math.floor(Math.random() * (APP_DATA.farmCrops.length - 1));
    const qty = 2 + Math.floor(Math.random() * 2);
    const crop = APP_DATA.farmCrops[cropIdx];
    farmState.orders[i] = {
      type: "crop",
      cropIdx,
      qty,
      coins: Math.round(crop.reward * qty * 0.9),
      xp: qty * 15
    };
  }
}

function processStations(now) {
  let changed = false;
  if (farmState.millFinishAt && now >= farmState.millFinishAt) {
    farmState.flour = (farmState.flour || 0) + 1;
    farmState.xp += 10;
    farmState.millFinishAt = 0;
    changed = true;
  }
  if (farmState.bakeryFinishAt && now >= farmState.bakeryFinishAt) {
    farmState.bread = (farmState.bread || 0) + 1;
    farmState.xp += 18;
    farmState.bakeryFinishAt = 0;
    changed = true;
  }
  if (changed) saveFarmState();
}

function renderFarm() {
  const now = Date.now();
  processStations(now);

  const seedBar = document.getElementById("farm-seed-bar");
  seedBar.innerHTML = APP_DATA.farmCrops.map((crop, idx) => `
    <button type="button" class="seed-btn ${idx === selectedSeedIdx ? "active" : ""}" onclick="selectedSeedIdx=${idx};renderFarm();">
      ${crop.emoji}<br>${crop.growSec}s
    </button>
  `).join("");

  const grid = document.getElementById("farm-grid");
  grid.innerHTML = farmState.plots.map((plot, i) => {
    if (plot.cropIdx === null || plot.cropIdx === undefined) {
      const sel = APP_DATA.farmCrops[selectedSeedIdx];
      return `<div class="plot" onclick="clickPlot(${i})">
        <div class="plot-emoji">🟫</div>
        <div class="plot-label">Prazno polje</div>
        <div class="plot-sub">Posadi ${sel.emoji}</div>
      </div>`;
    }
    const crop = APP_DATA.farmCrops[plot.cropIdx];
    const left = Math.max(0, Math.ceil((plot.finishAt - now) / 1000));
    if (left === 0) {
      return `<div class="plot ready" onclick="clickPlot(${i})">
        <div class="plot-emoji">${crop.emoji}</div>
        <div class="plot-label">${crop.name} spremno!</div>
        <div class="plot-sub">Spremi u silos</div>
      </div>`;
    }
    return `<div class="plot" onclick="clickPlot(${i})">
      <div class="plot-emoji">🌱</div>
      <div class="plot-label">${crop.name}</div>
      <div class="plot-sub">Još ${left}s</div>
    </div>`;
  }).join("");

  document.getElementById("farm-silo").innerHTML = APP_DATA.farmCrops.map((crop, idx) => `
    <div class="silo-item">${crop.emoji} <strong>${farmState.silo[idx] || 0}</strong></div>
  `).join("");

  document.getElementById("farm-pantry").innerHTML = `
    <div class="silo-item">🥡 Brašno: <strong>${farmState.flour || 0}</strong></div>
    <div class="silo-item">🍞 Kruh: <strong>${farmState.bread || 0}</strong></div>
  `;

  const millBtn = document.getElementById("mill-btn");
  const bakeryBtn = document.getElementById("bakery-btn");
  const wheatCount = farmState.silo[0] || 0;
  const flourCount = farmState.flour || 0;

  millBtn.disabled = Boolean(farmState.millFinishAt) || wheatCount < 2;
  bakeryBtn.disabled = Boolean(farmState.bakeryFinishAt) || flourCount < 1;

  const statusParts = [];
  if (farmState.millFinishAt) {
    statusParts.push(`Mlin melje: ${Math.max(1, Math.ceil((farmState.millFinishAt - now) / 1000))}s`);
  }
  if (farmState.bakeryFinishAt) {
    statusParts.push(`Pekara peče: ${Math.max(1, Math.ceil((farmState.bakeryFinishAt - now) / 1000))}s`);
  }
  document.getElementById("station-status").textContent =
    statusParts.length ? statusParts.join(" • ") : "Mlin i pekara su spremni.";

  document.getElementById("farm-orders").innerHTML = farmState.orders.map((ord, idx) => {
    let label = "";
    let have = 0;
    if (ord.type === "bread") {
      label = `${ord.qty}× 🍞 Kruh`;
      have = farmState.bread || 0;
    } else {
      const crop = APP_DATA.farmCrops[ord.cropIdx];
      label = `${ord.qty}× ${crop.emoji} ${crop.name}`;
      have = farmState.silo[ord.cropIdx] || 0;
    }
    const canFulfill = have >= ord.qty;
    return `<div class="order-card">
      <div>
        <div><strong>${label}</strong> (imaš ${have})</div>
        <div style="color:var(--text-muted);font-size:0.76rem;">+${ord.coins} 🪙 • +${ord.xp} XP</div>
      </div>
      <button type="button" class="order-btn" ${canFulfill ? "" : "disabled"} onclick="fulfillOrder(${idx})">Isporuči</button>
    </div>`;
  }).join("");

  const level = Math.floor(farmState.xp / 100) + 1;
  document.getElementById("farm-level").textContent = level;
  document.getElementById("farm-xp").textContent = farmState.xp;
  document.getElementById("farm-coins").textContent = farmState.coins;
  document.getElementById("farm-goal").textContent = APP_DATA.farmGoal;
  document.getElementById("farm-days").textContent = Math.min(APP_DATA.farmTargetDays, farmState.activeDays.length);

  const pct = Math.min(100, (farmState.coins / APP_DATA.farmGoal) * 100);
  document.getElementById("farm-progress").style.width = pct + "%";

  const today = getDateKey(0);
  const bonusBtn = document.getElementById("farm-daily-btn");
  bonusBtn.disabled = farmState.lastBonusDate === today;
  bonusBtn.textContent = farmState.lastBonusDate === today ? "Bonus uzet danas ✓" : "Dnevni bonus (+35 🪙)";

  const hasDays = farmState.activeDays.length >= APP_DATA.farmTargetDays;
  const hasCoins = farmState.coins >= APP_DATA.farmGoal;
  const bouquetBtn = document.getElementById("bouquet-btn");
  bouquetBtn.disabled = !(hasCoins && hasDays) && !farmState.bouquetUnlockedAt;

  if (farmState.bouquetUnlockedAt) {
    renderBouquetCert();
  }
}

function clickPlot(i) {
  const plot = farmState.plots[i];
  const now = Date.now();
  const msg = document.getElementById("farm-msg");

  if (plot.cropIdx === null || plot.cropIdx === undefined) {
    const crop = APP_DATA.farmCrops[selectedSeedIdx];
    plot.cropIdx = selectedSeedIdx;
    plot.finishAt = now + crop.growSec * 1000;
    msg.textContent = `Posijala si ${crop.emoji} ${crop.name.toLowerCase()} (${crop.growSec}s).`;
  } else if (now >= plot.finishAt) {
    const crop = APP_DATA.farmCrops[plot.cropIdx];
    farmState.silo[plot.cropIdx] = (farmState.silo[plot.cropIdx] || 0) + 1;
    farmState.xp += 5;
    plot.cropIdx = null;
    plot.finishAt = 0;
    msg.textContent = `Spremljeno u silos: +1 ${crop.emoji} (+5 XP).`;
  } else {
    msg.textContent = "Usjev još raste.";
  }
  saveFarmState();
  renderFarm();
}

function startMill() {
  if (farmState.millFinishAt || (farmState.silo[0] || 0) < 2) return;
  farmState.silo[0] -= 2;
  farmState.millFinishAt = Date.now() + 30000;
  saveFarmState();
  document.getElementById("farm-msg").textContent = "Mlin melje 2× 🌾 u 1× 🥡 brašno (30s).";
  renderFarm();
}

function startBakery() {
  if (farmState.bakeryFinishAt || (farmState.flour || 0) < 1) return;
  farmState.flour -= 1;
  farmState.bakeryFinishAt = Date.now() + 45000;
  saveFarmState();
  document.getElementById("farm-msg").textContent = "Pekara peče 1× 🍞 kruh (45s).";
  renderFarm();
}

function fulfillOrder(idx) {
  const ord = farmState.orders[idx];
  if (ord.type === "bread") {
    if ((farmState.bread || 0) < ord.qty) return;
    farmState.bread -= ord.qty;
  } else {
    const have = farmState.silo[ord.cropIdx] || 0;
    if (have < ord.qty) return;
    farmState.silo[ord.cropIdx] = have - ord.qty;
  }
  farmState.coins += ord.coins;
  farmState.xp += ord.xp;
  refreshOrder(idx);
  saveFarmState();
  document.getElementById("farm-msg").textContent = `Narudžba isporučena! +${ord.coins} 🪙 i +${ord.xp} XP.`;
  renderFarm();
}

function craftFlowerBundle() {
  const flowerIdx = 3;
  const have = farmState.silo[flowerIdx] || 0;
  if (have < 3) {
    document.getElementById("farm-msg").textContent = `Trebaš 3× 🌷 u silosu (imaš ${have}).`;
    return;
  }
  farmState.silo[flowerIdx] = have - 3;
  farmState.coins += 55;
  farmState.xp += 30;
  saveFarmState();
  document.getElementById("farm-msg").textContent = "Složila si buket cvijeća 🌷 (+55 🪙, +30 XP)!";
  renderFarm();
}

function craftSunflowerBundle() {
  const sunIdx = 4;
  const have = farmState.silo[sunIdx] || 0;
  if (have < 3) {
    document.getElementById("farm-msg").textContent = `Trebaš 3× 🌻 u silosu (imaš ${have}).`;
    return;
  }
  farmState.silo[sunIdx] = have - 3;
  farmState.coins += 85;
  farmState.xp += 45;
  saveFarmState();
  document.getElementById("farm-msg").textContent = "Složila si buket suncokreta 🌻 (+85 🪙, +45 XP)!";
  renderFarm();
}

function claimFarmDailyBonus() {
  const today = getDateKey(0);
  if (farmState.lastBonusDate === today) return;
  farmState.lastBonusDate = today;
  farmState.coins += 35;
  farmState.xp += 20;
  saveFarmState();
  document.getElementById("farm-msg").textContent = "Dnevni bonus uzet (+35 🪙, +20 XP)!";
  renderFarm();
}

function unlockBouquetCertificate() {
  const hasDays = farmState.activeDays.length >= APP_DATA.farmTargetDays;
  const hasCoins = farmState.coins >= APP_DATA.farmGoal;
  if (!(hasCoins && hasDays) && !farmState.bouquetUnlockedAt) {
    const leftDays = Math.max(0, APP_DATA.farmTargetDays - farmState.activeDays.length);
    const leftCoins = Math.max(0, APP_DATA.farmGoal - farmState.coins);
    document.getElementById("farm-msg").textContent =
      `Još malo! Treba još ${leftCoins} 🪙 i ${leftDays} aktivnih dana.`;
    return;
  }
  if (!farmState.bouquetUnlockedAt) {
    farmState.bouquetUnlockedAt = getDateKey(0);
    saveFarmState();
  }
  renderBouquetCert();
}

function renderBouquetCert() {
  const cert = document.getElementById("bouquet-cert");
  cert.style.display = "block";
  document.getElementById("cert-meta").textContent =
    `Otključano: ${farmState.bouquetUnlockedAt} • Aktivnih dana: ${farmState.activeDays.length} • Kod: BUKET-2208. Skrini i pošalji Borni!`;
}

function copyBouquetMessage() {
  const text = `Borna, završila sam farmu i otključala certifikat za pravi buket (${farmState.bouquetUnlockedAt}, kod BUKET-2208)! 💐❤️`;
  navigator.clipboard?.writeText(text);
  document.getElementById("farm-msg").textContent = "Poruka kopirana — zalijepi je Borni na WhatsApp!";
}

/* --- KUPONI (3 za Božić + 2 svakog 22. u mjesecu) --- */
const COUPON_KEY = "matea_coupons_used_v1";
let usedCoupons = JSON.parse(localStorage.getItem(COUPON_KEY) || "{}");
let activeCouponId = null;
const scratchedCoupons = {};

function getUnlockedCoupons() {
  const list = [...APP_DATA.christmasCoupons];
  const now = new Date();
  const base = new Date(2026, 11, 22); // 22.12.2026.

  if (now >= base) {
    let monthsDiff = (now.getFullYear() - base.getFullYear()) * 12 + (now.getMonth() - base.getMonth());
    if (now.getDate() < 22) monthsDiff -= 1;

    for (let m = 0; m <= Math.max(0, monthsDiff); m++) {
      const labelDate = new Date(2026, 11 + m, 22);
      const tag = `${labelDate.getDate()}.${labelDate.getMonth() + 1}.`;
      for (let k = 0; k < 2; k++) {
        const tpl = APP_DATA.monthlyCouponPool[(m * 2 + k) % APP_DATA.monthlyCouponPool.length];
        list.push({
          id: `m-${labelDate.getFullYear()}-${labelDate.getMonth() + 1}-${k}`,
          pack: `22. (${tag})`,
          emoji: tpl.emoji,
          title: tpl.title,
          desc: `${tpl.desc} (${tag})`
        });
      }
    }
  }
  return list;
}

function renderCouponsUI() {
  const coupons = getUnlockedCoupons();
  if (!activeCouponId || !coupons.some(c => c.id === activeCouponId)) {
    activeCouponId = coupons[0].id;
  }

  const usedCount = coupons.filter(c => usedCoupons[c.id]).length;
  document.getElementById("coupon-pack-label").textContent =
    coupons.length === 3 ? "Božićni paket (3 kupona)" : `Božić + mjesečni 22. (${coupons.length} kupona)`;
  document.getElementById("coupon-counter").textContent = `${usedCount} / ${coupons.length} iskorišteno`;

  const pills = document.getElementById("coupon-pills");
  pills.innerHTML = coupons.map(c => `
    <button type="button" class="coupon-pill ${c.id === activeCouponId ? "active" : ""} ${usedCoupons[c.id] ? "used" : ""}"
            onclick="selectCoupon('${c.id}')">${c.pack}</button>
  `).join("");

  const current = coupons.find(c => c.id === activeCouponId);
  document.getElementById("coupon-emoji").textContent = current.emoji;
  document.getElementById("coupon-title").textContent = current.title;
  document.getElementById("coupon-desc").textContent = current.desc;

  const redeemBtn = document.getElementById("redeem-btn");
  redeemBtn.textContent = usedCoupons[current.id] ? "Vrati neiskorišteno" : "Označi iskorišteno";
}

function selectCoupon(id) {
  activeCouponId = id;
  renderCouponsUI();
  requestAnimationFrame(() => initScratchCard());
}

function toggleRedeemCoupon() {
  if (!activeCouponId) return;
  usedCoupons[activeCouponId] = !usedCoupons[activeCouponId];
  localStorage.setItem(COUPON_KEY, JSON.stringify(usedCoupons));
  document.getElementById("coupon-msg").textContent = usedCoupons[activeCouponId]
    ? "Kupon označen kao iskorišten."
    : "Kupon je opet aktivan.";
  renderCouponsUI();
}

const canvas = document.getElementById("scratch-canvas");
const ctx = canvas.getContext("2d");
const scratchBox = document.getElementById("scratch-box");
let isDrawing = false;

function drawScratchCover() {
  const w = scratchBox.clientWidth || 340;
  const h = scratchBox.clientHeight || 170;
  canvas.width = w;
  canvas.height = h;

  ctx.globalCompositeOperation = "source-over";
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, "#c92a2a");
  grad.addColorStop(0.5, "#e03131");
  grad.addColorStop(1, "#a61e1e");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "#fff5f5";
  ctx.font = "bold 17px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("✨ OGREBI PRSTOM OVDJE ✨", w / 2, h / 2 + 6);
}

function initScratchCard() {
  if (!scratchBox.clientWidth || !scratchBox.clientHeight) {
    requestAnimationFrame(initScratchCard);
    return;
  }
  if (activeCouponId && scratchedCoupons[activeCouponId]) {
    canvas.width = scratchBox.clientWidth;
    canvas.height = scratchBox.clientHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    return;
  }
  drawScratchCover();
}

function drawRandomCoupons(count = 3) {
  const pool = Array.isArray(APP_DATA.randomCouponPool) ? APP_DATA.randomCouponPool : [];
  if (!pool.length) return;

  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const picked = shuffled.slice(0, Math.min(count, shuffled.length)).map((item, idx) => ({
    ...item,
    id: `${item.id}-${Date.now()}-${idx}`
  }));

  localStorage.setItem("matea_random_coupons", JSON.stringify(picked));
  localStorage.setItem("matea_coupon_pack_mode", "random");
  localStorage.removeItem("matea_redeemed_coupons");

  if (typeof renderCouponsUI === "function") renderCouponsUI();
  if (typeof initScratchCard === "function") initScratchCard();
}

function resetCurrentScratch() {
  if (activeCouponId) {
    delete scratchedCoupons[activeCouponId];
  }
  drawScratchCover();
  document.getElementById("coupon-msg").textContent = "Kupon je ponovno prekriven.";
}

function scratchAt(e) {
  if (!isDrawing) return;
  if (e.touches) e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const cx = e.touches ? e.touches[0].clientX : e.clientX;
  const cy = e.touches ? e.touches[0].clientY : e.clientY;
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(cx - rect.left, cy - rect.top, 22, 0, Math.PI * 2);
  ctx.fill();
  if (activeCouponId) {
    scratchedCoupons[activeCouponId] = true;
  }
}

canvas.addEventListener("mousedown", e => { isDrawing = true; scratchAt(e); });
window.addEventListener("mouseup", () => { isDrawing = false; });
canvas.addEventListener("mousemove", scratchAt);
canvas.addEventListener("touchstart", e => { isDrawing = true; scratchAt(e); }, { passive: false });
window.addEventListener("touchend", () => { isDrawing = false; });
canvas.addEventListener("touchmove", scratchAt, { passive: false });

window.addEventListener("resize", () => {
  if (document.getElementById("tab-coupon").classList.contains("active")) {
    initScratchCard();
  }
});

markActiveDay();
renderCluedoCase();
renderFarm();
setInterval(renderFarm, 1000);
renderCouponsUI();