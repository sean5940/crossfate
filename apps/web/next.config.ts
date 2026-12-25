import type { NextConfig } from "next";

import { defaultLocaleRewrites, enabledLocalesBuildEnv } from "./i18n/config";
import { calendarRedirects } from "./lib/calendar/redirects";
import { TEXT_STRETCH_ENV } from "./lib/i18n/stretch";
import { guideRedirectsForConfig } from "./server/guides/guide-redirects";
import { santongRedirects } from "./server/omikuji/santong-redirects";
import { checkoutRedirectRewrites } from "./server/paid-sale/checkout-redirect";
import { isFreeOpen } from "./server/paid-sale/free-open";
import { isIndexingReleased } from "./server/seo/release";

/**
 * 문구를 늘린 시험 판(`build:stretch`)의 배수다. 이 값이 있을 때만 산출 디렉토리를 `.next-stretch` 로 나눠
 * 운영 빌드의 `.next` 를 덮지 않는다. `next start` 로 시험 판을 띄울 때도 같은 값을 넘겨야 그 디렉토리를 읽는다.
 * Next 는 산출 디렉토리의 타입 경로를 tsconfig 에 써 넣으므로 tsconfig 도 따로 둔다.
 */
const textStretch = process.env[TEXT_STRETCH_ENV];

const nextConfig: NextConfig = {
  ...(textStretch ? { distDir: ".next-stretch", typescript: { tsconfigPath: "tsconfig.stretch.json" } } : {}),

  /**
   * 켜진 언어 환경값을 빌드 때 번들에 박는다. 운영은 Workers 라 빌드 셸의 환경
   * 변수가 런타임 process.env 에 없다. 값이 잘못되면 여기서 던져 빌드가 멈춘다.
   */
  env: {
    ...enabledLocalesBuildEnv(),
    SEO_GEO_AEO_INDEXING: isIndexingReleased() ? "on" : "off",
    GA4_MEASUREMENT_ID: process.env.GA4_MEASUREMENT_ID ?? "",
    ...(textStretch ? { [TEXT_STRETCH_ENV]: textStretch } : {}),
  },

  /**
   * 한국어는 접두어 없는 주소를 그대로 쓴다. 페이지는 app/[locale] 아래에
   * 있으므로 /result/abc 를 안쪽에서 /ko/result/abc 로 돌린다. 미들웨어를
   * 쓰지 않아 요청마다 도는 코드가 없다.
   */
  async rewrites() {
    // 무료 열기 동안 결제 화면 주소는 렌더 전에 307 라우트 핸들러로 간다(ADR-0069 2.8).
    // 결제 화면 page 는 loading.tsx 아래라 page 안에서 redirect() 를 부르면 200 으로 흘러 나간다.
    const beforeFiles = isFreeOpen() ? checkoutRedirectRewrites() : [];
    return { beforeFiles, afterFiles: defaultLocaleRewrites(), fallback: [] };
  },

  experimental: {
    /**
     * 라우터가 본 주소의 꼴로 다른 화면의 구조를 짐작하는 기능을 끈다. /ko 를 본 뒤 /type·/guides 도 [locale]
     * 화면으로 짐작하는데 위 rewrites 때문에 실제 화면은 /ko/type 이라, 미리 받기를 끝없이 되풀이한다(Next 16.3.4).
     */
    optimisticRouting: false,
  },

  /**
   * www 나 예전 workers.dev 주소로 들어오면 본 주소로 넘긴다. 이미 퍼진 링크는
   * 살리면서 같은 화면이 두 주소로 검색되지 않게 한다.
   *
   * 호스트 값은 정규식이라 앞뒤를 묶는다. 묶지 않으면 버전 미리보기 주소
   * (<버전>-crossfate.green5940.workers.dev)까지 걸린다. 첫 화면은 규칙을 따로
   * 둔다. `/:path*` 하나로 받으면 빈 경로가 치환되지 않고 `/:path*` 가 글자
   * 그대로 목적지에 남았다.
   *
   * 사이트맵·robots.txt·llms.txt 는 어느 호스트에서도 그 자리에서 응답한다.
   * 이동 규칙의 source 가 이 셋에 맞으면 안 되므로 rewrite 와 같은 `:first/:rest*`
   * 꼴로 나눠 첫 칸에서 뺀다.
   */
  async redirects() {
    const hostRules = ["www\\.crossfate\\.app", "crossfate\\.green5940\\.workers\\.dev"].flatMap((host) => {
      const has = [{ type: "host" as const, value: `^${host}$` }];
      return [
        { source: "/", has, destination: "https://crossfate.app/", permanent: true },
        {
          source: "/:first((?!(?:robots\\.txt|sitemap\\.xml|llms\\.txt)$)[^/]+)/:rest*",
          has,
          destination: "https://crossfate.app/:first/:rest*",
          permanent: true,
        },
      ];
    });
    return [...hostRules, ...santongRedirects(), ...calendarRedirects(), ...guideRedirectsForConfig()];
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
   * ttf 를 import 하면 바이트를 번들에 싣는다. 공유 이미지 글꼴이 쓴다(server/newyear/og-fonts.ts).
   * Workers 에는 파일 읽기가 없고, 라우트 핸들러에서는 `asset` 도 `new URL` 도 밖에서 받을 수 없는
   * `/server/assets/…` 주소로 풀린다.
   */
  turbopack: { rules: { "*.ttf": { type: "bytes" } } },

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
