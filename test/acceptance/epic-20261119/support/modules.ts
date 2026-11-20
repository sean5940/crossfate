/**
 * `vi.mock` 팩토리가 쓰는 모듈 대체다. 앞 증분(i5) 도우미를 다시 내보내고 `server-only` 대체를 더한다.
 * 팩토리가 가볍게 불러오도록 다른 support 파일을 import 하지 않는다.
 *
 * node 시험 파일 머리:
 *
 *   vi.mock("server-only", async () => (await import("./support/modules")).serverOnlyModule);
 *   vi.mock("@/node_modules/server-only/index.js", async () => (await import("./support/modules")).serverOnlyModule);
 */

export { drawStoreModule, holder, nextFontModule, nextHeadersModule, resetHolder, sqliteD1NodeOnlyModule } from "../../omikuji-draw-i5/support/modules";

/** `server-only` 는 서버 밖에서 import 하면 던지므로 빈 모듈로 바꾼다. */
export const serverOnlyModule = {};
