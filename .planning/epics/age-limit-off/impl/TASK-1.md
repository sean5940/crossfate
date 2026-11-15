<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-16
last-reviewed: 2026-11-16
status: draft
epic-key: age-limit-off
task-id: TASK-1
input-docs:
  - .planning/epics/age-limit-off/brief.md
  - .planning/epics/age-limit-off/tasks/TASK-1.md
  - .planning/epics/age-limit-off/context/TASK-1.md
  - .planning/epics/age-limit-off/context/TASK-0a.md
  - .planning/epics/age-limit-off/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 생년월일을 받는 세 서버 경로가 `checkBirthAge` 하나로 거절을 가르게 하고 안내·폼·연기 시험·GA4 나이 키 가드를 맞춘다

## 판정 요약

- 만드는 것: TASK-0a 스텁 다섯(`age.ts`·`age-gate-config.ts`·`age-gate-source.ts`·`check.ts`·`notice.ts`)을 채운다. 개인·궁합(`birth-submit.ts#readForm`)과 그룹(`result-creator.ts#parseJoinInput`)의 만 14세 비교는 `checkBirthAge` 호출로 바꾼다. 거절 안내 요소(`p#birth-error`)는 나이 거절일 때만 `ux.age_limit_off.01.under_age_notice` 와 `role="alert"` 를 갖는다. 영어판 안내 틀 `errors.underAgeMin` 은 아홉 `ui.json` 에 더한다. 연기 시험은 영어판 13세 거절 단계로 바꾸고 GA4 나이 키 금지 시험을 더한다. 파일은 수정 25개와 신규 4개다.
- 지금 판정할 것(아래 여섯은 task·ADR 원문과 다르게 가거나 원문이 비워 둔 곳을 이 문서가 정한 것이다):
  1. **`import "server-only"` 두 줄을 뺀다**(`check.ts`·`age-gate-source.ts`). ADR-0036 6절과 TASK-0a 스텁은 두 파일 첫 줄에 이 import 를 두었다. 그런데 `birth-submit.ts` 가 이 둘을 import 하면 `server-only` 가 import 시점에 던진다(`node_modules/server-only` 의 `default` 가 `index.js` 이고 그 파일이 `throw` 한다). `birth-submit.test.ts` 와 `birth-submit-start.test.ts` 는 이 import 를 대체하지 않아서 단언을 보기 전에 빨개진다. ADR 2.4 대로 준비 줄을 더하면 V2 의 「출력이 비어 있다」 와 부딪힌다. 줄을 빼면 V2 도 ADR 2.4 의 「단언 무변경」 도 지켜진다. `smoke-marker-source.ts` 도 같은 이유로 `server-only` 를 안 가져온다(그 파일 머리 주석). 대가는 이 둘을 클라이언트에서 불러도 빌드가 막히지 않는 것이다(5절 리스크 1).
  2. **폼이 나이 거절을 아는 방법은 「서버가 넘긴 안내 글과 `state.error` 견주기」 로 고른다.** 근거는 넷이다. (a) 클라이언트 문구(`ClientMessages`)에는 `errors` 가 없어 `underAgeMin` 틀을 못 읽는다. 넣으면 모든 페이지 payload 가 늘어난다. (b) `minAge` 로 `isUnderMinAge` 를 다시 보려면 입력 날짜를 양력 `YYYY-MM-DD` 로 풀어야 한다. 음력 변환은 서버 `parseBirthFields` 안에 있어서 칸 글자를 그대로 쓰면 음력 입력이 틀리게 판정된다. 브라우저 시계는 KST 도 아니다. (c) 판정의 정본은 서버라는 ADR 2.3 과 맞는다. (d) `FormState` 와 서버 오류 코드를 안 바꾼다. 그래서 폼 prop 은 `minAge` 가 아니라 **`underAgeNotice?: string`** 이다. 페이지가 `minAgeFor` 로 기준 나이를 얻고 `underAgeNoticeText` 로 글을 만들어 넘긴다. ADR 2.3 이 폼 prop 으로 적은 `minAge` 와 다르다. 청사진이 방법 선택을 워커에게 맡겼고 `minAge` 만 받는 폼은 쓸 데가 없다.
  3. **미래 생년월일(0a 미결 사안)은 기준 나이 없음에서도 `badDate` 로 거절한다.** 지금 이 거절은 `checkAge` 가 나이 음수에서 `underAge` 를 내는 부수 효과일 뿐이다. 한국어판이 기준 나이 없음이 되면 사라진다. `BirthAgeCheck` 타입은 ADR 고정이라 안 바꾼다. 대신 `age.ts` 에 `isFutureBirthDate(birthDate, at)`(`ageOnKst < 0`)을 더하고 `readForm` 과 `parseJoinInput` 이 `checkBirthAge` 다음에 부른다. 숫자 기준(영어 13, 되돌린 14)에서는 미래 날짜가 지금처럼 나이 안내로 걸린다(되돌린 판은 글자까지 같다). 기준 나이 없음에서만 `badDate` 가 된다. brief 4.1 의 「미래 날짜를 막는 지금 검증은 그대로」 를 지킨 선택이다.
  4. **`JoinForm.tsx` 와 그룹 참여 페이지는 고치지 않는다.** task 2절 추정 목록에는 있다. 그러나 같은 절이 「그룹 참여 폼에 나이 안내를 새로 보이기」 를 제외했고 그룹 폼은 `minAge` 를 쓸 곳이 없다. 페이지는 이미 `headers()` 를 불러 요청 때 렌더다(0a (차)). 그룹 거절은 `invalid_input` 그대로다.
  5. **다른 일곱 언어 `ui.json` 의 `underAgeMin` 은 영어 틀을 그대로 둔다.** 메시지 타입이 한국어 `ui.json` 모양이라 아홉 파일에 같은 키가 있어야 `typecheck` 가 통과한다. 그 일곱 판은 `LEGACY_MIN_AGE` 라 `underAge` 가 나가고 이 키는 화면에 안 나온다. PR 본문에 적는다.
  6. **`LEGACY_MIN_AGE` 선언 글자를 `export const LEGACY_MIN_AGE: 14 = 14;` 로 바꾼다.** V3 의 `git grep -n "MIN_AGE = 14" -- apps/web` 는 부분 문자열 검색이라 0a 가 둔 `export const LEGACY_MIN_AGE = 14;`(`age-gate-config.ts:24`)도 잡는다. 그대로면 출력이 비지 않는다. 값은 같고 타입만 리터럴 14 로 좁아진다. 이 상수를 쓰는 곳은 이 파일뿐이다.
