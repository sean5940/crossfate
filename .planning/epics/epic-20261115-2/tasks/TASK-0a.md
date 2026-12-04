<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: done
epic-key: epic-20261115-2
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
input-docs:
  - .planning/epics/epic-20261115-2/brief.md
  - .planning/epics/epic-20261115-2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261115-2-TASK-0a-0180ad7d88b0
---

# TASK-0a: ADR-0034 6절 모듈을 스텁으로 두고 시험 도움 모듈 둘과 UX Key 여덟을 더하며 Source 확인 결과를 대응표로 남긴다

## 1. 목적

- 연결되는 brief 능력 (Capability): 승인된 ADR-0034 6절 공개 API 시그니처(`context/TASK-0a.md` 2절)와 N절이 TASK-0a 에 맡긴 Source 확인 항목(같은 파일 4절), keys.md 2절 Key 여덟. lite 경로(ADR-0028)지만 인수 테스트 경로가 QA 소유라 인수 테스트는 QA task TASK-0d 가 이 task 뒤에 쓴다(INDEX N절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-0d 가 6절 심볼과 시험 도움 모듈을 import 하고 Key 로 버튼을 찾아 TC 열넷을 컴파일되고 assertion 으로 실패하게(TC-006·007 은 green) 쓸 수 있다. 구현 task 둘(TASK-1 공유 표지, TASK-2 착지·연기 테스트·보고 스크립트)이 서로 기대지 않고 나란히 시작한다. Key 를 더해 깨지는 앞 에픽 인수 TC 목록이 진입 웨이브 안에서 드러난다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 스텁(6절 시그니처대로. 몸체는 `context/TASK-0a.md` 2.2, 값이 정해진 상수는 2.1 값):
    - `apps/web/lib/traffic/share-tag.ts`, `apps/web/lib/traffic/landing-classify.ts`
    - `apps/web/server/landing/decide.ts`, `apps/web/server/landing/landing-fetch.ts`
    - `apps/web/server/metrics/traffic-report.ts`, `apps/web/scripts/ops/traffic-report.ts`(기존 ops 꼴 `runAsEntry`, 종료 코드 1 스텁)
    - `scripts/smoke-lib.mjs` 에 `LANDING_SKIP_HEADER`·`landingSkipHeaders`·`smokeContextOptions`·`newSmokeContext` 를 더하고 `scripts/smoke-lib.d.mts` 에 그 타입을 더한다. 기존 export 의 몸체와 `scripts/smoke.mjs` 는 바꾸지 않는다.
  - 몸체까지 짓는 시험 도움 모듈(두 구현 task 와 TASK-0d 가 함께 기댄다):
    - `apps/web/test-support/landing.ts`: `capturingLandingDataset`(받은 점을 복사해 쌓는다), `throwingLandingDataset`(늘 throw), `landingRequest`(`cf` 칸을 붙인 `Request`. 기본 방법 GET), `htmlResponse`(기본 상태 200, `content-type` `text/html; charset=utf-8`).
    - `apps/web/test-support/share-capture.ts`: `captureOutgoingShares(win)`. `navigator.share`(url 하나 → `native`), `navigator.clipboard.writeText`(글 → `copy`), `window.Kakao.Share.sendScrap`(`requestUrl`)·`sendDefault`(카드·버튼의 모든 링크) → `kakao` 를 대역으로 바꿔 나간 링크를 모으고 `restore()` 가 원래 값(없던 것은 지움)으로 되돌린다. Kakao 대역은 `sendScrap` 이 함수인 꼴이라 `MatchShareBox` 의 카카오 버튼이 그려진다. `restore` 뒤 `navigator.share` 를 지운 그림에서도 되돌림이 맞아야 한다.
  - UX Key 여덟(keys.md 2절, 속성만. 동작·문구·클래스는 그대로):
    - `apps/web/components/ShareBar.tsx` 의 `ShareBar` 바깥 상자에 `ux.epic_20261115_2.01.share_box`, 두 버튼에 `01.share_button`·`01.copy_button`. 같은 파일 `MatchShareBox` 의 보이는 주소 `<a>` 에 `02.share_url`.
    - `apps/web/components/invite/SendLinkBox.tsx` 의 주소 `<p>` 에 `02.invite_url`.
    - `apps/web/components/fortune-calendar/GroupInviteLink.tsx` 바깥 상자와 `GroupArea.tsx` 113행 상자에 `03.invite_box`, `LinkActions.tsx` 두 버튼에 `03.share_button`·`03.copy_button`.
    - Key 문자열을 만드는 작은 도우미 하나(기존 `epicUxKey`·`fcKeyAttr` 꼴)를 이 에픽 몫으로 둔다.
  - Key 때문에 깨지는 비인수 단위 시험: `apps/web/components/fortune-calendar/__tests__/group-ux-keys.test.tsx`(70~79행 `expectKeysInTables` 가 fortune_calendar 밖 Key 를 막는다)와 `group-display-pieces.test.tsx`(54·63행 07 Key 목록)를 이 에픽 Key 를 빼고 견주게 고친다. 다른 단언은 그대로다.
  - 새 비인수 단위 시험: `apps/web/test-support/__tests__/` 아래 도움 모듈 둘의 시험(V2).
  - Source 대응 기록: `context/TASK-0a.md` 4절 항목마다 정한 값·근거 파일과 행을 PR 본문 대응표와 `.planning/epics/epic-20261115-2/impl/TASK-0a.md` 에 적는다. 특히 epic root 가 갈라진 main 커밋 sha(TASK-0d 골든이 쓴다), `decideEntryWithRelay` 가 `decision.request` 의 URL 을 바꾸는 경우, `cf:preview` 에 `--var` 를 넘기는 길, Key 를 더해 red 가 된 앞 에픽 인수 TC 목록(V4).
- 명시적 제외 (non-goals): 인수 테스트 파일(`integration_test/acceptance/**`·`test/acceptance/**`, QA 소유라 TASK-0d). 표지를 붙이는 동작과 공유 부품의 공유·복사 몸체(TASK-1). 착지 판정·`worker.ts`·`wrangler.jsonc`·`hostPolicy.ts`·보고 스크립트 몸체·`scripts/smoke.mjs`·배포 체크리스트(TASK-2). CI workflow·`ultra.config.json`·`package.json` 의존성. Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 vitest 단위 시험 전부, epic root 에서 green 인 앞 에픽 인수 TC(Key 로 red 가 되는 것은 V4 목록으로 TASK-0d 에 넘긴다), `scripts/smoke-lib.test.mjs`·`scripts/smoke-marker-wiring.test.mjs` 의 기존 단언, 공유 버튼이 지금 내보내는 링크(TASK-0d 골든이 이 동작에 기댄다), `corepack pnpm build`.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 시그니처를 그대로 둘 수 없으면(예: `captureOutgoingShares` 가 jsdom 의 `navigator.clipboard` 를 바꿀 길이 없음) blocked 로 두고 S3 로 돌린다. 6절이 적은 부품 경로(`components/share/ShareBar.tsx`·`components/invite/InviteLink.tsx`)와 Source 경로가 다른 것은 파일을 옮기지 않고 대응표에 적는다.

## 4. 검증 기준

- [ ] V1 [static]: `context/TASK-0a.md` 2절의 export 마다 Grep(`export (async )?(function|const|interface|type|class) <이름>`)이 그 파일에서 정확히 한 곳을 찾는다. 2.1 상수 값이 원문과 같고 스텁 몸체가 2.2 와 같다는 6절 대조표(파일·이름·종류·값)가 PR 본문에 있다. 빠진 export 가 0개다.
- [ ] V2 [static]: 새 비인수 단위 시험이 `capturingLandingDataset` 이 쓴 점 둘을 차례로 돌려주고, `throwingLandingDataset().writeDataPoint` 가 던지며, `landingRequest({ url, cf })` 의 `cf` 칸과 헤더가 남고, `htmlResponse()` 가 200·`text/html; charset=utf-8` 이고, jsdom 에서 `captureOutgoingShares` 가 클립보드·`navigator.share`·`Kakao.Share.sendScrap`·`sendDefault` 호출을 method·urls 로 하나씩 모으고 `restore()` 뒤 원래 값으로 돌아감을 확인하며 `corepack pnpm test apps/web/test-support` 로 통과한다.
- [ ] V3 [static]: CIC-0001 명령 다섯(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. 인수 테스트는 필수 체크에서 빠진다: 둘째 명령이 `.github/workflows/ci.yml` CIC-0001 job 의 테스트 명령과 같은 `--exclude '**/acceptance/**'` 꼴이다(lite 의 인수 테스트 제외, plan-infra-07). 머지 전후 vitest 요약의 통과 수가 줄지 않았다(고친 단위 시험 둘은 같은 수로 통과).
- [ ] V4 [static]: Key 여덟이 Grep `ux.epic_20261115_2` 로 `apps/web/components/ShareBar.tsx`·`apps/web/components/invite/SendLinkBox.tsx`·`apps/web/components/fortune-calendar/{GroupInviteLink,GroupArea,LinkActions}.tsx`(또는 그 도우미 호출)에서 keys.md 2절 자리마다 하나씩 찾아진다. `corepack pnpm test test/acceptance integration_test/acceptance` 를 epic root 와 이 브랜치에서 각각 돌려 결과를 견준 표(새로 실패한 TC-ID 와 실패 단언 한 줄)가 PR 본문과 `impl/TASK-0a.md` 에 있다. 새 실패가 0 이면 「없음」 으로 적는다.
- [ ] V5 [static]: PR 본문 대응표에 `context/TASK-0a.md` 4절 항목마다 정한 값·근거 파일과 행이 있다. epic root 가 갈라진 main 커밋 sha 가 있다.
- [ ] V6 [static]: `git diff --name-only origin/epic/epic-20261115-2...HEAD` 가 2절 대상 경로·새 단위 시험·`.planning/epics/epic-20261115-2/impl/TASK-0a.md` 밖의 경로를 담지 않는다. `integration_test/**`·`test/acceptance/**`·`.github/**`·`scripts/smoke.mjs`·`apps/web/worker.ts`·`apps/web/wrangler.jsonc`·`package.json` 이 목록에 없다.

## N. Notes

- stack_references: ~/.ai-config/references/infra/cloudflare-workers.md, ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- 스텁 기본값은 TASK-0d 의 TC 를 assertion 으로 실패시키는 자리다. 특히 `tagShareUrl` 은 `''` 를 돌려준다(입력 그대로면 TASK-0d 가 고친 TC-epic-20261104-029 가 처음부터 green 이라 red-first 가 서지 않는다). 스텁을 몸체로 채우지 않는다. 앱 코드가 아직 스텁을 부르지 않으므로 화면 동작은 바뀌지 않는다.
- Key 를 이 task 가 다는 까닭: Key 는 동작 없는 속성이라 진입 웨이브에 둘 수 있고, Key 목록을 모아 견주는 앞 에픽 인수 시험(`integration_test/acceptance/fortune-calendar/support/*`·`test/acceptance/open-to-unlock/support/current-version.ts` 등)이 깨지면 QA task TASK-0d 가 같은 진입 웨이브에서 고칠 수 있다. 구현 task 에서 Key 를 달면 QA 소유 시험 고침이 구현 뒤로 밀려 둘 다 끝나지 않는다(sdlc-plan 처리 절차 4).
- 시험 도움 모듈 `apps/web/test-support/**` 는 QA 소유 glob 밖이다(scripts-smoke-mjs-db 선례, S4a 게이트가 지목하지 않았다).
