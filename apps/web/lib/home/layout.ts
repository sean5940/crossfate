/** 첫 화면이 `home_view` 에 싣는 판 이름이다(ADR-0078 6절). 이전 첫 화면은 `dashboard` 를 보냈다. */
export const HOME_LAYOUT = "jogakbo" as const;

export type HomeLayout = "dashboard" | "jogakbo";
