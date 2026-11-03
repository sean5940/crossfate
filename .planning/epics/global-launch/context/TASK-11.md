# global-launch 설계 사본 — ADR-0015 2·6절 원문과 7절 요지

S4a 생산 세션이 S4b 워커용으로 옮긴 사본이다. 원문과 다르면 원문이 이긴다.

## 1. 출처

| Product 경로 | 입력 사본 sha256 |
|---|---|
| decisions/adr/0015-global-launch-deployment.md | 1e6866e76e90886afa01fbe5da9c3c2d637e4ebd4f9dbfb19bfeb41462079f45 |

## 2. 2절 Decision

**결정**: 배포는 1) 이관 적용 2) 스위치를 끈 코드 배포 3) 스위치·시험 나라 헤더를 켜고 엑심베이 테스트 채널 키를 쓴 검증 배포에서 연기 테스트와 사람 확인 4) 엑심베이 가맹 승인과 운영 채널 키 등록 5) 모델 검수·운영자 훑어봄·약관 운영자 확인 기록 6) 스위치를 켠 빌드의 운영 배포 순서로 하고, 6 은 배포 체크리스트의 1~5 항목이 모두 확인됨이고 그 확인 시각이 6 의 배포 시각보다 앞설 때만 낸다.

부연:

- 1 이관: ADR-0013 의 칸 추가 이관 하나(칸 넷)를 운영 D1 에 적용한다. 기존 행은 `'KRW'`·`'domestic'`·결제 미확인 기록 없음이 된다. 이관만으로 동작은 바뀌지 않는다.
- 2 스위치 끈 코드 배포: 운영 환경에 `GLOBAL_LAUNCH` 를 두지 않은 빌드를 낸다. 로케일은 ko 하나, 모든 접속이 국내 채널·KRW, EU·영국도 막지 않는 이 에픽 전 동작이다(ADR-0012·9003 2절). 운영에는 아직 `PORTONE_EXIMBAY_CHANNEL_KEY` 가 없고 Q-global-launch-19 답대로 국내 결제는 그 키 없이 선다. 배포 뒤 기존 국내 결제 흐름을 연기 테스트로 확인한다. 이 확인이 "엑심베이 키 없이 국내 결제가 선다" 를 배포본에서 처음 본다.
- 3 검증 배포: 운영과 분리된 미리보기 배포(운영 D1 이 아닌 DB)에 `GLOBAL_LAUNCH=on`, `ALLOW_TEST_COUNTRY=1`, 엑심베이 테스트 채널 키를 둔다. 여기서 a) 연기 테스트 `scripts/smoke.mjs --eu-uk` 가 EU·영국 38개 나라 코드 × en·ko × 결과·궁합·두 결제 화면의 결제창을 여는 요소 수 0 과 결제 시작 거절을 보고하고(AC-global-launch-024), 대조로 US(en)·KR(ko) 에서 결제 요소가 있는지 본다. b) 사람이 엑심베이 테스트 결제창에서 해외 카드 선택지와 테스트 카드 결제(AC-global-launch-009), 손님 취소·결제 실패 뒤 실패 안내와 다시 결제를 접속 나라 US 의 en·ko 와 나라 모름 en(시험 나라 헤더 `XX`·`T1`, 헤더 없음)에서(AC-global-launch-030·036), 결제창의 USD 1.99 금액 표시(ADR-0013 금액 단위 확인)를 본다. 결과는 체크리스트에 적는다.
- 4 가맹과 채널 키: 엑심베이 가맹 승인 결과를 체크리스트에 적는다. 거절이면 6 을 내지 않고 two-pager 대로 다른 채널을 다시 묻는다(A-global-launch-01). 승인이면 운영 채널 키를 운영 Worker 의 시크릿 `PORTONE_EXIMBAY_CHANNEL_KEY` 로 등록한다. 키 값은 체크리스트에도 적지 않고 등록 사실과 시각만 적는다. 키가 없어도 배포는 서므로(Q-global-launch-19) 6 의 배포 전 확인이 키 등록을 막는 유일한 자리다.
- 5 검수와 확인: 모델 검수 대상은 `apps/web/i18n/en/*.json`, 공통 영어 판 파일 둘(`GLOBAL.en.json`·`global-en-clauses.json`), 무료 결과·궁합·리포트 영어 문장 원천, 화면 명세 3절 표다(REQ-global-launch-004 의 "문구 파일과 결과·리포트 문장"). 화면 명세 3절에는 결제 미확인 안내와 문의처 머리말(UXDR-0014), 결제 불가 안내가 든다. 검수가 문구를 고치면 화면 명세 3절을 먼저 고친다(UXDR-0013 2절). 기록은 검수한 대상 목록·고친 내용·검수 날짜다. 운영자는 영어 화면을 훑어보고 확인을 남기고, 공통 영어 판의 준거법 문장과 다른 조항 번역을 따로 확인한다(UXDR-0013 2절, A-global-launch-05).
- 6 영어판 켜기: 배포 직전에 운영자가 체크리스트를 다시 읽어 1~5 가 모두 확인됨인지, 운영 환경에 `ALLOW_TEST_COUNTRY` 가 없는지, `PORTONE_EXIMBAY_CHANNEL_KEY` 가 운영 키로 등록됐는지 본다. 하나라도 아니면 내지 않는다. 운영 빌드 환경과 Worker 환경 값에 `GLOBAL_LAUNCH=on` 을 두고 빌드·배포한다. 배포가 운영에 선 시각을 "영어판을 연 시각"(PRD 용어집 english_launched_at)으로 체크리스트에 적는다. AC-global-launch-006 은 이 시각과 5 의 확인 시각을 견준다. 배포 뒤 운영에서 연기 테스트의 비파괴 부분(로케일 없는 경로의 이동, 로케일 en 첫 화면 200·`lang="en"`)을 돌린다. 시험 나라 헤더는 운영에서 읽히지 않으므로 EU·영국 연기 테스트는 3 에서만 돈다.
- 90일 지표: 영어판을 연 날을 1일로 쳐서 90일째 날에 운영자가 `count-purchases-by-channel --channel eximbay`(ADR-0013) 출력과 포트원 콘솔의 엑심베이 채널 결제 내역을 견주고, 운영자가 직접 낸 테스트 결제를 빼서 건수를 체크리스트에 적는다(NFR-global-launch-02, AC-global-launch-025). 날짜는 KST 로 센다.
- 롤백: `GLOBAL_LAUNCH` 를 뺀 빌드를 다시 낸다. 로케일 en 과 첫 진입 언어 고르기, 접속 나라 판매 갈래가 함께 꺼진다. 이관 칸은 지우지 않는다(ADR-0003 2절 롤백 원칙과 같다). 이미 만든 엑심베이 구매의 결제 확인(`settleEximbayPayment`)·열어보기·환불 스크립트는 스위치를 읽지 않아 롤백 뒤에도 돈다. 결제 시작 뒤 확인 전에 롤백되면 그 손님의 결제 복귀도 같은 길로 확인된다.
- 체크리스트 자리: Source `.planning/epics/global-launch/deploy-checklist.md`(경로는 ADR-0003 6절과 같은 가정). 항목·칸은 6절이다. 칸 꼴은 ADR-0003 의 체크리스트와 같다(상태, 확인 시각 ISO 8601 + 오프셋, 근거).

