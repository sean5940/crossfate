<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-13
last-reviewed: 2026-12-13
status: todo
epic-key: ko-omikuji-2026-11-i2-redo
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-ko-omikuji-2026-11-i2-redo-001, REQ-ko-omikuji-2026-11-i2-redo-002, REQ-ko-omikuji-2026-11-i2-redo-003, REQ-ko-omikuji-2026-11-i2-redo-004, UX-ko-omikuji-2026-11-i2-redo-01]
tested-by: [TC-ko-omikuji-2026-11-i2-redo-001, TC-ko-omikuji-2026-11-i2-redo-002, TC-ko-omikuji-2026-11-i2-redo-003, TC-ko-omikuji-2026-11-i2-redo-004, TC-ko-omikuji-2026-11-i2-redo-006, TC-ko-omikuji-2026-11-i2-redo-007, TC-ko-omikuji-2026-11-i2-redo-011]
decided-by: [ADR-0064, UXDR-0059]
input-docs:
  - .planning/epics/ko-omikuji-2026-11-i2-redo/brief.md
  - .planning/epics/ko-omikuji-2026-11-i2-redo/context/TASK-1.md
  - .planning/epics/ko-omikuji-2026-11-i2-redo/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 색인 판정 함수·등록표 밖 페이지 noindex·운영 빌드 소유 확인 검사·운영 확인 CLI

## 1. 목적

이 증분의 구현 전부를 한 task 로 맡는다(ADR-0067). 첫 화면에서 보이는 것은 바꾸지 않는다(UXDR-0059). 바꾸는 것은 응답 metadata, 운영 빌드 검사, 운영자 CLI 다.

