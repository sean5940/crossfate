<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-21
last-reviewed: 2026-12-21
status: draft
epic-key: epic-20261220
task-id: TASK-1
input-docs:
  - .planning/epics/epic-20261220/brief.md
  - .planning/epics/epic-20261220/tasks/TASK-1.md
related:
  - .planning/epics/epic-20261220/context/TASK-1.md
  - .planning/epics/epic-20261220/context/TASK-0a.md
supersedes: null
superseded-by: null
---

# Impl: TASK-1 쪽지 발급·문구 풀·결과 화면 두 판·무료 열기

## 판정 요약

- 만드는 것: 쪽지 발급(세 저장소), 열 등급 문구 풀과 등급 그림, 결과 화면 쪽지 판, 유료 자리 무료 열기다.
- 기본 갈래 1(공유 미리보기 그림): 새 등급 공유 미리보기는 옛 PNG 한 장(`/omikuji/og/v1/botong-1.png`)을 공통으로 쓴다. 공통 그림이 코드에 없어 가장 중립인 「보통」 1번을 골랐다.
- 기본 갈래 2(`loadResultView` 이름): 옛 인수 시험이 옛 꼴 `loadResultView(token, day, n, deps)` 를 부른다. 그래서 같은 이름에 두 꼴을 둔다. 첫 인자가 저장소면 ADR 꼴(`ResultView` 를 돌려주고 읽기만 한다)이다.
- 기본 갈래 3(목록 밖 유료 자리): task 기본 갈래대로 목록 밖에서 찾은 자리에도 무료 열기를 건다. 찾은 자리는 N절에 적는다.
- 기본 갈래 4(결제 화면 주소): 리포트 주소를 정할 수 없으면 첫 화면(`/ko`)으로 307 한다.
- 남은 위험: TC-011 의 Rapier 청크 단언은 TASK-2 가 장면을 들인 뒤에 green 이 된다.

## 6. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | 인수 시험 TC-010~020 을 `corepack pnpm test test/acceptance/epic-20261220` 로 돌린다 |
| V2 | `aic-gate-verify run --base origin/epic/epic-20261220` 끝 줄 green |
| V3 | `apps/web/server/omikuji/__tests__/slip-draw.test.ts`·`slip-store.test.ts`, `apps/web/server/paid-sale/__tests__/free-open-reject.test.ts` |
| V4 | `git grep -n "createSeededRandom\|mulberry32\|xorshift" -- apps/web/server apps/web/components apps/web/lib apps/web/content apps/web/app` 0줄 |
| V5 | `slip-store.test.ts` 「옛 기록 결과 열기(D1)」 가 SQL 을 기록해 `omikuji_draws` 쓰기 0 과 행 값이 그대로인지 본다 |
| V6 | `corepack pnpm --filter @crossfate/web cf:build` 뒤 `.open-next` 클라이언트 청크에서 `PortOne` 0곳 |
| V7 | `aic-ui-lint apps/web` 위반 0 |

## N. 구현 중 확인

- 같은 요청 키 replay 는 쪽지 표를 먼저 보고 없으면 옛 표를 본다(`handle-draw.ts`). 어느 표든 처음 행을 돌려준다.
- 결제 시작 거절 문구는 새 키를 만들지 않고 `ui.errors.payUnavailable` 을 쓴다. 화면에서 결제 진입을 걷어 사람이 볼 일은 드물다.
- 결과 화면 이벤트(공유·본편 길·공유 페이지)의 허용 값 표에 열 등급을 더했다. 이것이 없으면 쪽지 판 이벤트가 버려진다. `omikuji_draw` 의 허용 값 표는 뽑기 화면 task 몫으로 남겼다.
- 결제 화면 307 은 `next.config.ts` 의 `beforeFiles` 다시 쓰기로 라우트 핸들러에 보낸다. 결제 화면 page 는 `loading.tsx` 아래라 page 안 `redirect()` 는 200 으로 흘러 나간다.
- 포트원 브라우저 SDK npm 패키지를 번들에서 뺐다. 결제를 다시 켜면 `components/payment/portone-loader.ts` 가 같은 CDN 스크립트(`https://cdn.portone.io/v2/browser-sdk.js`)를 결제창을 열 때 붙인다. CSP 설정은 없다.
- 목록 밖에서 무료 열기를 건 유료 자리: `PaidNotice`, `PeriodCheckoutBlock`, `PreOpenBlock`, `OpenStepReport`, `CheckoutOpenStepBlock`, `GroupTipsArea`, `premium/StickyBuyBar`, `NotBoughtBlock`, `PurchaseGuideCard`, `kept-view`, `group-deep-view`, 결과 화면 궁합 안내 줄의 가격 조각.
- 손대지 않은 자리: `RewardUnlockScreen`(결제 화면에서만 그리고 307 이 막는다), `OfferArea`·`LockedMatchBody`·`RewardCard`(무료 판정에서 그 갈래로 가지 않는다).
- 성별 없이 만든 결과는 한국어면 올해 자세한 풀이를 대신 펼친다. 다른 언어는 펼칠 풀이가 없어 불러오기 오류 대신 성별 고르기만 둔다.
- 앞 에픽 결과 화면 렌더 골든(`seo-geo-aeo/__golden__/private-*.html`, `fortune-calendar/__golden__/*.html`)이 무료 열기 렌더로 바뀌어 red 다. 이 런타임은 `vitest -u` 실행을 거절해 다시 뽑지 못했다. 손으로 고치지 않았다.
- `cf:build` 도 이 런타임이 거절했다. 클라이언트 번들의 포트원 0곳은 인수 시험 paid(TC-019·020)의 `.next/static` 검사로 확인했다.
- TC-011 은 소스 0곳 단언이 통과한다. 클라이언트 청크의 Rapier 표지 ≥ 1 전제는 base 에서도 0이다(장면이 스텁). 뽑기 장면 task 가 들어온 뒤 green 이 된다. TC-001·004~009 도 같은 task 몫이다.
