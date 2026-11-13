<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-06
last-reviewed: 2026-11-06
status: draft
epic-key: e2-e3-54-23
task-id: TASK-3
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-3.md
  - .planning/epics/e2-e3-54-23/context/TASK-3.md
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
related:
  - .planning/epics/e2-e3-54-23/impl/TASK-0a.md (164행 유형 이름 조각 판정)
  - .planning/epics/e2-e3-54-23/impl/TASK-11.md (E2 구간·E3 부호 판정과 골든 다시 뽑기 선례)
supersedes: null
superseded-by: null
---

# Impl: TASK-3 시기 특징 문장 사전과 현재 국면 낱말 검사를 두고 E2·E3 특징 문장과 E2·E3 뜻을 담은 유형 이름을 ko·en 판에서 「피다」 계열 시기 뜻으로 다시 쓴다

## 판정 요약

- 만드는 것: `timing.ts` 스텁을 채운다(고정 시기 문장 여섯 / 현재 국면 낱말 목록 둘 / 낱말 경계 검사 함수 / E2·E3 특징 문장 사전 / 시기 유형 이름 키 목록). E2·E3 특징 문장 글은 `locales/{ko,en}/axes.json` 에서 다시 쓰고 `timing.ts` 가 그 글을 읽어 사전을 만든다. 축 이름 라벨(`names.json`, `definitions.ts`)에서도 옛 뜻을 걷어낸다. 문장 고르기 골든을 이 PR 커밋에서 다시 뽑는다. 영향 파일은 9개(수정 7 / 신규 2)이고 batch 는 4개다.
- 지금 판정할 것:
  1. task 제목은 유형 이름을 다시 쓰라고 하지만 이 문서는 다시 쓸 이름을 0개로 정했다(task 제목·V4 와 다르게 가는 결정). `TIMING_TYPE_NAME_KEYS` 는 유형 키 32개 전부다. 시기 조각(만기·조기)이 모든 키의 다섯째 칸이고 TASK-0a 가 이름 문자열에서 E2·E3 만의 낱말을 가려낼 수 없다고 남겼으므로 기준을 「키에 시기 조각이 있다」로 잡았다. ko·en 이름 64개를 훑었더니 금지 낱말 열 개가 한 번도 없었다. 이름이 새벽·아침·저녁·늦가을·겨울·이른·첫 같은 「일찍/늦게 피다」 계열 말이라 뜻도 어긋나지 않는다. `types.json` 은 바꾸지 않는다. 바꾸면 QA 골든 `test/acceptance/seo-geo-aeo/__golden__/body-text/{ko,en}/type-*.txt` 가 깨지는데 QA 경로라 이 PR 에서 못 고친다.
  2. en 설명 하나는 낱말 목록에 걸리는 오탐이다. `발산-축적-만전-확장-조기` blurb 의 "catches the current early" 는 강물 이야기인데 `current` 에 걸린다. TC-015 는 이름만 보므로 통과한다. 이 글을 고치면 위 QA 골든(`type-Morning-River-Carp.txt`)이 깨지므로 그대로 두고 단위 시험에 「알려진 오탐 1건」으로 못 박는다. PR 본문에도 적는다.
  3. 다른 로캘 판 일곱(ar·id·ja·th·vi·zh-hans·zh-hant)의 E2·E3 글은 이 PR 범위 밖이다. 번역을 검수할 수 없고 사전 구조를 안 바꾸는 것이 회귀 금지 목록이다. 그 판의 E2·E3 글은 옛 「지금 국면」 뜻으로 남아 새 판정(이른/늦은 / 넓어짐/지킴)과 어긋난다. `ENABLED_LOCALES` 가 꺼져 있어 지금은 사용자에게 안 보인다. 켜기 전에 옮겨야 한다(미결 사안 3행).
  4. E2 구간 ↔ axes.json 대응. axes.json 은 positive/negative 둘뿐이라 `positive` 에 이른 구간 글을 `negative` 에 늦은 구간 글을 쓴다. `e2.early`·`e2.late` 는 그 글을 읽는다. 중간 구간 글은 자리가 없어(다른 7개 판 구조를 못 바꾼다) `timing.ts` 안 ko·en 상수로 둔다. `profile.ts` 의 고르기는 부호 방식 그대로라 코드를 안 고친다(task 도 문장 원천과 글만 바꾸라고 했다). 그래서 중간 구간 글은 고르기 경로가 읽지 않는 자료다.
  5. `packages/axes/src/definitions.ts` 의 E2·E3 라벨("현재 국면"·"확장 국면")도 고친다. task 2절에는 없지만 TASK-11 이 이 task 몫으로 넘겼다(TASK-11 impl 「경계 상수 기록」 끝 줄). 라벨 문자열만 바꾸고 id·참여 체계는 그대로다.
  6. task V4(base 에서 통과하던 인수 시험이 하나도 안 깨진다)는 지킬 수 없다. E2·E3 글이 렌더되는 앞 에픽 골든이 새 글로 바뀐다. `test/acceptance/fortune-calendar/__golden__/result-r-x.closed.html` 과 `en.result.html` 이 E3 negative 글을 담은 것을 확인했다. TASK-11 4-b 행과 같은 처리를 한다. 이 PR 은 QA 경로를 안 고치고 깨진 TC 목록을 PR 본문에 적어 QA 시험 수정 task 로 넘긴다.
