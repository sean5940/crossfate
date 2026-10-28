<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: draft
epic-key: seo-geo-aeo
task-id: TASK-0c
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/tasks/TASK-0c.md
related:
  - .planning/epics/seo-geo-aeo/context/TASK-0c.md
supersedes: null
superseded-by: null
---

# Impl: TASK-0c CIC-0002 에 인수 테스트 JSON 리포트를 쓰고 올리는 단계를 더한다

## 판정 요약

- 만드는 것: `.github/workflows/ci.yml` 의 `cic-0002-acceptance` job 에서 `acceptance test` 명령 끝에 JSON 리포터 인자를 붙인다. 그 뒤에 `ultra-acceptance-report` artifact 업로드 단계를 하나 더한다. 글자는 `context/TASK-0c.md` 1절 그대로다.
- 지금 판정할 것: 없다. task V·brief·context 와 다르게 가는 결정이 없다.
- 남은 위험: V2(artifact 존재)·V4 앞 절반(CIC-0001 green)은 PR 을 올린 뒤 GitHub Actions 실행으로만 확인된다. 로컬 게이트로는 받지 못한다. `verify_gate_mapping.py` 는 task 검증 기준 줄(`- [ ] V1 [static]:`) 형식을 못 읽어 `skipped` 를 냈다. V1~V4 가 모두 4절에 있고 게이트 칸이 `static` 뿐인 것은 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: `origin/main` 의 `ci.yml` 이 `origin/epic/seo-geo-aeo` 와 같다(2026-10-28 `git diff` 빈 출력). fortune-calendar 가 아직 main 에 두 단계를 넣지 않았으므로 이 task 가 더한다.
- A2: 워커 체크아웃(Source 루트)의 로컬 `ultra.config.json` `gates` 다섯 줄이 CIC-0001 다섯 단계 명령과 순서·글자가 같다(Read 로 대조함). 로컬 파일은 고치지 않는다.
- A3: `actions/upload-artifact@v4` 는 workflow `permissions: contents: read` 와 기본 토큰으로 돈다. 시크릿을 쓰지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.github/workflows/ci.yml` | 수정 | CIC-0002 리포터 인자와 업로드 단계 | read |
| `.planning/epics/seo-geo-aeo/impl/TASK-0c.md` | 신규 | 이 구현 문서 | read |

**손대지 말 것**: job id·job name·트리거·`permissions`·`concurrency`·CIC-0001 단계, job `env`(새 변수 넣지 않음), 로컬 `ultra.config.json`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | CIC-0002 에 JSON 리포트와 artifact 업로드 단계 더하기 | `.github/workflows/ci.yml`, `.planning/epics/seo-geo-aeo/impl/TASK-0c.md` | `git diff` 로 더한 줄 대조, job 헤더 줄 base 대조, 게이트 래퍼 green |

결함 종류 다섯에 드는 판정 코드를 바꾸지 않아 새 테스트는 없다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | `git diff origin/epic/seo-geo-aeo...HEAD -- .github/workflows/ci.yml` 의 더한 줄·지운 줄을 세고 job 헤더·`name: CIC-` 줄 목록을 base 와 비교한다 | `git diff origin/epic/seo-geo-aeo...HEAD -- .github/workflows/ci.yml` 의 더한 줄이 `cic-0002-acceptance` job 안의 리포터 인자와 업로드 단계뿐이고 지운 줄은 고친 명령 한 줄뿐이다. `rg -n "^  [a-z0-9-]+:$\|name: CIC-" .github/workflows/ci.yml` 출력이 base 와 같다. |
| V2 | 1 | static | PR 의 CIC-0002 실행 artifact 목록에 `ultra-acceptance-report` 가 있고 JSON 에 `testResults` 배열이 있는지 본다(PR 뒤 확인) | 이 PR 의 CIC-0002 실행 artifact 목록(`gh api repos/{owner}/{repo}/actions/runs/<run id>/artifacts --jq '.artifacts[].name'`)에 `ultra-acceptance-report` 가 있고, 그 파일이 JSON 으로 읽히며 `testResults` 배열을 담는다. CIC-0002 가 red 여도 업로드가 돈다. | <!-- style-exempt: task V 원문 인용 -->
| V3 | 1 | static | CIC-0001 test 단계 줄과 로컬 `ultra.config.json` gates 다섯 줄을 대조표로 비교한다 | CIC-0001 필수 job 의 테스트 단계가 `corepack pnpm test --exclude '**/acceptance/**'` 이고(`rg -n "pnpm test --exclude" .github/workflows/ci.yml`), 워커 체크아웃의 로컬 `ultra.config.json` `gates` 다섯 줄이 CIC-0001 다섯 단계 명령과 순서·글자가 같다(`jq -r '.gates[]' ultra.config.json` 출력과 대조표를 PR 본문에 둔다). 인수 테스트 job 은 이름에 acceptance 가 든 비필수 job 하나뿐이다. | <!-- style-exempt: task V 원문 인용 -->
| V4 | 1 | static | `git diff --name-only` 경로 두 개 확인과 PR 의 CIC-0001 실행 결과 확인(PR 뒤) | 이 PR 의 CIC-0001 이 green 이고 `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 `.github/workflows/ci.yml` 과 `.planning/epics/seo-geo-aeo/impl/TASK-0c.md` 밖의 경로를 내지 않는다. |

## 5. 리스크·트레이드오프

- 리스크: 인수 테스트 파일이 아직 없으면 vitest 가 파일을 못 찾아 리포트 파일을 쓰지 않을 수 있다. 그때 업로드는 `if-no-files-found: warn` 이라 경고만 내고 job 결과는 테스트 단계가 정한다.
- 대응: ADR 이 정한 글자를 그대로 쓴다. 리포트가 비면 골든 TC 판정이 `verify_unavailable` 로 드러나므로 조용한 통과는 없다.
- graphify skip 사유: 바뀌는 파일이 CI 정의 YAML 하나라 코드 심볼 fan-in 이 없다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static: 더한 줄은 리포터 인자 명령 한 줄과 업로드 단계뿐이고 지운 줄은 옛 명령 한 줄이다. job 헤더·`name: CIC-` 줄은 바뀌지 않았다.<br>V3 충족 · static: CIC-0001 test 단계는 `corepack pnpm test --exclude '**/acceptance/**'` 다. 로컬 gates 다섯 줄과 CIC-0001 다섯 단계 명령의 순서·글자가 같다.<br>V2·V4 중 CI 실행 부분은 PR 뒤 GitHub Actions 결과로 확인한다. 로컬 게이트 래퍼는 green(checks=5)이다. | skip: CI 정의 YAML 하나만 바뀌어 코드 심볼이 없다 | 해당 없음: 판정 코드를 바꾸지 않았다 | 테스트: 없음(CI 정의 변경)<br>케이스 판단: 결함 종류 다섯에 드는 판정을 바꾸지 않아 새 테스트를 쓰지 않았다<br>주석 문체: V1 이 더한 줄을 리포터 인자와 업로드 단계로 한정해 주석을 더하지 않았다(리뷰에서 처음 넣은 주석 한 줄을 뺐다) |

## N. Notes

_N/A_
