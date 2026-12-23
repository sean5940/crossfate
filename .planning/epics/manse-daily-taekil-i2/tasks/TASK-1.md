<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-23
last-reviewed: 2026-12-23
status: todo
epic-key: manse-daily-taekil-i2
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-manse-daily-taekil-i2-002, REQ-manse-daily-taekil-i2-003, REQ-manse-daily-taekil-i2-004, REQ-manse-daily-taekil-i2-005, REQ-manse-daily-taekil-i2-006, REQ-manse-daily-taekil-i2-007, REQ-manse-daily-taekil-i2-008, UX-manse-daily-taekil-i2-01, UX-manse-daily-taekil-i2-02, UX-manse-daily-taekil-i2-03]
tested-by: [TC-manse-daily-taekil-i2-002, TC-manse-daily-taekil-i2-003, TC-manse-daily-taekil-i2-004, TC-manse-daily-taekil-i2-005, TC-manse-daily-taekil-i2-010, TC-manse-daily-taekil-i2-011, TC-manse-daily-taekil-i2-012, TC-manse-daily-taekil-i2-013]
authors: []
decided-by: [ADR-0081, UXDR-0074]
input-docs:
  - .planning/epics/manse-daily-taekil-i2/brief.md
  - .planning/epics/manse-daily-taekil-i2/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 택일 시작 날과 규칙 줄, 만세력·오늘의 일진·택일 화면 셋

## 1. 목적

세 화면이 입력을 받아 브라우저 안에서 계산하고 모든 상태를 그린다.

- 연결되는 brief 능력: REQ-manse-daily-taekil-i2-002~008 의 화면 몫, AC-manse-daily-taekil-i2-002~005.
- 끝나면: 방문자가 `/manse`·`/iljin`·`/taekil` 을 열어 생년월일을 넣고 결과를 본다. 같은 탭에서 옮기면 다시 넣지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 엔진 `packages/engines/src/`
    - `taekil/pick.ts`: `from` 을 정렬과 다섯 자르기 앞에서 거른다. `taekilMonthOptions` 는 열세 달을 낸다.
    - `manse-texts/index.ts`: `MANSE_RULE_LINES` 세 줄과 이를 빈칸으로 이은 `MANSE_RULES_TEXT`, `taekilRuleLines(purpose)` 세 줄과 이를 담은 `TAEKIL_RULES_TEXT`.
    - `manse/table.ts`: 지지 십신을 `saju/ganzhi.ts` 의 `branchTenGod` 로 셈한다.
  - `apps/web/lib/date-tools/{birth,entries}.ts`: `checkBirthDraft`, 이어 쓰기 저장, `koreanOnlyPath`.
  - `apps/web/i18n/entry-locale.ts`(또는 `locale-route.ts`): 쿠키 갈래와 `Accept-Language` 갈래 앞에서 `koreanOnlyPath` 를 본다.
  - `apps/web/components/date-tools/`: `DateToolScreen` 과 그 조각(출생 입력, 네 기둥 표, 일력, 고른 날 줄, 상태 조각). `DateToolEntry*` 는 TASK-2 몫이다.
  - `apps/web/app/[locale]/{manse,iljin,taekil}/page.tsx`: 서버가 그리는 h1·한 문장·안내 조각과 화면 배치. `generateMetadata` 와 JSON-LD 는 TASK-2 몫이다.
  - `apps/web/public/date-tools/`: 책력 그림.
- 명시적 제외: 첫 화면과 개인 결과의 입구, 메타·사이트맵·llms.txt, 음력 생일 입력, 야자시 선택지, 공유, 영어판. 서버 액션·API·D1 이관은 만들지 않는다.
- 건드리면 회귀 나는 것:
  - `from` 없는 `pickTaekil` 결과(manse-daily-taekil 인수 시험).
  - 개인 결과의 지지 십신(reading-accuracy-fix).
  - 규칙 글 시험. `manse-texts/__tests__/texts.test.ts` 는 `TAEKIL_RULES_TEXT` 를 `(이사|혼인|개업|계약)[은는] 십신·십신` 꼴로 읽어 `TAEKIL_RULES` 와 견준다. 모든 글은 `listAllTextTemplates()` 에 들어 있어야 한다.
  - 세 주소 밖의 진입 규칙(ADR-0074).

## 3. 의존성

