# impl/TASK-0a — 대조표 출처 칸, ADR-0040 6절 심볼, 바꾸기 전 기준

## 판정 요약

- 지금 판정할 것: 범위 안 15행을 모두 `source.kind: 'none'`(자체 해석)으로 정했다. 그래서 대상 판정이 0개다(`TARGET_SYSTEMS`·`FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS`·`TARGET_TRAIT_AXES` 가 모두 빈 목록).
- 결정(2026-11-18 하네스 답): 이 증분을 대상 판정 0개로 닫는다(아래 (a)). ADR-0040 N절 「대상 판정 0개일 때」 가 이미 정한 대로 사실을 적고 허브에 알리며 질문을 열지 않는다. 판정 기간을 시작하지 않고 AC-007 은 서지 않는다. 출처 줄과 자체 해석 표기(AC-001)는 선다. 문헌 대조는 다시 하지 않았다. (b) 는 ADR 개정이라 다음 증분 후보로 넘긴다(아래 「남은 위험」).
- 까닭 둘:
  1. 읽은 후보 문헌이 이 판정들의 두 쪽(발산·축적, 고정·변동 수입, 조직·독립 등)을 십신 조건으로 가르는 대목을 적지 않았다. 고전은 재성으로 부자인가를, 관성으로 귀한가를 가르고, 성정은 오행 편고·지지 조합으로 말한다.
  2. 구조 문제: 모든 소축 판정 값은 사주·서양 점성술·수비학·태국 점성술 네 체계 점수의 평균이다(`packages/axes/src/definitions.ts` 30~51행 `participants`, `packages/axes/src/index.ts` `scoresFor`). 사주 문헌 한 대목으로는 같은 출생 입력의 판정 값을 손으로 셀 수 없다. ADR-0040 2.1 「규칙을 적었다」 정의를 어느 문헌도 채울 수 없는 구조다. 영역 행은 소축 평균이라 같다.
- 사람이 정할 것: (a) 이 증분을 「대상 판정 0개」 로 닫고 출처 줄(자체 해석 표기)만 내보낸다 / (b) 「판정 값」 을 사주 규칙 몫(`packages/axes/src/rules/saju.ts`)으로 좁혀 다시 대조한다(ADR 개정). 워커는 (b) 를 스스로 고르지 않았다.
- UI: 화면 파일은 바꾸지 않는다. `SourceNote.tsx` 는 `null` 을 내는 스텁이다.

## 1. 읽은 문헌 (행 고르기 근거)

| 후보 | 판본 | 읽은 대목 | 결과 |
|---|---|---|---|
| 『자평진전』 | 공개 판본 없음 | 위키문헌 자평진전·자평진전평주 제목 세 가지 404, ctext.org 는 자동 접근 차단 화면 | 직접 읽지 못해 고르지 않음(ADR-0040 2.1). 김승종·김기승(2021)이 옮긴 정관·식신·편관·상관 장 구절은 대귀격 판단이다. 인용만 보고 고르지 않는다 |
| 『적천수』 | 위키문헌 https://zh.wikisource.org/wiki/%E6%BB%B4%E5%A4%A9%E9%AB%93 (집요본, 1.1~1.42) | 34 성정론, 38 육친론, 41 귀천빈부길흉수요론 | 성정은 오행 편고·지지 조합·양인국 조건, 재는 부와 빈·처, 관성은 귀함. 15행 판정의 두 쪽을 가르는 조건 없음 |
| 『적천수천미』 하지장 | 김승종·김기승(2021) 「『자평진전』, 『적천수』의 부·귀 해석체계 특징 고찰」, Industry Promotion Research 6(3):71-78, https://koreascience.kr/article/JAKO202123861770326.page | 재기통문 일곱 조건(74쪽), 관성이회 일곱 조건(75쪽) | 부자인가·귀한가의 판단. 수입 형태·축적·위험·시기·소속·성장·인정·압박 내성 조건 없음 |
| 공개 논문(성격) | 홍성규 외(2020) 「상담 장면에서의 명리의 활용에 대한 국내 연구 동향 분석」, J of Oriental Neuropsychiatry 31(4):289-299, https://www.koreascience.kr/article/JAKO202008848920442.pdf | 293쪽 MBTI 외향·내향 비교 연구 요약, 294~295쪽 직업 연구 | 외향·내향을 오행 개수 비율로 견준 연구를 요약할 뿐 판정 조건 없음(통계 검정도 없다고 적음) |
| 참고(후보 밖) | 『연해자평』 위키문헌 https://zh.wikisource.org/wiki/%E6%B7%B5%E6%B5%B7%E5%AD%90%E5%B9%B3 | 정재론·편재론 | 편재를 「재물에 인색하지 않다」 로만 말하고 정재 쪽 대응 조건이 없다. 후보 목록 밖이라 고르지 않음 |

