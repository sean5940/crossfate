<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-27
last-reviewed: 2026-11-27
status: todo
epic-key: result-expectation-gap
task-id: TASK-33
deps: [TASK-0m, TASK-25, TASK-32]
kind: impl
owner_function: engineer
risk: medium
implements: [UX-result-expectation-gap-01]
tested-by: [TC-result-expectation-gap-023, TC-result-expectation-gap-035]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-33.md
  - .planning/epics/result-expectation-gap/context/TASK-32.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-25.md
  - .planning/epics/result-expectation-gap/tasks/TASK-32.md
supersedes: null
superseded-by: null
---

# TASK-33: 결과 페이지와 불러오는 중 표시의 머리 칸 맨 앞에 서비스 이름 줄(`ResultServiceNameLine`)을 두고 모양 상수 `CALM_SERVICE_NAME_LINE` 을 더한다

## 1. 목적

- 연결되는 brief 능력 (Capability): UX-result-expectation-gap-01 1절·3절·loading 의 서비스 이름 줄(UXDR-0048)과 ADR-0016 2절 「서비스 이름 줄」·6절 블록(원문은 `context/TASK-33.md` 2·3절). 수용 기준이 없는 화면 명세 요구다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 링크로 바로 연 결과 페이지(와 불러오는 중 표시) 맨 위에서 서비스 이름 「교차운세」(`en` 은 「Crossfate」)를 한 줄로 본다. 결과 본문·순서·덩어리 수는 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/omikuji/calm.ts`: `CALM_SERVICE_NAME_LINE` 한 상수를 더한다. 낱말은 `context/TASK-33.md` 2.3 대로다(`font-display`·`text-[17px]`·`font-normal`·`leading-[1.5]`·`py-[10px]`·`border-b`·`mb-4`, 글자색·구분선은 이 파일 다른 상수와 같은 테마 변수 클래스). 기존 세 상수는 바꾸지 않는다.
  - `apps/web/components/result-layout/messages.ts`: `getResultServiceName(locale)` 을 더한다. `ko`·`en` 의 `apps/web/i18n/<locale>/ui.json` `meta.brand` 를 읽고 값을 다시 적지 않는다(`context/TASK-33.md` 6절 (3)). `ResultLayoutMessages` 에 칸을 더하지 않는다.
  - `apps/web/components/result-layout/ResultServiceNameLine.tsx`(새 파일): 2.3 시그니처대로 `p` 하나(`trailing` 이 있으면 `div` 한 줄). 상태·효과·Key·링크·제목 요소가 없다.
  - `apps/web/components/result-layout/ResultLoadingFrameHeader.tsx`(새 파일, `'use client'`): `useParams()` 의 locale 로 이름을 골라 줄을 그린다. 이름이 null 이면 null.
  - `apps/web/app/[locale]/result/[id]/page.tsx`: TASK-25 가 둔 `ResultPageFrame` 의 `header` 칸 맨 앞에 `ResultServiceNameLine` 을 넣는다. 그 뒤 `ResultHeader`(`h1`)는 지금 모양 그대로다. 머리에 공유 조작이 없어 `trailing` 은 넘기지 않는다(`context/TASK-33.md` 6절 (1)).
  - `apps/web/app/[locale]/result/[id]/loading.tsx`: `<ResultPageFrame layout="single" header={<ResultLoadingFrameHeader />} pageEnd={null}><ResultLoadingIndicator /></ResultPageFrame>` 로 바꾼다. `Loading` 은 인자를 받지 않는다.
  - 비인수 단위 시험 셋(TC-ID 없음): `apps/web/components/result-layout/__tests__/ResultServiceNameLine.test.tsx`(새 파일)에 ADR-0016 2절 「시험」 (1)·(2)·(3) 을 둔다.
  - 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-33.md`.
- 명시적 제외 (non-goals): `ResultHeader.tsx` 와 그 `h1`(보이는 제목을 숨기거나 옮기지 않는다. ADR-0016 N절 상류 확인 요청 「결과 페이지 머리의 제목」 답 전에는 (a) 모양), `ResultBody`·`result_body` 직계 자식 수·순서, `ResultPageFrame` 의 틀 폭·격자·`data-result-layout` 판정(TASK-25 몫), `ResultLoadingIndicator` 안, 문구 파일 값, 인수 시험 파일(`test/acceptance/**`·`integration_test/acceptance/**`, QA 소유), 다른 라우트의 머리.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TC-result-expectation-gap-001·003·006·007·008·023·035·036 결과, epic-20261104 `task5-result.test.ts` 의 `h1` 하나·Key·글 단언, 오미쿠지 화면이 쓰는 `calm.ts` 기존 세 상수, `ui_lint` 위반 0.

## 3. 의존성

- 선행 task: TASK-0m, TASK-25(`ResultPageFrame` 과 `data-result-part="header"` 칸을 짓고 `page.tsx` 를 그 틀로 바꾼다. 같은 `page.tsx` 를 고치고 틀 import 가 있어야 컴파일된다), TASK-32(TC-035 (3) 이 이름 줄을 세지 않게 먼저 고친다. 없으면 이 task 에서 TC-035 가 6 으로 red 다)
- 외부 자원·결정:
  - 착수 때 `rg -n "ResultPageFrame" "apps/web/app/[locale]/result/[id]/page.tsx"` 가 0줄이면 TASK-25 가 epic root 에 들지 않은 것이다. `rg -n "서비스 이름 줄" integration_test/acceptance/result-expectation-gap/page-chunks.test.ts` 가 0줄이면 TASK-32 가 들지 않은 것이다. 어느 쪽이든 코드를 고치지 않고 `BLOCK_REASON=needs_human` 으로 멈춘다.
  - `ResultPageFrame` 이 `async` 이거나 `server-only` 를 import 해 jsdom 의 `render(<Loading />)`(TC-023)에서 그려지지 않으면 `ResultPageFrame` 을 고치지 않는다. 그 사실을 PR 본문에 적고 `BLOCK_REASON=needs_human` 으로 멈춘다(TASK-25 몫의 파일이다).
  - ADR-0016 N절 상류 확인 요청 「결과 페이지 머리의 제목」 의 답이 (b)·(c) 로 오면 이 task 를 다시 연다. 답 전에는 (a)(제목 그대로, 이름 줄을 그 위에)로 짓는다.
  - 이 줄 때문에 red 가 되는 인수 시험이 나오면 고치지 않는다(QA 소유). 시험 파일·줄·실패 메시지 첫 줄을 PR 본문에 적고 `BLOCK_REASON=needs_test_fix` 로 끝낸다. S4a 가 찾은 후보는 없었다(`context/TASK-33.md` 6절 (4)).

