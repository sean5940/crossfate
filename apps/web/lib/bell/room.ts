/** 여럿이 치는 종을 서버와 주고받는 자리다. 브라우저에서 쓴다. 실패는 던지지 않고 값으로 알린다. */

const JSON_POST = { method: "POST", headers: { "content-type": "application/json" } } as const;

/** 답을 이만큼 기다려도 오지 않으면 실패로 본다. 더 줄이면 늦게 걸린 소원지를 실패로 보고 한 장 더 거는 일이 는다. */
export const BELL_WAIT_MS = 15_000;

/** 다시 물을 때까지의 시간(ms)이다. 변화가 없을수록 뜸하게 묻되 멈추지는 않는다. 켜 둔 채 0시를 기다리는 사람이 있다. */
export function roomPollDelay(idleMs: number): number {
  if (idleMs < 60_000) return 5_000;
  return idleMs < 300_000 ? 20_000 : 60_000;
}

async function ask(url: string, init?: RequestInit): Promise<Record<string, unknown> | null> {
  try {
    const response = await fetch(url, { ...init, signal: AbortSignal.timeout(BELL_WAIT_MS) });
    return response.ok ? ((await response.json()) as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** 새 종의 아이디다. 여럿이 치는 종을 아직 열지 않았거나(503) 한 시간 몫을 다 썼거나(429) 실패하면 null 이다. */
export async function createRoom(goal: number, strikes: number): Promise<string | null> {
  const made = await ask("/api/bell", { ...JSON_POST, body: JSON.stringify({ goal, strikes }) });
  return typeof made?.id === "string" ? made.id : null;
}

export async function readRoom(id: string): Promise<number | null> {
  const room = await ask(`/api/bell/${id}`);
  return typeof room?.strikes === "number" ? room.strikes : null;
}

/** `rung` 이 거짓이면 이미 다 찬 종이다. */
export async function strikeRoom(id: string): Promise<{ strikes: number; rung: boolean } | null> {
  const struck = await ask(`/api/bell/${id}/strike`, { ...JSON_POST, body: "{}" });
  return typeof struck?.strikes === "number" ? { strikes: struck.strikes, rung: struck.rung === true } : null;
}

/** 이 종에 내가 친 횟수다. 브라우저에만 남아 지우면 더 칠 수 있다. */
export function readMine(id: string): number {
  return savedNumber(`bell:mine:${id}`) ?? 0;
}

export function writeMine(id: string, n: number): void {
  writeNumber(`bell:mine:${id}`, n);
}

/** 브라우저 저장소의 0 이상 정수다. 남긴 것이 없거나 읽지 못하면 null 이다. */
export function savedNumber(key: string): number | null {
  try {
    const saved = globalThis.localStorage?.getItem(key) ?? null;
    if (saved === null) return null;
    const n = Number(saved);
    return Number.isInteger(n) && n > 0 ? n : 0;
  } catch {
    return null;
  }
}

export function writeNumber(key: string, n: number): void {
  try {
    globalThis.localStorage?.setItem(key, String(n));
  } catch {
    // 남기지 못하면 이번 방문 동안만 센다.
  }
}
