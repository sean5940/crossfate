# context TASK-0b — TC 원문 자리 표와 테스트 계획 5절(회귀 보존)·N절 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0b 가 따르는 테스트 계획의 사본 안내다. 원문과 다르면 원문이 이긴다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| epics/e2-e3-54-23/test-plan.md | 1eb0bddbdbb082b4b7bc7a0fd77a380360edbb65 | 2절(TC 원문 자리), 3절(테스트 계획 5절), 4절(테스트 계획 N절) |
| decisions/adr/0028-deployment.md | 200556daf12d198976e617b71e270fc961d56cc3 | 5절(7절 CIC-0002 「이 에픽에서 덮는 것」) |

## 2. TC 원문 자리

테스트 계획 2·3절의 TC 원문(제목줄·링크 줄·전제·동작·관측 결과 또는 측정 방법·기준값)은 같은 blob 에서 글자 그대로 옮겨 그 TC 를 `tested-by` 로 가진 task 의 context 파일에 실었다. TC 하나는 한 파일에만 있다. 공통 규칙·골든 파일·실행 환경 원문은 `context/TASK-0d.md` 다. TASK-0b 는 아래 여섯 파일을 모두 읽어 TC 32개를 쓴다.

| TC | oracle | 원문이 실린 파일 |
|---|---|---|
| 001·002·003·004·005·013·033·034 | integration | `context/TASK-2.md` 4절 |
| 006·007 | golden | `context/TASK-2.md` 4절 |
| 015 | integration | `context/TASK-3.md` 3절 |
| 008·009·011 | integration | `context/TASK-4.md` 4절 |
| 012 | golden | `context/TASK-4.md` 4절 |
| 010 | device_manual(작성 안 함) | `context/TASK-4.md` 4절 |
| 014·016·020·021·024 | integration | `context/TASK-5.md` 4절 |
| 017·019 | integration | `context/TASK-6.md` 3절 |
| 018·022·023·025·026·027·028·029·031·032 | widget | `context/TASK-7.md` 3절 |
| 030 | device_manual(작성 안 함) | `context/TASK-7.md` 3절 |

링크 줄의 `baseline: green` 은 007·027·031·032 넷이다. `observes` 는 018(EVT-03)·022·023(EVT-01)·025(EVT-02)·026(EVT-05)·027(EVT-04)이다.

## 3. 테스트 계획 5절 회귀 보존 (원문)

- result-expectation-gap 반응 항목 시험: `03.reaction_item` 은 계속 성격 특징 3~4개만 가리킨다(keys.md N절). 개수 시험(AC-result-expectation-gap-008)과 문장 고르기 순서 시험은 단언을 바꾸지 않는다. 고른 문장 자체가 E2·E3 를 빼서 달라지면 기대값만 새 정의로 다시 뽑고 TC-ID 앞머리와 단언이 보는 AC 의 뜻은 그대로 둔다(ADR-0026 2.8). 반응 API 의 `unknown_item` 시험은 시기 항목 키 밖에서 그대로 서야 한다.
- result-expectation-gap 접힘 밖 덩어리 수(NFR-result-expectation-gap-04, 5개 이하): 다른 브라우저 문맥은 `01.timing_block` 하나가 늘어 넷이다. 덩어리 목록 상수(`RESULT_BODY_CHUNK_ELEMENTS`)를 읽는 시험은 새 Key 하나가 더해진 목록으로 기대값을 맞추고 상한 단언은 바꾸지 않는다.
- ADR-0019 문장 고르기 골든(`selection-base.json`)과 문체 시험: 정의를 바꾸는 PR 안에서 골든을 다시 뽑고 문체 위반 0 을 지킨다(ADR-0028 7절 「정의 변경 PR 묶음」). 다른 문장의 고르기 결과가 바뀌면 안 된다.
- fortune-calendar 시험과 2026-09-06 고정에 기대던 단위·인수 시험: 기준 시각을 인자로 넘겨 같은 기대값으로 통과해야 한다(TC-e2-e3-54-23-010·012).
- epic-20261102 GA4·동의 시험: `checkout_view`·`purchase_button_click` 의 이름·매개변수·세는 시점과 동의 처리는 바뀌지 않는다(TC-e2-e3-54-23-027·031·032). `ANALYTICS_EVENT_PARAMS` 의 값 타입을 넓힌 뒤에도 기존 넷의 허용 키 단언이 그대로 서야 한다.
- 결제 화면·결제 흐름 시험(open-to-unlock·global-launch): 진입은 기존 결제 화면을 열 뿐이라 결제 화면 시험의 단언을 바꾸지 않는다. 유료 안내 자리 진입의 목적지가 `luckDeepCheckoutTarget` 으로 옮겨져도 목적지 값은 같다(TC-e2-e3-54-23-017).
- 궁합·그룹·OG 이미지의 유형 이름: 이름 글은 새 정의로 바뀔 수 있다. 그 시험이 유형 이름 글자를 기대값으로 박았으면 `typeName(...)` 에서 읽는 기대값으로 옮기고 단언이 보는 AC 의 뜻은 바꾸지 않는다.

