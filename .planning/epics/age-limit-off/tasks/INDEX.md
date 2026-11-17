<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-15
last-reviewed: 2026-11-17
status: active
epic-key: age-limit-off
input-docs:
  - .planning/epics/age-limit-off/brief.md
related:
  - .planning/epics/age-limit-off/context/TASK-0a.md
  - .planning/epics/age-limit-off/context/TASK-0d.md
  - .planning/epics/age-limit-off/context/TASK-1.md
  - .planning/epics/age-limit-off/context/TASK-2.md
  - .planning/epics/age-limit-off/context/TASK-3.md
supersedes: null
superseded-by: null
---

# age-limit-off — Task Index

## 1. 개요

교차운세 생년월일 입력의 만 14세 미만 제한을 한국어판에서 풀고 영어판은 만 13세 미만만 거절한다(lite 경로, ADR-0028). 생년월일을 받는 세 서버 경로(개인 결과·궁합 초대 상대·그룹 참여)가 언어판별 런타임 스위치 `AGE_GATE_KO`·`AGE_GATE_EN`(값이 없으면 ko 없음·en 13, Worker 시크릿)을 요청마다 읽는 `checkBirthAge` 하나로 거절을 가르고, 두 값을 `14` 로 두면 이 에픽 전 동작·문구로 돌아간다. 한국어 약관·처리방침의 만 14세 미만 문장을 지우고 영어판은 만 13세 문장으로 바꾸며, luck-deep·year-deep 결제 화면에 같은 미성년자 결제 취소 안내를 두고, 판정 날 운영자가 쓸 읽기 전용 집계 명령 `age-judgment-tally` 를 더한다. GA4 에는 아무것도 더하지 않고 나이 키를 막는 단위 시험을 둔다(ADR-0036, UXDR-0029). 배포는 운영자가 체크리스트로 한다(release.json `target: none`).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0036 6절 원문, 2.1, 고정 문구·Key, 확인 항목과 S4a 가 본 Source 값), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 1·4·5절, 상류 확인 3 처리, 시험 파일 배치), [context/TASK-1.md](../context/TASK-1.md)(ADR-0036 2.2~2.4·2.7, S4a 청사진, TC 넷, AC 넷), [context/TASK-2.md](../context/TASK-2.md)(ADR-0036 2.5·2.6·2.8, TC 셋, AC 셋), [context/TASK-3.md](../context/TASK-3.md)(ADR-0036 2026-11-17 재승인본 2.1·2.3·2.8·6절의 미래 생년월일 결정, 테스트 계획 5절 끝 줄, S4a 가 본 Source 값)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync age-limit-off     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify age-limit-off   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0036 6절 새 심볼을 스텁으로 두고 여러 task 가 함께 쓰는 나이 계산·상수·Key 는 실제 값으로 채우며, ADR-0036 N절 확인 항목을 Source 에서 확인해 적는다 | done | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 테스트 계획의 TC 일곱을 인수 테스트로 쓰고 이 에픽 전 판에서 골든 셋을 뽑으며, 시험 환경을 확인하는 env 시험을 두고, 나이 문장 변경으로 빨개질 epic-20261102 약관·처리방침 골든 TC 둘에 준비 줄을 더한다 | done | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·공용 값·확인 기록, 인수 테스트·골든·앞 에픽 골든 TC 준비 줄)가 epic root 에 머지된 것을 확인하는 머지 게이트 | done | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 생년월일을 받는 세 서버 경로가 언어판별 런타임 스위치(`AGE_GATE_KO`·`AGE_GATE_EN`, 기본 ko 없음·en 13)를 읽는 `checkBirthAge` 하나로 거절을 가르게 하고, 거절 안내·폼·연기 시험·GA4 나이 키 금지 시험을 맞춘다 | done | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 약관·처리방침의 만 14세 미만 문장을 한국어판에서 지우고 영어판은 만 13세 문장으로 바꾸며, 개인 결과 결제 화면 둘에 같은 미성년자 결제 취소 안내를 두고, 판정 집계 명령 `age-judgment-tally` 를 읽기 전용으로 만든다 | done | TASK-0m | 5 |
| [TASK-3](./TASK-3.md) | 미래 생년월일 거절을 `checkBirthAge` 의 `future_date` 갈래로 옮기고, 판정 집계가 생성 시각보다 뒤의 생년월일을 만 14세 미만으로 세지 않게 하며, 단위 시험 둘을 더한다 | todo | TASK-0m | 5 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (스텁·공용 값·나이 계산·확인 기록)
  ↓
