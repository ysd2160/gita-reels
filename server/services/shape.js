/** Where the narrator chants a verse: always none (shlok / chant is switched OFF: videos are stories only) */
export function getShloks(_script) {
  return [];
}

// The one template shows ONLY the caption: no hook text, no shlok card, no CTA card, no progress bar, no grain, no dust.
// Keep in sync with DEFAULT_LAYOUT in src/remotion/Reel.tsx.
export const DEFAULT_LAYOUT = {
  short: { hookY: 0.2, capY: 0.83, shlokY: 0.42, ctaY: 0.82, hookSize: 1, capSize: 1, showHook: false, showCaptions: true, showShlok: false, showCta: false, showProgress: false, showGrain: false, showDust: true, showHeadings: true, voiceVolume: 1 },
  long: { hookY: 0.45, capY: 0.86, shlokY: 0.4, ctaY: 0.5, hookSize: 1, capSize: 1, showHook: false, showCaptions: true, showShlok: false, showCta: false, showProgress: false, showGrain: false, showDust: true, showHeadings: true, voiceVolume: 1 },
};
