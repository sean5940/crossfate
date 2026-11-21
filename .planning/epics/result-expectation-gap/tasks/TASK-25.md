<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-21
last-reviewed: 2026-11-21
status: todo
epic-key: result-expectation-gap
task-id: TASK-25
deps: [TASK-0m, TASK-23, TASK-24]
kind: impl
owner_function: engineer
risk: high
implements: [UX-result-expectation-gap-01]
tested-by: [TC-result-expectation-gap-036, TC-result-expectation-gap-035]
derived: true
derived-reason: UXDR-0043 폭 1024 이상 배치를 PRD 가 AC 로 정하지 않았다(ADR-0016 N절 「폭 실측 판정의 자리」, 상류 결함 아님). 화면 명세 UX-result-expectation-gap-01 1절 「폭 1280 구성」 을 구현한다
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-23.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-23.md
  - .planning/epics/result-expectation-gap/tasks/TASK-24.md
  - .planning/epics/result-expectation-gap/tasks/TASK-26.md
supersedes: null
superseded-by: null
---

# TASK-25: 결과 페이지를 폭 1024 이상 두 단 배치(`ResultPageFrame`·`data-result-layout`·격자 클래스)로 구현하고 판정 함수와 폭 실측 스크립트를 짓는다

## 1. 목적