- 남은 위험: (1) 그룹 참여 거절의 안내가 나이를 말하지 않는다. 그대로 두고 PR 본문 「남은 위험」 에 적는다. (2) 폼 페이지 응답 지연은 없을 것이다. 세 페이지가 이미 요청 때 렌더라서다. 다만 `build` 의 라우트 표로 `ƒ` 인지 확인한다. (3) 운영 시크릿이 `process.env` 로 읽히는지는 로컬에서 못 본다. `OWNER_SECRET` 이 같은 길로 읽혀 와서(`lib/ownership.ts:30`) 같다고 보지만 운영 값 반영은 사람이 배포 뒤에 확인한다. (4) 연기 시험 실행(dev 서버, 영어판을 켠 서버)은 V4 원문대로 사람 몫이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| ADR-0036 6절 스텁의 `import "server-only"` 를 뺀 것(판정 1)이 ADR 2.4 의 「준비 줄만 더한다」 와 부딪힌다. 이 문서는 V2 의 「출력이 비어 있다」 를 지키는 쪽으로 풀었다 | S3 설계 소유자(ADR-0036) | 줄 제거를 승인한다. 승인하지 않으면 `birth-submit.test.ts` 와 `birth-submit-start.test.ts` 에 `vi.mock("@/node_modules/server-only/index.js", () => ({}))` 한 줄씩 더하고 V2 원문의 「출력이 비어 있다」 를 「단언 줄 변경 0」 으로 고친다 |

## 1. 가정·전제

- A1: 새 화면과 컨테이너를 만들지 않는다. UXDR-0029 대로 화면 변화는 거절 안내 요소의 Key·역할과 영어 안내 글뿐이다. 오류 요소의 자리와 클래스는 그대로다(`BirthForm.tsx:277-285`). 새 띠 칸·배지·아이콘이 없다. 거절은 같은 화면에 머물며 `useActionState` 상태만 갱신하므로 모달·라우트 대안은 해당이 없다.
- A2: 기준 나이는 요청마다 읽는다. `getAgeGateConfig()` 는 호출할 때 `ageGateConfigFrom(process.env)` 를 돈다. 모듈 최상위에서 읽거나 값을 캐시하면 TC-003 (3) 의 `vi.stubEnv` 가 안 먹는다. 틀린 값은 `console.error('age_gate_invalid AGE_GATE_<KO|EN>')` 한 줄이고 값은 남기지 않는다. 한 요청에서 페이지와 액션이 각각 읽으면 줄이 둘 나올 수 있다.
- A3: `parseMinAge` 는 글자를 그대로 본다(공백 제거·대소문자 접기 없음). `undefined` 와 `''` 는 `'default'`, `'off'` 는 `null`, `1`~`19` 의 십진 정수 글자만 숫자다. 그 밖(`'0'`·`'20'`·`'abc'`·`'13.5'`·`' 13'`·`'Off'`)은 `{ value: 14, invalid: true }` 다. 오타가 제한을 푸는 쪽이 아니라 14 로 떨어지는 쪽이다(ADR 2.2).
- A4: `minAgeFor` 와 `checkBirthAge` 의 `locale` 인자를 `AppLocale` 에서 `string` 으로 넓힌다. ko·en 밖 언어판은 `LEGACY_MIN_AGE` 인데 `readLocale` 이 돌려주는 값은 아홉 언어 중 하나다. 호출부가 `asAppLocale` 로 한 번 더 거르면 「밖은 14」 규칙이 두 곳에 퍼진다. `AppLocale` 은 `string` 에 들어가므로 0d·TASK-2 의 호출은 그대로 컴파일된다.
- A5: `birthDateInputBounds(minAge, todayKst)` 는 `min = '1900-01-01'`(서버 연도 하한, `parse.ts:49`)이다. `max` 는 `minAge === null` 이면 `todayKst` 이고 숫자 N 이면 오늘에서 N 년을 뺀 날짜다. 2월 29일에서 N 년 전이 평년이면 2월 28일을 쓴다(그 사람은 3월 1일에 한 살 오르는 규칙 `FEB29_BIRTHDAY`). 폼 날짜 칸이 `type="text"` 라 이 값을 쓸 자리는 없다(0a (다)). 값만 내고 단위 시험이 지킨다. 「N 이 14 일 때 이 에픽 전 값」 은 이 에픽 전 폼에 범위가 없어 견줄 값이 없다. 위 규칙이 그 자리를 정한다.
- A6: `checkBirthAge` 의 판정 순서는 (1) `minAgeFor` (2) `null` 이면 `ok` (3) `ageOnKst(birthDate, at) < minAge` 면 `under_age` 다. `at` 은 서버 시각(`new Date()`)이고 KST 날짜로 센다. 거절 지점은 `new Date()` 를 한 번만 만들어 `checkBirthAge` 와 `isFutureBirthDate` 에 같이 넘긴다.
- A7: 서버 거절 문구는 `underAgeNoticeText(minAge, getMessages(locale).ui.errors)` 다. `minAge === 14` 면 `errors.underAge` 그대로다(글자까지 이 에픽 전). 그 밖이면 `underAgeMin` 의 `{minAge}` 자리에 숫자를 넣는다(`replaceAll`, 외부 import 없음). ko 틀은 `만 {minAge}세 이상만 결과를 볼 수 있어요. 생년월일을 다시 확인해 주세요.` 이고 en 틀은 `Readings are only available for people aged {minAge} or older. Please check the date of birth.` 다(brief 4.1 보이는 문구 절).
- A8: 한국어판 입력·결과 화면의 만 14세 미만·법정대리인 동의 문장 삭제는 할 일이 없다. 0a 밖2 가 `i18n/ko` 와 `en` 에서 나이 제한 문장이 `errors.underAge` 하나뿐이라고 확인했다. 이 문서를 쓰며 다시 봤다. `ko/ui.json` 의 「법정대리인」 은 결제 취소 문장(`paywall.minorsNote:254`, TASK-2 몫)뿐이다. 「만 14」·「14세」 는 `components` 아래 비시험 파일에 0건이다.
- A9: 제출 뒤 이동 주소에 생년월일이 없다(0a (차)). 개인은 `/result/<id>`(시작 표시가 있으면 `?start=` 가 붙는다)이고 궁합은 `/match/<id>` 다. 그래서 GA4 쪽 이동 변경은 없다. `ageSignalParamKeys` 가드와 TC-005 가 막는다.

## 2. 영향 파일

