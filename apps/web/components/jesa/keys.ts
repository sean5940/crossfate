/** 화면 요소의 이름이다. 01은 상차림, 02는 순서다. */
export const jesaKey = (page: "sang" | "order", name: string): string => `ux.jesa.${page === "sang" ? "01" : "02"}.${name}`;
