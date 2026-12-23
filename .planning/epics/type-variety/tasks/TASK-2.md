<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-23
last-reviewed: 2026-12-23
status: todo
epic-key: type-variety
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-type-variety-003, REQ-type-variety-004, REQ-type-variety-005, REQ-type-variety-006, REQ-type-variety-007]
tested-by: [TC-type-variety-005, TC-type-variety-006, TC-type-variety-007, TC-type-variety-009, TC-type-variety-010, TC-type-variety-011, TC-type-variety-012, TC-type-variety-013, TC-type-variety-014, TC-type-variety-015, TC-type-variety-016, TC-type-variety-017]
authors: []
decided-by: [ADR-0079]
input-docs:
  - .planning/epics/type-variety/brief.md
  - .planning/epics/type-variety/context/TASK-2.md
  - .planning/epics/type-variety/context/TASK-0a.md
  - .planning/epics/type-variety/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 태어난 날과 띠로 4,392칸 자기 유형을 정하고 글을 엮어 개인 결과에 보인다

## 1. 목적

태어난 날 366 과 입춘 기준 띠 12 로 자기 칸을 정한다. 날짜 글 366·띠 글 12·잇는 글 144 를 새로 지어 이름과 핵심 글을 엮는다. 개인 결과의 유형 이름 자리에 글로 보인다. 에픽의 마지막 task 라 통합 확인도 맡는다.

- 연결되는 brief 능력: REQ-type-variety-003~007(ADR-0079 2.3·2.4·2.5·2.9).
- 끝나면: 개인 결과에서 32유형 이름 뒤에 자기 칸 이름·핵심 글·기준 문장이 보인다. 이미 공유한 링크도 같은 값으로 열린다.

## 2. 범위

- 영향 모듈·디렉토리 (추정)
  - 칸 계산: `packages/engines/src/birth-cell.ts`, `packages/engines/src/newyear/ddi.ts`(`ipchunDdiOf` 를 꺼내고 `computeDdi` 가 부르게 한다).
  - 글: `packages/narrate/src/birth-cell/`(`index.ts`, `date-profiles/m01.ts`~`m12.ts`, 띠 글, 잇는 글).
  - 화면: `apps/web/components/result-layout/ResultBody.tsx` 의 `type_block`, `apps/web/app/[locale]/result/[id]/page.tsx`(저장된 `stored.input` 으로 `birthCellView` 를 셈해 넘긴다).
  - 위 파일의 단위 시험, `.planning/epics/type-variety/impl/TASK-2.md`(구현 문서)
- 명시적 제외: 유형 키·가르는 값·재생성(TASK-1). 새 UX Key·구획·단추·배치·이벤트. 그룹·궁합 결과와 다른 다섯 언어의 칸 글(PRD 6절). 칸을 저장하는 칸이나 주소. `test/`·`integration_test/`(QA). `.github/`.
- 건드리면 회귀 나는 것: `computeDdi` 의 입춘·설 띠 값, `packages/axes` 가 칸 계산을 모르는 것, `RESULT_BODY_CHILD_ORDER` 와 구획 목록, `result_view`·`result_section_open`·`trait_feedback` 의 매개변수, 시계 읽기 검사.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(TC-type-variety-012 가 새 유형 키와 새 칸을 함께 본다. 통합 확인도 둘 다 있어야 한다).
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: `corepack pnpm exec vitest run test/acceptance/type-variety/birth-cell.test.ts` 에서 TC-type-variety-005·006 이 green 이다. `corepack pnpm exec vitest run packages/engines` 의 띠 시험이 기대값을 고치지 않고 통과한다.
- [ ] V2: `corepack pnpm exec vitest run test/acceptance/type-variety/cell-text.test.ts` 에서 TC-type-variety-007·009·010 이 green 이다.
- [ ] V3: 글 자료의 단위 시험이 `packages/narrate/src/__tests__/` 에 있다. 앞말 12자 이하·날짜 문장 60자 이상·뒷말 공백 없이 6자 이하·띠 문장 40자 이상·잇는 문장 25자 이상, 자료끼리 중복 0, 날짜 문장 쌍의 가장 긴 같은 구간 19자 이하, 금지 낱말 0건을 단언한다. 그 자료 하나를 일부러 겹치게 바꾼 입력에 같은 검사가 실패한다는 단언도 둔다.
- [ ] V4: `corepack pnpm exec vitest run test/acceptance/type-variety/pages.test.tsx test/acceptance/type-variety/analytics.test.tsx` 에서 TC-type-variety-008·011·014·015·016·017 이 green 이다.
- [ ] V5: `corepack pnpm exec vitest run test/acceptance/type-variety/shares.test.ts` 에서 TC-type-variety-012·013 이 green 이다.
- [ ] V6: 화면 확인. 2월 출생 결과를 375·1280 폭으로 띄워 칸 글이 넘치거나 겹치지 않고 낱말 가운데서 끊기지 않는 것을 본다. 두 폭의 그림이나 `aic-web-shot` 결과를 구현 문서에 적는다. `~/.ai-config/rust-bin/aic-ui-lint apps/web` 의 위반이 에픽 시작 커밋 `3454320c` 의 결과보다 늘지 않는다.
- [ ] V7: 통합 회귀. `corepack pnpm test test/acceptance integration_test/acceptance` 에서 이 에픽 TC 17개가 모두 green 이다. 시작 커밋에서 통과하던 앞 에픽 시험의 새 실패를 이름과 원인으로 PR 본문 표에 적는다. 표에 제품 결함이 원인인 줄이 0 이다.
- [ ] V8: 운영 빌드와 배포 전 검사. `corepack pnpm --filter @crossfate/web release:build` 가 종료 코드 0 이다. 이어서 `~/.ai-config/rust-bin/aic-seo-static apps/web/.open-next --base-url https://crossfate.app` 의 지적이 에픽 시작 커밋의 결과보다 늘지 않는다. 두 결과의 건수를 함께 적는다.
- [ ] V9: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/stacks/nextjs/ui-guidelines.md, ~/.ai-config/references/ui-quality.md

