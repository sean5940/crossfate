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