## 2. 범위 안 행

- 15행: `axis:A1`~`A4`·`domain:A`(성격), `axis:B1`~`B4`·`domain:B`(재물), `axis:D1`~`D4`·`domain:D`(사업). 1증분 16행에서 기둥(`pillars`)을 뺀 수와 같다. 성격 행의 판정 단위는 소축 넷과 영역 하나다(유형 판정 행은 1증분처럼 없다).
- 사업 행을 영역 D(일)로 본 1증분 가정: 결과 화면 직업 구획 id 가 `domain_d` 라 맞다.

## 3. Batch

- batch 1: 대조표 타입·칸·함수, 행 15개 `nameEn`·`source`·`codeRule`, `fixed-judgments.ts` 목록, `ux-key.ts`, 출처 줄 스텁 둘, i18n 고정 문구, 단위 시험(`judgment-audit.test.ts` 더한 단언, `source note copy passes korean sentence guard`, `adr-0040-exports.test.ts`), 1증분 엔지니어 시험의 바뀐 상수 단언.
- batch 2: 시험 도움 `judgment-base.ts`·`source-note-screen.ts`, `judgment-regression.ts`(`judgments` 칸, `JUDGMENT_BASE_COMMIT`), `legacy-results.ts` 경로, 스크립트 `dump-judgment-base.ts`(판정 코드 해시 가드)와 그것이 쓰는 기준 파일 넷.

## 4. 확인 기록 (ADR-0040 N절 · context 4절)