- 선행 task: TASK-0m(TASK-0a 스텁과 확인표, TASK-0d 인수 시험).
- 외부 자원·결정: 책력 그림 원본(N절 기본 갈래).

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/manse-daily-taekil-i2/manse.test.ts` 에서 TC-002·003 이 green 이다(만세력의 오류·실패·끊김, 값과 지지 십신). 층: integration.
- [ ] V2: `corepack pnpm test test/acceptance/manse-daily-taekil-i2/iljin.test.ts` 에서 TC-004·010 이 green 이다(한국 자정, 기기 시간대 둘, 오류·실패·끊김). 층: integration.
- [ ] V3: `corepack pnpm test test/acceptance/manse-daily-taekil-i2/taekil.test.ts` 에서 TC-005·011·012·013 이 green 이다(고른 날과 까닭, 빈 결과, EVT-01~04). 층: integration.
- [ ] V4: 엔진 단위 시험이 셋을 본다. 층: unit.
  - 일간 열과 지지 열둘의 120칸에서 만세력과 개인 결과의 지지 십신이 같다. 기대값에는 손으로 적은 정기 표도 쓴다.
  - `from` 이 없으면 결과가 지금과 같다. `from` 이 있으면 앞선 후보를 뺀 뒤 다섯을 고른다. `from` 이 그 달보다 뒤면 `no_pick`, 없는 날짜면 `invalid_month` 다.
  - `MANSE_RULE_LINES` 의 키 순서가 dst·longitude·midnight 이고 이은 글이 `MANSE_RULES_TEXT` 와 같다. 목적 넷의 `taekilRuleLines` 글이 모두 `TAEKIL_RULES_TEXT` 에 있다.
- [ ] V5: 웹 단위 시험이 셋을 본다. 층: unit.
  - `checkBirthDraft` 는 빈 값, 없는 날짜, 늦은 출생 순으로 거르고 1899년은 통과시킨다. 1899년의 `out_of_range` 는 엔진이 낸다.
  - `readStoredBirth`·`storeBirth` 는 꼴이 틀린 값과 막힌 저장소에서 예외를 던지지 않는다.
  - `koreanOnlyPath` 는 접두어 없는 세 주소에서만 참이다. 영어 쿠키와 영어 `Accept-Language` 에서 그 세 주소는 이동하지 않고 다른 주소는 지금처럼 이동한다.
- [ ] V6: 계산 묶음이 첫 화면 묶음에 들지 않는다. 화면을 열고 누르기 전에 받은 스크립트에 하루 글 한 문장이 0건이고 「결과 보기」 뒤 새 조각에서 나온다. 확인한 방법과 조각의 gzip 크기를 `impl/TASK-1.md` 에 적는다. 층: static.
- [ ] V7: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다. 층: static·unit.
- [ ] V8: `~/.ai-config/rust-bin/aic-ui-lint apps/web` 의 새 위반이 0건이다. 에픽 루트에서 먼저 잰 위반 목록과 견주고 두 수를 PR 본문에 적는다. 층: static.
- [ ] V9: 폭 375·1280 을 밝은 판과 어두운 판에서 찍어 `context/TASK-1.md` 의 배치 순서와 대조한다. 화면 셋의 입력 전·결과·입력 오류를 포함한다. 결과에 채운 버튼이 하나이고 가로 넘침이 없으며 키보드만으로 까닭을 펼친다. 대조표를 `impl/TASK-1.md` 에 적는다. 층: static.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/stacks/nextjs/architecture.md, ~/.ai-config/stacks/nextjs/pitfalls.md, ~/.ai-config/stacks/nextjs/ui-guidelines.md, ~/.ai-config/references/ui-quality.md

- 주소는 ADR-0081 2.1 을 따른다. 화면 명세의 `/ko/iljin` 같은 표기는 `dateToolHref` 가 내는 접두어 없는 주소로 쓴다. 서비스 이름 링크도 `publicPath('ko', '/')` 다.
- 문구가 겹치면 엔진 글이 이긴다. 규칙 글, 참고용 문장, 하루 글, 까닭 글은 UX 3절이 시안 예시다. 나머지 문구는 UX 3절 그대로다.
- 규칙 줄은 지금 `MANSE_RULES_TEXT` 다섯 문장의 뜻을 잃지 않게 세 줄로 묶는다. 입춘·절기 문장은 서머타임 줄에, 해외 출생 문장은 경도 줄에 붙이는 것이 기본 갈래다(ADR-0081 2.5).
- 기본 갈래: 책력 그림 원본 `book-chaekryeok-closed.webp` 는 Product 에만 있다. `apps/web/public/date-tools/` 에 이미 옮겨져 있으면 그것을 쓴다. 없으면 붉은 표지를 실로 엮은 책을 코드 SVG 로 그려 같은 크기(104, 넓은 판 152)와 대체 글로 두고 구현 문서 「판정 요약」 에 적는다. 다른 책 그림(토정비결)을 대신 쓰지 않는다. 고른 날 없음의 달력 그림도 코드 SVG 로 그린다(UX-03 1절 「그림」).
- 기본 갈래: 이미 받은 묶음은 끊긴 채로 계산한다. 도시 자료를 따로 받아야 하면 묶음과 함께 받아 두어 끊긴 뒤 B6(부산)으로 바꿔도 결과가 나오게 한다(ADR-0081 2.2, TC-002).
- 남은 위험: 하루 글과 까닭 글의 말맛은 기계로 볼 수 없다. V9 에서 읽고 어색한 글을 `impl/TASK-1.md` 에 적는다. 글은 이 task 에서 고치지 않는다.
