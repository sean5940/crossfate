<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: done
epic-key: seo-geo-aeo
task-id: TASK-0c
deps: []
kind: scaffold
owner_function: infra
risk: low
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
evidence: verify-seo-geo-aeo-TASK-0c-2aa98bdca35a
---

# TASK-0c: CIC-0002 에 인수 테스트 JSON 리포트를 쓰고 올리는 단계를 더하고 두 job 명령이 로컬 게이트와 같은지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0011 7절 CIC-0002 의 리포트 단계(`context/TASK-0c.md` 1절)와 「이 에픽이 지킬 전제」.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: S4b task 검증과 S5 가 PR head·시험 대상 커밋의 `ultra-acceptance-report` artifact 로 골든 TC(TC-seo-geo-aeo-010·015)를 판정한다. CIC-0001 은 인수 테스트를 빼고 돌아 진입 웨이브 동안 task PR 을 막지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `.github/workflows/ci.yml` 의 `cic-0002-acceptance` job 하나. `acceptance test` 단계 명령 끝에 ` --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 을 붙이고, 그 뒤에 `actions/upload-artifact@v4` 단계(`if: always()`, `name: ultra-acceptance-report`, `path: acceptance-report.json`, `if-no-files-found: warn`)를 더한다. 글자는 `context/TASK-0c.md` 1절 그대로다.
- 명시적 제외 (non-goals): job id·job name·트리거·`permissions`·`concurrency`·CIC-0001 단계 바꾸기, 새 job, job 환경에 `SEO_GEO_AEO_INDEXING`·`ENABLED_LOCALES`·`GOOGLE_SITE_VERIFICATION`·`NAVER_SITE_VERIFICATION`·`TZ` 넣기, 시크릿, 로컬 `ultra.config.json` 수정. `NEXT_PUBLIC_SITE_URL` job 환경 값은 빌드가 실제로 깨질 때만 더하는 일이라 이 task 범위가 아니다(INDEX N절 6).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 이 필수 체크로 도는 것, CIC-0002 가 이전 에픽 인수 TC 를 돌리는 것, 저장소 필수 체크 목록의 job 이름 `CIC-0001 local gates`.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: fortune-calendar epic root 가 먼저 main 에 머지돼 같은 두 단계가 이미 있으면 이 task 는 바꿀 것이 없다. 그때는 V1 의 diff 대신 main 의 해당 줄을 PR 본문에 옮기고 V2~V4 만 확인한다.

## 4. 검증 기준

- [ ] V1 [static]: `git diff origin/epic/seo-geo-aeo...HEAD -- .github/workflows/ci.yml` 의 더한 줄이 `cic-0002-acceptance` job 안의 리포터 인자와 업로드 단계뿐이고 지운 줄은 고친 명령 한 줄뿐이다. `rg -n "^  [a-z0-9-]+:$|name: CIC-" .github/workflows/ci.yml` 출력이 base 와 같다.
- [ ] V2 [static]: 이 PR 의 CIC-0002 실행 artifact 목록(`gh api repos/{owner}/{repo}/actions/runs/<run id>/artifacts --jq '.artifacts[].name'`)에 `ultra-acceptance-report` 가 있고, 그 파일이 JSON 으로 읽히며 `testResults` 배열을 담는다. CIC-0002 가 red 여도 업로드가 돈다.
- [ ] V3 [static]: CIC-0001 필수 job 의 테스트 단계가 `corepack pnpm test --exclude '**/acceptance/**'` 이고(`rg -n "pnpm test --exclude" .github/workflows/ci.yml`), 워커 체크아웃의 로컬 `ultra.config.json` `gates` 다섯 줄이 CIC-0001 다섯 단계 명령과 순서·글자가 같다(`jq -r '.gates[]' ultra.config.json` 출력과 대조표를 PR 본문에 둔다). 인수 테스트 job 은 이름에 acceptance 가 든 비필수 job 하나뿐이다.
- [ ] V4 [static]: 이 PR 의 CIC-0001 이 green 이고 `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 `.github/workflows/ci.yml` 과 `.planning/epics/seo-geo-aeo/impl/TASK-0c.md` 밖의 경로를 내지 않는다.

## N. Notes

- 대상 저장소에 CI 가 이미 있어 sdlc-plan 의 TASK-0c 생성 조건(CI 없음)과는 다르다. ADR-0011 7절이 이 단계를 "TASK-0a 가 더한다" 고 적었지만 workflow 는 인프라 소유라 엔지니어 task 가 고치면 `scope_violation` 이 된다. 그래서 인프라 task 로 따로 두었다(INDEX N절 3).
- 되돌릴 때는 이 커밋을 revert 한다. 되돌리면 골든 TC 판정이 다시 `verify_unavailable` 이 된다(ADR-0011 7절).
