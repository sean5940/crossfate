/** 새 첫 화면이 `home_view` 에 실을 판 이름이다(ADR-0078 6절). 지금 첫 화면은 아직 `dashboard` 를 보낸다. */
export const HOME_LAYOUT = "jogakbo" as const;

export type HomeLayout = "dashboard" | "jogakbo";
