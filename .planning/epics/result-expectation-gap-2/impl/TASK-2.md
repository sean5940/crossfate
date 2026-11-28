<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-29
last-reviewed: 2026-11-29
status: draft
epic-key: result-expectation-gap-2
task-id: TASK-2
input-docs:
  - .planning/epics/result-expectation-gap-2/brief.md
  - .planning/epics/result-expectation-gap-2/tasks/TASK-2.md
  - .planning/epics/result-expectation-gap-2/context/TASK-2.md
  - .planning/epics/result-expectation-gap-2/context/TASK-0a.md
  - .planning/epics/result-expectation-gap-2/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 결과 본문 순서·두 단·서비스 이름 줄

## 판정 요약

- 만드는 것: 결과 본문을 운세 요약 → 유료 안내 자리 → 유형 차례로 내고, 유료 안내 자리가 있으면 열람 결과까지 폭 1024 이상 두 단(칸 자리만)으로 두며, 결과 화면과 불러오는 중 표시 머리 칸 맨 앞에 Key 단 서비스 이름 줄을 둔다(ADR-0054 2.1~2.3).
- 지금 판정할 것:
  - 앞 에픽 인수 시험 TC-epic-20261104-001(`integration_test/acceptance/epic-20261104/task5-result.test.ts`)이 「유형 먼저」 순서를 글자로 박아 새로 red 다. `legacy-rewrites.md` 에 없는 시험이라 task N절대로 고치지 않고 시험 수정을 요청한다(`needs_test_fix`). 탐침으로 두 군데(161-170행 문서 순서 목록, 227-233행 조립 덩어리 목록)에서 `type_block` 을 유료 안내 자리 뒤로 옮기면 6건 모두 green 인 것을 봤다.
  - ADR-0054 6절은 `--result-rows` 를 「split 일 때」 단다고 적었다. 이 PR 은 한 단에도 같은 값을 단다. 두 단에만 달면 같은 결과를 판매 나라(US, 두 단)와 판매 불가 나라(한 단)에서 연 무료 결과 마크업이 이 속성 하나로 갈려 TC-global-launch-023 이 새로 red 가 된다(탐침으로 확인). CSS 는 두 단 격자 안에서만 이 값을 읽어 화면은 같다.
  - task 범위 밖 두 파일을 고쳤다. `apps/web/i18n/client.tsx` 에 던지지 않는 로캘 훅 `useOptionalI18nLocale` 를 더했고(제공자 없이 Loading 을 그리는 앞 에픽 TC-result-expectation-gap-023 이 던지는 오류로 실패했다), `apps/web/test-support/result-layout-browser.ts` 가 Key 요소가 「보일」 때까지 기다리게 했다(스트리밍 중 숨은 조각의 요소를 재 상자가 모두 0 으로 나오는 경합. TC-009 가 그때그때 red 였다).
- 남은 위험:
  - 열람 결과의 리포트 자리가 오른쪽 칸(320)에 들어간다(ADR-0054 2.2 결정). 리포트가 길면 오른쪽 칸이 왼쪽보다 길어지고 남는 높이는 마지막 1fr 줄로 간다. 폭 1280 에서 열람 결과를 눈으로 본 적은 없다(TC-004 는 사지 않은 결과만 잰다).
  - 시험용 앱 서버(`next dev`)가 돌 때마다 `apps/web/tsconfig.json` 을 다시 쓴다. 이 PR 은 원래 내용으로 돌려 두었고 커밋하지 않았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-epic-20261104-001 이 「유형 먼저」 를 단언 | QA 시험 수정 task | 161-170행·227-233행에서 `type_block` 을 유료 안내 자리 뒤로 옮긴다(탐침 green) |
