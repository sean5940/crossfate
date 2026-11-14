---
doc-type: impl
epic-key: epic-20261104
task-id: TASK-22
created: 2026-11-15
status: done
---

# TASK-22 구현 문서: 결제 미리보기 카드 안 글을 card 위 불투명 text·muted 로 그리고 색 투명도 클래스를 걷는다

## 판정 요약

- task 2절이 짚은 세 자리 가운데 `MatchAxisCard.tsx` 축 종류(`text-[var(--color-gold)]/70`)는 TASK-1 이 이미 불투명 gold 로 고쳐 머지했다(지금 31행). `CheckoutScreen.tsx` 미리보기 제목·설명도 이미 불투명이다. 남은 곳은 `LuckChapterCard.tsx` 구간 행 두 줄이라 그 둘만 고쳤다.
- `dt`(관계·일·재물 라벨)는 `gold/80` 에서 `gold-soft` 로 바꿨다. card 위 7.52:1 이다. 결과 화면의 산 리포트에서 지금 구간 카드는 강조 카드 면(gold 8% + ink) 위인데 gold 글자는 그 면에서 4.41:1 로 미달이고(DESIGN.md U-15) gold-soft 는 ink 7.05·peach 6.26 사이라 합격선 위다. 그래서 gold 불투명이 아니라 gold-soft 를 골랐다.
- `dd`(그 행의 문장)는 `text/85` 에서 `text` 로 바꿨다. card 위 14.74:1, 강조 카드 면 위 12.41:1 이다.
- 두 줄은 `plain` 참(결제 미리보기)과 거짓(산 리포트) 갈래가 함께 쓴다. task 2절대로 두 갈래 모두 바뀐다. 바깥 상자·칸·현재 칩의 면 투명도(`bg-[var(--color-gold)]/8`·`/20`, `border-…/40`)는 task 범위 밖이라 두었다.
- 앞 에픽 렌더 스냅숏은 깨지지 않았다(V4 통과). 다시 뽑은 스냅숏 파일이 없다.
- 크기가 파일 하나 두 줄이라 impl-plan·impl-worker subagent 를 띄우지 않고 워커 세션이 직접 고쳤다.

## 1. 바꾼 파일

| 파일 | 바꾼 것 |
|---|---|
| `apps/web/components/premium/LuckChapterCard.tsx` | 구간 행 `dt` 를 `text-[var(--color-gold-soft)]`, `dd` 를 `text-[var(--color-text)]` 로(색 투명도 클래스 제거) |

## 6. 자가검증 기록

| 항목 | 테스트 | 명령 | 결과 |
|---|---|---|---|
| V2 | `integration_test/acceptance/epic-20261104/task22-preview-opacity.test.ts` | `corepack pnpm test integration_test/acceptance/epic-20261104/task22-preview-opacity` | 1/1 통과(TC-049) |
| V2 반증 | `integration_test/acceptance/epic-20261104/task22-preview-opacity.test.ts` | `dd` 에 `/85` 를 임시로 되살리고 같은 명령 | `class text-[var(--color-text)]/85 (색 투명도 클래스)` 3건으로 실패. 확인 뒤 되돌림 |
| V3 | `integration_test/acceptance/epic-20261104/task1-checkout.test.ts` | `corepack pnpm test integration_test/acceptance/epic-20261104/task22-preview-opacity integration_test/acceptance/epic-20261104/task1-checkout -t "TC-epic-20261104-0(49\|1[56])"` | TC-015·016 포함 9 통과 14 건너뜀(이름 필터 밖) |
| V4 | `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts` | `corepack pnpm test integration_test/acceptance/epic-20261104/prior-acceptance` | 1/1 통과(TC-034, 앞 에픽 묶음 실패 0) |
| V5 | - | Grep `text-\[var\(--color-[a-z-]+\)\]/[0-9]+` (세 파일) | 0줄 |
| V5 | - | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` | 9줄 모두 이 PR 밖 파일(`group/[id]/opengraph-image.tsx`·`globals.css`·`CheckoutForm.tsx`·`pastel-tokens.ts`·`geo/blocked.ts`). `LuckChapterCard.tsx` 줄 0 |
| V1 | - | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104` | `GATE_VERIFY_RESULT=green checks=5`(설치·단위 시험 `--exclude '**/acceptance/**'`·타입 검사·린트·빌드) |
| 화면 | - | - | 결제 두 화면 375·1280 사진과 브라우저 대비 측정(`contrast-audit.ts`)은 무인 워커에서 하지 않았다. 판정은 S5 의 TC-047 서명이다 |
