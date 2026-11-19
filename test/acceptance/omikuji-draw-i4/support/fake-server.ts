/**
 * widget TC 의 가짜 서버다(앞 증분 계획 1절 「가짜 서버」). 앞 증분 도우미를 다시 내보낸다.
 * 받은 요청은 `requests` 에 `{ method, path, bodyText }` 로 쌓이고 `net` 을 `hold` 로 두면 `release()` 까지 응답을 보류한다.
 * 시험은 `afterEach` 에서 `resetWidgetWorld()` 로 걷는다.
 */

export { fakeServer, resetFakeServers, type FakeServer, type NetState, type RecordedRequest } from "../../omikuji-draw-i3/support/fake-server";
