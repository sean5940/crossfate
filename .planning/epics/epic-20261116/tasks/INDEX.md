<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-18
last-reviewed: 2026-11-19
status: active
epic-key: epic-20261116
input-docs:
  - .planning/epics/epic-20261116/brief.md
related:
  - .planning/epics/epic-20261116/context/TASK-0a.md
  - .planning/epics/epic-20261116/context/TASK-0d.md
  - .planning/epics/epic-20261116/context/TASK-1.md
  - .planning/epics/epic-20261116/context/TASK-2.md
  - .planning/epics/epic-20261116/context/TASK-3.md
supersedes: null
superseded-by: null
---

# epic-20261116 — Task Index

## 1. 개요

교차운세 결과 유형 세분화 첫 증분이다(lite 경로, ADR-0028·ADR-0039·UXDR-0031·UXDR-0035). 대유형 32 를 그대로 두고 604명 표본에서 2명 이상이 받은 대유형(나눌 수 있는 대유형)마다 소축 하나의 자르는 값으로 세부형 둘을 정한다. 표본에서 1명뿐인 대유형(나눌 수 없는 대유형)은 세부형 하나에 공용 문장 그대로다. 결과는 세 갈래다: 나눌 수 있는 대유형이고 성격 특징에 세부형 문장이 있는 결과(`subtype-trait`), 나눌 수 있는 대유형이고 성격 특징이 모두 소축 문장인 결과(`axis-only`. 성격 제목줄·설명과 재물운 절만 세부형 문장이 되고 반응 항목은 그대로), 나눌 수 없는 대유형의 결과(`undivided`. 그대로). 자르기 표 `SUBTYPE_SPEC` 을 표본에 고정 절차를 돌려 박고 6절 심볼(유형 코드 `t01`~`t32`)·시험 도움·반응 항목 고르기 함수·바꾸기 전 기준을 둔다(TASK-0a). QA 가 TC 여덟을 쓰고 앞 에픽 인수 시험을 새 규칙에 맞춘다(TASK-0d). 세부형 성격·재물 문장 묶음을 유형 반쪽씩 나란히 쓴다(TASK-1·2). 개인 결과 읽기만 성격 절(제목줄·설명·특징)과 재물운 절의 대유형 판정 자리 문장을 세부형 문장으로 바꾸고 세부형 코드를 실으며 모양 없는 묶음 둘과 `trait_feedback` 의 `variant` 를 붙인다(TASK-3). 반응 항목은 지금 규칙이 고른 것에 세부형 문장이 없고 성격 특징 뒤쪽에 세부형 문장이 있을 때만 마지막 자리 하나가 세부형 문장으로 바뀐다. 유형 페이지·궁합·공유 그림·다른 절은 바꾸지 않는다. 배포는 운영자가 ADR-0039 2.10 체크리스트로 한다(release.json `target: none`).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0039 2.1~2.9·6절 전문, N절 확인 항목과 상류 확인 요청, S4a 가 본 Source 값, S4a 가 6절에 맞춰 정한 것), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 머리말·1·4·5절·N절 판단, TC 파일 배치, 고칠 앞 에픽 시험 목록), [context/TASK-1.md](../context/TASK-1.md)(문장 쓰는 규칙, TC-004), [context/TASK-2.md](../context/TASK-2.md)(뒤 16개 유형 목록), [context/TASK-3.md](../context/TASK-3.md)(UXDR-0031·0035·keys.md·화면 명세, TC 원문 여덟, 회귀 보존, 화면·이벤트 자리)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync epic-20261116     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify epic-20261116   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 세부형 자르기 표 `SUBTYPE_SPEC`(나눌 수 없는 대유형은 `null`)을 604명 표본으로 박고(자르기 task), ADR-0039 6절 심볼·시험 도움·반응 항목 고르기 함수를 두며, 바꾸기 전 기준 파일과 옛 결과 덤프를 뽑는다 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 테스트 계획의 TC 여덟을 인수 테스트로 쓰고 env 시험을 두며, 앞 에픽 인수 시험의 `trait_feedback` 매개변수 통째 단언과 반응 항목 고르기 단언을 새 규칙을 받는 꼴로 고친다 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(자르기 표·6절 심볼·바꾸기 전 기준·인수 테스트)가 epic root 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | `TYPE_KEYS` 앞 16개 유형 가운데 나눌 수 있는 대유형의 세부형 성격·재물 문장 묶음(세부형 둘 × 절 둘 × ko·en)을 쓴다 | todo | TASK-0m | 4 |
| [TASK-2](./TASK-2.md) | `TYPE_KEYS` 뒤 16개 유형 가운데 나눌 수 있는 대유형의 세부형 성격·재물 문장 묶음(세부형 둘 × 절 둘 × ko·en)을 쓴다 | todo | TASK-0m | 4 |
| [TASK-3](./TASK-3.md) | 개인 결과 읽기에 세부형을 싣고 나눌 수 있는 대유형의 성격·재물 구획 대유형 판정 자리 문장을 세부형 문장으로 바꾸며, 모양 없는 묶음 둘과 `trait_feedback` 의 `variant` 를 붙인다 | todo | TASK-0m, TASK-1, TASK-2 | 6 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (자르기 표·reach 셈·6절 심볼·시험 도움·바꾸기 전 기준·옛 결과 덤프·스텁(reading.subtype.code)·반응 항목 고르기 함수)
  ↓
