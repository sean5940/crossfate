/**
 * `vi.mock` 팩토리가 쓰는 모듈 대체다(`server-only`·`next/font/local`·`next/headers`·저장소 홀더·jsdom 의 `sqliteD1`). 앞 증분 도우미를 다시 내보낸다.
 * 팩토리가 가볍게 불러오도록 다른 support 파일을 import 하지 않는다.
 */

export { drawStoreModule, holder, nextFontModule, nextHeadersModule, resetHolder, sqliteD1NodeOnlyModule } from "../../omikuji-draw-i5/support/modules";
