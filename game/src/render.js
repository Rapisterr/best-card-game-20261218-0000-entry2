// DOM rendering: hands, the centre shard, commit slots, overlays, starfield.
import { SUITS, bidCardArt, shardArt, portraitArt } from "./art.js";
import { suitLabel } from "./cards.js";
import { TARGET } from "./engine.js";

const $ = (id) => document.getElementById(id);

export function bidCardEl(card, opts = {}) {
  const el = document.createElement("div");
  el.className = "card" + (opts.className ? " " + opts.className : "");
  const suit = SUITS[card.suit];
  el.innerHTML = `${bidCardArt(card)}
    <div class="value">${card.value}</div>
    <div class="suit-glyph" style="color:${suit.glow}">${suit.glyph}</div>
    ${opts.keyHint ? `<div class="key-hint">${opts.keyHint}</div>` : ""}
    ${opts.matching ? `<div class="match-tag">+2 ${suit.glyph}</div>` : ""}
    <div class="cname">${card.name}</div>`;
  el.title = `${card.name} — ${suitLabel(card.suit)} ${card.value}`;
  return el;
}

export function faceDownEl(label) {
  const el = document.createElement("div");
  el.className = "card face-down committed";
  el.innerHTML = `<span>✦</span>`;
  el.title = label || "A committed bid, face down";
  return el;
}

function bankEl(bank) {
  if (!bank.length) return `<span class="bank-label">BANKED SHARDS</span>`;
  const minis = bank.map((s) =>
    `<span class="mini" title="${s.name} ${s.value}" style="background:${SUITS[s.suit].mid}">${s.value}</span>`).join("");
  return `<span class="bank-label">BANKED</span>${minis}`;
}

export function renderTable(state, ui) {
  $("rival-name").textContent = state.collector.name;
  $("rival-score").textContent = `${state.rivalScore} / ${TARGET}`;
  $("player-score").textContent = `${state.playerScore} / ${TARGET}`;
  $("rival-bank").innerHTML = bankEl(state.rivalBank);
  $("player-bank").innerHTML = bankEl(state.playerBank);
  $("lot-label").textContent = state.shard
    ? `Lot ${state.lot + 1} of ${state.shards.length}${state.shard.grand ? " · GRAND LOT" : ""}`
    : "The hall falls silent";

  $("rival-portrait").innerHTML = `${portraitArt(state.collector.id)}<div class="pname">${state.collector.name.split(" ")[0].toUpperCase()}</div>`;
  $("player-portrait").innerHTML = `${portraitArt("player")}<div class="pname">SKY-BIDDER</div>`;

  const rivalHand = $("rival-hand");
  rivalHand.innerHTML = "";
  state.rivalHand.forEach((card) => {
    rivalHand.appendChild(bidCardEl(card, { matching: state.shard && card.suit === state.shard.suit }));
  });

  const playerHand = $("player-hand");
  playerHand.innerHTML = "";
  state.playerHand.forEach((card, i) => {
    const el = bidCardEl(card, {
      keyHint: i + 1,
      matching: state.shard && card.suit === state.shard.suit,
      className: (ui.focus === i ? "focused " : "") + (ui.committed === i ? "spent" : ""),
    });
    el.addEventListener("click", () => ui.onPick(i));
    el.addEventListener("mouseenter", () => ui.onHover(i));
    playerHand.appendChild(el);
  });

  const shardSlot = $("shard-slot");
  if (state.shard) {
    const s = state.shard;
    shardSlot.innerHTML = `<div class="shard-card">${shardArt(s)}
      <div class="shard-value">${s.value}</div>
      ${s.grand ? `<div class="grand-tag">GRAND LOT</div>` : ""}
      <div class="shard-name">${SUITS[s.suit].glyph} ${s.name}</div></div>
      <div id="shard-caption">${suitLabel(s.suit)} bids resonate +2${s.carried ? ` · includes ${s.carried} rolled over` : ""}</div>`;
  } else {
    shardSlot.innerHTML = "";
  }
}

export function setMessage(html) {
  $("message").innerHTML = html;
}

export function setCommit(side, el) {
  const slot = $(side === "player" ? "player-commit" : "rival-commit");
  slot.innerHTML = "";
  if (el) slot.appendChild(el);
  else slot.innerHTML = `<div class="slot-label">${side === "player" ? "YOUR BID" : "THEIR BID"}</div>`;
}

export function clearCommits() {
  setCommit("player", null);
  setCommit("rival", null);
}

export function showOverlay(html) {
  const overlay = $("overlay");
  overlay.innerHTML = html;
  overlay.classList.add("show");
  return overlay;
}

export function hideOverlay() {
  $("overlay").classList.remove("show");
  $("overlay").innerHTML = "";
}

export function sparkleBurst(x, y, n = 26) {
  const stage = $("stage");
  for (let i = 0; i < n; i++) {
    const spark = document.createElement("div");
    spark.className = "spark";
    spark.style.left = `${x}px`;
    spark.style.top = `${y}px`;
    stage.appendChild(spark);
    const angle = Math.random() * Math.PI * 2;
    const dist = 60 + Math.random() * 190;
    spark.animate([
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist + 70}px) scale(.2)`, opacity: 0 },
    ], { duration: 750 + Math.random() * 650, easing: "cubic-bezier(.2,.8,.4,1)" })
      .onfinish = () => spark.remove();
  }
}

export function startStarfield() {
  const canvas = $("stars");
  const g = canvas.getContext("2d");
  let stars = [];
  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    stars = Array.from({ length: 220 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.6 + 0.3,
      tw: Math.random() * Math.PI * 2,
    }));
  };
  resize();
  window.addEventListener("resize", resize);
  const tick = (t) => {
    g.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of stars) {
      g.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t / 900 + s.tw));
      g.fillStyle = "#e8ecff";
      g.beginPath();
      g.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      g.fill();
    }
    // One slow comet crossing the hall every ~14 seconds.
    const cycle = (t % 14000) / 14000;
    if (cycle < 0.32) {
      const p = cycle / 0.32;
      const x = canvas.width * (1.05 - p * 1.2);
      const y = canvas.height * (0.08 + p * 0.3);
      const grad = g.createLinearGradient(x, y, x + 190, y - 62);
      grad.addColorStop(0, "rgba(255,233,168,.95)");
      grad.addColorStop(1, "rgba(255,233,168,0)");
      g.globalAlpha = 1;
      g.strokeStyle = grad;
      g.lineWidth = 3.4;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 190, y - 62);
      g.stroke();
      g.fillStyle = "#fff7dd";
      g.beginPath();
      g.arc(x, y, 4.2, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function fitStage() {
  const stage = $("stage");
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720, 1.6);
  stage.style.transform = `scale(${scale})`;
}
