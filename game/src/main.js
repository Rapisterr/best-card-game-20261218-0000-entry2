// The Comet Auction — game flow: title, bidding, the reveal, win and loss.
// Keyboard: 1-7 or arrows+Enter to bid, M sound, H help, R restart.
import { COLLECTORS } from "./ai.js";
import { TARGET, newMatch, playLot, advance } from "./engine.js";
import { portraitArt, SUITS } from "./art.js";
import { sfx } from "./audio.js";
import {
  bidCardEl, faceDownEl, renderTable, setMessage, setCommit, clearCommits,
  showOverlay, hideOverlay, sparkleBurst, startStarfield, fitStage,
} from "./render.js";

const params = new URLSearchParams(location.search);
const shot = params.get("shot");
const seed = Number(params.get("seed") || (Date.now() % 1000000000));

let state = null;
let collectorIndex = 0;
let busy = false;
const ui = { focus: 0, committed: -1, onPick: (i) => pick(i), onHover: (i) => { ui.focus = i; refreshFocus(); } };

function refreshFocus() {
  document.querySelectorAll("#player-hand .card").forEach((el, i) => {
    el.classList.toggle("focused", i === ui.focus);
  });
}

function draw() {
  renderTable(state, ui);
  refreshFocus();
}

function titleScreen() {
  state = newMatch(COLLECTORS[collectorIndex], seed);
  draw();
  clearCommits();
  setMessage("The hall is open. Choose your Collector.");
  const picks = COLLECTORS.map((c, i) => `
    <div class="collector-pick" data-i="${i}" tabindex="0">
      ${portraitArt(c.id)}
      <div class="cname2">${c.name}</div>
      <div class="ctrait">${c.trait}</div>
      <div class="cdiff">${c.difficulty} · FIRST TO ${TARGET}</div>
    </div>`).join("");
  const overlay = showOverlay(`
    <div class="big-title">✦ THE COMET AUCTION</div>
    <div class="subtitle">Outbid the sky. Keep your nerve.</div>
    <div class="rules">Each lot, a <b>Comet Shard</b> is revealed. You and the Collector secretly commit
      one bid card from your <b>face-up hands</b> — then both slam face-up together.
      Higher bid wins the shard, but the <b>winning card burns</b>; the loser keeps theirs.
      Matching the shard's suit resonates <b>+2</b>. Bank <b>${TARGET} points</b> to take the hall.</div>
    <div class="collector-row">${picks}</div>
    <div class="subtitle" style="font-size:16px">Click a Collector, or press 1 · 2 · 3</div>`);
  overlay.querySelectorAll(".collector-pick").forEach((el) => {
    el.addEventListener("click", () => startMatch(Number(el.dataset.i)));
  });
}

function startMatch(i) {
  collectorIndex = i;
  state = newMatch(COLLECTORS[i], seed + i * 7919);
  busy = false;
  ui.focus = 0;
  hideOverlay();
  clearCommits();
  draw();
  sfx.deal();
  setMessage(`Lot 1 — a <b>${state.shard.value}-point ${state.shard.name}</b>. Read their hand, then bid. Keys 1–7.`);
}

function pick(i) {
  if (!state || busy || state.phase !== "bid") return;
  if (i < 0 || i >= state.playerHand.length) return;
  busy = true;
  ui.committed = i;
  sfx.commit();
  const playerCard = state.playerHand[i];
  const committed = bidCardEl(playerCard, { className: "committed", matching: playerCard.suit === state.shard.suit });
  setCommit("player", committed);
  setCommit("rival", faceDownEl(`${state.collector.name} has committed a bid`));
  setMessage("Both bids are down…");
  draw();

  setTimeout(() => reveal(i), shot ? 60 : 780);
}

