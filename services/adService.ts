// Powered by OnSpace.AI
// Mocked Monetag ad layer. Real Monetag Smart Tags are web-only; in the native
// app these calls simulate the interstitial / onClick popunder execution cleanly
// before launching a stream, without blocking navigation.

let lastAdAt = 0;
const MIN_GAP_MS = 4000;

export const adService = {
  // Fired right before a stream opens (Monetag OnClick / Interstitial slot).
  async triggerStreamAd(): Promise<void> {
    const now = Date.now();
    if (now - lastAdAt < MIN_GAP_MS) return; // frequency cap
    lastAdAt = now;
    // Simulated ad serve latency. Real impl injects the Monetag tag here.
    await new Promise((resolve) => setTimeout(resolve, 450));
  },

  // Identifier used to wire a Monetag Banner Smart Tag slot in production.
  bannerSlotId(placement: 'home-top' | 'streams-bottom' | 'match-detail'): string {
    return `monetag-banner-${placement}`;
  },
};
