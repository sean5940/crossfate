const SCREEN_NO = { sang: "01", order: "02", jibang: "03", after: "04" } as const;

export type JesaPage = keyof typeof SCREEN_NO;

/** 화면 요소의 이름이다. 01은 상차림, 02는 순서, 03은 지방, 04는 49재와 삼우제 날짜다. */
export const jesaKey = (page: JesaPage, name: string): string => `ux.jesa.${SCREEN_NO[page]}.${name}`;
