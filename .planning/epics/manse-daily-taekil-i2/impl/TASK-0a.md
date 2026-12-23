<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-23
last-reviewed: 2026-12-23
status: draft
epic-key: manse-daily-taekil-i2
task-id: TASK-0a
input-docs:
  - .planning/epics/manse-daily-taekil-i2/brief.md
  - .planning/epics/manse-daily-taekil-i2/tasks/TASK-0a.md
  - .planning/epics/manse-daily-taekil-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0081 6절 스텁과 화면 라우트 셋, 이벤트 표, 시험 지원 파일

## 판정 요약

- 만드는 것: ADR-0081 6절의 이름과 타입, `/manse`·`/iljin`·`/taekil` 의 빈 화면, 이벤트 여섯의 표, 시험 지원 파일, 아래 확인 표.
- 지금 판정할 것:
  1. `DateToolBirthDraft.place` 는 `나라|도시 아이디|이름|위도|경도|시간대` 를 이은 글이다. ADR 은 꼴을 정하지 않았다. `checkBirthDraft` 가 동기 함수라 도시 아이디만 받으면 좌표를 얻지 못한다.
  2. `DateToolBirthDraft.time` 은 `parseTime` 이 받는 네 자리 `HHmm` 이다.
  3. `@crossfate/engines/date-tools` 가 `DateKey` 타입을 내보낸다. ADR 목록에 없던 이름이다. 화면 쪽 시그니처가 이 타입을 쓴다.
  4. 분석 이벤트가 받는 `tool`·`place`·`purpose` 값을 `events.ts` 에 글자로 적었다. 이벤트 표가 엔진 값을 import 하면 모든 화면 묶음에 엔진이 딸려 온다.
- 남은 위험:
  - 세 주소는 배포되면 빈 화면으로 열린다. 사이트맵과 입구에는 아직 없다. 뒤 task 와 함께 나가야 한다.
  - 영어판이 켜진 곳에서 영어 브라우저나 영어 쿠키로 `/manse` 를 열면 `/en/manse` 로 옮겨져 404 를 본다. `koreanOnlyPath` 가 아직 거짓이고 부르는 곳도 없어서다.
  - 계산 묶음 조각은 gzip 8,921바이트다. 규칙 글이 아직 빈 배열인 스텁 기준이라 뒤 task 가 글을 채우면 커진다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | | |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 부분 충족 · static·unit `aic-gate-verify run` green(설치·관련 시험·typecheck·lint). 전체 시험은 묶음 CI 몫으로 래퍼가 뺐다. `corepack pnpm build` 는 따로 돌려 통과했다<br>V2 충족 · unit `apps/web/test-support/__tests__/adr-0081-exports.test.ts`<br>V3 충족 · unit 같은 파일 「스텁은 결과를 내지 않는다」<br>V4 충족 · static 아래 확인 표. 1번의 gzip 크기는 batch 3 에서 채웠다<br>V5 충족 · static `git diff --name-only` 에 금지 경로 0줄 | rebuild 함. `pickTaekil` 은 선택 인자만 늘어 기존 호출부가 그대로 맞는다(typecheck 통과) | 구현 전에 시험을 먼저 돌려 `Cannot find module` 로 red → 구현 뒤 green | 테스트: `adr-0081-exports.test.ts` ← V2·V3, `adr-0076-exports.test.ts`·`events-epic-20261104.test.ts` ← 표에 더한 값<br>테스트 이름: 제목 대조, 언어 표 시험의 이름을 고침<br>케이스 판단: 표 밖 값이 이벤트에서 걸러지는지와 저장소를 건드리지 않는지를 더했다<br>주석 문체: 직역·의인화 0건 |
| 2 | V2 보강 · unit `apps/web/app/__tests__/date-tool-pages.test.tsx` 로 세 주소가 영어에서 404 인지 본다 | 해당 없음(시험과 주석만 바꿨다) | `/iljin` 의 404 조건을 망가뜨려 그 줄만 red → 되돌려 green | 테스트: `date-tool-pages.test.tsx` ← 한국어 전용 라우트<br>케이스 판단: 영어를 켜고 본다. 꺼진 언어의 404 와 섞이지 않게 하려는 것이다 |
| 3 | V4 충족 · static 검토 지적 F-1 을 고쳤다. `gzip -9 -c apps/web/.next/static/chunks/3ao1svsoshfti.js \| wc -c` 가 8921 을 냈다. 빌드 산출물은 `cee5fbfb` 커밋 뒤에 만든 것이고 `taekilRuleLines` 는 이 조각에만 있다 | 해당 없음(문서만 바꿨다) | 해당 없음(문서만 바꿨다) | 해당 없음(문서만 바꿨다) |

## N. Notes

### 확인 표

기준은 에픽 가지 `ff671a15` 다. 행 번호도 그 커밋 기준이다.

