<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-09
last-reviewed: 2026-10-09
status: active
epic-key: copy-followups
task-id: TASK-1
input-docs:
  - .planning/epics/copy-followups/brief.md
  - .planning/epics/copy-followups/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 3~12세 구간에 어른 문장이 나오지 않는다

## 판정 요약

- 만드는 것: 대운 구간의 끝 나이가 13 미만이면(3~12세 구간) `luckChapters` 가 제목·본문을, `buildLuckReport` 가 여섯 칸을 어린 구간 전용 문장으로 고른다. 십신 열 개마다 학교·가족·친구 장면의 한국어 문장을 새로 쓰고(무료 20줄 + 유료 60줄) 다른 8개 언어 사전에도 같은 키로 번역 초안을 넣는다. 13세 이상 구간은 코드도 문장도 그대로다. 새 검사는 `packages/narrate/src/__tests__/childChapters.test.ts` 한 파일에 둔다.
- 지금 판정할 것:
  1. 경계는 `toAge < 13` 이다. `toAge` 는 끝 나이를 포함하는 값이라 3~12세는 어린 구간이고 4~13세부터는 어른 문장이 그대로 나온다. brief 7절 Q1 의 권고를 그대로 따랐다(미결 사안 표 1행).
  2. 새 한국어 문장 80줄은 이 문서 `N. Notes` 에 초안을 다 적었다. 문구 검수가 필요하다(미결 사안 표 2행).
  3. 8개 언어 번역 640줄은 원어민 검수 전 초안이다(미결 사안 표 3행).