## 4. 검증 기준

- [ ] V1 [unit]: `corepack pnpm test apps/web/components/result-layout/__tests__/ResultServiceNameLine.test.tsx` 가 통과하고 시험 셋을 담는다. (1) `renderToStaticMarkup(<ResultServiceNameLine name="교차운세" />)` 가 `p` 하나·글자 「교차운세」 이고 `a`·`button`·`h1`~`h6`·`data-ux-key`·`tabindex` 가 0개다. (2) `resultPageElement('ko', …)` 렌더에서 「교차운세」 를 담은 `p` 가 정확히 하나이고 `[data-result-part="header"]` 안이며 문서 순서로 `[data-ux-key="ux.result_expectation_gap.01.result_body"]` 앞이다. 같은 렌더의 `result_body` 첫 요소 자식 Key 가 base 와 같다. `en` 렌더는 「Crossfate」 `p` 하나다. (3) `loading.tsx` 렌더에서 같은 줄이 하나다. 실행 수를 PR 본문에 싣는다.
- [ ] V2 [widget]: `corepack pnpm test test/acceptance/result-expectation-gap/loading-indicator.test.tsx` 에서 TC-result-expectation-gap-023 이 실행 1·skip 0 으로 통과한다.
- [ ] V3 [integration]: `corepack pnpm test integration_test/acceptance/result-expectation-gap/page-chunks.test.ts` 에서 TC-result-expectation-gap-035 가 실행 1·skip 0 으로 통과한다. 출력의 `서비스 이름 줄(세지 않음):` 줄이 열여섯 경우 모두 하나씩이고 `접힘 밖 덩어리:` 줄의 n 이 base 와 같다. 두 종류 줄을 PR 본문에 싣는다.
- [ ] V4 [static]: `rg -n "CALM_SERVICE_NAME_LINE" apps/web/components` 가 `calm.ts` 정의 한 줄과 `ResultServiceNameLine.tsx` 사용 줄만 보인다. `rg -n "\"교차운세\"|'교차운세'|\"Crossfate\"|'Crossfate'" apps/web/components/result-layout apps/web/app` 가 `__tests__` 밖에서 0줄이다(이름 글자를 다시 적지 않는다). `rg -n "data-ux-key|tabIndex|<h[1-6]|<a |<button" apps/web/components/result-layout/ResultServiceNameLine.tsx` 가 0줄이다. 출력을 PR 본문에 싣는다.
- [ ] V5 [static]: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 의 위반 목록이 base(epic root)와 같다(이 task 가 더한 위반 0). 두 출력의 차이를 PR 본문에 싣는다.
- [ ] V6 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)의 통과·실패 시험 목록이 base(epic root)와 같다. 두 목록을 PR 본문에 싣는다.
- [ ] V7 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- `implements` 는 UX-result-expectation-gap-01 하나다. UXDR-0048 은 PRD AC 가 없는 화면 명세 요구라 REQ 를 잇지 않는다. 이 줄의 있음·자리는 V1 의 비인수 단위 시험이 보고 첫 화면에 보이는지는 S5 화면 검토가 본다.
- `tested-by` 를 TC-023·035 로 둔 까닭: 이 task 가 바꾸는 두 렌더(불러오는 중, 결과 페이지 머리)를 보는 TC 가 이 둘이다. TC-001·006·007·036 은 `result_body` 안과 `data-result-part` 수·차례만 봐 V6 의 목록 대조로 본다.
- 영어 판 이름: `en` `ui.json` 의 `meta.brand`(「Crossfate」)가 있어 ADR-0016 N절 상류 확인 요청 「영어 판 서비스 이름」 은 묻지 않는다. `en` 결과 페이지에도 줄을 그린다.
- `getResultServiceName` 을 클라이언트 감쌈(`ResultLoadingFrameHeader`)도 부른다. 문구 사전 전체를 클라이언트 번들에 끌어들이지 않게 `ko`·`en` `ui.json` 의 `meta.brand` 만 읽는 꼴로 둔다. 번들 크기는 V7 의 `build` 출력에서 불러오는 중 경로 크기를 base 와 견줘 구현 문서에 적는다.
- `calm.ts` 의 `CALM_SERVICE_NAME_LINE` 은 epic-20261119-i3(ADR-0052)도 더할 상수다. 나중에 머지하는 쪽이 정의 하나만 남긴다(ADR-0016 3절 Negative).
- 남은 위험: 머리가 이름 줄만큼(약 47px) 높아져 폭 390 첫 화면에 유료 안내 자리 윗부분이 드는지는 이 task 가 재지 않는다. S5 화면 검토와 `wide-layout-check.ts` 몫이다.
- stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/stacks/nextjs/ui-guidelines.md, ~/.ai-config/references/ui-quality.md