function reveal(i) {
  const result = playLot(state, i);
  sfx.reveal();
  const pEl = bidCardEl(result.playerCard, {
    className: "committed " + (result.outcome === "player" ? "revealed-win" : result.outcome === "rival" ? "revealed-lose" : ""),
    matching: result.playerCard.suit === result.shard.suit,
  });
  const rEl = bidCardEl(result.rivalCard, {
    className: "committed " + (result.outcome === "rival" ? "revealed-win" : result.outcome === "player" ? "revealed-lose" : ""),
    matching: result.rivalCard.suit === result.shard.suit,
  });
  setCommit("player", pEl);
  setCommit("rival", rEl);
  draw();
  // Re-apply commits after draw() re-renders the hands (slots are separate, but stay safe).
  setCommit("player", pEl);
  setCommit("rival", rEl);

  const eff = (card, e) => `${card.value}${e !== card.value ? `+2=${e}` : ""}`;
  if (result.outcome === "player") {
    setMessage(`<b>SOLD to you!</b> ${eff(result.playerCard, result.playerEff)} beats ${eff(result.rivalCard, result.rivalEff)} — the ${result.shard.name} is yours. Your bid card burns.`);
    sfx.gavel();
    setTimeout(() => sfx.winLot(), 380);
    sparkleBurst(640, 330, 34);
    setTimeout(() => pEl.classList.add("burning"), 900);
  } else if (result.outcome === "rival") {
    setMessage(`<span class="bad">SOLD to ${state.collector.name}.</span> ${eff(result.rivalCard, result.rivalEff)} beats your ${eff(result.playerCard, result.playerEff)}. You keep your card — bid again.`);
    sfx.gavel();
    setTimeout(() => sfx.loseLot(), 380);
    setTimeout(() => rEl.classList.add("burning"), 900);
  } else {
    setMessage(`<b>DEAD HEAT ${result.playerEff}–${result.rivalEff}!</b> Both bids burn and the shard rolls into the next lot.`);
    sfx.tie();
    setTimeout(() => { pEl.classList.add("burning"); rEl.classList.add("burning"); }, 900);
  }
  sfx.burn();

  setTimeout(() => {
    const next = advance(state);
    ui.committed = -1;
    clearCommits();
    draw();
    busy = false;
    if (next === "over") endScreen();
    else {
      ui.focus = Math.min(ui.focus, state.playerHand.length - 1);
      refreshFocus();
      setMessage(`Lot ${state.lot + 1} — a <b>${state.shard.value}-point ${state.shard.name}</b>${state.shard.grand ? " · <b>GRAND LOT</b>" : ""}. Your bid?`);
      sfx.deal();
    }
  }, shot ? 120 : 2100);
}

function bankTrophies(bank) {
  return bank.map((s) =>
    `<span class="mini" style="width:34px;height:44px;font-size:18px;border-radius:6px;border:1.5px solid #d9c58a;display:flex;align-items:center;justify-content:center;color:#fff;background:${SUITS[s.suit].mid}" title="${s.name}">${s.value}</span>`).join("");
}

function endScreen() {
  const won = state.winner === "player";
  const last = collectorIndex >= COLLECTORS.length - 1;
  if (won) { sfx.fanfare(); sparkleBurst(640, 300, 60); } else sfx.dirge();
  const overlay = showOverlay(`
    <div class="big-title">${won ? "🏆 THE HALL IS YOURS" : "🌑 OUTBID"}</div>
    <div class="subtitle">${won
      ? `You banked the sky itself against ${state.collector.name}.`
      : `${state.collector.name} takes the hall — and every shard in it.`}</div>
    <div class="final-score">You ${state.playerScore} — ${state.rivalScore} ${state.collector.name} · ${state.log.length} lots</div>
    <div class="trophy-row">${bankTrophies(won ? state.playerBank : state.rivalBank)}</div>
    <div class="rules">${won
      ? (last ? "All three Collectors beaten. The comet, the hall, and the nerve are yours." : `Next Collector waits: <b>${COLLECTORS[collectorIndex + 1].name}</b> — ${COLLECTORS[collectorIndex + 1].trait}`)
      : "Winning cheap starves you; winning dear starves you faster. Read the face-up hand and bid one above their nerve."}</div>
    <button class="big-button" id="again">${won && !last ? "FACE THE NEXT COLLECTOR →" : "BID AGAIN"}</button>
    <div class="subtitle" style="font-size:16px">Enter to continue · T for title</div>`);
  overlay.querySelector("#again").addEventListener("click", () => {
    startMatch(won && !last ? collectorIndex + 1 : collectorIndex);
  });
}

function helpScreen() {
  const overlay = showOverlay(`
    <div class="big-title" style="font-size:52px">HOW TO BID</div>
    <div class="rules" style="text-align:left">
      ✦ Each lot reveals a <b>Comet Shard</b> worth 3–13 points.<br>
      ✦ Both hands are <b>face-up</b>. Commit one bid card (click, or keys 1–7); the Collector commits in secret.<br>
      ✦ Both reveal together. Higher bid wins the shard — <b>the winning card burns</b>, the loser keeps theirs.<br>
      ✦ A bid matching the shard's suit resonates <b>+2</b> (green tag).<br>
      ✦ A tie burns both bids and rolls half the shard's value into the next lot.<br>
      ✦ Banked suit <b>pairs pay +3</b>. First to <b>${TARGET} points</b> wins; the last three lots are Grand Lots.<br>
      ✦ Winning every lot with your best cards is how you lose. Let them overpay for cheap shards.
    </div>
    <button class="big-button" id="close-help">BACK TO THE HALL</button>`);
  overlay.querySelector("#close-help").addEventListener("click", () => {
    hideOverlay();
    if (!state || state.phase === "over") titleScreen();
  });
}