## 4. 테스트 계획 N절 가운데 TASK-0b 에 닿는 줄 (원문)

> 3. AC-e2-e3-54-23-014 의 en 금지 낱말 일치를 ADR-0026 2.5 대로 대소문자 무시 낱말 경계로 읽었다. 그래서 `currently`·`nowadays` 는 걸리지 않는다. 이 둘도 현재 국면 뜻이라 걸어야 한다고 보면 `CURRENT_PHASE_WORDS.en` 에 더하는 일이고 TC-e2-e3-54-23-015 의 거짓 통과 막기 기대값만 바꾼다(제안 표지 `[S3]`).
> 4. AC-e2-e3-54-23-016 의 「시기 특징 문장 바로 다음 요소」 를 결과를 만든 브라우저에서는 `02.timing_item`(문장과 맞다·아니다 버튼을 담은 항목) 다음으로 읽었다. 항목 안에서 문장 다음은 버튼이라 문장 요소 기준으로는 늘 버튼이 온다. keys.md·UXDR-0021 이 진입을 「시기 특징 반응 항목 다음」 에 둔다. 다른 브라우저에서는 `TrackOnFirstView` 가 감싼 요소를 더할 수 있어 형제 대신 자손을 건너뛴 문서 순서로 정의했다(1절).
> 5. AC-e2-e3-54-23-004 의 「대운 시작 나이 구간만 다르고 나머지 시기 지표가 같은 출생 입력 두 개」 는 미리 정해 둘 수 없어 TC-e2-e3-54-23-004 가 후보 집합에서 찾는다. 같은 해·달·성별에 생일 수가 같은(1·10·19·28) 날이면 생애 주기 수와 순역행이 같고 대운 순서도 대개 같아 쌍이 나온다고 본다. 쌍이 없으면 TC 가 실패하고, 그때는 지표가 구간만 바꾸는 입력을 만들 수 없다는 뜻이라 엔지니어가 AC 를 지표 단위로 읽을지 PO 에게 묻는다(제안 표지 `[S2]`).
> 7. `baseline: green` 은 TC-e2-e3-54-23-007·027·031·032 에만 붙였다. 넷은 바꾸기 전 커밋에 이미 있는 심볼(소축·유형 키 상수, epic-20261102 결제 흐름·동의·GA4 코드, 결과 페이지 진입점)만 쓰고 지금 동작이 그대로인지만 본다. epic-20261102 코드가 epic root 에 없으면 027·031·032 가 작성 직후 red 이고, 그때는 ADR-0028 7절 전제대로 S4a 가 사람 대기로 올린다. TC-e2-e3-54-23-006·012 는 바꾸기 전 값과 같은지 보지만 새 심볼(`computeTimingIndicators`, 기준 시각 필수 인자)에 기대어 작성 직후 red 다.
> 9. AC-e2-e3-54-23-027·028 의 「그 시험이 CI 에서 자동으로 돈다」 는 TC-e2-e3-54-23-033·034 를 인수 루트에 두어 CIC-0002 로 선다(ADR-0028 7절). CIC-0002 는 비필수라 머지를 막지 않는다.

## 5. ADR-0028 7절 CIC-0002 「이 에픽에서 덮는 것」 (원문)

> - 이 에픽에서 덮는 것: 이 에픽 자동 TC 는 `test/acceptance/`·`integration_test/acceptance/` 아래(하위 디렉터리는 테스트 계획 4절이 정한다)에 있어야 이 job 에서 돌고 CIC-0001 에서 빠진다. 경로에 `acceptance` 디렉터리가 없는 곳에 둔 TC 는 CIC-0001 에서 돌아 red 일 때 task PR 을 모두 막는다. 배포 전제 시험 둘(AC-e2-e3-54-23-027·028)도 이 job 에서 PR 마다 자동으로 돈다. 「그 시험이 CI 에서 자동으로 돈다」 는 AC 문장은 이 job 으로 선다. 이 job 이 비필수라 머지를 막지는 않고 배포를 막는 것은 2절 배포 전 확인 1과 S5 판정이다(4절 C). 같은 job 이 앞 에픽들의 인수 테스트도 함께 돌린다. 이 에픽의 결과 화면 변경(반응 묶음 끝 시기 항목, 유형 다음 `timing_block`, `RESULT_BODY_CHUNK_ELEMENTS` 하나 더함)과 E2·E3 정의 변경으로 result-expectation-gap·fortune-calendar·epic-20261102 인수 시험의 반응 항목 개수·덩어리 수·유형 단언이 깨지면 이 에픽 task PR 이 그 시험을 새 정의에 맞춰 고친다. 고친 시험의 TC-ID 앞머리는 바꾸지 않고 단언이 보는 AC 의 뜻도 바꾸지 않는다(ADR-0026 2.8).
