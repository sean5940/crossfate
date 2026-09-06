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
};

export default nextConfig;