- 남은 위험: (1) 새 한국어 장면 문장 80줄은 사람이 PR 에서 판정할 몫이다. (2) 4~13세부터 10~19세까지 시작하는 첫 구간은 4~12세 시기를 품어도 어른 문장이 그대로다. (3) 번역 파일 키 검사와 타입 검사가 9개 언어의 키 일치를 한꺼번에 요구해서 사전 batch 세 개가 5파일을 넘는다(이유는 3절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 어린 구간 경계를 13 으로 둠(끝 나이 12 까지). brief Q1 은 미해결 질문이고 권고만 있다 | 사람(PR 리뷰) | 권고값을 썼다. 다른 값을 원하면 `CHILD_CHAPTER_BEFORE_AGE` 한 줄과 새 테스트의 경계 단언(12 와 13)을 같이 고친다 |
| 새 한국어 장면 문장 80줄 — 문구 검수 필요 | 사람(PR 리뷰) | 문장을 확정하거나 고친다. 고치면 같은 키의 8개 언어 번역도 같이 고친다 |
| 8개 언어 번역 초안 | 원어민 검수(brief 6절, `docs/legal-launch-checklist.md` 3절) | 검수 뒤 문장만 교체한다. 키 구조는 바뀌지 않는다 |

## 1. 가정·전제

구현 시작 전 명시화한 가정. 사용자가 동의한 뒤에만 다음 단계 진입.

- A1: `toAge` 는 끝 나이를 포함한다. `packages/engines/src/saju/luck.ts` 의 `luckPeriods` 가 `fromAge: startAge + i * 10` 과 `toAge: startAge + i * 10 + 9` 로 만들고 시작 나이는 1~10 이다(`engines.test.ts` 「대운 시작 나이는 한 살 이상이다」). 그래서 `toAge < 13` 은 첫 구간의 시작 나이가 1·2·3 일 때만 참이다(1~10세·2~11세·3~12세). 둘째 구간은 시작 나이가 11 이상이라 늘 어른 구간이고 어린 구간은 첫 구간뿐이다. 4~13세는 `toAge` 가 13 이라 어린 구간이 아니다.
- A2: 분기는 `luckChapters`(`fortune.ts`)와 `buildLuckReport`(`premium/luckReport.ts`) 두 곳에만 둔다. `lifeChapters`·`thisYearLine`·`findTurningPoints`·`now` 는 건드리지 않는다. `lifeChapters` 는 숫자 나이 없이 단계 이름만 써서 13세 경계를 걸 수 없고 초년 문장은 그대로 둔다(task 2절, 2026-10-09 사용자 결정).
- A3: 같은 십신이 앞 구간에서 이미 나왔을 때 쓰는 반복 문장(`repeatCopy`)이 어린 구간 문장보다 먼저다. 어린 구간은 첫 구간이라 앞 구간이 없어 실제로 닿지 않는다. 13세 이상 구간이 어린 구간과 같은 십신이면 "3~12세 때와 같은 흐름이 이어져요" 문장이 나오고 이 문장은 바꾸지 않는다.
- A4: 사전 키 이름은 task 가 정했다. `fortune.json` 은 `childHeadline` 과 `childCopy`. `luckReport.json` 은 `childOverview`·`childWealth`·`childRelation`·`childWork`·`childTodo`·`childAvoid`. 십신 객체(`stages.<십신>`, `details.<십신>`) 안에 둔다.
- A5: `StageMeaning` 의 child 키 두 개는 선택 필드로 둔다. 십신을 못 찾을 때 쓰는 `plain` 물러섬 문장에는 child 키를 더하지 않는다. `plain` 은 어른 낱말이 없는 중립 문장이고 엔진의 십신 열 개가 모두 사전에 있어서 실제로 닿지 않는다. 열 십신 모두에 child 키가 있다는 것은 테스트 D1 이 지킨다. `Detail`(유료 리포트)의 child 키 여섯 개는 필수 필드로 둔다.
- A6: 경계 판정은 `fortune.ts` 의 `isChildChapter(toAge)` 한 곳에 두고 `luckReport.ts` 가 가져다 쓴다. `packages/narrate/src/index.ts` 가 `export * from "./fortune"` 이라 이 함수와 `CHILD_CHAPTER_BEFORE_AGE` 상수가 패키지 공개 이름이 된다. 같은 이름은 저장소에 없다(Grep 확인).
- A7: V1·V2 의 "표본 생일 여러 개(성별 포함)"는 손으로 고른 생일이 아니라 결정적 격자로 만든다. 2012-01-01 부터 29일 간격 150일치에 남녀를 곱한 300명이다. 시작 나이는 절입일까지 남은 날수(순행) 또는 지난 날수(역행)를 3 으로 나눠 반올림한 값이라 절기 간격(약 30.4일)과 어긋나는 29일 간격이면 1~10세가 고루 나온다. 표본 나이를 어리게 잡은 것은 `FIXED_NOW`(2026-09-06) 기준으로 어린 구간이 "지금 구간"인 사람도 넣으려는 것이다. 격자에 어린 구간이나 경계(끝 나이 12 와 13)가 안 나오면 테스트 S1 이 먼저 실패해서 알려 준다.
- A8: 어른 전용어 목록 18개는 새 테스트 파일에 따로 둔다. 기존 11개(`narrate.test.ts` 「구간 풀이에 어른에게만 맞는 말을 쓰지 않는다」의 `adultOnly`: 월급·회의·결혼·상사·경력·몸값·연금·이직·부업·가계부·퇴근)에 "직함"·"자격"·"사귈"·"연애"·"연봉"·"투자"·"빚"을 더한 것이다. `narrate.test.ts` 는 병렬 task 와 충돌하지 않게 고치지 않고 그 검사(11개 낱말, 모든 구간 본문 대상)는 그대로 둔다. 목록이 두 곳으로 갈라지는 것은 알고 가는 비용이다.
- A9: batch 순서는 사전 데이터를 먼저 넣고 분기 코드를 나중에 넣는다. `packs.ts` 는 한국어 JSON 의 모양을 타입으로 삼아 다른 언어 JSON 에 빠진 키가 있으면 `typecheck` 가 실패하고 `check-locale.test.mjs` 는 키가 모자라거나 남아도 실패한다. 한국어에만 또는 번역에만 키를 넣은 중간 커밋은 둘 다 red 다. 그래서 사전 batch 는 9개 언어를 함께 갱신하고 이 키를 읽는 코드는 사전이 다 들어간 뒤 batch 에서 켠다.
- A10: 새 화면·라우트·모달이 없다. `apps/web` 은 바뀌지 않고 기존 `LuckFlow`·`LuckChapterCard` 가 `luckChapters`·`buildLuckReport` 반환값을 그대로 그린다. 컨테이너 대안 검토는 해당 없다.

결함 수정 task 로 보고 근본 원인 표를 채운다(task 1절은 "어른 문장이 나오지 않는다"를 말하고 brief 1절은 조립 규칙이 만드는 어긋남이라 적는다).

| 근본 원인 | 내용 |
|---|---|
| 증상(재현 조건) | 성별을 밝히고 대운 첫 구간이 1~3세에 시작하는 사람의 결과 화면. 3~12세 칸 제목이 "직함이나 자격이 생겨요." 같은 어른의 일로 나오고 유료 리포트 여섯 칸에도 같은 십신의 어른 문장이 붙는다 |
| 원인 | `luckChapters` 와 `buildLuckReport` 가 구간 나이와 상관없이 십신 한 벌의 문장을 고른다. 이를 막는 기존 검사(`narrate.test.ts` 「구간 풀이에 어른에게만 맞는 말을 쓰지 않는다」)는 본문(`copy`)과 리포트 여섯 칸만 보고 제목(`headline`)은 안 보며 낱말도 11개뿐이다. 문장에서 낱말을 빼면 문장이 비어서(brief 4절) 십신마다 어린 시절 문장을 따로 둔다 |
| 원인 확신도 | 확정. `fortune.ts` 의 `luckChapters` 가 `headline: meaning.headline` 을 나이와 무관하게 쓰고 `luckReport.ts` 가 `details[p.tenGod]` 를 그대로 펼친다 |
| 수정이 증상 경로에 닿는 근거 | 결과 페이지(`apps/web/app/[locale]/result/[id]/page.tsx`)가 `luckChapters(readings, locale)` 와 `buildLuckReport(readings, locale)` 를 호출하고 `LuckFlow`(`FortunePanels.tsx`)가 `headline`·`copy` 를, `LuckChapterCard` 가 `overview` 와 나머지 칸을 그대로 그린다. 고치는 두 함수가 그 경로의 유일한 출처다. 문장은 저장되지 않고 화면을 그릴 때마다 계산한다 |
| 검증 | 대운 첫 구간이 1~3세에 시작하는 표본으로 끝 나이 13 미만 구간의 제목·본문·여섯 칸을 모아 18개 낱말이 없는지 본다(S3·R1). 분기를 끄면 S4·R2 가 red 가 되는지 확인한다(4절) |

## 2. 영향 파일

**추정이 아니라 검증된 경로**. 파일이 실재하는지 확인한 뒤 표에 적는다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `packages/narrate/src/fortune.ts` | 수정 | `CHILD_CHAPTER_BEFORE_AGE`·`isChildChapter` 추가, `StageMeaning` 에 선택 필드 `childHeadline`·`childCopy`, `luckChapters` 분기, 머리 주석 갱신 | qmd, read |
| `packages/narrate/src/premium/luckReport.ts` | 수정 | `Detail` 에 child 필드 여섯 개, `buildLuckReport` 분기, 머리 주석 갱신 | qmd, read |
| `packages/narrate/src/locales/ko/fortune.json` | 수정 | 십신 열 개의 `childHeadline`·`childCopy` | read |
| `packages/narrate/src/locales/ko/luckReport.json` | 수정 | 십신 열 개의 child 접두 키 여섯 개 | read |
| `packages/narrate/src/locales/en/fortune.json` | 수정 | 같은 키의 번역 초안 | read |
| `packages/narrate/src/locales/ja/fortune.json` | 수정 | 같은 키의 번역 초안 | read |
| `packages/narrate/src/locales/zh-hans/fortune.json` | 수정 | 같은 키의 번역 초안 | read |
| `packages/narrate/src/locales/zh-hant/fortune.json` | 수정 | 같은 키의 번역 초안 | read |
| `packages/narrate/src/locales/th/fortune.json` | 수정 | 같은 키의 번역 초안 | read |
| `packages/narrate/src/locales/vi/fortune.json` | 수정 | 같은 키의 번역 초안 | read |
| `packages/narrate/src/locales/id/fortune.json` | 수정 | 같은 키의 번역 초안 | read |
| `packages/narrate/src/locales/ar/fortune.json` | 수정 | 같은 키의 번역 초안 | read |
| `packages/narrate/src/locales/en/luckReport.json` | 수정 | 같은 키의 번역 초안 | read |
| `packages/narrate/src/locales/ja/luckReport.json` | 수정 | 같은 키의 번역 초안 | read |
| `packages/narrate/src/locales/zh-hans/luckReport.json` | 수정 | 같은 키의 번역 초안 | read |
| `packages/narrate/src/locales/zh-hant/luckReport.json` | 수정 | 같은 키의 번역 초안 | read |
| `packages/narrate/src/locales/th/luckReport.json` | 수정 | 같은 키의 번역 초안 | read |
| `packages/narrate/src/locales/vi/luckReport.json` | 수정 | 같은 키의 번역 초안 | read |
| `packages/narrate/src/locales/id/luckReport.json` | 수정 | 같은 키의 번역 초안 | read |
| `packages/narrate/src/locales/ar/luckReport.json` | 수정 | 같은 키의 번역 초안 | read |
| `packages/narrate/src/__tests__/childChapters.test.ts` | 신규 | 어린 구간 문장·경계·13세 이상 불변 검사(V1·V2). `narrate.test.ts` 에 몰지 않는다 | read |

**손대지 말 것**:

- `lifeChapters`·`thisYearLine`·`findTurningPoints`·`now` 문장과 사전의 기존 키(`headline`·`life`·`decade`·`year`·`plain`·`repeatAdjacent`·`repeatLater`·`details.*.overview` 등). 13세 이상 구간의 문장과 순서가 바뀌면 V2 가 깨진다.
- `packages/narrate/src/__tests__/narrate.test.ts`. 병렬 task 와 충돌을 피한다. 기존 검사 「구간 풀이에 어른에게만 맞는 말을 쓰지 않는다」는 어린 구간 문장도 지나가므로(11개 낱말) 새 문장이 그 낱말을 피해야 한다.
- 참조만 하는 파일: `packages/narrate/src/packs.ts`(JSON 모양에서 타입이 나오므로 고칠 것이 없다), `packages/narrate/src/__tests__/leak.test.ts`(다른 언어에 한글이 새는지 본다), `scripts/i18n/check-locale.mjs`·`check-locale.test.mjs`, `packages/engines/src/saju/luck.ts`, `apps/web/**`.

## 3. Commit 로드맵

작업을 batch로 쪼갠다. 각 batch는 독립 리뷰·롤백 가능해야 한다. 모든 batch 의 게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base 790c43e` 한 줄이고 batch 가 끝났을 때 `GATE_VERIFY_RESULT=green` 이어야 한다.

batch 크기에 대한 판단: 5파일·200줄 기준을 지키려고 언어별로 나누면 중간 커밋이 red 가 된다(A9). 그래서 사전 batch(1·3·4)는 "9개 언어에 같은 키를 넣는 일" 하나를 한 책임으로 보고 파일 수 기준을 적용하지 않았다. 줄 수는 대부분 한 줄짜리 문장이다. 유료 리포트 사전은 두 batch(십신 다섯 개씩)로 나눠 한 번의 부담을 줄였다. 분기 코드가 든 batch(2·5)는 파일 두 개다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 무료 풀이의 어린 구간 제목·본문 문장을 9개 언어 사전에 넣음 | `locales/{ko,en,ja,zh-hans,zh-hant,th,vi,id,ar}/fortune.json`(9개), `__tests__/childChapters.test.ts`(신규) | 게이트 래퍼. 새 테스트 D1·D2. 아직 이 키를 읽는 코드가 없어 화면 동작은 그대로 |
| 2 | 구간 끝 나이가 13 미만이면 어린 구간 제목·본문을 고르게 함 | `fortune.ts`, `__tests__/childChapters.test.ts`, (`locales/ko/fortune.json` 은 기존 AI 투 검사에 걸린 문장을 고칠 때만) | 게이트 래퍼. 새 테스트 S1·S3·S4·S5·S6. revert-to-red 두 가지(4절) |
| 3 | 유료 리포트의 어린 구간 문장(비견·겁재·식신·상관·정재)을 9개 언어 사전에 넣음 | `locales/{ko,en,ja,zh-hans,zh-hant,th,vi,id,ar}/luckReport.json`(9개) | 게이트 래퍼. 읽는 코드와 새 테스트가 아직 없다. 이 batch 의 문장은 batch 4 의 D3·D4 가 검사한다 |
| 4 | 유료 리포트의 어린 구간 문장(편재·정관·편관·정인·편인)을 9개 언어 사전에 넣음 | `locales/{ko,en,ja,zh-hans,zh-hant,th,vi,id,ar}/luckReport.json`(9개), `__tests__/childChapters.test.ts` | 게이트 래퍼. 새 테스트 D3·D4(십신 열 개 전체를 본다). 걸리는 batch 3 문장도 같은 파일이라 이 batch 에서 고친다 |
| 5 | 구간 끝 나이가 13 미만이면 유료 리포트도 어린 구간 문장을 고르게 함 | `premium/luckReport.ts`, `__tests__/childChapters.test.ts`, (`locales/ko/luckReport.json` 은 기존 AI 투 검사에 걸린 문장을 고칠 때만) | 게이트 래퍼. 새 테스트 R1·R2·R3·R4a·R4b. revert-to-red 한 가지(4절) |

결함 종류 다섯 중 batch 2 는 경계값(`toAge < 13`)과 null·빈값 처리(`?? 어른 문장` 물러섬)를 새로 쓰고 batch 5 는 같은 경계를 `luckReport` 에 쓴다. 테스트 파일이 두 batch 의 포함 파일에 모두 있다. batch 1·4 의 테스트(D1·D3)는 물러섬이 조용히 어른 문장으로 빠지지 않게 사전의 빈 값을 막는다.

### batch별 작업

- batch 1:
  - `ko/fortune.json` 의 `stages.<십신>` 열 개 객체에 `childHeadline` 과 `childCopy` 를 더한다. 문장은 `N. Notes` 의 초안을 쓴다. 바꾸면 커밋 본문에 키와 이유를 한 줄씩 적는다.
  - 나머지 8개 언어 `fortune.json` 에 같은 위치·같은 키로 번역을 넣는다(번역 지침은 `N. Notes`).
  - `childChapters.test.ts` 를 새로 만든다. 공통 준비(`KO`, `ADULT_ONLY` 18개)와 D1·D2 를 넣는다.
- batch 2:
  - `fortune.ts` 에 `CHILD_CHAPTER_BEFORE_AGE = 13` 과 `isChildChapter(toAge)` 를 `export` 한다. `StageMeaning` 에 `childHeadline?` 와 `childCopy?` 를 더한다.
  - `luckChapters` 에서 `const child = isChildChapter(p.toAge)` 를 만든다. `headline` 은 `child ? (meaning.childHeadline ?? meaning.headline) : meaning.headline` 로 고른다.
  - `copy` 는 `earlier` 가 있으면 지금처럼 `repeatCopy` 를 쓴다. `earlier` 가 없을 때는 `child` 면 `meaning.childCopy ?? meaning.decade` 를 쓰고 아니면 `meaning.decade` 를 쓴다. 반복 문장이 먼저인 순서를 바꾸지 않는다(A3).
  - `fortune.ts` 머리 주석에서 "네 구간과 열 해 단위는 어린 시절에도 걸리므로" 문단을 현재 동작에 맞게 고친다. 열 해 단위는 끝 나이가 13 미만이면 어린 구간 문장을 쓰고 네 구간(초년)은 숫자 나이가 없어 어른 장면을 피한다는 내용이다.
  - `childChapters.test.ts` 에 표본 준비와 S1·S3·S4·S5·S6 을 더한다.
- batch 3·4:
  - `ko/luckReport.json` 의 `details.<십신>` 객체에 child 접두 키 여섯 개를 더한다. batch 3 은 비견·겁재·식신·상관·정재, batch 4 는 편재·정관·편관·정인·편인이다.
  - 8개 언어 `luckReport.json` 에 같은 십신·같은 키로 번역을 넣는다.
  - batch 4 에서 `childChapters.test.ts` 에 D3·D4 를 더한다.
- batch 5:
  - `luckReport.ts` 가 `isChildChapter` 를 `../fortune` 에서 가져온다. `Detail` 에 child 필드 여섯 개를 더한다.
  - `buildLuckReport` 의 `luck.map` 안에서 어린 구간이면 child 여섯 칸을 `text` 로 고르고 아니면 지금 칸을 `text` 로 고른다. `headline` 은 `firstSentence(text.overview)` 이고 여섯 칸도 `text` 에서 채운다. `fromAge`·`toAge`·`current`·`turningPoints`·`now` 는 그대로다.
  - `luckReport.ts` 머리 주석의 "같은 십신이 3~12세 구간에도 걸리므로 월급, 회의, 결혼처럼 …" 문단을 현재 동작에 맞게 고친다.
  - `childChapters.test.ts` 에 R1·R2·R3·R4a·R4b 를 더한다.

### 커밋 메시지 초안

저장소 관례(`<type>: <한국어 요약>`, scope 괄호 없음, 요약은 명사형, 본문은 `- ` 목록)를 따른다. `Co-Authored-By` 트레일러는 커밋할 때 붙는다.

1. `feat: 3~12세 구간용 제목과 본문 문장을 9개 언어 풀이 사전에 넣음`
2. `fix: 구간 끝 나이가 13 미만이면 어린 구간 제목과 본문을 고르게 함`
3. `feat: 3~12세 구간용 유료 리포트 문장(비견~정재)을 9개 언어 사전에 넣음`
4. `feat: 3~12세 구간용 유료 리포트 문장(편재~편인)을 9개 언어 사전에 넣음`
5. `fix: 구간 끝 나이가 13 미만이면 유료 리포트도 어린 구간 문장을 고르게 함`

## 4. 검증 매핑

task 파일의 검증 기준이 어느 batch에서 만족되는지. 마지막 열에는 task 파일의 V 문구를 **사용자 의도 그대로** 옮긴다.

게이트·테스트는 래퍼로만 돌린다: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base 790c43e`. 래퍼가 install(--frozen-lockfile)·test·typecheck·lint·build 를 차례로 돌리고 마지막 줄에 `GATE_VERIFY_RESULT=green|red` 를 낸다. 이 저장소의 `unit` 은 vitest 단위 테스트(모킹 0개)다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | D1: 한국어 사전 십신 열 개의 `childHeadline`·`childCopy` 가 비어 있지 않다. D2: 그 스무 줄에 어른 전용어 18개가 하나도 없다 | V1: 대운 첫 구간이 13세 전에 시작하는 표본 생일 여러 개(성별 포함)로 끝 나이가 13 미만인 구간의 제목·본문·유료 리포트 여섯 칸을 모아서 넓힌 어른 전용어 목록(지금 목록에 "직함", "자격", "사귈", "연애", "연봉", "투자", "빚"을 더한 것)이 하나도 없는 것을 테스트로 확인한다. 표본에 어린 구간이 실제로 있는지도 함께 검사한다. |
| V1 | 2 | unit | S1: 표본 300명(2012-01-01 부터 29일 간격 150일 × 남녀)의 대운에 끝 나이 12 구간과 13 구간이 모두 나온다(표본에 어린 구간이 있음). S3: 끝 나이 13 미만 구간의 `headline`·`copy` 에 18개 낱말이 없다. S4: 그 구간의 `headline`·`copy` 가 사전의 `childHeadline`·`childCopy` 와 같다 | V1: 대운 첫 구간이 13세 전에 시작하는 표본 생일 여러 개(성별 포함)로 끝 나이가 13 미만인 구간의 제목·본문·유료 리포트 여섯 칸을 모아서 넓힌 어른 전용어 목록(지금 목록에 "직함", "자격", "사귈", "연애", "연봉", "투자", "빚"을 더한 것)이 하나도 없는 것을 테스트로 확인한다. 표본에 어린 구간이 실제로 있는지도 함께 검사한다. |
| V1 | 4 | unit | D3: 한국어 사전 십신 열 개의 child 접두 키 여섯 개가 비어 있지 않다. D4: 그 예순 줄과 첫 문장에 어른 전용어 18개가 하나도 없다 | V1: 대운 첫 구간이 13세 전에 시작하는 표본 생일 여러 개(성별 포함)로 끝 나이가 13 미만인 구간의 제목·본문·유료 리포트 여섯 칸을 모아서 넓힌 어른 전용어 목록(지금 목록에 "직함", "자격", "사귈", "연애", "연봉", "투자", "빚"을 더한 것)이 하나도 없는 것을 테스트로 확인한다. 표본에 어린 구간이 실제로 있는지도 함께 검사한다. |
| V1 | 5 | unit | R1: 같은 표본에서 끝 나이 13 미만 구간의 `headline`·`overview`·`wealth`·`relation`·`work`·`todo`·`avoid` 에 18개 낱말이 없다. R2: 그 일곱 값이 사전의 child 접두 키 문장(첫 문장 포함)과 같다 | V1: 대운 첫 구간이 13세 전에 시작하는 표본 생일 여러 개(성별 포함)로 끝 나이가 13 미만인 구간의 제목·본문·유료 리포트 여섯 칸을 모아서 넓힌 어른 전용어 목록(지금 목록에 "직함", "자격", "사귈", "연애", "연봉", "투자", "빚"을 더한 것)이 하나도 없는 것을 테스트로 확인한다. 표본에 어린 구간이 실제로 있는지도 함께 검사한다. |
| V2 | 2 | unit | S5: 표본에서 끝 나이 13 이상 구간의 `headline` 이 `stages.<십신>.headline` 과 같고 `copy` 가 앞 구간에 같은 십신이 없으면 `decade` 와 같으며 있으면 가장 가까운 앞 구간을 가리키는 반복 문장과 같다(끝 나이 13 구간 포함). S6: 구간 순서(`fromAge`)와 `current` 표시가 엔진의 `saju.raw.luck`·`currentLuck` 과 같다 | V2: 같은 표본에서 13세 이상 구간의 제목·본문·유료 리포트 문장이 이 task 전과 같은 것을 테스트로 확인한다(사전의 기존 문장을 그대로 고르는지). |
| V2 | 5 | unit | R3: 표본에서 끝 나이 13 이상 구간의 `headline`(첫 문장)과 여섯 칸이 `details.<십신>` 의 기존 키 값과 같다. R4a: 구간 순서와 `current` 표시가 엔진의 대운과 같다. R4b: `turningPoints` 의 문장은 사전의 전환점 두 문장 중 하나이고 나이는 둘째 이후 구간의 시작 나이이며 `now` 는 지금 구간이 있으면 그 나이로 채워지고 없으면 null 이다 | V2: 같은 표본에서 13세 이상 구간의 제목·본문·유료 리포트 문장이 이 task 전과 같은 것을 테스트로 확인한다(사전의 기존 문장을 그대로 고르는지). |
| V3 | 1, 2, 3, 4, 5 | unit | 게이트 래퍼의 test 단계. 전체 vitest(`narrate.test.ts` 기존 검사·`leak.test.ts`·`scripts/i18n/check-locale.test.mjs` 포함). 기존 검사 「한 화면 안에서 같은 설명을 되풀이하지 않는다」·「구간 제목이 모두 같은 틀로 끝나지 않는다」·「걷어낸 표현이 다시 들어오지 않는다」·「연결어미 뒤에 쉼표를 찍지 않는다」가 새 문장으로도 통과해야 한다 | V3: `corepack pnpm test` 전체와 `corepack pnpm typecheck` 가 통과한다(번역 파일 키 검사 포함). |
| V3 | 1, 2, 3, 4, 5 | static | 게이트 래퍼의 typecheck 단계(`tsc --build --force`). `packs.ts` 가 8개 언어 JSON 을 한국어 JSON 모양에 맞춰 대입하므로 키가 빠지면 여기서 걸린다 | V3: `corepack pnpm test` 전체와 `corepack pnpm typecheck` 가 통과한다(번역 파일 키 검사 포함). |

### revert-to-red (워커가 batch 마다 확인하고 6절에 적는다)

새 테스트가 실제로 잡는지 본다. 고친 곳을 임시로 되돌린 채 게이트 래퍼를 한 번 돌려 `GATE_VERIFY_RESULT=red` 와 아래 테스트 이름이 실패 목록에 있는지 확인하고 원복한 뒤 green 으로 다시 돌린다. 원복을 빼먹고 커밋하지 않는다.

- batch 1: `ko/fortune.json` 의 `childCopy` 한 줄에 "직함" 을 넣는다. D2 가 red 여야 한다. 원복.
- batch 2 되돌림 (a): `luckChapters` 의 `child` 를 `false` 로 고정한다. S3 또는 S4 가 red 여야 한다(S4 는 표본의 모든 어린 구간에서 실패한다). 되돌림 (b): `isChildChapter` 의 `<` 를 `<=` 로 바꾼다. S5 가 red 여야 한다(끝 나이 13 구간이 어린 문장을 고르게 된다). 둘 다 원복.
- batch 4: `ko/luckReport.json` 의 child 접두 문장 한 줄에 "연봉" 을 넣는다. D4 가 red 여야 한다. 원복.
- batch 5: `buildLuckReport` 의 어린 구간 판정을 `false` 로 고정한다. R2 가 red 여야 한다. 원복.

S3 은 어른 문장의 낱말에 기대므로 분기를 끄면 정관·정인·편재 같은 십신이 첫 구간인 표본에서 걸린다. 표본이 이 십신을 하나도 안 담으면 S3 은 초록으로 남고 S4 가 대신 잡는다. 그래서 S4·R2(고른 문장이 사전의 어린 구간 문장인가)를 함께 둔다.

## 5. 리스크·트레이드오프

- 리스크: 새 한국어 문장 80줄의 품질. 장면이 어색하거나 같은 틀로 읽히면 이 task 가 풀려던 "찍어낸 티"가 다시 생긴다.
  - 대응: 초안을 이 문서에 다 적었고 금지 표현·어른 전용어·연결어미 뒤 쉼표를 미리 점검했다(`N. Notes` 점검 목록). 사람이 PR 에서 문구를 판정한다.
- 리스크: 번역 640줄은 기계 초안이다. 키 구조·자리 표시·한글 잔존은 `check-locale.test.mjs` 와 `leak.test.ts` 가 막지만 의미 오류와 어색함은 못 잡는다.
  - 대응: brief 6절이 다른 언어 문구 다듬기를 원어민 검수 몫으로 정했다. 초안임을 PR 본문에 적는다.
- 리스크: 첫 구간이 4~13세부터 10~19세까지 시작하는 사람은 4~12세 시기를 품어도 어른 문장이 나온다. 대운 시작 나이가 1~10 으로 고루 나온다고 보면 어린 구간 문장을 받는 사람은 3 분의 1 안팎이다.
  - 대응: brief Q1 권고를 따른 범위 결정이다. 경계를 올리려면 `CHILD_CHAPTER_BEFORE_AGE` 와 새 테스트의 경계 단언을 함께 고친다.
- 리스크: 13세 이상 구간이 첫 구간과 같은 십신이면 "3~12세 때와 같은 흐름이 이어져요. 그 시기에 통하던 방식이 이번에도 통해요." 가 나온다. 가리키는 어린 구간 문장이 이제 학교 장면이라 "통하던 방식"이 맞아떨어지는지는 문장마다 다르다.
  - 대응: 반복 문장은 장면을 말하지 않는 일반 문장이라 어색하지 않다고 판단했다. V2(S5)가 이 문장이 지금과 같은지 단언한다.
- 리스크: batch 1·3·4 가 5파일을 넘고 200줄도 넘는다.
  - 대응: 9개 언어 키 일치가 타입과 검사로 강제돼 나눌 수 없다(A9). 데이터를 먼저 넣고 분기 코드를 나중에 켜는 순서라 모든 batch 가 green 이다. 분기 코드 batch(2·5)는 파일 두 개다.
- 리스크: 표본(300명)이 대운 시작 나이 분포에 기대 헛돌 수 있다. 어린 구간이 없거나 끝 나이 12·13 구간이 안 나오면 검사가 아무것도 안 본 채 통과한다.
  - 대응: S1 이 어린 구간 존재와 끝 나이 12·13 두 경계가 모두 나오는지 먼저 단언한다. 실패하면 격자 간격·개수를 조정한다.
- 리스크: `isChildChapter` 와 `CHILD_CHAPTER_BEFORE_AGE` 가 `@crossfate/narrate` 공개 이름이 된다.
  - 대응: 같은 이름이 없음을 확인했다. `apps/web` 은 쓰지 않는다. 숨기려면 `luckReport.ts` 가 자체 상수를 두는 방법이 있으나 경계가 두 곳으로 갈라져서 택하지 않았다.
- 리스크: 어른 전용어 목록이 `narrate.test.ts`(11개)와 새 파일(18개)로 갈라진다.
  - 대응: 병렬 task 충돌을 피하려는 선택이다. 후속에서 한 파일로 모은다.
- 리스크: 게이트 래퍼는 install·test·typecheck·lint·build 를 매번 전부 돈다. batch 5개에 revert-to-red 재실행이 더해져 시간이 걸린다.
  - 대응: 래퍼 외의 명령이 허용되지 않으므로 줄일 수 없다. 원복을 확인한 뒤 마지막 green 한 번으로 batch 를 닫는다.

공용 심볼 fan-in: 수정하는 exported 함수는 `luckChapters`(`fortune.ts`)와 `buildLuckReport`(`premium/luckReport.ts`)이고 시그니처·반환 모양은 그대로다. 새 export 는 `isChildChapter` 와 `CHILD_CHAPTER_BEFORE_AGE` 뿐이다. 단일 경로 Grep 으로 센 호출처는 `luckChapters` 가 `apps/web/app/[locale]/result/[id]/page.tsx` 한 곳, `buildLuckReport` 가 같은 페이지 한 곳이고 둘 다 테스트(`narrate.test.ts`·`leak.test.ts`)가 부른다. caller 5 이하라 batch 분할이나 호환성 전략이 필요 없다. graphify skip 사유: worktree 에서 graphify MCP 호출을 hook 이 막는다. 호출되는 것이 확실한 `lifeChapters` 로 같은 Grep 을 돌려 결과 페이지의 호출이 잡히는 것을 대조로 확인했다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | 기준선: base 790c43e 에서 래퍼 `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build 모두 ok), 이미 red 인 항목 없음.<br>V1(batch 1 몫 D1·D2) 충족 · unit packages/narrate/src/__tests__/childChapters.test.ts (D1 십신 열 개의 `childHeadline`·`childCopy` 스무 줄이 비어 있지 않음, D2 그 스무 줄에 어른 전용어 18개 없음). 표본 구간과 유료 여섯 칸 검사(S1·S3·S4·D3·D4·R1·R2)는 batch 2·4·5 몫이라 이번 batch 에서 돌리지 않았다.<br>V3 충족 · static+unit 래퍼 `GATE_VERIFY_RESULT=green`(번역 8개 언어 키 일치는 test 단계 `check-locale.test.mjs`·`leak.test.ts` 와 typecheck 가 확인). | skip: worktree 에서 graphify MCP 호출을 hook 이 막는다. 이 batch 는 JSON 사전 키 추가와 신규 테스트 파일뿐이라 export 함수·타입·상수의 시그니처나 이름 변경이 없다(caller 조회 대상 0). | 판별자 `grep -c 직함 packages/narrate/src/locales/ko/fortune.json`: base 1건, 탐침 삽입 직후 2건, 원복 직후 1건(base 와 같음).<br>탐침(비견 `childCopy` 한 줄에 "직함" 삽입) 상태에서 래퍼 `GATE_VERIFY_RESULT=red`, test 단계 실패 1건(458 passed, 1 failed). 실패 목록은 childChapters.test.ts 「어린 구간 제목과 본문 사전에는 어른에게만 맞는 말이 없다」(D2) 하나이고 `비견 "직함"` 이 적중으로 찍혔다. D1 은 같은 회차에서 통과했다. typecheck·lint·build 는 ok.<br>원복 뒤 래퍼 `GATE_VERIFY_RESULT=green`. | - 테스트: packages/narrate/src/__tests__/childChapters.test.ts ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0 (D2 는 다섯 종류 밖이다. V1 원문이 어른 전용어 목록 부재를 테스트로 확인하라고 직접 요구해서 둔 사전 문구 검사)<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 둘 다 V1 대응. D1(사전 값이 비어 있음)과 D2(어른 낱말이 들어 있음)는 결과가 달라 합치지 않았다. D2 는 빈 문자열에도 통과해서 D1 을 대신하지 못한다. D1 단독 역변이(문장 비우기)는 실행하지 않았다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1(batch 2 몫 S1·S3·S4) 충족 · unit packages/narrate/src/__tests__/childChapters.test.ts (S1 표본 300명에 끝 나이 12 구간과 13 구간이 모두 나옴. S3 끝 나이 13 미만 구간의 `headline`·`copy` 에 어른 전용어 18개 없음. S4 그 구간의 `headline`·`copy` 가 사전의 `childHeadline`·`childCopy` 와 같음). 유료 리포트 여섯 칸 검사(R1·R2·D3·D4)는 batch 4·5 몫이라 이번 batch 에서 돌리지 않았다.<br>V2(batch 2 몫 S5·S6) 충족 · unit 같은 파일 (S5 끝 나이 13 이상 구간(끝 나이 13 포함)의 `headline` 이 `stages.<십신>.headline` 과 같고 `copy` 는 앞 구간에 같은 십신이 없으면 `decade` 와 같고 있으면 가장 가까운 앞 구간을 가리키는 반복 문장과 같음. S6 구간 순서와 `current` 표시가 엔진의 `luck`·`currentLuck` 과 같음). 유료 리포트 문장(R3·R4a·R4b)은 batch 5 몫이다.<br>V3 충족 · static+unit 최종 래퍼 `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build 모두 ok). 래퍼가 테스트 수를 세지 않아(`tests=unset`) 개수는 revert-to-red 회차의 vitest 요약(전체 464개. batch 1 뒤 459개에서 새 5개가 늘어남)으로 갈음한다. | skip: `graphify explain luckChapters` 가 worktree 에 `graphify-out/graph.json` 이 없다는 오류로 끝났고 MCP 호출은 hook 이 막는다. 이 batch 의 export 변경은 `luckChapters`(시그니처·반환 모양 그대로)와 새 export 둘(`isChildChapter`·`CHILD_CHAPTER_BEFORE_AGE`)이다. 새 export 의 호출처는 아직 0이고(batch 5 의 `luckReport.ts` 와 새 테스트가 쓸 예정이며 테스트는 직접 부르지 않는다) `luckChapters` 호출처는 5절 Grep 집계대로 결과 페이지 1곳과 테스트라 5 이하다. | (a) 판별자 `grep -c 'const child = false' packages/narrate/src/fortune.ts`: 되돌림 직후 1건(`isChildChapter(p.toAge)` 0건) → 원복 직후 0건(`isChildChapter(p.toAge)` 1건). `luckChapters` 의 `child` 를 `false` 로 고정한 상태에서 래퍼 `GATE_VERIFY_RESULT=red`. test 단계 `Tests 2 failed·462 passed (464)`. 래퍼가 실패 출력을 끝 40줄만 보여 줘서 첫 실패의 제목 줄은 잘렸다. 보인 실패는 childChapters.test.ts:140 「끝 나이가 13 미만인 구간은 사전의 어린 구간 제목과 본문을 쓴다」(S4)이고 `1~10세 정관: 직함이나 자격이 생겨요. / ...` 같은 어른 문장 줄이 찍혔다. 나머지 1건의 제목은 못 봤다. 같은 표본에 `직함이나 자격` 제목이 나왔으니 S3 도 걸리고 S1·S5·S6 은 어린 구간 문장을 안 보므로 S3 로 추정한다(미확인). typecheck·lint·build 는 ok.<br>(b) 판별자 `grep -c 'toAge <= CHILD_CHAPTER_BEFORE_AGE' packages/narrate/src/fortune.ts`: 되돌림 직후 1건(`toAge < CHILD_CHAPTER_BEFORE_AGE` 0건) → 원복 직후 0건(`<` 쪽 1건). `isChildChapter` 의 `<` 를 `<=` 로 바꾼 상태에서 래퍼 `GATE_VERIFY_RESULT=red`. `Tests 1 failed·463 passed (464)`. 실패는 childChapters.test.ts:149 「끝 나이가 13 이상인 구간의 제목과 본문은 사전의 기존 문장 그대로다」(S5) 하나이고 `4~13세 식신: 만든 걸 자랑하면 박수를 받아요. / ...` 처럼 끝 나이 13 구간이 어린 구간 문장을 고른 줄이 찍혔다. 같은 회차에서 S1·S3·S4·S6 은 통과했다.<br>두 되돌림을 모두 원복한 뒤 래퍼 `GATE_VERIFY_RESULT=green`. | - 테스트: packages/narrate/src/__tests__/childChapters.test.ts ← V1(S1·S3·S4)·V2(S5·S6) — 이번 batch 새 케이스 5개 / 경계값 4·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (S1·S3·S4·S5 는 끝 나이 13 경계의 양옆을 본다. 나머지 S6 은 다섯 종류 밖이다. 구현 문서가 V2 보조로 둔 구간 순서·`current` 확인이다)<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개. S3 은 역변이 기준으로 중복 후보다. 분기를 끄면 S3·S4 가 함께 red 이고 S3 만 red 인 변이는 사전에 어른 낱말이 들어갈 때뿐인데 그건 D2 가 이미 잡는다. V1 원문이 실제 구간 출력에서 어른 전용어 부재를 직접 확인하라고 요구해서 구현 문서대로 남겼다. 삭제는 메인이 정한다. S6 의 단독 역변이(`current` 판정 깨기)는 실행하지 않았다<br>주석 문체: 직역·의인화·자리 0건 (childChapters.test.ts 경계 주석의 의인화 한 건 '테스트가 함께 움직여'는 '테스트 값도 같이 바뀌어서'로 고친 뒤 기준) |
| 3 | 이 batch 몫으로 매핑된 V 는 V3 하나다. V1(D3·D4)과 V2(R3)는 batch 4·5 몫이라 이번 batch 에서 돌리지 않았다.<br>V3 충족 · static+unit 래퍼 `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build 모두 ok). 9개 언어 `luckReport.json` 의 `details.비견·겁재·식신·상관·정재` 다섯 객체에 child 접두 키 여섯 개씩(언어마다 30줄, 합계 270줄)을 넣었고 키 일치는 test 단계 `check-locale.test.mjs`·`leak.test.ts` 와 typecheck 가 통과했다. 래퍼가 테스트 수를 세지 않아(`tests=unset`) 개수는 적지 않는다.<br>메인 검토로 impl 문서 초안 대신 쓴 한국어 두 줄: 비견 `childAvoid`("이름을 빌려주는"이 명의 대여라는 어른 개념이라 "아끼는 물건을 선뜻 빌려주는 일"로), 겁재 `childTodo`(같은 카드 `childWealth` 의 "저금통에 먼저 넣어야 해요"와 같은 말이라 "친구와 겨루는 놀이는 이기고 지는 것보다 끝까지 해 보는 데 마음을 두세요."로). 8개 언어 번역은 바뀐 한국어 문장을 기준으로 옮겼다. | skip: worktree 에서 graphify MCP 호출을 hook 이 막는다. 이 batch 는 JSON 사전 키 추가뿐이라 export 함수·타입·상수의 시그니처나 이름 변경이 없다(caller 조회 대상 0). 키를 읽는 코드는 batch 5 몫이다. | 해당 없음: 이 batch 에 새 테스트가 없다(구현 문서 4절: 이 batch 문장은 batch 4 의 D3·D4 가 검사). 되돌릴 판별자가 없어 대신 한국어 30줄을 자가 점검 목록으로 Grep 확인했다.<br>- 줄 수: `ko/luckReport.json` child 접두 키 30줄(9개 언어 합계 270줄)<br>- 어른 전용어 18개: 0건<br>- 걷어낸 표현 15개와 "대신": 0건<br>- 값 안의 쉼표: 0건<br>- 한자: 0건<br>- 기운·재물·흐름 추상 은유, 직역 동사: 0건 | - 테스트: 미작성 — 이 batch 는 사전 JSON 에 문장을 더할 뿐 경계값·단위 변환·판정 순서·null 빈값·화면 동작 중 어느 것도 새로 쓰거나 고치지 않는다. 문장 검사(D3·D4)는 구현 문서 4절대로 batch 4 가 맡는다<br>- 테스트 이름: 제목 0개 대조, 추가한 테스트 없음<br>- 케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 (추가한 주석 없음. 한국어 문장 30줄은 `korean-writing-style.md` §1 로 훑었다) |
| 4 | V1(batch 4 몫 D3·D4) 충족 · unit packages/narrate/src/__tests__/childChapters.test.ts (D3 십신 열 개의 child 접두 키 여섯 개가 비어 있지 않음, D4 그 예순 줄과 `childOverview` 첫 문장(리포트 제목)에 어른 전용어 18개 없음). 표본 구간 검사(R1·R2)는 batch 5 몫이라 돌리지 않았다.<br>V3 충족 · static+unit 래퍼 `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build 모두 ok). 9개 언어 `luckReport.json` 의 `details.편재·정관·편관·정인·편인` 다섯 객체에 child 접두 키 여섯 개씩을 넣어 언어마다 child 키가 60개(십신 열 개 x 6)다. 이어받은 회차라 작업트리에 남은 미커밋 변경을 그대로 검증했고 문장은 impl 문서 초안에서 일부 손본 상태다(편재 `childWealth`, 정관 `childRelation`·`avoid` 쪽 등). | skip: worktree 에서 graphify MCP 호출을 hook 이 막는다. 이 batch 는 JSON 사전 키와 테스트 추가뿐이라 export 함수·타입·상수의 시그니처나 이름 변경이 없다(caller 조회 대상 0). | 판별자 `grep -c 연봉 packages/narrate/src/locales/ko/luckReport.json`: base 0건, 탐침 직후 1건, 원복 직후 0건.<br>탐침(편재 `childWork` 에 "연봉이 높은 방과후 수업" 삽입) 상태에서 래퍼 `GATE_VERIFY_RESULT=red`, `Tests 1 failed·465 passed (466)`. 실패는 childChapters.test.ts 「어린 구간 유료 리포트 사전에는 어른에게만 맞는 말이 없다」(D4) 하나이고 `편재.childWork "연봉"` 이 적중으로 찍혔다. 원복은 백업 파일 복사로 했고 변경 파일 통계(10파일 +347/-45)가 탐침 전과 같다. | - 테스트: packages/narrate/src/__tests__/childChapters.test.ts ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0 (D4 는 다섯 종류 밖이다. V1 원문이 어른 전용어 목록 부재를 테스트로 확인하라고 직접 요구해서 둔 사전 문구 검사)<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 둘 다 V1 대응. D3(칸이 비어 있음)과 D4(어른 낱말이 들어 있음)는 결과가 달라 합치지 않았다. D1 단독 역변이(문장 비우기)는 실행하지 않았다<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1(batch 5 몫 R1·R2) 충족 · unit packages/narrate/src/__tests__/childChapters.test.ts (R1 표본에서 끝 나이 13 미만 구간의 유료 리포트 `headline`·여섯 칸에 어른 전용어 18개 없음, R2 그 일곱 값이 사전의 child 접두 키 문장(제목은 `childOverview` 첫 문장)과 같음).<br>V2(batch 5 몫 R3·R4a·R4b) 충족 · unit 같은 파일 (R3 끝 나이 13 이상 구간의 제목과 여섯 칸이 `details.<십신>` 기존 키 값과 같음, R4a 구간 순서와 `current` 가 엔진의 대운과 같음, R4b 전환점 문장은 사전의 두 문장 중 하나이고 나이는 둘째 이후 구간의 시작 나이이며 `now` 는 지금 구간이 있으면 그 나이로 채워지고 없으면 null).<br>V3 충족 · static+unit 래퍼 `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build 모두 ok). 래퍼가 테스트 수를 세지 않아(`tests=unset`) 개수는 revert-to-red 회차 vitest 요약(전체 471개)으로 갈음한다. 이어받은 회차이고 batch 4 뒤 `.edit-scope.txt` 가 남아 있어 batch 5 파일로 갱신한 뒤 편집했다. | `luckReport.ts` 는 `LuckChapterDetail`·`buildLuckReport` 시그니처와 반환 모양이 그대로고 내부 `Detail` 만 필드가 늘었다(export 아님). 새 import 는 `../fortune` 의 `isChildChapter` 하나다. graphify skip: worktree 에서 graphify MCP 호출을 hook 이 막는다. caller 는 5절 Grep 집계대로 결과 페이지 1곳과 테스트라 5 이하다. | 판별자 `grep -c 'false && isChildChapter' packages/narrate/src/premium/luckReport.ts`: 되돌림 직후 1건 → 원복 직후 0건. `buildLuckReport` 의 어린 구간 판정을 `false` 로 고정한 상태에서 래퍼 `GATE_VERIFY_RESULT=red`, `Tests 2 failed·469 passed (471)`. 실패 제목은 출력 필터에 안 잡혀 확인하지 못했다. 분기를 끄면 R1·R2 가 걸리는 구조라 그 둘로 추정한다(미확인). 원복 후 최종 green 회차로 닫는다. | - 테스트: packages/narrate/src/__tests__/childChapters.test.ts ← V1(R1·R2)·V2(R3·R4a·R4b) — 이번 batch 새 케이스 5개 / 경계값 3·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0 (R1·R2·R3 는 끝 나이 13 경계의 양옆을 본다. R4b 는 `now` 가 지금 구간 유무에 따라 null 이 되는 경우를 본다. R4a 는 다섯 종류 밖이다. 구간 순서·`current` 확인이다)<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개. R1 은 역변이 기준으로 R2 와 겹친다. 분기를 끄면 R1·R2 가 함께 red 이고 R1 만 red 인 변이는 사전에 어른 낱말이 들어갈 때뿐인데 D4 가 이미 잡는다. V1 원문이 실제 구간 출력에서 어른 전용어 부재를 직접 확인하라고 요구해서 구현 문서대로 남겼다. 삭제는 메인이 정한다. R4a 의 단독 역변이는 실행하지 않았다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

착수 지점: 790c43e

Gate 1 판정: 통과. 영향 모듈과 심볼이 구체적이고 V1~V3 이 낱말 목록·사전 비교·전체 테스트로 판정된다. 후보 단일성: 구간 문장을 만드는 함수는 `luckChapters` 와 `buildLuckReport` 둘이고 각각 정의가 한 곳이다.

기준선: batch 1 을 시작하기 전에 base(790c43e) 상태에서 게이트 래퍼를 한 번 돌려 결과를 6절 batch 1 행에 적는다. `AGENTS.md` 가 lint 통과 여부를 TBD 로 적어 둬서 이 task 와 상관없는 red 가 이미 있을 수 있다. 그런 항목은 새로 생긴 red 와 구분해 기록한다.

### 새 테스트 파일 설계 (`childChapters.test.ts`)

`describe` 이름은 "어린 구간 문장"으로 하고 테스트 제목은 「입력 조건 → 결과」 형태의 한국어 문장으로 쓴다. 제목에 구현 상수 이름을 넣지 않는다.

- 공통 준비
  - `KO: Locale = "ko"` 와 `FIXED_NOW = new Date("2026-09-06T00:00:00Z")`(`narrate.test.ts` 와 같은 값).
  - `ADULT_ONLY` 18개(A8).
  - 표본: 2012-01-01 에서 29일씩 150번 더한 날짜에 `male` 과 `female` 을 곱한 300명을 `computeAll({ date, gender }, FIXED_NOW)` 로 만든다. 모듈 위쪽에서 한 번만 만든다.
  - 구간은 `F.luckChapters(readings, KO)` 와 `readings.saju.raw.luck`(`fromAge`·`toAge`·`tenGod`)를 같은 인덱스로 맞대어 본다. 어린 구간 여부는 `isChildChapter` 를 쓰지 않고 테스트가 `toAge < 13` 으로 직접 가른다. 구현을 그대로 따라 쓰지 않으려는 것이고 경계 상수가 테스트에 한 번 더 박히는 것은 의도다.
- 테스트 목록

| ID | batch | 제목(안) | 단언 | V |
|---|---|---|---|---|
| D1 | 1 | 십신 열 개 모두 사전에 어린 구간 제목과 본문이 비어 있지 않게 있다 | `pack(KO).fortune.stages` 열 개의 `childHeadline`·`childCopy` 가 공백 아닌 문자열 | V1 |
| D2 | 1 | 어린 구간 제목과 본문 사전에는 어른에게만 맞는 말이 없다 | 위 스무 줄에 `ADULT_ONLY` 낱말이 없다 | V1 |
| S1 | 2 | 표본 대운에는 끝 나이 12 인 구간과 13 인 구간이 모두 나온다 | 끝 나이 12 구간과 13 구간이 각각 하나 이상. 어린 구간(끝 나이 13 미만)이 하나 이상 | V1 |
| S3 | 2 | 끝 나이가 13 미만인 구간의 제목과 본문에는 어른에게만 맞는 말이 없다 | 어린 구간 모음에 `ADULT_ONLY` 낱말 적중이 `[]` | V1 |
| S4 | 2 | 끝 나이가 13 미만인 구간은 사전의 어린 구간 제목과 본문을 쓴다 | `headline === stages[십신].childHeadline` 이고 `copy === stages[십신].childCopy` | V1 |
| S5 | 2 | 끝 나이가 13 이상인 구간의 제목과 본문은 사전의 기존 문장 그대로다 | `headline === stages[십신].headline`. `copy` 는 같은 십신의 가장 가까운 앞 구간을 `filter().at(-1)` 로 찾아 없으면 `decade`. 있으면 앞 구간이 바로 앞일 때 `repeatAdjacent` 아니면 `repeatLater` 에 `previous`(`ageRange` 로 만든 앞 구간 나이)와 `span`(`spanDecade`)을 `fmt` 로 채운 문장. `lastBefore` 를 가져다 쓰지 않고 규칙을 따로 쓴다 | V2 |
| S6 | 2 | 구간 순서와 지금 구간 표시는 엔진의 대운과 같다 | `chapters.map(fromAge)` 가 `luck.map(fromAge)` 와 같고 `current` 는 `currentLuck?.fromAge` 와 같은 구간에만 참 | V2 |
| D3 | 4 | 십신 열 개 모두 사전에 어린 구간 유료 리포트 여섯 칸이 비어 있지 않게 있다 | `pack(KO).luckReport.details` 열 개의 child 접두 키 여섯 개가 공백 아닌 문자열 | V1 |
| D4 | 4 | 어린 구간 유료 리포트 사전에는 어른에게만 맞는 말이 없다 | 예순 줄에 `ADULT_ONLY` 낱말이 없다 | V1 |
| R1 | 5 | 끝 나이가 13 미만인 구간의 유료 리포트 제목과 여섯 칸에는 어른에게만 맞는 말이 없다 | `headline`·`overview`·`wealth`·`relation`·`work`·`todo`·`avoid` 일곱 값에 낱말 적중이 `[]` | V1 |
| R2 | 5 | 끝 나이가 13 미만인 구간의 유료 리포트는 사전의 어린 구간 문장을 쓴다 | 여섯 칸이 child 접두 키 값과 같고 `headline` 이 `childOverview` 의 첫 문장(`indexOf(".")` 까지)과 같다 | V1 |
| R3 | 5 | 끝 나이가 13 이상인 구간의 유료 리포트는 사전의 기존 문장 그대로다 | 여섯 칸이 `details[십신]` 의 기존 키 값과 같고 `headline` 이 `overview` 의 첫 문장과 같다 | V2 |
| R4a | 5 | 유료 리포트의 구간 순서와 지금 구간 표시는 엔진의 대운과 같다 | S6 과 같은 단언을 `buildLuckReport` 결과에 건다 | V2 |
| R4b | 5 | 유료 리포트의 전환점 문장과 지금 구간 요약은 어린 구간 분기와 상관없이 그대로 만들어진다 | 전환점 문장이 `turnOutIn` 또는 `turnInOut` 이고 나이가 둘째 이후 구간의 `fromAge` 이다. `now` 는 `currentLuck` 이 있으면 `fmt(now, { from, to })` 와 같고 없으면 `null` | V2 |

- 쓰지 않는 것: 구현이 쓰는 `lastBefore`·`repeatCopy`·`firstSentence` 를 테스트에서 가져다 쓰지 않는다. `isChildChapter` 를 직접 단언하는 테스트는 따로 두지 않는다(S4·S5 의 경계 단언이 잡아서 역변이 판정으로 중복이다).
- 한국어 제목은 `korean-writing-style.md` §1 로 점검한다.

### 한국어 문장 초안 — 무료 풀이 (`ko/fortune.json` 의 `stages.<십신>`)

기존 `headline`·`life`·`decade`·`year` 뒤에 두 키를 더한다. 기존 문장과 길이·말투(해요체)를 맞췄고 `life` 와 `decade` 의 장면과 겹치지 않게 썼다.

| 십신 | childHeadline | childCopy |
|---|---|---|
| 비견 | 내 일은 내가 하겠다고 나서요. | 신발 끈도 가방도 스스로 챙기려는 고집이 생겨요. 누가 해 주려 하면 오히려 마음이 상해요. |
| 겁재 | 형제나 짝꿍과 자꾸 겨뤄요. | 간식과 장난감을 두고 다투는 일이 잦아요. 지기 싫은 마음에 더 애쓰다 보니 늘 비교당하는 기분이 들어요. |
| 식신 | 만든 걸 자랑하면 박수를 받아요. | 그림이나 만들기 결과물을 들고 가면 선생님도 부모님도 크게 반겨요. 같이 놀자는 친구가 자연스레 늘어요. |
| 상관 | 왜 그래야 하냐고 자꾸 물어요. | 정해진 규칙에 고개를 갸웃하고 나만의 방법을 찾아내요. 선생님이나 부모님 말씀에 토를 달아 혼나기도 해요. |
| 정재 | 매일 조금씩 한 만큼 쌓여요. | 큰 사건 없이 학교와 집을 오가는 날이 이어져요. 받아쓰기나 줄넘기를 날마다 조금씩 해 두면 오래 가는 실력이 돼요. |
| 편재 | 호기심 따라 이것저것 벌여요. | 하고 싶은 놀이가 날마다 바뀌고 만나는 친구도 많아요. 세뱃돈은 받는 대로 써 버려서 저금통은 좀처럼 안 차요. |
| 정관 | 규칙을 잘 지켜 칭찬을 받아요. | 준비물을 빠뜨리지 않고 약속을 잘 지켜서 선생님이 믿고 심부름을 맡겨요. 상장이나 칭찬 스티커처럼 눈에 보이는 인정이 이때 몰려요. |
| 편관 | 집에서도 학교에서도 할 일이 많아요. | 집안일을 거들거나 청소 당번을 맡는 일이 남보다 잦아요. 힘들어도 끝까지 해내서 또래보다 의젓하다는 말을 들어요. |
| 정인 | 배우는 게 재밌고 챙겨 주는 어른이 있어요. | 책이나 수업 시간에 들은 이야기가 쏙쏙 머리에 들어와요. 담임 선생님이나 이웃 어른처럼 곁에서 챙겨 주는 사람 덕에 마음이 든든해요. |
| 편인 | 한 가지에 푹 빠져 혼자 놀아요. | 공룡이나 곤충 책을 몇 번이고 다시 보며 시간 가는 줄 몰라요. 친구와 노는 것보다 혼자 하는 놀이가 편해서 먼저 다가가는 일이 드물어요. |

### 한국어 문장 초안 — 유료 리포트 (`ko/luckReport.json` 의 `details.<십신>`)

기존 `overview`·`wealth`·`relation`·`work`·`todo`·`avoid` 뒤에 child 접두 여섯 키를 더한다. 화면 이름표가 재물·관계·일·"이 구간에 할 것"·"피할 것"이라 재물은 용돈, 일은 숙제·수업으로 옮겼다. `childOverview` 는 첫 문장이 구간 제목(`headline`)이 되므로 첫 문장 안에 마침표를 넣지 않는다. 무료 풀이(`childCopy`)와 같은 장면·문장을 쓰지 않았다.

**비견**

| 키 | 문장 |
|---|---|
| childOverview | 부모님 손을 놓고 혼자 해 보겠다고 나서는 때예요. 놀이 규칙도 숙제 순서도 내가 정해야 직성이 풀려요. |
| childWealth | 용돈이나 세뱃돈은 내 마음대로 쓰고 싶어 해요. 친구가 빌려 달라고 하면 거절을 못 해서 돌려받지 못하는 일이 생겨요. |
| childRelation | 또래 친구들이 곁에 모여요. 같이 놀다가도 장난감을 나눌 때는 서로 서운해해요. |
| childWork | 혼자 맡아서 끝까지 하는 숙제나 만들기가 잘 맞아요. 모둠 활동에서는 속도가 안 맞아 답답해해요. |
| childTodo | 스스로 정하고 싶어 하는 일은 작은 것부터 직접 해 보세요. 입을 옷이나 먹을 간식을 고르는 것도 연습이 돼요. |
| childAvoid | 친구 숙제를 도맡아 해 주거나 이름을 빌려주는 일. 친구가 다 좋아 보여서 싫다는 말이 잘 안 나와요. |

**겁재**

| 키 | 문장 |
|---|---|
| childOverview | 장난감 하나를 두고 여럿이 서로 가지려는 일이 잦아요. 놀이는 금세 뜨거워지는데 끝나고 보면 내 몫만 작아 보여요. |
| childWealth | 받은 용돈은 간식이나 문구점 물건으로 금방 나가요. 모아 두려면 받자마자 저금통에 먼저 넣어야 해요. |
| childRelation | 단짝이나 형제와 장난감이나 칭찬을 두고 얼굴 붉힐 일이 생겨요. |
| childWork | 달리기나 받아쓰기 점수를 겨룰 친구가 있어야 실력이 늘어요. 겨루다 쉽게 지치니 쉬는 시간을 먼저 정해 두세요. |
| childTodo | 받은 용돈의 일부는 손대지 않는 저금통에 바로 넣어 두세요. |
| childAvoid | 친한 친구와 물건이나 용돈을 두고 얽히는 일. 같이 사자고 하거나 빌려주는 것도 여기에 들어가요. |

**식신**

| 키 | 문장 |
|---|---|
| childOverview | 억지로 시키지 않아도 하다 보면 결과물이 나와요. 신나게 하는 모습에 친구들이 하나둘 모여들어요. |
| childWealth | 용돈이 많지는 않아도 먹을 것과 놀 것이 모자라지 않아요. 세뱃돈은 먹고 싶은 걸 사는 데 먼저 쓰기 쉬워요. |
| childRelation | 같이 있으면 편한 친구가 생겨요. 오래 갈 단짝을 이 시기에 만나는 경우가 많아요. |
| childWork | 그림과 만들기와 노래처럼 결과물이 보이는 활동이 잘 맞아요. 발표 시간에도 내 것을 보여 주는 걸 좋아해요. |
| childTodo | 하다 만 그림이나 만들기를 끝까지 완성해서 가족에게 보여 주세요. 이때 만든 것이 오래 기억에 남아요. |
| childAvoid | 놀기 좋다고 숙제와 준비물을 끝까지 미루는 일. |

**상관**

| 키 | 문장 |
|---|---|
| childOverview | 왜 그렇게 해야 하는지 자꾸 묻고 싶어져요. 재주가 가장 잘 드러나는 때이면서 어른과 말다툼도 가장 잦은 때예요. |
| childWealth | 직접 만든 물건을 친구에게 팔거나 심부름값을 받아 보려 해요. 들어오는 날과 안 들어오는 날 차이가 커서 한꺼번에 쓰지 않는 게 좋아요. |
| childRelation | 말이 세게 나가서 친구와 틀어지기 쉬워요. 맞는 말이어도 친구를 잃으면 소용이 없어요. |
| childWork | 재주는 선생님과 반 친구들에게 확실히 알려져요. 정해진 순서대로만 하라는 수업에서는 오래 집중하기 힘들어요. |
| childTodo | 하고 싶던 놀이나 만들기를 직접 시작하세요. 내 방식으로 해 볼 때 가장 잘 풀려요. |
| childAvoid | 화가 난 채로 친구에게 하는 말. 한번 틀어진 사이는 다시 풀기 어려워요. |

**정재**

| 키 | 문장 |
|---|---|
| childOverview | 날마다 조금씩 하면 그만큼 늘어요. 스티커판의 칸이 하나씩 채워지듯 쌓이는 게 눈에 보여요. |
| childWealth | 용돈을 정해진 날에 정해진 만큼 받아요. 저금통에 조금씩 모은 돈으로 나중에 갖고 싶던 걸 직접 살 수 있어요. |
| childRelation | 같은 반 친구와 사이가 점점 단단해져요. 한번 맺은 약속은 끝까지 지키려 해요. |
| childWork | 하던 공부나 악기를 오래 이어 갈수록 선생님의 믿음이 쌓여요. 이것저것 바꾸기보다 하나를 꾸준히 하는 쪽이 이득이에요. |
| childTodo | 정해진 날 정해진 금액을 저금통에 넣는 습관을 들이세요. 금액이 작아도 끝까지 가는 게 중요해요. |
| childAvoid | 친구가 가진 걸 보고 서둘러 따라 사는 일. 곧 시들해져서 아깝게 느껴지기 쉬워요. |

**편재**

| 키 | 문장 |
|---|---|
| childOverview | 하고 싶은 것도 가고 싶은 곳도 한꺼번에 많아져요. 새로운 놀이에 계속 손을 대다 보니 무엇을 했는지 헷갈리기도 해요. |
| childWealth | 세뱃돈이나 용돈이 한꺼번에 들어오면 한꺼번에 나가요. 쓴 곳을 용돈 기입장에 적어 두면 어디로 갔는지 보여요. |
| childRelation | 아는 친구가 부쩍 늘어요. 속마음을 나누는 단짝보다 두루 인사하는 사이가 많아지는 때예요. |
| childWork | 방과후 수업이나 동아리를 여러 개 맛보게 돼요. 한 가지를 깊게 파기보다 이것저것 해 보는 쪽이 맞아요. |
| childTodo | 받은 돈의 일부는 쓰기 전에 먼저 저금통에 넣어 두세요. |
| childAvoid | 하고 싶다고 새 활동을 한꺼번에 벌여 놓는 일. 다 해내지 못하면 마음만 무거워져요. |

**정관**

| 키 | 문장 |
|---|---|
| childOverview | 반 친구들이 믿고 따르는 사람이 돼요. 규칙을 지키며 성실하게 지낸 게 이때 눈에 띄어요. |
| childWealth | 용돈을 약속한 대로 쓰면 가족의 믿음이 쌓이고 용돈도 차츰 올라요. 크게 늘지는 않아도 끊기지 않아요. |
| childRelation | 예의 바르게 인사하는 모습에 어른들이 예뻐해요. 친구 사이에서도 약속을 잘 지키는 쪽으로 통해요. |
| childWork | 학교처럼 규칙과 순서가 분명한 곳에서 빛이 나요. 숙제와 준비물을 꼼꼼히 챙겨서 선생님께 좋은 평가를 받아요. |
| childTodo | 받아쓰기나 수영 급수처럼 단계를 밟아 통과하는 경험을 쌓아 두세요. |
| childAvoid | 규칙을 슬쩍 어기고 모른 척하는 일. 이때는 작은 거짓말도 크게 번져요. |

**편관**

| 키 | 문장 |
|---|---|
| childOverview | 맡은 일이 또래보다 많아서 벅찬 날이 있어요. 이 시기를 지나고 나면 웬만한 일에는 의젓하게 해내요. |
| childWealth | 용돈을 받아도 학용품이나 준비물 사는 데 먼저 나가요. 모으기보다 필요한 데 쓰는 때예요. |
| childRelation | 동생이나 친구가 나를 의지하는 일은 늘고 내가 기댈 곳은 적어요. 혼자 참고 넘기는 일이 많아져요. |
| childWork | 당번이나 모둠장처럼 무거운 역할을 맡게 돼요. 이때 해낸 경험이 학년이 올라가도 큰 힘이 돼요. |
| childTodo | 맡은 일을 작게 나눠서 하나씩 끝내세요. 힘들 때는 어른에게 먼저 도와 달라고 말해도 돼요. |
| childAvoid | 맡은 일을 혼자 다 떠안으려는 것. 지금은 도움을 청해야 끝까지 갈 수 있어요. |

**정인**

| 키 | 문장 |
|---|---|
| childOverview | 겉으로는 조용해 보여도 머릿속에는 배운 것이 차곡차곡 쌓여요. 눈에 띄는 성과는 학년이 올라간 뒤에 나와요. |
| childWealth | 용돈이 크게 늘지는 않아요. 쓰는 곳도 적어서 걱정할 일은 별로 없어요. |
| childRelation | 챙겨 주는 어른이 곁에 나타나요. 부탁하면 정말 도와주는 담임 선생님이나 이웃 어른이 이때 생겨요. |
| childWork | 배우고 익히는 데 시간이 가요. 당장 눈에 띄는 성적은 적어도 기초가 단단해져요. |
| childTodo | 책 읽기와 공부 습관에 시간을 쓰세요. 이때 배운 것을 가장 오래 써먹어요. |
| childAvoid | 당장 잘하는 모습을 보이려고 서두르는 일. 이 시기에 들인 노력은 원래 늦게 빛을 봐요. |

**편인**

| 키 | 문장 |
|---|---|
| childOverview | 한 가지에 빠지면 몇 달이고 놓지 못해요. 혼자 있는 시간이 길어서 쓸쓸하다고 느끼는 날도 있어요. |
| childWealth | 좋아하는 것 말고는 쓸 일이 드물어서 용돈이 오래 남아요. 마음에 드는 걸 살 때는 한참 고민해요. |
| childRelation | 함께 노는 친구 수는 줄어도 좋아하는 것이 같은 친구와는 깊이 친해져요. 누가 진짜 단짝인지 보이는 때예요. |
| childWork | 좁고 깊은 분야에 빠져들어요. 곤충이나 우주처럼 남들이 잘 안 파는 주제로 발표하면 눈에 띄어요. |
| childTodo | 깊이 알고 싶은 주제 하나를 정해 책이나 관찰 기록으로 남겨 보세요. 이때 깊이 알아 둔 게 두고두고 쓰여요. |
| childAvoid | 쓸쓸하다고 친구 약속을 계속 거절하는 일. 이 시기에는 생각이 한쪽으로 쏠리기 쉬워요. |

### 번역 지침 (batch 1·3·4)

- 8개 언어: `en`·`ja`·`zh-hans`·`zh-hant`·`th`·`vi`·`id`·`ar`. 한국어 초안의 뜻을 옮긴다. 세뱃돈·급수·저금통·방과후 수업처럼 한국 생활 낱말은 그 언어에서 같은 장면으로 읽히는 말로 바꾼다.
- 같은 파일의 같은 십신 어른 문장(`headline`·`decade`·`overview` 등)을 먼저 읽고 말투·인칭(영어는 "You ...")·문장 길이를 맞춘다. 한국어 문장 수(한두 문장)도 맞춘다.
- `check-locale.mjs` 가 막는 것: 한글 한 글자라도 남으면 안 된다. `{...}` 자리 표시를 새로 만들지 않는다(child 키에는 자리 표시가 없다). 비어 있으면 안 된다. 키 이름과 순서는 한국어 파일과 같게 둔다.
- `buildLuckReport` 의 `headline` 은 `childOverview` 의 첫 문장이다(`firstSentence` 가 `.` 또는 고리점까지 자른다). 각 언어 기존 `overview` 가 문장을 끊는 방식을 그대로 따른다. 태국어는 기존 `overview` 에 마침표가 없어 `headline` 이 문장 전체가 된다. 새 문장도 이 기존 동작과 같게 둔다.
- 건강·의료·투자 조언으로 읽히는 번역을 만들지 않는다. 한국어 초안에 없는 조언을 더하지 않는다.
- 번역 파일은 원어민 검수 전 초안이다. PR 본문에 그렇게 적는다.

### 한국어 문장을 쓰거나 고친 뒤 자가 점검 목록

- 어른 전용어 18개가 없다: 월급·회의·결혼·상사·경력·몸값·연금·이직·부업·가계부·퇴근·직함·자격·사귈·연애·연봉·투자·빚. 부분 문자열로 걸리는 말도 피한다("자격증"·"회의적" 등).
- 걷어낸 표현 15개가 없다: 뜻입니다·로 봅니다·형태예요·형태입니다·타고났습니다·유일한·드문 유형·이 유형·최대의 적·관건·커리어·번아웃·능력치·협상력·다만. "대신"으로 반대편을 달래는 말도 쓰지 않는다.
- 연결어미(다가·는데·지만·면서·어서·아서·니까·고) 뒤에 쉼표가 없다. 쉼표 자체를 쓰지 않는 것이 가장 안전하다.
- 기운·재물·흐름이 주어인 추상 은유가 없고 장면(학교·가족·친구·놀이·숙제)이 있다. 이름 뒤 조사를 고정하지 않는다. 건강·의료·투자 조언으로 읽히는 문장이 없다.
- 같은 화면에 나오는 다른 문장과 똑같지 않다: 한 십신의 `childCopy`(무료)·`life`(초년)·유료 `childOverview` 가 서로 다르다. 기존 검사 「한 화면 안에서 같은 설명을 되풀이하지 않는다」가 `copy` 끼리 같은지 본다.
- 소리 내 읽어 동료에게 말하듯 들리는지 `korean-writing-style.md` §1 로 한 번 훑는다.

### 이 task 가 하지 않는 것

- `lifeChapters` 의 초년 문장, 올해 한 줄, 13세 이상 구간 문장, `docs/` 갱신(`/document-release` 몫), `apps/web` 변경, 연기 테스트(`scripts/smoke.mjs`) 추가.
- 결과 화면을 눈으로 보는 확인은 이 문서의 게이트가 아니다. PR 검수자가 대운 첫 구간 나이가 3~12세처럼 나오는 생일로 결과 화면의 해당 칸과 유료 리포트 첫 카드를 보면 좋다.
