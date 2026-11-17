# TASK-3 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-3 이 따르는 승인본 원문을 옮긴 사본이다. 6절 나머지 시그니처·고정 문구는 `context/TASK-0a.md` 2·4절, 테스트 계획 공통 규칙은 `context/TASK-0d.md` 1절이다. 앞 task 의 구현 기록은 `impl/TASK-1.md`(거절 지점, `isFutureBirthDate` 를 둔 까닭 A3·A6)와 `impl/TASK-0a.md`(`JUDGMENT_TALLY_READ_COLUMNS` 다섯 키) 다.

2026-11-17 S4a 재계획(S3 재승인, 세션 age-limit-off-s3-20261117222155833986e7db5): 이 사본은 그 재승인본의 새 결정만 옮긴다. 다른 절은 앞 사본(`context/TASK-0a.md`·`context/TASK-1.md`·`context/TASK-2.md`)의 인용과 글자가 같다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0036-age-gate-switch.md | c973c05828df3eba39fd33c9a852b7d861a95088 |
| epics/age-limit-off/test-plan.md | c68c6ca59a485a7059e79a75528e0ce02a147260 |
| epics/age-limit-off/prd.md | 4d4884faff32445cb94d234d936de3da4baaeec6 |

## 1. ADR-0036 2.1 미래 생년월일

원본: ADR-0036 2.1 (git_blob `c973c05828df3eba39fd33c9a852b7d861a95088`)