경로는 모두 이 worktree 에서 Read·Grep 으로 실재를 확인했다. 출처는 task 2절과 0a 확인 기록을 읽고 파일을 열어 정한 것이라 `read` 다. graphify 는 worktree 에 `graph.json` 이 없어 못 썼고 아홉 `ui.json` 모양 점검은 `qmd` 도 같이 썼다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/age-gate/age.ts` | 수정 | `birthDateInputBounds` 를 채우고(A5) `isFutureBirthDate` 를 더한다. `ageOnKst`·`isUnderMinAge`·상수 본문은 그대로 | read |
| `apps/web/server/age-gate/age-gate-config.ts` | 수정 | `parseMinAge`·`ageGateConfigFrom`·`minAgeFor` 를 채운다(A3·A4). `LEGACY_MIN_AGE` 선언 글자를 바꾼다(판정 6) | read |
| `apps/web/server/age-gate/age-gate-source.ts` | 수정 | `getAgeGateConfig` 가 `process.env` 를 요청마다 읽고 틀린 값마다 한 줄 남긴다. `server-only` 줄을 뺀다(판정 1) | read |
| `apps/web/server/age-gate/check.ts` | 수정 | `checkBirthAge` 를 채운다(A6). `server-only` 줄을 뺀다. `AGE_GATE_CHECKPOINTS` 값은 그대로 | read |
| `apps/web/server/age-gate/notice.ts` | 수정 | `underAgeNoticeText` 를 채운다(A7) | read |
| `apps/web/server/age-gate/__tests__/age-gate.test.ts` | 수정 | 이름 넷(`age gate config parse`·`age gate invalid falls back to 14`·`under age notice keeps legacy text at 14`·`birth date bounds max today when off`)과 `checkBirthAge`·`isFutureBirthDate` 시험을 더한다. 0a 의 세 `it` 은 안 건드린다 | read |
| `apps/web/i18n/ko/ui.json` | 수정 | `errors.underAgeMin` 한국어 틀(`errors.underAge`, `:379` 다음 줄) | read |
| `apps/web/i18n/en/ui.json` | 수정 | `errors.underAgeMin` 영어 틀 | read |
| `apps/web/i18n/ja/ui.json` `apps/web/i18n/zh-hant/ui.json` `apps/web/i18n/zh-hans/ui.json` `apps/web/i18n/th/ui.json` `apps/web/i18n/vi/ui.json` `apps/web/i18n/id/ui.json` `apps/web/i18n/ar/ui.json` | 수정(일곱 파일) | 타입이 한국어 모양을 따라 같은 키가 있어야 한다. 영어 틀을 둔다(판정 5). 일곱 판은 화면에 안 나온다 | read, qmd |
| `apps/web/lib/parse.ts` | 수정 | `MIN_AGE` 와 숫자 14 비교를 지운다. `checkAge(date, today)` 는 export 를 남겨 `isUnderMinAge(date, LEGACY_MIN_AGE, today) ? "underAge" : null` 로 판정한다. 서버 경로는 이 함수를 안 부른다 | read |
| `apps/web/lib/birth-submit.ts` | 수정 | `readForm` 이 `checkBirthAge` 다음 `isFutureBirthDate` 순으로 거른다. 나이 거절이면 `minAge` 를 싣는다. `submitReading` 과 `submitMatch` 가 그 `minAge` 로 `underAgeNoticeText` 를 만든다 | read |
| `apps/web/server/groups/result-creator.ts` | 수정 | `parseJoinInput` 이 `checkAge` 대신 `checkBirthAge` 와 `isFutureBirthDate` 를 부른다. 거절이면 `null`. 안의 `checkAge` 설명 주석도 맞춘다 | read |
| `apps/web/lib/__tests__/birth-age-submit.test.ts` | 신규 | `readForm`·`submitReading`·`submitMatch` 의 스위치별 거절·통과·문구·미래 날짜 | read |
| `apps/web/server/age-gate/__tests__/join-age.test.ts` | 신규 | `parseJoinInput` 의 스위치별 거절·통과. `server/groups/__tests__` 는 V2 diff 대상이라 시험을 거기 두지 않는다 | read |
| `apps/web/components/BirthForm.tsx` | 수정 | ADR-0036 2.2 대로 prop `minAge?: number \| null` 을 받고(날짜 칸 범위 `birthDateInputBounds(minAge, 오늘 KST)` 에 쓴다) 페이지가 서버에서 계산한 안내 글 prop `underAgeNotice?: string` 도 함께 받는다(메인 세션 수정: ADR 의 `minAge` prop 을 빼지 않으려고 둘 다 둔다). `minAge !== null && state.error === underAgeNotice` 일 때만 오류 요소에 `AGE_LIMIT_OFF_UX_KEYS.underAgeNotice` 와 `role="alert"` 를 단다(판정 2) | read |
| `apps/web/app/[locale]/birth/page.tsx` | 수정 | `minAgeFor(locale, getAgeGateConfig())` 로 기준 나이를 읽어 `underAgeNotice` 를 폼에 넘긴다 | read |
| `apps/web/app/[locale]/invite/[id]/page.tsx` | 수정 | 같은 prop. 오류 Key `partner_error` 는 나이 거절일 때만 새 Key 로 바뀐다 | read |
| `apps/web/components/__tests__/birth-form-age-notice.test.tsx` | 신규 | 나이 거절일 때만 Key·`role="alert"`·`aria-invalid` 가 붙는지(화면 동작 판정) | read |
| `scripts/smoke.mjs` | 수정 | 한국어 `20150101` 거절 단계(`:463-468`)를 영어판 13번째 생일 하루 전 단계로 바꾼다. `BASE` 는 `globalArgs.base` 로 읽는다 | read |
| `scripts/smoke-lib.mjs` | 수정 | `parseSmokeArgs` 가 `--age-gate-en <off\|N>` 을 읽는다. 거절 시험 생년월일 계산 함수를 더한다 | read |
| `scripts/smoke-lib.test.mjs` | 수정 | 새 인자·계산 단언을 더한다. 지운 줄 0(V4) | read |
| `apps/web/lib/analytics/age-signal.ts` | 수정 | `ageSignalParamKeys` 를 토큰 경계로 채운다. `AGE_SIGNAL_PARAM_DENYLIST` 값은 그대로 | read |
| `apps/web/lib/analytics/__tests__/age-signal.test.ts` | 신규 | `analytics params carry no age key` | read |

**손대지 말 것**: `apps/web/components/fortune-calendar/JoinForm.tsx` 와 `apps/web/app/[locale]/group/[id]/join/page.tsx`(판정 4). `apps/web/app/actions.ts`(`createReading`·`createMatch` 는 `submitReading`·`submitMatch` 를 그대로 부른다). `AGE_GATE_CHECKPOINTS` 상수 값과 `ux-key.ts`. `ageOnKst`·`isUnderMinAge` 본문. `apps/web/lib/__tests__/parse.test.ts`·`birth-submit.test.ts`·`birth-submit-start.test.ts` 와 `apps/web/server/groups/__tests__/**`(V2). `test/acceptance/**`·`integration_test/acceptance/**` 와 골든(TASK-0d, QA 소유). `ClientMessages`·`pickClientMessages`(판정 2 의 (a)). `wrangler.jsonc` 의 `vars`·`ultra.config.json`·CI workflow. `ANALYTICS_EVENT_PARAMS`·이벤트 정의. 약관·처리방침·결제 화면·판정 집계(TASK-2).

## 3. Commit 로드맵

순서 이유: 아홉 `ui.json` 이 먼저 있어야 `underAgeNoticeText` 가 타입을 지난다(B1). 순수 함수가 있어야 거절 지점이 부른다(B2). 거절 문구가 서버에서 나가야 폼이 견준다(B3). batch 마다 시험을 먼저 쓰고 스텁이 돌려주는 값으로 빨간불을 본 뒤에 채운다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 순수 판정·설정·안내 문구(어느 서버 경로에도 아직 잇지 않는다) | `server/age-gate/age.ts` `age-gate-config.ts` `age-gate-source.ts` `check.ts` `notice.ts` `__tests__/age-gate.test.ts` `i18n/{ko,en,ja,zh-hant,zh-hans,th,vi,id,ar}/ui.json` | 커밋 메시지 `feat(age-limit-off): 언어판별 기준 나이 설정과 거절 판정·안내 문구를 채운다`. 시험을 먼저 쓰고 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/age-limit-off --only apps/web/server/age-gate/__tests__/age-gate.test.ts` 로 빨간불을 본다. 채운 뒤 같은 명령이 green 이고 건너뜀 0 이다. 결함 종류 셋(경계값·판정 순서·null 빈값)을 새로 쓰므로 시험 파일이 같은 batch 에 있다. 끝에 전체 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/age-limit-off` 를 돌린다(typecheck 가 아홉 파일의 키 동등을 본다) |
| 2 | 생년월일을 받는 세 서버 경로가 `checkBirthAge` 만 부른다 | `lib/parse.ts` `lib/birth-submit.ts` `server/groups/result-creator.ts` `lib/__tests__/birth-age-submit.test.ts` `server/age-gate/__tests__/join-age.test.ts` | 커밋 메시지 `feat(age-limit-off): 생년월일을 받는 세 서버 경로가 checkBirthAge 만 부르게 한다`. 두 시험을 먼저 쓰고 `--only` 로 각각 빨간불(기본값에서 아직 만 14세 미만을 거절한다)을 본다. green 뒤 `--only apps/web/lib/__tests__/parse.test.ts` 와 `--only apps/web/lib/__tests__/birth-submit.test.ts` 와 `--only apps/web/lib/__tests__/birth-submit-start.test.ts` 와 `--only apps/web/server/groups/__tests__/result-creator.test.ts` 와 `--only apps/web/server/groups/__tests__/group-actions-join.test.ts` 가 파일을 안 고친 채 green 이다. `corepack pnpm test integration_test/acceptance/age-limit-off test/acceptance/age-limit-off -t "TC-age-limit-off-00[15]"` 가 green 이다. `git diff --stat origin/epic/age-limit-off -- apps/web/lib/__tests__/parse.test.ts apps/web/lib/__tests__/birth-submit.test.ts apps/web/server/groups/__tests__` 가 빈 출력이다 |
| 3 | 나이 거절 안내 요소의 Key·역할과 폼 페이지의 안내 글 | `components/BirthForm.tsx` `app/[locale]/birth/page.tsx` `app/[locale]/invite/[id]/page.tsx` `components/__tests__/birth-form-age-notice.test.tsx` | 커밋 메시지 `feat(age-limit-off): 나이 거절 안내 요소에 Key 와 alert 를 달고 폼 페이지가 안내 글을 넘긴다`. 시험을 먼저 쓰고 `--only apps/web/components/__tests__/birth-form-age-notice.test.tsx` 로 빨간불(Key 없음)을 본다. green 뒤 `corepack pnpm test integration_test/acceptance/age-limit-off test/acceptance/age-limit-off -t "TC-age-limit-off-00[23]"` 가 green 이다. 화면 동작 판정(조건부 Key·role)이라 시험 파일이 같은 batch 에 있다. 끝에 전체 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/age-limit-off` 를 돌리고 `build` 출력의 라우트 표에서 `/[locale]/birth` 와 `/[locale]/invite/[id]` 가 요청 때 렌더(`ƒ`)인지 본다 |
| 4 | 연기 시험의 영어판 13세 거절 단계와 GA4 나이 키 가드 | `scripts/smoke.mjs` `scripts/smoke-lib.mjs` `scripts/smoke-lib.test.mjs` `lib/analytics/age-signal.ts` `lib/analytics/__tests__/age-signal.test.ts` | 커밋 메시지 `feat(age-limit-off): 연기 시험을 영어판 13세 거절 단계로 바꾸고 GA4 나이 키 금지 시험을 더한다`. 두 시험을 먼저 쓰고 `corepack pnpm test scripts` 와 `--only apps/web/lib/analytics/__tests__/age-signal.test.ts` 로 빨간불을 본다. green 뒤 `node --check scripts/smoke.mjs` 와 `corepack pnpm test scripts` 가 통과한다. `git diff origin/epic/age-limit-off -- scripts/smoke-lib.test.mjs` 에 `-` 로 시작하는 단언 줄이 0 이다. 끝에 전체 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/age-limit-off` 와 `corepack pnpm test integration_test/acceptance/age-limit-off test/acceptance/age-limit-off` 를 돌린다 |

분할 예외: B1 은 파일이 15개다. 아홉 `ui.json` 은 한국어 모양이 타입의 기준이라 한 파일만 더하면 `typecheck` 가 깨진다. 그래서 쪼갤 수 없고 아홉 줄 추가뿐이다. 나머지는 아직 어느 경로도 안 부르는 순수 파일이라 되돌리기는 파일 되돌림으로 끝난다. 워커가 B1 이 200줄을 넘기면 `age`·`config`·`source`·`check` 와 시험(B1a), `notice` 와 `ui.json` 아홉과 시험(B1b)으로 나눈다. B4 는 연기 시험과 GA4 가드가 둘 다 제품 동작을 안 바꾸는 검증 도구라 한 commit 으로 묶었다. 200줄을 넘기면 둘로 나눈다.

**batch 별 구현 메모**(심볼 단위)

- B1 `age.ts`: `birthDateInputBounds` 는 A5 규칙이고 `isFutureBirthDate(birthDate, at) = ageOnKst(birthDate, at) < 0` 이다. `age-gate-config.ts`: `parseMinAge` 는 정규식 `^(?:[1-9]|1[0-9])$` 로 1~19 만 숫자로 받는다(`MIN_AGE_RANGE` 와 같은 값). `ageGateConfigFrom(env)` 는 ko·en 마다 `AGE_GATE_ENV_NAMES` 키로 읽는다. `'default'` 면 `AGE_GATE_DEFAULTS` 를 쓰고 틀리면 14 를 쓰며 `invalid` 에 이름을 모은다. `minAgeFor('ko'|'en')` 은 설정을 돌려주고 그 밖은 `LEGACY_MIN_AGE` 다. `age-gate-source.ts`: `ageGateConfigFrom(process.env)` 를 부른 뒤 `invalid` 마다 `console.error` 한다. `check.ts`: `checkBirthAge(input, config = getAgeGateConfig())`. `notice.ts`: 14 면 `messages.underAge`, 아니면 `messages.underAgeMin.replaceAll("{minAge}", String(minAge))`.
- B1 시험 이름 넷은 V2 원문 그대로이고 값은 아래다. `age gate config parse`: `undefined`·`''` 는 default, `'off'` 는 null, `'1'`·`'13'`·`'14'`·`'19'` 는 숫자. `ageGateConfigFrom({AGE_GATE_EN:'off'})` 는 `{ko:null,en:null}`, 빈 env 는 `{ko:null,en:13}`, `minAgeFor('ja', {ko:null,en:null})` 은 14. `age gate invalid falls back to 14`: `'0'`·`'20'`·`'abc'`·`'13.5'`·`' 13'`·`'Off'` 는 14 와 invalid. `getAgeGateConfig()` 가 `vi.stubEnv` 로 바꾼 값을 같은 프로세스에서 다시 읽는다(요청마다 읽기). `console.error` 가 정확히 `age_gate_invalid AGE_GATE_KO` 한 줄이고 틀린 값 글자는 로그에 없다. `under age notice keeps legacy text at 14`: `underAgeNoticeText(14, ko/en 실제 errors)` 가 `underAge` 와 글자까지 같다. `(13, en)` 은 brief 문구와 같고 `14` 가 없다. `(16, ko)` 는 한국어 틀이다. `birth date bounds max today when off`: A5 의 값 넷(null·13·14·2월 29일). 더하는 시험은 `checkBirthAge`(ko null 이면 ok. ko 14 에서 `2012-11-21` 은 거절이고 `2012-11-20` 은 통과. en 기본값 13 에서 `2013-11-21` 은 거절이고 `2013-11-20` 은 통과. ja 는 설정과 무관하게 14)와 `isFutureBirthDate`(오늘 false·내일 true·KST 00:30 경계)다.
- B2 `birth-submit.ts`: `readForm` 반환 타입을 `ParseResult | { ok: false; error: "underAge"; minAge: number }` 로 넓힌다(`FormState`·`SubmitResult` 는 안 바꾼다). `parseForm` 뒤에 `const at = new Date()` 를 만든다. `checkBirthAge({ birthDate: parsed.input.date, locale, at })` 가 거절이면 `{ ok:false, error:"underAge", minAge }` 를 낸다. 아니고 `isFutureBirthDate(parsed.input.date, at)` 면 `{ ok:false, error:"badDate" }` 를 낸다. 오류 문구는 도우미 하나가 만든다(`minAge` 가 있으면 `underAgeNoticeText`, 없으면 `errors[parsed.error]`). `submitReading` 과 `submitMatch` 가 같이 쓴다. 날짜는 음력 변환이 끝난 양력 `parsed.input.date` 다. `result-creator.ts`: `parseJoinInput` 이 같은 순서로 `checkBirthAge`(locale 은 `isEnabledLocale(locale) ? locale : DEFAULT_LOCALE`)와 `isFutureBirthDate` 를 불러 거절이면 `null` 을 낸다. `parse.ts`: `MIN_AGE` export 를 지운다(남은 참조 0, Grep 으로 확인).
- B2 시험: `birth-age-submit.test.ts` 의 대체는 `@/server/smoke-marker/smoke-marker-source`·`../ownership`·`../store` 셋뿐이다(`birth-submit.test.ts` 와 같은 틀). 환경 값은 `vi.stubEnv`, 시각은 `vi.useFakeTimers({ toFake: ['Date'] })` 로 둔다. 단언은 기본값에서 ko `2012-11-21` 이 결과가 되는 것, en 같은 날도 결과가 되는 것(en 은 만 14세), en `2013-11-21` 이 13 안내와 `errorField:'date'` 로 거절되고 저장 호출이 0 인 것, `AGE_GATE_*=14` 에서 ko·en 모두 `2012-11-21` 이 `underAge` 글자 그대로 거절되는 것, ko 기본값에서 `2999-01-01`(parseDate 거절)과 내일 날짜가 `badDate` 인 것, ko `AGE_GATE_KO=14` 에서 내일 날짜가 `underAge` 인 것이다. `join-age.test.ts` 는 `result-creator.test.ts` 와 같은 대체 셋(`@/node_modules/server-only/index.js`·`@/lib/store`·smoke-marker-source·`on-result-deleted`)으로 같은 단언을 `parseJoinInput` 에 한다.
- B3 `BirthForm.tsx`: prop 에 `underAgeNotice?: string` 을 더한다. `const isUnderAge = underAgeNotice !== undefined && state.error === underAgeNotice;`, `data-ux-key={isUnderAge ? AGE_LIMIT_OFF_UX_KEYS.underAgeNotice : uxKeys?.error}`, `role={isUnderAge || uxKeys?.error ? "alert" : undefined}` 로 둔다. `AGE_LIMIT_OFF_UX_KEYS` 는 순수 파일 `@/server/age-gate/ux-key` 에서 가져온다. 날짜 칸 `aria-invalid`·`id`·클래스·자리는 그대로다(이미 `state.errorField === "date"`). 두 페이지는 `const minAge = minAgeFor(locale, getAgeGateConfig())` 와 `underAgeNotice={minAge === null ? undefined : underAgeNoticeText(minAge, ui.errors)}` 를 쓴다. 시험은 `I18nProvider` 로 감싸고 `action` 을 주입해 `waitFor` 로 `#birth-error` 를 본다. (a) 나이 글과 같은 오류면 Key 는 `01.under_age_notice` 이고 `role="alert"` 이며 날짜 칸이 `aria-invalid="true"` 다. (b) `uxKeys.error=partner_error` 폼에서도 나이 글이면 새 Key 로 바뀌고 다른 오류면 `partner_error` 가 남는다. (c) `underAgeNotice` 가 없으면 같은 글이어도 새 Key 가 안 붙는다. (d) 개인 폼의 다른 오류(`badDate`)는 Key 도 role 도 없다. 대체는 0개다.
- B4 `smoke-lib.mjs`: `parseSmokeArgs` 가 `--age-gate-en` 쌍을 먼저 떼어 값이 `off` 나 1~19 정수 글자인지 검사한다(틀리면 `{ error }`). 남은 낱말로 지금 규칙(위치 하나면 legacy)을 돈다. 결과 객체에는 인자를 줬을 때만 `ageGateEn` 키를 둔다. 그래야 기존 `toEqual({ mode: "legacy", base })` 단언이 그대로 선다. 새 함수 `underAgeProbeBirthDate(now)` 는 KST 오늘+1일에서 13년을 뺀 `YYYYMMDD` 를 낸다(13번째 생일이 내일인 사람이고 픽스처 `B12e` 와 같은 꼴이다. 달력에 없는 날은 `Date.UTC` 가 다음 날로 민다). `smoke.mjs` 단계는 같은 브라우저 문맥의 새 페이지로 `${BASE}/en/birth` 를 열어 그 날짜를 넣고 제출한다. `[data-ux-key="ux.age_limit_off.01.under_age_notice"]` 가 보이는지와 글에 기준 숫자(`--age-gate-en` 값이고 없으면 13)가 있는지를 본다. `--age-gate-en off` 나 13 미만 숫자(그 날짜가 거절되지 않는다)면 `skip(...)` 이다. `/en/birth` 가 404 면 영어판이 꺼진 서버라 `skip(...)` 으로 사유를 남긴다(AGENTS.md 「개발 서버에서는 `/en` 이 404」). 이 두 사유는 ADR 2.4 의 `off` 건너뜀을 넓힌 것이다. 새 페이지를 쓰는 까닭은 이어지는 한국어 흐름이 `/birth` 의 입력 칸 상태를 이어 쓰기 때문이다. `age-signal.ts`: 키를 `_`·`-` 로 쪼개 소문자 토큰 열로 만든다. 금지 낱말의 토큰 열이 연속으로 들어 있을 때만 걸린다(`age`·`under_age` 는 걸리고 `page_url`·`stage` 는 안 걸린다. 0a 리스크 5). 반환은 `"<이벤트>.<키>"` 목록이다. 시험은 실제 `ANALYTICS_EVENT_PARAMS` 와 `Object.keys(ANALYTICS_PARAM_VALUES)` 가 `[]` 인지 보고 대조군으로 `{ x: ["birth_year", "min_age", "age", "page_title"] }` 가 앞 셋만 내는지 본다.

## 4. 검증 매핑

TC-003 은 oracle 이 golden 이지만 게이트 값 다섯에는 없다. 자식 vitest 와 실제 sqlite 로 돌아가므로 `integration` 으로 적는다. 아래 「사람이 눈으로 확인할 것」 칸은 task 원문 그대로다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | integration | `integration_test/acceptance/age-limit-off/task1-gate.test.ts`(TC-001): 기본값에서 ko `B0`·`B13k`·`B14`·`BT` 개인 결과와 궁합과 그룹 참여가 결과가 되고 입력·결과 화면에 나이 글이 0 | V1: `corepack pnpm test test/acceptance/age-limit-off integration_test/acceptance/age-limit-off -t "TC-age-limit-off-00[1235]"` 에서 TC-age-limit-off-001·002·003·005 가 통과하고 건너뜀이 0 이다(integration 001, widget 002·005, golden 003). |
| V1 | 3 | integration | `task1-revert.test.tsx`(TC-003): 두 언어판 `AGE_GATE_*=14` 에서 거절 반환값·행 수·안내 문구가 골든과 같다. `underAgeNoticeText(14, …)` 가 골든 (가) 와 같다. 옛 거절 시험이 자식 프로세스에서 통과한다. 환경 값만 바꿔 영어판 off 에서 `B10` 이 결과가 되고 14 대조는 거절된다 | (V1 위와 같음) |
| V1 | 3 | widget | `test/acceptance/age-limit-off/task1-en-form.test.tsx`(TC-002): 영어 폼에서 `B12e` 는 `01.under_age_notice` 1개·`role="alert"`·13 안내·`aria-invalid="true"` 이고 `B13e` 는 T0 와 KST 00:30 모두 결과가 된다 | (V1 위와 같음) |
| V1 | 2 | widget | `test/acceptance/age-limit-off/task1-ga4.test.tsx`(TC-005): 만 10세와 만 30세 흐름의 `result_view` 1·`purchase_button_click` 1·이벤트별 매개변수 키 집합이 같고 나이 신호가 0 | (V1 위와 같음) |
| V2 | 1, 4 | unit | `age-gate.test.ts` 의 여섯 이름(0a 둘과 이 task 넷)과 `age-signal.test.ts` 의 `analytics params carry no age key`. 명령은 `corepack pnpm test apps/web/server/age-gate apps/web/lib` | V2: `corepack pnpm test apps/web/server/age-gate apps/web/lib` 에서 `age-gate.test.ts` 의 ADR-0036 6절 이름 여섯과 `age-signal.test.ts` 의 `analytics params carry no age key` 가 통과하고 건너뜀이 0 이다. `git diff --stat epic/age-limit-off -- apps/web/lib/__tests__/parse.test.ts apps/web/lib/__tests__/birth-submit.test.ts apps/web/server/groups/__tests__` 출력이 비어 있다(앞 거절 시험 단언 무변경, ADR-0036 2.4). |
| V2 | 2 | static | `git diff --stat origin/epic/age-limit-off -- apps/web/lib/__tests__/parse.test.ts apps/web/lib/__tests__/birth-submit.test.ts apps/web/server/groups/__tests__` 빈 출력(래퍼가 쓰는 `origin/epic/age-limit-off` 기준) | (V2 위와 같음) |
| V3 | 2 | static | `git grep -n "checkAge(" -- apps/web/lib/birth-submit.ts apps/web/server/groups` 빈 출력과 `git grep -n "MIN_AGE = 14" -- apps/web` 빈 출력(B1 의 `LEGACY_MIN_AGE: 14` 글자 변경과 B2 의 `MIN_AGE` 삭제로 비게 한다) | V3: `git grep -n "checkAge(" -- apps/web/lib/birth-submit.ts apps/web/server/groups` 출력이 비어 있고 `git grep -n "MIN_AGE = 14" -- apps/web` 출력이 비어 있다(거절 지점이 `checkBirthAge` 만 부른다). PR 본문에 `AGE_GATE_CHECKPOINTS` 의 경로마다 `checkBirthAge` 를 부르는 줄을 한 줄씩 적는다. |
| V3 | 2 | unit | `birth-age-submit.test.ts`(`submitReading`·`submitMatch` 가 스위치대로 거절·통과)와 `join-age.test.ts`(`parseJoinInput`)로 세 체크포인트가 모두 판정을 `checkBirthAge` 에 맡기는 동작을 본다 | (V3 위와 같음) |
| V4 | 4 | static | `node --check scripts/smoke.mjs` 가 0 으로 끝나고 `git diff origin/epic/age-limit-off -- scripts/smoke-lib.test.mjs` 에 `-` 로 시작하는 단언 줄이 0 | V4: `node --check scripts/smoke.mjs` 가 0 으로 끝나고 `corepack pnpm test scripts` 가 통과한다. `git diff epic/age-limit-off -- scripts/smoke-lib.test.mjs` 에 지운 줄(`-` 로 시작하는 단언 줄)이 0 이다. dev 서버를 띄운 연기 시험 실행은 사람 몫이라 PR 본문에 「smoke 실행은 사람 몫」 을 적는다. |
| V4 | 4 | unit | `corepack pnpm test scripts`: `parseSmokeArgs` 가 `--age-gate-en off`·`13`·틀린 값(`0`·`20`·`abc`·값 없음)을 가르고 기존 `{ mode: "legacy", base }` 단언이 그대로 선다. `underAgeProbeBirthDate` 가 시험일 `2026-11-20`(KST)에 `20131121` 을 내고 2월 29일 경계에서 규칙대로 나온다 | (V4 위와 같음) |
| V4 | 4 | out-of-scope | dev 서버를 띄운 연기 시험 실행: V4 원문이 「사람 몫」 이라고 스스로 적었다. PR 본문에 「smoke 실행은 사람 몫」 을 쓴다 | (V4 위와 같음) |
| V5 | 4 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/age-limit-off` 의 CIC-0001 다섯 명령이 green | V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `corepack pnpm test test/acceptance integration_test/acceptance` 에서 `age-limit-off` 디렉토리 밖 실패 시험 목록이 이 task 를 시작한 epic root 에서 돌린 목록과 같다(새 실패 0). PR 본문에 두 목록의 수를 적는다. |
| V5 | 4 | integration | B1 에 들어가기 전 이 worktree 에서 `corepack pnpm test test/acceptance integration_test/acceptance` 를 돌려 `age-limit-off` 밖 실패 목록과 수를 6절에 적는다. B4 뒤 같은 명령 결과와 견준다. 알려진 red(`open-to-unlock` brief 대조 두 건은 base 부터 red)는 두 목록에 똑같이 들어 있어야 한다 | (V5 위와 같음) |

V3 의 PR 본문 줄(워커가 옮겨 적는다): `birth-submit.ts#submitReading` → `readForm` → `checkBirthAge`. `birth-submit.ts#submitMatch` → `readForm` → `checkBirthAge`. `result-creator.ts#parseJoinInput` → `checkBirthAge`.

**V2 앞 거절 시험 판단**(실제 파일을 읽고 정리했다):

| 시험 | 어떻게 green 을 유지하나 | 준비 줄 필요 |
|---|---|---|
| `lib/__tests__/parse.test.ts` | `checkAge` 를 직접 부른다. 몸체가 `LEGACY_MIN_AGE`(14)로 고정이라 스위치와 무관하다. `today=2026-09-25T00:00:00Z` 는 KST 로도 같은 날이라 단언이 그대로 선다. TC-003 (2) 의 자식 vitest(`AGE_GATE_*=14`)도 같은 결과다 | 없음 |
| `lib/__tests__/birth-submit.test.ts` 와 `birth-submit-start.test.ts` | 1990·1992 성인 날짜만 넣고 나이 거절 단언이 없다. 기본값(ko 없음·en 13)에서도 결과가 된다. 다만 `check.ts` 와 `age-gate-source.ts` 의 `server-only` 가 import 에서 던지므로 이 줄을 뺀다(판정 1) | 없음(줄 제거로 해소) |
| `server/groups/__tests__/result-creator.test.ts` | 1990 성인과 `2999-01-01`(`parseDate` 가 연도 2100 초과로 거절)뿐이다. `result-creator.ts` 가 이미 `server-only` 를 가져와서 이 시험에 `@/node_modules/server-only/index.js` 대체가 있다 | 없음 |
| `server/groups/__tests__/group-actions-join.test.ts` 와 나머지 그룹 시험 | `fixtureJoinForm` 날짜가 1996-08-09 성인이고 같은 대체가 이미 있다 | 없음 |

## 5. 리스크·트레이드오프

- 리스크 1(`server-only` 제거): 판정 1. `check.ts` 와 `age-gate-source.ts` 를 클라이언트 컴포넌트가 import 하면 `process.env` 가 비어 기본값이 나가고 빌드가 안 막는다. 대응: 이 둘을 import 하는 곳은 서버 파일(`birth-submit.ts`·`result-creator.ts`·페이지 둘)뿐이다. 폼에는 계산된 글만 넘기고 `BirthForm.tsx` 는 순수 파일 `ux-key` 만 가져온다. B3 끝에 `git grep -n "age-gate-source" -- apps/web/components` 와 `git grep -n "age-gate/check" -- apps/web/components` 가 빈 출력인지 본다.
- 리스크 2(공용 심볼 fan-in): graphify skip 사유는 worktree 에 `.planning/graphify-out/graph.json` 이 없어서다(`get_neighbors` 가 `graph.json not found`). 대신 Grep 으로 caller 를 셌다. `checkAge` 3곳(`birth-submit.ts`·`result-creator.ts`·`parse.test.ts`. 앞 둘은 이 task 가 `checkBirthAge` 로 바꾼다). `readForm` 1파일(`birth-submit.ts` 안 둘). `MIN_AGE` 는 `parse.ts` 안뿐이다. `BirthForm` 2곳(개인·궁합 페이지이고 둘 다 이 task 가 고친다). `LEGACY_MIN_AGE` 는 이 파일뿐이다. 모두 5 이하라 batch 분할이나 호환 전략이 필요 없다. 대조군: 같은 방식으로 `checkAge` 를 찾으면 실제 호출 셋이 나와서 Grep 이 빈 결과만 내는 도구가 아님을 확인했다. `parse.ts` 의 `checkAge` 는 export 를 남긴다.
- 리스크 3(오류 문구 비교): 판정 2 가 서버 문구와 `underAgeNotice` 의 글자 일치에 기댄다. 둘 다 `underAgeNoticeText(minAge, ui.errors)` 로 만들고 `ui` 는 같은 사전(`getMessages(locale).ui`)이다. 페이지를 그린 뒤 제출 전에 운영자가 스위치를 바꾸면 글이 어긋나 Key 가 안 붙는다. 이때 오류 글은 그대로 나가므로 사용자 영향은 Key 와 role 이 빠지는 것뿐이고 다음 렌더에서 맞는다.
- 리스크 4(미래 날짜): 판정 3. 기준 나이 없음에서 미래 날짜는 `badDate` 문구(「8자리로 입력」 류)로 나간다. 연도가 2100 안인 미래 날짜는 이전에도 나이 안내였다. 문구가 달라지는 곳은 한국어 기본값뿐이다. `birth-age-submit.test.ts` 가 이 경우를 고정한다.
- 리스크 5(`ui.json` 일곱 판의 영어 틀): 번역이 아닌 영어가 JSON 에 있다. 그 판은 `LEGACY_MIN_AGE` 라 `underAge` 만 나간다. 일곱 언어가 켜질 때(ADR-0021 밖) 번역을 채운다. PR 본문에 적는다.
- 리스크 6(운영 값 읽기): `process.env` 로 시크릿이 읽히는지 로컬에서 못 본다. 대응: `ownership.ts` 의 `OWNER_SECRET`(Worker 시크릿)이 같은 길이다. `cf:preview` 에서 `apps/web/.dev.vars` 에 `AGE_GATE_KO=14` 를 두고 `/birth` 에서 거절을 보는 확인을 PR 본문에 사람 확인으로 적는다. ADR-0036 2.9 의 운영 체크리스트는 이 task 밖이다.
- 리스크 7(`parseMinAge` 의 엄격함): 시크릿 값의 앞뒤 공백과 대문자(`Off`)는 틀린 값으로 보고 14 로 떨어진다(안전한 쪽). `console.error` 줄이 남아 운영자가 알아챈다.
- 롤백: B1~B4 모두 커밋 단위로 되돌린다. 운영에서는 시크릿 `AGE_GATE_KO` 와 `AGE_GATE_EN` 을 `14` 로 두면 이 에픽 전 동작과 문구다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다.
`V 대조` 칸은 V별 충족 여부와 실제로 돌린 게이트다. `테스트` 칸은 test-conventions.md 「보고」 줄에 `주석 문체:` 줄을 `<br>` 로 잇는다.
이 task 만의 기록: B1 에 들어가기 전 `corepack pnpm test test/acceptance integration_test/acceptance` 의 age-limit-off 밖 실패 목록과 수(V5), B4 뒤 같은 명령의 목록과 수, 스텁 lint 경고 수(baseline 2).
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 일부 충족 · unit apps/web/server/age-gate/__tests__/age-gate.test.ts (이름 넷 `age gate config parse`·`age gate invalid falls back to 14`·`under age notice keeps legacy text at 14`·`birth date bounds max today when off` green. `analytics params carry no age key` 는 batch 4 몫이라 not-yet). 래퍼 전체 게이트 `GATE_VERIFY_RESULT=green checks=5` (typecheck 가 아홉 `ui.json` 키 동등을 통과) | skip: worktree 에 `.planning/graphify-out/graph.json` 이 없다(`get_neighbors` 가 `graph.json not found`). 대신 Grep: 이번에 바꾼 export 여섯(`checkBirthAge`·`minAgeFor`·`birthDateInputBounds`·`isFutureBirthDate`·`underAgeNoticeText`·`getAgeGateConfig`)의 `apps` 아래 사용처가 `server/age-gate/` 안뿐이라 외부 caller 0(미연결 스텁이라 예상대로이며 그래프 대조군 없음, 판정 불가로 본다) | 스텁 상태에서 시험을 먼저 돌려 14건 중 10건 red(`birth date bounds` 가 `{min:'',max:''}` 반환 등)를 본 뒤 채워 green. 경계 비교 변이(`<` → `<=`)는 따로 안 돌렸다 | - 테스트: apps/web/server/age-gate/__tests__/age-gate.test.ts ← V2 — 케이스 11개 / 경계값 5·단위 변환 1·판정 순서 1·null 빈값 4·화면 동작 0<br>- 테스트 이름: 제목 11개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1(TC-001·005) 충족 · integration `integration_test/acceptance/age-limit-off/task1-gate.test.ts` green, widget `test/acceptance/age-limit-off/task1-ga4.test.tsx` green(래퍼 `--only` 두 파일 `GATE_PARTIAL_RESULT=green`. TC-002·003 은 batch 3 몫). V2 static 충족 · 앞 거절 시험 `parse.test.ts`·`birth-submit.test.ts`·`birth-submit-start.test.ts`·`result-creator.test.ts`·`group-actions-join.test.ts` 가 파일을 안 고친 채 green(`--only` 다섯 파일 포함 일곱 파일 green). V3 static 충족 · `checkAge(` 가 `birth-submit.ts`·`server/groups` 에 0건이고 `MIN_AGE = 14` 가 `apps/web` 에 0건(Grep 으로 확인). V3 unit 충족 · `birth-age-submit.test.ts`·`join-age.test.ts` green. 래퍼 전체 게이트 `GATE_VERIFY_RESULT=green checks=5` | `checkAge` 호출처를 Grep 으로 셌다. `birth-submit.ts`·`result-creator.ts` 둘을 `checkBirthAge` 로 바꿨고 `parse.test.ts` 는 export 를 그대로 쓴다(caller 1). `MIN_AGE` export 는 지웠고 `apps` 안 참조가 `parse.ts` 뿐이었다(caller 0). `readForm` 반환 타입을 `ReadFormResult` 로 넓혔고 `birth-submit.ts` 안에서만 쓴다(caller 2, 같은 파일). graphify 는 batch 1 과 같은 사유로 skip: `graph.json` 없음 | 구현 전에 새 시험 두 파일을 먼저 돌려 20건 중 9건 red(기준 나이 14 설정에서 아직 거절 안 함, en 13세 안내 없음 등)를 본 뒤 채워 green | - 테스트: apps/web/lib/__tests__/birth-age-submit.test.ts ← V3 — 케이스 12개 / 경계값 7·단위 변환 0·판정 순서 3·null 빈값 2·화면 동작 0<br>- 테스트: apps/web/server/age-gate/__tests__/join-age.test.ts ← V3 — 케이스 8개 / 경계값 5·단위 변환 0·판정 순서 1·null 빈값 2·화면 동작 0<br>- 테스트 이름: 제목 20개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 20개 = 케이스 20개, 모두 V·결함 종류 대응<br>- 모킹: `birth-age-submit.test.ts` 는 저장소(`../store`) ← V3 저장 호출 0 관측, 소유 쿠키(`../ownership`)와 연기 표지(`smoke-marker-source`)는 분기 없이 Next 런타임 의존을 끊는 용도라 V 짝이 없다. 협력자 3개라 상한 예외 조건(각자 다른 V 의 유일한 관측점)을 엄밀히는 못 채운다. impl-plan 4절이 이 틀을 지정했다. `join-age.test.ts` 는 `server-only`·저장소·표지·`on-result-deleted` 넷으로 같은 사유다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | | | | |
| 4 | | | | |

## N. Notes

- 이 task 가 비운 것: 약관·처리방침·결제 화면·판정 집계(TASK-2). 운영 체크리스트와 시크릿 값 넣기(ADR-0036 2.9, 사람 몫). `wrangler.jsonc` 의 `vars`.
- 0a 가 넘긴 확인 사항 처리: (1) 미래 날짜 검증 위치는 판정 3 으로 정했다. (2) 그룹 폼 `aria-invalid` 없음은 판정 4 로 고치지 않는다. (3) `underAgeMin` 은 아홉 파일에 더한다(판정 5). (4) 연기 시험 단계 위치 `smoke.mjs:463-468` 과 `parseSmokeArgs` 는 B4 가 쓴다.
- 인수 시험 모듈 대체 주의: TC-001·003 은 `@/server/age-gate/*` 를 대체하지 않고 환경 값만 바꾼다. 구현이 모듈 최상위에서 `process.env` 를 읽으면 TC-003 (3) 이 깨진다(A2).
- 연기 시험 인자 예: `node scripts/smoke.mjs http://localhost:3000 --age-gate-en off`. `ENABLED_LOCALES=ko,en` 과 `GLOBAL_LAUNCH=on` 으로 띄운 서버에서만 영어 단계가 돈다.
