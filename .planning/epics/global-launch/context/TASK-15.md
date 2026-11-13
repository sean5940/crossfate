# TASK-15 정본 사본

TASK-15 워커가 읽는 설계 원문 사본이다. 워커는 Product 저장소를 읽지 못한다. 원문과 다르면 원문이 이긴다. 사본마다 원본 경로와 S4a 입력 매니페스트의 `git_blob` 을 적었다.

## 1. ADR-0015 2절

원본: Product `decisions/adr/0015-global-launch-deployment.md`(git_blob `522e583dd740a6301a7dd494d8b967a2117a3ea1`)

```
**결정**: 운영의 영어판 스위치(`GLOBAL_LAUNCH=on`, `ENABLED_LOCALES=ko,en`)는 그대로 두고, 남은 배포를 1) 이관 적용 2) 판매 스위치를 끈 코드 배포 3) 판매 스위치·시험 나라 헤더를 켜고 엑심베이 테스트 채널 키를 쓴 검증 배포에서 연기 테스트와 사람 확인 4) 엑심베이 가맹 승인과 운영 채널 키 등록 5) 모델 검수·운영자 훑어봄·약관 운영자 확인 기록 6) 판매 스위치 `GLOBAL_SALES=on` 빌드의 운영 배포(엑심베이 채널 결제 열기) 순서로 하고, 6 은 배포 체크리스트의 1~5 항목이 모두 확인됨이고 그 확인 시각이 6 의 배포 시각보다 앞설 때만 내며, 6 의 배포가 운영에 선 시각을 엑심베이 채널 결제를 연 시각으로 체크리스트 「엑심베이 결제 열기」 칸에 적는다.

- 이미 한 일(0): 2026-11-01 영어판 켜기 배포. 체크리스트 「영어판 켜기 배포」 칸(ADR-0022 5절이 가리키는 칸)의 기록을 그대로 둔다. 이 배포는 REQ-global-launch-004 의 문턱이 아니다.
- 1 이관: ADR-0013 의 칸 추가 이관 하나(칸 넷)를 운영 D1 에 적용한다. 이미 적용했으면 다시 하지 않고 적용 시각과 근거(이관 파일 이름, 적용 기록)를 적는다.
- 2 판매 스위치 끈 코드 배포: 이 에픽의 지금 판 코드를 운영 환경 값 그대로(`GLOBAL_LAUNCH=on`, `ENABLED_LOCALES=ko,en`, `GLOBAL_SALES` 없음, `PORTONE_EXIMBAY_CHANNEL_KEY` 없음) 낸다. … 배포 뒤 a) 국내 결제 연기 테스트 b) 운영 en 결과 페이지의 결제 요소 수 0(ADR-0021 `countPaidEntryPoints`) c) 로케일 없는 첫 화면이 `en-US` 로 `/en` 이동, `ko-KR`·헤더 없음으로 이동 없는 200(ADR-0022) d) 운영 구매 기록의 엑심베이 결제 확인 건수(`count-purchases-by-channel --channel eximbay`, ADR-0013)를 본다. d 가 0 이 아니면 엑심베이 결제가 이미 열린 적이 있다는 뜻이라 6 의 순서(AC-global-launch-006)를 지킬 수 없다. 그때는 6 으로 가지 않고 사람에게 알린다.
- 3 검증 배포: 운영과 분리된 미리보기 배포(운영 D1 이 아닌 DB)에 `GLOBAL_LAUNCH=on`, `ENABLED_LOCALES=ko,en`, `GLOBAL_SALES=on`, `ALLOW_TEST_COUNTRY=1`, 엑심베이 테스트 채널 키를 둔다. 여기서 a) 연기 테스트 `scripts/smoke.mjs --eu-uk` 가 … 결제창을 여는 요소 수 0 과 결제 시작 거절을 보고하고(AC-global-launch-024), 대조로 US(en)·KR(ko) 에서 결제 요소가 있는지 본다. b) 사람이 엑심베이 테스트 결제창에서 해외 카드 선택지와 테스트 카드 결제(AC-global-launch-009), 손님 취소·결제 실패 뒤 실패 안내와 다시 결제를 접속 나라 US 의 en·ko 와 나라 모름 en(시험 나라 헤더 `XX`·`T1`)에서(AC-global-launch-030·036), 결제창의 USD 1.99 금액 표시(ADR-0013 금액 단위 확인)를 본다. … 사람 확인은 `XX`·`T1` 로 하고 나라 정보 없음은 자동 TC 가 덮는다. 결과는 체크리스트에 적는다.
- 4 가맹과 채널 키: 엑심베이 가맹 승인 결과를 체크리스트에 적는다. 거절이면 6 을 내지 않고 … 승인이면 운영 채널 키를 운영 Worker 의 시크릿 `PORTONE_EXIMBAY_CHANNEL_KEY` 로 등록한다. … 키 등록 시각은 엑심베이 결제를 연 시각이 아니다. 키 값은 체크리스트에도 적지 않고 등록 사실과 시각만 적는다.
- 5 검수와 확인: 모델 검수 대상은 `apps/web/i18n/en/*.json`, 공통 영어 판 파일 둘(`GLOBAL.en.json`·`global-en-clauses.json`), 무료 결과·궁합·리포트 영어 문장 원천, 화면 명세 3절 표다. … 기록은 검수한 대상 목록·고친 내용·검수 날짜다. 운영자는 영어 화면을 훑어보고 확인을 남기고, 공통 영어 판의 준거법 문장과 다른 조항 번역을 따로 확인한다.
- 6 엑심베이 결제 열기: 배포 직전에 운영자가 체크리스트를 다시 읽어 1~5 의 일곱 항목(아래 6절 `checkLaunchReadiness`)이 모두 확인됨이고 확인 시각이 지금보다 앞서는지, 운영 환경에 `ALLOW_TEST_COUNTRY` 가 없는지, `PORTONE_EXIMBAY_CHANNEL_KEY` 가 운영 키로 등록됐는지(4 의 등록 시각), 운영 환경이 `GLOBAL_LAUNCH=on`·`ENABLED_LOCALES` 에 en 이 있는지, `git diff --quiet <검수 커밋> <배포 커밋> -- apps/web/i18n` 가 0 으로 끝나는지 본다. 하나라도 아니면 내지 않는다. 운영 빌드 환경과 Worker 환경 값에 `GLOBAL_SALES=on` 을 더해 빌드·배포한다. 배포가 운영에 선 시각(배포 명령이 새 버전을 운영에 올렸다고 알린 시각, ISO 8601 + 오프셋)을 "엑심베이 채널 결제를 연 시각" 으로 체크리스트 「엑심베이 결제 열기」 칸에 적는다. … 배포 뒤 운영에서 연기 테스트의 비파괴 부분을 돌린다: 운영자 접속(KR)으로 ko 결과 페이지의 원화 가격이 2 와 같은지, en 결과 페이지에 결제 버튼이 있는지(한국 접속 en 은 국내·KRW). 시험 나라 헤더는 운영에서 읽히지 않으므로 EU·영국과 해외 판매 접속 연기 테스트는 3 에서만 돈다. 운영의 첫 엑심베이 결제가 들어오면 운영자가 포트원 콘솔에서 금액·통화(USD 1.99)를 보고 같은 칸 근거에 적는다. 이 확인은 6 을 막지 않는다.
- 90일 지표: 6 에 적은 시각의 KST 날짜를 1일로 쳐서 90일째 날이 끝난 뒤에 운영자가 `count-purchases-by-channel --channel eximbay --first-day <그 날짜> --days 90`(ADR-0013) 출력과 포트원 콘솔의 같은 기간 엑심베이 채널 결제 내역을 견주고, 운영자가 직접 낸 테스트 결제를 빼서 건수를 체크리스트 「90일 해외 결제 건수」 칸에 적는다. 날짜는 KST 로 센다. 영어판을 켠 2026-11-01 은 이 셈의 첫날이 아니다.
- 롤백: 엑심베이 결제만 닫을 때는 `GLOBAL_SALES` 를 뺀 빌드를 다시 낸다. 판매가 2 의 상태(ADR-0021 판정)로 돌아가고 영어 화면·첫 진입·공통 영어 약관은 그대로다. 운영 채널 키 시크릿은 지우지 않는다. 다시 열 때는 6 을 다시 밟고 체크리스트에 다시 연 시각을 따로 적는다. 90일 셈의 첫날은 처음 연 날 그대로다. … 이관 칸은 지우지 않는다.
- 체크리스트 자리: Source `.planning/epics/global-launch/deploy-checklist.md`. 항목·칸은 6절이다. 칸 꼴은 ADR-0003 의 체크리스트와 같다(상태, 확인 시각 ISO 8601 + 오프셋, 근거).
```

## 2. ADR-0015 6절

```text
apps/web/scripts/lib/launch-checklist.ts
  export type ChecklistStatus = '확인됨' | '해당 없음' | '미확인'
  export interface ChecklistItem { name: GlobalLaunchChecklistItem; status: ChecklistStatus; confirmedAt: Date | null; evidence: string }
  export type GlobalLaunchChecklistItem = '영어판 켜기 배포' | '이관 적용' | '판매 스위치 끈 코드 배포' | '검증 배포 확인' | '엑심베이 가맹 승인과 운영 채널 키' | '모델 검수' | '운영자 훑어봄' | '공통 영어 약관 운영자 확인' | '엑심베이 결제 열기' | '90일 해외 결제 건수'
  export const GLOBAL_LAUNCH_CHECKLIST_ITEMS: readonly GlobalLaunchChecklistItem[]   // 위 순서
  export const EXIMBAY_OPEN_PREREQUISITES: readonly GlobalLaunchChecklistItem[]   // '이관 적용'·'판매 스위치 끈 코드 배포'·'검증 배포 확인'·'엑심베이 가맹 승인과 운영 채널 키'·'모델 검수'·'운영자 훑어봄'·'공통 영어 약관 운영자 확인' 일곱, 이 순서. '영어판 켜기 배포' 는 지난 기록이라 들지 않는다
  export function parseLaunchChecklist(markdown: string): ChecklistItem[]   // 6절 체크리스트 표를 읽는다. 시각은 parseIsoWithOffset(ADR-0001). 지난 판 이름 '스위치 끈 코드 배포' 행은 '판매 스위치 끈 코드 배포' 로 읽는다
  export type LaunchReadiness = { ready: true } | { ready: false; blocking: GlobalLaunchChecklistItem[] }
  export function checkLaunchReadiness(items: readonly ChecklistItem[], eximbayOpenedAt: Date): LaunchReadiness
    // EXIMBAY_OPEN_PREREQUISITES 일곱 항목이 모두 '확인됨' 이고 confirmedAt < eximbayOpenedAt 이어야 ready. blocking 은 그렇지 않은 항목을 위 순서로
  export function eximbayOpenedAtOf(items: readonly ChecklistItem[]): Date | null   // '엑심베이 결제 열기' 항목이 '확인됨' 이면 그 confirmedAt, 아니면 null
  export function ninetyDayWindowOf(eximbayOpenedAt: Date): KstDayWindow   // ADR-0013. firstDay 는 eximbayOpenedAt 의 KST(+09:00 고정) 날짜, days 90. 실행기 시간대를 읽지 않는다

.planning/epics/global-launch/deploy-checklist.md   // Source 저장소. 이미 있는 파일이면 칸을 아래로 맞춘다
  표 칸: 항목 | 상태(확인됨 | 해당 없음 | 미확인) | 확인 시각(ISO 8601 + 오프셋) | 근거
  영어판 켜기 배포: 2026-11-01 운영 배포의 기존 기록 그대로(ADR-0022). 엑심베이 결제를 여는 문턱이 아니다
  이관 적용: 이관 파일 이름, 적용 시각
  판매 스위치 끈 코드 배포: 배포 커밋 sha, 운영 환경 값(GLOBAL_LAUNCH·ENABLED_LOCALES, GLOBAL_SALES 없음), 2절 2 의 a~d 결과(d 는 운영 엑심베이 결제 확인 건수 0)
  검증 배포 확인: 미리보기 주소, 커밋 sha, smoke.mjs --eu-uk 끝 두 줄, AC-global-launch-009·030·036 사람 확인 결과, 결제창 금액 표시(US$1.99)
  엑심베이 가맹 승인과 운영 채널 키: 승인 결과와 조건, PORTONE_EXIMBAY_CHANNEL_KEY 등록 시각(값은 적지 않는다). 이 시각은 결제를 연 시각이 아니다
  모델 검수: 검수한 대상 목록, 고친 내용(또는 고친 커밋), 검수 날짜, 검수한 커밋 sha
  운영자 훑어봄: 훑어본 화면 목록, 확인한 사람
  공통 영어 약관 운영자 확인: 준거법 문장, 다른 조항 번역, 개인정보처리방침 확인 결과
  엑심베이 결제 열기: 확인 시각 칸이 엑심베이 채널 결제를 연 시각(eximbay_opened_at)이다. 근거: 배포 커밋 sha, 배포 전 확인(EXIMBAY_OPEN_PREREQUISITES 확인됨 | ALLOW_TEST_COUNTRY 없음 | 운영 채널 키 등록 | GLOBAL_LAUNCH=on·en 켜짐), `git diff --quiet <검수 커밋> <배포 커밋> -- apps/web/i18n` 종료 코드, 배포 뒤 연기 테스트 결과, 운영 첫 엑심베이 결제의 콘솔 금액·통화(들어온 뒤)
  90일 해외 결제 건수: 셈한 날(KST), 구간(--first-day·--days 90), count-purchases-by-channel 출력 건수, 포트원 콘솔 같은 기간 건수, 뺀 테스트 결제 id, 최종 건수
```

6절의 `|` 로 나열한 근거 목록은 표 근거 칸에 옮길 때 다른 구분자(쉼표 등)로 바꾼다. 근거 칸에는 `|` 를 쓰지 않는다(파서).

## 3. ADR-0013 2절·6절의 세기 줄

원본: Product `decisions/adr/0013-eximbay-channel-payment.md`(git_blob `a9aace2798c1df353b93ced72b3231fe625111a0`)

```
- 세기(`countConfirmedByChannel`): `select id, currency, amount, paid_at, <환불 시각 칸> from purchases where settled = 1 and pay_channel = ?1 order by paid_at` 한 문장을 읽어 건수와 행을 낸다. 구간을 주면 읽은 행의 `paid_at` 을 `parseIsoWithOffset`(ADR-0001)로 시각으로 바꿔 구간 안의 행만 남긴다. 저장 꼴의 오프셋이 행마다 같다는 보장이 없어 SQL 문자열 비교로 거르지 않는다. 구간은 운영에서 엑심베이 채널 결제를 연 KST 날짜를 1일로 친 90일이다. 금액은 `formatMajorAmount` 로 … 환불된 구매도 결제 확인된 구매라 센다. 출력에 `refunded` 건수를 따로 함께 낸다.

  export interface ChannelCount { channel: PayChannel; count: number; refunded: number; purchases: { id: string; currency: Currency; amount: number; amountMajor: string; paidAt: string }[] }   // paidAt 은 저장된 ISO 8601 + 오프셋 그대로
  export interface KstDayWindow { firstDay: string; days: number }   // firstDay 는 KST 날짜 'YYYY-MM-DD'(1일째), days 는 날 수. [firstDay 00:00:00 KST, firstDay + days 일 00:00:00 KST)
  export function countConfirmedByChannel(db: D1Database, channel: PayChannel, window?: KstDayWindow): Promise<ChannelCount>
    // window 가 있으면 읽은 뒤 paid_at 이 그 구간 안인 행만 남긴다(구간 끝은 KST 고정 오프셋 +09:00 으로 셈하고 실행기 시간대를 읽지 않는다). count·refunded 도 남긴 행으로 센다
  <운영 스크립트 진입점 count-purchases-by-channel>
    CLI 인자: --channel <domestic | eximbay> [--first-day <YYYY-MM-DD> --days <N>]   // 출력: '채널: …', '결제 확인 건수: N', '그 가운데 환불: M', 행마다 '<id> <currency> <amountMajor> <paidAt>', 끝 JSON 한 줄
```

## 4. 테스트 계획 TC 원문

원본: Product `epics/global-launch/test-plan.md`(git_blob `9f5bd88ad4745a11f03224078e72ec9722f38c1f`). TC-global-launch-007·054 전문은 `context/TASK-0e.md` 3·4절. 아래는 서명 자리를 정하는 device_manual TC 요지다.

- TC-global-launch-008(`phase: post_deploy`): 판매 스위치 `GLOBAL_SALES=on` 빌드의 운영 배포 뒤 사람이 `모델 검수`·`운영자 훑어봄`·`엑심베이 결제 열기` 행을 읽고 `checkLaunchReadiness(items, eximbayOpenedAtOf(items))` 를 돌린다. `엑심베이 결제 열기` 근거 칸에 배포 커밋 sha 와 `git diff --quiet` 종료 코드 0 이 있다. 서명에 체크리스트 커밋 sha 와 엑심베이 결제를 연 시각을 적는다.
- TC-global-launch-012: 검증 배포(`GLOBAL_LAUNCH=on`, `ENABLED_LOCALES=ko,en`, `GLOBAL_SALES=on`, `ALLOW_TEST_COUNTRY=1`, 테스트 채널 키, 운영 D1 이 아닌 DB), 시험 나라 헤더 `US`. 결제창 하나, 해외 카드 선택지, 금액 US$1.99, 결제 뒤 열어보기 버튼. 결과를 `검증 배포 확인` 근거 칸에 적고 서명에 미리보기 주소와 커밋 sha. 근거 칸에 포트원 콘솔에 잡힌 그 테스트 결제의 통화와 금액도 적는다(ADR-0013 N절 상류 확인 요청의 사실 확인 자리).
- TC-global-launch-039: 시험 나라 헤더 `US`, en·ko luck-deep 결제 화면에서 손님 취소·테스트 실패 카드 뒤 실패 안내와 다시 결제. 결과를 `검증 배포 확인` 근거 칸에.
- TC-global-launch-043: `node scripts/smoke.mjs --base-url <미리보기 주소> --eu-uk` 끝 두 줄 `eu_uk_payment_window_opened=0`·`control_payment_elements_ok=true`, 종료 코드 0. 두 줄과 미리보기 주소·커밋 sha 를 `검증 배포 확인` 근거 칸에.
- TC-global-launch-044(`phase: post_deploy`): `엑심베이 결제 열기` 행 시각의 KST 날짜부터 90일째 날이 끝난 뒤 `count-purchases-by-channel --channel eximbay --first-day <그 날짜> --days 90` 과 포트원 콘솔 건수를 견주고 테스트 결제 id 를 뺀다. 셈한 날, 구간, 두 건수, 뺀 id, 최종 건수를 `90일 해외 결제 건수` 행에.
- TC-global-launch-051: 시험 나라 헤더 `XX`·`T1`, en luck-deep 결제 화면 US$1.99 확인 뒤 손님 취소·결제 실패와 다시 결제. 결과를 `검증 배포 확인` 근거 칸에.

## 5. 이 세션이 Source(로컬 `epic/global-launch`, `92f0efe7`)에서 읽은 것

- `apps/web/scripts/lib/launch-checklist.ts`: 아홉 항목(`스위치 끈 코드 배포`·`영어판 켜기 배포` 포함), 앞 일곱을 켜기 전 문턱으로 본다. `checkLaunchReadiness(items, launchAt)`.
- `.planning/epics/global-launch/deploy-checklist.md`: 영어판 켜기 기준 1~7절. 검증 배포 행 근거 칸의 TC 서명 자리가 엇갈려 있다(TC-012 에 `--eu-uk` 끝 두 줄, TC-039 에 결제창 금액, TC-043 에 사람 확인 결과). 6절 90일 셈은 `node scripts/ops/count-purchases-by-channel.mjs --channel eximbay (--local | --remote) [--env <이름>]`.
- main 의 같은 파일에는 2026-11-01 영어판 켜기 기록이 있을 수 있다(ADR-0022 5절). base 의 값을 옮긴다.