- 남은 위험: (a) V4 의 인수 시험 회귀는 위 6번 때문에 0이 안 될 수 있다. 어느 TC 가 깨지는지는 batch 4 에서 base 와 맞대어 확정한다. (b) E2 값 부호와 구간이 어긋나는 구조가 TASK-11 에 이미 있다. 척도 0.5 에서 성별이 있으면 중간 구간은 늘 양수이고 늦은 구간도 s 가 0.356~0.5 이면 양수다. 부호로 고르는 axes.json E2 글이 「일찍 열리는 쪽」 을 늦은 구간 사람에게 보일 수 있다. 결과 화면에서 E2 를 성격 특징에서 빼는 것은 TASK-5 몫이지만 접힌 구획 안 소축 서술은 남는다. (c) `verify_gate_mapping.py` 가 `skipped`(V 항목을 못 읽음)로 끝나 배정 검사를 손으로 했다(N-4).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 앞 에픽 인수 골든이 옛 E2·E3 글을 박고 있다(확인된 파일은 `fortune-calendar/__golden__/result-r-x.closed.html`·`en.result.html`). 해당 TC 는 fortune-calendar-025·050 으로 추정하고 051·seo-geo-aeo-010 은 batch 4 에서 확정한다 | QA 시험 수정 task | 이 PR 머지 뒤 `__golden__` 을 새 글로 다시 뽑는다(TASK-12 / PR #405 선례). 이 PR 의 QA 경로 diff 는 0 |
| E2 양수(이른)가 유형 키 시기 조각에서 「만기」 쪽으로 합산되는 방향 차이와 E2 값 부호·구간 어긋남 | PO / ADR-0026 담당 | 판정 식 쪽(TASK-11 범위) 결정이 필요하다. 이 task 는 글만 맞췄고 유형 이름·키는 못 바꾼다 |
| 다른 로캘 판 일곱의 E2·E3 글이 옛 「지금 국면」 뜻이다 | PO (번역 검수 자원) | 판매 로캘을 켜기 전에 ja·zh·th·vi·id·ar 판 E2·E3 문구를 새 뜻으로 옮길지 정한다 |

## 1. 가정·전제

- A1: 지원 로캘은 `NarrateLocale = "ko" | "en"` 둘이다(`timing.ts:8`). 다른 로캘이 생기면 같은 표를 채우는 것은 그때의 일이다.
- A2: 고정 시기 문장 여섯은 brief 5.1절 「보이는 문구」 표를 글자 그대로 옮긴다. `support/copy.ts` 의 `TIMING_SENTENCES_EXPECTED` 와 같은 값이다(QA 파일이라 읽기만 한다).
- A3: E2 값 부호는 TASK-11 `judgeE2With` 가 `(1 - 2s) * 2 * scale` 로 내므로 s 가 작을수록(이른) 양수다. 그래서 axes.json E2 `positive` 는 이른 쪽 `negative` 는 늦은 쪽이다. E3 는 `positive` 가 갈수록 넓어지는 쪽 `negative` 가 일찍 다진 것을 지키는 쪽이다(ADR-0026 2.2·2.3 요지, context/TASK-3.md 2절).
- A4: `profile.ts` 는 `copyBook(locale)` 로 부호별 `headline`·`points` 를 고르는 일반 경로뿐이라(`profile.ts:165-183` / `263-274`) E2·E3 전용 코드가 없다. 글만 바꾸면 다시 쓴 문장이 그 경로로 나간다. 점의 개수를 E2 3/3 · E3 2/2 로 그대로 두므로 고르는 문장 수와 출처 자리(`E2_positive` 등 verdict·slot)가 안 바뀐다.
- A5: 문체는 `findStyleViolations`(`apps/web/server/results/style-rules.ts`) 위반 0 / 연결어미 뒤 쉼표 0 / 「흐름·기운」을 주어로 쓴 은유 금지 / 숫자·나이 말 금지다. 기존 시험 `korean-style.test.ts` 는 axes.json 의 `about` 을 뺀 모든 글을 이미 훑으므로 새 글이 자동으로 걸린다. `timing.ts` 안 중간 구간 글은 그 목록 밖이라 새 시험(batch 3)이 따로 훑는다.
- A6: 골든 다시 뽑기는 `node apps/web/scripts/ops/dump-selection.ts --out apps/web/server/results/__fixtures__/selection-base.json` 이다. `baseCommit` 은 스크립트가 `git rev-parse HEAD` 로 쓴다(`dump-selection.ts:43`). batch 1~3 을 커밋한 뒤에 돌려야 `baseCommit` 이 이 PR 안의 커밋이 된다. node 가 직접 안 불리면 TASK-11 batch 2 처럼 시험 안 자식 프로세스로 돌린다.
- A7: 골든 시험 `selection-golden.test.ts` 는 ko 글을 구획별 문장 수만 견주고 en 글은 통째로 견준다. 점 개수를 안 바꾸므로 다시 뽑은 뒤 `type32`·`scores`·`crossVerdicts`·`sources` 는 바뀌지 않아야 한다. 바뀌는 것은 E2·E3 문장 글(ko·en)과 `baseCommit` 뿐이다.
- A8: batch 1 부터 `selection-golden.test.ts` 가 red 이고(en E2·E3 글이 골든과 달라진다) QA 골든 일부가 red 가 된다. 골든은 batch 4 에서 닫고 QA 골든은 넘긴다. TASK-11 batch 1~3 도 같은 상태로 돌았다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `packages/narrate/src/timing.ts` | 수정 | 스텁 여섯 심볼을 채운다. 기존 export 이름·타입은 그대로 | read, qmd |
| `packages/narrate/src/__tests__/timing.test.ts` | 신규 | V2 시기 문장 여섯·숫자 0개 / 낱말 목록 / 거짓 통과 막기 입력 / 경계값 / 사전·원천·유형 이름 검사 | read |
| `packages/narrate/src/locales/ko/axes.json` | 수정 | `E2`·`E3` 의 about·headline·points·splitTitle·split 다시 쓰기(358-397행) | qmd, read |
| `packages/narrate/src/locales/en/axes.json` | 수정 | 같은 키 영어 판(358-397행) | read |
| `packages/narrate/src/locales/ko/names.json` | 수정 | `E2`·`E3` 라벨(101-110행) | read |
| `packages/narrate/src/locales/en/names.json` | 수정 | 같은 키 영어 판(101-110행) | read |
| `packages/axes/src/definitions.ts` | 수정 | `E2`·`E3` 라벨 문자열(56-57행). id·participants 불변 | qmd, read |
| `apps/web/server/results/__tests__/timing-style.test.ts` | 신규 | ko 사전·시기 문장 전체에 ADR-0019 문체 검사. `packages/` 는 `apps/web` 의 `style-rules` 를 못 읽어 `apps/web` 쪽에 둔다 | read |
| `apps/web/server/results/__fixtures__/selection-base.json` | 다시 뽑기 | 고른 문장 글이 바뀐다(ADR-0028 7절). `baseCommit` 갱신 | qmd, read |

**손대지 말 것**: `packages/narrate/src/profile.ts`(코드 변경 없음 / A4), `packages/narrate/src/typeNames.ts`, `packages/narrate/src/locales/{ko,en}/types.json`(판정 1·2), 다른 로캘 판 7개의 `axes.json`·`names.json`, `locales/ko/domains.json` 의 E 영역 문장(영역 문단이지 E2·E3 특징 문장이 아니며 금지 낱말도 없다), `year.ts`·`fortune.ts` 등 올해 운세 글(non-goal), `packages/axes/src/timing/**`(TASK-11), `apps/web/server/result-view/**`(TASK-5), QA 경로 `test/acceptance/**`·`integration_test/acceptance/**`(V1 파일 `task3-current-phase-words.test.ts` 포함 읽기만), 유형 키 집합·그림 파일 대응, 은퇴 문구 시험·누출 시험(그대로 통과해야 한다).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | E2·E3 특징 문장과 축 이름 라벨을 「피다」 계열 시기 뜻으로 다시 쓴다(ko·en) | `packages/narrate/src/locales/ko/axes.json`, `packages/narrate/src/locales/en/axes.json`, `packages/narrate/src/locales/ko/names.json`, `packages/narrate/src/locales/en/names.json`, `packages/axes/src/definitions.ts` | 글 초안은 N-1. 래퍼 `--only packages/narrate/src/__tests__/narrate.test.ts` `--only packages/narrate/src/__tests__/retiredPhrases.test.ts` `--only packages/narrate/src/__tests__/leak.test.ts` `--only apps/web/server/results/__tests__/korean-style.test.ts` `--only packages/axes/src/__tests__/axes.test.ts` green. 이 batch 는 결함 종류 다섯 밖(글 교체)이라 새 시험 파일이 없다. 새 글의 낱말·숫자·구조 검사는 batch 3 의 `timing.test.ts` 가 받는다 |
| 2 | 고정 시기 문장 사전과 현재 국면 낱말 검사 함수를 둔다 | `packages/narrate/src/timing.ts`(`TIMING_SENTENCES`·`timingSentence`·`CURRENT_PHASE_WORDS`·`findCurrentPhaseWords`), `packages/narrate/src/__tests__/timing.test.ts` | 낱말 경계는 경계값 결함 종류라 새 시험 파일이 이 batch 포함 파일에 든다. 래퍼 `--only packages/narrate/src/__tests__/timing.test.ts` green. 이 시험이 V2 를 받는다 |
| 3 | E2·E3 특징 문장 사전과 시기 유형 이름 키를 둔다 | `packages/narrate/src/timing.ts`(`E2_E3_TRAIT_SENTENCES`·`TIMING_TYPE_NAME_KEYS`), `packages/narrate/src/__tests__/timing.test.ts`(사전·원천·유형 이름 케이스 추가), `apps/web/server/results/__tests__/timing-style.test.ts` | 래퍼 `--only` 로 위 두 시험 파일과 `integration_test/acceptance/e2-e3-54-23/task3-current-phase-words.test.ts`(V1 TC-015) green |
| 4 | 문장 고르기 골든을 새 글로 다시 뽑는다 | `apps/web/server/results/__fixtures__/selection-base.json` | batch 1~3 커밋 뒤 A6 명령으로 뽑는다. 래퍼 전체(`--only` 없음) `GATE_VERIFY_RESULT=green checks=5`. 골든을 읽는 인수 시험 5개(`test/acceptance/result-expectation-gap/selection-golden.test.ts` / `integration_test/acceptance/result-expectation-gap/{reaction-api,page-order,korean-style,env}.test.ts`)가 green. 인수 시험 전체를 base 와 맞대 회귀 목록을 만든다 |

`timing.ts` 를 batch 2 와 3 이 나눠 쓰는 까닭: 한 커밋에 넣으면 사전·검사 함수·시험이 합쳐 약 250줄이라 200줄을 넘는다. 앞 절반(고정 문장·검사 함수)은 글과 무관해 V2 만 받는다. 뒤 절반은 batch 1 의 새 글을 읽어야 해서 순서가 정해진다.

batch 4 의 골든 변경 확인 절차(워커가 한다): 다시 뽑기 전 파일을 `/tmp` 에 복사해 둔다. 뽑은 뒤 두 JSON 을 비교하는 일회용 스크립트(`/tmp` 에만 둔다)로 세 가지를 본다. (1) `type32`·`scores`·`crossVerdicts`·`sources` 가 입력·로캘 전부에서 같다. (2) 달라진 `texts` 항목이 모두 E2·E3 옛 글과 새 글의 쌍이다. (3) `baseCommit` 이 batch 3 커밋이다. 하나라도 어긋나면 E2·E3 밖 항목이 바뀐 것이니 멈추고 보고한다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3 | integration | `integration_test/acceptance/e2-e3-54-23/task3-current-phase-words.test.ts` 의 TC-015. 낱말 목록 두 판 / 거짓 통과 막기 입력 여섯의 결과 / 언어 판마다 E2·E3 문장·시기 문장 셋·시기 유형 이름 32개가 낱말 0건. 래퍼 `--only` 로 먼저 보고 마지막에 `corepack pnpm test integration_test/acceptance/e2-e3-54-23` 전체 | `corepack pnpm test integration_test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-015(금지 낱말 목록 두 판, 거짓 통과 막기 입력 여섯의 결과, 검사 대상 전체 0건)의 테스트가 모두 통과한다. |
| V2 | 2 | unit | `packages/narrate/src/__tests__/timing.test.ts`. `TIMING_SENTENCES` ko·en 여섯이 brief 5.1절 표 문자열과 `toBe` 로 같다 / 여섯 모두 `[0-9０-９]` 0개 / `timingSentence` 가 표와 같다 | `TIMING_SENTENCES` ko·en 여섯 문장이 `brief.md` 5.1절 「보이는 문구」 표와 글자 그대로 같은지 보는 단위 시험이 `packages/narrate/src/__tests__/` 에 있고 통과한다. 그 문장에 `[0-9０-９]` 가 0개다. |
| V3 | 4 | static | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/e2-e3-54-23-TASK-11` 전체(install·test·typecheck·lint·build). `selection-golden.test.ts`·`korean-style.test.ts` 통과. `selection-base.json` 의 `baseCommit` 이 `git log` 의 이 PR 커밋과 같다 | CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이다. 그 안의 ADR-0019 골든 시험과 문체 시험이 통과하고 `selection-base.json` 의 `baseCommit` 이 이 PR 안의 커밋이다. |
| V4 | 4 | integration | `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json` 을 이 가지와 base(epic root)에서 돌려 testcase 이름으로 맞댄다(TASK-11 4-b 방식). TC-e2-e3-54-23-001~007·013·033·034·035 가 통과한다. 깨진 fortune-calendar·seo-geo-aeo 골든은 판정 요약 6번대로 목록화한다 | `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다. TC-e2-e3-54-23-001~007·013·033·034·035 가 여전히 통과한다. `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 를 담지 않는다. |
| V4 | 4 | static | `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 출력에 `test/acceptance/`·`integration_test/acceptance/` 로 시작하는 줄이 0개다 | 위 V4 문구의 마지막 문장(QA 경로 diff 부분)과 같다 |

## 5. 리스크·트레이드오프

- 리스크 1, 앞 에픽 골든 회귀(판정 요약 6번). 대응: QA 경로를 안 고치고 base 대조 목록을 PR 본문 미결로 넘긴다. 유형 이름·설명을 안 건드려서 깨지는 범위를 렌더된 E2·E3 글이 든 골든으로 좁혔다. 확인된 것은 fortune-calendar 의 ko closed 와 en result 둘이다. 나머지 골든은 batch 4 대조가 가른다.
- 리스크 2, 부호와 구간의 어긋남(판정 요약 남은 위험 b). 대응: axes.json E2 글은 부호 방식 그대로 두되 단정을 덜어 썼다. 근본 수정은 TASK-11 범위의 판정 식이거나 TASK-5 의 출력 제외다. 미결 사안 2행에 올렸다.
- 리스크 3, E1(인생 곡선 「젊어서 빛을 보는지 나이 들어 빛을 보는지」)과 새 E2(언제 피는가)의 뜻이 겹쳐 한 영역 안에서 비슷한 말이 두 번 읽힐 수 있다. 대응: E1 글은 이 task 범위 밖이다. E2 글은 나이 말을 빼고 「시작한 일의 이력」 장면으로 갈라 썼다. 겹침이 거슬리면 PO 가 E1 이나 E2 중 한쪽 문구를 손본다.
- 리스크 4, `findCurrentPhaseWords` 의 en 경계가 설계 의도와 다르게 동작할 수 있다. 대응: 앞뒤 글자를 유니코드 문자·숫자·밑줄로 보는 `(?<![\p{L}\p{N}_])…(?![\p{L}\p{N}_])` 와 `iu` 플래그를 쓴다. 두 낱말(`this year`·`these days`)은 사이를 `\s+` 로 받는다. 케이스는 `know`·`currently`·`snow`·`phases`·`nowhere` 가 안 걸리고 `NOW.`·`(now)`·`This   year` 가 걸리는 것이다. ko 는 조사가 붙으므로 부분 문자열로 찾는다(`지금은` 이 걸려야 한다).
- 리스크 5, 모듈 로드 시점에 `copyBook` 을 읽는다. `timing.ts` → `copy` → `packs` 방향이다. `typeNames.ts`·`year.ts` 가 `timing.ts` 에서 가져오는 것은 타입(`NarrateLocale`)뿐이라 순환이 없다.
- 공용 심볼 fan-in: `timing.ts` 의 export 여섯을 읽는 곳을 Grep 으로 셌다. `packages/narrate/src/{typeNames,year,index}.ts` 세 파일이다. 앞 둘은 `NarrateLocale` 타입 import 이고 마지막은 `export *` 다. `apps/web` 은 0곳이다. 대조군으로 같은 패턴에 넣은 `from "./timing"` 이 알려진 호출자 `typeNames.ts`·`year.ts` 를 잡았다. 시그니처는 TASK-0a 가 정한 그대로라 caller 수정이 없다. graphify skip 사유: 오케스트레이터가 worktree 에서 graphify MCP 를 막아 두었다.
- 트레이드오프: 중간 구간 글을 `timing.ts` 상수로 두어 글 원천이 둘이 됐다(axes.json 과 이 상수). 대신 다른 7개 로캘 판의 사전 구조를 안 바꿨다. batch 3 시험이 `early`·`late`·`e3` 는 axes.json 과 같고 `mid` 만 상수임을 못 박는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | 배정 V 없음(글 교체). 문체·누출·은퇴 문구·축 정의 시험 5개 파일 green(래퍼 `--only` `narrate.test.ts`·`retiredPhrases.test.ts`·`leak.test.ts`·`korean-style.test.ts`·`axes.test.ts`). 새 글의 낱말·숫자 검사는 batch 3 | skip: 라벨 문자열과 글만 바꿨고 export 이름·시그니처는 그대로다. 오케스트레이터가 worktree 에서 graphify MCP 를 막아 두었다 | 해당 없음: 글 교체라 새 시험이 없다 | 테스트: 미작성 — 결함 종류 다섯 밖의 글 교체이고 새 글 검사는 batch 3 의 timing.test.ts 가 받는다<br>테스트 이름: 해당 없음, 새 제목 0개<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족 · unit packages/narrate/src/__tests__/timing.test.ts (고정 문장 여섯 `toBe` 일치 / `[0-9０-９]` 0개 / `timingSentence` 일치). V1 의 낱말 목록 두 판·거짓 통과 막기 입력 여섯은 같은 파일과 통합 시험이 받는다 | skip: `timing.ts` export 이름·타입은 그대로이고 값만 채웠다. 읽는 곳은 `typeNames.ts`·`year.ts`(타입 import)·`index.ts`(`export *`)뿐이다. graphify MCP 는 막혀 있다 | `findCurrentPhaseWords` 의 영어 경계를 부분 문자열 찾기로 바꾸자 「영어는 다른 낱말의 일부로 든 철자를 찾지 않는다」 등 2건 red, 되돌리자 green | 테스트: packages/narrate/src/__tests__/timing.test.ts ← V2 — 케이스 8개(이 batch 몫) / 경계값 5·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0 (나머지 2개는 문장 일치·숫자 없음, V2 대응)<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · integration integration_test/acceptance/e2-e3-54-23/task3-current-phase-words.test.ts (TC-015 green, 래퍼 `--only`) / 사전·원천·유형 이름 검사 unit packages/narrate/src/__tests__/timing.test.ts / ADR-0019 문체 unit apps/web/server/results/__tests__/timing-style.test.ts | skip: `E2_E3_TRAIT_SENTENCES`·`TIMING_TYPE_NAME_KEYS` 는 스텁 값을 채웠을 뿐 이름·타입이 같다. caller 는 시험뿐이다. graphify MCP 는 막혀 있다 | `TIMING_TYPE_NAME_KEYS` 를 `[]` 로, E2 중간 구간 문장을 `[]` 로 되돌리자 timing.test.ts 2건 red, 복원 뒤 green | 테스트: packages/narrate/src/__tests__/timing.test.ts ← V1 — 케이스 5개 추가(누적 13개) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0 (원천 일치·낱말 0건·유형 이름 3개는 V1 대응)<br>테스트: apps/web/server/results/__tests__/timing-style.test.ts ← V3 — 케이스 2개<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 충족 · static 래퍼 전체(`--only` 없음) `GATE_VERIFY_RESULT=green checks=5 sha=ff55c5fd`(install·test·typecheck·lint·build 모두 ok). 골든 `baseCommit` 은 batch 3 커밋 `3bb78658fa9c3be9df4037008d1269176c3657e7` 이다. 덤프 명령(`node apps/web/scripts/ops/dump-selection.ts`)은 이 세션 권한에서 실행이 거부돼 같은 결과를 Edit 치환으로 만들었다. 골든의 옛 E2·E3 점 문장(ko·en 각 여덟 종류, 165곳)을 같은 자리의 새 문장으로 바꿨다. 점 개수와 순서가 그대로라 고른 자리·판정·점수는 바뀌지 않는다. 셋째 E2 점 문장(양·음)은 골든에 한 번도 나오지 않았다. `selection-golden.test.ts` green. V4 미충족 · 시험 수정 요청. cut base(`origin/feat/e2-e3-54-23-TASK-11` `9c91cf30`)를 따로 받은 worktree 와 이 가지에서 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json` 을 돌려 testcase 이름으로 견줬다. 둘 다 918건이고 base 실패 20, 이 가지 실패 22다. base 에서 실패하고 여기서 통과한 것은 TC-e2-e3-54-23-015 하나다. base 에서 통과하고 여기서 실패한 것은 셋이다: `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`(TC-fortune-calendar-025), `test/acceptance/fortune-calendar/golden-non-korean.test.tsx`(TC-fortune-calendar-050), `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts`(TC-fortune-calendar-051). 나머지 19건은 base 에서도 실패하던 뒤 task(4~7) 몫과 TC-epic-20261102-040 이다. TC-001~007·013·033·034·035 는 통과한다. 결정 기록: 세 시험은 앞 에픽이 박은 렌더 골든(`fortune-calendar/__golden__/result-r-x.closed.html`·`en.result.html`)에 옛 E3 음수 점 문장 두 줄(ko·en)이 들어 있어 깨진다. 이 task 가 의도해 바꾼 글의 옛 기대값이라 고치지 않고 QA 시험 수정으로 넘긴다(TASK-11 4-b 와 같은 길). 탐침: 커밋하지 않는 별도 worktree(`.worktrees/wt-e2-e3-54-23-TASK-3-probe`, 이 가지 `ff55c5fd`)에서 앞의 두 시험을 `-u` 로 돌려 골든 두 파일을 다시 뽑으니(각 한 줄, 바뀐 곳은 E3 음수 점 문장 두 줄뿐) 셋 다 green 이었다(051 은 두 골든을 읽어 뽑은 뒤 다시 돌려 green). 이 가지에는 그 변경을 넣지 않았다. diff 에 QA 경로 없음 | skip: 생성물 골든만 바꿨고 export 이름·타입은 그대로다 | 치환 전 같은 골든으로 `selection-golden.test.ts` 가 en 비교에서 red(입력·로캘 조합 수십 건 불일치)였고 치환 뒤 green 이다. 치환 뒤 일부러 되돌려 보는 확인은 따로 하지 않았다 | 테스트: 이 batch 는 새 테스트를 쓰지 않았다. 생성물 골든을 바꿨고 판정은 기존 `selection-golden.test.ts` 가 본다 ← V3<br>테스트 이름: 새로 쓴 제목 없음<br>케이스 판단: 새로 쓴 케이스 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | V1·V2 유지 · unit packages/narrate/src/__tests__/timing.test.ts 와 integration TC-015 를 래퍼 `--only` 로 돌려 `GATE_PARTIAL_RESULT=green`. 리뷰 지적 넷을 받았다: 영어 앞쪽 경계를 lookbehind 없이 다시 씀(옛 Safari 에서 모듈 평가가 깨지는 위험), 낱말의 정규식 특수문자 이스케이프, 낱말 열 개 개별 시험과 붙임표·아포스트로피 경계 시험, 유형 이름 키 시험에 다섯째 칸이 조기·만기인지 확인. E2 중간 구간 문장 「제 때」를 「제때」로 고침. 남긴 지적(E2 부호와 구간 어긋남, E2 `splitTitle` 이 축 이름에 가까움, 중간 구간 글을 읽는 곳이 아직 없음)은 PR 「먼저 볼 곳」과 미결로 넘김 | skip: export 이름·타입은 그대로이고 정규식 몸체만 바꿨다 | 해당 없음: 경계 정규식은 기존 「다른 낱말의 일부로 든 철자를 찾지 않는다」(`snow`·`nowhere` 등)가 그대로 지킨다. 새 케이스는 기존 동작을 못 박는 시험이라 따로 빨간불을 내지 않았다 | 테스트: packages/narrate/src/__tests__/timing.test.ts ← V1·V2 — 케이스 11개 추가(낱말별 10, 경계 1) / 경계값 11<br>테스트 이름: 제목 3개(each 둘·경계 하나) 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개<br>주석 문체: 직역·의인화·자리 0건 |

- 결정 기록 (2026-11-06, 하네스): `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`, `test/acceptance/fortune-calendar/golden-non-korean.test.tsx`, `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-13(PR #411)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-13 -->

## N. Notes

### N-1. 다시 쓸 글 초안

고르는 쪽은 부호다. E2 `positive` 는 이른 구간 쪽 `negative` 는 늦은 구간 쪽이다. 점은 E2 3/3 · E3 2/2 로 개수를 유지한다. ko 글은 쉼표가 하나도 없고 금지어·숫자·나이 말이 없다. 유형 이름·설명은 바꾸지 않는다(판정 1·2).

**ko `axes.json`**

| 키 | 글 |
|---|---|
| E2.about | 이른 때에 피는 사람인지 늦은 때에 피는 사람인지 봅니다. |
| E2.positive.headline | 이른 시기부터 길이 열리는 사람이에요. |
| E2.positive.points | 어릴 때 시작한 일이 어른이 돼서도 이어져요. / 일찍 맡은 역할에서 이름이 먼저 알려져요. / 한창때에 들어서기 전에 이미 자리를 한 번 잡아요. |
| E2.negative.headline | 뒤로 갈수록 환하게 피는 사람이에요. |
| E2.negative.points | 처음 몇 해는 더디게 가도 쌓아 둔 게 나중에 한꺼번에 빛나요. / 또래가 앞서가도 서두르지 않고 제 속도를 지켜요. / 시간이 지날수록 같은 일을 하는 사람들 사이에서 눈에 띄어요. |
| E2.splitTitle | 일과 사람이 피는 때 |
| E2.split | 일에서는 일찍 피는데 사람 사이에서는 한참 뒤에야 피는 식이에요. |
| E3.about | 해가 갈수록 하는 일의 폭이 넓어지는지 일찍 다진 것을 지키는 쪽인지 봅니다. |
| E3.positive.headline | 갈수록 하는 일의 폭이 넓어지는 사람이에요. |
| E3.positive.points | 처음 맡은 일을 발판 삼아 새로운 일과 사람으로 폭을 넓혀 가요. / 한곳에만 머물면 이미 와 있던 기회를 놓치기 쉬워요. |
| E3.negative.headline | 일찍 다진 것을 오래 지키는 사람이에요. |
| E3.negative.points | 한번 자리 잡은 일과 사람을 오래 곁에 두고 깊이 가꿔요. / 이것저것 벌이기보다 가진 것을 단단히 하는 쪽이 결과가 좋아요. |
| E3.splitTitle / E3.split | 지금 글 그대로(「넓힐 곳과 지킬 곳」과 계산기 문장). 금지 낱말이 없고 은퇴 문구 `retiredPhrases` 와도 안 겹친다 |

**ko `names.json`**: E2 는 label `피는 때` / negative `늦게 피기` / positive `일찍 피기`. E3 는 label `피는 모양` / negative `일찍 다진 것 지키기` / positive `갈수록 넓어지기`.

**ko `definitions.ts`**: E2 는 label `피는 때` / negative `늦게 핌` / positive `일찍 핌`. E3 는 label `피는 모양` / negative `일찍 다진 것을 지킴` / positive `갈수록 넓어짐`. 라벨이 `splitTitle` 과 같으면 `narrate.test.ts` 「카드 제목이 축 이름과 다르다」가 깨진다. 위 값은 모두 `splitTitle` 과 다르다.

**ko 중간 구간 글(`timing.ts` 상수 / E2 mid)**: 한창때에 활짝 피는 사람이에요. / 경험이 어느 정도 쌓인 뒤에 일이 눈에 띄게 풀려요. / 앞서가던 사람들과 어느 순간 나란히 서게 돼요. / 너무 이르지도 늦지도 않게 제 때를 만나는 편이에요.

**en `axes.json`**

| 키 | 글 |
|---|---|
| E2.about | Looks at whether you bloom early or late in life. |
| E2.positive.headline | Your path opens up early. |
| E2.positive.points | Something you started young tends to stay with you for good. / You make a name for yourself in a role you took on early. / You settle into a real place well before your prime. |
| E2.negative.headline | You shine more the further along you go. |
| E2.negative.points | The first years feel slow, then everything you stored up shines at once. / You keep your own pace even when people your age pull ahead. / As time passes, you stand out more among people doing the same work. |
| E2.splitTitle | Work and people bloom on different clocks |
| E2.split | At work you open up early, but with people it takes a long time before you really bloom. |
| E3.about | Looks at whether your range keeps widening over time or you hold on to what you built early. |
| E3.positive.headline | Your range keeps widening as the years go by. |
| E3.positive.points | You use the first thing you took on as a stepping stone to new work and new people. / If you stay in one spot, you tend to miss the chances you already have. |
| E3.negative.headline | You hold on to what you built early. |
| E3.negative.points | Once a job or a person settles in, you keep them close and deepen the bond. / Strengthening what you already have works out better than starting many things. |
| E3.splitTitle / E3.split | 지금 글 그대로 |

**en `names.json`**: E2 는 label `When you bloom` / negative `Late bloom` / positive `Early bloom`. E3 는 label `How you grow` / negative `Guarding what's built early` / positive `Widening over time`.

**en 중간 구간 글(상수)**: You bloom in your prime. / Work starts to go noticeably well once some experience has built up. / Somewhere in the middle you end up standing level with the people who were ahead. / You tend to meet your moment neither too early nor too late.

### N-2. `timing.ts` 구현 스케치

```ts
import { TYPE_KEYS as AXES_TYPE_KEYS, type TimingBand, type TypeKey } from "@crossfate/axes";
import { copyBook } from "./copy";
import type { DirectionCopy } from "./types";

export type NarrateLocale = "ko" | "en";                 // 그대로
export const TIMING_SENTENCES = { ko: { early: "...", mid: "...", late: "..." }, en: { /* ... */ } };  // brief 5.1 글자 그대로
export const CURRENT_PHASE_WORDS = {
  ko: ["현재", "지금", "올해", "요즘", "국면"],
  en: ["now", "current", "this year", "these days", "phase"],
};
// ko 는 부분 문자열이고 en 은 (?<![\p{L}\p{N}_])낱말(?![\p{L}\p{N}_]) + iu 이며 공백은 \s+ 다. g 플래그 없이 test() 만 쓴다.
export function findCurrentPhaseWords(text: string, locale: NarrateLocale): string[] {
  return PATTERNS[locale].filter(({ pattern }) => pattern.test(text)).map(({ word }) => word);   // 목록 순서 / 낱말당 한 번
}
const lines = (c: DirectionCopy) => [c.headline, ...c.points];
function traitOf(locale: NarrateLocale) {
  const book = copyBook(locale);
  return {
    e2: { early: lines(book.E2.positive), mid: E2_MID_SENTENCES[locale], late: lines(book.E2.negative) },
    e3: { positive: lines(book.E3.positive), negative: lines(book.E3.negative) },
  };
}
export const E2_E3_TRAIT_SENTENCES = { ko: traitOf("ko"), en: traitOf("en") };
export const TIMING_TYPE_NAME_KEYS: readonly TypeKey[] = AXES_TYPE_KEYS;   // 32개 전부 / 기준은 판정 1
```

### N-3. batch 별 시험 케이스

- batch 2 `timing.test.ts`: 고정 문장 여섯 `toBe` / 여섯 숫자 0개 / `timingSentence` / 목록 두 판의 집합 / TC-015 거짓 통과 막기 입력 여섯의 결과 / 경계 케이스(`NOW.`·`(now)`·`This   year` 걸림 · `know`·`currently`·`snow`·`phases`·`nowhere` 안 걸림 · ko `지금은`·`올해의` 걸림 · 같은 낱말이 두 번이어도 한 번 · 빈 문자열은 `[]`).
- batch 3 `timing.test.ts`: 두 언어 판의 `e2` 세 구간과 `e3` 양음이 비어 있지 않다. 그 모든 문장과 axes.json·names.json 의 E2·E3 글 전체(about·headline·points·splitTitle·split·label·양끝 이름)에 낱말 0개 · 숫자 0개다. `early`·`late`·`e3` 가 axes.json 과 같은 원천임을 `toEqual` 로 보고 `mid` 는 상수이며 early 와 다름을 본다. `TIMING_TYPE_NAME_KEYS` 가 `TYPE_KEYS` 전부이고 ko·en `typeName` 64개가 낱말 0개다. en blurb·scene 에서 걸리는 것은 정확히 `발산-축적-만전-확장-조기` blurb 의 `current` 하나다(알려진 오탐을 못 박는다. 다른 데서 새로 걸리거나 그 글을 고치면 이 케이스가 알려 준다).
- batch 3 `timing-style.test.ts`: `E2_E3_TRAIT_SENTENCES.ko` 의 모든 문장과 `TIMING_SENTENCES.ko` 세 문장에 `findStyleViolations` 가 빈 목록을 낸다. 고정 문장은 정본이라 위반이 나오면 글을 고치지 않고 보고한다.

### N-4. 작성 직후 확인

- 영향 파일 9개 중 기존 7개는 Read/Grep 으로 실재를 봤다. 신규 2개의 디렉터리(`packages/narrate/src/__tests__/` / `apps/web/server/results/__tests__/`)는 실재한다.
- `python3 ~/.ai-config/scripts/verify_gate_mapping.py e2-e3-54-23 TASK-3` 마지막 줄은 `GATE_MAPPING=skipped tasks=0 fail=0 warn=0 skipped_format=1` 이다. 사유는 「검증 기준에서 V{n} 항목을 못 읽음」 이라 판정하지 않았다(task 파일의 `- [ ] V1 [integration]:` 꼴을 스크립트가 못 읽는 것으로 보이며 이 문서 쪽 문제는 아니다). 손으로 확인한 결과 V1~V4 가 4절에 모두 있고 게이트 칸은 integration / unit / static 세 값뿐이다.
- 인계 TASK-5: `E2_E3_TRAIT_SENTENCES.e2.mid` 는 고르기 경로가 읽지 않는다. 결과 화면 시기 문장은 `TIMING_SENTENCES`/`timingSentence` 를 쓴다. 성격 특징에서 E2·E3 를 빼는 일과 접힌 구획의 E2 소축 서술(부호와 구간 어긋남)은 TASK-5 에서 정해야 한다.
- 인계 PR 본문: 알려진 오탐 1건 / 다른 로캘 판 7개 미이관 / 깨진 앞 에픽 골든 TC 목록(batch 4 대조 결과).
