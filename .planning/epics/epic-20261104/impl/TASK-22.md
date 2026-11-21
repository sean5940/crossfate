---
doc-type: impl
epic-key: epic-20261104
task-id: TASK-22
created: 2026-11-15
status: done
---

# TASK-22 구현 문서: 결제 미리보기 카드 안 글을 card 위 불투명 text·muted 로 그리고 색 투명도 클래스를 걷는다

## 판정 요약

### S5 되돌림 3회차 (2026-11-15, 브랜치 `feat/epic-20261104-TASK-22-r2`)

- 서명 SGN-epic-20261104-09 가 TC-epic-20261104-047 을 fail 로 둔 까닭은 글자 대비가 아니었다. 서명 기록(`verdict.json`)에 따르면 `contrast-audit.ts` 11개 측정이 모두 미달 0 이었고 match-deep `preview_card` 11개 노드와 결과 공유 「공유」 는 통과 노드로 나왔다. 실패는 측정 범위였다. luck-deep `preview_card` 가 통과·미달 어디에도 나오지 않았다.
- 원인은 점검 도구의 화면 목록이다. `apps/web/scripts/qa/contrast-audit.ts` 의 `checkout-luck-deep` 이 `/result/{p1ResultId}/checkout` 을 열었다. 그런데 `seed-fixtures.ts` 는 P1 에 열기 전 luck-deep 구매를 넣는다. 이미 산 결과의 결제 주소는 결과 화면으로 넘어가므로 그 측정은 결과 화면을 쟀다. 도구는 HTTP 200 만 보고 넘어감을 몰라 미달 0 으로 통과시켰다.
- 서명 세션의 보충 측정(구매 없는 P2 의 `/result/{p2}/checkout`)에서 luck-deep `preview_card` 14개 노드는 모두 통과였다(text 14.75·muted 5.87·gold-soft 7.51 등). 그래서 화면 코드는 그대로 두고 점검 도구만 고쳤다.
- 고친 것은 둘이다. (1) `checkout-luck-deep` 은 구매 없는 P2 로 연다(`/result/{p2ResultId}/checkout`). (2) `auditContrast` 가 연 뒤의 주소(`page.url()`)가 요청 주소와 경로가 다르면 그 화면을 「다른 주소로 넘어갔다」 미달 1 로 센다. 같은 종류의 거짓 통과가 다시 조용히 지나가지 않게 하려는 것이다.
- 시드는 바꾸지 않았다. 영수증 화면(`receipt`)과 결과 화면이 P1 의 열기 전 구매를 쓴다. `seed-fixtures.ts` 머리 주석에 P1 결제 주소가 넘어간다는 사실만 더했다.
- 가정: `apps/web/scripts/qa/` 는 엔지니어 task(TASK-6)가 만든 `apps/web` 아래 도구라 QA 잠금 대상(인수 시험·테스트 실행 환경)이 아니라고 보았다. task 5절 V5 의 경로 범위(`apps/web/**`)에도 든다.
- 크기가 작아 impl-plan·impl-worker subagent 를 띄우지 않고 워커 세션이 직접 고쳤다.
- 개발 서버에서 실제 `contrast-audit.ts` 를 다시 돌리지는 않았다. 판정은 S5 의 TC-047 재서명이다.

### 앞선 판 (2026-11-15, PR #538 머지)

- `LuckChapterCard.tsx` 구간 행 `dt` 를 `gold/80` 에서 `gold-soft`(card 위 7.52:1), `dd` 를 `text/85` 에서 `text`(card 위 14.74:1)로 바꿨다. `MatchAxisCard.tsx` 와 `CheckoutScreen.tsx` 는 TASK-1 이 이미 불투명으로 고쳐 두었다.

## 1. 바꾼 파일

| 파일 | 바꾼 것 |
|---|---|
| `apps/web/scripts/qa/contrast-audit.ts` | `checkout-luck-deep` 주소를 P2 로. `PwPage` 에 `url()` 을 더하고 넘어간 화면을 미달 1 로 센다 |
| `apps/web/scripts/qa/seed-fixtures.ts` | 머리 주석 한 줄(P1 결제 주소는 넘어간다) |
| `apps/web/scripts/qa/__tests__/contrast-audit.test.ts` | 가짜 페이지에 `url()` 과 넘겨받기 표를 더함. 넘어간 결제 주소 시험, 한글 주소 시험 추가 |
| `apps/web/scripts/qa/__tests__/seed-fixtures.test.ts` | luck-deep 결제 점검 주소의 결과에 시드 구매가 없는지 보는 시험 추가 |

## 6. 자가검증 기록

| 항목 | 테스트 | 명령 | 결과 |
|---|---|---|---|
| 새 시험 | `apps/web/scripts/qa/__tests__/contrast-audit.test.ts` 「결제 주소가 결과 화면으로 넘어가면 그 화면은 미달 1개 행이 되고 넘어간 화면은 재지 않는다」, 「한글이 든 주소도 넘어가지 않았으면 그대로 잰다」 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104 --only <두 시험 파일>` | `GATE_PARTIAL_RESULT=green`(32건 통과) |
| 새 시험 | `apps/web/scripts/qa/__tests__/seed-fixtures.test.ts` 「luck-deep 결제 점검 주소의 결과는 시드가 luck-deep 을 사 두지 않은 결과다」 | 같은 명령 | 통과 |
| 반증 | 위 새 시험 | 화면 주소를 `{p1ResultId}` 로, 넘어감 판정을 `&& false` 로 Edit 로 임시로 되돌리고 같은 명령 | 2건 실패(시드 구매 기록이 나옴, 넘어간 화면을 미달 0 으로 잼). 확인 뒤 되돌림 |
| V1 | - | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104` | `GATE_VERIFY_RESULT=green checks=5` |
| V2 | `integration_test/acceptance/epic-20261104/task22-preview-opacity.test.ts` | `corepack pnpm test integration_test/acceptance/epic-20261104/task22-preview-opacity` | 1/1 통과(TC-049) |
| V3 | `integration_test/acceptance/epic-20261104/task1-checkout.test.ts` | `corepack pnpm test integration_test/acceptance/epic-20261104/task1-checkout -t "TC-epic-20261104-01[56]"` | 8 통과 14 건너뜀(이름 필터 밖) |
| V4 | `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts` | `corepack pnpm test integration_test/acceptance/epic-20261104/prior-acceptance` | 1/1 통과(TC-034) |
| V5 | - | Grep `text-\[var\(--color-[a-z-]+\)\]/[0-9]+` (세 화면 파일) | 0줄. 이번 판은 화면 파일을 바꾸지 않았다 |
| 화면 | - | - | 화면 코드를 바꾸지 않아 사진을 새로 찍지 않았다. 개발 서버에서 `contrast-audit.ts` 재실행은 하지 않았다 |
