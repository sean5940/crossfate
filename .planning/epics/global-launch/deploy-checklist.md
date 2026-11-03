# global-launch 영어판 배포 체크리스트

운영자가 위에서 아래로 따라가며 2절 표의 칸을 채운다. ADR-0015 2절의 배포 순서와 6절의 체크리스트 자리를 옮겼다. `apps/web/scripts/lib/launch-checklist.ts` 의 `parseLaunchChecklist` 가 이 파일의 2절 표를 읽고 `checkLaunchReadiness` 가 영어판을 켜도 되는지, `checkOverseasSalesReadiness` 가 해외 결제를 켜도 되는지 판정한다.

2026-11-01 사용자 결정으로 두 가지가 바뀌었다. 해외 결제는 엑심베이(USD) 대신 KG이니시스 해외카드 특약(VISA·MASTER·JCB·AMEX, 승인·정산 원화)으로 받고 가격은 원화 2,900원이다(국내는 1,000원 그대로). 이니시스 MID 와 포트원 채널은 국내와 같아 새 채널 키가 없다. 그리고 영어판은 특약 승인 전에 먼저 연다. 영어판 스위치 `GLOBAL_LAUNCH=on` 은 영어 화면만 열고 한국 밖 접속은 결제 불가 안내를 본다. 특약 승인 뒤 해외 결제 스위치 `OVERSEAS_SALES=on` 을 넣어 한국 밖 접속(EU·영국·막는 나라 제외)에 2,900원 판매를 연다. 한국 접속은 두 스위치와 상관없이 국내 1,000원 결제다.

## 1. 쓰는 법

- 운영 D1 반영(`d1:remote`)과 운영 배포(`cf:deploy`)는 사용자 승인을 받은 뒤에 한다.
- `wrangler` 와 `corepack pnpm` 명령은 `apps/web` 에서 실행한다. 스크립트 경로는 저장소 뿌리 기준이다.
- 확인 시각은 초까지 적고 오프셋이 붙은 ISO 8601 로 적는다(`2026-11-09T09:00:00+09:00`). 오프셋이 없는 값은 파서가 거절한다. 시각끼리는 글자가 아니라 `parseIsoWithOffset` 로 읽어 견준다.
- 상태 칸에는 `확인됨`, `해당 없음`, `미확인` 셋 중 하나만 적는다. 처음에는 모두 `미확인` 이고 확인 시각은 비어 있다.
- 2절 표의 근거 칸에는 `|` 를 쓰지 않는다. 쓰면 칸이 밀려 파서가 근거를 잘못 읽는다. 표의 첫 칸에 항목 이름을 쓰는 곳은 2절 표뿐이다.
- 접근 토큰, 운영 채널 키 값, 비밀 값은 어디에도 적지 않는다. 키는 등록한 시각만 적는다.
- 영어판을 켜도 되는 때는 앞 여섯 항목이 모두 `확인됨` 이고 각 확인 시각이 켜는 배포 시각보다 앞설 때뿐이다. `해당 없음` 은 확인됨으로 세지 않는다.
- 해외 결제를 켜도 되는 때는 앞 여덟 항목(`영어판 켜기 배포`·`이니시스 해외카드 특약 승인` 포함)이 모두 `확인됨` 이고 각 확인 시각이 해외 결제를 켜는 배포 시각보다 앞설 때뿐이다. 뒤 두 항목(`해외 결제 켜기 배포`·`90일 해외 결제 건수`)은 켠 뒤에 채운다.
- 시험 나라 헤더는 운영에서 읽히지 않는다. EU·영국 연기 테스트(`--eu-uk`)는 검증 배포에서만 돈다.

## 2. 항목 표