## 3. 6절 공개 API 시그니처

경로 규칙은 ADR-0012 6절 머리와 같다. `scripts/smoke.mjs` 는 PRD 가 적은 기존 연기 테스트이고 위치는 저장소 뿌리 기준 가정이다.

```text
scripts/smoke.mjs   // 기존 연기 테스트에 모드 하나를 더한다
  CLI 인자: --base-url <URL> --eu-uk [--result-id <id>] [--match-id <id>]
    // --eu-uk 이면 EU_UK_COUNTRY_CODES(ADR-0012) 각각 × ['en', 'ko'] × [결과, 궁합, luck-deep 결제 화면, match-deep 결제 화면] 을 TEST_COUNTRY_HEADER 로 요청하고 응답 HTML 의 결제창을 여는 요소 수(ADR-0012 payButtonCount 와 같은 선택자)를 센다
    // 대조: US(en)·KR(ko) 로 같은 페이지를 요청해 결제 요소가 1 이상인지 본다
    // 출력 끝 줄: 'eu_uk_payment_window_opened=<수>' 와 'control_payment_elements_ok=<true|false>'. 앞 값이 0 이 아니거나 뒤 값이 false 면 종료 코드 1
    // --result-id·--match-id 를 빼면 검증 배포의 픽스처 생성 경로로 하나씩 만든다

apps/web/scripts/lib/launch-checklist.ts
  export type ChecklistStatus = '확인됨' | '해당 없음' | '미확인'
  export interface ChecklistItem { name: GlobalLaunchChecklistItem; status: ChecklistStatus; confirmedAt: Date | null; evidence: string }
  export type GlobalLaunchChecklistItem = '이관 적용' | '스위치 끈 코드 배포' | '검증 배포 확인' | '엑심베이 가맹 승인과 운영 채널 키' | '모델 검수' | '운영자 훑어봄' | '공통 영어 약관 운영자 확인' | '영어판 켜기 배포' | '90일 해외 결제 건수'
  export const GLOBAL_LAUNCH_CHECKLIST_ITEMS: readonly GlobalLaunchChecklistItem[]   // 위 순서
  export function parseLaunchChecklist(markdown: string): ChecklistItem[]   // 6절 체크리스트 표를 읽는다. 시각은 parseIsoWithOffset(ADR-0001)
  export type LaunchReadiness = { ready: true } | { ready: false; blocking: GlobalLaunchChecklistItem[] }
  export function checkLaunchReadiness(items: readonly ChecklistItem[], launchAt: Date): LaunchReadiness
    // '이관 적용'~'공통 영어 약관 운영자 확인' 일곱 항목이 모두 '확인됨' 이고 confirmedAt < launchAt 이어야 ready. AC-global-launch-006 은 '모델 검수'·'운영자 훑어봄' 두 항목이 이 조건을 지키는지 본다

.planning/epics/global-launch/deploy-checklist.md   // Source 저장소. 경로는 가정
  표 칸: 항목 | 상태(확인됨 | 해당 없음 | 미확인) | 확인 시각(ISO 8601 + 오프셋) | 근거
  이관 적용: 이관 파일 이름, 적용 시각
  스위치 끈 코드 배포: 배포 커밋 sha, 국내 결제 연기 테스트 결과
  검증 배포 확인: 미리보기 주소, 커밋 sha, smoke.mjs --eu-uk 끝 두 줄, AC-global-launch-009·030·036 사람 확인 결과, 결제창 금액 표시(US$1.99)
  엑심베이 가맹 승인과 운영 채널 키: 승인 결과와 조건, PORTONE_EXIMBAY_CHANNEL_KEY 등록 시각(값은 적지 않는다)
  모델 검수: 검수한 대상 목록, 고친 내용(또는 고친 커밋), 검수 날짜, 검수한 커밋 sha
  운영자 훑어봄: 훑어본 화면 목록, 확인한 사람
  공통 영어 약관 운영자 확인: 준거법 문장, 다른 조항 번역, 개인정보처리방침 확인 결과
  영어판 켜기 배포: 배포 커밋 sha, 영어판을 연 시각(english_launched_at), 배포 전 확인 셋(1~5 확인됨 | ALLOW_TEST_COUNTRY 없음 | 운영 채널 키 등록), `git diff --quiet <검수 커밋> <배포 커밋> -- apps/web/i18n` 종료 코드, 배포 뒤 연기 테스트 결과
  90일 해외 결제 건수: 셈한 날(KST), count-purchases-by-channel 출력 건수, 포트원 콘솔 건수, 뺀 테스트 결제 id, 최종 건수
```

