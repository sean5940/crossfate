# TASK-3 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-3 이 따르는 시험 원문의 사본이다. PRD REQ-002·005 와 AC-004·008 원문, ADR-0072 2절 7 과 6절 narrate 시그니처, 글 조건(금지 낱말·말투)은 `context/TASK-2.md` 1·2·4절에 같은 해시로 있다. 그 사본을 함께 읽는다.

## 1. 테스트 계획 원문(TASK-3 tested-by)

원본: product/epics/newyear-tojeong-ddi/test-plan.md (git_blob 7359b36357d1044f3952ffe0093cc1d27171fd05)

공통 규칙(1절 발췌):

- 「던지지 않는다」 는 함수 호출을 `expect(() => f(x)).not.toThrow()` 로 감싸 보고, 같은 호출의 반환 값을 따로 단언한다.
- 글자 수는 공백(공백·줄바꿈·탭)을 뺀 유니코드 코드 포인트 수(`[...s.replace(/\s/g, '')].length`)다.
- 「달 이름 N월이 든다」 는 앞에 숫자가 붙지 않은 `N월`(정규식 `(?<![0-9])N월`)이 있다는 뜻이다.
- 「설」 이 든다는 것은 「설명·설정·설계·설득·설치·설문·설립」 의 일부가 아닌 「설」(정규식 `설(?![명정계득치문립])`)이 한 번 이상 있다는 뜻이다.

### TC-newyear-tojeong-ddi-004 144괘 모두에 총평과 열두 달 글이 있고 1,872 조각 가운데 글자까지 같은 조각이 없다
verifies: AC-newyear-tojeong-ddi-004; oracle: widget

- 전제: 144괘의 글이 모두 들어간 판이다(상괘 파일 여덟이 다 있다).
- 동작: `ALL_GUA_KEYS` 의 키마다 `tojeongReading(key)` 을 부르고 총평 하나와 달 글 열둘을 모은다. 없는 키 `'999'`·`'000'`·`''` 로도 부른다.
- 관측 결과: 144개 모두 `ok: true` 이고 `TOJEONG_READINGS` 의 키 집합이 `ALL_GUA_KEYS` 와 같다. 괘마다 총평은 150자 이상, `months` 는 길이 12 이고 i 번째(0 부터) 글은 80자 이상이며 `(i+1)월` 이 든다. 모은 1,872 조각을 `Set` 에 넣으면 크기가 1,872 다. 겹치면 겹친 두 조각의 괘 키와 자리를 실패 메시지에 낸다. 없는 키는 `{ ok: false, error: 'unknown_gua' }` 이고 던지지 않는다.

### TC-newyear-tojeong-ddi-008 모든 결과에 기준 설명 글과 오락·참고용 문장이 있고 금지 낱말과 fortune-calendar 올해 운세 글과의 겹침이 0건이다
verifies: AC-newyear-tojeong-ddi-008; oracle: widget

- 전제: 144괘 글과 2027 띠 글이 모두 들어간 판이다. 금지 낱말 목록은 이 TC 의 아래 목록이고 시험 파일에 같은 상수로 옮긴다. fortune-calendar 올해 운세 글은 ADR-0019 의 `listYearFortuneTexts('ko')` 로 꺼낸다(가져올 모듈 경로는 TASK-0a 가 확인한 Source 위치, ADR-0072 N절).
- 금지 낱말(부분 문자열로 찾는다): 죽음, 죽을, 죽는, 사망, 횡사, 객사, 사고, 질병, 병에 걸, 중병, 불치, 수술, 입원, 병원, 투자, 주식, 코인, 가상화폐, 부동산, 대출, 매수, 매도, 로또, 재앙, 저주, 파멸, 파산, 망한다, 큰일 난다, 피를 본, 흉사, 화를 당
- 동작: (1) `listNewyearTexts()` 를 부르고, 그 목록에 `TOJEONG_READINGS` 의 총평·달 글 1,872 조각, 2027 띠 글 열둘, `SAMJAE_STAGE_TEXTS` 넷, `BASIS_SPLIT_TEXT`, `TOJEONG_BASIS_TEXT`, `DDI_BASIS_TEXT`, `NEWYEAR_DISCLAIMER` 가 모두 드는지 본다. (2) `ALL_GUA_KEYS` 마다 `tojeongReading`, 띠 열둘 × stage 넷 × split 둘마다 `ddiYearReading(b, 2027, …)` 을 부른다. (3) `listNewyearTexts()` 의 글마다 금지 낱말을 찾는다. (4) 두 목록의 글에서 공백 덩어리를 공백 하나로 줄인 뒤, 문장(`.`·`!`·`?`·`。`·줄바꿈 뒤에서 자르고 앞뒤 공백을 뗀 빈 줄 아닌 조각)과 연속 20 코드 포인트 구간을 모두 만들어 견준다.
- 관측 결과: (1) 빠진 글이 없다. (2) 모든 토정비결 결과의 `basisText` 가 빈 문자열이 아니고 「상괘」·「중괘」·「하괘」·「태세」 가 들며, 모든 띠 결과의 `basisText` 가 빈 문자열이 아니고 「입춘」 과 1절 규칙의 「설」 이 든다. 두 결과 모두 `disclaimer` 에 「오락」 과 「참고」 가 든다. (3) 금지 낱말에 걸리는 곳이 0건이다. 걸리면 글의 자리와 낱말을 낸다. (4) 신년 글의 문장 가운데 올해 운세 글의 문장과 글자까지 같은 문장이 0건이고, 신년 글의 20 코드 포인트 구간 가운데 올해 운세 글에 나오는 구간이 0건이다. 걸리면 겹친 구간을 낸다. `listYearFortuneTexts('ko')` 가 빈 목록이면 겹침 검사가 빈 비교로 통과하지 않게 실패로 본다.

