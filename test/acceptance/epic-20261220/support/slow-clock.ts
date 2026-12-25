/**
 * 화면의 시계를 실제보다 천천히 흐르게 한다. 파일 이름이 시험 꼴이 아니라 vitest 가 시험으로 줍지 않는다.
 *
 * CI 실행기는 산통 장면을 소프트웨어로 그린다. 한 프레임이 40~90ms 걸려 두 가지가 흔들렸다.
 * - 막대가 나오는 표지는 정한 시각 뒤 첫 프레임에 찍힌다. 소리를 제때 예약해도 프레임 하나만큼 벌어져 45ms 를 넘겼다.
 * - 장면을 받는 한도(6초)와 준비 구간 프레임 하한(24fps)을 못 지켜 제품이 뜻대로 정지 그림으로 물러섰다.
 *
 * 그래서 화면 안의 시계를 모두 같은 배율로 늦춘다. 화면이 보기에는 실행기가 `CLOCK_SCALE` 배 빨라진다.
 * 제품의 한도와 시험의 허용값(45ms)은 화면 시계로 그대로 잰다. 출력 지연을 빼먹거나 시각표를 잘못 옮긴 결함은
 * 화면 시계로도 같은 크기로 벌어져 그대로 잡힌다. 장면을 아예 못 그리는 결함도 물러서므로 잡힌다.
 * 실행기 속도로 물러서는 동작 자체는 시계를 늦추지 않는 TC-epic-20261220-004 ①② 가 본다.
 *
 * 늦추는 것은 `performance.now`·`performance.mark`·`requestAnimationFrame`·`setTimeout`·`setInterval`·`AudioContext.currentTime` 이다.
 * `Date` 와 CSS 애니메이션은 그대로 둔다. 시험이 화면 안의 일을 기다릴 때는 `pageMs` 로 늘린 시간을 쓴다.
 */

export const CLOCK_SCALE = 4;

/** 화면 시계로 `ms` 가 지나는 실제 시간(ms)이다. */
export const pageMs = (ms: number): number => ms * CLOCK_SCALE;

/** 다른 init script 보다 먼저 넣는다. 뒤에 넣는 탐침과 덮개가 늦춘 시계를 쓴다. */
export const SLOW_CLOCK_SCRIPT = `(() => {
  const SCALE = ${CLOCK_SCALE};
  const now = performance.now.bind(performance);
  performance.now = () => now() / SCALE;
  const mark = performance.mark.bind(performance);
  performance.mark = (name, options) =>
    mark(name, { ...options, startTime: options && options.startTime !== undefined ? options.startTime : performance.now() });
  const frame = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (callback) => frame((at) => callback(at / SCALE));
  for (const name of ["setTimeout", "setInterval"]) {
    const timer = window[name].bind(window);
    window[name] = (callback, ms, ...rest) => timer(callback, (Number(ms) || 0) * SCALE, ...rest);
  }
  const clock = window.BaseAudioContext && Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, "currentTime");
  if (clock && clock.get) {
    Object.defineProperty(BaseAudioContext.prototype, "currentTime", {
      ...clock,
      get() { return clock.get.call(this) / SCALE; },
    });
  }
})();`;
