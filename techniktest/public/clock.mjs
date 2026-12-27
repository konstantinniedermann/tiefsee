// Misst, wie lange die Rückkehr dauert: ab Entsperren oder Netz, sonst ab dem letzten Verbindungsversuch.
export function returnClock() {
  let from = null, fixed = false;
  return {
    resumed(now) { from = now; fixed = true; },
    attempt(now) { if (!fixed) from = now; },
    back(now) {
      if (from === null) return null;
      const ms = now - from;
      from = null; fixed = false;
      return ms;
    },
  };
}
