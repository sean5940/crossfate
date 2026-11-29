/**
 * `build.mjs` 가 `node --experimental-strip-types` 로 부르는 측정 ID 검사 실행 파일이다 (ADR-0055 2.3).
 * 불리면 늘 검사를 돈다. 인자는 `env` 또는 `bundle <폴더>` 다.
 */
import { runReleaseMeasurementIdCheck } from "./measurement-id-check.ts";

process.exitCode = await runReleaseMeasurementIdCheck(process.argv.slice(2));
