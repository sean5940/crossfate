import type { NextConfig } from "next";

import { defaultLocaleRewrites } from "./i18n/config";

const nextConfig: NextConfig = {
  /**
   * 한국어는 접두어 없는 주소를 그대로 쓴다. 페이지는 app/[locale] 아래에
   * 있으므로 /result/abc 를 안쪽에서 /ko/result/abc 로 돌린다. 미들웨어를
   * 쓰지 않아 요청마다 도는 코드가 없다.
   */
  async rewrites() {
    return { beforeFiles: [], afterFiles: defaultLocaleRewrites(), fallback: [] };
  },

  /**
   * www 나 예전 workers.dev 주소로 들어오면 본 주소로 넘긴다. 이미 퍼진 링크는
   * 살리면서 같은 화면이 두 주소로 검색되지 않게 한다.
   */
  async redirects() {
    return ["www.crossfate.app", "crossfate.green5940.workers.dev"].map((host) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value: host }],
      destination: "https://crossfate.app/:path*",
      permanent: true,
    }));
  },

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