| TC-result-expectation-gap-001·036 의 순서 줄 | ADR-0054 N절 상류 확인 「앞 에픽 AC 의 유형 먼저 문장」 | `legacy-rewrites.md` 「고치지 않음(상류 확인)」 행. 답 전까지 새 red 로 받아들인다(task V4) |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 (순서) 7031f925 | V2 일부: `result body child order is fortune first` green. V3: TC-001 green(`corepack pnpm test test/acceptance/result-expectation-gap-2/body-order.test.ts`) | 쓰지 않음(qmd MCP 연결 실패, 파일을 직접 읽음) | 게이트 시험 여섯을 먼저 써서 넷이 red(순서·두 단 판정·격자 줄·이름 줄)인 것을 봄. CSS·로캘 시험 둘은 시작부터 green(불변식) | 테스트: `apps/web/components/result-layout/__tests__/adr-0054-gates.test.tsx`(6)<br>테스트 이름: `result body child order is fortune first`·`result body layout splits whenever paid slot`·`result body grid rows`·`result body does not reorder with css`·`service name line is a keyed paragraph`·`service name exists for every locale`<br>케이스 판단: 6절 끝 원문 이름 그대로. CSS 시험은 패턴이 `order:`·`row-reverse` 를 잡고 `border`·`animation reverse` 는 잡지 않는 양성·음성 대조를 먼저 둠<br>고친 기존 시험: `ResultBody.test.tsx`(순서 둘·자리 없음 형제), `adr-0029-exports.test.ts`(순서 상수 값)<br>주석 문체: 한국어 평서문 |
| 2 (두 단) 6408be0a | V2: 판정·격자 줄 시험 green. TC-004 는 배치 틀 Key 하나만 빠진 채 칸 자리 맞음(batch 3 뒤 green) | 쓰지 않음 | 위 게이트 시험 red 뒤 구현 | 테스트: `layout.test.ts`(opened → split 세 곳), `layout-css.test.ts`(Key 로 줄을 정하지 않음·`--result-rows` 읽기·`1 / -1`·`min-width: 0`), `ResultBody.test.tsx`(`--result-rows` 값)<br>케이스 판단: 옛 「Key 끝 이름이 운세 요약·유형」 단언을 새 규칙 셋으로 바꿈<br>주석 문체: 한국어 평서문 |
| 3 (서비스 이름 줄) 702b8329·75c59bca | V2: 이름 줄 시험 green. V3: TC-005 green(en 불러오는 중은 다음 행에서 고침) | 쓰지 않음 | 위 게이트 시험 red 뒤 구현 | 테스트: `ResultPageFrame.test.tsx`(uxKey 뿌리 하나), `ResultLoadingFrameHeader.test.tsx`(ko·en 이름·제공자 밖 갈래), `apps/web/test-support/__tests__/adr-0054-exports.test.ts`(스텁 표지를 「실제」 로, `ResultLoadingFrameHeader` 줄을 더함)<br>주석 문체: 한국어 평서문 |
| 수정 5f278319·e0202edf | V3·V4: 아래 「인수 시험 전체」 | 쓰지 않음 | aria-controls 시험은 옛 거르기 방식(빈 칸을 거름)을 Edit 로 잠시 넣어 red(`_R_3_` vs `_R_4_`)를 보고 지움 | 테스트: `ResultBody.test.tsx` 「자리 유무와 상관없이 접힌 구획 버튼의 aria-controls 값이 같다」·「--result-rows 를 두 배치에서 같은 값으로」<br>주석 문체: 한국어 평서문 |
| 리뷰 반영 | 사전 리뷰 코드 차단 0. 차단으로 든 것은 V4 의 TC-epic-20261104-001(시험 수정 요청, 판정 요약)뿐. 반영: `afterSections` 는 뿌리 요소 하나라는 주석, 두 단 여백 규칙의 첫 자식이 운세 요약이라는 주석. 반영 뒤 게이트 래퍼 green | 쓰지 않음 | 해당 없음(주석만) | 확인필요 둘의 답: 측정 도움을 부르는 시험(TC-004·009·env)이 넘기는 Key 는 모두 보이는 요소라 「보일 때까지 기다림」 이 10초를 채우지 않는다. 불러오는 중 머리 칸이 import 하는 `messages.ts`(ko·en `ui.json`)는 TASK-0a 때부터 클라이언트 컴포넌트 `ResultLoadingIndicator` 가 이미 import 해 번들에 새로 얹는 사전은 없다 |

