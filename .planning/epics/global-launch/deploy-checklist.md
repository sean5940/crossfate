# global-launch 영어판 배포 체크리스트

운영자가 위에서 아래로 따라가며 2절 표의 칸을 채운다. ADR-0015 2절의 배포 순서와 6절의 체크리스트 자리를 옮겼다. `apps/web/scripts/lib/launch-checklist.ts` 의 `parseLaunchChecklist` 가 이 파일의 2절 표를 읽고 `checkLaunchReadiness` 가 영어판을 켜도 되는지 판정한다.

## 1. 쓰는 법

- 운영 D1 반영(`d1:remote`)과 운영 배포(`cf:deploy`)는 사용자 승인을 받은 뒤에 한다.
- `wrangler` 와 `corepack pnpm` 명령은 `apps/web` 에서 실행한다. 스크립트 경로는 저장소 뿌리 기준이다.
- 확인 시각은 초까지 적고 오프셋이 붙은 ISO 8601 로 적는다(`2026-11-09T09:00:00+09:00`). 오프셋이 없는 값은 파서가 거절한다. 시각끼리는 글자가 아니라 `parseIsoWithOffset` 로 읽어 견준다.
- 상태 칸에는 `확인됨`, `해당 없음`, `미확인` 셋 중 하나만 적는다. 처음에는 모두 `미확인` 이고 확인 시각은 비어 있다.
- 2절 표의 근거 칸에는 `|` 를 쓰지 않는다. 쓰면 칸이 밀려 파서가 근거를 잘못 읽는다. 표의 첫 칸에 항목 이름을 쓰는 곳은 2절 표뿐이다.
- 접근 토큰, 운영 채널 키 값, 비밀 값은 어디에도 적지 않는다. 키는 등록한 시각만 적는다.
- 영어판을 켜도 되는 때는 앞 일곱 항목이 모두 `확인됨` 이고 각 확인 시각이 켜는 배포 시각보다 앞설 때뿐이다. `해당 없음` 은 확인됨으로 세지 않는다. 뒤 두 항목(`영어판 켜기 배포`·`90일 해외 결제 건수`)은 켠 뒤에 채운다.
- 시험 나라 헤더는 운영에서 읽히지 않는다. EU·영국 연기 테스트(`--eu-uk`)는 검증 배포에서만 돈다.

## 2. 항목 표

