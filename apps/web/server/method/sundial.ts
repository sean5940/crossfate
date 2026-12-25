/**
 * 앙부일구 그림의 좌표다. 반구 가운데에 뜬 바늘 끝의 그림자가 어디에 떨어지는지를 서울의 위도로 계산한다.
 * 위에서 내려다본 그림이라 위가 북쪽, 오른쪽이 동쪽이다. 해가 서쪽으로 갈수록 그림자는 오른쪽으로 간다.
 * 서버와 브라우저가 같은 글자를 내도록 좌표는 소수 한 자리로 고정한다.
 */
const RAD = Math.PI / 180;
const LATITUDE = 37.5665 * RAD;
const OBLIQUITY = 23.44 * RAD;

interface Dial {
  cx: number;
  cy: number;
  radius: number;
}

/** 시각 1분에 해가 0.25도 움직인다. 정오가 0도다. */
const hourAngle = (minutes: number) => (minutes / 4 - 180) * RAD;

/** 황도에서 `longitude` 도에 있는 해의 적위(라디안)다. */
const declination = (longitude: number) => Math.asin(Math.sin(OBLIQUITY) * Math.sin(longitude * RAD));

/** 해가 지평선 아래면 그림자가 없어 null 이다. */
function shadow(angle: number, decl: number, { cx, cy, radius }: Dial): string | null {
  const up = Math.sin(LATITUDE) * Math.sin(decl) + Math.cos(LATITUDE) * Math.cos(decl) * Math.cos(angle);
  if (up < 0) return null;
  const east = Math.cos(decl) * Math.sin(angle);
  const north = Math.sin(LATITUDE) * Math.cos(decl) * Math.cos(angle) - Math.cos(LATITUDE) * Math.sin(decl);
  return `${(cx + radius * east).toFixed(1)} ${(cy - radius * north).toFixed(1)}`;
}

function pathOf(points: readonly (string | null)[]): string {
  return `M${points.filter((point) => point !== null).join("L")}`;
}

const steps = (from: number, to: number, count: number) =>
  Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);

export interface SundialPaths {
  /** 두 시간마다 긋는 시각선이다. */
  hours: readonly string[];
  /** 절기마다 그림자 끝이 지나는 선이다. 동지부터 하지까지 열세 줄이다. */
  terms: readonly string[];
  /** 바늘이 꽂힌 자리다. */
  foot: { x: string; y: string };
}

export function sundialPaths(dial: Dial): SundialPaths {
  const [low, high] = [declination(270), declination(90)];
  return {
    hours: [7, 9, 11, 13, 15, 17].map((hour) => pathOf(steps(low, high, 24).map((decl) => shadow(hourAngle(hour * 60), decl, dial)))),
    terms: steps(-90, 90, 12).map((longitude) => pathOf(steps(5 * 60, 19 * 60, 56).map((minutes) => shadow(hourAngle(minutes), declination(longitude), dial)))),
    foot: { x: dial.cx.toFixed(1), y: (dial.cy + dial.radius * Math.cos(LATITUDE)).toFixed(1) },
  };
}

/** 바늘이 드리운 그림자다. 꽂힌 자리에서 시작해 바늘 끝의 그림자에서 끝난다. `end` 는 그 끝점이다. */
export function sundialShadow(dial: Dial, minutes: number, sunLongitude: number): { path: string; end: { x: number; y: number } } {
  const angle = hourAngle(minutes);
  const decl = declination(sunLongitude);
  // 바늘은 하늘의 북극을 가리켜서 바늘 위 점들의 그림자는 모두 같은 시각선 위에 있다.
  const points = steps(Math.PI / 2, decl, 24).map((at) => {
    const east = Math.cos(at) * Math.sin(angle);
    const north = Math.sin(LATITUDE) * Math.cos(at) * Math.cos(angle) - Math.cos(LATITUDE) * Math.sin(at);
    return { x: Number((dial.cx + dial.radius * east).toFixed(1)), y: Number((dial.cy - dial.radius * north).toFixed(1)) };
  });
  const end = points[points.length - 1] ?? { x: dial.cx, y: dial.cy };
  return { path: `M${points.map(({ x, y }) => `${x} ${y}`).join("L")}`, end };
}

/** 시 이름을 적는 자리다. 그 시의 가운데 시각선이 뻗어 닿는 테두리 위다. `out` 은 반구 가장자리에서 바깥으로 나간 거리다. */
export function sundialLabel({ cx, cy, radius }: Dial, hour: number, out: number): { x: string; y: string } {
  const angle = hourAngle(hour * 60);
  const decl = declination(270);
  const east = Math.cos(decl) * Math.sin(angle);
  const north = Math.sin(LATITUDE) * Math.cos(decl) * Math.cos(angle) - Math.cos(LATITUDE) * Math.sin(decl);
  const reach = (radius + out) / Math.hypot(east, north);
  return { x: (cx + reach * east).toFixed(1), y: (cy - reach * north).toFixed(1) };
}
