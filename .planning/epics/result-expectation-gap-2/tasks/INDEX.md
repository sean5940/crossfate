<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-28
last-reviewed: 2026-11-29
status: active
epic-key: result-expectation-gap-2
input-docs:
  - .planning/epics/result-expectation-gap-2/brief.md
related:
  - .planning/epics/result-expectation-gap-2/context/TASK-0a.md
  - .planning/epics/result-expectation-gap-2/context/TASK-0d.md
  - .planning/epics/result-expectation-gap-2/context/TASK-1.md
  - .planning/epics/result-expectation-gap-2/context/TASK-2.md
  - .planning/epics/result-expectation-gap-2/context/TASK-3.md
  - .planning/epics/result-expectation-gap-2/context/TASK-4.md
supersedes: null
superseded-by: null
---

# result-expectation-gap-2 — Task Index

## 1. 개요

개인 무료 결과를 약속에 맞추기 2회차다(lite 경로, ADR-0054·UXDR-0050). 결과 본문 문서 순서를 운세 요약 → 유료 안내 자리 → 유형 덩어리로 바꾼다. 폭 1024 이상에서는 유료 안내 자리가 있으면 칸 자리만 옮겨 두 단으로 둔다. 결과 화면과 불러오는 중 표시 머리 칸 맨 앞에 Key 단 서비스 이름 줄을 둔다. 유료 안내 자리 골든은 B(출발 브랜치와 main 의 merge-base)에서 다시 뽑는다. 순서·두 단에 기대는 기존 시험은 순서 상수와 Key 로 고친다. 배포는 S6 가 `cloudflare-workers` 로 한다(release.json).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(출발 브랜치 전제, ADR-0054 2.3~2.5·6절·확인 항목, Key 레지스트리), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 공통 규칙·TC 원문·실행 환경, 2.6 기존 시험 맞추기), [context/TASK-2.md](../context/TASK-2.md)(2.1·2.2·2.7, 구현 순서), [context/TASK-1.md](../context/TASK-1.md)(7절 CIC-0002), [context/TASK-3.md](../context/TASK-3.md)(TC-006 원문, TASK-4 가 읽는다), [context/TASK-4.md](../context/TASK-4.md)(Q-result-expectation-gap-2-01 답, ADR-0054 2.6·테스트 계획 5절 새 판, TASK-4 몫)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync result-expectation-gap-2     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify result-expectation-gap-2   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 출발 브랜치 전제와 ADR-0054 확인 항목을 답하고, 유료 안내 자리 골든을 B 에서 뽑으며, 시험 도움을 실제로 두고 나머지 6절 심볼은 스텁으로 둔다 | done | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 테스트 계획의 자동 TC 일곱을 인수 테스트로 쓰고, 결과 본문 순서·두 단에 기대는 기존 인수 시험을 순서 상수와 Key 로 고친다 | done | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(확인 답·골든·시험 도움·스텁·인수 테스트·기존 시험 맞추기)가 epic root 에 머지된 것을 확인하는 머지 게이트 | done | TASK-0a, TASK-0d | 2 |
| [TASK-2](./TASK-2.md) | 결과 본문을 운세 요약 → 유료 안내 자리 → 유형 덩어리 순서로 조립하고, 폭 1024 이상 두 단을 칸 자리만으로 두며, 결과 화면과 불러오는 중 표시 머리에 Key 단 서비스 이름 줄을 둔다 | blocked | TASK-0m | 5 |
| [TASK-1](./TASK-1.md) | CIC-0002 인수 테스트 job 에 Playwright Chromium 받기 단계 하나를 더한다 | todo | TASK-0m, TASK-2 | 3 |
| [TASK-3](./TASK-3.md) | (계획에서 뺌, TASK-4 가 이어받음) 접힘 밖 덩어리 TC-006 과 남은 순서 몫 시험 고치기 | dropped | TASK-0m, TASK-2 | 5 |
| [TASK-4](./TASK-4.md) | TASK-2 을 막은 시험 고치기(시험 수정)와 남은 순서 몫 시험 셋·TC-006 작성 | blocked | _N/A_ | 6 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
[사람 대기 1: origin/epic/result-expectation-gap 을 epic root 에 들인다]
  ↓