### TC-newyear-tojeong-ddi-013 상괘 5 의 18괘 글이 분량·달 이름 하한을 채우고 서로 겹치지 않는다
verifies: AC-newyear-tojeong-ddi-004; oracle: widget

- 동작과 관측 결과: TC-newyear-tojeong-ddi-009 와 같고 상괘 5(`tojeong-5.ts`)의 18괘를 본다.

TC-newyear-tojeong-ddi-009 원문: 동작은 상괘가 1 인 키 18개(중 1~6 × 하 1~3)마다 `tojeongReading(key)` 을 부른다. 관측 결과는 18개 모두 `ok: true` 이고 총평 150자 이상, 달 글 열둘이 저마다 80자 이상이며 i 번째 글에 `(i+1)월` 이 든다. 18괘의 234 조각 가운데 글자까지 같은 조각이 없다. 다른 상괘의 글은 보지 않는다.

### TC-newyear-tojeong-ddi-014 상괘 6 의 18괘 글이 분량·달 이름 하한을 채우고 서로 겹치지 않는다
verifies: AC-newyear-tojeong-ddi-004; oracle: widget

- 동작과 관측 결과: TC-newyear-tojeong-ddi-009 와 같고 상괘 6(`tojeong-6.ts`)의 18괘를 본다.

### TC-newyear-tojeong-ddi-015 상괘 7 의 18괘 글이 분량·달 이름 하한을 채우고 서로 겹치지 않는다
verifies: AC-newyear-tojeong-ddi-004; oracle: widget

- 동작과 관측 결과: TC-newyear-tojeong-ddi-009 와 같고 상괘 7(`tojeong-7.ts`)의 18괘를 본다.

### TC-newyear-tojeong-ddi-016 상괘 8 의 18괘 글이 분량·달 이름 하한을 채우고 서로 겹치지 않는다
verifies: AC-newyear-tojeong-ddi-004; oracle: widget

- 동작과 관측 결과: TC-newyear-tojeong-ddi-009 와 같고 상괘 8(`tojeong-8.ts`)의 18괘를 본다.

### TC-newyear-tojeong-ddi-017 두 기능의 화면이 운영에 나간 뒤 동의하고 토정비결·띠 결과를 끝까지 보면 신년 이벤트 여덟이 운영 GA4 에 보이고 매개변수에 생년월일·괘·띠·글이 없다
oracle: device_manual; observes: EVT-newyear-tojeong-ddi-01, EVT-newyear-tojeong-ddi-02, EVT-newyear-tojeong-ddi-03, EVT-newyear-tojeong-ddi-04, EVT-newyear-tojeong-ddi-05, EVT-newyear-tojeong-ddi-06, EVT-newyear-tojeong-ddi-07, EVT-newyear-tojeong-ddi-08; web-path: /ko; phase: post_deploy

- 전제: 취합 디자인 에픽이 이 에픽의 계산·글을 쓰는 두 기능의 화면과 이벤트 배선을 운영(crossfate.app)에 낸 뒤다. 이번 증분은 이벤트를 보내지 않아 그 전에는 관측할 것이 없다(PRD 4절). 화면 주소가 `/ko` 와 다르면 그 에픽의 analytics-spec 이 적은 trigger-path 로 연다.
- 동작: 데스크톱 Chrome 에서 운영 `/ko` 를 열어 동의 배너의 수락(`[data-sdlc-consent=accept]`)을 누른다. 토정비결 입력 화면을 열고 양력 생년월일과 보려는 해 2027 을 넣어 결과를 본 뒤 열두 달 글까지 내리고 저장·공유 버튼을 한 번 누른다. 결과 아래 개인 운세 입구를 본 뒤 누른다. 다시 돌아와 띠별 신년 운세·삼재 결과를 본다. GA4 DebugView(또는 실시간 보고)를 연다.
- 관측 결과: `tojeong_form_view`·`tojeong_result_view`·`tojeong_month_view`·`ddi_result_view`·`newyear_share_view`·`newyear_share`·`newyear_cross_view`·`newyear_cross_click` 이 모두 보인다. `tojeong_result_view` 의 `year` 가 2027, `calendar_input` 이 `solar` 이고 `ddi_result_view` 의 `samjae`·`basis_split` 이 화면의 단계·갈림과 같다. 어느 이벤트의 매개변수에도 생년월일·괘 번호·띠 이름·운세 글이 없다(A-newyear-tojeong-ddi-13). 동의 전에는 GA4 요청이 없다.

이 task 는 TC-017 을 서명하지 않는다. phase post_deploy 라 S5 가 서명을 요구하지 않는다(TASK-3 V6).

## 2. 배포 명세 사본

원본: product/epics/newyear-tojeong-ddi/release.json (git_blob 391066d8d22a4b82175470d35b96d01cd2a2fca2)

- target `cloudflare-workers`, build.command `corepack pnpm --filter @crossfate/web release:build`, build.output_dir `apps/web/.open-next`.
- smoke: `/` 가 열리고 「교차운세」 가 보인다(tc `TC-newyear-tojeong-ddi-008`).
- analytics: ga4, 측정 ID 는 환경 변수 `GA4_MEASUREMENT_ID`.

`release:build` 는 측정 ID 가 없으면 멈추므로 V4 의 빌드는 `corepack pnpm --filter @crossfate/web cf:build` 로 돈다(INDEX N절).