- 연결되는 brief 능력 (Capability): UXDR-0043 폭 1280 구성, ADR-0016 2절 「폭 1024 이상 배치」·6절(`context/TASK-23.md` 2절), UX-result-expectation-gap-01 1절 「폭 1280 구성」.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 폭 1024 이상 화면에서 사지 않았거나 열기 전인 결과는 왼쪽 단(운세 요약·유형·반응·접힌 구획)과 오른쪽 단(유료 안내 자리)의 두 단으로 보이고, 연 결과나 자리가 없는 결과는 폭 640 한 단으로 보인다. 폭 1024 미만과 문서 순서·탭 순서는 바뀌지 않는다. TC-result-expectation-gap-036 이 마크업 계약으로 판정한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/result-layout/layout.ts`: `paidSlotStateOf`·`resultBodyLayout` 몸체를 ADR-0016 2절 규칙대로 채운다(`paidSlotShown` 거짓 → `null`, `opened`→`opened`, `pre_open`→`pre_open`, 그 밖 → `offer`, `offer`·`pre_open` → `split`, `opened`·`null` → `single`). 화면 폭을 읽지 않는다.
  - `apps/web/components/result-layout/ResultPageFrame.tsx`: 뿌리 `data-result-layout`, 안에 `data-result-part="header"|"body"|"page_end"` 인 `div` 셋(UX Key 아님). 폭 1024 이상 틀 폭·가운데·좌우 여백·왼쪽 선은 ADR-0016 2절 「틀」, 폭 1024 미만은 지금 틀(폭 672, 한 열) 그대로.
  - `apps/web/components/result-layout/ResultBody.tsx`: `layout`(없으면 `'single'`)을 `result_body` 의 `data-result-layout` 으로 낸다. `split` 이면 `result_body` 에 두 칸 격자 클래스, `paid_slot` 요소에 오른쪽 칸 첫 줄에서 왼쪽 자식 줄 전부에 걸치는 클래스를 더한다(`single` 에서는 둘 다 더하지 않는다). 직계 자식 수·순서·Key·`space-y-8` 의 위아래 간격 규칙은 DOM 으로 바꾸지 않는다(두 단 래퍼 요소를 만들지 않는다). 왼쪽 단 덩어리 사이 간격은 ADR-0016 2절 격자 줄대로 덩어리 위쪽 여백으로 준다.
  - `apps/web/app/[locale]/result/[id]/page.tsx`: 구매 상태 하나에서 `layout = resultBodyLayout(paidSlotStateOf({ paidSlotShown: model.paidSlotShown, viewKind: reportView.kind }))` 을 한 번 정하고 `<main>` 안을 `ResultPageFrame` 으로 감싼다. header 에는 `ResultHeader`, children 에는 `free_result` 래퍼(`ResultViewTracker` + `ResultBody layout={layout}`), pageEnd 에는 `nextActions`(`StartSlot` 포함)와 `DeleteReading` 을 둔다. `StickyBuyBar`·동의 띠·`app/[locale]/layout.tsx` 의 `footer` 는 틀 밖 그대로다. `<main>` 의 `max-w-2xl` 은 결과 페이지에서만 틀이 대신하도록 바꾼다(다른 라우트·레이아웃은 바꾸지 않는다, `context/TASK-23.md` 5절). 폭 1024 미만의 결과 페이지가 바꾸기 전과 같은 폭·여백이어야 한다.
  - `apps/web/app/[locale]/result/[id]/loading.tsx`: `single` 틀 안에서 `ResultLoadingIndicator` 만 그린다(두 단 흉내 없음).
  - Tailwind 테마 토큰: 틀 1000·640, 칸 640·320, 단 사이 40, 좌우 여백 32, 분기점 1024 를 테마 토큰으로 둔다(`apps/web/` 의 Tailwind 설정 파일 하나. 기존 설정 파일 꼴을 따른다). 임의 값 클래스를 흩어 쓰지 않는다. 새 색·서체·그림자를 더하지 않는다.
  - `apps/web/scripts/qa/wide-layout-check.ts`: 개발용 Playwright 스크립트. `first-view-check.ts` 와 같은 바탕에서 시작하고 저장소를 쓰지 않으며 CI 에서 돌지 않는다. `context/TASK-23.md` 2절 6절 블록의 출력 칸과 판정 기준대로 폭 1024·1280·1440 에서 `split` 인 결과와 `single` 인 결과를 각각 열어 JSON 한 줄로 낸다.
  - 자가 시험(비인수): `apps/web/components/result-layout/__tests__/layout.test.ts`(판정 함수 표)와 `ResultPageFrame.test.tsx`(속성·`data-result-part` 셋·자식 보존) 등 경로에 `acceptance` 가 없는 곳. CIC-0001 2번 명령에서 돈다.
- 명시적 제외 (non-goals): 결과 본문 직계 자식의 수·순서·Key 바꾸기, 유료 안내 자리 안 마크업(`PurchaseGuideCard`·`reportArea`·`salesOffNotice`·`rewardCard` 안), 새 UX Key, `StickyBuyBar`·동의 띠·`footer` 폭, 다른 라우트의 `max-w-2xl`, 분기점 1024 바꾸기(좁다고 보면 ADR-0016 N절 상류 확인 요청으로 올리고 멈춘다), 인수 시험 파일(`**/acceptance/**`, TASK-24·26), 새 색·서체·그림자.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 이 에픽 인수 TC 와 유료 안내 자리 골든(자리 안쪽 마크업은 같아야 한다), 다른 에픽 인수 시험의 결과(결과 페이지를 통째로 견주는 단언은 TASK-26 이 맞춘다), `ui_lint` 결과(`raw_color`·`design_color_drift` 를 늘리지 않는다), 폭 390 에서의 결과 페이지 화면.

## 3. 의존성

- 선행 task: TASK-0m, TASK-23(스텁), TASK-24(TC-036 이 먼저 있어야 이 task 의 `tested-by` 가 판정된다)
- 외부 자원·결정:
  - 폭 1024 에서 오른쪽 단 약 307 이 결제 구획(`paid_slot` 안 `PurchaseGuideCard`·열기 전 표시)에 좁아 `scrollWidth > clientWidth` 면 분기점을 이 task 가 올리지 않는다. 스크립트 출력을 PR 본문에 싣고 `needs_human` 으로 멈춘다(ADR-0016 N절 상류 확인 요청, 제안 [S3]: 분기점 1100 으로 올림).
  - `context/TASK-23.md` 5절: 지금 `sales_off`·`reward_card` 자리는 `viewKind` 가 `unchanged` 라 `offer` 로 판정되어 `split` 이 된다. UXDR-0043 의 「옆에 둘 자리가 없을 때 한 단」 과 어긋나는지 PR 본문에 갈래별 `data-result-layout` 값을 표로 적는다. 어긋남이 보이면 판정 함수를 바꾸지 않고 멈춘다.
  - TC-036 (나)의 오른쪽 단 단언이 서려면 `split` 에서만 더해지는 클래스가 `paid_slot`·`result_body` 요소에 있어야 한다. 구현이 속성 선택자만으로 칸을 가르면 TC 가 red 이니 클래스를 쓴다(토큰 이름은 자유).

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/result-expectation-gap` 에서 TC-result-expectation-gap-036 과 TC-result-expectation-gap-035 가 각각 실행 1·skip 0·통과다. TC-035 의 열네 경우 `접힘 밖 덩어리:` 출력 줄과 TC-036 요약을 PR 본문에 싣는다.
- [ ] V2 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)의 이 에픽 TC 와 유료 안내 자리 골든 결과가 TASK-24 머지 직후 epic root 와 같거나 더 낫다. 새로 red 가 된 시험이 있으면 목록(경로·시험 이름)을 PR 본문에 싣는다. 그 가운데 결과 페이지 전체나 `paid_slot` 밖 마크업을 통째로 견주다 깨진 것은 TASK-26 몫이라 이 PR 에서 고치지 않고 목록으로만 남긴다. 이 에픽 TC 가 깨졌으면 코드 쪽 원인을 고친다.
- [ ] V3 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `apps/web/components/result-layout/**`·`apps/web/app/[locale]/result/[id]/{page,loading}.tsx`·Tailwind 테마 설정 파일·`apps/web/scripts/qa/wide-layout-check.ts` 와 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-25.md` 밖의 경로를 담지 않는다. `rg -n "max-w-2xl" apps/web/app --glob '!apps/web/app/[locale]/result/[id]/page.tsx'` 의 줄 수가 base 와 같다(다른 라우트·레이아웃 불변, 출력 전후를 PR 본문에 싣는다). 같은 diff 에서 `ResultBody` 의 `paid_slot` 밖 자식 Key·순서가 바뀌지 않았다는 확인을 적는다.
- [ ] V4 [static]: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력의 위반 목록이 base 와 같거나 줄었다(새 위반 0). 두 출력을 PR 본문에 싣는다. 임의 px 클래스를 흩어 쓰지 않았다는 확인으로 `rg -n "\[(1000|640|320|40|32)px\]" apps/web/components/result-layout apps/web/app/\[locale\]/result` 가 0줄이다.
- [ ] V5 [static]: 개발용 스크립트가 base(epic root)에서 만든 개발 서버 대상으로 돌아 JSON 한 줄을 낸다. `corepack pnpm --filter @crossfate/web exec tsx scripts/qa/wide-layout-check.ts --help` 나 같은 뜻의 실행이 종료 코드 0 이고, 실제 실행이 가능하면 폭 1024·1280·1440 의 JSON 출력과 UX-result-expectation-gap-01 1절 판정 기준(bodyLeft·headerLeft 차 1px 이하, 폭 1280 에서 두 칸 640·320, `split` 에서 paidSlotTop·fortuneSummaryTop 차 1px 이하, scrollWidth ≤ innerWidth, 폭 1024 `paid_slot` 안 자식 scrollWidth ≤ clientWidth)을 PR 본문에 싣는다. 브라우저를 띄울 수 없으면 그 사실과 `--help` 출력만 싣고 실측은 S5 `measure.mjs` 몫으로 남긴다.
- [ ] V6 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 마지막 `build` 는 운영 빌드다.

## N. Notes

- 웹 화면을 그리는 task 다. 구현 전에 stack_references 의 문서와 `ui-quality.md` 5절 「출시 전 확인」 을 읽는다. 폭 375 와 1280 의 가로 넘침 0, 첫 로드 `scrollY` 0, 키보드 탭 순서가 DOM 순서 그대로인지(시각 순서만 다르다)를 PR 본문에 적는다.
- 두 단 모양의 실측은 CI 밖이다. TC 가 모두 green 이어도 폭 1280 구성이 맞다는 뜻이 아니다(테스트 계획 N절 21). S5 `measure.mjs` 와 verify-web 11·12 가 시안과 배포 화면을 견준다.
- `tested-by` 에 TC-035 를 둔 까닭: 틀이 `main` 안에 `data-result-part` 를 두면 TC-035 (3) 의 덩어리 단위가 틀 요소 갈래로 바뀐다. TASK-24 가 두 갈래를 모두 구현해 두었으니 이 task 머지 뒤에도 같은 기준값으로 green 이어야 한다.
- `derived: true` 인 까닭: PRD 가 폭 1280 배치를 요구하지 않았고 UXDR-0043 과 화면 명세가 정했다. 새 REQ·AC 를 요구하지 않는다고 S3 가 적었다.
- stack_references: ~/.ai-config/stacks/nextjs/ui-guidelines.md, ~/.ai-config/references/ui-quality.md
