/**
 * 화면 문구를 일부러 길게 늘려 넘침을 보는 시험 판의 순수 모듈이다(ADR-0078 2.4).
 * `build:stretch` 만 이 환경 변수를 넘긴다. 운영 빌드에는 들어가지 않는다.
 */
export const TEXT_STRETCH_ENV = "CF_TEXT_STRETCH" as const;

/** 값을 끼울 자리 `{name}` 와 HTML 태그다. 되풀이하면 화면이 깨지므로 이어 붙일 글에서 뺀다. */
const TOKEN = /\{[^{}]*\}|<[^<>]*>/g;

/** 원문 뒤에 원문 앞부분을 이어 붙여 `factor` 배 길이로 만든다. */
function stretchText(text: string, factor: number): string {
  const plain = text.replace(TOKEN, "");
  if (plain.trim() === "") return text;
  const extra = Math.ceil(text.length * factor) - text.length;
  return text + plain.repeat(Math.ceil(extra / plain.length)).slice(0, extra);
}

/** 문구마다 글자 수를 `factor` 배로 늘린 사본을 낸다. 열쇠와 글자가 아닌 값은 그대로다. */
export function stretchMessages<T>(messages: T, factor: number): T {
  if (factor <= 1) return messages;
  const walk = (value: unknown): unknown => {
    if (typeof value === "string") return stretchText(value, factor);
    if (Array.isArray(value)) return value.map(walk);
    if (typeof value !== "object" || value === null) return value;
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, walk(child)]));
  };
  return walk(messages) as T;
}

/** 환경 변수에서 배수를 읽는다. 없거나 꼴이 틀리거나 1 보다 작으면 1 이다. */
export function textStretchFactor(env: Record<string, string | undefined>): number {
  const raw = env[TEXT_STRETCH_ENV] ?? "";
  return /^\d+(?:\.\d+)?$/.test(raw) ? Math.max(1, Number(raw)) : 1;
}

/** Next 가 빌드 때 글자 그대로의 `process.env.CF_TEXT_STRETCH` 만 값으로 바꿔 넣어 이름을 풀어 적는다. */
const BUILD_FACTOR = textStretchFactor({ [TEXT_STRETCH_ENV]: process.env.CF_TEXT_STRETCH });

/** 문구를 불러오는 자리가 부른다. 시험 판이 아니면 받은 객체를 그대로 돌려준다. */
export function screenMessages<T>(messages: T): T {
  return stretchMessages(messages, BUILD_FACTOR);
}
