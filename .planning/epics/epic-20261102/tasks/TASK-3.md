<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-03
last-reviewed: 2026-11-03
status: done
epic-key: epic-20261102
task-id: TASK-3
deps: [TASK-0m, TASK-2]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-epic-20261102-003, REQ-epic-20261102-004, REQ-epic-20261102-005, UX-epic-20261102-02, UX-epic-20261102-03]
tested-by: [TC-epic-20261102-003, TC-epic-20261102-004, TC-epic-20261102-005, TC-epic-20261102-006, TC-epic-20261102-007]
decided-by: [ADR-0023, UXDR-0019]
input-docs:
  - .planning/epics/epic-20261102/brief.md
  - .planning/epics/epic-20261102/context/TASK-0a.md
  - .planning/epics/epic-20261102/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261102-TASK-3-31650e45b124
---

# TASK-3: 그룹·궁합 카드의 시작 표시를 주소 인자 start 로 생년월일 입력의 숨은 칸과 결과 주소까지 넘기고 결과 화면이 기존 자리를 시작 자리로 감싸 제목에 포커스를 둔 뒤 주소에서 지운다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0023 2.3(시작 표시)과 6절의 `lib/start-intent.ts`·`components/start-intent/*`·생년월일 입력 페이지와 제출 처리기·결과 페이지에 붙이는 자리(원문 사본 `context/TASK-0a.md` 2.3·3절), UX-epic-20261102-02·03(`brief.md` 5.2·5.3, 문구 `context/TASK-1.md` 3·4절), UXDR-0019 의 02·03 행.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 한국어 메인에서 그룹 운세 카드를, ko·en 메인에서 궁합 카드를 누른 방문자가 시작 문구를 단 생년월일 입력을 거쳐 결과 화면을 열면 기존 그룹 만들기 자리(궁합은 궁합 초대 자리)가 시작 자리 제목 아래 화면 안에 있고 포커스가 그 제목에 있다. 주소창·공유 주소에는 `start` 가 남지 않는다. 개인 운세 카드와 기존 진입은 이 에픽 전 화면 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/start-intent.ts`(`parseStartIntent`·`withStartIntent`·`stripStartIntent`·`resultPathAfterBirth`·`resolveStartSlot`).
  - `apps/web/components/start-intent/{messages.ts,BirthIntentNotice.tsx,StartIntentField.tsx,StartSlot.tsx,StartSlotFocus.tsx,birth-flow.ts,result-start-element.ts}` 와 `apps/web/i18n/<locale>/` 의 `startIntent.*`(ko group·match, en match. 값은 `context/TASK-1.md` 3·4절).
  - `apps/web/app/[locale]/birth/page.tsx`: 기존 폼을 `ux.epic_20261102.02.intent_form` 컨테이너로 감싸고(시작 표시가 없어도 감싼다), 시작 표시가 있으면 폼 위 `BirthIntentNotice`, 폼 안 `StartIntentField`.
  - 기존 제출 처리기(TASK-0a 대응표의 경로): 결과 주소를 `resultPathAfterBirth(locale, id, parseStartIntent(formData.get('start'), locale))` 로, 입력 화면으로 되돌리는 주소가 있으면 `withStartIntent` 로 만든다. 저장 동작은 그대로다.
  - `apps/web/app/[locale]/result/[id]/page.tsx`: `searchParams` 를 받아 `resolveStartSlot` 이 참일 때만 기존 그룹 만들기 자리·궁합 초대 만들기 자리를 `StartSlot` 으로 감싼다. 기존 자리의 마크업·Key·동작은 바꾸지 않는다. `FoldedSectionList` 가 Source 에 없으면 `initiallyOpenId` 를 더하지 않는다(ADR-0023 2.3 「없으면 기존 자리 그대로 감싼다」).
  - `StartSlotFocus`: 마운트 때 한 번 `scrollIntoView({ block: 'start', behavior })`(동작 줄이기면 `'auto'`) → `focus({ preventScroll: true })` → `history.replaceState(history.state, '', stripStartIntent(location.href))`. 제목에 `scroll-margin-top`(고정 머리 높이 + 16px).
  - 공유 단추·OG·대표 주소가 지금 주소창 값을 쓰는 곳이 TASK-0a 대응표에 있으면 그 자리만 `stripStartIntent` 를 거친다.
- 명시적 제외 (non-goals): 그룹 만들기·궁합 초대 만들기 자체와 그 뒤 동작, 결과 저장 꼴·쿠키, 결과 화면의 다른 구획 배치, 공유 장치 변경, 영어판 그룹 기능, 메인 카드(TASK-1·2), 테스트 파일.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): fortune-calendar 결과 화면 그룹 자리 시험(`ux.fortune_calendar.05.*`), 시작 인자 없는 생년월일 입력·제출 결과 주소·저장 꼴, global-launch 영어 화면 시험, 결과 페이지의 소유 쿠키 판정과 동적 렌더(`Cache-Control`).

## 3. 의존성

- 선행 task: TASK-0m, TASK-2(TC-epic-20261102-003 이 메인 카드 누름 뒤 이동을 보는데 그 누름 처리가 TASK-2 다. `homeCardHref` 는 TASK-1)
- 외부 자원·결정: 생년월일 입력·제출 처리기·결과 페이지 그룹·궁합 자리의 경로와 `MATCH_INVITE_BUTTON` 은 TASK-0a 대응표. 그룹 기능이 단계 표지로 닫혀 있으면 운영 확인은 ADR-0025 배포 전 확인 6 이 막는다(이 task 는 표지를 바꾸지 않는다).

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance/epic-20261102` 에서 TC-epic-20261102-003(ko·en 개인 운세 카드 → `/birth`·`/en/birth` 쿼리 없음, `02.intent_form` 안 기존 폼, 시작 표시 요소 없음)과 TC-epic-20261102-005(제목 포커스·`scrollIntoView` 1번과 `behavior`·`replaceState` 뒤 주소 `…?utm_source=x#top`·리렌더 때 늘지 않음·`stripStartIntent`·`resolveStartSlot` 표)의 테스트가 모두 통과한다.
- [ ] V2 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261102` 에서 TC-epic-20261102-004(그룹: 카드 주소, 입력 문구·숨은 칸, 결과 1건, `location`, 소유 쿠키 문맥에서만 `03.start_slot`·`03.start_heading` 과 그 안 `create_button`)와 TC-epic-20261102-006(궁합 ko·en, `parseStartIntent` 표, en+group 은 시작 표시 없음)의 테스트가 모두 통과한다.
- [ ] V3 [device]: TC-epic-20261102-007 서명 준비. 이 task PR 본문에 개발 서버로 375×812·1280×720 에서 그룹(ko)·궁합(ko·en) 흐름을 한 번씩 돌린 결과(만들기 버튼 경계 상자가 뷰포트 안, 활성 요소, 주소창에 `start` 없음, 복사 주소로 연 새 문맥에 `03.start_slot` 없음)와 스크린샷 경로를 적는다. 서명(`sdlc sign`)은 S5 시험 대상 커밋에서 한다.
- [ ] V4 [static]: CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에서 이 task 가 바꾼 파일의 위반 줄이 0 이다.
- [ ] V5 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다(fortune-calendar 그룹 자리·global-launch 시험 포함).

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- 시작 자리 포커스는 만들기 버튼이 아니라 제목이다(UXDR-0019 03 행). 그룹·궁합은 방문자가 버튼을 눌러야 만들어진다.
- 동의 배너가 뜰 때 포커스를 옮기지 않는 규칙(TASK-6)이 이 task 의 제목 포커스를 지킨다. TASK-6 이 이 task 에 의존한다.