| 번호 | 확인 항목 | 답 | 근거 |
|---|---|---|---|
| 1 | 계산 묶음이 클라이언트 묶음으로 지어지는가. gzip 크기 | 지어진다. 첫 화면 묶음과 따로 떨어진 조각 하나다. 원본 24,461바이트, gzip 8,921바이트다(`gzip -9 -c <조각> \| wc -c`). `server-only` 는 0건이고 내보내기를 좁히지 않았다 | `apps/web/lib/date-tools/load.ts`, 빌드 산출물 `.next/static/chunks/3ao1svsoshfti.js` |
| 2 | `branchTenGod` 과 `computeManseTable` 의 지지 십신이 같은 함수인가 | 다른 함수다. 앞은 `BRANCH_MAIN_STEM` 을 보고 뒤는 `HIDDEN_STEMS` 의 마지막 천간(정기)을 본다. 개인 결과도 `branchTenGod` 을 부르지 않고 `tenGod` 과 `branchPolarity` 로 센다. 값은 같다. 두 표의 정기를 지지 열둘에서 대조했고 모두 같았다. `table.ts:45` 주석은 「자·사·오·해에서 갈린다」 고 적어 지금 코드와 어긋난다. 개인 결과까지 같은 값인지는 인수 시험이 `personalResultBranchTenGods` 로 견준다 | `packages/engines/src/saju/ganzhi.ts:53,74`, `packages/engines/src/manse/table.ts:20`, `packages/engines/src/manse/table.ts:41,46`, `packages/engines/src/saju/index.ts:141` |
| 3 | 시간·곳·성별 칸의 값 꼴과 도시·시차 자료 | 시각은 `HHmm` 을 받아 `HH:mm` 으로 바꾼다. 성별은 `male`·`female` 이다. 곳은 `PlaceFields` 여섯 값이다. 도시는 정적 파일 `/geo/base/<나라>.json` 과 `/geo/<언어>/<나라>.json` 을 받아 고른다. 시차는 `zoneOffsets` 가 브라우저의 `Intl` 로 낸다. 서울·부산 값은 `BIRTH_PLACE_VALUES` 에 있다. `parseDate` 는 1900~2100 밖과 없는 날짜를 모두 null 로 내므로 `checkBirthDraft` 가 부르지 않는다. 해의 한계는 엔진 `readDate` 가 판정한다 | `apps/web/lib/parse.ts:45,64,113`, `apps/web/lib/geo/place.ts:123`, `apps/web/lib/geo/zone.ts:67`, `apps/web/lib/geo/search.ts:40`, `packages/engines/src/manse/types.ts:22` |
| 4 | `koreanOnlyPath` 를 부를 자리 | 두 곳이다. `entryRedirectLocation` 의 `NON_LOCALE_FIRST_SEGMENTS` 검사 옆과 `resolveLocaleRoute` 의 `globalLaunch` 분기 앞이다. 뒤의 것은 언어 쿠키로 옮기는 길도 막아야 한다 | `apps/web/i18n/entry-locale.ts:56`, `apps/web/i18n/locale-route.ts:173` |
| 5 | 규칙 글을 글자나 정규식으로 보는 이전 시험 | 네 파일이다. 단위 시험은 「이사는 …」 꼴의 글을 정규식으로 읽는다. 인수 시험은 `서머타임`·`경도`·`야자시`·`손 없는 날`·`일간` 이 있는지 본다 | `packages/engines/src/manse-texts/__tests__/texts.test.ts:55`, `test/acceptance/manse-daily-taekil/texts.test.ts:47,51,52`, `test/acceptance/manse-daily-taekil/manse.test.ts:171`, `test/acceptance/manse-daily-taekil/taekil.test.ts:134`, 표지는 `test/acceptance/manse-daily-taekil/helpers.ts:198` |
| 6 | `TrackOnFirstView` 를 까닭 버튼과 입구에 쓸 수 있는가 | 까닭 버튼에는 쓸 수 있다. 화면이 클라이언트 컴포넌트라서다. 서버에서 그리는 입구 목록에는 쓸 수 없다. 서버가 만든 요소는 관찰하지 않는다. 입구는 `DateToolEntryTracker` 가 `[data-date-tool-entry]` 를 찾아 본다 | `apps/web/components/analytics/TrackOnFirstView.tsx:7,54` |
| 7 | 개인 결과 고정 기록과 언어 쿠키 | 쿠키는 `cf_locale` 이다. `resultAppServer()` 로 앱을 띄우고 `resultLayoutFixtures()` 로 `{ p1ResultId, p2ResultId, ownerCookie }` 를 얻는다. 주소는 `/result/<아이디>` 와 `/en/result/<아이디>` 다 | `apps/web/i18n/locale-route.ts:69`, `apps/web/test-support/result-app-server.ts:98,138`, `apps/web/scripts/qa/seed-fixtures.ts:32` |

### 뒤 작업에 넘기는 것

- `listPublicPages` 항목 셋을 여기서 더하지 않았다. 종류만 있어도 관련 단위 시험이 통과했다.
- 스텁이 실제 값을 내면 `adr-0081-exports.test.ts` 의 「스텁은 결과를 내지 않는다」 묶음이 실패한다. 구현한 PR 이 그 줄을 실제 값으로 바꾼다.
- `apps/web/lib/parse.ts` 는 엔진 루트를 import 한다. 화면이 직접 부르면 첫 묶음이 커진다.
- `DateToolScreen` 의 폼에는 `method` 가 없다. `name` 붙은 칸을 넣으면 스크립트가 붙기 전 제출이 GET 으로 나가 생년월일이 주소에 실린다. 화면을 구현하는 PR 이 이 길을 막는다.
- `toBirthInput` 은 `checkBirthDraft` 를 구현하기 전까지 던진다. 인수 시험은 화면 단언을 먼저 하고 그 뒤에 부른다.
- `packages/engines/src/manse/table.ts:45` 주석을 지금 코드에 맞게 고친다.
