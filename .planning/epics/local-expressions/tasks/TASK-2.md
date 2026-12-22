<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: local-expressions
task-id: TASK-2
deps: [TASK-0m, TASK-3]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-local-expressions-004, REQ-local-expressions-005]
tested-by: [TC-local-expressions-005, TC-local-expressions-006, TC-local-expressions-007, TC-local-expressions-008]
decided-by: [ADR-0074]
input-docs:
  - .planning/epics/local-expressions/brief.md
  - .planning/epics/local-expressions/context/TASK-2.md
  - .planning/epics/local-expressions/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 흔들어 뽑는 운세와 새 기능 다섯의 영어·일본어 표현 자료

## 1. 목적

ADR-0074 2.7 대로 영어·일본어 표현 자료를 그 나라 풍습 말로 새로 쓴다. 대상은 뽑기 이름, 등급 열 가지, 항목, 등급×항목 문구, 시가 칸, 새 기능 다섯의 이름·소개, 이름 항목마다의 출처 주소다. 검사 도우미와 언어별 뽑기 결과 함수(`localizeSlip`·`drawLocalizedSlip`)도 채운다. 등급·확률·막대 번호는 한국어 뽑기 그대로다.

- 연결되는 brief 능력 (Capability): REQ-local-expressions-004(뽑기 표현 자료), REQ-local-expressions-005(새 기능 이름과 소개)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 화면 에픽이 영어·일본어 뽑기와 기능 소개를 이 자료로 그릴 수 있다. 같은 요청이 언어와 상관없이 같은 등급·막대 번호를 낸다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/content/expressions/omikuji.en.ts`·`omikuji.ja.ts`·`features.en.ts`·`features.ja.ts`: 자료의 글.
  - `apps/web/content/expressions/index.ts`·`check.ts`: `omikujiExpressions`·`featureExpressions`·`expressionPackViolations`·`collectExpressionSources` 몸통. `EXPRESSION_FORBIDDEN_TERMS_EN`·`_JA` 를 테스트 계획 3절 표의 낱말로 채운다.
  - `apps/web/server/omikuji/localized-draw.ts`: `localizeSlip`·`drawLocalizedSlip` 몸통.
  - 엔지니어 소유 단위 시험: `apps/web/content/expressions/__tests__/types.test.ts`(ADR 6절 비인수 시험), `apps/web/test-support/__tests__/adr-0074-exports.test.ts` 의 스텁 확인 단언 가운데 `collectExpressionSources` 줄 지우기.
  - 구현 문서 `.planning/epics/local-expressions/impl/TASK-2.md`.
- 명시적 제외 (non-goals):
  - 언어 판정·쿠키·비콘(TASK-1).
  - 한국어 자료 `apps/web/content/omikuji/slips.ko.ts`, 확률표, `drawSlipOutcome`(바꾸지 않는다, 테스트 계획 5절).
  - zh-hant·th·vi 표현 파일(PRD 6절).
  - 화면 배선(ADR-0074 2.7).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): epic-20261220 뽑기 인수 시험(등급 확률표, 하루 3번, 기록 칸). zh-hans·id·ar 기존 번역 파일(지우지 않는다).

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지), TASK-3(TC-006 카이제곱을 한국어 결과 1,000건으로 세게 고친 시험)
- 외부 자원·결정: ADR-0074 2.7·6절 표현 자료 부분, 테스트 계획 2절 출처 확인 기록과 3절 흉·건강 문구 기준표, PRD N절 등급 표·항목 이름·시가 칸·새 기능 이름(사본 `context/TASK-2.md`).

## 4. 검증 기준

- [ ] V1: `~/.ai-config/rust-bin/aic-gate-verify run` 이 green 이다. ADR 6절의 `types.test.ts` 가 그 안에서 통과한다. 층: static·unit.
- [ ] V2: 표현 자료 인수 시험이 green 이다. `corepack pnpm test test/acceptance/local-expressions/expressions-omikuji.test.ts test/acceptance/local-expressions/expressions-draw.test.ts test/acceptance/local-expressions/expressions-features.test.ts test/acceptance/local-expressions/expressions-sources.test.ts` 에서 TC-local-expressions-005·006·007·008 이 모두 통과한다. 층: integration.
- [ ] V3: 출처 주소. `git grep -hoE "https://[^'\" ]+" -- apps/web/content/expressions | sort -u` 의 주소 집합이 `context/TASK-2.md` 3절 표의 아홉 주소와 같다. 층: static.
- [ ] V4: 한국어 뽑기 불변. `git diff epic/local-expressions...HEAD -- apps/web/content/omikuji apps/web/server/omikuji/draw.ts apps/web/server/omikuji/random.ts` 가 0줄이다. epic-20261220 인수 시험(`corepack pnpm test test/acceptance/epic-20261220`)이 green 이다. 층: static·integration.
- [ ] V5: 변경 범위. `git diff --name-only epic/local-expressions...HEAD` 가 2절 「영향 모듈·디렉토리」 의 경로만 보인다. `apps/web/i18n/`·`apps/web/lib/geo/`·`apps/web/components/analytics/`·`test/acceptance/`·`.github/` 경로가 0줄이다. 층: static.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/conventions.md
- 기본 갈래: 워커는 네트워크로 출처 주소를 열 수 없다. 출처는 `context/TASK-2.md` 3절 표의 주소를 글자 그대로 쓴다. 항목마다 표의 「뒷받침하는 말」 에 그 말이 든 주소를 단다. 주소를 열어 확인하지 못했다는 점을 판정 요약에 적는다(테스트 계획 N절 「출처 확인 기록」). 표에 없는 주소는 더하지 않는다. 더해야 하면 CR 대상이다.
- 기본 갈래: 영어 등급 이름은 PRD N절 등급 표의 영어 후보를 쓴다(PRD N절 「영어는 … 후보이고 S3 가 출처로 확인해 바꿀 수 있다」). 일본어 등급 이름은 표의 일본어 칸과 글자까지 같다.
- 기본 갈래: 항목 키는 지금 `OMIKUJI_FORTUNE_ITEMS` 여덟(wish·waiting·lost·travel·business·study·love·health)이다. i2 의 다툼·이사 키가 머지돼 있으면 PRD N절 항목 이름(争事·転居, Disputes·Moving)으로 함께 채운다(PRD N절 「항목 이름」). TC-008 의 항목 수는 키 수를 따라간다.
- 기본 갈래: 일본어 건강 항목 문구에 `病` 이 들어가면 안 된다(테스트 계획 3절 「病(문구 안)」). 흉 등급 문구에 `死` 가 든 낱말(`死守` 등)도 쓰지 않는다. 영어 `die` 는 낱말 경계로만 걸린다. 쓰기 전에 `expressionPackViolations` 로 거른다.
- 기본 갈래: 영어 문구·시는 한국어를 옮기지 않고 새로 짓는다. 시가 칸은 세 줄 시이고 `poemForm` 은 ADR 6절 값 그대로다(PRD N절 「시가 칸」). 시 `no` 는 한국어 `OmikujiPoem.no` 와 짝짓는다.
- 기본 갈래: TC-006 이 카이제곱 단언만으로 red 이고 같은 키 세 결과 일치·확률 칸 없음은 green 이면, 시드·시험·자료를 바꿔 맞추지 않는다. 판정 요약에 통계량을 적고 `spec_gap` 으로 멈춘다. 상류 확인 1(INDEX N절)이 AC 문장을 고치는 CR 대상이라 이 task 가 풀 수 없다(테스트 계획 N절 상류 확인 1).
- 남은 위험: 문구의 질(겁주지 않음, 의학 조언 아님)은 시험이 낱말만 본다. 독립 검토가 본다.

### blocked 사유 (2026-12-22)

멈춘 이유: 워커가 task 명세의 빈 곳 때문에 멈췄다 (`spec_gap`)
재개 조건: task 명세를 보강한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=spec_gap · 워커가 적은 이유: AC-local-expressions-006 이 같은 표본을 세 번 세어, 올바른 구현도 카이제곱 검정에서 기각됩니다. · 세션 55c048e4-b3d9-4dda-b7d1-59625068cb02 · 기록: ultra_run_one (2026-12-22)

### 재계획 (2026-12-22)

- 위 사유는 PRD 재승인(c1b729e)으로 풀렸다. AC-006 과 TC-006 이 「서로 다른 요청 키 1,000개의 한국어 결과로 센 등급 빈도」 로 바뀌었다(`context/TASK-2.md` 2·5절 새 판). 시험 고침은 QA task TASK-3 이 하고 이 task 는 그 뒤에 이어 간다. 상태를 todo 로 되돌리고 deps 에 TASK-3 을 더했다.
- 앞 Notes 의 「TC-006 이 카이제곱 단언만으로 red 이면 `spec_gap` 으로 멈춘다」 갈래는 TASK-3 이 머지된 시험에서도 카이제곱만 red 일 때만 해당한다. 그때는 통계량을 판정 요약에 적고 멈춘다. 시드·시험·자료를 바꿔 맞추지 않는 것은 그대로다.
- 앞 워커 작업 폴더에 커밋하지 않은 자료가 남아 있으면 버리지 않고 이어 쓴다(questions.md 「AC-local-expressions-006 의 세는 법을 고친다」 S4a 불릿).