### 인수 시험과 정적 검사

- V1: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap-2` → `GATE_VERIFY_RESULT=green checks=4 sha=e0202edf`(task 모드: 설치·관련 시험·타입·린트). `git diff --stat origin/epic/result-expectation-gap-2 -- test/acceptance integration_test/acceptance .github apps/web/test-support/__fixtures__` 출력 없음.
- V3·V4 이 에픽: `corepack pnpm test test/acceptance/result-expectation-gap-2` 에서 TC-001·002·003·004·005·007·009 와 env 셋이 모두 통과(10파일 13건, 건너뜀 0).
- V4 전체: `corepack pnpm exec vitest run test/acceptance integration_test/acceptance --reporter=json` 2019건 가운데 통과 1992, 실패 27, 건너뜀 0. 실패 가운데 24건이 `impl/baseline-red.json` 의 `failures` 와 이름이 같다. 나머지 셋:
  - TC-result-expectation-gap-001(`page-order.test.ts`), TC-result-expectation-gap-036(`wide-layout.test.ts` 의 순서 줄): `legacy-rewrites.md` 13행·12행 「고치지 않음(상류 확인)」.
  - TC-epic-20261104-001(`task5-result.test.ts`): 목록 밖. 시험 수정 요청(판정 요약).
  - 처음 전체 실행에서는 TC-global-launch-023 과 TC-result-expectation-gap-023 도 새로 red 였다. 둘 다 구현을 고쳐 green 으로 돌렸다(e0202edf).
- V5 ui_lint: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력 0줄. epic root(2c9f6a77) 같은 명령도 0줄.
- V5 검색 정적 검사: `release:build` 는 끝까지 돌았다. `seo_static.py apps/web/.open-next --base-url https://crossfate.app` 는 이 가지와 epic root 모두 ERROR 10건으로 같다(`faq_missing`, `index.html 이 없다` 여섯 — 그 가운데 `legal_link_missing` 하나, `llms_missing`·`robots_missing`·`sitemap_missing`). 모든 페이지가 동적 렌더(ƒ)라 `.open-next` 에 미리 그린 `index.html`·`robots.txt` 가 없어 생기는 것이고 이 PR 이 늘린 것은 없다. `legal_link_missing` 은 파일이 없다는 뜻이라 S6 가 운영 주소에서 본다. `page_title_duplicate`·`page_description_duplicate` 는 없다.
- `result body does not reorder with css` 가 읽는 파일: `apps/web/components/result-layout/ResultBody.tsx`, `apps/web/components/result-layout/ResultPageFrame.tsx`, `apps/web/app/globals.css`.

- 결정 기록 (2026-11-29, 하네스): `integration_test/acceptance/epic-20261104/task5-result.test.ts` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-4(PR #911)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-4 -->

## N. Notes

- 시험 수정 탐침(커밋하지 않음): `task5-result.test.ts` 161-170행 `creatorSlots` 에서 `type_block` 을 `guide_card` 뒤로, 227-233행 `chunks` 에서 `TYPE_BLOCK_KEY` 를 `PAID_SLOT_KEY` 뒤로 옮기면 그 파일 6건이 모두 통과했다. 탐침은 Edit 로 되돌렸다.
- 이 시험의 근거 AC 는 AC-epic-20261104-001(유형 덩어리 → 올해 운세 요약 → …)이다. 테스트 계획 원문과 ADR-0054 2.1 은 새 순서를 정했다. 그래서 (가) 이 task 가 의도해 바꾼 동작의 옛 기대값에 해당한다.
- TC-008(device_manual, post_deploy) 서명 준비물은 PR 본문 「운영 확인 순서」 에 적었다.