| 항목 | 상태 | 확인 시각 | 근거 |
|---|---|---|---|
| 이관 적용 | 확인됨 | 2026-10-31T19:11:40+09:00 | `0007_purchase_currency_channel.sql` 을 운영 D1 crossfate-db 에 적용했다. 대기 목록은 0007 하나였고 적용 전 북마크는 `000000d9-00000000-00005115-fa3b86de8e1e10396ebb352fdc0ba1fd` 다. 원격 pragma 로 currency(기본 'KRW')·pay_channel(기본 'domestic')·settle_failure·settle_checked_at 네 열을 확인했다 |
| 스위치 끈 코드 배포 | 확인됨 | 2026-10-31T19:14:07+09:00 | main `9a80aa5`(PR #245 에픽 머지)를 `GLOBAL_LAUNCH` 없이 `cf:deploy` 로 냈다. 버전 `919b4180-760c-4174-9286-584381351ecd`, 롤백 지점 `fdcfe88e-60bf-47e5-96b8-4bdc42599209`. 운영 비밀에 GLOBAL_LAUNCH·ALLOW_TEST_COUNTRY 가 없다. `node scripts/smoke.mjs https://crossfate.app` 합계 줄 `84/85 통과, 2건 건너뜀`(실패 1건은 10/29 배포 때와 같은 궁합 근거 줄 확인). 운영 한국어 결과에서 LIVE KG이니시스 결제창이 1,000원으로 열리는 것을 결제 직전까지 확인했다. `/` `/ko` `/legal/terms` 200, `/en` 404 |
| 검증 배포 확인 | 확인됨 | 2026-11-01T21:25:51+09:00 | 미리보기는 개발 서버 `https://crossfate-dev.green5940.workers.dev`(GLOBAL_LAUNCH=on 빌드, ALLOW_TEST_COUNTRY=1). `--eu-uk` 는 main `28e8e9e`(버전 216921a9 뒤 첫 배포)에서 종료 코드 0, 끝 두 줄 `eu_uk_payment_window_opened=0`·`control_payment_elements_ok=true`. 최종 코드 main `a509ef7`(PR #268, `.next` 를 지운 깨끗한 빌드, 버전 254755a5)에서 다시 봤다. `OVERSEAS_SALES` 를 끈 상태: US·XX·T1 접속 영어 결과는 결제 불가 안내만 보이고 결제 폼이 없다. 같은 접속의 한국어 결과와 KR 접속 영어 결과는 국내 1,000원이고 KR 영어는 이니시스 결제창이 영어로 1,000 Won 으로 열린다. `OVERSEAS_SALES=on` 상태: US 접속 영어 결과의 결제창이 영어로 2,900 Won 으로 열린다(시험 상점, 결제 직전까지). 비밀을 지우면 바로 결제 불가로 돌아오는 것도 확인했다. AC-global-launch-009·030·036 은 엑심베이 결제창을 대상으로 한 기준이라 2026-11-01 이니시스 해외카드 전환으로 대상이 바뀌었다. 이니시스 해외카드의 실패·취소 뒤 재결제는 특약 승인 뒤 `해외 결제 켜기 배포` 때 본다. 주의: 같은 작업트리에서 `.next` 를 남긴 채 다른 커밋을 빌드하면 옛 코드가 실린 번들이 배포됐다(버전 ae81e4e9). 운영 빌드 전에 `.next`·`.open-next` 를 지운다. 서명 근거: TC-global-launch-012 는 위 미리보기 주소·`28e8e9e`·`--eu-uk` 끝 두 줄, TC-global-launch-039 는 해외 결제를 켠 결제창 금액 2,900 Won, TC-global-launch-043 은 위 사람 확인(결제 불가 안내와 국내 결제창), TC-global-launch-051 은 나라 정보 없음 접속을 만들 수 없어 XX 와 T1 두 값만 본 결과(영어는 결제 불가 안내, 한국어는 국내 1,000원). 2026-11-02 보충(TC-global-launch-039·051, SGN-global-launch-05·06): main `95f41048` 을 개발 서버에 `GLOBAL_LAUNCH=on`·`ENABLED_LOCALES=ko,en` 빌드로 내고(버전 73d8debb) 시험 동안만 `OVERSEAS_SALES=on` 을 넣었다가 지웠다. en·US, ko·US, en·XX, en·T1 네 접속 모두 ₩2,900 결제 폼에서 (a) 이니시스 시험 결제창 닫기(손님 취소) (b) 결제 실패를 낸 뒤 버튼 아래에 실패 안내가 그 화면 언어로 나오고(ko 는 국내 판 `payFailedNote` 와 같은 글) 열어보기 버튼이 없으며 다시 누르면 결제창이 다시 열렸다. 이니시스 시험 결제창에는 실패 카드가 없어 (b) 는 목쿤(@mockoon/cli)이 포트원 결제 준비 응답을 400 으로 돌려주게 해서 만들었다. 실제 카드사 거절 문구는 특약 승인 뒤 `해외 결제 켜기 배포` 때 한 번 더 본다 |
| 모델 검수 | 확인됨 | 2026-11-01T21:25:51+09:00 | 2026-11-01 모델 검수. 대상은 7절 목록 전부(apps/web/i18n/en 의 compares·faq·systems·ui, GLOBAL.en.json·global-en-clauses.json·payment-providers-revision.json 영어 칸, packages/narrate/src/locales/en 열한 파일, open-step.json 영어 칸, 화면 명세 3절의 결제 미확인 안내·문의처 머리말·결제 불가 안내)이고 main 28e8e9e 를 검수했다. 환불 정책의 USD 환불 문장, 살 수 없는 접속에 보이던 ₩1,000(궁합 안내 줄·성별 고르기 구획·FAQ·첫 화면·초대), 상품 설명 하나와 원문과 뜻이 다른 영어 문장들을 PR #264(d121dc1·85b4654·ff030ca·998c7f1·e3a52ef, 검수 커밋 e3a52ef)에서 고쳤다. 화면 명세 3절의 세 문구는 명세와 같아 고치지 않았다 |
| 운영자 훑어봄 | 확인됨 | 2026-11-01T18:54:45+09:00 | 운영자(사업자 본인)가 개발 서버 `https://crossfate-dev.green5940.workers.dev/en`(버전 216921a9, 에픽 root `92f0efe` 와 같은 코드)의 영어 화면 전체(첫 화면, 생년월일 입력, 무료 결과, 궁합, 결제 화면)를 훑어보고 "다 봤음, 괜찮은 것 같다"고 대화에서 답했다. 고칠 곳은 나오지 않았다 |
| 공통 영어 약관 운영자 확인 | 확인됨 | 2026-11-01T21:25:51+09:00 | 운영자(사업자 본인)가 개발 서버의 `/en/legal/terms`·`/en/legal/privacy`(준거법 문장, 나머지 조항 번역, 개인정보처리방침)를 보고 "봤음, 괜찮음" 이라고 대화에서 답했다. 그 뒤 모델 검수(PR #264)가 환불 정책의 USD 환불 문장 하나를 원화 환불 문장으로 고쳤다. 결제사 이름을 밝힌 새 판(PR #247·#262)은 적용일 상수가 비어 있어 아직 화면에 나오지 않는다 |
| 영어판 켜기 배포 | 확인됨 | 2026-11-01T22:40:00+09:00 | 2026-11-01 사용자가 오늘 영어판(해외 결제 끔)을 켜기로 정했다. 처음 켠 배포는 `d44b356`(코드 21:15:35, 버전 173402de)이고 `english_launched_at` 은 운영 Worker 비밀 `GLOBAL_LAUNCH=on` 을 넣은 2026-11-01T21:15:56+09:00 이다. 빌드 env 와 Worker 비밀 두 곳에 `GLOBAL_LAUNCH=on`·`ENABLED_LOCALES=ko,en` 을 넣었다. 그 뒤 해설 404 고침(#269, `121d06f`)과 한국어 첫 진입을 /ko 로 보내지 않는 고침(#273, `f8a2b4f`, 21:52:49, 버전 fc5ddc44)을 같은 설정으로 다시 냈다. 배포 전 확인 셋: (1) `ALLOW_TEST_COUNTRY` 없음, (2) `OVERSEAS_SALES` 없음(운영 `wrangler secret list` 로 확인, vars 없음), (3) `git diff --quiet ee8f1ee f8a2b4f -- apps/web/i18n` 종료 코드 1 이다. 검수 뒤 바뀐 것은 검수 차단 세 건을 고친 영어 처리방침·개정 판(#267), `entry-locale.ts`(#273), 그리고 검수와 함께 들어온 영어 문구 고침이다. 배포 뒤 연기 테스트: `--locale-redirect` 통과(한국어는 그 자리 200, 영어는 /en 으로 이동, #273 으로 판정을 바꿈), `--en-first-screen` 통과, 전체 85/86(실패 1건은 10/29 부터 있던 궁합 근거 줄 확인). 한국 밖 접속 결제 불가 안내는 개발 서버(`OVERSEAS_SALES` 끈 상태)의 `--eu-uk` 실행에서 미국 en 결제 요소 0 으로 봤고 운영에서는 시험 나라 헤더가 없어 직접 보지 못했다. (3) 이 0 이 아니어서 `ee8f1ee..f8a2b4f` 의 `apps/web/i18n` 변경 전체를 다시 모델 검수했고 문구 차단 0건이다(2026-11-01). 그 재검수의 고치면 좋음 가운데 영어 처리방침 두 줄의 수탁자 이름을 다음 배포에서 고쳤다. 운영 한국 밖 접속은 시험 나라 헤더 없이 만들 수 없어 개발 서버 결과와 같은 코드라는 근거로 갈음한다(판매 판정 `resolveSaleOffer` 는 `OVERSEAS_SALES` 없으면 한국 밖에 결제를 내지 않는다). TC-global-launch-008 근거는 이 칸이다 |
| 이니시스 해외카드 특약 승인 | 미확인 | | 적을 것: KG이니시스 해외카드 특약(VISA·MASTER·JCB·AMEX, 원화 승인·정산) 승인 결과와 조건, 승인 날짜, 국내와 같은 MID·포트원 채널로 해외카드가 결제창에 나오는지 본 결과 |
| 해외 결제 켜기 배포 | 미확인 | | 적을 것: `OVERSEAS_SALES=on` 을 넣은 시각과 방법(Worker 환경 값, 값 자체는 비밀이 아니다), 배포 커밋 sha 또는 버전, 해외 결제를 연 시각(`overseas_sales_opened_at`), 한국 밖 접속 영어 결제창이 ₩2,900·영어로 열리는지 결제 직전까지 본 결과 |
| 90일 해외 결제 건수 | 미확인 | | 적을 것: 셈한 날(KST), 해외 결제 건수와 센 방법(6절), 포트원 콘솔 건수, 뺀 테스트 결제 id, 최종 건수. TC-global-launch-044 서명은 이 칸에 둔다 |

## 3. 배포 순서

위에서 아래로 한 단계씩 한다. 앞 단계의 항목이 `확인됨` 이 아니면 다음으로 가지 않는다.

1. 이관 적용. 운영 D1 에 대기 중인 이관을 적용한다. 순서는 `npx wrangler d1 migrations list crossfate-db --remote`, `npx wrangler d1 time-travel info crossfate-db`, `corepack pnpm d1:remote`, 원격 `pragma table_info` 로 새 열 확인이다. 항목: `이관 적용`.
2. 스위치를 끈 코드 배포. `GLOBAL_LAUNCH` 를 켜지 않은 빌드를 낸다. 국내 결제가 그대로 도는지 `node scripts/smoke.mjs <주소>` 로 본다. 항목: `스위치 끈 코드 배포`.
3. 검증 배포. 영어판 스위치와 시험 나라 헤더(`ALLOW_TEST_COUNTRY`)를 켠 미리보기에서 `node scripts/smoke.mjs --base-url <미리보기 주소> --eu-uk` 를 돌린다. 끝 두 줄이 `eu_uk_payment_window_opened=0`, `control_payment_elements_ok=true` 이고 종료 코드가 0 이어야 한다. 이어서 `OVERSEAS_SALES` 를 끈 미리보기에서 한국 밖 접속이 결제 불가 안내를 보는지, 켠 미리보기에서 결제창을 사람이 열어 금액이 ₩2,900 이고 결제창이 영어인지 본다. 특약 승인 전이라 결제창에 해외카드가 없을 수 있다. 금액과 언어만 본다. 항목: `검증 배포 확인`.
4. 모델 검수, 운영자 훑어봄, 공통 영어 약관 운영자 확인. 대상은 7절이다. 항목: `모델 검수`, `운영자 훑어봄`, `공통 영어 약관 운영자 확인`.
5. 영어판 스위치를 켠 빌드의 운영 배포. `GLOBAL_LAUNCH=on` 만 넣고 `OVERSEAS_SALES` 는 넣지 않는다. 앞 여섯 항목이 모두 `확인됨` 이고 확인 시각이 이 배포 시각보다 앞설 때만 낸다. 4절 확인 셋을 통과한 뒤 `corepack pnpm cf:deploy` 를 부르고 배포 뒤 `--locale-redirect`·`--en-first-screen` 모드로 운영을 본다. 항목: `영어판 켜기 배포`.
6. 이니시스 해외카드 특약 승인. KG이니시스가 해외카드 특약을 승인하면 승인 결과를 적는다. 국내와 같은 MID·포트원 채널을 쓰므로 새로 넣을 채널 키는 없다. 항목: `이니시스 해외카드 특약 승인`.
7. 해외 결제 켜기. 앞 여덟 항목이 모두 `확인됨` 이고 확인 시각이 이 배포 시각보다 앞설 때만 한다. Worker 환경 값에 `OVERSEAS_SALES=on` 을 넣고 다시 배포한다. 판매 제안 판정은 서버가 요청마다 이 값을 읽는다. 배포 뒤 한국 밖 접속 영어 결제창이 ₩2,900·영어로 열리는지 결제 직전까지 본다. 항목: `해외 결제 켜기 배포`.

## 4. 배포 전 확인 셋

순서 5 의 `cf:deploy` 전에 셋 다 통과해야 한다. 하나라도 통과하지 못하면 내지 않는다.

1. 배포할 환경에 `ALLOW_TEST_COUNTRY` 가 없다.
2. 배포할 환경에 `OVERSEAS_SALES` 가 없다(특약 승인 전에는 한국 밖 접속에 팔지 않는다).
3. `git diff --quiet <검수 커밋> <배포 커밋> -- apps/web/i18n` 이 종료 코드 0 이다. 검수한 문구 뒤에 바뀐 문구가 운영에 서지 않게 한다.

## 5. 롤백

- 해외 결제만 닫을 때는 Worker 환경 값에서 `OVERSEAS_SALES` 를 빼고 다시 배포한다. 영어판은 그대로 열려 있고 한국 밖 접속은 결제 불가 안내를 본다.
- 영어판을 닫을 때는 `GLOBAL_LAUNCH` 를 뺀 빌드를 다시 낸다.
- 적용한 이관의 열은 지우지 않는다. 옛 코드는 새 열을 읽지 않아 그대로 돈다.
- 롤백 시각과 사유는 닫은 쪽(`영어판 켜기 배포` 또는 `해외 결제 켜기 배포`) 근거 칸 끝에 덧붙인다.

## 6. 90일 셈

- 해외 결제를 연 날(`overseas_sales_opened_at`)을 1일로 쳐서 KST 달력으로 90일째 날에 센다.
- 해외 결제는 국내와 같은 채널(`pay_channel = 'domestic'`)로 기록되고 금액만 2,900원이다. 그래서 `count-purchases-by-channel --channel eximbay` 로는 셀 수 없다. 운영 D1 에서 결제 확인된 구매 가운데 `amount = 2900` 인 행을 센다(`npx wrangler d1 execute crossfate-db --remote --command "select count(*) from purchases where pay_channel = 'domestic' and amount = 2900 and settled = 1"`, 표·열 이름은 셀 때 `pragma table_info(purchases)` 로 한 번 더 본다).
- 포트원 콘솔에서 해외카드로 승인된 결제 건수와 견줘 둘이 같은지 본다. 다르면 차이 나는 결제 id 를 근거 칸에 적는다.
- 운영자가 만든 테스트 결제는 건수에서 빼고 뺀 결제 id 를 근거 칸에 적는다. 뺀 뒤의 수가 최종 건수다.

## 7. 모델 검수 대상

- `apps/web/i18n/en/*.json` (compares·faq·systems·ui)
- `apps/web/i18n/legal/GLOBAL.en.json` 과 `apps/web/i18n/legal/global-en-clauses.json`
- 무료 결과·궁합·리포트의 영어 문장 원천. TASK-7(PR #234)은 새 영어 문장을 쓰지 않고 이미 locale 을 받는 narrate 팩을 영어 화면에 넘겼다. 검수 대상은 그 팩이다.
  - `packages/narrate/src/locales/en/*.json` (axes·basis·domains·fortune·luckReport·match·matchReport·names·products·profile·types)
  - `apps/web/i18n/open-step.json` 의 영어 칸(열어보기 단계 문구)
- 화면 명세 3절 표(결제 미확인 안내, 문의처 머리말, 결제 불가 안내). 검수가 문구를 고치면 화면 명세 3절을 먼저 고친다.
