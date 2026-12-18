// Decks for The Comet Auction: bid cards you spend, comet shards you win.
import { SUITS, SUIT_KEYS } from "./art.js";

const BID_NAMES = {
  comet: ["Ember Tail", "Gilded Streak", "Perihelion", "Tailwind", "Bright Wanderer", "Solar Skimmer", "Long Orbit", "Dust Crown", "Firebrand", "Sky Lance", "Grand Comet", "Heart of Halley", "The Returning One"],
  moon: ["Pale Crescent", "Tide Caller", "Crater Song", "Silver Horn", "Night Harbour", "Half-Lit Door", "Moon Ledger", "Quiet Zenith", "Lunar Bell", "Full Regalia", "Sea of Rains", "Moonmother", "The Watching Moon"],
  star: ["First Spark", "Violet Point", "Cluster Seed", "North Nail", "Star Stitch", "Amethyst Ray", "Seven Sisters", "Nova Kiss", "Crown Jewel", "Supernova", "Galaxy Heart", "Starforge", "The Fixed Star"],
  eclipse: ["Thin Shadow", "Red Rim", "Umbra Veil", "Corona Bite", "Dusk Ring", "Blood Halo", "Totality", "Shadow Crown", "Night at Noon", "Eclipse Throne", "Dark Sun", "World-Eater", "The Last Eclipse"],
};

const SHARD_NAMES = {
  comet: ["Comet Shard", "Tail Fragment", "Perihelion Gem", "Wanderer's Heart"],
  moon: ["Moon Shard", "Tide Pearl", "Crater Diamond", "Lunar Heart"],
  star: ["Star Shard", "Nova Splinter", "Amethyst Core", "Star Heart"],
  eclipse: ["Eclipse Shard", "Umbra Ruby", "Corona Opal", "Dark Heart"],
};

/** Deterministic RNG so seeded screenshots and replays match. */
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffle(deck, rng) {
  const out = deck.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A bidder's deck: values 1..13 across the four sky-suits, 18 cards. */
export function buildBidDeck(rng) {
  const cards = [];
  for (const suit of SUIT_KEYS) {
    for (let v = 1; v <= 13; v++) {
      if ((v + SUIT_KEYS.indexOf(suit)) % 3 === 0 && v < 11) continue; // thin the low end
      cards.push({ kind: "bid", suit, value: v, name: BID_NAMES[suit][v - 1] });
    }
  }
  return shuffle(cards, rng);
}

/** The lots: 16 comet shards, values 3..10; the last three are Grand Lots. */
export function buildShardDeck(rng) {
  const values = [3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 8, 8, 9, 10];
  const shards = values.map((value, i) => {
    const suit = SUIT_KEYS[i % 4];
    const tier = value >= 10 ? 3 : value >= 8 ? 2 : value >= 6 ? 1 : 0;
    return { kind: "shard", suit, value, name: SHARD_NAMES[suit][tier], grand: false };
  });
  const mixed = shuffle(shards, rng);
  mixed.slice(-3).forEach((s) => { s.grand = true; s.value += 3; });
  return mixed;
}

/** Effective bid: matching the shard's suit resonates for +2. */
export function effectiveBid(bidCard, shard) {
  return bidCard.value + (bidCard.suit === shard.suit ? 2 : 0);
}

export function suitLabel(suit) {
  return `${SUITS[suit].glyph} ${SUITS[suit].label}`;
}
