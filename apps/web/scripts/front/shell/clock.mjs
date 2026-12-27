/**
 * 저장본을 뜨는 동안 앱이 보는 시계와 바깥 길을 바꾼다. 앱보다 먼저 읽혀야 모듈 맨 위에서 읽는 시각까지 바뀐다.
 * 바깥으로 나가는 요청은 적고 던진다. 그런 화면은 저장본에 싣지 않는다.
 */
const RealDate = Date;
const RealFormat = Intl.DateTimeFormat;

export const state = { now: RealDate.now(), touched: [], assets: null };

const now = () => state.now;
globalThis.Date = new Proxy(RealDate, {
  construct: (target, args, made) => Reflect.construct(target, args.length > 0 ? args : [now()], made === globalThis.Date ? target : made),
  // `Date()` 를 new 없이 부르는 코드도 같은 시각을 본다.
  apply: () => new RealDate(now()).toString(),
  get: (target, key) => (key === "now" ? now : Reflect.get(target, key)),
});

// 인자 없이 부르면 진짜 지금을 쓰는 두 자리다.
const formatToParts = RealFormat.prototype.formatToParts;
RealFormat.prototype.formatToParts = function (date) {
  return formatToParts.call(this, date ?? now());
};
const format = Object.getOwnPropertyDescriptor(RealFormat.prototype, "format");
Object.defineProperty(RealFormat.prototype, "format", {
  ...format,
  get() {
    const bound = format.get.call(this);
    return (date) => bound(date ?? now());
  },
});

globalThis.fetch = async (input, init) => {
  const request = new Request(input, init);
  const url = new URL(request.url);
  if (url.hostname === "crossfate.app" && request.method === "GET" && state.assets) return state.assets.fetch(request);
  state.touched.push(`fetch ${url.hostname}`);
  throw new Error("저장본을 뜨는 동안에는 바깥을 부르지 않는다");
};

/** 어떤 메서드를 불러도 적고 던지는 D1 이다. */
export const refusingDb = new Proxy(
  {},
  {
    get: (_target, name) => () => {
      state.touched.push(`db ${String(name)}`);
      throw new Error("저장본을 뜨는 동안에는 저장소를 읽지 않는다");
    },
  },
);
