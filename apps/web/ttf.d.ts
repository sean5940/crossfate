/** 빌드에서는 바이트다(`next.config.ts` 의 `turbopack.rules`). vitest 는 파일 주소 문자열을 준다. */
declare module "*.ttf" {
  const font: Uint8Array | string;
  export default font;
}
