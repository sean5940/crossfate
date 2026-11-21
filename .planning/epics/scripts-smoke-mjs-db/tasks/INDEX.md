<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: active
epic-key: scripts-smoke-mjs-db
input-docs:
  - .planning/epics/scripts-smoke-mjs-db/brief.md
related:
  - .planning/epics/scripts-smoke-mjs-db/context/TASK-0a.md
  - .planning/epics/scripts-smoke-mjs-db/context/TASK-0d.md
  - .planning/epics/scripts-smoke-mjs-db/context/TASK-1.md
  - .planning/epics/scripts-smoke-mjs-db/context/TASK-2.md
supersedes: null
superseded-by: null
---

# scripts-smoke-mjs-db — Task Index

## 1. 개요

운영 배포 뒤 연기 테스트가 운영 D1 에 남기는 개인 결과에 결과 행과 같은 batch 로 시험 표지(`smoke_markers`)를 남기고, 결과 수를 세는 운영 스크립트 둘(`conversion-rate`·`yearly-revisit`)이 표지된 결과를 빼며, 표지 점검과 과거분 표지 스크립트로 누락과 이미 쌓인 결과를 다룬다(ADR-0031). 아무 행도 지우지 않고 이용자 화면·GA4 는 바꾸지 않는다. lite 경로(ADR-0028) 에픽이다.

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0031 6절 원문 전부·7절 요지·N절 확인 항목, S4a 가 Source 에서 본 값, 테스트 계획 1·4절과 TC 원문 아홉), [context/TASK-1.md](../context/TASK-1.md)(ADR 2.1·2.2·2.3), [context/TASK-2.md](../context/TASK-2.md)(ADR 2.4~2.7), [context/TASK-0d.md](../context/TASK-0d.md)(환경 전제, TC 와 구현 task 짝. TC 원문은 TASK-0a.md 4절을 함께 읽는다)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync scripts-smoke-mjs-db     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify scripts-smoke-mjs-db   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0031 6절 모듈을 스텁으로 두고 표지 표 이관·표지 저장소·시험 도움 모듈을 더하며 Source 확인 결과를 대응표로 남긴다 | blocked | _N/A_ | 6 |
| [TASK-0d](./TASK-0d.md) | 인수 테스트 TC 아홉을 TASK-0a 스텁 대상으로 assertion 실패로 쓰고 그 시험이 기대는 실행 환경(시험 대역 batch 의 트랜잭션 성질, 연기 테스트 CLI 의 playwright import)을 환경 시험으로 확인한다 | todo | TASK-0a | 4 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·인수 테스트·환경 시험)가 epic root 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 맞는 토큰 요청의 결과 행과 표지 행을 한 batch 로 쓰고 토큰 확인 경로를 두며 연기 테스트가 표지 헤더를 싣고 끝 확인·대상 막기·실행 요약을 하게 한다 | todo | TASK-0m | 6 |
| [TASK-2](./TASK-2.md) | 결과 수 운영 스크립트 둘이 표지된 결과를 빼고 뺀 수를 내게 하고 표지 점검·과거분 표지 스크립트와 배포 체크리스트를 둔다 | todo | TASK-0m | 5 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (스텁·이관 0009·표지 저장소·시험 도움 모듈·Source 대응표, 엔지니어)
  ↓
TASK-0d (인수 TC 아홉·환경 시험, QA)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (표지 쓰기·확인 경로·연기 테스트)  ‖  TASK-2 (운영 스크립트 넷·배포 체크리스트)
  ↓