TASK-0d (TC 001~008 인수 테스트, env 시험, 앞 에픽 trait_feedback·반응 항목 단언)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (앞 반쪽 유형 문장)  ‖  TASK-2 (뒤 반쪽 유형 문장)
  ↓
TASK-3 (결과 읽기 바꾸기·묶음 둘·variant 이벤트, 통합 흐름)
```

- TASK-0m 뒤 사슬은 둘이다(TASK-0m → TASK-1·2 → TASK-3). TASK-3 은 통합 흐름 task 라 나머지 구현 task 전부에 기댄다.
- TASK-0m 다음 줄에 TASK-1·TASK-2 가 나란히 선다.
- 영향 경로를 나눴다. TASK-1 은 `packages/narrate/src/subtypes/data/types-01-16.ts`, TASK-2 는 `types-17-32.ts`, TASK-3 은 `apps/web/server/result-view/`(`reaction-items.ts` 제외)·`apps/web/components/`·`apps/web/lib/analytics/` 만 고친다. 두 문장 task 가 함께 읽는 값(`SUBTYPE_SPEC`, `sharedTypeSentences`, `subtypeSentenceOverlaps`, 빈 자료 파일 둘, `listKoreanResultSentences()` 이음)과 TASK-3 이 기대는 반응 항목 고르기 함수는 TASK-0a 가 미리 둔다.
- 자르기 표·기준 파일·옛 결과 덤프·반응 항목 고르기 함수(`packages/axes/src/subtypes.ts`, `apps/web/test-support/__fixtures__/`, `apps/web/server/result-view/reaction-items.ts`)는 TASK-0a 뒤에 아무도 고치지 않는다.

### TC 와 파일 배치

TASK-0d(QA)가 TC 여덟을 모두 쓴다(N절 「lite 에서 바꾼 것」). 머리 단언과 공통 규칙은 `context/TASK-0d.md` 2절이다.

| task | tested-by TC | oracle | 파일(작성 task) |
|---|---|---|---|
| TASK-3 | 001 | integration | `integration_test/acceptance/epic-20261116/subtype-coverage.test.ts`(0d) |
| TASK-3 | 002 | integration | `integration_test/acceptance/epic-20261116/subtype-screen.test.ts`(0d) |
| TASK-3 | 003 | integration | `integration_test/acceptance/epic-20261116/subtype-overlap.test.ts`(0d) |
| TASK-1·2·3 | 004(baseline green) | golden | `test/acceptance/epic-20261116/regression.test.ts`(0d) |
| TASK-3 | 005 | integration | `integration_test/acceptance/epic-20261116/determinism.test.ts`(0d) |
| TASK-3 | 006 | integration | `integration_test/acceptance/epic-20261116/reaction-items.test.ts`(0d) |
| TASK-3 | 007 | widget | `test/acceptance/epic-20261116/trait-feedback-variant.test.tsx`(0d) |
| TASK-3 | 008(baseline green) | widget | `test/acceptance/epic-20261116/result-checkout-events.test.tsx`(0d) |
| (env) | 없음 | - | `integration_test/acceptance/epic-20261116/env.test.ts`·`test/acceptance/epic-20261116/env.test.tsx`(0d) |

### 커버리지

| 대상 | task V |
|---|---|
| REQ-epic-20261116-001 | TASK-3 V1(TC-001). 자르기 표와 `reading.subtype` 의 `n`·`axis` 는 TASK-0a V2·V4 |
| REQ-epic-20261116-002, UX-epic-20261116-01 | TASK-3 V2(TC-002. `subtype-trait`·`axis-only`·`undivided` 세 갈래). 문장 자료는 TASK-1·2 V1 |
| REQ-epic-20261116-003 | TASK-3 V2(TC-003). 반쪽 겹침은 TASK-1·2 V1 |
| REQ-epic-20261116-004 | TASK-1 V3·TASK-2 V3·TASK-3 V3(TC-004) |
| REQ-epic-20261116-005 | TASK-3 V1(TC-005 결정성·키 개수)와 TASK-1 V3·TASK-2 V3·TASK-3 V3(TC-004 의 소축 ID·유형 키 목록 대조) |
| REQ-epic-20261116-006 | TASK-3 V1(TC-006). 고르기 함수는 TASK-0a V2·V4 |
| REQ-epic-20261116-007 | TASK-3 V3(TC-007) |
| REQ-epic-20261116-008, UX-epic-20261116-02 | TASK-3 V3(TC-008) |
| AC-epic-20261116-001~008 | TC-001~008 이 `verifies` 로 잇는 위 task V |
| EVT-epic-20261116-01~04(`observes`) | TC-007(01)·TC-008(02·03·04). 작성은 진입 웨이브 TASK-0d(`plan-qa-06`) |

테스트 계획의 TC 여덟(001~008)이 모두 어느 task 의 V 에 있고 모두 자동 TC 다. device_manual·`phase: post_deploy` TC 는 없다. 여덟 모두 TASK-0d 의 `authors` 에만 든다. `baseline: green` 은 TC-004·008 이다. PRD REQ 여덟은 모두 scope in 이고 각각 TASK-1·2·3 의 `implements` 에 있다. must AC 일곱(001~007)과 should AC 하나(008)가 모두 task V 에 있다. 화면 명세 둘은 TASK-3 의 `implements` 에 있다. PRD 에 NFR 이 없다.

## N. Notes

- 재계획(S4a 반복 1, 2026-11-19). S2 가 한 번 더 열려 PRD(blob ee4125b)가 Q-epic-20261116-03 의 권고안 (a)를 옮겼고 S3 가 ADR-0039(blob 32fc59f)·UXDR-0031(20241e1)·UXDR-0035(8e2f3cf)·테스트 계획(77d38e9)·keys.md(403a975)·화면 명세(0292dee·7d236db)·analytics-spec(b4cb04c)을 고쳤다. 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. 앞 판 계획(승인 INDEX-epic-20261116@f019b11)에서 TASK-0a 가 V5 (3)(성격 특징에 세부형 문장이 없는 결과 311명)으로 다시 멈췄고 그 사유를 새 PRD 가 답했다. 이 판은 task 묶음(0a·0d·0m·1·2·3)과 ID·deps·V 수를 그대로 두고 TASK-0m 을 뺀 다섯 파일과 context 다섯을 새 설계로 고쳤다. TASK-0a 는 `todo` 로 되돌렸다(blocked 사유 소절 둘은 남겼다). epic root 에는 이 에픽 코드가 아직 머지되지 않았다(앞 판 워커의 batch 1 커밋은 워커 브랜치에만 있다). 이 세션은 Source 를 읽었고 코드는 돌리지 못했다.
- 이 판에서 달라진 것:
  - 결과 세 갈래(`subtype-trait`·`axis-only`·`undivided`). `axis-only`(지금 표본 311명)는 멈출 까닭이 아니다. 성격 제목줄·설명(`personality.others`)과 재물운 절만 세부형 문장이 되고 반응 항목·항목 키·`variant` 없음은 바꾸기 전 그대로다. 앞 판의 열린 점(AC-epic-20261116-006 이 서지 않을 가능성)은 PRD 가 AC 를 「성격 특징에 세부형 문장이 있는 결과」 로 좁혀 닫혔다.
  - 유형 코드가 `t` + `TYPE_KEYS` 순번 두 자리(`t01`~`t32`)로 바뀌었다(ADR-0039 2.1). 앞 판의 `TYPE_PART_CODE` 대응은 쓰지 않는다. 기준 파일과 TC-004 가 `TYPE_KEYS` 를 순서까지 견준다.
  - 6절에 `typeSentenceIndexOf`·`SubtypeResultKind`·`subtypeResultKindOf`·`subtypeKindFixtures`·`subtypeKindCounts`·`diffUnchangedReactions`·`SubtypeScreenObservation.kind` 가 늘었고 필수 게이트 단위 시험이 아홉이 됐다(`type sentence index matches shared list`). 시험 도움과 `type sentence index…` 시험은 TASK-0a, `apply subtype sentences keeps slots`·`subtype sentences do not overlap`·`subtype sentence lists match shared lengths` 는 TASK-3 이 더한다.
  - 픽스처가 `subtypeKindFixtures()`(세부형 코드마다 하나에 갈래를 붙이고 모자란 갈래는 표본에서 하나씩 덧붙임)로 바뀌었고 기준 파일 `personal` 이 그 id 전부를 담는다.
  - TASK-0a 의 멈춤 조건: (1) 2명 이상인데 나뉘지 않는 대유형 (2) 재물 구획에 유형 단위 출처 없음 (3) `subtype-trait` 표본 0명 (4) 성격 제목줄·설명의 출처가 유형 단위 판정이 아님. S4a 가 Source 에서 본 바로는 (2)·(4)는 걸리지 않고(`domain_b` 구획과 `others` 의 제목줄·설명이 `domain:<영역>_<쪽>` 출처다) (3)은 앞 판 워커 셈 290명이라 걸리지 않는다.
  - TC 원문이 바뀐 곳(TC-002 두 갈래와 문장 수 대조, TC-004 의 `verifies` 에 AC-005 추가와 거짓 통과 사본 여덟, TC-005 는 기준 파일을 읽지 않음, TC-006 갈래별 대조와 `diffUnchangedReactions`, TC-007 (다) `axis-only`)은 `context/TASK-3.md` 2절에 새로 옮겼다. `authors`·`tested-by` 배정은 바뀌지 않았다.
- 테스트 계획과 다르게 정한 것(사람, S4a 승인 때 볼 것): 테스트 계획 4절·N절은 순서를 「TASK-0a 스텁 → 첫 작성 task(TC-001·005) → 자르기 task(`SUBTYPE_SPEC`·`reading.subtype` 배선. TC-001·005 가 여기서 green) → 둘째 작성 task(기준 파일을 뽑고 나머지 여섯 TC)」 로 적고 자르기·배선을 TASK-0a 에 합치지 말라고 했다. 이 계획은 그대로 따르지 못했다.
  - 못 따른 까닭: 그 순서는 게이트 밖 task 가 일곱(스텁·작성 둘·자르기·문장 둘·통합)이라 lite 상한(다섯)을 넘는다. 자르기 task 는 `tested-by` 를 가진 구현 task 라 TASK-0m 뒤여야 하는데(`plan-infra-04`) 둘째 작성 task 는 그 뒤에 와야 해서 진입 웨이브(0a·0b·0d·0p·0q)에 들 수 없다. 기준 파일과 덤프 스크립트 경로(`apps/web/`)는 엔지니어 소유라 QA 작성 task 가 뽑을 수도 없다.
  - 대신 정한 것: TASK-0a 가 자르기 표·시험 도움·기준 파일을 모두 두고 `reading.subtype` 의 `typeKey`·`n`·`axis` 를 실제 값으로 싣되 `code` 만 빈 문자열 스텁으로 남긴다. 갈래(`subtypeResultKindOf`)는 `axis` 를 읽으므로 기준 파일을 뽑기 전에 설 수 있고(테스트 계획 N절이 요구한 것), TC-001·005 는 `code` 를 읽는 단언에서 assertion 으로 실패해 red-first 가 선다(테스트 계획이 지키려던 것). TASK-3 이 `code` 를 채우면 두 TC 가 green 이 된다. 인수 시험은 QA task 하나(TASK-0d)가 TASK-0a 뒤에 여덟을 한 번에 쓴다. 자세한 꼴은 `context/TASK-0a.md` 7절 9·10·12 다.
  - 이 꼴이 받아들여지지 않으면 lite 상한을 풀거나(게이트 밖 task 일곱) full 경로로 옮기는 결정이 필요하다. 그때는 이 계획을 다시 쓴다.
- 앞 판 기록(2026-11-18 재계획과 같은 날 23:44 재대조). 아래 줄 가운데 이 판과 다른 내용은 위 「이 판에서 달라진 것」 이 정본이다.
- 재계획(S4a 반복 1, 2026-11-18). S2 가 다시 열려 PRD(blob 1e288e2)가 Q-epic-20261116-01·02 의 권고안 (a) 둘을 옮겼고 S3 가 ADR-0039(blob 10e4f0b)·UXDR-0031·UXDR-0035·테스트 계획(blob 6a67a95)을 고쳤다. 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. 앞 판 계획(승인 INDEX-epic-20261116@eb05b29)에서 TASK-0a 가 `spec_gap` 으로 멈췄고(나눌 수 없는 대유형 3개, 반응 항목에 유형 단위 문장이 없는 결과 463) 그 두 사유는 새 PRD 가 답했다. 이 판은 task 묶음(0a·0d·0m·1·2·3)과 ID 를 그대로 두고 여섯 가운데 다섯 파일과 context 다섯을 새 설계로 다시 썼다. TASK-0a 는 `todo` 로 되돌렸다(blocked 사유 소절은 남겼다). TASK-0m 은 고치지 않았다. 이 세션은 Source 를 읽었고 코드는 돌리지 못했다.
- 같은 날 23:44 실행의 반복 1 에서 다시 대조했다(findings 없음). task 다섯과 context 다섯이 입력 매니페스트의 blob(PRD 1e288e2, ADR-0039 10e4f0b, UXDR-0031 fe6f0c5, UXDR-0035 01ad1fc, 테스트 계획 6a67a95, keys.md 34496f9, 화면 명세 dfd9751·e412831, analytics-spec 3d4e0eb)과 맞고, Source 에서 다시 본 값(`profile.ts` 269~292행의 성격 특징 규칙, `TYPE_KEYS` 뒤 16개, `pickReactionItems` 호출처와 줄 번호, `.github/workflows/ci.yml`, 선례 스크립트의 `node <경로>.ts` 호출 꼴)이 context 에 적힌 것과 같아 task 묶음과 V 를 바꾸지 않았다.
- 앞 판과 달라진 것:
  - 나눌 수 없는 대유형: `SUBTYPE_SPEC` 칸 `null`, 세부형 하나(`-1`), 문장 묶음 없음. `calibrate-subtypes` 는 표본 1명 유형에서 멈추지 않는다. `SUBTYPE_CODES`(지금 표본 61)·`SUBTYPE_SENTENCE_CODES`(58)로 갈렸고 `variant` 허용 값은 뒤쪽이다. 문장 task 는 자기 반쪽의 나눌 수 있는 대유형에만 쓴다(앞 판 셈으로 15·14 유형).
  - 반응 항목: `selectReactionItems`·`personalityBodySentences` 가 새로 생겼다(ADR-0039 2.6, UXDR-0035). TASK-0a 가 실제 함수와 호출처 바꾸기를 맡고(세부형 출처 문장이 없는 동안은 출력이 같다) TASK-0d 가 화면·반응 API 대조를 `pickReactionItems` 로 하던 앞 에픽 인수 시험을 `selectReactionItems` 로 미리 고친다. TASK-3 이 문장 바꾸기를 걸면 마지막 자리 규칙이 실제로 움직인다.
  - 기준 파일에 `subtypeSections`·`reactionItems` 칸과 `diffUndivided` 가 늘었다(나눌 수 없는 대유형이 바꾸기 전과 같은지 본다). 겹침 검사에 나눌 수 없는 대유형 공용 문장 대조(`against: 'shared'`)가 늘었다.
- 앞 판의 열린 점(AC-epic-20261116-006 의 「나눌 수 있는 대유형의 결과는 세부형 문장 항목이 1개 이상」 이 서지 않을 가능성)은 닫혔다. 앞 판 워커가 그 수를 311명으로 셌고(Q-epic-20261116-03) PRD 가 그 조건을 「성격 특징에 세부형 문장이 있는 결과」 로 좁혔다. 근거가 된 Source 사실(`packages/narrate/src/profile.ts` 269~292행: 같은 방향 A 소축이 셋 이상이면 성격 특징 5개가 모두 소축 문장)은 `context/TASK-0a.md` 5절에 남겼다.
- lite 에서 바꾼 것: TASK-0b 를 두지 않는 것은 lite 그대로다. 단 lite 는 TASK-0a(엔지니어)가 인수 테스트를 쓰게 하는데, 이 저장소의 인수 시험 경로는 Product `pipeline.yaml` `owns.qa.source` 에 들어 엔지니어 PR 이 쓰면 `foreign_owned` 다(epic-20261115-i2 S4a 와 같은 사정). 그래서 진입 웨이브의 QA task TASK-0d(deps 0a)가 `authors` 로 자동 TC 여덟을 가진다(`plan-qa-03`). 테스트 계획이 integration 층을 TC 다섯에 배정해 TASK-0d 의 존재 조건(`plan-qa-05`)도 맞는다. 구현 task 는 lite 기준(1~2개)보다 많은 셋이다. 세부형 문장이 1,624개(지금 표본 58 세부형 × 절 둘 × 7 문장 × ko·en)라 한 task 로 묶을 수 없어 유형 반쪽씩 나란한 두 task 로 나눴다. 게이트 밖 task 는 다섯(0a·0d·1·2·3)으로 lite 상한에 찼다. ADR-0039 N절이 따로 적은 「반응 고르기 task」 와 「화면 묶음·이벤트 task」 는 상한 때문에 따로 세우지 못해 반응 고르기는 TASK-0a(함수·호출처)와 TASK-3(문장 바꾸기로 켜짐)에, 화면 묶음·이벤트는 TASK-3 에 두었다.
- TASK-0a 의 V 에 「인수 테스트를 CI 필수 체크에서 빼는 명령」(`plan-infra-07`): 필수 체크 CIC-0001 은 이미 `corepack pnpm test --exclude '**/acceptance/**'` 로 인수 테스트를 뺀다(ADR-0039 7절). 모든 task 의 CIC-0001 확인이 그 다섯 명령이다. vitest 판의 제외 꼴이 ADR-0009 의 `--exclude-tags acceptance` 와 같은 뜻이다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002(리포트 업로드 단계 포함)가 이미 있고 ADR-0039 7절이 새 job·새 CIC 를 두지 않고 workflow 를 바꾸지 않는다고 정했다.
- 자르기 task 와 기준 뽑기를 TASK-0a 하나에 둔 까닭: 진입 웨이브로 세는 번호는 0a·0b·0c·0d·0p·0q 뿐이다. 픽스처 입력(`subtypeFixtureInputs()`)은 자르기 표가 있어야 정해지고 `baseline: green` 인 TC-004 는 작성 시점(TASK-0d)에 기준 파일을 읽어야 선다.
- ADR 와 다르게 정한 것(Source 사실에 맞춘 것. `context/TASK-0a.md` 7절과 같다):
  1. `isTypeSentenceSource` 는 판정 열쇠가 목록에 들고 판정 값이 `<영역>_positive`·`<영역>_negative` 일 때만 참이다. `domain:A_nuance`(체계가 갈릴 때 붙는 한 줄)는 `auditSystemOf` 로 같은 열쇠 `domain:A` 가 되지만 유형 키가 정하는 문장이 아니고 slot 0 이 제목줄과 겹쳐 그대로 바꾸면 틀린 문장이 든다. ADR-0039 2.4 첫 문장(유형 단위일 때 참)을 따른 좁힘이다.
  2. `buildResultReading` 의 넷째 인자는 이미 올해 운세 요약의 해(숫자)다. ADR 6절의 `options` 를 그 자리에 숫자나 객체로 받게 했다(객체는 `subtypeSentences`·`summaryYear`). 테스트 계획의 호출 꼴 `buildResultReading(input, 'ko', R0, { subtypeSentences: false })` 이 그대로 선다.
  3. 유형 코드: 이 판부터 ADR-0039 2.1 이 정한 `t01`~`t32` 그대로다(앞 판은 `Profile.typeKey` 꼴을 썼다). `typeSentenceIndexOf` 는 지금 코드에서 출처 `slot` 그대로다(`context/TASK-0a.md` 7절 11). `subtypeKindFixtures`·`subtypeKindCounts` 는 `reading.subtype` 칸 없이도 같은 갈래를 내는 낮은 층 함수 `subtypeKindOfFeatures` 로 구현한다(7절 10. 기준 파일을 기존 파일을 고치기 전에 뽑아야 해서다).
  4. 바꾸기 전 기준은 base 커밋 worktree 가 아니라 TASK-0a 브랜치에서 뽑는다. 무인 워커는 다른 worktree 로 옮겨 명령을 돌릴 수 없다. 대신 `dump-subtype-regression` 이 `--base-commit` 대비 기존 파일이 하나라도 바뀌었으면 종료 1 로 멈추는 가드를 두고, TASK-0a 가 새 파일만 더한 커밋에서 뽑는다(`plan-qa-09`: 두 번 뽑아 같은지와 `--check`). 테스트 계획 4절은 「시험 작성 task 가 뽑는다」 고 적었지만 덤프 스크립트와 기준 파일 경로(`apps/web/`)가 엔지니어 소유라 TASK-0a 가 뽑고 TASK-0d 는 읽는다.
  5. `calibrate-subtypes` 출력에 `reach` 칸을 더했다(유형 단위 문장이 있는 표본 수, 반응 항목에 그런 문장이 없는 표본 수, 마지막 자리가 바뀔 표본 수, 갈래별 표본 수 `kinds` 와 `axis-only` 가 나오는 대유형 수, 나눌 수 있는 대유형인데 `others` 에 유형 단위 문장이 없는 표본 수, 나눌 수 없는 대유형끼리 공용 문장 겹침). ADR-0039 2.4·N절이 자르기 task 에 맡긴 셈을 같은 스크립트가 낸다.
  6. ADR-0039 2.7 은 `selection-base.json` 이 달라진다고 적었지만 그 골든은 `buildReadingBundle` 을 바로 불러 `buildResultReading` 을 거치지 않는다. 바꾸기를 `buildResultReading` 에만 두면 달라지지 않는다. 달라졌을 때만 다시 뽑게 했다(TASK-3 2절).
  7. 필수 게이트 단위 시험 `subtype sentences do not overlap`·`subtype sentence lists match shared lengths`(나눌 수 있는 유형 전부)는 두 문장 반쪽이 모두 있어야 green 이라 TASK-3 이 더한다. TASK-1·2 는 자기 반쪽 단위 시험을 둔다. `select reaction items swaps last slot only`·`reaction keys match selected items` 는 TASK-0a 가 더한다.
  8. `dump-subtype-regression --check-all`(모든 픽스처의 성격·재물 문장과 반응 항목까지 기준과 견줌)을 더했다. TASK-0a 가 호출처를 `selectReactionItems` 로 바꾼 뒤에도 어느 결과도 달라지지 않았는지 보는 한 번짜리 확인이다. TASK-3 뒤에는 쓰지 않는다.
- 앞 에픽 시험:
  - `trait_feedback` 매개변수 통째 단언과 `pickReactionItems` 로 화면·API 반응 항목을 견주는 단언(QA 소유)은 TASK-0d 가 진입 웨이브에서 먼저 고친다(파일 목록은 `context/TASK-0d.md` 7절). `variant` 를 보내고 마지막 자리 규칙을 켜는 TASK-3 보다 앞이라 「시험을 고치는 QA task 를 앞에 둔다」 규칙에 맞는다. 앞 에픽 TC ID 는 이 에픽 trace 에 없어 TASK-0d 의 `authors` 에 적지 않았다. 그래서 S4a 게이트의 `tc_rewritten_after`·`tc_rewrite_unordered` 는 이 고침을 보지 못한다.
  - 세부형 문장으로 글이 달라지거나 마지막 반응 항목 글을 글자로 단언한 앞 에픽 인수 시험(스냅숏이 아닌 본문 단언)이 더 있는지는 TASK-3 V6 에서 드러난다. 미리 다 알 수 없어 QA task 를 앞에 두지 못했다. 드러나면 TASK-3 이 `needs_test_fix` 로 멈추고 사람이 QA 시험 수정 task 를 더하는 재계획을 정한다(lite 상한이 이미 찼다).
  - Product `pipeline.yaml` 의 `owns.qa.snapshots` 에 `test/acceptance/*/__golden__/**` 꼴 glob 이 있는지 확인하고 없으면 더한다(`sdlc model-config-set`). 없으면 TASK-3 이 앞 에픽 렌더 스냅숏 때문에 `needs_test_fix` 로 멈출 수 있다.
- 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본(`/Users/green5940/Source/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크라 이 세션이 읽지도 고치지도 않았다(sdlc-plan 처리 절차 3). ADR-0039 7절이 「`settings/local-gates.json` 의 `gates` 다섯 명령과 CIC-0001 명령이 순서·글자가 같다」 고 적었다. 이 계획의 task V 명령 접두는 `corepack pnpm test`·`bash ~/.ai-config/scripts/ultra/gate_verify.sh`·`git diff --stat`·`git log --oneline`·`gh pr list`·`python3 ~/.ai-config/scripts/sdlc/ui_lint.py`·`node apps/web/scripts/calibrate-subtypes.ts`·`node apps/web/scripts/dump-subtype-regression.ts`·`node apps/web/scripts/ops/dump-selection.ts` 다. 정본 allowlist 가 이 `node …` 접두를 받지 않으면 단계 루프 게이트 `ultra_config_check` 의 WARNING 으로 보인다. 그때 사람이 정본에 해당 `Bash(node <경로>:*)` 를 더한다(앞 판 TASK-0a 워커는 `calibrate-subtypes` 를 돌려 셈 값을 냈다).
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크)는 두지 않았다. release.json `target` 이 `none` 이라 해당 없다(`plan-infra-08`). 동의 배너·`trackEvent` 는 epic-20261102(ADR-0024)가 운영에 두었다.
- 외부 도구 등록부(`references/infra/integrations.md`): 새로 붙이는 외부 도구가 없다. 웹은 기존 Cloudflare Workers + OpenNext 와 D1, 지표는 기존 GA4 장치 그대로다(ADR-0039 2.10). 그래서 `stack_references:` 에 등록부 절차 문서를 넣지 않았다.
- 사람 대기:
  - 운영 배포: ADR-0039 2.10 체크리스트로 운영자가 한다(S6 는 열리지 않는다). 세부형 요약 기록(나눌 수 없는 대유형 목록, 마지막 자리가 바뀐 결과 수 포함), 운영자 자기 결과 재확인, D1 반응 저장 확인, 배포 전 기준선(`reaction-tally`), GA4 사용자 정의 측정기준 `variant`·주요 이벤트 `trait_feedback`, epic-20261115-i2 배포일과 겹침, 지인 발송 기록, 선조치 가정 둘의 배포 뒤 확인이 사람 몫이다. 체크리스트 파일(`deploy-checklist.md`)을 만드는 task 는 두지 않았다(TC·AC 가 없다).
- 상류 확인 요청: ADR-0039 N절의 요청 다섯은 조건부이고 S4b 에서 사실이 드러날 때 연다. 그 자리: 「2명 이상인데 나뉘지 않는 대유형」·「유형 단위 출처가 없을 때」(재물)·「성격 특징에 세부형 문장이 있는 표본 결과가 0」·「성격 제목줄·설명이 대유형 판정 자리가 아닐 때」 는 TASK-0a V5 (1)·(2)·(3)·(4), 「epic-20261115-i2 와 같은 판정 자리」 는 TASK-3 V6. 워커는 `BLOCK_REASON=spec_gap` 으로 멈추고 사유에 그 항목과 셈 값을 적는다.
- 남은 위험:
  - TASK-0a 는 자르기·시험 도움 셋·기준 덤프·스텁·반응 항목 고르기를 함께 맡아 한 워커 세션(3600초)에 끝나지 않을 수 있다. 끝나지 않으면 batch 단위로 끊어 `needs_human` 으로 멈춘다. 앞 판 워커가 남긴 batch 1 커밋이 있으면 이 판과 다른 곳을 고쳐 이어 쓴다(TASK-0a N절).
  - TASK-1·2 는 각 840·784 문장(앞 판 셈)을 쓴다. 한 세션에 못 끝내면 유형 단위로 끊는다. 문장의 뜻이 세부형에 맞는지는 시험이 보지 못하고 PR 검토와 배포 체크리스트 3 이 본다.
  - 공유 그림 sha256(TC-004)은 기준을 뽑은 환경과 시험 환경의 글꼴·렌더러 판이 같아야 한다. 기준은 워커 머신에서 뽑고 시험도 로컬에서 돈다(ADR-0049).
  - 세부형을 가르는 소축 값(`computeAxes().subAxes`)은 기준 시각을 읽지 않는 출생 읽기에서 나오고 결과 읽기의 유형 키는 기준 시각을 받는 읽기에서 나온다. 두 유형 키가 같다는 것은 ADR-0026 결정성에 기댄다. 다르면 TC-001(`reading.subtype.typeKey` 가 그 결과 유형 키)이 잡는다.
  - 마지막 반응 항목이 바뀌는 결과에서 그 항목에 이미 저장된 반응은 화면에서 빠진다(ADR-0039 2.6). 시험으로 두지 않았고 배포 뒤 확인 항목이다.