- 연결되는 brief 능력 (Capability): ADR-0064 2.1~2.6, 6절(사본 `context/TASK-1.md`). REQ-001~004, UX-ko-omikuji-2026-11-i2-redo-01.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 검색 로봇이 첫 화면 링크를 따라가도 공개 페이지는 색인되고 그 밖의 페이지는 noindex 다. 운영 빌드는 소유 확인 값 없이 배포되지 않는다. 운영자는 `seo-index-check` 로 운영 주소를 한 번에 확인한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/seo/indexability.ts`: 스텁을 6절 주석대로 실제 구현으로 바꾼다.
  - `apps/web/server/seo/verification.ts`: `siteVerificationValues` 실제 구현(앞뒤 공백 제거, 비면 null). `siteVerificationMetadata` 의 출력은 그대로다.
  - 등록표 밖 첫 화면 링크 대상 페이지(또는 layout)의 `metadata.robots` 에 `NOINDEX_ROBOTS`. 대상 목록은 `impl/TASK-0a.md` 확인 1 표에서 「이 증분에서 `NOINDEX_ROBOTS` 를 달 대상」 인 경로다(예상: `apps/web/app/[locale]/birth/page.tsx`). 이미 noindex 인 페이지는 고치지 않는다(ADR-0064 2.1). 사이트맵에 있으면서 noindex 인 경로가 확인 1 에 있으면 noindex 를 뗀다.
  - `apps/web/scripts/release/site-verification-check.ts`: `assertReleaseSiteVerification`·`homeHtmlHasVerification` 실제 구현.
  - `apps/web/scripts/release/measurement-id-check.ts`: `ReleaseBuildEnvError` 의 `variable`·`reason` 타입에 두 이름과 `not_in_bundle` 을 받게 넓힌다. 기존 GA4 동작은 그대로다.
  - `apps/web/scripts/release/build.mjs`: 설치 전 `assertReleaseSiteVerification`, 빌드 뒤 `homeHtmlHasVerification` 이 false 면 실패(ADR-0064 2.4). 기존 측정 ID 검사 순서는 그대로 둔다.
  - `apps/web/scripts/release/run.ts`: `REQUIRED_BUILD_ENV` 에 `GOOGLE_SITE_VERIFICATION`·`NAVER_SITE_VERIFICATION` 을 더한다.
  - `apps/web/scripts/ops/seo-index-check.ts`: `runIndexCheck` 실제 구현과 CLI 진입(`node apps/web/scripts/ops/seo-index-check.ts --origin … [--checked-on …]`, 종료 0·1·2).
  - `apps/web/scripts/ops/seo-records-check.ts`: 「검색 도구」 표의 새 열 셋과 「색인 조건 확인」 표 꼴 검사(ADR-0064 2.5). 열이 없는 옛 줄은 통과.
  - 필수 게이트 시험 셋(ADR-0064 6절 끝, 엔지니어 소유 단위 시험, 예: `apps/web/server/seo/__tests__/`·`apps/web/scripts/**/__tests__/`): 이름 `indexability helpers parse robots, sitemap, canonical and noindex`, `release build requires site verification values`, `seo index check reports problems with a fake fetcher`.
  - TASK-0a 확인 6 이 robots·sitemap 라우트나 worker 가 쿠키·user-agent 를 읽는다고 답했으면 그 읽기를 뺀다(ADR-0064 2.3 앱 갈래).
  - `.planning/epics/ko-omikuji-2026-11-i2-redo/impl/TASK-1.md`: 구현 문서.
- 명시적 제외 (non-goals): 첫 화면의 링크·문구·배치·Tab 순서(UXDR-0059). 등록표 `listPublicPages` 항목 추가. `buildRobots`·`privateDisallowPaths`·`isPrivatePath`(ADR-0064 2.6). 인수 시험(`integration_test/acceptance/`·`test/acceptance/`, QA 소유). `.github/`. `ultra.config.json`. `.planning/epics/seo-geo-aeo/ops-log.md`(운영자). Cloudflare 앞단 설정(운영자). 이벤트 코드.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 증분 첫 화면 시험(TC-ko-omikuji-2026-11-001~004), 결과 화면·구매 버튼 이벤트 시험(TC-epic-20261115-i2-008·009), ADR-0009·0011 등록표·사이트맵·robots·소유 확인 시험, `pnpm build`(소유 확인 값 없이 통과해야 한다).

## 3. 의존성

- 선행 task: TASK-0m(TASK-0a 스텁·확인 기록, TASK-0d 인수 시험 머지).
- 외부 자원·결정: `impl/TASK-0a.md` 확인 1~6 의 답.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령이 green 이다(`~/.ai-config/rust-bin/aic-gate-verify run`). 둘째 명령은 인수 시험을 뺀 `--exclude '**/acceptance/**'` 꼴이다.
- [ ] V2: `corepack pnpm test integration_test/acceptance/ko-omikuji-2026-11-i2-redo` 에서 이름이 `TC-ko-omikuji-2026-11-i2-redo-001`·`002`·`003`·`004`·`006`·`007`·`011` 로 시작하는 시험이 모두 통과하고 건너뜀이 0 이다.
- [ ] V3: 필수 게이트 시험 셋이 있다. `git grep -nF -e "indexability helpers parse robots, sitemap, canonical and noindex" -e "release build requires site verification values" -e "seo index check reports problems with a fake fetcher" -- apps/web` 가 세 이름을 각각 한 번 이상 낸다. 셋 모두 V1 의 둘째 명령에서 돈다(`integration_test`·`test/acceptance` 밖).
- [ ] V4: 운영 빌드 검사. `git grep -n "GOOGLE_SITE_VERIFICATION" -- apps/web/scripts/release/run.ts` 와 `git grep -n "NAVER_SITE_VERIFICATION" -- apps/web/scripts/release/run.ts` 가 각각 `REQUIRED_BUILD_ENV` 줄을 낸다. 두 소유 확인 값 없이 `corepack pnpm --filter @crossfate/web release:build` 를 돌리면 설치·빌드 전에 종료 코드가 0 이 아니고 출력에 빠진 변수 이름이 있으며 값 문자열은 없다. 결과(종료 코드와 출력 첫 줄)를 PR 본문에 적는다.
- [ ] V5: 보이는 것이 그대로다. `git diff --stat epic/ko-omikuji-2026-11-i2-redo...HEAD -- apps/web/components` 출력이 비어 있다. 페이지 파일의 변경은 `robots` metadata 줄과 그 import 뿐이다(`git diff epic/ko-omikuji-2026-11-i2-redo...HEAD -- apps/web/app` 의 추가·삭제 줄이 모두 `robots`·`NOINDEX_ROBOTS`·import 줄이다). `~/.ai-config/rust-bin/aic-web-shot` 으로 `/` 를 375·1280 폭에서 찍어 PR 본문에 붙인다.
- [ ] V6: 정적 검사. `corepack pnpm --filter @crossfate/web cf:build` 뒤 `~/.ai-config/rust-bin/aic-seo-static apps/web/.open-next --base-url https://crossfate.app` 에 `legal_link_missing`·`page_title_duplicate`·`page_description_duplicate` 가 0건이고, `~/.ai-config/rust-bin/aic-ui-lint apps/web` 이 이 task 가 바꾼 파일 경로에 줄을 내지 않는다. 두 출력의 줄 수가 에픽 루트에서 같은 명령을 돈 값보다 늘지 않았다. 두 값(에픽 루트·HEAD)을 PR 본문에 적는다.
- [ ] V7: 배포 뒤 확인 넘김. PR 본문 「배포 뒤 확인」 절에 device_manual TC-005·008·009·010 마다 운영자가 할 명령(테스트 계획 원문 동작 줄, `seo-index-check` 는 `node apps/web/scripts/ops/seo-index-check.ts --origin https://crossfate.app --checked-on <날짜>` 꼴)과 서명에 적을 값이 한 묶음씩 있다. 운영자 확인 셋(S6 허용 목록의 두 환경값, 403 원인 가르기, 검색 도구 제출)도 적는다.
- [ ] V8: 변경 범위. `git diff --name-only epic/ko-omikuji-2026-11-i2-redo...HEAD` 에 `integration_test/`·`test/acceptance/`·`.github/`·`ultra.config.json`·`.planning/epics/seo-geo-aeo/` 경로가 0개다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`, `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`, `~/.ai-config/references/infra/firebase-gcp.md`
- 기본 갈래: ADR-0064 6절의 운영 CLI 사용 줄은 `pnpm … exec tsx` 를 적었지만 이 저장소에 tsx 가 없다(`seo-records-check.ts` 머리 주석). 같은 폴더 선례대로 `node apps/web/scripts/ops/seo-index-check.ts` 로 돌게 쓴다. 근거 ADR-0064 6절, 판정 요약에 적는다(INDEX N절 상류 확인 요청 4).
- 기본 갈래: `homeHtmlHasVerification` 이 null(첫 화면이 요청 때 그려져 산출물 HTML 이 없음)을 내면 운영 빌드는 건너뛰고 통과한다(ADR-0064 2.4). TASK-0a 확인 5 의 답을 판정 요약에 옮긴다.
- 기본 갈래: 확인 1 표의 경로가 생년월일 입력 말고 더 있으면 같은 규칙(등록표 밖이고 noindex 없음 → `NOINDEX_ROBOTS`)으로 모두 단다. 근거 ADR-0064 2.1.
- 기본 갈래: 이 task 의 변경으로 QA 소유 앞 에픽 인수 시험이 red 가 되면 시험을 고치지 않는다. 제품 코드를 그 시험이 통과하는 쪽으로 맞추고, 맞출 수 없으면 판정 요약에 시험 이름과 까닭을 적는다. 근거 sdlc-plan 처리 절차 4(QA 소유 시험 경로).
- 남은 위험: `release:build` 는 게이트에 들지 않는다(GA4·소유 확인 값이 워커 환경에 없어 늘 실패한다. INDEX N절). 운영 빌드 실패는 V4 의 수동 확인과 S6 가 본다. 첫 화면 렌더 HTML 이 운영에서 소유 확인 값을 담는지는 배포 뒤 TC-008 이 본다.