[S5 뒤 epic root 의 main 머지, 그 뒤 체크리스트대로 이관·시크릿·배포·연기 테스트·과거분 표지: 사람]
```

- 크리티컬 패스: TASK-0a → TASK-0d → TASK-0m → TASK-1(또는 TASK-2). 두 구현 task 는 영향 경로가 겹치지 않는다(TASK-1: `apps/web/lib/db/**`·결과 쓰기 호출부·`server/smoke-marker/**`(저장소 파일 밖)·`app/api/smoke-markers/**`·`scripts/smoke*.mjs`, TASK-2: `server/metrics/smoke-*.ts`·`scripts/ops/**`·배포 체크리스트).
- 두 task 가 함께 기대는 표지 저장소(`smoke-marker-store.ts`)·`formatSmokeRunSummary`·시험 도움 모듈(`test-support/smoke-marker.ts`)·`saveReading` 의 `marker` 인자 타입은 TASK-0a 가 지어 둔다. 그래서 TASK-2 의 TC-006(연기 테스트 요약 줄을 읽는다)이 TASK-1 에 기대지 않는다. 그 자리를 지어도 각 TC 의 다른 스텁 자리 때문에 TASK-0d 의 red-first 가 선다(TASK-0a N절).

### 커버리지

| 대상 | task V |
|---|---|
| REQ-scripts-smoke-mjs-db-001, AC-scripts-smoke-mjs-db-001 | TASK-1 V1(TC-001) |
| REQ-scripts-smoke-mjs-db-002, AC-scripts-smoke-mjs-db-002 | TASK-1 V1(TC-002)·V3(TC-009, baseline green) |
| REQ-scripts-smoke-mjs-db-003, AC-scripts-smoke-mjs-db-003·004 | TASK-1 V2(TC-003·004) |
| REQ-scripts-smoke-mjs-db-004, AC-scripts-smoke-mjs-db-005 | TASK-2 V1(TC-005) |
| REQ-scripts-smoke-mjs-db-005, AC-scripts-smoke-mjs-db-006, EVT-scripts-smoke-mjs-db-01 | TASK-2 V1(TC-006) |
| REQ-scripts-smoke-mjs-db-006, AC-scripts-smoke-mjs-db-007·008, EVT-scripts-smoke-mjs-db-02 | TASK-2 V2(TC-007·008) |
| EVT-scripts-smoke-mjs-db-03·04 | TASK-1 V3(TC-009) |

테스트 계획의 TC 아홉(001~009)은 모두 QA task TASK-0d 가 쓰고(`authors`) 구현 task 둘의 `tested-by` 와 V 에 하나씩 든다. oracle 은 integration 여덟·widget 하나이고 V 의 층과 같다. `baseline: green` 은 TC-009 하나다. device_manual TC 는 없다. PRD 의 must AC 여덟은 모두 위 표의 task V 에 있다. 화면 목록이 비어 UX 문서가 없고 PRD 5절(SEO)·6절(다음 증분) 항목을 구현하는 task 는 없다. 이 에픽은 웹 venture 가 아니다(release.json `target: none`)라 SEO·지표·법적 링크 task 를 두지 않는다.

## N. Notes

- 2026-11-15 S4a 반복 1(lite). 입력 사본에 `findings/` 가 없어 고칠 지문이 없었다. questions.md 에 질문이 없다. 계획 세션은 Source 작업 트리(HEAD `ae6cc422`)를 읽어 `context/TASK-0a.md` 3절에 적었고 그 값은 TASK-0a 가 원격 epic root 에서 다시 확인한다.
- lite 묶음: 게이트를 뺀 task 가 넷(TASK-0a·0d·1·2)이고 구현 task 가 둘이다. TASK-0b 는 없다. TASK-0a(엔지니어, scaffold, deps 없음)가 스텁을 쓰고 인수 테스트는 QA task TASK-0d(deps TASK-0a)가 쓴다.
- 2026-11-15 S4a 반복 2: 반복 1 findings 두 건(게이트 `task_owns_check` `task_path_foreign`, TASK-0a 범위의 `integration_test/acceptance/scripts-smoke-mjs-db/`·`test/acceptance/scripts-smoke-mjs-db/` 가 qa 소유)을 고쳤다. lite 규칙은 TASK-0a 가 인수 테스트를 함께 쓰게 하지만 이 프로젝트의 `owns.qa.source` 가 그 경로를 QA 소유로 묶어 엔지니어 PR 이 `foreign_owned` 로 막힌다. 그래서 TC 아홉의 작성(`authors`)과 시험 파일을 이미 있던 QA task TASK-0d 로 옮기고 TASK-0d 를 TASK-0a 뒤에 뒀다(TC 가 스텁을 import 해야 컴파일된다). `owns.qa.source` 를 넓게 푸는 길(모델의 `sdlc model-config-set`)은 다른 에픽의 QA 소유까지 풀어 고르지 않았다. 묶음 수는 그대로 넷이다. TASK-0a 는 인수 테스트 대신 시험 도움 모듈의 비인수 단위 테스트(V3)를 확인한다.
- TASK-0c 를 두지 않는 까닭: 대상 저장소에 `.github/workflows/ci.yml`(CIC-0001 필수·CIC-0002 acceptance 비필수, 리포트 업로드 단계 있음)이 있고 ADR-0031 7절이 새 CI 체크와 job 을 두지 않기로 했다. CIC-0001 테스트 명령은 이미 인수 테스트를 뺀 `--exclude '**/acceptance/**'` 꼴이다(`ci.yml` 49행). TASK-0a V4 가 이 제외를 확인한다(lite 의 `--exclude-tags acceptance` 항목).
- TASK-0d 를 두는 까닭: 테스트 계획이 integration 층(TC-001~008)을 배정했다. 시험 대역 batch 의 트랜잭션 성질(테스트 계획 N절이 TASK-0b 에 맡긴 확인)과 CLI 프로세스의 playwright 전제를 환경 시험으로 맡고, 반복 2 부터 인수 테스트 TC 아홉도 쓴다.
- 드레인 설정: 작업 디렉토리 루트의 `ultra.config.json` 은 Source 루트 정본(`/Users/green5940/Source/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크라 이 세션은 읽지도 고치지도 않았다(`--restricted` 로 열리지 않는다). ADR-0031 7절과 `ci.yml` 머리 주석이 그 `gates` 다섯 줄이 CIC-0001 과 같다고 적는다. task V 는 그 다섯 명령과 `corepack pnpm test <경로>`·`git diff`·`gh pr view` 만 부르고 환경값 접두가 없다.
- 열린 점(사람·QA). 계획은 아래를 권고대로 두고 진행하되 답이 다르면 해당 task 를 blocked 로 두고 재계획한다.
  1. (닫힘, 쓰기 범위) 인수 테스트 경로의 QA 소유 문제는 반복 2 에서 TC 작성을 TASK-0d 로 옮겨 닫았다(위 반복 2 줄).
  2. (PO, 미리보기 바인딩) `apps/web/wrangler.jsonc` 에 미리보기 전용 D1 바인딩이 없다. 미리보기 판이 운영 D1 을 쓰면 ADR-0031 2.7 배포 전 확인 2대로 미리보기 Worker 에도 시크릿을 둔다. TASK-0a 대응표가 값을 적는다.
  3. (QA, 결과 둘) 연기 테스트가 실제로 개인 결과를 둘 이상 만드는지와 초대 흐름 상대 결과 아이디를 읽을 길은 TASK-0a 대응표가 적는다(테스트 계획 N절이 TASK-0b 에 맡긴 상류 확인). 지금 판 `smoke.mjs` 는 결과 이동이 넷(424·609·712·854행)이라 둘 이상으로 보인다.
- 2026-11-15 S4a 다시 실행(새 실행 반복 1, 승인 `INDEX-scripts-smoke-mjs-db@eae0c69` 뒤). 입력 사본에 `findings/` 가 없고 questions.md 에 질문이 없다. 새 brief 스냅샷의 S3 승인은 `DESIGN-scripts-smoke-mjs-db@de8a37e` 이고 그 묶음의 이 에픽 파일 blob(ADR-0031 `262413e`, test-plan `51e6444`, analytics-spec `4400000`, release.json `a72ee6d`, PRD `d34e6a6`)은 `context/TASK-*.md` 머리 표의 blob 과 모두 같다. 바뀐 것은 프로젝트 `DESIGN.md` blob(`62ffc9e`, 다른 에픽의 쓰기)뿐이고 이 에픽은 화면이 없어(PRD 3절) task·V·TC 배정을 바꾸지 않았다. 다시 견준 결과: must AC 여덟이 모두 task V 에 있고, TC 아홉이 한 task(TASK-0d)의 `authors` 와 구현 task 하나의 `tested-by` 에 하나씩 들며, 구현 task 둘이 TASK-0m 뒤에 나란히 선다.
- TASK-0a 의 `blocked`(PR #561, `scope_violation`)는 이 계획의 범위 결함이 아니다. 근거에 든 경로가 모두 Product 저장소의 다른 에픽 하네스 쓰기(`kind: cross_epic`, `DESIGN.md`·`decisions/adr/0033-…`)다. task 파일의 status·blocked 사유는 S4b 실행 상태라 이 세션은 고치지 않았다(pipeline 「S4b 가 시작된 뒤의 S4a」 불릿). 위반 경로를 지금 owns 로 다시 판정해 되돌리는 길은 `sdlc model-task-unblock scripts-smoke-mjs-db TASK-0a --reason …` 이다.
- 2026-11-15 S4a 다시 실행 반복 2: 반복 1 findings 한 건(게이트 `task_index_sync` `index_mismatch`, 41행 TASK-0a 상태 칸이 todo 인데 task 파일은 blocked)을 고쳤다. INDEX 2절 표의 TASK-0a 상태 칸을 task 파일 그대로 `blocked` 로 맞췄다. task 파일의 status 는 S4b 실행 상태라 고치지 않았다(위 줄). task·V·TC 배정은 바꾸지 않았다.
- 2026-11-15 S4a 다시 실행(새 실행 반복 1, 승인 `INDEX-scripts-smoke-mjs-db@c7a6512` 뒤). 입력 사본에 `findings/` 가 없고 questions.md 에 질문이 없다. 새 brief 스냅샷의 S3 승인은 `DESIGN-scripts-smoke-mjs-db@bcfe02e` 다. 이 에픽 파일 blob(ADR-0031 `262413e`, test-plan `51e6444`, analytics-spec `4400000`, release.json `a72ee6d`, criteria.json `bbfd62a`, PRD `d34e6a6`)은 입력 매니페스트와 `context/TASK-*.md` 머리 표의 blob 과 같다. 바뀐 것은 이번에도 프로젝트 `DESIGN.md` blob(`67b8c1b`, 다른 에픽의 쓰기)뿐이다. 이 에픽은 화면이 없어(PRD 3절) task·V·TC 배정을 바꾸지 않았다. 다시 견준 결과는 앞 실행과 같다. must AC 여덟이 모두 task V 에 있고, TC 아홉은 각각 TASK-0d 의 `authors` 와 구현 task 하나의 `tested-by` 에 든다. 구현 task 둘은 TASK-0m 뒤에 나란히 선다. 작업 디렉토리 루트 `ultra.config.json` 은 여전히 Source 루트 정본으로 이어진 심볼릭 링크라 고치지 않았다. TASK-0a 의 `blocked`(PR #561 `scope_violation`, 근거 경로가 모두 Product 의 다른 에픽 하네스 쓰기 `cross_epic`)도 계획 결함이 아니라서 status 를 고치지 않았다. 되돌리는 길은 위 줄과 같다(`sdlc model-task-unblock scripts-smoke-mjs-db TASK-0a --reason …`). 같은 cross_epic 판정이 두 번 되풀이됐으니(head 5876e03·b9b3859) 사람이 판정 규칙을 확인해야 한다.
- 앞 에픽 시험 영향: S4a 가 본 `conversion-rate`·`yearly-revisit` 시험은 끝 JSON 을 통째로 견주지 않는다(`context/TASK-0a.md` 3절). 그래서 QA 시험 수정 task 를 TASK-2 앞에 두지 않았다. TASK-0a 대응표가 다르게 찾으면 재계획한다(TASK-2 N절).
