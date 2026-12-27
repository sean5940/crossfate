/**
 * 한 사람이 모두의 몫을 다 쓰지 못하게 접속 주소마다 1분에 60번까지만 받는다(Cloudflare Rate Limiting 바인딩 `BELL_GUARD`).
 * 통신사 주소 하나를 여럿이 나눠 쓰므로 새해 0시에 함께 걸어도 막히지 않게 넉넉히 둔다.
 *
 * 같이 빌기는 종이 한 장마다 1분에 5번까지로 한 번 더 센다(`PRAY_GUARD`). 한 사람이 한 장의 횟수만 부풀리지 못하게 한다.
 *
 * 접속 주소는 바인딩에 세는 열쇠로만 넘긴다. DB·로그·응답 어디에도 남기지 않는다.
 * 이 화면은 누가 쳤고 누가 걸었는지 저장하지 않는다고 말하기 때문이다. 그래서 여기서는 오류도 내용 없이 알린다.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";

/** 쓰는 자리마다 따로 센다. */
export type GuardedAction = "wish" | "room" | "wish_order" | "wish_confirm" | "pray" | "report";

export interface RateLimiter {
  limit(input: { key: string }): Promise<{ success: boolean }>;
}

/** Worker 밖(로컬 `next dev`·시험)에는 바인딩이 없다. */
function binding(name: "BELL_GUARD" | "PRAY_GUARD"): RateLimiter | null {
  try {
    return (getCloudflareContext().env as Partial<Record<typeof name, RateLimiter>>)[name] ?? null;
  } catch {
    return null;
  }
}

/** IPv6 는 한 집이 뒤 네 묶음을 마음대로 바꿀 수 있어 앞 네 묶음(/64)만 쓴다. IPv4 는 그대로 쓴다. */
export function visitorNetwork(address: string): string {
  if (!address.includes(":")) return address;
  const [head = "", tail] = address.toLowerCase().split("::");
  const left = head === "" ? [] : head.split(":");
  const right = tail === undefined || tail === "" ? [] : tail.split(":");
  // `::ffff:1.2.3.4` 는 IPv4 를 IPv6 로 적은 것이다.
  const last = right.at(-1) ?? "";
  if (last.includes(".")) return last;
  const gap = tail === undefined ? 0 : Math.max(0, 8 - left.length - right.length);
  const groups = [...left, ...Array.from({ length: gap }, () => "0"), ...right];
  return groups
    .slice(0, 4)
    .map((group) => group.replace(/^0+(?=.)/, ""))
    .join(":");
}

/** 바인딩이나 접속 주소가 없거나 바인딩이 실패하면 통과시킨다. 막는 장치가 고장 나도 종과 줄은 된다. */
export function tooMany(request: Request, action: GuardedAction, limiter = binding("BELL_GUARD")): Promise<boolean> {
  return isOver(request, limiter, (network) => `${action}:${network}`);
}

/** 종이 한 장에 너무 자주 비는가. `paper` 는 줄의 번호나 링크의 열쇠다. */
export function praysTooOften(request: Request, paper: string, limiter = binding("PRAY_GUARD")): Promise<boolean> {
  return isOver(request, limiter, (network) => `pray:${network}:${paper}`);
}

async function isOver(request: Request, limiter: RateLimiter | null, keyOf: (network: string) => string): Promise<boolean> {
  const address = request.headers.get("cf-connecting-ip");
  if (limiter === null || address === null) return false;
  try {
    return !(await limiter.limit({ key: keyOf(visitorNetwork(address)) })).success;
  } catch {
    console.warn("[bell] 요청 수를 세지 못해 통과시켰습니다");
    return false;
  }
}