TASK-0a (전제·확인 1~14·B·골든·시험 도움·스텁)
  ↓
TASK-0d (자동 TC 일곱·env 시험·기존 시험 맞추기)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-2 (순서·두 단·서비스 이름 줄·게이트 시험 여섯)  ←  TASK-4 (qa 시험 수정: 순서 몫 시험 넷·legacy-rewrites·TC-006, TASK-2 PR 가지에 머지)
  ↓
TASK-1 (infra: CIC-0002 브라우저 단계)
```

- TASK-0m 뒤 사슬은 둘이다(TASK-0m → TASK-2 → TASK-1).
- TASK-4 는 하네스가 만든 시험 수정 task 다(`test-fix-for: TASK-2`). frontmatter 선행은 없지만 TASK-2 PR 가지에서 자르고 그 가지에 머지된다. 머지되면 하네스가 TASK-2 를 다시 연다.
- TASK-3 은 `dropped` 다(반복 2, N절). 게이트 밖 task 는 0a·0d·1·2·4 다섯이다.
- 구현 task 는 TASK-2 하나다(ADR-0067). 순서 상수·두 단·서비스 이름 줄이 같은 부품 묶음 `apps/web/components/result-layout/` 과 조립 상수를 함께 고쳐 나누면 영향 경로가 겹친다.
- TASK-1 은 인프라 소유 `.github/workflows/ci.yml` 이라 따로 둔다. TASK-2 뒤에 둔 까닭은 tested-by(TC-004·009)가 TASK-2 뒤에야 green 이기 때문이다. import 의존은 없다.
- TC-006 을 TASK-2 의 순서 변경 위에서 쓰는 까닭은 `context/TASK-3.md` 2절이다(`baseline: green` 이 순서 변경에 기댄다). TASK-4 가 TASK-2 PR 가지 위라 그 조건을 채운다.
- 영향 경로:
  - TASK-0a: `apps/web/test-support/`(새 도움·`__fixtures__/paid-slot-golden/`·단위 시험), `apps/web/scripts/dump-paid-slot-golden.ts`, `apps/web/scripts/qa/result-layout-probe.ts`, `apps/web/package.json` 스크립트 한 줄, `apps/web/components/result-layout/`(`ux-key-2.ts`·`messages.ts` 의 `getResultServiceName`·스텁 셋), `.planning/epics/result-expectation-gap-2/impl/`.
  - TASK-0d: `test/acceptance/`·`integration_test/acceptance/`(이 에픽 디렉터리와 고칠 기존 시험).
  - TASK-2: `apps/web/server/result-view/`(순서 상수·조립), `apps/web/components/result-layout/`, `apps/web/app/[locale]/result/[id]/`(페이지·`loading.tsx`), 결과 레이아웃 CSS, 비인수 단위 시험.
  - TASK-1: `.github/workflows/ci.yml` 의 CIC-0002 블록.
  - TASK-4: `integration_test/acceptance/epic-20261104/task5-result.test.ts`, `integration_test/acceptance/result-expectation-gap/page-order.test.ts`·`wide-layout.test.ts` 의 순서 몫, (순서 단언이 따로 있으면) `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts`, 새 `test/acceptance/result-expectation-gap-2/folded-out-chunks.test.ts`, `test/acceptance/result-expectation-gap-2/legacy-rewrites.md`, 그 구현 문서. 모두 QA 소유이고 TASK-2·TASK-1 과 파일이 겹치지 않는다.

### TC 와 파일 배치

| task(tested-by) | TC | oracle | 파일(작성 task) |
|---|---|---|---|
| TASK-2 | 001 | integration | `test/acceptance/result-expectation-gap-2/body-order.test.ts`(0d) |
| TASK-2 | 002(baseline green) | integration | `test/acceptance/result-expectation-gap-2/paid-slot-entry.test.ts`(0d) |
| TASK-2 | 003(baseline green) | golden | `test/acceptance/result-expectation-gap-2/paid-slot-golden.test.ts`(0d) |
| TASK-2, TASK-1 | 004 | integration | `integration_test/acceptance/result-expectation-gap-2/wide-layout.test.ts`(0d) |
| TASK-2 | 005 | integration | `test/acceptance/result-expectation-gap-2/service-name-line.test.ts`(0d) |
| TASK-4 | 006(baseline green) | integration | `test/acceptance/result-expectation-gap-2/folded-out-chunks.test.ts`(4) |
| TASK-2 | 007(baseline green) | widget | `test/acceptance/result-expectation-gap-2/events.test.tsx`(0d) |
| (S6 뒤 사람) | 008(device_manual, post_deploy) | device_manual | 시험 코드 없음. TASK-2 V5 가 서명 준비물을 PR 에 둔다 |
| TASK-2, TASK-1 | 009 | integration | `integration_test/acceptance/result-expectation-gap-2/fortune-top.test.ts`(0d) |
| (env) | 없음 | - | 두 루트의 `result-expectation-gap-2/env.test.*`(0d) |

### 커버리지

| 대상 | task V |
|---|---|
| REQ-result-expectation-gap-2-001, UX-result-expectation-gap-2-01 | TASK-2 V2(게이트 시험 `result body child order is fortune first`)·V3(TC-001)·V4(TC-009) |
| 테스트 계획 5절 「고치는 기존 시험」(ADR-0054 2.6 새 판) | TASK-4 V2·V5(TC-epic-20261104-001 순서 몫, page-order TC-result-expectation-gap-001, TC-036 순서 줄)·V6(TC-034, `legacy-rewrites.md`) |
| REQ-result-expectation-gap-2-002 | TASK-0a V3(골든, B)·V4, TASK-2 V3(TC-002·003) |
| REQ-result-expectation-gap-2-003 | TASK-2 V2(판정·격자 줄·CSS 게이트 시험)·V4(TC-004), TASK-1 V2·V3 |
| REQ-result-expectation-gap-2-004, UX-result-expectation-gap-2-02 | TASK-0a V2(Key 상수·이름 값), TASK-2 V2(서비스 이름 게이트 시험 둘)·V3(TC-005) |
| REQ-result-expectation-gap-2-005 | TASK-0a V2(`countFoldedOutChunks`)·V5(다), TASK-0d V4(옛 TC-035 (3) 다시 쓰기), TASK-4 V4(TC-006) |
| REQ-result-expectation-gap-2-006 | TASK-2 V3(TC-007), V5(정적 검사) |
| AC-result-expectation-gap-2-001~007 | TC-001~009 가 `verifies` 로 잇는 위 task V. AC-005 의 운영 주소 확인은 TC-008 서명(S6 뒤) |
| EVT-result-expectation-gap-2-01~04(`observes`) | TC-007. 작성은 진입 웨이브 TASK-0d(`plan-qa-06`) |

테스트 계획의 TC 아홉이 모두 어느 task V 에 있다. 자동 TC 여덟 가운데 일곱은 TASK-0d, TC-006 은 TASK-4 의 `authors` 에만 든다. `baseline: green` 은 TC-002·003·006·007 이다. device_manual 은 TC-008 하나이고 `phase: post_deploy` 라 S5 에서 서명을 요구하지 않는다. PRD REQ 여섯은 모두 scope in 이고 각각 어느 task 의 `implements` 에 있다. must AC 다섯(001·002·003·006·007)이 모두 task V 에 있다. 화면 명세 둘은 TASK-2 의 `implements` 에 있다. PRD 에 NFR 이 없다.

## N. Notes

- 2026-11-29 S4a 새 실행 반복 1(sid …01491716125b4e93d). 입력 사본에 `findings/` 가 없다. 상류 blob 이 아래 반복 2 판과 모두 같다: ADR-0054 04a2780e, 테스트 계획 f7835ab8, questions a5db5424, elicitation-log 039d790e, release.json 55d7de3a, PRD 88aaa63, keys.md 31d182f, 화면 명세 dcda5c6·5662af9, analytics-spec a8e8d48. 그래서 task 묶음·V·context 사본을 바꾸지 않았다. 다시 점검한 것은 아래와 같다.
  - must AC 다섯이 task V 에 있다(`plan-po-01`). 자동 TC 여덟은 한 task 의 `authors` 에만 든다: 0d 가 일곱, TASK-4 가 TC-006(`plan-qa-03`).
  - 게이트 밖 열린 task 는 0a·0d·1·2·4 다섯이다. TASK-3 은 `dropped` 다. 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크다. 이 세션은 읽지 못했고 고치지 않았다.
  - 남은 위험(반복 2 와 같다): lite_check 가 `dropped` 를 세면 커밋된 TASK-3 파일을 사람이 지워야 한다.
- 2026-11-29 S4a 재계획 반복 2. 직전 findings 한 줄(lite_check `lite_tasks_over`: 게이트 밖 task 6개)을 고쳤다.
  - 고친 것: 옛 TASK-3(QA, todo)의 일을 TASK-4(QA 시험 수정, TASK-2 PR 가지 위)에 합치고 TASK-3 을 `dropped` 로 두었다. 게이트 밖 task 는 0a·0d·1·2·4 다섯이다. TASK-3 파일은 커밋돼 있어 지우지 않고 상태만 바꿨다. TASK-4 는 하네스가 만들어 원장 `test_fix_requested` 행이 기대는 task 라 지우거나 줄이지 않았다.
  - TASK-4 에 더한 것: 2절에 page-order(TC-result-expectation-gap-001)·wide-layout(TC-036)·prior-acceptance(TC-034, 순서 단언이 따로 있을 때만)·새 `folded-out-chunks.test.ts`(TC-006)·`legacy-rewrites.md`. frontmatter 에 TC-006 의 `tested-by`·`authors`(TASK-3 에서 `authors` 를 뺐다, `plan-qa-03`). V4~V6 과 반복 2 소절. 입력에 `context/TASK-3.md`.
  - 합친 까닭: 둘 다 같은 규칙(순서 상수 import, `context/TASK-4.md` 3·4절)으로 QA 시험을 고치는 일이다. TASK-4 가지는 TASK-2 의 새 순서 위라 TC-006 의 `baseline: green` 이 작성 직후 선다. 반복 1 이 TASK-3 을 TASK-2 뒤로 미룬 까닭이 여기서 풀린다. TASK-4 가 머지되면 TASK-2 V4 가 받아들이던 「고치지 않음(상류 확인)」 행도 남지 않는다.
  - 남은 위험: lite_check 가 `dropped` task 를 세는지는 이 세션이 확인하지 못했다. 센다면 커밋된 task 파일을 지울 길이 없어 묶음을 다섯으로 줄일 수 없다. 그때는 사람이 TASK-3 파일을 지우는 커밋을 한다.
  - 사람 대기 5(TASK-4 다시 돌리기)는 그대로다. `model-task-unblock` 사유에 「TASK-3 몫을 합쳤다」 를 덧붙여도 된다.
- 2026-11-29 S4a 재계획 반복 1. 입력 사본에 `findings/` 가 없다. 바뀐 상류는 S3 재진입 판이다: ADR-0054 04a2780e, 테스트 계획 f7835ab8, questions.md a5db5424, elicitation-log 039d790e. 바뀐 내용은 Q-result-expectation-gap-2-01 선조치 답(추천안)이다. AC-result-expectation-gap-2-001 이 AC-epic-20261104-001 의 순서 문장을 대신하고(CR 없음) 순서를 단언하는 앞 에픽 시험은 순서 몫만 `RESULT_BODY_CHILD_ORDER` import 꼴로 고친다. PRD·화면 명세·6·7절·TC 링크 줄은 바뀌지 않았다.
  - 지금 상태: TASK-0a·0d·0m done. TASK-2 는 구현과 게이트가 green 인 draft PR #909 를 두고 `needs_test_fix` 로 막혀 있다. 하네스가 만든 시험 수정 task TASK-4 가 옛 규칙(「유형 먼저를 글로 정한 시험은 고치지 않는다」) 때문에 `needs_human` 으로 멈췄다.
  - 고친 것: TASK-4 는 본문 2·4절을 그대로 두고 입력에 `context/TASK-4.md`(새 규칙 사본)를 더하고 N절에 재계획 소절을 붙였다. TASK-3(todo)에 남은 순서 몫 시험 셋(page-order TC-result-expectation-gap-001, TC-036 순서 줄, TC-034)과 `legacy-rewrites.md` 고치기를 더했다. 새 task 는 만들지 않았다. 게이트 밖 task 가 이미 여섯(TASK-4 는 하네스가 만들었다)이라 lite 상한 다섯을 더 넘기지 않으려는 것이다. TASK-2 는 범위·V 를 바꾸지 않고 N절에 재계획 소절만 붙였다. `context/TASK-3.md` 의 해시를 새 판으로 바꾸고 `context/TASK-0d.md` 4절 머리에 옛 판 표지를 달았다.
  - 나눈 까닭: TASK-2 V4 는 `legacy-rewrites.md` 「고치지 않음(상류 확인)」 행의 red 를 받아들인다. 그래서 TASK-2 를 막은 새 red 는 TC-epic-20261104-001 하나뿐이고 TASK-4 가 그것만 고치면 TASK-2 가 선다. 나머지 셋은 TASK-2 머지 뒤 TASK-3 이 epic root 에서 고친다. 고친 시험은 상수를 import 하므로 TASK-2 전후 어느 판에서도 같은 뜻이다.
  - 표 상태 칸을 task 파일에 맞췄다(0a·0d·0m done, 2·4 blocked). TASK-3 검증 항목 수가 3 에서 5 로 늘었다.
- 2026-11-28 S4a 반복 1 첫 생산. 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. 입력은 S3 승인 판이다: ADR-0054 8bb53b1, 테스트 계획 022665c, PRD 88aaa63, keys.md 31d182f, 화면 명세 dcda5c6·5662af9, analytics-spec a8e8d48, release.json 2ced910.
- 게이트 밖 task 는 다섯(0a·0d·1·2·3)으로 lite 상한에 찼다. TASK-0b 는 두지 않는다(lite). 인수 시험 경로가 QA 소유라 TASK-0d(QA)가 `authors` 로 자동 TC 일곱을 가진다(앞 증분 i4 선례, `plan-qa-03`). integration 층 TC 가 있어 TASK-0d 의 존재 조건(`plan-qa-05`)도 맞는다. TC 가 스물을 넘지 않아 TASK-0p 로 나누지 않았다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002 가 이미 있다. ADR-0054 7절이 더하라고 한 CIC-0002 한 단계는 인프라 소유라 구현 task TASK-1(`owner_function: infra`)이 맡는다.
- `plan-infra-07`: CIC-0001 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 테스트를 뺀다. 모든 task V 의 게이트가 그 다섯 명령이다.
- 테스트 계획·ADR 과 다르게 정하거나 보충한 것(사람이 S4a 승인 때 볼 것):
  1. TC-006 작성 시점: 테스트 계획 4절은 TC-006 을 진입 웨이브 첫 작성 task 몫(`baseline: green`)으로 적었다. 그러나 관측 결과 「목록 첫 항목의 `key` 가 `fortune_summary`」 가 TASK-2 의 순서 변경 전에는 실패한다. 그래서 TASK-2 뒤 QA task TASK-3 이 쓴다(`context/TASK-3.md` 2절). TC 글과 단언은 그대로다.
  2. 기존 시험 맞추기(ADR-0054 2.6): ADR 은 「고친 파일과 단언 목록은 TASK-0a 가 N절에 적는다」 고 했다. 시험 파일이 QA 경로라 TASK-0d 가 고치고 `test/acceptance/result-expectation-gap-2/legacy-rewrites.md` 에 목록을 쓴다. TASK-0a 는 확인 7 로 출발 목록만 적는다. 고친 시험은 순서 상수·판정 함수를 import 해 TASK-2 전후에 같은 뜻으로 선다.
  3. 확인 답과 B 의 자리: ADR 은 「N절에 적는다」 고 했다. 워커가 Product 를 쓰지 못해 `impl/TASK-0a.md` 「확인 기록」 과 골든 첫 줄 `sourceCommit` 에 둔다. TC-003 의 B 상수는 그 값을 옮긴다.
  4. 확인 항목 9~14 를 더했다(`context/TASK-0a.md` 6절): 결제 화면·지연 흐름·구매 픽스처 도움 자리, open-to-unlock 01 Key, 시험용 앱 서버 길, epic root 의 인수 시험 실패 목록(`impl/baseline-red.json`), playwright 명령 꼴, CIC-0002 컨테이너 줄 유무.
  5. `getResultServiceName` 실제·`measureResultLayoutForTest` 실제를 TASK-0a 에 두었다. 스텁이면 TC-005 머리 단언과 TC-004·009 가 assertion 이 아닌 오류로 서서 red_first 판정이 받지 않는다(`plan-qa-07`).
- 사람 대기:
  1. 출발 브랜치(닫혔다. 2026-11-29 재계획 때 TASK-0a 가 done 이다): 2026-11-28 S4a 가 본 epic root `epic/result-expectation-gap-2` 는 main 머리(904d30c6)와 같다. ADR-0054 1절·2.5 가 전제한 옛 epic 브랜치(`origin/epic/result-expectation-gap`, TASK-25 두 단 배치 등 main 에 없는 커밋)가 들어 있지 않다. main 판에는 `ResultPageFrame`·`layout.ts`·`getResultServiceName` 이 없다. 이 머지는 QA·엔지니어·인프라 경로를 한꺼번에 바꿔 역할 하나의 task PR 로 하면 `scope_violation` 이다. 사람이 S4b 전에 epic root 에 `origin/epic/result-expectation-gap` 을 머지해(충돌 해결 포함) push 한다. 그 전에는 TASK-0a 가 V5 (가)로 `needs_human` 멈춘다. 사람이 옛 브랜치를 들이지 않기로 정하면 ADR-0054 2.2·2.3·6절의 「옛 브랜치에 있다」 는 전제가 무너지므로 S3 로 돌린다.
  2. 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본(`/Users/.../Source/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크다. 이 세션은 `--restricted` 라 읽지 못했고 고치지 않았다(sdlc-plan 처리 절차 3). 사람이 정본에서 아래를 확인한다.
     - `allowlist`: `Bash(git merge-base:*)`(TASK-0a 전제·B), `Bash(git worktree:*)`(B worktree), `Bash(git cat-file:*)`(TC-003 머리 단언은 시험 안이라 무관하나 워커 확인용), `corepack pnpm --filter @crossfate/web paid-slot:golden` 꼴과 `corepack pnpm --filter @crossfate/web release:build` 꼴, `Bash(corepack pnpm --filter @crossfate/web exec playwright install:*)`·`Bash(corepack pnpm exec playwright install:*)`(TASK-0a 확인 6·13, TASK-1 V3), `Bash(node apps/web/scripts/:*)`(TASK-0a V4 의 `result-layout-probe.ts`), `Bash(python3 ~/.ai-config/scripts/sdlc/seo_static.py:*)`, `Bash(python3 ~/.ai-config/scripts/sdlc/ui_lint.py:*)`.
     - `tc_runners`: TC-004·009 가 실제 브라우저를 띄운다. task 검증과 S5 가 돌리는 자리에서 Chromium 이 받아져 있어야 한다. 필요하면 `prepare` 에 브라우저 받기 명령을 둔다.
     - `gates` 마지막 줄에 `release.json` 의 `build.command` 를 두는 규칙(sdlc-plan 처리 절차 4 웹 venture)은 `release:build` 가 S6 의 필수 환경 값을 요구해 게이트로 두면 늘 red 일 수 있다(앞 증분 i4 와 같은 판단). 사람이 정한다. 이 계획은 TASK-2 V5 로 대신 확인한다.
  3. 앞 에픽 AC 의 「유형 먼저」 문장: 닫혔다(2026-11-29, Q-result-expectation-gap-2-01 선조치 답, 위 재계획 줄). 선조치라 배포 뒤 사람이 확인한다. 사람이 CR 쪽을 고르면 시험 코드는 그대로이고 앞 에픽 PRD 만 CR 로 고친다.
  4. 운영자 몫(ADR-0054 2.7): GA4 에서 `checkout_view` 주요 이벤트 표시, 배포 뒤 결과 화면을 폭 375·1280 에서 한 번 보기, 판정 표본 공유 횟수와 날짜 기록. TC-008 서명은 S6 뒤.
  5. TASK-4 다시 돌리기(2026-11-29): TASK-4 는 워커 사유 `needs_human` 으로 blocked 라 하네스가 스스로 다시 집지 않는다. 모델이 `sdlc model-task-unblock result-expectation-gap-2 TASK-4 --reason "Q-result-expectation-gap-2-01 선조치 답으로 테스트 계획 5절이 TC-epic-20261104-001 순서 몫 고치기를 정했다"` 를 부른다. 이 계획은 상태 칸을 손으로 바꾸지 않았다. TASK-4 가 TASK-2 PR 가지에 머지되면 하네스가 TASK-2 를 다시 연다.
