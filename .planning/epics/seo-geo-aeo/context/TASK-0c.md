---
doc-type: task-context
created: 2026-10-28
last-reviewed: 2026-10-28
status: active
epic-key: seo-geo-aeo
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
related:
  - .planning/epics/seo-geo-aeo/tasks/TASK-0c.md
supersedes: null
superseded-by: null
---

# seo-geo-aeo 설계 사본 — ADR-0011 7절 CI 체크와 지금 CI

## 1. ADR-0011 7절 원문 요지

- 이 에픽은 새 CI 체크도 새 job 도 두지 않는다. ADR-0003 7절의 workflow `.github/workflows/ci.yml` 과 job 둘(CIC-0001·CIC-0002)을 쓴다.
- CIC-0001 로컬 게이트(job `cic-0001-local-gates`, name `CIC-0001 local gates`), 필수. 명령 다섯은 차례로 `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 이고 로컬 게이트 설정(Source `ultra.config.json` 의 `gates`) 다섯 명령과 순서·글자가 같다.
- CIC-0002 인수 테스트(job `cic-0002-acceptance`, name `CIC-0002 acceptance`), 비필수. 명령:
  1. `corepack pnpm install --frozen-lockfile --prefer-offline`
  2. `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`
  3. 업로드 단계 `actions/upload-artifact@v4`(`if: always()`, `name: ultra-acceptance-report`, `path: acceptance-report.json`, `if-no-files-found: warn`)
- 리포트 단계: 2의 JSON 리포터와 3의 업로드는 ADR-0008 7절이 fortune-calendar 에서 CIC-0002 에 더하는 것과 글자까지 같다. 골든 TC 가 있어 S4b task 검증과 S5 가 이 리포트로 판정한다. 리포트가 없으면 골든 TC 가 `verify_unavailable` 로 멈춘다. main 에 두 단계가 없으면 이 에픽이 같은 글자로 더한다. job id·job name·필수 여부·대상 경로는 바꾸지 않는다. 업로드는 workflow 기본 토큰으로 하고 시크릿을 쓰지 않는다.
- `SEO_GEO_AEO_INDEXING`·`GOOGLE_SITE_VERIFICATION`·`NAVER_SITE_VERIFICATION`·`ENABLED_LOCALES`·`TZ` 는 두 job 환경에 넣지 않는다.
- `NEXT_PUBLIC_SITE_URL`: 표지가 꺼진 빌드는 `getSiteOrigin()` 을 부르지 않아야 한다. 없는데 5가 정적 생성 중 `getSiteOrigin()` 때문에 red 이면 명령은 그대로 두고 CIC-0001 job 환경에 시험용 운영 주소 값만 더한다.
- 되돌릴 때는 그 커밋을 revert 해 ADR-0003 7절 판으로 돌린다. 리포트 단계를 되돌리면 골든 TC 판정이 다시 `verify_unavailable` 이 된다.

## 2. 지금 CI(S4a 세션이 2026-10-28 확인)

- `.github/workflows/ci.yml` 트리거는 `push: branches: [main]` 과 필터 없는 `pull_request` 다. epic root `epic/seo-geo-aeo` 로 가는 PR 에서도 돈다.
- CIC-0001 의 다섯 단계는 1절 명령과 글자가 같다. job `env` 에는 `COREPACK_ENABLE_DOWNLOAD_PROMPT` 만 있다.
- CIC-0002 의 `acceptance test` 단계는 `corepack pnpm test test/acceptance integration_test/acceptance` 이고 리포터 인자와 업로드 단계가 없다. 그래서 TASK-0c 가 1절 2·3 을 더한다.
- workflow `permissions` 는 `contents: read` 다. `actions/upload-artifact` 는 이 권한으로 동작한다.
- `ultra.config.json` 은 저장소에 올리지 않는 로컬 파일이다(ci.yml 주석). TASK-0c 는 워커 체크아웃의 로컬 파일을 읽어 대조만 하고 고치지 않는다.

## N. Notes

- 대상 저장소에 CI 가 이미 있어 sdlc-plan 처리 절차 3번의 "CI 골격" 조건에는 맞지 않는다. 그래도 workflow 는 인프라 소유라 엔지니어 task(TASK-0a)가 고치면 소유 범위 위반이 된다. 그래서 리포트 단계만 하는 인프라 task 로 TASK-0c 를 두었다(INDEX N절 3).
