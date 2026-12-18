// Auction rules: simultaneous secret bids, winner's bid burns, loser keeps theirs.
// First to bank TARGET shard-points wins. Suit pairs in your bank pay a bonus.
import { buildBidDeck, buildShardDeck, effectiveBid, makeRng } from "./cards.js";
import { chooseBid } from "./ai.js";

export const TARGET = 30;
export const HAND_SIZE = 7;
export const PAIR_BONUS = 3;

export function newMatch(collector, seed) {
  const rng = makeRng(seed);
  const playerDeck = buildBidDeck(rng);
  const rivalDeck = buildBidDeck(rng);
  const state = {
    collector, rng, seed,
    playerDeck, rivalDeck,
    playerHand: playerDeck.splice(0, HAND_SIZE),
    rivalHand: rivalDeck.splice(0, HAND_SIZE),
    shards: buildShardDeck(rng),
    lot: 0,
    playerBank: [], rivalBank: [],
    playerScore: 0, rivalScore: 0,
    lastPlayerBid: null,
    carry: 0, // tied lots roll their value into the next lot
    phase: "bid", // bid | reveal | over
    winner: null,
    log: [],
  };
  state.shard = nextShard(state);
  return state;
}

function nextShard(state) {
  const shard = state.shards[state.lot] || null;
  if (shard && state.carry) {
    shard.value += state.carry;
    shard.carried = state.carry;
    state.carry = 0;
  }
  return shard;
}

export function bankScore(bank) {
  const base = bank.reduce((sum, s) => sum + s.value, 0);
  const bySuit = {};
  for (const s of bank) bySuit[s.suit] = (bySuit[s.suit] || 0) + 1;
  const pairs = Object.values(bySuit).reduce((n, c) => n + Math.floor(c / 2), 0);
  return base + pairs * PAIR_BONUS;
}

function refill(state) {
  while (state.playerHand.length < HAND_SIZE && state.playerDeck.length) {
    state.playerHand.push(state.playerDeck.shift());
  }
  while (state.rivalHand.length < HAND_SIZE && state.rivalDeck.length) {
    state.rivalHand.push(state.rivalDeck.shift());
  }
}

/**
 * Resolve one lot. playerIndex is the player's chosen bid card.
 * Returns a result describing the reveal for the renderer.
 */
export function playLot(state, playerIndex) {
  const shard = state.shard;
  const playerCard = state.playerHand[playerIndex];
  const rivalIndex = chooseBid(state.collector, {
    shard,
    rivalHand: state.rivalHand,
    playerHand: state.playerHand,
    rivalScore: state.rivalScore,
    playerScore: state.playerScore,
    target: TARGET,
    lastPlayerBid: state.lastPlayerBid,
  }, state.rng);
  const rivalCard = state.rivalHand[rivalIndex];
  const playerEff = effectiveBid(playerCard, shard);
  const rivalEff = effectiveBid(rivalCard, shard);
  state.lastPlayerBid = playerEff;

  let outcome;
  if (playerEff > rivalEff) outcome = "player";
  else if (rivalEff > playerEff) outcome = "rival";
  else outcome = "tie";

  const result = { shard, playerCard, rivalCard, playerIndex, rivalIndex, playerEff, rivalEff, outcome };

  // The winner's bid card burns; the loser keeps theirs. A tie burns both
  // and the shard's value rolls into the next lot.
  if (outcome === "player") {
    state.playerHand.splice(playerIndex, 1);
    state.playerBank.push(shard);
  } else if (outcome === "rival") {
    state.rivalHand.splice(rivalIndex, 1);
    state.rivalBank.push(shard);
  } else {
    state.playerHand.splice(playerIndex, 1);
    state.rivalHand.splice(rivalIndex, 1);
    state.carry = Math.ceil(shard.value / 2);
  }
  state.playerScore = bankScore(state.playerBank);
  state.rivalScore = bankScore(state.rivalBank);
  state.log.push(result);

  result.playerScore = state.playerScore;
  result.rivalScore = state.rivalScore;
  return result;
}

/** Advance after the reveal animation. Returns "bid" or "over". */
export function advance(state) {
  refill(state);
  state.lot += 1;
  if (state.playerScore >= TARGET || state.rivalScore >= TARGET) {
    state.phase = "over";
    state.winner = state.playerScore >= state.rivalScore ? "player" : "rival";
    return "over";
  }
  if (state.lot >= state.shards.length || !state.playerHand.length || !state.rivalHand.length) {
    state.phase = "over";
    if (state.playerScore !== state.rivalScore) {
      state.winner = state.playerScore > state.rivalScore ? "player" : "rival";
    } else {
      // Dead heat: the deeper remaining hand takes the hall.
      const p = state.playerHand.reduce((s, c) => s + c.value, 0);
      const r = state.rivalHand.reduce((s, c) => s + c.value, 0);
      state.winner = p >= r ? "player" : "rival";
    }
    return "over";
  }
  state.shard = nextShard(state);
  state.phase = "bid";
  return "bid";
}