- 상류 결함(Product, 이 세션은 고치지 않는다):
  1. release.json `adr` 칸: 닫혔다. 2026-11-29 입력 판(55d7de3a)은 `ADR-0054` 다.
  2. 테스트 계획 TC-006 의 `baseline: green` 이 관측 결과 둘째 줄과 어긋난다(위 보충 1). 이 계획은 작성 시점을 미뤄 피했다. S3 를 다시 열 일이 있으면 그 줄을 「목록 첫 항목이 결과 본문 첫 직계 자식이다」 꼴로 고칠지 본다.
  3. ADR-0054 7절 명령 2 의 `--filter @crossfate/web exec` 꼴: playwright 가 루트 `package.json` 에만 있어 그 꼴이 바이너리를 못 찾을 수 있다. TASK-0a 확인 13 이 답하고 TASK-1 이 도는 꼴을 쓴다.
  4. ADR-0054 1절과 화면 명세가 「옛 브랜치를 바탕으로 main 을 들인 epic 브랜치」 를 전제했으나 epic root 가 main 에서 갈라졌다(사람 대기 1).
- 외부 도구 등록부(`references/infra/integrations.md`): 새 외부 서비스가 없다. 웹은 등록부의 Cloudflare Workers + OpenNext 줄, 지표는 GA4 줄 그대로다. Playwright Chromium 받기는 기존 개발 의존성이다.
- 남은 위험:
  - TASK-0a 의 확인 열넷·인수 시험 전체 한 번·골든 뽑기를 한 세션에 못 끝낼 수 있다. batch 커밋과 이어받기를 적었다.
  - 결과 본문 안 덩어리 여유가 0 이다. TASK-2 가 덩어리를 늘리면 TASK-3 이 멈춘다.
  - 옛 브랜치를 들이며 생기는 충돌 해결이 결과 화면 코드를 바꿀 수 있다. TASK-0a V4 가 골든과 epic root 렌더를 견준다.
  - 화면의 시각 품질(여백·서비스 이름 줄 모양)은 시험이 보지 않는다. S5 화면 검토가 시안과 나란히 본다.
