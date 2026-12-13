/**
 * 운영 빌드의 소유 확인 값 검사다 (ADR-0064 2.4·6절). 순수 모듈이고 파일은 인자로 받은 경로만 읽는다.
 * 배포 스크립트가 `node` 로 바로 돌리므로 `@/` 별칭 없이 상대 경로로 가져온다(`measurement-id-check.ts` 와 같은 꼴).
 *
 * `build.mjs` 가 `site-verification-check-cli.ts` 를 strip-types 자식 프로세스로 부른다. 빌드 전에는 `env`, 빌드 뒤에는 `home <폴더>` 다.
 * 로컬·시험·CI 빌드(`cf:build`·`pnpm build`)에는 걸지 않는다. 그 빌드는 값 없이 표시가 빠지는 것이 정상이다(ADR-0011).
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { checkHomeVerification } from "../../server/seo/indexability.ts";
import { SITE_VERIFICATION_ENV, siteVerificationValues } from "../../server/seo/verification.ts";
import { ReleaseBuildEnvError } from "./measurement-id-check.ts";

type Env = Readonly<Record<string, string | undefined>>;

/** 비어 있는 소유 확인 이름을 구글·네이버 순서로 낸다. */
function missingVariables(env: Env): ("GOOGLE_SITE_VERIFICATION" | "NAVER_SITE_VERIFICATION")[] {
  const values = siteVerificationValues(env);
  const missing: ("GOOGLE_SITE_VERIFICATION" | "NAVER_SITE_VERIFICATION")[] = [];
  if (values.google === null) missing.push(SITE_VERIFICATION_ENV.google);
  if (values.naver === null) missing.push(SITE_VERIFICATION_ENV.naver);
  return missing;
}

/** 두 소유 확인 값 가운데 비어 있는 것이 있으면 ReleaseBuildEnvError(missing)를 던진다. 둘 다 비면 구글 이름으로 던진다. */
export function assertReleaseSiteVerification(env: Env): void {
  const first = missingVariables(env)[0];
  if (first !== undefined) throw new ReleaseBuildEnvError("missing", first);
}

/**
 * Next 가 미리 그린 한국어 첫 화면 HTML 이 놓일 수 있는 자리다(`.next/server/app` 기준).
 * 지금 첫 화면은 요청 때 그려져(`force-dynamic`) 이 파일이 없다(TASK-0a 확인 5).
 */
const HOME_HTML_CANDIDATES = ["ko.html", "index.html", join("ko", "index.html")];

/** outputDir 아래 미리 그린 첫 화면 HTML 이 있으면 checkHomeVerification 결과가 빈 배열인지, 없으면 null(건너뜀)이다. */
export async function homeHtmlHasVerification(outputDir: string): Promise<boolean | null> {
  for (const name of HOME_HTML_CANDIDATES) {
    let html: string;
    try {
      html = await readFile(join(outputDir, name), "utf8");
    } catch {
      continue;
    }
    return checkHomeVerification(html).length === 0;
  }
  return null;
}

/**
 * `site-verification-check-cli.ts` 가 부르는 입구다. `env` 는 환경 값만, `home <폴더>` 는 산출물 첫 화면까지 본다.
 * 실패하면 빠진 이름마다 「빌드 실패:」 줄을 남기고 1 을 돌려준다. 값은 남기지 않는다.
 */
export async function runReleaseSiteVerificationCheck(argv: readonly string[], env: Env): Promise<number> {
  const missing = missingVariables(env);
  if (missing.length > 0) {
    for (const variable of missing) console.error(`빌드 실패: ${new ReleaseBuildEnvError("missing", variable).message}`);
    return 1;
  }
  if (argv[0] !== "home") return 0;
  const found = await homeHtmlHasVerification(argv[1] ?? "");
  if (found === null) {
    console.log("소유 확인 산출물 검사는 건너뜀: 첫 화면이 요청 때 그려져 미리 그린 HTML 이 없다.");
    return 0;
  }
  if (found) return 0;
  for (const variable of [SITE_VERIFICATION_ENV.google, SITE_VERIFICATION_ENV.naver]) {
    console.error(`빌드 실패: ${new ReleaseBuildEnvError("not_in_bundle", variable).message}`);
  }
  return 1;
}
