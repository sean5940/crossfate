// 배포용 빌드 진입 스크립트 (ADR-0043 2.9). 의존 없이 Node 만으로 돈다.
// 순서: 소유 확인 값 검사(ADR-0064 2.4) → 측정 ID 검사 → 의존성 설치(lockfile 고정) → cf:build
//   → 산출물 측정 ID 검사(ADR-0055 2.3) → 산출물 첫 화면 소유 확인 검사(미리 그린 HTML 이 없으면 건너뜀).
// 사이트 주소 변수가 비면 S6 가 넘기는 SDLC_SITE_URL 로 채운다.
// 값은 코드나 문서에 적지 않는다. GA4_MEASUREMENT_ID·GOOGLE_SITE_VERIFICATION·NAVER_SITE_VERIFICATION 은 이름 그대로 환경에서 받는다.
// 셋 가운데 하나라도 없으면 설치 전에 멈춘다. 로컬·CI 빌드(cf:build·pnpm build)에는 이 검사가 없다.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { withReleaseDefaults } from "./build-env.mjs";

const REPO_ROOT = fileURLToPath(new URL("../../../../", import.meta.url));
const CHECK_SCRIPT = fileURLToPath(new URL("./measurement-id-check-cli.ts", import.meta.url));
const VERIFICATION_SCRIPT = fileURLToPath(new URL("./site-verification-check-cli.ts", import.meta.url));
const CLIENT_ASSETS = fileURLToPath(new URL("../../.open-next/assets", import.meta.url));
const PRERENDERED_APP = fileURLToPath(new URL("../../.next/server/app", import.meta.url));

const env = withReleaseDefaults(process.env);
if (!env.NEXT_PUBLIC_SITE_URL && env.SDLC_SITE_URL) env.NEXT_PUBLIC_SITE_URL = env.SDLC_SITE_URL;

function runCheck(script, args) {
  const result = spawnSync(
    process.execPath,
    ["--experimental-strip-types", "--no-warnings", script, ...args],
    { cwd: REPO_ROOT, env, stdio: "inherit" },
  );
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const measurementIdCheck = (args) => runCheck(CHECK_SCRIPT, args);
const siteVerificationCheck = (args) => runCheck(VERIFICATION_SCRIPT, args);

function step(args) {
  const result = spawnSync("corepack", ["pnpm", ...args], { cwd: REPO_ROOT, env, stdio: "inherit" });
  if (result.status !== 0) {
    console.error(`빌드 실패: corepack pnpm ${args.join(" ")}`);
    process.exit(result.status ?? 1);
  }
}

siteVerificationCheck(["env"]);
measurementIdCheck(["env"]);
step(["install", "--frozen-lockfile", "--prefer-offline"]);
step(["--filter", "@crossfate/web", "cf:build"]);
measurementIdCheck(["bundle", CLIENT_ASSETS]);
siteVerificationCheck(["home", PRERENDERED_APP]);
