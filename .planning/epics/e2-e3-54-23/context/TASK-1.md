# context TASK-1 — 앞 에픽 인수 시험 정비의 근거 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-1 이 따르는 설계·테스트 계획 원문의 사본이다. 원문과 다르면 원문이 이긴다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0026-birth-only-timing-axes.md | 7535d63be3fabdf057949a6b81c45fd45c1cfed7 | 2절(2.8) |
| decisions/adr/0028-deployment.md | 77dbe6f64809b452bab4b21d28f74d0b4b7d16c8 | 3절(7절 일부) |
| epics/e2-e3-54-23/test-plan.md | 66ebdf2e754dd7841a4f5cb7e627923a9154e9fc | 4절(5절 일부) |
| decisions/adr/0027-timing-item-entry-and-events.md | be85e9dd68ffbe19f589a28653721db88b7913a7 | 6절(2.7 일부) |

2026-11-06 S4a 재계획에서 새 판으로 고쳤다. 2·3·4절 발췌는 새 판과 글자가 같다. 새 판에 생긴 ADR-0027 2.7·ADR-0028 7절 ④(필수 칸과 기존 시험의 통째 비교·픽스처)를 6절에, 그에 닿는 앞 에픽 인수 시험 위치를 7절에 더했다.

## 2. ADR-0026 2.8 다른 에픽 골든과 시험 (원문)

- ADR-0019 `selection-base.json`(문장 고르기 골든)은 E2·E3 판정이 바뀌어 유형과 고른 문장이 달라진다. 이 에픽 task 가 이 에픽 변경 뒤 커밋에서 `dump-selection` 으로 다시 뽑고 그 커밋을 `baseCommit` 으로 적는다. 다시 쓰기 가드의 뜻(다시 쓰기는 고른 문장의 개수·순서를 바꾸지 않는다)은 그대로다. 고르는 규칙을 바꾼 것은 다시 쓰기가 아니라 이 에픽의 정의 변경이다.
- 2026-09-06 고정에 기대던 fortune-calendar·result-expectation-gap 시험은 2.4 의 시험 상수를 인자로 넘긴다. 유형·문장 단언은 새 정의로 다시 뽑는다. 단언이 보는 AC 의 뜻은 바꾸지 않는다. 고친 파일 목록을 TASK-0a 가 N절에 적는다.

## 3. ADR-0028 7절 가운데 이 task 에 닿는 줄 (원문)

CIC-0002 「이 에픽에서 덮는 것」 끝 부분:

> 같은 job 이 앞 에픽들의 인수 테스트도 함께 돌린다. 이 에픽의 결과 화면 변경(반응 묶음 끝 시기 항목, 유형 다음 `timing_block`, `RESULT_BODY_CHUNK_ELEMENTS` 하나 더함)과 E2·E3 정의 변경으로 result-expectation-gap·fortune-calendar·epic-20261102 인수 시험의 반응 항목 개수·덩어리 수·유형 단언이 깨지면 이 에픽 task PR 이 그 시험을 새 정의에 맞춰 고친다. 고친 시험의 TC-ID 앞머리는 바꾸지 않고 단언이 보는 AC 의 뜻도 바꾸지 않는다(ADR-0026 2.8).

「이 에픽이 지킬 전제」 의 바꾸기 전 픽스처 줄:

> - 바꾸기 전 판과 견주는 시험은 저장소 안 픽스처만 읽는다. AC-e2-e3-54-23-006(출생 시각 기본 처리)·007(소축 ID·유형 키 목록)·011(올해 운세 문장·운세 달력 칸)·018(옛 결과 행 덤프 `LEGACY_RESULT_FIXTURES_PATH`)이 말하는 「바꾸기 전 커밋」 은 epic root 가 갈라진 main 커밋이고, 그 커밋에서 뽑은 값을 정의 변경 PR 보다 앞선 PR 에서 픽스처로 커밋한다. CI 의 checkout 은 얕은 이력이라 시험이 다른 커밋을 checkout 하거나 git 을 부르지 않는다. 픽스처의 출처 커밋은 S4b 리뷰와 2절 배포 전 확인 6이 본다.

## 4. 테스트 계획 5절 가운데 이 task 에 닿는 줄 (원문)

- result-expectation-gap 반응 항목 시험: `03.reaction_item` 은 계속 성격 특징 3~4개만 가리킨다(keys.md N절). 개수 시험(AC-result-expectation-gap-008)과 문장 고르기 순서 시험은 단언을 바꾸지 않는다. 고른 문장 자체가 E2·E3 를 빼서 달라지면 기대값만 새 정의로 다시 뽑고 TC-ID 앞머리와 단언이 보는 AC 의 뜻은 그대로 둔다(ADR-0026 2.8). 반응 API 의 `unknown_item` 시험은 시기 항목 키 밖에서 그대로 서야 한다.
- result-expectation-gap 접힘 밖 덩어리 수(NFR-result-expectation-gap-04, 5개 이하): 다른 브라우저 문맥은 `01.timing_block` 하나가 늘어 넷이다. 덩어리 목록 상수(`RESULT_BODY_CHUNK_ELEMENTS`)를 읽는 시험은 새 Key 하나가 더해진 목록으로 기대값을 맞추고 상한 단언은 바꾸지 않는다.
- fortune-calendar 시험과 2026-09-06 고정에 기대던 단위·인수 시험: 기준 시각을 인자로 넘겨 같은 기대값으로 통과해야 한다(TC-e2-e3-54-23-010·012).
- 궁합·그룹·OG 이미지의 유형 이름: 이름 글은 새 정의로 바뀔 수 있다. 그 시험이 유형 이름 글자를 기대값으로 박았으면 `typeName(...)` 에서 읽는 기대값으로 옮기고 단언이 보는 AC 의 뜻은 바꾸지 않는다.

