export function rateAtElev(elev: number, rateSea: number): number {
  if (elev <= 8000) return rateSea;
  const reduction = (0.1 * (elev - 8000)) / 1000;
  return Math.max(50, rateSea * (1 - reduction));
}

export function ascentHours(th: number, top: number, rateSea: number): number {
  let total = 0;
  const step = 500;
  for (let e = th; e < top; e += step) {
    const mid = e + step / 2;
    total += step / rateAtElev(mid, rateSea);
  }
  return total * 1.15;
}
