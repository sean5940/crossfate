<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: done
epic-key: age-limit-off
task-id: TASK-2
input-docs:
  - .planning/epics/age-limit-off/brief.md
  - .planning/epics/age-limit-off/tasks/TASK-2.md
  - .planning/epics/age-limit-off/context/TASK-2.md
  - .planning/epics/age-limit-off/context/TASK-0a.md
  - .planning/epics/age-limit-off/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 약관 나이 문장 정리·결제 화면 미성년자 취소 안내·판정 집계 명령 (재계획 판 r3)

## 판정 요약

2026-11-17 재계획(Product CR 2ba606c)으로 앞 판이 멈춘 넷(조항 번호 단언, `age-gate.test.ts` 와 V4, 시행일, year-deep 맨 위 안내 줄)이 닫혔다. 이 판은 앞 시도 브랜치 `feat/age-limit-off-TASK-2-r2`(head `2deb187a`)의 코드를 `git show` 로 읽어 옮기고 CR 이 허용한 꼴로 앞 에픽 단위 시험 둘을 고쳤다.

- 멈춤 조건 넷은 성립하지 않았다.
  - `impl/TASK-0a.md` (아)가 그룹 참여 결과를 가르는 칸(`work_group_members.join_request_id is not null`)을 적었다.
  - `LEGAL_AGE_PHRASES.ko.forbidden` 낱말이 남기는 결제 취소 문장에 없다(`age-gate.test.ts` 139행 단언이 green).
  - 날짜를 올리지 않았고 `legal.test.ts` 가 그대로 green 이다.
  - 앞 에픽 시험 수정은 ADR-0036 7절 꼴 넷 가운데 첫째·둘째·셋째만 썼다. 인수 시험 경로는 고치지 않았다.
- 판정 1(task 2절과 다르게 간 곳): luck-deep 결제 화면 시험 진입점 `checkoutScreenElement` 는 `CheckoutScreen` 이 아니라 `Paywall` → `CheckoutForm` 옛 갈래를 그린다. 그래서 TC-007 의 luck-deep 화면은 그 폼 맨 위의 안내 줄을 본다. 그 줄에도 `ux.age_limit_off.03.minor_cancel_notice` 를 달았다. 기간 상품(`period` 있음) 화면에서는 달지 않아 week-deep 화면의 Key 목록은 그대로다. 앞 시도는 `product.id === "luck-deep"` 일 때만 달았고 이 판은 기간 상품이 아닌 모든 폼(luck-deep·match-deep)에 단다. ADR-0036 2.6 이 「luck-deep(·match-deep)」 을 한 화면 갈래로 묶었고 `CheckoutScreen` Key 도 두 상품에 같이 붙기 때문이다.
- 판정 2: year-deep 맨 위 줄은 S4a 가 본 `premium/CheckoutForm.tsx:357` 의 `{!screen && …minorsNote}` 줄이 맞다. `period.minorNotice` 가 있으면 그 줄을 그리지 않는다. week-deep·group-deep 은 `periodCheckoutMinorNotice` 가 `null` 이라 맨 위 줄이 남고 `SaleCheckoutForm.tsx` 는 고치지 않았다.
- 작은 변경 예외는 쓰지 않았다(19파일). 다만 코드가 앞 시도에 이미 있어 impl-plan·impl-worker subagent 없이 이 세션이 옮기고 시험을 돌렸다.

## 영향 파일

| 묶음 | 파일 |
|---|---|
| 판정 집계 | `apps/web/server/metrics/judgment-tally-source.ts`, `apps/web/server/metrics/judgment-tally.ts`, `apps/web/scripts/ops/age-judgment-tally.ts`, `apps/web/server/metrics/__tests__/judgment-tally.test.ts`(신규) |
| 결제 안내 | `apps/web/components/checkout/{CheckoutScreen.tsx,checkout-page.tsx,minor-notice.ts}`, `apps/web/components/fortune-calendar/{PeriodCheckoutBlock.tsx,PeriodCheckoutSection.tsx}`, `apps/web/components/premium/CheckoutForm.tsx`, `apps/web/components/fortune-calendar/__tests__/period-checkout-screen.test.tsx`, `apps/web/components/fortune-calendar/__tests__/period-checkout-minor-notice.test.tsx`(신규) |
| 약관 | `apps/web/i18n/legal/{KR.ko.json,GLOBAL.en.json}`, `apps/web/app/[locale]/legal/[slug]/page.tsx`, `apps/web/components/reactions/privacy-placement.ts`, `apps/web/components/reactions/__tests__/reaction-privacy-page.test.ts`, `apps/web/server/age-gate/__tests__/age-gate.test.ts`, `apps/web/lib/__tests__/legalAgeClause.test.ts`(신규) |

## 판정 집계 SQL (`listPersonalResultBirths`, D1)