| 항목 | 상태 | 확인 시각 | 근거 |
|---|---|---|---|
| 이관 적용 | 확인됨 | 2026-10-31T19:11:40+09:00 | `0007_purchase_currency_channel.sql` 을 운영 D1 crossfate-db 에 적용했다. 대기 목록은 0007 하나였고 적용 전 북마크는 `000000d9-00000000-00005115-fa3b86de8e1e10396ebb352fdc0ba1fd` 다. 원격 pragma 로 currency(기본 'KRW')·pay_channel(기본 'domestic')·settle_failure·settle_checked_at 네 열을 확인했다 |
| 스위치 끈 코드 배포 | 확인됨 | 2026-10-31T19:14:07+09:00 | main `9a80aa5`(PR #245 에픽 머지)를 `GLOBAL_LAUNCH` 없이 `cf:deploy` 로 냈다. 버전 `919b4180-760c-4174-9286-584381351ecd`, 롤백 지점 `fdcfe88e-60bf-47e5-96b8-4bdc42599209`. 운영 비밀에 GLOBAL_LAUNCH·ALLOW_TEST_COUNTRY 가 없다. `node scripts/smoke.mjs https://crossfate.app` 합계 줄 `84/85 통과, 2건 건너뜀`(실패 1건은 10/29 배포 때와 같은 궁합 근거 줄 확인). 운영 한국어 결과에서 LIVE KG이니시스 결제창이 1,000원으로 열리는 것을 결제 직전까지 확인했다. `/` `/ko` `/legal/terms` 200, `/en` 404 |
| 검증 배포 확인 | 미확인 | | 적을 것: 미리보기 주소, 커밋 sha, `--eu-uk` 끝 두 줄, AC-global-launch-009·030·036 사람 확인 결과, 결제창 금액 표시 US$1.99. TC-global-launch-012 서명(미리보기 주소·커밋 sha·`--eu-uk` 끝 두 줄), TC-global-launch-039 서명(결제창 금액 US$1.99), TC-global-launch-043 서명(사람 확인 결과), TC-global-launch-051 서명(나라 정보 없음 접속은 만들 수 없어 XX 와 T1 두 값만 본 결과) |
| 엑심베이 가맹 승인과 운영 채널 키 | 미확인 | | 적을 것: 승인 결과와 조건, `PORTONE_EXIMBAY_CHANNEL_KEY` 등록 시각(값은 적지 않는다) |
| 모델 검수 | 미확인 | | 적을 것: 검수한 대상 목록(7절), 고친 내용 또는 고친 커밋, 검수 날짜, 검수한 커밋 sha |
| 운영자 훑어봄 | 확인됨 | 2026-11-01T18:54:45+09:00 | 운영자(사업자 본인)가 개발 서버 `https://crossfate-dev.green5940.workers.dev/en`(버전 216921a9, 에픽 root `92f0efe` 와 같은 코드)의 영어 화면 전체(첫 화면, 생년월일 입력, 무료 결과, 궁합, 결제 화면)를 훑어보고 "다 봤음, 괜찮은 것 같다"고 대화에서 답했다. 고칠 곳은 나오지 않았다 |
| 공통 영어 약관 운영자 확인 | 미확인 | | 적을 것: 준거법 문장 확인, 다른 조항 번역 확인, 개인정보처리방침 확인 결과 |
| 영어판 켜기 배포 | 미확인 | | 적을 것: 배포 커밋 sha, 영어판을 연 시각(`english_launched_at`), 배포 전 확인 셋(4절)의 결과, `git diff --quiet` 종료 코드, 배포 뒤 연기 테스트 결과(`--locale-redirect`·`--en-first-screen`). TC-global-launch-008 서명은 이 칸에 둔다 |
| 90일 해외 결제 건수 | 미확인 | | 적을 것: 셈한 날(KST), `count-purchases-by-channel` 출력 건수, 포트원 콘솔 건수, 뺀 테스트 결제 id, 최종 건수. TC-global-launch-044 서명은 이 칸에 둔다 |

## 3. 배포 순서

위에서 아래로 한 단계씩 한다. 앞 단계의 항목이 `확인됨` 이 아니면 다음으로 가지 않는다.

1. 이관 적용. 운영 D1 에 대기 중인 이관을 적용한다. 순서는 `npx wrangler d1 migrations list crossfate-db --remote`, `npx wrangler d1 time-travel info crossfate-db`, `corepack pnpm d1:remote`, 원격 `pragma table_info` 로 새 열 확인이다. 항목: `이관 적용`.
2. 스위치를 끈 코드 배포. `GLOBAL_LAUNCH` 를 켜지 않은 빌드를 낸다. 국내 결제가 그대로 도는지 `node scripts/smoke.mjs <주소>` 로 본다. 항목: `스위치 끈 코드 배포`.
3. 검증 배포. 스위치와 시험 나라 헤더(`ALLOW_TEST_COUNTRY`)를 켜고 엑심베이 테스트 채널 키를 쓴 미리보기에서 `node scripts/smoke.mjs --base-url <미리보기 주소> --eu-uk` 를 돌린다. 끝 두 줄이 `eu_uk_payment_window_opened=0`, `control_payment_elements_ok=true` 이고 종료 코드가 0 이어야 한다. 이어서 결제창을 사람이 열어 금액이 US$1.99 로 보이는지 본다. 항목: `검증 배포 확인`.
4. 엑심베이 가맹 승인과 운영 채널 키 등록. 키는 `wrangler secret put PORTONE_EXIMBAY_CHANNEL_KEY` 로 넣고 값은 어디에도 적지 않는다. 항목: `엑심베이 가맹 승인과 운영 채널 키`.
5. 모델 검수, 운영자 훑어봄, 공통 영어 약관 운영자 확인. 대상은 7절이다. 항목: `모델 검수`, `운영자 훑어봄`, `공통 영어 약관 운영자 확인`.
6. 스위치를 켠 빌드의 운영 배포. 앞 일곱 항목이 모두 `확인됨` 이고 확인 시각이 이 배포 시각보다 앞설 때만 낸다. 4절 확인 셋을 통과한 뒤 `corepack pnpm cf:deploy` 를 부르고 배포 뒤 `--locale-redirect`·`--en-first-screen` 모드로 운영을 본다. 항목: `영어판 켜기 배포`.

## 4. 배포 전 확인 셋

순서 6 의 `cf:deploy` 전에 셋 다 통과해야 한다. 하나라도 통과하지 못하면 내지 않는다.

1. 배포할 환경에 `ALLOW_TEST_COUNTRY` 가 없다.
2. `PORTONE_EXIMBAY_CHANNEL_KEY` 에 운영 키가 등록돼 있다(등록 시각만 근거 칸에 적는다).
3. `git diff --quiet <검수 커밋> <배포 커밋> -- apps/web/i18n` 이 종료 코드 0 이다. 검수한 문구 뒤에 바뀐 문구가 운영에 서지 않게 한다.

## 5. 롤백

- 영어판을 닫을 때는 `GLOBAL_LAUNCH` 를 뺀 빌드를 다시 낸다.
- 적용한 이관의 열은 지우지 않는다. 옛 코드는 새 열을 읽지 않아 그대로 돈다.
- 롤백 시각과 사유는 `영어판 켜기 배포` 근거 칸 끝에 덧붙인다.

## 6. 90일 셈

- 영어판을 연 날(`english_launched_at`)을 1일로 쳐서 KST 달력으로 90일째 날에 센다.
- 건수는 `node scripts/ops/count-purchases-by-channel.mjs --channel eximbay (--local | --remote) [--env <이름>]` 의 출력으로 센다. 운영은 `--remote` 다. 출력 끝 JSON 의 `count` 가 건수이고 `refunded` 는 환불 수다.
- 포트원 콘솔의 엑심베이 채널 결제 건수와 견줘 둘이 같은지 본다. 다르면 차이 나는 결제 id 를 근거 칸에 적는다.
- 운영자가 만든 테스트 결제는 건수에서 빼고 뺀 결제 id 를 근거 칸에 적는다. 뺀 뒤의 수가 최종 건수다.

## 7. 모델 검수 대상

- `apps/web/i18n/en/*.json` (compares·faq·systems·ui)
- `apps/web/i18n/legal/GLOBAL.en.json` 과 `apps/web/i18n/legal/global-en-clauses.json`
- 무료 결과·궁합·리포트의 영어 문장 원천. TASK-7(PR #234)은 새 영어 문장을 쓰지 않고 이미 locale 을 받는 narrate 팩을 영어 화면에 넘겼다. 검수 대상은 그 팩이다.
  - `packages/narrate/src/locales/en/*.json` (axes·basis·domains·fortune·luckReport·match·matchReport·names·products·profile·types)
  - `apps/web/i18n/open-step.json` 의 영어 칸(열어보기 단계 문구)
- 화면 명세 3절 표(결제 미확인 안내, 문의처 머리말, 결제 불가 안내). 검수가 문구를 고치면 화면 명세 3절을 먼저 고친다.