## 4. 7절 CI 체크 요지

- 새 CI 체크·새 job 을 두지 않는다. ADR-0003 7절의 `.github/workflows/ci.yml` 두 job 을 그대로 쓴다. CIC-0001 `cic-0001-local-gates`(필수, 다섯 명령 `corepack pnpm install --frozen-lockfile --prefer-offline` → `corepack pnpm test --exclude '**/acceptance/**'` → `corepack pnpm typecheck` → `corepack pnpm --filter @crossfate/web lint` → `corepack pnpm build`), CIC-0002 `cic-0002-acceptance`(비필수, `corepack pnpm test test/acceptance integration_test/acceptance`).
- 이 에픽 자동 TC 는 `test/acceptance/`·`integration_test/acceptance/` 아래에 있어야 CIC-0002 에서 돌고 CIC-0001 에서 빠진다.
- `GLOBAL_LAUNCH`·`ALLOW_TEST_COUNTRY`·`PORTONE_EXIMBAY_CHANNEL_KEY`·`TZ`·국내 채널 키를 두 job 환경에 넣지 않는다. 빌드는 스위치를 끈 빌드이고 빌드 중 `getPortOneConfig()` 가 불리지 않아야 한다. 결제 시험은 `TEST_PORTONE_CONFIG` 를 쓴다. CI 를 green 으로 만들려고 키나 자리값을 넣지 않는다.
- 이관은 CI 에서 어느 D1 에도 적용하지 않는다. 운영 적용은 2절 1 의 운영자 몫이다.
- workflow 가 epic root 에 있어야 PR 체크가 선다. epic root 는 workflow 가 든 main 에서 딴다.

## 5. 3절 리스크 표(원문 옮김)

| 리스크 | 발현 시 영향 | 모니터링 방법 |
|---|---|---|
| 운영 환경에 `ALLOW_TEST_COUNTRY=1` 이 들어감 | 헤더로 EU·영국 막기를 피한다 | 6 의 배포 전 확인 항목. 진입점 단위 TC 가 값이 없을 때 시험 헤더를 버리는지 본다 |
| 운영 빌드와 Worker 환경 값의 `GLOBAL_LAUNCH` 가 다름 | 정적 en 페이지는 없는데 동적 페이지는 en 이거나 그 반대 | 6 배포 뒤 연기 테스트가 정적 페이지(유형)와 동적 페이지(결과)의 en 응답을 함께 본다 |
| 검수 뒤 문구가 다시 바뀐 커밋으로 6 을 냄 | 검수하지 않은 문구가 운영에 선다 | 체크리스트 모델 검수 항목 근거 칸에 검수한 커밋 sha 를 적고, 6 의 배포 커밋과 그 사이 `apps/web/i18n` 차이가 없는지 `git diff --quiet <검수 커밋> <배포 커밋> -- apps/web/i18n` 로 본다 |
| 가맹 승인 조건이 업종 제한·한도를 둠 | 결제가 거절된다 | 4 에 승인 조건을 적고 운영 첫 결제를 운영자가 콘솔에서 확인한다 |

- S4a 메모: 2절 3 b 의 "헤더 없음" 은 검증 배포에서 만들 수 없다(테스트 계획 N절, INDEX N절 상류 확인 요청 3). 체크리스트는 XX·T1 두 값으로 적는다.
