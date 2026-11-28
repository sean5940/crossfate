<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-29
last-reviewed: 2026-11-29
status: draft
epic-key: result-expectation-gap-2
task-id: TASK-1
input-docs:
  - .planning/epics/result-expectation-gap-2/brief.md
  - .planning/epics/result-expectation-gap-2/tasks/TASK-1.md
  - .planning/epics/result-expectation-gap-2/context/TASK-1.md
  - .planning/epics/result-expectation-gap-2/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 CIC-0002 에 Playwright Chromium 받기 단계 더하기

## 판정 요약

- 만드는 것: `.github/workflows/ci.yml` 의 job `cic-0002-acceptance` 에서 `install` 단계 뒤, `acceptance test` 단계 앞에 단계 `install playwright chromium` 하나와 설명 주석 세 줄을 더한다.
- 지금 판정할 것: 없다. 새 단계의 `run` 은 ADR-0054 7절 명령 2 와 글자까지 같다. TASK-0a 확인 13 이 그 꼴이 워커 머신에서 종료 0 이라고 적었고 이 task 에서도 다시 종료 0 이었다.
- 남은 위험: Linux 러너의 `--with-deps`(시스템 꾸러미 받기)는 워커 머신(macOS)에서 볼 수 없다. 지금 CI 러너는 저장소 변수 `CI_RUNNER` 의 맥 자체 러너라 브라우저만 받는다. 변수를 지워 `ubuntu-latest` 로 돌아가면 그 러너에서 처음 돈다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 (`ci: CIC-0002 에 Playwright Chromium 받기 단계를 더한다`) | V1: 게이트 래퍼 결과는 아래 Notes 「게이트」 줄. `git diff --stat` 은 `.github/workflows/ci.yml` 과 이 구현 문서 둘이다(구현 문서는 워커 절차가 요구하는 이 task 소유 경로). V2: 더한 줄 5개(주석 3·`name`·`run`), 지운 줄 0개. `run` 이 명령 2 와 글자까지 같고 `install` 뒤 `acceptance test` 앞이다. V3: `corepack pnpm --filter @crossfate/web exec playwright install --with-deps chromium` 종료 0. 이어 `corepack pnpm test integration_test/acceptance/result-expectation-gap-2` 가 3 파일 3 건 통과, 건너뜀 0(TC-004 `wide-layout.test.ts`, TC-009 `fortune-top.test.ts`, env). | 해당 없음(코드 심볼 변경 없음, CI 정의 YAML 한 파일) | 해당 없음(시험을 새로 쓰지 않았다. CI 단계는 로컬 시험으로 빨간불을 만들 수 없다) | 테스트: 새로 쓴 시험 없음<br>테스트 이름: 해당 없음(TC-004·009 는 TASK-0d 가 쓴 인수 시험을 그대로 돌렸다)<br>케이스 판단: CI 정의 한 단계 추가라 단위 시험 대상이 없다<br>주석 문체: ci.yml 새 주석 세 줄을 통제 문장으로 썼다 |

## N. Notes

- 근거 줄: `context/TASK-1.md` 1절(ADR-0054 7절 원문), `impl/TASK-0a.md` 확인 8·13·14.
- CIC-0002 업로드 단계의 `if-no-files-found: ignore` 는 ADR 원문(`warn`)과 다르지만 task 범위 밖이라 고치지 않았다(`context/TASK-1.md` 2절).
- 컨테이너 줄·시크릿·환경 값은 더하지 않았다(task N절).
