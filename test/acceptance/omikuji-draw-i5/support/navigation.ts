/**
 * `next/navigation` 대체와 이동 기록이다(앞 증분 계획 1절 「이동」). 앞 증분 도우미를 다시 내보낸다.
 * `vi.mock` 팩토리는 이 가벼운 파일에서 불러온다. `browser.ts` 를 부르면 팩토리가 자기 자신을 기다려 멈춘다.
 */

export { createEventLog, installNavigation, navigationModule, pushSpy, replaceSpy, resetNavigation, type EventLog, type NavigationHandle } from "../../omikuji-draw-i4/support/navigation";
