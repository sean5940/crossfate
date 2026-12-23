<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: crossfate-s3-design-md
task-id: TASK-4
deps: [TASK-1, TASK-3]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-crossfate-s3-design-md-001, REQ-crossfate-s3-design-md-005, REQ-crossfate-s3-design-md-006]
tested-by: [TC-crossfate-s3-design-md-001, TC-crossfate-s3-design-md-008, TC-crossfate-s3-design-md-009, TC-crossfate-s3-design-md-010, TC-crossfate-s3-design-md-014, TC-crossfate-s3-design-md-015]
authors: []
decided-by: [ADR-0078, UXDR-0073]
input-docs:
  - .planning/epics/crossfate-s3-design-md/brief.md
  - .planning/epics/crossfate-s3-design-md/context/TASK-4.md
  - .planning/epics/crossfate-s3-design-md/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-4: 나머지 공개 화면에 공통 부품과 틀을 입히고 옛 부품을 지운 뒤 전 화면을 통합 확인한다

## 1. 목적

세 화면 밖의 공개 화면도 같은 부품·색·틀로 바꾸고 calm·paywall 부품을 지운다. 모든 화면을 함께 재는 TC 는 여기서 green 이 된다. 이 에픽의 통합 흐름 task 다.

- 연결되는 brief 능력: REQ-001(모든 화면), REQ-005(색인 보존), REQ-006(언어 고르기와 말 길이).
- 끝나면: 방문자가 어느 화면을 열어도 같은 부품을 보고 언어를 고를 수 있다. 검색에 오른 페이지의 글은 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 화면: `apps/web/app/[locale]/` 의 `birth`, `result/[id]`, `group/[id]`, `match/[id]`, `type`, `system/[slug]`, `guides`, `compare/[slug]`, `invite/[id]`, `legal` 과 상세 리포트
  - 부품: `apps/web/components/` 의 입력·결과·그룹·궁합·리포트·유형·해설 부품. 옛 `components/ui.ts` 를 쓰는 곳을 모두 `components/ui/` 로 바꾸고 `ui.ts` 를 지운다
  - 지우는 것: calm 부품과 그 CSS, `components/Paywall.tsx`, `components/premium/StickyBuyBar.tsx`, 아무도 읽지 않게 된 `globals.css` 의 옛 색 변수
  - 시험: `lib/__tests__/uiTokens.test.ts` 와 바뀐 부품의 단위 시험, 새 배치로 깨진 렌더 스냅숏
- 명시적 제외 (non-goals): 이 화면들의 요소 차례와 자리(PRD 6절 다음 증분), 본문·제목·메타 글, 신년 화면의 배치, 결제 서버 로직과 무료 열기 스위치, OG 그림, 궁합 공유 상자의 「다시 결제해야 해요」 문구.
- 건드리면 회귀 나는 것: 유형 32개·체계 허브·해설 글의 `<title>`·`<h1>`·본문, 사이트맵·hreflang·llms.txt, 무료 열기가 꺼졌을 때의 결제 길, 리포트 잠금 해제, 그룹·궁합 초대 흐름, 기존 이벤트를 보내는 자리.

## 3. 의존성

- 선행 task: TASK-1, TASK-3
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/crossfate-s3-design-md/all-screens.test.ts` 에서 TC-crossfate-s3-design-md-001 이 green 이다(AC-crossfate-s3-design-md-001, 층 integration). 두 판과 두 폭에서 대비 미달이 0건이다.
- [ ] V2: 같은 명령에서 TC-crossfate-s3-design-md-009·010 이 green 이다(AC-crossfate-s3-design-md-002, 층 integration). 부품 모양이 한국어 첫 화면과 같고 calm 부품이 0개다.
- [ ] V3: 같은 명령에서 TC-crossfate-s3-design-md-014·015 가 green 이다(AC-crossfate-s3-design-md-002, 층 integration). 언어 고르기가 화면마다 있고 1.5배 글에서 넘침이 0개다.
- [ ] V4: `corepack pnpm test test/acceptance/crossfate-s3-design-md/indexed-pages.test.ts` 에서 TC-crossfate-s3-design-md-008 이 계속 green 이다(AC-crossfate-s3-design-md-008, 층 integration).
- [ ] V5: `corepack pnpm test test/acceptance/crossfate-s3-design-md --reporter=default` 에서 TC 열여섯이 모두 green 이다. AC-crossfate-s3-design-md-003~007 도 합친 상태에서 다시 선다.
- [ ] V6: `git grep -n "components/ui\"\|components/Paywall\|StickyBuyBar" -- apps/web/app apps/web/components` 에 옛 모듈 import 가 0줄이다. calm 부품 import 0개는 단위 시험 하나로 CIC-0001 안에서도 본다.
- [ ] V7: `corepack pnpm --filter @crossfate/web cf:build` 뒤 `~/.ai-config/rust-bin/aic-seo-static apps/web/.open-next --base-url https://crossfate.app` 가 0건이다. `legal_link_missing`·`page_title_duplicate`·`page_description_duplicate` 가 모두 없다(plan-infra-08).
- [ ] V8: `~/.ai-config/rust-bin/aic-ui-lint apps/web` 가 0건이다.
- [ ] V9: `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default` 의 실패 목록을 epic 루트의 같은 실행과 견줘 이 에픽 때문에 새로 실패한 시험이 0건이다. 견준 표를 PR 본문에 붙인다.
- [ ] V10: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다.

층: integration(TC-001·008·009·010·014·015)·단위·정적 검사.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/references/ui-quality.md

- 기본 갈래(결제 부품): 무료 열기가 꺼지면 결제 화면이 다시 필요하다. paywall 상자와 고정 구매 줄은 부품만 지운다. 그 자리에서 결제 길이 끊기면 공통 `Patch` 와 `Button` 으로 같은 링크·같은 글을 남긴다(ADR-0078 2.2, PRD N절).
- 기본 갈래(본문): 부품을 바꾸다 색인 본문이 달라지면 화면이 아니라 부품 쪽을 고쳐 글을 되돌린다. 새 꾸밈은 `aria-hidden` 이고 글자를 더하지 않는다(ADR-0078 2.7).
- 기본 갈래(틀): 신년 화면은 자기 틀(`NewyearFrame`)을 그대로 쓴다. 공개 화면 목록 밖이다. 서랍과 바닥 내비의 다섯 목적지는 `ScreenFrame` 것과 같은지만 본다.
- 기본 갈래(스냅숏): `epic-20261220-i2` 의 `match-share-box.free.html` 과 `epic-20261104` 골든이 부품 교체로 달라지면 이 PR 에서 다시 뽑고 글자는 그대로인지 diff 로 보인다. 단언 코드는 고치지 않는다. 그 경로를 엔지니어 PR 이 고칠 수 있는지는 INDEX N절 열린 점 3 이다.
- 기본 갈래(V7·V8): 이 에픽이 건드리지 않은 화면에서 나온 옛 지적이면 고칠 수 있는 만큼 고치고 남은 줄은 epic 루트의 같은 실행과 견준 표로 PR 본문에 적는다.
- `release:build` 는 `GA4_MEASUREMENT_ID` 가 없으면 멈춘다. 이 task 는 `cf:build` 로 보고 `release:build` 는 S6 이 돌린다.
