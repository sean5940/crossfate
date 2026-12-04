<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-14
last-reviewed: 2026-11-14
status: done
epic-key: epic-20261104
task-id: TASK-22
deps: [TASK-0m, TASK-1, TASK-21]
kind: impl
owner_function: engineer
risk: medium
implements: [NFR-epic-20261104-01, UX-epic-20261104-04]
tested-by: [TC-epic-20261104-049, TC-epic-20261104-015, TC-epic-20261104-016, TC-epic-20261104-034]
decided-by: [ADR-0029, UXDR-0023]
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-22.md
  - .planning/epics/epic-20261104/context/TASK-21.md
  - .planning/epics/epic-20261104/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261104-TASK-22-ac89371904de-r1
---

# TASK-22: 결제 미리보기 카드 안 글을 card 위 불투명 text·muted 로 그리고 색 투명도 클래스를 걷는다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0029 2.4 「미리보기 카드 글」 문단과 2.10 대비 검사(2026-11-14 판), UX-epic-20261104-04 1절 대비 줄, UXDR-0023 N절(원문 사본 `context/TASK-22.md` 2·3절). S5 서명 SGN-epic-20261104-08(TC-epic-20261104-047 fail)이 결제 미리보기 글자색을 대비 미달로 짚은 것을 고친다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: luck-deep·match-deep 결제 화면의 미리보기 카드(제목·`preview_desc`·리포트 첫 장 일부)가 흐려지지 않은 글자로 보이고 대비 검사에서 미달로 세지지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/components/premium/LuckChapterCard.tsx`(구간 행 `dt` 의 `text-[var(--color-gold)]/80`, `dd` 의 `text-[var(--color-text)]/85`), `apps/web/components/premium/MatchAxisCard.tsx`(축 종류의 `text-[var(--color-gold)]/70`), 필요하면 `apps/web/components/checkout/CheckoutScreen.tsx` 의 미리보기 카드 자리. 색 투명도를 걷은 자리는 DESIGN.md 합격 짝(card 위 text 14.74:1·muted 5.87:1·gold-soft)에서 고르고 그 대비 값을 PR 본문에 적는다. 옅은 면(peach·lilac·gold 8~15%) 위에 gold 글자를 두지 않는다.
- 두 카드는 결과·궁합 화면의 산 리포트 본문도 그린다(`plain` 거짓 갈래). 같은 행을 두 갈래가 함께 쓰므로 색 투명도는 두 갈래 모두에서 걷는다(UX-epic-20261104-03 「글자에 불투명도를 걸어 흐리게 하지 않는다」). 바깥 상자·칸 바탕 클래스(`bg-[var(--color-gold)]/8` 등 면 투명도)는 이 task 에서 바꾸지 않는다.
- 렌더 스냅숏: 이 변경으로 앞 에픽 렌더 스냅숏(`test/acceptance/**/__golden__/*.html` 등)이 깨지고 그 파일이 Product `pipeline.yaml` 의 `owns.qa.snapshots` glob 에 들면 이 PR 에서 다시 뽑는다(ADR-0054). 그 키에 들지 않는 파일이면 고치지 않고 깨진 파일 목록을 적어 `BLOCK_REASON=needs_test_fix` 로 끝낸다. 스냅숏이 아닌 인수 시험 본문은 고치지 않는다.
- 명시적 제외 (non-goals): 결제 화면 순서·Key·문구, 법 고지 판, 상자 판정, 결제 진행, 결과 공유 상자(TASK-23), `package.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TC-015 의 결제 화면 순서·이웃, TC-016 의 상자 안 상자 없음(`plain` 갈래가 테두리·바탕을 다시 갖지 않는다), TC-020·021 결제 요청·표시 골든, 산 리포트 본문의 문장·순서.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(같은 두 카드의 `plain` 갈래와 결제 화면을 만든 task. PR #520 이 진행 중이라 그 머지 뒤에 같은 파일을 고친다), TASK-21(TC-049·034 시험 파일)
- 외부 자원·결정: 없음. TASK-1 이 이 색을 이미 고쳐 머지했으면 코드는 두고 V 만 확인해 구현 문서에 근거를 적는다.

## 4. 검증 기준

- [ ] V1 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).
- [ ] V2 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261104/task22-preview-opacity` 에서 TC-epic-20261104-049 가 통과한다(두 상품 미리보기 카드와 조상의 class·`style` 위반 0).
- [ ] V3 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261104/task1-checkout -t "TC-epic-20261104-01[56]"` 에서 TC-epic-20261104-015·016 이 통과한다.
- [ ] V4 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261104/prior-acceptance` 에서 TC-epic-20261104-034 가 통과한다(앞 에픽 시험 묶음 실패 0).
- [ ] V5 [static]: `rg -n "text-\[var\(--color-[a-z-]+\)\]/[0-9]+" apps/web/components/premium/LuckChapterCard.tsx apps/web/components/premium/MatchAxisCard.tsx apps/web/components/checkout/CheckoutScreen.tsx` 가 0줄이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에 이 PR 이 바꾼 파일의 줄이 없다. `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `apps/web/**`, `owns.qa.snapshots` 에 드는 스냅숏 파일, 이 task 의 구현 문서 밖의 경로를 내지 않는다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- 실제 대비 값은 jsdom 이 내지 못한다. 화면 batch 를 끝낼 때 `ui-quality.md` 5절 순서로 결제 화면 두 상품을 375·1280 폭으로 찍어 PR 본문에 붙이고, 개발 서버에서 `apps/web/scripts/qa/contrast-audit.ts` 를 돌릴 수 있으면 결제 두 화면의 결과를 함께 적는다. 판정은 S5 의 TC-epic-20261104-047 서명이다.
- 남은 위험: `plain` 거짓 갈래(산 리포트)의 글자색이 바뀌어 result-expectation-gap·seo-geo-aeo 의 렌더 골든이 깨질 수 있다. 2절 스냅숏 규칙으로 다룬다.

### S5 되돌림 3회차 (2026-11-15)

다시 연 이유: S5 가 이 task 의 TC 로 결함을 재현했다. L0 가 done 에서 todo 로 다시 열었다
고칠 결함: S5 기기 서명 fail: TC-epic-20261104-047 (SGN-epic-20261104-09)
고칠 것: 실패 TC TC-epic-20261104-047 가 통과하도록 구현을 고친다. 인수 테스트와 테스트 실행 환경은 잠금 대상이라 고치지 않는다
근거: 상태 디렉토리 `stages/<epic>/S5.back-edge.json` · sha256 앞 12자 778ca245cd21
