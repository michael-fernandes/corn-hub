export interface SunTimes {
  sunrise: Date | null;
  sunset: Date | null;
}

function julianToDate(J: number): Date {
  return new Date((J - 2440587.5) * 86400 * 1000);
}

export function sunTimes(date: Date, lat: number, lon: number): SunTimes {
  const Y = date.getUTCFullYear();
  const M = date.getUTCMonth() + 1;
  const D = date.getUTCDate();
  const a = Math.floor((14 - M) / 12);
  const y = Y + 4800 - a;
  const m = M + 12 * a - 3;
  const JDN =
    D +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045;
  const n = JDN - 2451545.0 + 0.0008;
  const Jstar = n - lon / 360;
  const Mdeg = (357.5291 + 0.98560028 * Jstar) % 360;
  const Mrad = (Mdeg * Math.PI) / 180;
  const C = 1.9148 * Math.sin(Mrad) + 0.02 * Math.sin(2 * Mrad) + 0.0003 * Math.sin(3 * Mrad);
  const lambda = (Mdeg + C + 180 + 102.9372) % 360;
  const lambdaR = (lambda * Math.PI) / 180;
  const Jtransit =
    2451545.0 + Jstar + 0.0053 * Math.sin(Mrad) - 0.0069 * Math.sin(2 * lambdaR);
  const sinDec = Math.sin(lambdaR) * Math.sin((23.4397 * Math.PI) / 180);
  const dec = Math.asin(sinDec);
  const latR = (lat * Math.PI) / 180;
  const cosH =
    (Math.sin((-0.83 * Math.PI) / 180) - Math.sin(latR) * Math.sin(dec)) /
    (Math.cos(latR) * Math.cos(dec));
  if (cosH > 1 || cosH < -1) return { sunrise: null, sunset: null };
  const H = (Math.acos(cosH) * 180) / Math.PI;
  const Jrise = Jtransit - H / 360;
  const Jset = Jtransit + H / 360;
  return { sunrise: julianToDate(Jrise), sunset: julianToDate(Jset) };
}