TASK-0d (TC 001~007 인수 테스트, 골든 셋, env 시험, epic-20261102 TC-018·040 준비 줄)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (스위치·거절 지점·폼·연기 시험·GA4 단위 시험)  ‖  TASK-2 (약관·결제 안내·판정 집계)  ‖  TASK-3 (미래 생년월일 future_date·집계 child 제외)
```

- TASK-0m 다음 줄에 셋이 나란히 선다. 구현 task 사이에 deps 가 없다(게이트 밖 task 다섯). TASK-1·2 는 done 이고 TASK-3 은 그 둘이 머지된 epic root 위에서 돈다.
- 두 구현 task 가 함께 쓰는 값(`ageOnKst`·`isUnderMinAge`, Key 상수, `LEGAL_AGE_PHRASES`·`LEGAL_AGE_CLAUSE_EN`, `MINOR_CANCEL_NOTICE_KO`, `CHILD_AGE_LIMIT`·`PAYMENT_START_ROW_PRODUCTS`·`PAYMENT_START_MEASURABLE`, `AGE_GATE_CHECKPOINTS`)은 TASK-0a 가 실제로 둔다(`plan-qa-07`). 그래서 TASK-2 의 집계는 TASK-1 의 스위치에 기대지 않는다.
- 같은 파일을 두 구현 task 가 고치지 않게 나눴다. TASK-1 은 `server/age-gate/`·`lib/parse.ts`·`lib/birth-submit.ts`·`server/groups/result-creator.ts`·폼·폼 페이지·`i18n/ko|en/ui.json`·`lib/analytics/age-signal.ts`·`scripts/smoke*`, TASK-2 는 `i18n/legal/`·약관 렌더·`components/checkout/`·`PeriodCheckoutBlock.tsx`·`server/metrics/judgment-tally*`·`scripts/ops/age-judgment-tally.ts` 다.

### TC 와 파일 배치

TASK-0d(QA)가 TC 일곱을 모두 쓴다(N절 「lite 에서 바꾼 것」). 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채우는 값만 견준다.

| task | tested-by TC | oracle | 파일(작성 task) | 파일 머리 공통 단언 |
|---|---|---|---|---|
| TASK-1 | 001 | integration | `integration_test/acceptance/age-limit-off/task1-gate.test.ts`(0d) | `ageOnKst` 픽스처 나이, `AGE_GATE_CHECKPOINTS` 셋 이상, `AGE_LIMIT_OFF_UX_KEYS` |
| TASK-1 | 003 | golden | `integration_test/acceptance/age-limit-off/task1-revert.test.tsx`(0d, jsdom) | 골든 `source_commit`·원천 확인, `LEGACY_UNDER_AGE_TEST_FILES` 있음 |
| TASK-1 | 002 | widget | `test/acceptance/age-limit-off/task1-en-form.test.tsx`(0d) | `AGE_LIMIT_OFF_UX_KEYS`, 영어 문맥 |
| TASK-1 | 005 | widget | `test/acceptance/age-limit-off/task1-ga4.test.tsx`(0d) | GA4 대역 동작 |
| TASK-2 | 004 | integration | `integration_test/acceptance/age-limit-off/task2-legal.test.ts`(0d) | `LEGAL_AGE_CLAUSE_EN`, `LEGAL_AGE_PHRASES` 원천, 골든 `source_commit` |
| TASK-2 | 006 | integration | `integration_test/acceptance/age-limit-off/task2-tally.test.ts`(0d) | `CHILD_AGE_LIMIT`, `PAYMENT_START_ROW_PRODUCTS`, `PAYMENT_START_MEASURABLE` |
| TASK-2 | 007 | integration | `integration_test/acceptance/age-limit-off/task2-checkout.test.ts`(0d) | `AGE_LIMIT_OFF_UX_KEYS`, `MINOR_CANCEL_NOTICE_KO` 가 골든에 한 번 |
| (env) | 없음 | - | `integration_test/acceptance/age-limit-off/env.test.ts`·`test/acceptance/age-limit-off/env.test.tsx`(0d) | 없음 |

TC-007 머리의 `periodCheckoutMinorNotice('year-deep')` 단언은 TASK-2 자기 몫 함수라 TASK-2 전에는 그 단언에서 red 다. 같은 파일의 다른 TC 를 막지 않는다(파일에 TC 는 007 하나다).

### 커버리지

| 대상 | task V |
|---|---|
| REQ-age-limit-off-001·002·003·005, UX-age-limit-off-01 | TASK-1(TC-001·002·003·005) |
| REQ-age-limit-off-004·006·007, UX-age-limit-off-02·03 | TASK-2(TC-004·006·007) |
| REQ-age-limit-off-001·006 의 미래 생년월일 갈래(ADR-0036 2.1·2.8, AC 밖 단위 시험 둘) | TASK-3(TC-001·003·006 회귀, V1 단위 시험) |
| AC-age-limit-off-001~007 | TC-001~007 이 `verifies` 로 잇는 위 task V |
| EVT-age-limit-off-01(`observes`) | TC-006(TASK-2). 작성은 진입 웨이브 TASK-0d |
| EVT-age-limit-off-02·03(`observes`) | TC-005(TASK-1). 작성은 진입 웨이브 TASK-0d |

테스트 계획의 TC 일곱(001~007)이 모두 어느 task 의 V 에 있고 모두 자동 TC 다. device_manual·`phase: post_deploy`·`baseline: green` TC 는 없다. 일곱 모두 TASK-0d 의 `authors` 에만 든다. PRD REQ 일곱은 모두 scope in 이고 각각 TASK-1·2 의 `implements` 에 있다. must AC 여섯(001~006)과 could AC 하나(007)가 모두 task V 에 있다. 화면 명세 셋도 구현 task 의 `implements` 에 있다. PRD 에 NFR 이 없다.

## N. Notes

- 재계획(2026-11-17 S4a 다시 연 반복 1, 둘째. S3 재승인 — ADR-0036 blob c973c05, 테스트 계획 blob c68c6ca). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. TASK-0a·0d·0m·1·2 는 모두 done 이다(INDEX 표의 TASK-2 상태 칸을 task 파일대로 done 으로 맞췄다). 재승인본이 S4b 발견을 받아 더한 결정 가운데 코드가 바뀌는 셋을 새 구현 task TASK-3 으로 두었다: (1) `checkBirthAge` 의 `future_date` 갈래와 거절 지점이 이 함수만으로 판정하기(ADR-0036 2.1·2.3, 지금은 TASK-1 이 `isFutureBirthDate` 로 거절 지점에서 따로 거른다), (2) 판정 집계가 생성 시각보다 뒤의 생년월일을 child 로 세지 않기(2.8, 지금 `judgment-tally.ts:41` 은 음수 나이를 child 로 센다), (3) 6절 `JUDGMENT_TALLY_READ_COLUMNS` 키 이름 `readings`. 단위 시험 둘(`future birth date rejected when gate off`·`judgment tally does not count future birth dates as child`)은 AC 밖이라(테스트 계획 5절 끝 줄) TC 가 아니라 TASK-3 V1 이 본다. TASK-3 의 `tested-by` 는 바뀐 코드가 지나는 TC-001·003·006(이미 green, 회귀 확인)이다. 나머지 새 결정(`server-only` 표지 없음, 폼 `underAgeNotice` props, 쓰지 않는 `birthDateInputBounds`)은 이미 구현된 그대로를 ADR 이 받아들여 task 가 필요 없다. 배포 전 확인 3(`cf:preview`)은 운영자 몫이다(아래 「사람 대기」). done task 의 본문과 context 사본은 고치지 않았다. lite 규칙의 「구현 task 1~2개」 를 넘어 구현 task 가 셋이 됐다. 앞 둘이 done 이라 합칠 곳이 없고 게이트 밖 task 는 다섯으로 lite 상한 안이다.
- 재계획(2026-11-17 S4a 다시 연 반복 1, S3 재승인 — Product CR 2ba606c 로 ADR-0036 blob 이 09c08c85 로, 테스트 계획이 75e9a622 로 바뀌었다). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. TASK-2 워커가 처리방침 나이 조항을 조항째 지우자 `reaction-privacy-page.test.ts` 조항 번호 단언이 빨개지고 `age-gate.test.ts:138` 과 V4 가 맞서며 시행일 시험이 고정돼 있어 `spec_gap` 으로 두 번째 멈췄다(TASK-2 blocked 사유 2026-11-17). CR 이 ADR-0036 2.5(시행일·개정일 올리기 보류, 번호 당김, 낱말 단언 뒤집기, 이전 판 글도 지움)·2.6(year-deep 폼 맨 위 Key 없는 안내 줄 빼기)·7절(앞 에픽 단위 시험 기대값 허용 꼴 넷)과 테스트 계획 1절·TC-004·TC-007·5절을 고쳤다. 고친 곳: TASK-2(status todo, 2절에 `privacy-placement.ts`·`reaction-privacy-page.test.ts`·`age-gate.test.ts` 두 줄·`premium/CheckoutForm.tsx` year-deep 줄, 날짜 무변경, 3절 멈춤 조건을 허용 꼴 넷으로, V3·V4 범위, N절에 앞 시도 브랜치 `feat/age-limit-off-TASK-2-r2` head `2deb187a` 옮기기 안내), `context/TASK-2.md`(새 원본 해시, 2.5·2.6·7절·테스트 계획 5절·TC-004·TC-007 새 원문). 고칠 앞 에픽 시험은 모두 `apps/web/**/__tests__/` 단위 시험이라 엔지니어 task 가 고친다. 인수 시험 경로 수정은 필요 없다(TASK-0d 준비 줄이 epic-20261102 TC-018·040 의 번호 조각까지 이미 뺐다). task 구성·deps·TC 배정은 그대로다. TASK-0a·0d·0m·1 은 done 이라 본문과 context 사본을 고치지 않았다(`context/TASK-0d.md` 3절에 테스트 계획 5절의 옛 글이 남는다).
- 재계획(2026-11-16 S4a 다시 연 반복 1, S3 재승인 — Product CR b9c985f 로 ADR-0036 blob 이 20d61e7 로, 테스트 계획이 e4b67fb 로 바뀌었다). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. TASK-2 워커가 `apps/web/components/fortune-calendar/__tests__/period-checkout-screen.test.tsx:54-73` 의 year-deep Key 순서 `it.each` 가 새 `ux.age_limit_off.03.minor_cancel_notice` 요소로 빨개지는 것을 확인해 `spec_gap` 으로 멈췄고(TASK-2 blocked 사유), CR 이 ADR-0036 2.6·3절 Risks·7절과 테스트 계획 5절을 「year-deep 기대 목록에 새 Key 하나를 `product_description` 과 `delivery_method` 사이에 끼우고 상품별로 나눈다, week-deep 과 다른 단언은 그대로」 로 고쳤다. 고친 곳: TASK-2(status todo, 2절에 그 단위 시험 파일, 3절 멈춤 조건을 CR 결과로, V3 에 `apps/web/components/fortune-calendar` 시험 통과, V4 에 그 파일 diff 범위, N절 재계획 줄), `context/TASK-2.md`(원본 해시, 2절 CR 결과와 7절 줄 원문, 2a절 테스트 계획 5절 원문). 그 시험은 인수 시험 경로가 아니라 엔지니어 task 가 고칠 수 있다(TASK-1 도 `apps/web/**/__tests__/` 단위 시험을 고쳐 머지됐다). 그래서 QA task 를 앞에 두지 않는다. task 구성·deps·TC 배정은 그대로다. TASK-0a·0d·0m·1 은 done 이라 본문과 context 사본을 고치지 않았다(그 사본이 인용한 ADR 2.1·2.2~2.4·2.7·6절·N절 표와 TC 원문은 새 승인본과 글자가 같다. 다른 곳은 테스트 계획 5절 year-deep 줄 하나이고 `context/TASK-0d.md` 3절에 옛 글이 남는다).
- 재계획(2026-11-15 S4a 다시 연 반복 1, PRD 재승인 4d4884f·S3 재승인 075d4a9). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. TASK-0a 첫 워커가 luck-deep 은 결제 확인 전 구매 행을 만들지 않는다고 확인해 `spec_gap` 으로 멈췄고, Product CR d89091a 가 ADR-0036 2.8·6절(`PAYMENT_START_MEASURABLE = false`), REQ·AC·TC-age-limit-off-006(셋째 숫자 「잴 수 없음」)을 고쳤다. 고친 곳: TASK-0a(status todo, `PAYMENT_START_MEASURABLE` 실제 값, V4 (자) 는 기록만, V5 단언), TASK-0d V2 머리 단언, TASK-2 3절·V2, context 네 파일의 원본 해시와 바뀐 원문(`context/TASK-0a.md` 1·2·4·5절, `context/TASK-2.md` 3·4·5절). task 구성·deps·TC 배정·파일 배치는 그대로다. 다른 TC 와 ADR 절은 두 승인본 사이에 글자가 같다.
- 첫 계획(S4a 반복 1). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. questions.md 의 Q-age-limit-off-01 은 사람이 (나)로 답해 닫혔다(PRD·ADR 기본값에 들어 있다).
- lite 에서 바꾼 것: TASK-0b 를 두지 않는 것은 lite 그대로다. 단 lite 는 TASK-0a(엔지니어)가 인수 테스트를 쓰게 하는데, 이 저장소의 인수 시험 경로는 Product `pipeline.yaml` `owns.qa.source` 에 들어 엔지니어 PR 이 쓰면 `foreign_owned` 다(type-intro-pages-32 S4a 반복 1 findings `task_path_foreign`). 그래서 진입 웨이브의 QA task TASK-0d(deps 0a)가 `authors` 로 자동 TC 일곱을 가진다(`plan-qa-03`: QA 소유, 스텁 task 에 의존). 게이트 밖 task 는 넷(0a·0d·1·2)이다.
- TASK-0a 의 V 에 「인수 테스트를 CI 필수 체크에서 빼는 명령」 을 따로 두지 않은 까닭(`plan-infra-07`): 필수 체크 CIC-0001 은 이미 `corepack pnpm test --exclude '**/acceptance/**'` 로 인수 테스트를 뺀다(`.github/workflows/ci.yml` 49행, ADR-0036 7절). TASK-0a V1 이 그 다섯 명령이 green 인지 본다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001(다섯 명령)과 CIC-0002(JSON 리포터와 `ultra-acceptance-report` 업로드)가 이미 있다. ADR-0036 7절은 새 job·새 CIC 를 두지 않고 「main 에 이미 있으면 workflow 를 바꾸지 않는다」 고 정했다. 업로드의 `if-no-files-found: ignore`·`retention-days` 가 ADR 원문과 다르고 `on:` 에 `pull_request`·`push` 가 남은 것(하네스 ADR-0049)은 이 에픽 범위 밖이다.
- TASK-0d 를 만든 까닭: 테스트 계획이 integration 층을 TC 다섯에 배정했다(`plan-qa-05`). 인수 테스트 작성, 골든 추출, epic-20261102 골든 TC 준비 줄이 모두 QA 소유 경로라 이 task 로 모았다(sdlc-plan 처리 절차 4, 시험을 고치는 QA task 를 앞에 둔다). TC 가 일곱이라 TASK-0p 로 나누지 않는다.
- 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본(`/Users/green5940/Source/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크라 이 세션이 읽지도 고치지도 않았다(sdlc-plan 처리 절차 3, `--restricted` 로 링크 대상도 열리지 않는다). ADR-0036 7절이 「`settings/local-gates.json` 의 `gates` 다섯 명령과 CIC-0001 명령이 순서·글자가 같다」 고 적었고 모든 task V 의 CIC-0001 명령은 그 다섯 줄이다. 이 계획의 task V 가 쓰는 명령 접두는 `corepack pnpm test`·`corepack pnpm install`·`corepack pnpm typecheck`·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build`·`git diff`·`git grep`·`git merge-base`·`gh pr list`·`node --check scripts/smoke.mjs`·`bash ~/.ai-config/scripts/ultra/gate_verify.sh`·`python3 ~/.ai-config/scripts/sdlc/ui_lint.py` 다. 정본 allowlist 가 `git grep`·`git merge-base`·`node --check` 를 받지 않으면 단계 루프 게이트 `ultra_config_check` 의 WARNING 으로 보인다. 그때 사람이 정본에 그 접두를 더한다.
- 판정 집계의 「개인 결과」 집합(ADR-0036 2.8 과 AC-age-limit-off-006): S4a 가 본 Source 에서 궁합 상대와 그룹 참여 결과도 `readings` 행이고 ADR-0018 전환율 SQL 은 그것을 빼지 않는다(`context/TASK-0a.md` 5절 (아)). ADR-0036 2.8 이 「같은 SQL 조건으로 뺀다」 고 이미 정해 두었으므로 TASK-2 가 집계 SQL 에서 뺀다. 전환율 정의는 고치지 않는다.
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크)는 두지 않았다. release.json `target` 이 `none` 이라 해당 없다(`plan-infra-08`). `ultra.config.json` `gates` 의 마지막 운영 빌드 줄은 CIC-0001 의 `corepack pnpm build` 가 이미 맡는다(release.json `build.command` 와 같은 글자).
- 사람 대기:
  - 운영 배포: ADR-0036 2.9 체크리스트로 운영자가 한다(S6 는 열리지 않는다). 배포 전 시크릿 없음 확인, 배포 전 `cf:preview` 에서 `.dev.vars` 의 `AGE_GATE_EN` 을 `13`·`14`·`off` 로 바꿔 가며 `/en` 거절이 따라 바뀌는지 보기(따라 바뀌지 않으면 배포하지 않는다), 배포 전 판정 집계 한 번, 배포 끝 시각(판정 기간 시작), 조기 중단 때 시크릿 두 값 `14`, 판정 날 집계가 사람 몫이다. 체크리스트 파일(`deploy-checklist.md`)을 만드는 task 는 두지 않았다. TC·AC 가 없고 운영자 기록이라 배포 PR 에서 운영자가 만든다.
- 열린 점(사람): 테스트 계획 N절 상류 확인 요청 셋은 승인된 ADR-0036 이 고치지 않아 열려 있다. S4a 의 처리:
  1. 판정 집계 CLI 본체 함수가 6절에 없다: TC-006 은 테스트 계획대로 세 함수를 조합한다. CLI 인자 오류는 TASK-2 V2 의 단위 시험이 본다.
  2. 폼 컴포넌트 이름·그룹 참여 진입점·그룹 참여 Key: S4a 가 본 이름을 `context/TASK-0d.md` 2절에 적었고 TASK-0a 가 확인해 기록한다(`BirthForm`·`JoinForm`, `group-actions.ts`).
  3. epic-20261102 골든 TC-018·040: 세 선택지 가운데 「견줌에서 나이 문장을 빼는 준비 줄」 을 TASK-0d 에 두었다(기대값 무변경, 엔지니어가 QA 골든을 고치지 않는다). 사람이 다른 답(골든을 다시 쓴다, CR)을 주면 TASK-0d 준비 줄을 그 답대로 바꾸는 QA task 를 다시 계획한다.
- 상류 확인 요청:
  1. (PO) ADR-0036 N절과 테스트 계획은 「TASK-0a 가 ADR N절에 적는다」 고 했지만 S4b 는 Product 를 쓰지 못한다. TASK-0a 의 확인 기록은 `impl/TASK-0a.md` 와 PR 본문에 남는다. ADR N절로 옮기는 일은 PO·사람 몫이다.
  2. (엔지니어, 조건부) TASK-0a 가 그룹 참여 결과를 가를 칸이 없다고 확인하면 TASK-2 는 `spec_gap` 으로 멈추고 CR(AC-age-limit-off-006)이 필요하다(ADR-0036 2.8). luck-deep 결제 시작 행 갈래는 아래 「재계획」 대로 CR 로 닫혔다. year-deep 결제 화면을 통째로 견주는 앞 에픽 시험 갈래도 2026-11-16 CR b9c985f 로 닫혔다(ADR-0036 2.6 CR 결과, 맨 위 「재계획」 줄).
- 남은 위험:
  - 인수 테스트를 TASK-0d 로 옮긴 것이 lite 게이트의 「TASK-0a 가 자동 TC 를 모두 `authors` 로 가진다」 류 검사와 어긋나면 다음 반복 findings 로 받는다. 그때 소유 규칙과 lite 규칙 가운데 어느 쪽을 바꿀지는 사람 몫이다.
  - TASK-1 의 오류 요소 Key 갈림(나이 거절일 때만 `01.under_age_notice`)은 S4a 청사진이다(keys.md N절 「S4a 청사진이 어느 쪽을 남길지 정한다」). 궁합 초대 폼에서 나이 거절일 때 `partner_error` Key 가 빠진다. 그 Key 로 나이 거절을 찾는 앞 시험은 S4a 가 본 범위에 없다(`form-errors.json` 은 `badDate` 만 담는다).
  - 연기 시험 실행은 무인 워커가 못 한다. TASK-1 PR 정독 때 사람이 돌린다.
