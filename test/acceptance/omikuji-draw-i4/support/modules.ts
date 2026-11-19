/**
 * `vi.mock` 에 넘길 모듈 대역 팩토리다. 앞 증분 계획 1절의 `server-only`·`next/font/local`·`next/headers`·저장소 홀더 대체를 그대로 쓴다.
 * 홀더(`holder`)는 앞 증분 도우미와 같은 객체라서 어느 쪽에서 넣어도 `getDrawStore` 대체가 같은 세계를 낸다.
 *
 * node 시험 파일 머리:
 *
 *   vi.mock("server-only", () => ({}));
 *   vi.mock("@/node_modules/server-only/index.js", () => ({}));
 *   vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
 *   vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
 *   vi.mock("@/server/omikuji/draw-store", async (importOriginal) => (await import("./support/modules")).drawStoreModule(await importOriginal<object>()));
 *
 * jsdom 시험 파일은 `@/lib/__tests__/sqliteD1` 을 `sqliteD1NodeOnlyModule` 로, `next/navigation` 을 `./support/navigation` 의 `navigationModule` 로 더 바꾼다.
 */

export { drawStoreModule, holder, nextFontModule, nextHeadersModule, resetHolder, sqliteD1NodeOnlyModule } from "../../omikuji-draw-i3/support/modules";
