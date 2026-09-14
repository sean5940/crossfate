import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * 워크스페이스 패키지는 빌드 산출물 없이 TypeScript 소스를 그대로
   * 내보낸다. 빌드 단계를 하나 없애는 대신 Next가 직접 트랜스파일하게 한다.
   */
  transpilePackages: [
    "@crossfate/engines",
    "@crossfate/axes",
    "@crossfate/match",
    "@crossfate/narrate",
  ],

  /**
   * 파일 저장소가 쓰는 .data 는 어느 경로의 결과물에도 넣지 않는다.
   *
   * 테스트하며 넣은 생년월일이 들어 있다. lib/db/file.ts 에서 추적을 막아
   * 두었지만, 나중에 다른 코드가 이 폴더를 읽게 되더라도 결과물에 실리지
   * 않도록 설정에서 한 번 더 막는다.
   */
  outputFileTracingExcludes: {
    "/*": ["./.data/**/*"],
  },
};

export default nextConfig;