document.addEventListener("keydown", (e) => {
  const overlayShown = document.getElementById("overlay").classList.contains("show");
  if (e.key === "m" || e.key === "M") { setMessage(sfx.toggleMute() ? "Sound off." : "Sound on."); return; }
  if (e.key === "h" || e.key === "H") { helpScreen(); return; }
  if (overlayShown) {
    if (["1", "2", "3"].includes(e.key) && state && state.phase === "bid" && state.log.length === 0) {
      startMatch(Number(e.key) - 1);
    } else if (e.key === "Enter") {
      const btn = document.querySelector("#overlay .big-button");
      if (btn) btn.click();
    } else if (e.key === "t" || e.key === "T") titleScreen();
    return;
  }
  if (!state) return;
  if (/^[1-9]$/.test(e.key)) pick(Number(e.key) - 1);
  else if (e.key === "ArrowRight" || e.key === "ArrowDown") { ui.focus = Math.min(ui.focus + 1, state.playerHand.length - 1); refreshFocus(); sfx.pick(); }
  else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { ui.focus = Math.max(ui.focus - 1, 0); refreshFocus(); sfx.pick(); }
  else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(ui.focus); }
  else if (e.key === "r" || e.key === "R") startMatch(collectorIndex);
  else if (e.key === "t" || e.key === "T") titleScreen();
});

/** Deterministic staged states for screenshots: ?shot=cover|title|win|loss&seed=N */
function stageShot() {
  if (shot === "title") { titleScreen(); return; }
  collectorIndex = 1;
  // Honest staged play: a simple policy, conceding cheap lots, so banks and
  // scores in screenshots are real mid-match states.
  const policy = (st) => {
    const effs = st.playerHand.map((c, i) => ({ i, e: c.value + (c.suit === st.shard.suit ? 2 : 0) }));
    effs.sort((a, b) => a.e - b.e);
    if (st.shard.value <= 4) return effs[0].i; // let the Collector overpay for cheap lots
    const want = st.shard.value + 3;
    return (effs.find((x) => x.e >= want) || effs[effs.length - 1]).i;
  };
  const playOut = (st, choose) => {
    let guard = 0;
    while (st.phase !== "over" && guard++ < 40) {
      playLot(st, Math.min(choose(st), st.playerHand.length - 1));
      if (advance(st) === "over") break;
    }
    return st;
  };
  if (shot === "cover") {
    // Find a seed whose honest mid-match is close: both banked, neither near 30.
    for (let k = 0; k < 60; k++) {
      state = newMatch(COLLECTORS[1], seed + k * 131);
      for (let lot = 0; lot < 7 && state.phase !== "over"; lot++) {
        playLot(state, policy(state));
        if (advance(state) === "over") break;
      }
      if (state.phase === "bid" && state.playerScore >= 8 && state.rivalScore >= 5
          && state.playerScore <= 23 && state.rivalScore <= 23 && state.shard.value >= 6) break;
    }
    hideOverlay();
    ui.focus = -1;
    const i = policy(state);
    ui.committed = i;
    draw();
    setCommit("player", bidCardEl(state.playerHand[i], { className: "committed", matching: state.playerHand[i].suit === state.shard.suit }));
    setCommit("rival", faceDownEl());
    setMessage(`Both bids are down for the <b>${state.shard.value}-point ${state.shard.name}</b>…`);
    return;
  }
  if (shot === "win" || shot === "loss") {
    const wantWinner = shot === "win" ? "player" : "rival";
    for (let k = 0; k < 80; k++) {
      state = newMatch(COLLECTORS[1], seed + k * 197);
      playOut(state, shot === "win" ? policy : (st) => (st.shard.value >= 8 ? policy(st) : 0));
      if (state.winner === wantWinner && state.log.length >= 7) break;
    }
    draw();
    clearCommits();
    endScreen();
    return;
  }
  titleScreen();
}

startStarfield();
fitStage();
window.addEventListener("resize", fitStage);
if (shot) stageShot();
else titleScreen();
