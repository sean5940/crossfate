/** 윷놀이 쪽의 글이다. 서버에서만 부르고 던지는 화면에는 쓰는 글만 넘긴다. */
import ko from "./ko.json";

export type YutCopy = typeof ko;

export const YUT_COPY: YutCopy = ko;