```sql
select r.id, r.created_at, json_extract(r.input, '$.date') as birth_date from readings r
where not exists (select 1 from matches m where m.reading_b = r.id)
and not exists (select 1 from work_group_members g where g.result_id = r.id and g.join_request_id is not null)
```

파일 구현은 `matches[*].b` 와 `groups.json` 의 `requestId` 가 있는 멤버를 같은 뜻으로 뺀다. 결제 시작 행은 `select product_id, target_id from purchases where product_id in ('luck-deep', 'year-deep')`, 표지는 `select result_id from smoke_markers` 다.

## 앞 에픽 시험 기대값 수정 (ADR-0036 7절)

| 파일 | 꼴 | 바꾸기 전 | 바꾼 뒤 |
|---|---|---|---|
| `reaction-privacy-page.test.ts` | 첫째(번호 당김) | 제목 「5번」, `4.`·`5.`·`6.`·`15.` | 제목 「4번」, `3.`·`4.`·`5.`·`14.` (단언 4개 그대로) |
| `privacy-placement.ts` 상수 | 첫째 | `{ clauseCount: 14, insertBefore: 4 }` | `{ clauseCount: 13, insertBefore: 3 }` |
| `age-gate.test.ts` | 둘째(뒤집기) | `toBe(true)`, 주석 「지우면 … 함께 고쳐야 한다」 | `toBe(false)`, 주석 「지웠으므로 … 없어야 한다」 |
| `period-checkout-screen.test.tsx` | 셋째(Key 끼우기) | 두 상품이 한 목록(열 Key)을 화면 번호로 나눠 씀 | 상품별 목록. week-deep 열 Key 그대로, year-deep 은 `product_description` 과 `delivery_method` 사이에 `ux.age_limit_off.03.minor_cancel_notice` 하나 |

## 6. 자가검증 기록

| batch | 테스트 | 결과 |
|---|---|---|
| 1 판정 집계 | `apps/web/server/metrics/__tests__/judgment-tally.test.ts` (judgment tally counts · judgment tally output has period and three numbers only · judgment tally source is read only · 개인 결과 목록은 궁합 상대와 그룹으로 들어온 사람을 빼고 그룹을 연 사람은 남긴다 · 생년월일이 없는 결과가 있으면 아이디를 싣지 않은 문장으로 던진다 · 인자가 빠지거나 시작이 끝보다 늦으면 DB 를 열지 않고 종료 코드 1 을 내며 읽기 실패의 오류 줄에도 행 값이 없다 · 기간 안 결과를 세어 다섯 줄을 내고 결제 시작 수는 잴 수 없음으로 쓴다) | 7/7 통과 |
| 2 결제 안내 | `apps/web/components/fortune-calendar/__tests__/period-checkout-minor-notice.test.tsx` (4건), `apps/web/components/fortune-calendar/__tests__/period-checkout-screen.test.tsx` (14건) | `apps/web/components` 92파일 641건 통과 |
| 3 약관 | `apps/web/lib/__tests__/legalAgeClause.test.ts` (2건), `apps/web/components/reactions/__tests__/reaction-privacy-page.test.ts`, `apps/web/server/age-gate/__tests__/age-gate.test.ts`, `apps/web/lib/__tests__/legal.test.ts` | 통과 |

- V1: `integration_test/acceptance/age-limit-off` 의 TC-004·006·007 통과, 건너뜀 0. epic root 에서는 셋 다 red 였다.
- V3 인수 시험 전체(`test/acceptance integration_test/acceptance`): `age-limit-off` 밖 실패가 이 가지 6건, epic root 7건이다. 이 가지의 6건은 모두 epic root 에도 있다(새 실패 0). epic root 에만 있던 하나는 TC-open-to-unlock-049 다.
  - 둘 모두에 있는 6건: TC-epic-20261104-034, TC-scripts-smoke-mjs-db-005·006·007·008, TC-result-expectation-gap-035.
- V3 앞 에픽 묶음(`test/acceptance/epic-20261102 test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104`)을 따로 돌리면 TC-epic-20261104-034 와 함께 009·027 이 red 였다. 009(beforeEach 시간 초과)·027 은 두 파일만 다시 돌리자 22/22 통과해 부하 간헐 실패로 판정했다. 034 는 앞 에픽 시험을 자식 프로세스로 다시 돌리는 묶음 시험이고 epic root 에서도 같은 단언(실패한 시험 1건)으로 red 다.
- V4: 금지 경로 diff 빈 출력. `age-gate.test.ts` 바뀐 줄 둘. 판 파일에서 지운 줄은 나이 문장·나이 조항 제목·조항 블록 줄뿐이고 `updatedAt`·적용일·「바뀐 내용」 줄은 그대로다.
- V5: 게이트 래퍼 `GATE_VERIFY_RESULT=green`. `ui_lint.py apps/web/components/checkout --stack nextjs` 위반 0건(epic root 도 0건).
