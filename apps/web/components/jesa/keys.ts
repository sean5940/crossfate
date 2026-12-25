/** 화면 요소의 이름이다. 01은 상차림, 02는 순서, 03은 지방이다. */
const NUMBER = { sang: "01", order: "02", jibang: "03" } as const;

export type JesaPage = keyof typeof NUMBER;

export const jesaKey = (page: JesaPage, name: string): string => `ux.jesa.${NUMBER[page]}.${name}`;
