---
doc-type: impl
epic-key: epic-20261104
task-id: TASK-23
created: 2026-11-15
status: done
---

# TASK-23 구현 문서: 결과 공유 상자의 보조 버튼 「공유」 글자를 gold 에서 gold-soft 로 바꾼다

## 판정 요약

- task 2절이 고치라고 한 자리는 이미 고쳐져 있다. TASK-1 r3 의 커밋 `c5793272`(「공유·궁합 축 글자 대비를 올린다」)가 `apps/web/components/ShareBar.tsx` 71행 `ShareBar` 「공유」 버튼 글자를 `text-[var(--color-gold-soft)]` 로 바꿨고 이 커밋은 `origin/epic/epic-20261104` 에 들어 있다. task 를 쓸 때(S4a, 2026-11-14) 본 값은 그 커밋 전 판이었다.
- 같은 커밋이 앞 에픽 골든 HTML 10곳(`fortune-calendar`·`seo-geo-aeo` 의 `__golden__`)의 공유 단추 클래스도 다시 뽑았다. 이 task 에서 다시 뽑을 스냅숏은 없다.
- task 2절의 「같은 상자의 다른 글자」 를 DESIGN.md 잰 대비 표(brief 「UX 요지」 사본)와 견줬다. 제목은 text/card 14.74:1, 안내 한 줄은 muted/card 5.87:1, 「링크 복사」 버튼은 text/card 14.74:1 로 모두 합격 짝이다. 옅은 면 위 gold 글자와 글자 불투명도 클래스는 `ShareBar` 안에 없다. 그래서 코드를 바꾸지 않았다.
- `MatchShareBox` 의 주소 링크(184행 `text-[var(--color-gold)]`)는 card 위 gold 5.24:1 로 합격이고 task 가 고치지 말라고 한 상자다.
- 결과적으로 이 PR 은 이 문서 하나만 더한다. 무인 경로에서 코드 변경 없이 task 를 닫는 길이 없어 검증 기록을 PR 로 남긴다(가정).

## 1. 바꾼 파일

| 파일 | 바꾼 것 |
|---|---|
| `.planning/epics/epic-20261104/impl/TASK-23.md` | 이 구현 문서(검증 기록) |

## 6. 자가검증 기록

| 항목 | 테스트 | 명령 | 결과 |
|---|---|---|---|
| V1 | - | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104` | `GATE_VERIFY_RESULT=green checks=5 sha=435fa01f`(설치·단위 시험 `--exclude '**/acceptance/**'`·타입 검사·린트·빌드) |
| V2 | `integration_test/acceptance/epic-20261104/task5-result.test.ts` | `corepack pnpm test integration_test/acceptance/epic-20261104/task5-result -t "TC-epic-20261104-008"` | 1 통과 5 건너뜀(이름 필터 밖). TC-008 통과 |
| V3 | `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts` | `corepack pnpm test integration_test/acceptance/epic-20261104/prior-acceptance` | 1/1 통과(TC-034, 앞 에픽 묶음 실패 0) |
| V4 | - | Grep `bg-\[var\(--color-gold\)\]/15 text-\[var\(--color-gold\)\]` (`ShareBar.tsx`) | 0줄 |
| V4 | - | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` | 9줄 모두 이 PR 밖 파일(`group/[id]/opengraph-image.tsx`·`globals.css`·`CheckoutForm.tsx`·`pastel-tokens.ts`·`geo/blocked.ts`). `ShareBar.tsx` 줄 0 |
| V4 | - | `git diff --name-only origin/epic/epic-20261104...HEAD` | 이 구현 문서 한 줄 |
| 화면 | - | - | `ultra.config.json` 에 `web_preview` 가 없고 이 PR 이 화면 코드를 바꾸지 않아 375·1280 사진과 `contrast-audit.ts` 는 돌리지 않았다. 실제 대비 판정은 S5 의 TC-047 서명이다 |

## S5 되돌림 판 (2026-11-15, 브랜치 `feat/epic-20261104-TASK-23-r2`)

### 판정 요약

- S5 기기 서명 SGN-epic-20261104-09 가 TC-epic-20261104-047 을 fail 로 두고 이 task 를 다시 열었다. 서명한 판은 `e945e5e8`(이 task 의 앞 PR #539 머지)이다.
- 서명 판정문을 읽어 보니 글자 대비는 미달이 아니었다. 결과 공유 「공유」는 fg `#8f3550` / bg `#f4e3e7` 6.08:1 로 통과 노드였고 11개 측정 모두 미달 0 이었다.
- fail 사유는 측정 범위였다. 시드가 P1 에 열기 전 luck-deep 구매를 넣어 두었는데 점검 도구가 P1 의 결제 주소(`/result/{p1}/checkout`)를 열어 결과 화면으로 넘어갔다. 그래서 luck-deep `preview_card` 노드가 측정에 하나도 잡히지 않았다. 서명 세션이 구매 없는 P2 로 보충해 잰 luck-deep `preview_card` 14개 노드는 모두 통과였다.
- 이 측정 범위 결함은 서명 뒤 에픽 root 에 들어온 TASK-22-r2 커밋 `ac893719`(PR #541)가 이미 고쳤다. `apps/web/scripts/qa/contrast-audit.ts` 46행이 luck-deep 결제 화면을 `/result/{p2ResultId}/checkout` 로 열고 248·249행이 다른 주소로 넘어간 화면을 미달 1 로 센다.
- 그래서 이 판도 코드를 바꾸지 않는다. 이 task 범위(`ShareBar` 글자색)에 남은 결함이 없고 측정 도구 쪽 수정은 TASK-22 몫이라 같은 수정을 다시 넣지 않는다. 이 PR 은 이 기록만 더해 S5 가 `ac893719` 를 품은 판으로 TC-047 을 다시 서명하게 한다(가정: 무인 경로에서 코드 변경 없이 되돌림 task 를 닫는 길이 PR 하나뿐이다).
- 앞 판 브랜치 `feat/epic-20261104-TASK-23` 은 PR #539 로 머지됐다. 이 판은 다시 연 task 라 새 `-r2` 브랜치를 `origin/epic/epic-20261104`(`9f4c3c14`)에서 잘랐다.

### 자가검증 기록

| 항목 | 테스트 | 명령 | 결과 |
|---|---|---|---|
| V1 | - | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104` | `GATE_VERIFY_RESULT=green checks=5 sha=9f4c3c14` |
| V2 | `integration_test/acceptance/epic-20261104/task5-result.test.ts` | `corepack pnpm test integration_test/acceptance/epic-20261104/task5-result -t "TC-epic-20261104-008"` | 1 통과 5 건너뜀(이름 필터 밖). TC-008 통과 |
| V3 | `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts` | `corepack pnpm test integration_test/acceptance/epic-20261104/prior-acceptance` | 1/1 통과(TC-034) |
| V4 | - | Grep `bg-\[var\(--color-gold\)\]/15 text-\[var\(--color-gold\)\]` (`ShareBar.tsx`) | 0줄. 71행·194행 모두 `text-[var(--color-gold-soft)]` |
| TC-047 측정 범위 | `apps/web/scripts/qa/__tests__/contrast-audit.test.ts`(TASK-22-r2 커밋 `ac893719` 가 쓴 시험) | `corepack pnpm test apps/web/scripts/qa/__tests__/contrast-audit.test.ts` | 21/21 통과 |
| 화면 | - | - | 이 PR 은 화면 코드를 바꾸지 않아 375·1280 사진과 개발 서버 `contrast-audit.ts` 실행은 하지 않았다. TC-047 재서명이 판정한다 |
