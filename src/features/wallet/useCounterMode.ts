import { useState } from 'react';

import type { Posture } from './posture';

/**
 * "Counter mode": when the phone stands half open on a shop counter, offer
 * to show the pay QR to the customer. Leaving tabletop closes it, so the
 * QR is never left open in a pocket.
 */
export function useCounterMode(posture: Posture) {
  const [open, setOpen] = useState(false);
  const [lastPosture, setLastPosture] = useState(posture);

  if (posture !== lastPosture) {
    setLastPosture(posture);
    if (posture !== 'tabletop' && open) setOpen(false);
  }

  return {
    available: posture === 'tabletop',
    open: open && posture === 'tabletop',
    show: () => setOpen(true),
    close: () => setOpen(false),
  };
}
