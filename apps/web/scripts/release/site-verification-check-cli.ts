/**
 * `build.mjs` 가 `node --experimental-strip-types` 로 부르는 소유 확인 값 검사 실행 파일이다 (ADR-0064 2.4).
 * 불리면 늘 검사를 돈다. 인자는 `env` 또는 `home <폴더>` 다.
 */
import { runReleaseSiteVerificationCheck } from "./site-verification-check.ts";

process.exitCode = await runReleaseSiteVerificationCheck(process.argv.slice(2), process.env);
