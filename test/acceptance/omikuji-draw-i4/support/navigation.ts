/**
 * `next/navigation` 대체와 이동 기록이다(앞 증분 계획 1절 「이동」). 앞 증분 도우미를 다시 내보낸다.
 * `vi.mock` 팩토리가 이 파일을 불러오므로 화면 컴포넌트에 닿는 도우미를 여기서 부르지 않는다.
 */

export { createEventLog, installNavigation, navigationModule, pushSpy, replaceSpy, resetNavigation, type EventLog, type NavigationHandle } from "../../omikuji-draw-i3/support/navigation";
