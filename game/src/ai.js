// The three Collectors. Each reads your visible hand and bids with a readable habit
// you can counter: the gambler overpays, the ledger never does, the mirror copies you.
import { effectiveBid } from "./cards.js";

export const COLLECTORS = [
  {
    id: "vesper", name: "Vesper the Gambler", difficulty: "★ WARM-UP",
    trait: "Falls in love with every lot. Overbids early, starves late — let her win the cheap shards.",
  },
  {
    id: "ledger", name: "Mother Ledger", difficulty: "★★ SHREWD",
    trait: "Prices every shard to the coin. Never overpays — beat her by one, or make her pay full.",
  },
  {
    id: "mirror", name: "The Mirror", difficulty: "★★★ MASTER",
    trait: "Bids one above whatever you showed last lot. Feed it a lie, then strike.",
  },
];

/**
 * Choose the collector's bid index from its hand.
 * state: { shard, rivalHand, playerHand, rivalScore, playerScore, target, lastPlayerBid, lotsLeft }
 */
export function chooseBid(collector, state, rng) {
  const { shard, rivalHand, playerHand, rivalScore, playerScore, target, lastPlayerBid } = state;
  const scored = rivalHand.map((card, i) => ({ i, card, eff: effectiveBid(card, shard) }));
  const byEff = scored.slice().sort((a, b) => a.eff - b.eff);
  const cheapest = byEff[0];
  const dearest = byEff[byEff.length - 1];
  const playerBest = Math.max(...playerHand.map((c) => effectiveBid(c, shard)), 0);
  const mustWin = rivalScore + shard.value >= target || playerScore + shard.value >= target;
  const richLot = shard.value >= 8 || shard.grand;

  if (collector.id === "vesper") {
    // Loves the lot: bids high, higher still on rich lots; occasionally dumps a dud.
    if (!richLot && rng() < 0.3) return cheapest.i;
    const aim = Math.min(playerBest + (rng() < 0.5 ? 2 : -1), shard.value + 3);
    const pick = byEff.find((s) => s.eff >= aim) || dearest;
    return pick.i;
  }

  if (collector.id === "ledger") {
    // Fair price: a shard is worth bidding up to roughly its value; concede cheap lots
    // with the cheapest card, contest rich ones at value+2, all-in when the game is on it.
    if (mustWin) {
      const pick = byEff.find((s) => s.eff > playerBest) || dearest;
      return pick.i;
    }
    const fair = shard.value + (richLot ? 4 : 2);
    const affordable = byEff.filter((s) => s.eff <= fair);
    if (!affordable.length || shard.value <= 3) return cheapest.i;
    return affordable[affordable.length - 1].i;
  }

  // The Mirror: shadows your last shown bid, +1. First lot it probes the middle.
  const shadow = lastPlayerBid == null ? Math.ceil(playerBest / 2) : lastPlayerBid + 1;
  const aim = mustWin ? playerBest + 1 : Math.max(shadow, richLot ? shard.value : 0);
  const pick = byEff.find((s) => s.eff >= aim) || dearest;
  if (!mustWin && pick.eff > shard.value + 5 && shard.value <= 5) return cheapest.i;
  return pick.i;
}