## 5. S4a 가 로컬에서 본 값

- `integration_test/acceptance/fortune-calendar/support/b27-reading-source.ts:26` 이 `COMPUTE_ALL_REFERENCE_NOW_ISO`·`computeAll` 을 `packages/engines/src/index` 에서 import 하고 59행에서 `computeAll({ date: birth }, new Date(COMPUTE_ALL_REFERENCE_NOW_ISO))` 를 부른다.
- `integration_test/acceptance/result-expectation-gap/page-render.ts:50` 은 `SAVED_AT = "2026-09-06T00:00:00.000Z"` 문자 상수라 상수 삭제와 무관하다.
- `test/acceptance/**` 에는 `2026-09-06`·`COMPUTE_ALL_REFERENCE_NOW_ISO` 가 없다.

## 6. ADR-0027 2.7·ADR-0028 7절 ④ 가운데 이 task 에 닿는 줄 (원문)

ADR-0027 2.7:

> - 모델 타입에 더하는 칸은 필수로 둔다: `ResultReading.timing`·`ResultReading.typeKey`, `ResultBodyModel.timing`·`ResultBodyModel.luckDeepEntryShown`, `assembleResultBody` 입력의 `luckDeepEntryShown`. 결과에는 늘 시기 문장이 하나 있고 진입을 보일지는 늘 정해지므로 선택 칸으로 두면 빠뜨린 것을 타입이 잡지 못한다.
> - 기존 시험(result-expectation-gap·epic-20261102·fortune-calendar)이 위 필수 칸이 든 객체나 `ANALYTICS_EVENT_PARAMS` 를 통째로 견주면(`toEqual`·`toStrictEqual`·스냅숏) 빨개진다. 칸을 더하는 task(TASK-0a 스텁)가 같은 커밋에서 그 단언을 기존 칸만 견주는 꼴(`toMatchObject` 나 기존 칸을 골라 낸 비교)로 고치고 기존 기대값은 바꾸지 않는다. 시험이 쓰는 결과 읽기·본문 모델 픽스처 생성 함수는 같은 task 가 새 칸을 채우게 고친다. `assembleResultBody` 를 직접 부르는 기존 시험은 `luckDeepEntryShown` 을 그 시험이 본 문맥(산 결과면 `false`, 사지 않은 판매 열린 결과면 `true`)으로 명시해 넘긴다.

ADR-0028 7절 「정의 변경 PR 묶음」 ④ 끝:

> 같은 꼴의 기존 인수 시험은 CIC-0002 라 머지를 막지 않지만 같은 PR 에서 함께 고친다(ADR-0026 2.9·ADR-0027 2.7 이 칸을 더하는 task 에 맡겼다).

이 계획에서의 읽기: 머지된 TASK-0a 는 위 칸을 선택 칸으로 두어 앞 에픽 인수 시험을 고치지 않았다. 칸을 필수로 바꾸고 채우는 것은 엔지니어 task(TASK-5·6)인데 엔지니어 PR 은 QA 경로를 고칠 수 없다. 그래서 앞 에픽 인수 시험 쪽의 고침을 이 task 가 앞서 한다. 지금 칸이 선택이라 이 task 가 새 칸을 채워 넘겨도 지금 판에서 green 이고, TASK-5·6 이 필수로 바꾼 뒤에도 green 이다.

## 7. S4a 재계획(2026-11-06)이 로컬 `epic/e2-e3-54-23` 에서 본 값

- `integration_test/acceptance/result-expectation-gap/page-order.test.ts` 172·248·259·287행이 `assembleResultBody({ reading, isCreator, saved, messages, paidSlotShown })` 를 `luckDeepEntryShown` 없이 부른다.
- `integration_test/acceptance/result-expectation-gap/env.test.ts` 123행 `stubReading`·163행·309행(`satisfies ResultReading`)이 `ResultReading` 객체를 손으로 만든다. `timing`·`typeKey` 칸이 없다. TASK-5 가 조립에서 `reading.timing` 을 읽으면 이 객체로 부른 조립이 실행 중에 깨진다(인수 경로는 `typecheck` 밖이라 타입 검사가 잡지 못한다).
- `integration_test/acceptance/result-expectation-gap/support/reading-fixture.ts` 의 `ReadingPatch`(`Partial<ResultReading>`)는 운영 `buildResultReading` 결과에 덧씌우므로 새 칸이 그대로 따라온다.
- `test/acceptance/epic-20261102/ga4-privacy.test.tsx` 224행이 `ANALYTICS_EVENT_PARAMS[name]` 를 기존 넷 이름마다 `toEqual` 로 본다. 새 세 이름은 보지 않으므로 그대로 둔다.
- 비인수 시험 가운데 `assembleResultBody` 를 직접 부르는 곳은 `apps/web/server/result-view/__tests__/assemble.test.ts` 다. 엔지니어 경로라 TASK-5·6 몫이다.
- `apps/web/server/result-view/assemble.ts` 26~29·38~39행: `ResultBodyModel.timing?`·`luckDeepEntryShown?` 와 입력 `luckDeepEntryShown?` 가 선택 칸이다. `result-reading-source.ts` 53·55행: `ResultReading.timing?`·`typeKey?` 도 선택 칸이다.