> - 입력 검증의 `at` 은 제출을 받은 서버 시각(`Clock`, ADR-0001)이고 판정 집계의 `at` 은 결과의 만든 시각이다(PRD 2절 머리).
> - 미래 생년월일(`at` 의 KST 날짜보다 뒤)은 기준 나이와 상관없이 거절한다. 이 에픽 전에는 미래 날짜만 거르는 검증이 따로 없었고 옛 나이 확인(`checkAge`)이 음수 나이로 함께 걸렀다(2026-11-15 TASK-0a PR #615 확인, discoveries.md). 그래서 기준 나이가 없음이 되면 그 거절이 사라진다. `checkBirthAge` 가 이 자리를 맡는다.
>   - 기준 나이가 숫자 N 이면 지금처럼 `ageOnKst < N` 으로 거절된다(음수 나이). 거절 꼴은 `under_age` 그대로라 이 에픽 전 거절 시험과 같다(2.4).
>   - 기준 나이가 `null` 이면 `{ ok: false, reason: 'future_date' }` 를 낸다. 거절 지점은 그 폼이 지금 꼴이 틀린 생년월일에 돌려주는 오류 코드·문구를 그대로 돌려준다. 새 문구를 두지 않는다(UX-age-limit-off-01 error 절 「잘못된 날짜 … 지금 그대로」). 결과·궁합·그룹 참여 행을 쓰지 않는다.
>   - 미래 날짜는 개인 결과가 아니라 꼴이 틀린 입력이라 REQ-age-limit-off-001 의 「만 14세 미만 생년월일」 에 들지 않는다. 운영에 이미 미래 생년월일 결과가 생겼는지는 판정 집계와 상관없이 N절 확인 항목이다.

## 2. ADR-0036 2.3 판정 하나와 거절 지점

원본: ADR-0036 2.3 (git_blob `c973c05828df3eba39fd33c9a852b7d861a95088`)

> - 판정 하나. `checkBirthAge({ birthDate, locale, at }, config?)` 가 `{ ok: true }`, `{ ok: false; reason: 'under_age'; minAge }`, `{ ok: false; reason: 'future_date' }` 가운데 하나를 낸다. 기준 나이가 `null` 이면 미래 생년월일만 `future_date` 이고 나머지는 늘 `ok`, 숫자 N 이면 `ageOnKst(birthDate, at) < N` 일 때만 `under_age` 다(2.1). `future_date` 갈래는 반환 타입의 새 변형이라 `reason` 을 보지 않고 `minAge` 를 읽는 호출부는 typecheck 에서 걸린다. 응답 타입의 필수 칸이 아니고 인수 시험은 화면만 보므로 통째 비교로 빨개지는 인수 시험은 없다(design-engineer-03).
> - 거절 지점. 생년월일을 받는 서버 경로(개인 결과 만들기 서버 액션, 궁합 초대 상대 입력, 그룹 참여 입력)가 모두 이 함수만 부른다. 경로 목록은 상수 `AGE_GATE_CHECKPOINTS` 이고 TASK-0a 가 Source 에서 지금 만 14세 미만 판정이 있는 곳(PRD N절의 `birth-submit.ts`·`parse.ts`·`actions.ts`·궁합·그룹 경로)을 모두 찾아 채운다. 지금 판정 코드(숫자 14 비교)는 지우고 이 함수로 바꾼다. 거절이면 결과·궁합·그룹 참여 행을 쓰지 않고 지금 거절과 같은 꼴(같은 오류 코드)로 폼에 돌려준다. 받으면 만 14세 이상 입력과 같은 검증·저장·결과 주소 경로다(저장 칸·결과 주소를 바꾸지 않는다).

## 3. ADR-0036 2.8 판정 집계

원본: ADR-0036 2.8 (git_blob `c973c05828df3eba39fd33c9a852b7d861a95088`)

> - 읽는 것(`JUDGMENT_TALLY_READ_COLUMNS`). 개인 결과의 아이디·만든 시각·생년월일, `purchases` 의 `product_id`·`target_id`(상품이 `luck-deep`·`year-deep` 인 행 전부, 결제 확인·환불 여부와 상관없이), `smoke_markers.result_id`. 그 밖의 칸(닉네임·성별·출생 시각·좌표)을 고르지 않는다. 2026-11-15 TASK-0a PR #615 가 확인한 실제 모양을 받아들인다: 결과 표 `readings` 에는 생년월일 칸이 없어 입력 JSON 칸 `input` 의 날짜 경로를 읽고, 궁합 상대와 그룹 참여로 들어온 결과를 빼려고 `matches.reading_b` 와 `work_group_members.join_request_id` 를 더 읽어 표가 다섯이다. `input` 에서는 날짜 경로 값만 꺼낸다(질의에서 꺼내거나 읽은 즉시 그 값만 남긴다). 닉네임·성별·출생 시각·좌표 같은 다른 입력 값은 행 객체에 담지 않는다. 저장소 포트 `JudgmentTallySource` 의 D1 구현은 `select` 만 쓰고 쓰기 문장이 없다(AC-age-limit-off-006 「돌리기 전과 뒤의 표마다 행 수가 같다」).

> - `childResults`: 그 가운데 `0 <= ageOnKst(birthDate, createdAt) < CHILD_AGE_LIMIT`(14) 인 수. 스위치 값과 상관없이 늘 14 다. 생성 시각보다 뒤의 생년월일(2.1 의 미래 날짜가 막히기 전에 생겼을 수 있다)은 만 나이가 없어 child 로 세지 않고 `personalResults` 에는 남는다. AC-age-limit-off-006 픽스처에는 그런 행이 없어 기대값이 같다.

## 4. ADR-0036 6절 해당 시그니처

원본: ADR-0036 6절 (git_blob `c973c05828df3eba39fd33c9a852b7d861a95088`)

```text
apps/web/server/age-gate/check.ts   // server-only 표지 없음(2.2). 브라우저 컴포넌트는 가져오지 않는다
  export type BirthAgeCheck = { ok: true } | { ok: false; reason: 'under_age'; minAge: number } | { ok: false; reason: 'future_date' }
  export function checkBirthAge(input: { birthDate: IsoDate; locale: AppLocale; at: Date }, config?: AgeGateConfig): BirthAgeCheck   // config 를 빼면 getAgeGateConfig(). 기준 나이 null 이면 at 의 KST 날짜보다 뒤인 생년월일만 future_date(2.1). 거절 지점은 future_date 에 지금 꼴 틀린 날짜 오류를 돌려준다
  export const AGE_GATE_CHECKPOINTS: readonly string[]   // 생년월일을 받는 서버 경로의 모듈 경로(개인 결과·궁합 초대 상대·그룹 참여). TASK-0a 가 모두 채운다. 각 경로는 이 함수만으로 나이를 판정한다

apps/web/server/metrics/judgment-tally-source.ts
  export const JUDGMENT_TALLY_READ_COLUMNS: Readonly<Record<'readings' | 'purchases' | 'smoke_markers' | 'matches' | 'work_group_members', readonly string[]>>   // 표 → 읽는 칸. 칸 이름의 정본은 TASK-0a PR #615 구현이다(readings 는 아이디·만든 시각·input 의 날짜 경로, matches.reading_b, work_group_members.join_request_id 등). 이 밖의 표·칸을 고르지 않는다(2.8)

// 시험(비인수, 필수 게이트)
apps/web/server/age-gate/__tests__/age-gate.test.ts
  it: 'age on kst birthday boundary' · it: 'age on kst feb29' · it: 'age gate config parse' · it: 'age gate invalid falls back to 14' · it: 'under age notice keeps legacy text at 14' · it: 'birth date bounds max today when off' · it: 'future birth date rejected when gate off'
apps/web/server/metrics/__tests__/judgment-tally.test.ts
  it: 'judgment tally counts' · it: 'judgment tally output has period and three numbers only' · it: 'judgment tally source is read only' · it: 'judgment tally does not count future birth dates as child'
```

ADR-0036 3절 Risks 해당 줄:

> | 기준 나이 없음에서 미래 생년월일이 통과함 | 한국어판에 태어나지 않은 날짜의 결과가 생긴다. 옛 거절은 음수 나이로 함께 걸렀을 뿐이었다(TASK-0a PR #615) | 2.1 의 `future_date` 갈래와 단위 시험 `future birth date rejected when gate off`(CIC-0001). 이미 운영에 생긴 행은 판정 집계가 child 로 세지 않는다(2.8) |

## 5. 테스트 계획 해당 줄

원본: epics/age-limit-off/test-plan.md (git_blob `c68c6ca59a485a7059e79a75528e0ce02a147260`)

5절 마지막 줄:

> - ADR-0036 6절 「시험(비인수, 필수 게이트)」 단위 시험(나이 경계·2월 29일·설정 읽기·틀린 값·14 일 때 옛 문구·날짜 범위·기준 나이 없음의 미래 날짜 거절·판정 집계·미래 생년월일을 child 로 세지 않음·GA4 나이 키): CIC-0001 이 돌린다. 이 계획의 TC 와 같은 값을 다시 견주지 않는다. 미래 날짜 두 갈래(ADR-0036 2.1·2.8)는 AC 가 아니라 이 단위 시험 몫이다. TC-001·006 의 픽스처에는 미래 생년월일이 없어 기대값이 그대로다.

TC-age-limit-off-001 링크 줄과 관측 결과 (5) 끝 문장:

> verifies: AC-age-limit-off-001; oracle: integration
>
> `BT` 는 T0 의 KST 날짜와 같은 날이라 ADR-0036 2.1 의 미래 날짜 거절(`future_date`)에 들지 않는다.

TC-age-limit-off-003 링크 줄과 관측 결과 (1) 첫 문장(스위치 14 에서 거절 꼴이 이 에픽 전과 같다):

> verifies: AC-age-limit-off-003; oracle: golden
>
> (1) 네 반환값이 골든 (나) 의 반환값과 JSON 으로 깊게 같고 결과·궁합·그룹 참여 행 수가 늘지 않는다(한국어판 만 13세 결과 0건).

TC-age-limit-off-006 링크 줄과 관측 결과 둘째 문장:

> verifies: AC-age-limit-off-006; oracle: integration; observes: EVT-age-limit-off-01
>
> `r.personalResults` 5, `r.childResults` 2, `r.childResultsWithPaymentStart` 가 `null` 이다.

## 6. S4a 가 본 Source 값(epic root 76a3df76)

- `apps/web/server/age-gate/check.ts:5` 의 `BirthAgeCheck` 는 두 변형뿐이고 `checkBirthAge` 는 기준 나이 `null` 이면 늘 `{ ok: true }` 다(26행).
- 미래 날짜 거절은 지금 거절 지점이 따로 한다. TASK-1 이 ADR 이 고정이라 여겨 타입을 바꾸지 않고 `age.ts:36` `isFutureBirthDate` 를 더해 `apps/web/lib/birth-submit.ts:35`(`readForm`, 오류 `badDate`)와 `apps/web/server/groups/result-creator.ts:58`(`parseJoinInput`, `null`)이 `checkBirthAge` 다음에 부른다(`impl/TASK-1.md` A3·A6). 그래서 동작은 이미 ADR 과 같다. 이 task 는 그 판정을 `checkBirthAge` 하나로 옮긴다(2.3 「각 경로는 이 함수만으로 나이를 판정한다」).
  - `readForm` 의 지금 순서는 (1) `checkBirthAge` (2) `isFutureBirthDate` 다. 기준 나이가 숫자면 미래 날짜가 (1) 에서 `underAge` 로 걸린다. 옮긴 뒤에도 같아야 한다(TC-003 골든 (나) 와 앞 거절 시험).
  - `birth-submit.ts:33` 은 `age.minAge` 를 `reason` 을 보지 않고 읽는다. 새 변형을 더하면 typecheck 가 여기서 걸린다(2.3).
  - `isFutureBirthDate` 는 `age.ts` 의 공개 함수로 남겨도 된다(`check.ts` 가 쓸 수 있다). `age-gate.test.ts` 244~255행의 「미래 생년월일 판정」 시험은 그대로 둔다.
- `apps/web/server/metrics/judgment-tally.ts:41` 은 `ageOnKst(...) < CHILD_AGE_LIMIT` 만 본다. 생성 시각보다 뒤의 생년월일은 음수 나이라 지금 child 로 센다(2.8 과 다르다).
- `apps/web/server/metrics/judgment-tally-source.ts:17-23` 의 `JUDGMENT_TALLY_READ_COLUMNS` 는 다섯 키이고 결과 표 키 이름이 `results` 다. 6절 타입은 표 이름 `readings` 다. 값(칸 목록)은 그대로 두고 키 이름만 맞춘다. S4a 가 저장소에서 이 상수의 `.results` 를 읽는 곳을 찾지 못했다.
- 앞 시험: `apps/web/lib/__tests__/birth-submit.test.ts`·`parse.test.ts`·`apps/web/server/groups/__tests__/result-creator.test.ts` 는 이 에픽 전 거절 시험이다(ADR-0036 2.4). 이 task 는 고치지 않는다.
