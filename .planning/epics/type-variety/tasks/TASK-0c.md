<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-23
last-reviewed: 2026-12-23
status: done
epic-key: type-variety
task-id: TASK-0c
deps: []
kind: scaffold
owner_function: infra
risk: low
implements: []
tested-by: []
authors: []
decided-by: [ADR-0079]
input-docs:
  - .planning/epics/type-variety/brief.md
  - .planning/epics/type-variety/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
evidence: verify-type-variety-TASK-0c-230e6bfb5afc
---

# TASK-0c: 인수 테스트 job 에 영향 보고 artifact 올리기 한 단계 더하기

## 1. 목적

운영자가 운영 배포 전에 볼 영향 보고를 CI artifact 로 남긴다. ADR-0079 7절이 이 에픽이 workflow 에 더한다고 정한 유일한 단계다.

- 연결되는 brief 능력: REQ-type-variety-002(바뀐 영향을 보고한다)의 전달 길.
- 끝나면: 인수 테스트 job 이 `type-variety-impact` artifact 를 올린다. S6 가 이것을 운영자에게 보인다.

## 2. 범위

- 영향 모듈·디렉토리 (추정)
  - `.github/workflows/ci.yml` 의 `cic-0002-acceptance` job 끝
  - `.planning/epics/type-variety/impl/TASK-0c.md`(구현 문서)
- 명시적 제외: 기존 단계·트리거·job 이름·필수 체크 구성. CIC-0001 의 다섯 명령. `ultra.config.json`(추적하지 않는 파일이고 이미 있다). 앱과 시험 코드.
- 건드리면 회귀 나는 것: artifact 이름 `ultra-acceptance-report`(하네스가 찾는 이름), CIC-0001 명령 문자열.

## 3. 의존성

- 선행 task: _N/A_
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: `cic-0002-acceptance` job 의 마지막 단계가 `actions/upload-artifact@v4` 다. `if: always()`, `name: type-variety-impact`, `path: apps/web/test-results/type-variety-impact.json`, `if-no-files-found: ignore`, `retention-days: 14` 를 가진다. `git grep -n "type-variety-impact" -- .github/workflows/ci.yml` 이 이름과 경로 두 줄 이상을 낸다.
- [ ] V2: `git diff epic/type-variety...HEAD -- .github/workflows/ci.yml` 에 지운 줄이 없다. 더한 줄은 V1 의 단계와 그 주석뿐이다.
- [ ] V3: CIC-0001 의 `run:` 다섯 줄이 `context/TASK-0c.md` 의 7절 명령 다섯과 글자까지 같다. 테스트 명령은 `--exclude '**/acceptance/**'` 를 담는다. Source 루트 `ultra.config.json` 의 `gates` 와도 견주어 결과를 구현 문서에 적는다.
- [ ] V4: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다. 이 PR 의 `CIC-0001 local gates` 체크가 돌면 그 결과도 green 이다(workflow 파일이 읽힌다는 확인).

## N. Notes

- 보고 파일을 쓰는 것은 TASK-1 의 재생성 스크립트다. 인수 시험 TC-type-variety-003 이 `--check` 를 부를 때 기본 경로에 쓴다. TASK-1 이 머지되기 전에는 파일이 없어 이 단계는 아무것도 올리지 않는다. `if-no-files-found: ignore` 는 앞 단계와 같은 값이다.
- 기본 갈래: `ultra.config.json` 을 읽을 수 없으면 V3 의 그 견줌은 「읽지 못함」 으로 적고 진행한다. ADR-0079 N절이 다섯 줄의 출처를 그 파일로 밝혔다.
- 이 저장소의 workflow 는 이미 `pull_request` 와 main `push` 로 돈다. 트리거는 바꾸지 않는다.