- 범위 안 행: 15행. 1증분 16행에서 기둥을 뺀 수와 같다. 성격 행 판정 단위는 소축(A1~A4)과 영역(A)이다.
- 사업 행을 영역 D 로 본 1증분 가정: 맞다(직업 구획 id `domain_d`).
- 문헌을 정한 행: 0행. `none` 행: 15행. 이유는 1절 표와 행마다의 `source.reason`.
- `match` 0, `mismatch` 0, 고칠 문장 ko 0·en 0.
- `TARGET_SYSTEMS` `[]`, `FIXED_SYSTEMS` `[]`, `DEPENDENT_SYSTEMS` `[]`, `TARGET_TRAIT_AXES` `[]`, `IN_SCOPE_SYSTEMS` 15개.
- 범위 밖 판정의 `inputsFrom` 에 고친 판정이 드는가: 고친 판정이 없어 들지 않는다.
- 근거 보기 단위: 결과 화면에 근거 보기는 접힌 구획 `cross_compare` 하나다(S4a 가 본 것과 같다). 본문 모델 타입이 따로 없어 `assemble.ts` `FoldedSectionModel` 의 `custom` 변형에 `sourceNotes?` 를 더했다. 출처 줄 컴포넌트 이름은 `SourceNote`.
- 근거 보기 모델을 통째로 견주는 기존 시험: `sourceNotes` 는 선택 칸이고 아직 채우지 않아 기존 시험 출력이 바뀌지 않았다(전체 시험에서 새 실패 없음).
- 1증분 시험 도움 모듈 이름과 6절 이름: `judgment-golden.ts`·`judgment-regression.ts`·`legacy-results.ts`·`fixed-judgment-screen.ts` 그대로이고 6절 새 이름(`judgment-base.ts`·`source-note-screen.ts`)을 새 파일로 더했다. 기준 커밋 상수는 `JUDGMENT_BASE_COMMIT` 이고 옛 `REGRESSION_BASE_COMMIT` 은 같은 값 별칭이다.
- 유형 페이지 문구가 고친 문장을 쓰는가: 고친 문장이 없어 해당 없음.
- `JUDGMENT_BASE_COMMIT`: `80fa60607fa6aa78bce6471148ce53bc44e4c267`(`git log -1 --format=%H 80fa6060` 으로 확인, 「Merge pull request #662 from sean5940/epic/ad-open-global」).
- 픽스처 L: 0행. 고르는 조건 (가)~(다)가 모두 대상 판정을 전제해 대상 0개에서는 해당 없음이다. L 0행을 그대로 두고 행을 지어내지 않았다. 판정 골든도 빈 목록이다.
- V5(3) 멈춤: 대상 판정 0개 — ADR-0040 N절대로 진행, 허브 알림은 수리 보고로 했다.

## 5. 남은 위험

- 다음 증분 후보(「판정 값」 을 사주 규칙 몫 `packages/axes/src/rules/saju.ts` 로 좁혀 다시 대조하는 길, ADR 개정 필요). 이 길을 열 때 볼 것 둘: (1) `dump-judgment-base.ts` 의 판정 코드 경로 해시 가드가 `packages/match` 를 보지 않는다. (2) 소축 행의 `codeRule` 은 규칙 하나가 아니라 집계 함수(`packages/axes/src/index.ts` `scoresFor`)를 가리킨다.
- 대조표 해석 정확성은 시험이 보지 못한다. 15행 모두 자체 해석이라 이번에는 문헌 위치 대조 검토가 없다.
- 게이트: 처음에는 전체 시험에서 법 문서 시험 5건이 실패했다. base(`origin/epic/epic-20261115-i2` 6b8dfc9e)에서도 같은 5건이 실패했다. 원인은 에픽 루트가 main 의 `8714abcb`(처리방침 11월 6일 이전 판에 되살아난 만 14세 미만 문장을 지움)를 아직 받지 않은 것이다. 이 PR 에 그 커밋과 글자 단위로 같은 변경(`KR.ko.json`·`legal.test.ts`)을 옮겼고(`git diff --stat 8714abcb -- <두 파일>` 출력 없음) 게이트 다섯 명령이 모두 green 이다. main 과 같은 변경이라 에픽 루트를 main 과 맞출 때 충돌하지 않는다.

## 6. 자가검증 기록

(batch 마다 아래에 적는다)

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | 이 batch 에 매핑된 V 표가 이 문서에 없어 brief 의 범위 7항목으로 대조했다. 대조표 칸·함수, 행 15개 칸, 목록 상수, UX Key, 스텁 둘, i18n 문구는 `unit` 으로 돌았다(typecheck·lint·build 포함 green). 전체 시험 게이트는 이 batch 파일과 무관한 법 문서 시험 다섯(`legal.test.ts`·`legalAgeClause.test.ts`·`privacy-placement.test.ts`·`reaction-privacy-page.test.ts`·`age-gate.test.ts`)이 빨개서 red 다 | skip: 이 작업트리에 `.planning/graphify-out/graph.json` 이 없다. 대신 Grep 으로 `JudgmentAuditRow`·`fixedJudgmentUxKey` 사용처를 훑었다. `JudgmentAuditRow` 필수 칸 추가에 맞춰 만드는 쪽 둘(`row-builders.ts`·`rows-pillars.ts`)과 시험 합성 행 둘(`judgment-audit.test.ts`·`judgment-fixtures.test.ts`)을 고쳤고, `fixedJudgmentUxKey` 는 caller 가 시험 셋과 관측기 하나다 | `targetSystems` 의 `literature` 판정을 `none` 으로 임시로 뒤집으면 `judgment-audit.test.ts`·`target-trait-axes.test.ts` 세 건이 빨개졌고 되돌려 green 이다 | 테스트: `packages/narrate/src/__tests__/judgment-audit.test.ts`·`apps/web/test-support/__tests__/adr-0040-exports.test.ts`·`apps/web/test-support/__tests__/source-note-copy.test.ts`·`apps/web/test-support/__tests__/target-trait-axes.test.ts`, 고친 시험 `apps/web/test-support/__tests__/adr-0033-exports.test.ts`(fixedJudgmentUxKey 값) ← brief 7항 — 케이스 22개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (대조표 칸 점검과 목록 도출이라 다섯 종류 밖이고 brief 7항이 요구한 단언이다)<br>테스트 이름: 제목 22개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 22개 = 케이스 22개, 모두 brief 7항 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 게이트 수리 | V1 대조: 하네스 게이트(전체 시험)가 법 문서 시험 다섯(`legal.test.ts`·`legalAgeClause.test.ts`·`privacy-placement.test.ts`·`reaction-privacy-page.test.ts`·`age-gate.test.ts`)으로 red 였다. main `8714abcb` 를 옮긴 뒤 래퍼 `GATE_VERIFY_RESULT=green checks=5` | skip: 법 문서 본문 한 판과 시험 단언 하나라 관계 조회가 필요 없다 | 옮기기 전 같은 다섯 건 red 를 래퍼로 봤고 옮긴 뒤 green | 테스트: `apps/web/lib/__tests__/legal.test.ts`(조항 수 14 → 13, main `8714abcb` 출처) ← V1 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (법 문서 조항 수 단언이라 다섯 종류 밖)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | 워커가 쓴 코드를 메인이 이어 돌렸다. 무인 경로는 `node` 실행이 막혀 있고 tsx 는 저장소에 없다. 그래서 스크립트의 `main` 을 같은 인자(`--out-dir apps/web/test-support/__fixtures__ --base-commit 80fa60607fa6aa78bce6471148ce53bc44e4c267`)로 부르는 임시 vitest 탐침을 만들어 돌리고 지웠다(커밋하지 않음). 1회차 종료 코드 0, 「입력 10개, 궁합 짝 4개, 범위 안 행 15개, L 행 0개」. 2회차를 `../wt-epic-20261115-i2-TASK-0a-dump2` 에 써서 네 파일을 `git diff --no-index --stat` 로 견줬고 출력이 모두 비었다. `packages/axes/src/rules/saju.ts` 주석 한 줄을 바꾼 상태에서는 종료 코드 1 과 「판정 코드가 … 와 달라 기준 파일을 쓰지 않는다. 다른 파일: packages/axes/src/rules/saju.ts」 가 나왔다. 되돌린 뒤 판정 경로 diff 는 비었다. 기존 회귀 입력 10개가 범위 안 15행을 모두 덮어 입력을 더하지 않았다. `adr-0033-exports` 의 export 줄 검사에 맞춰 `REGRESSION_BASE_PATH` 를 `export const` 로 다시 냈다. batch 시험 다섯 파일 부분 게이트 green | skip: 이 작업트리에 graphify 그래프가 없다(`.planning/graphify-out/graph.json` 없음). Grep 으로 본 caller 는 `regressionSnapshot`(시험 `judgment-fixtures.test.ts` 4곳, 스크립트 둘), `RegressionSnapshot.judgments` 추가는 같은 시험과 스크립트가 쓴다. `REGRESSION_BASE_COMMIT` 은 같은 값 별칭으로 남겨 1증분 `dump-judgment-regression.ts` 가 그대로 컴파일된다 | 시험 단위로는 안 돌림. 가드는 판정 코드 한 줄을 바꿔 종료 코드 1 이 나는 것을 직접 봤다 | 테스트: `apps/web/test-support/__tests__/judgment-base.test.ts`(새)·`adr-0040-exports.test.ts`(심볼 둘 파일·상수 셋 더함) ← V4, brief 7항 — 케이스 16개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (기준 파일 점검과 상수 단언이라 다섯 종류 밖이고 V4·brief 7항이 요구한 단언이다)<br>테스트 이름: 제목 16개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 16개 = 케이스 16개, 모두 V4·brief 7항 대응<br>주석 문체: 직역·의인화·자리 0건 |
