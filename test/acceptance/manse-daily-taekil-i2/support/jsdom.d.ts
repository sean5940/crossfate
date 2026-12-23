/** 저장소에 `@types/jsdom` 이 없어 시험 파일의 타입을 확인할 때만 쓰는 선언이다. 시험이 쓰는 만큼만 적는다. */
declare module "jsdom" {
  export class JSDOM {
    constructor(html?: string, options?: { url?: string; contentType?: string });
    readonly window: Window & typeof globalThis;
  }
}
