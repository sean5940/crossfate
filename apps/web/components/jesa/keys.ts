const SCREEN_NO = { sang: "01", order: "02", after: "04" } as const;

export type JesaPage = keyof typeof SCREEN_NO;

/** 화면 요소의 이름이다. 01은 상차림, 02는 순서, 04는 49재와 삼우제 날짜다. 03은 지방 쪽의 자리로 비워 둔다. */
export const jesaKey = (page: JesaPage, name: string): string => `ux.jesa.${SCREEN_NO[page]}.${name}`;
