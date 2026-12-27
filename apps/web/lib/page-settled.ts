/**
 * 문서를 다 받고 브라우저가 한가해진 때를 알린다. 첫 화면을 그리는 일과 다투지 않을 뒷일을 이때 시작한다.
 * 한 번 참이 되면 문서를 떠날 때까지 참이다. 화면 안에서 옮겨 다녀도 다시 기다리지 않는다.
 */
import { CONTENT_CRAWLER_UA_PATTERN } from "./content-crawler";

/** 한가한 때를 알려 주지 않는 브라우저(사파리)가 대신 기다리는 시간이다. */
const QUIET_MS = 300;

/** 화면이 계속 바빠도 이만큼 지나면 시작한다. */
const LATEST_MS = 3000;

let settled = false;
let waiting = false;
const listeners = new Set<() => void>();

export const isPageSettled = (): boolean => settled;

/** 검색 로봇이 주소를 헛되이 더 읽지 않게 하고 데이터를 아끼는 사람의 뜻을 따른다. 이때는 끝까지 알리지 않는다. */
function skipsExtraWork(): boolean {
  const { userAgent, connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return connection?.saveData === true || CONTENT_CRAWLER_UA_PATTERN.test(userAgent);
}

function settle(): void {
  settled = true;
  for (const listener of listeners) listener();
}

function whenIdle(): void {
  if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(settle, { timeout: LATEST_MS });
  else setTimeout(settle, QUIET_MS);
}

/** `useSyncExternalStore` 의 첫 인자 꼴이다. */
export function onPageSettled(listener: () => void): () => void {
  listeners.add(listener);
  if (!waiting && !skipsExtraWork()) {
    waiting = true;
    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });
  }
  return () => listeners.delete(listener);
}