- 글 짓기: 출간된 생일 책이나 다른 서비스 글을 보거나 옮기지 않는다(A-type-variety-06). 저장소 `AGENTS.md` 의 사용자 문구 규칙과 ADR-0019 문체 검사를 따른다. 달 파일 하나를 쓸 때마다 V3 의 단위 시험을 돌려 겹침을 일찍 잡는다.
- 분량: 하한은 날짜 문장 60자, 띠 문장 40자, 잇는 문장 25자다. 칸 핵심 글은 모두 120자 이상이어야 한다. 핵심 글은 세 문장을 이은 한 문단이라 하한보다 크게 늘리지 않는다.
- 잇는 문장은 달과 띠의 짝마다 하나다(12 × 12). 같은 날짜의 12칸은 띠가 달라 서로 다른 문장을 받는다.
- 화면: `type_block` 의 `type_name` 이 든 `div` 안에서 이름 뒤에 `p` 요소를 더한다. `data-birth-cell` 값은 `name`·`text`·`basis`·`ipchun` 이다. 색과 글자 크기는 그 자리에서 쓰는 토큰과 `break-keep` 을 따른다. 그림(88px)과 글이 나란한 배치는 바꾸지 않는다. `type_link` 는 지금처럼 글 묶음의 마지막에 둔다.
- `ResultBody` 는 `trackEvent` 를 부르는 자식에 `birthCell` 을 넘기지 않는다. 페이지 모델(`assembleResultBody` 의 반환)과 `ResultReading` 에도 칸을 더하지 않는다(ADR-0079 2.5).
- 결과 입력 풀기: `BirthInput` 은 `date: "YYYY-MM-DD"`·`time?: "HH:MM"` 이다. 자기 칸은 그 값을 그대로 풀어 쓴다. 경도나 표준시로 고치지 않는다(ADR-0079 2.3). 「결과 생년월일」 이 음력 입력이면 지금 결과 계산이 쓰는 양력 값을 쓴다.
- 기본 갈래: `packages/narrate` 의 글을 `apps/web` 묶음에 넣어 클라이언트 번들이 커지지 않게 `birthCellView` 는 서버 페이지에서만 부른다. `ResultBody` 는 타입만 가져온다(ADR-0079 2.5 「서버 결과 페이지가 셈하고 prop 으로 넘긴다」).
- 기본 갈래: 칸 글이 들어가 `node apps/web/scripts/regenerate-reading-data.ts --check` 가 1 을 내면 같은 명령을 인자 없이 돌려 바뀐 골든을 커밋한다. 스크립트 코드와 가르는 값은 바뀌지 않아야 한다(ADR-0079 2.5 「골든은 재생성이 다시 뽑는다」).
- 기본 갈래: 앞 에픽 렌더 시험이 `type_block` 의 글 전체를 견주어 깨지면 엔지니어 소유 시험은 이 task 가 새 글에 맞춘다. QA 소유 시험은 고치지 않고 V7 표에 적는다. 허브가 QA task 를 더한다(INDEX N절 열린 점 1).
- 기본 갈래: `share-image-baseline.json` 이 TASK-1 에서 갱신되지 않았으면 그 탓 실패는 V7 표에 원인으로 적고 진행한다.
- `--base-url` 은 앞 에픽 통합 task 가 쓴 운영 주소다.
- 남은 위험: 날짜 문장 66,795쌍 견줌은 오래 걸린다. 단위 시험의 제한 시간을 120초로 둔다(테스트 계획 4절). 게이트 시간이 크게 늘면 20자 조각 집합으로 겹침을 먼저 거르는 셈을 쓴다. 판정 값은 같다.
