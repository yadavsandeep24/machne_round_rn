import { useState } from 'react';

import type { Posture } from './posture';

/**
 * Masks the balance when the device folds shut. Unfolding never reveals it
 * again on its own: the user has to tap "Show". This is an effect of the
 * hinge, not a layout decision, which is how Expo says hinge state should
 * be used.
 *
 * It reacts to a change of `posture` with the "store the previous value in
 * state" pattern from the React docs instead of a setState-in-useEffect,
 * so there is no extra render with stale (revealed) data.
 */
export function useFoldPrivacy(posture: Posture) {
  const [masked, setMasked] = useState(true);
  const [lastPosture, setLastPosture] = useState(posture);
  const [autoMasks, setAutoMasks] = useState(0);

  if (posture !== lastPosture) {
    setLastPosture(posture);
    if (posture === 'closed' && !masked) {
      setMasked(true);
      setAutoMasks((n) => n + 1);
    }
  }

  return {
    masked,
    autoMasks,
    reveal: () => setMasked(false),
    hide: () => setMasked(true),
  };
}
