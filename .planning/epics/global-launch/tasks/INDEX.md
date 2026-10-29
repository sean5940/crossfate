<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-10-29
last-reviewed: 2026-10-29
status: active
epic-key: global-launch
input-docs:
  - .planning/epics/global-launch/brief.md
related:
  - .planning/epics/global-launch/context/TASK-0a.md
  - .planning/epics/global-launch/context/TASK-0b.md
  - .planning/epics/global-launch/context/TASK-6.md
  - .planning/epics/global-launch/context/TASK-11.md
  - .planning/epics/open-to-unlock/tasks/INDEX.md
supersedes: null
superseded-by: null
---

# global-launch — Task Index

## 1. 개요

꺼져 있던 로케일 en 을 스위치 `GLOBAL_LAUNCH` 하나로 켜고, 로케일 없는 경로의 첫 진입을 브라우저 언어로 en·ko 에 보내며, 가격·통화·결제 채널을 접속 나라(모르면 화면 언어)로 정해 해외 판매 접속에는 포트원 엑심베이 채널 USD 1.99 로 판다. EU·영국 접속(38개 나라 코드)은 화면과 서버 모두 결제를 막고 무료 결과만 연다. 엑심베이 결제는 결제 키와 USD 199 상수를 대조한 뒤에만 결제 확인하고 어긋나면 리포트 자리에 결제 미확인 안내와 문의처를 보인다. 영어 화면의 약관 세 페이지는 공통 영어 판 하나이고 환불은 결제한 통화·금액 그대로다. 운영 켜기는 배포 체크리스트(모델 검수·운영자 훑어봄·가맹 승인)를 마친 뒤의 빌드다.

첫 계획이다. 진입 웨이브는 TASK-0a(스텁)·0d(테스트 환경)·0b(인수 테스트)와 머지 게이트 TASK-0m 이고 구현 task 는 열한 개다. TASK-0c 는 만들지 않았다(N절).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0012·0013 2·6절 원문과 Source 대응), [context/TASK-6.md](../context/TASK-6.md)(ADR-0014 2·6절 원문), [context/TASK-11.md](../context/TASK-11.md)(ADR-0015 2·6·7절 원문), [context/TASK-0b.md](../context/TASK-0b.md)(테스트 계획 원문)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync global-launch     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify global-launch   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0012~0015 6절의 새 심볼과 시험 진입점을 타입 기본값 스텁으로 두고 ADR N절이 TASK-0a 에 맡긴 Source 대응을 적는다 | todo | _N/A_ | 5 |
| [TASK-0b](./TASK-0b.md) | 테스트 계획의 자동 TC 45개를 인수 테스트로 쓰고 TASK-0a 스텁 대상으로 컴파일되며 assertion 으로 실패하는지 확인한다 | todo | TASK-0a, TASK-0d | 5 |
| [TASK-0d](./TASK-0d.md) | global-launch TC 가 함께 쓸 독립 나라 표·셈 도우미 머리 단언·픽스처·환경 값 도우미를 QA 경로 지원 모듈에 두고 이 저장소에서 서는지 확인한다 | todo | TASK-0a | 4 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·인수 테스트·테스트 환경)가 epic root 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0b, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | Worker 진입점이 접속 나라를 내부 헤더 하나로 늘 덮어써 넘기고 순수 함수가 접속 갈래 다섯을 정한다 | todo | TASK-0m | 4 |
| [TASK-2](./TASK-2.md) | 구매 기록에 통화·결제 채널·결제 미확인 칸 넷을 이관으로 더하고 세 저장소에 결제 시작·엑심베이 결제 확인·결제 미확인 기록 메서드와 채널별 세기를 둔다 | todo | TASK-0m | 4 |
| [TASK-3](./TASK-3.md) | 판매 제안 순수 함수와 결제 시작 서버 함수가 접속 갈래·화면 언어로 가격·통화·채널을 정하고 EU·영국과 빈 엑심베이 키를 구매 기록 전에 결과 코드로 거절한다 | todo | TASK-0m, TASK-1, TASK-2 | 4 |
| [TASK-4](./TASK-4.md) | 엑심베이 결제 확인을 결제 키 대조와 USD 199 상수 대조 뒤에만 하고 어긋난 결제는 결제 미확인으로 남겨 리포트 자리에 안내와 문의처를 보인다 | todo | TASK-0m, TASK-2, TASK-3 | 4 |
| [TASK-5](./TASK-5.md) | 환불 스크립트가 엑심베이 달러 구매를 국내와 같은 판정으로 보고 구매 기록의 통화·금액 그대로 취소를 요청하며 채널별 결제 확인 건수 스크립트를 둔다 | todo | TASK-0m, TASK-2, TASK-3, TASK-4 | 4 |
| [TASK-6](./TASK-6.md) | 스위치 GLOBAL_LAUNCH 로 로케일 en 을 켜고 로케일 없는 경로의 첫 진입을 브라우저 언어로 en·ko 경로에 보내며 영어 문구 파일에 한국어 키를 모두 채운다 | todo | TASK-0m, TASK-1 | 4 |
| [TASK-7](./TASK-7.md) | 무료 결과·궁합 문장과 리포트 원천·읽기 함수·열어보기 요청이 끝 인자 locale 을 받아 영어 화면에서 영어 문장과 영어 열어보기 단계를 낸다 | todo | TASK-0m, TASK-4, TASK-6 | 4 |
| [TASK-8](./TASK-8.md) | 영어 화면의 약관 세 페이지가 접속 나라와 상관없이 공통 영어 판 GLOBAL.en 하나를 읽고 환불 정책에 국내와 같은 기준과 결제 통화 그대로 환불 문장을 둔다 | todo | TASK-0m, TASK-4, TASK-6 | 3 |
| [TASK-9](./TASK-9.md) | 결과·궁합 페이지의 유료 상품 안내 자리가 판매 제안 하나로 가격 줄·구매 버튼을 보이거나 EU·영국 접속에 결제 불가 안내만 보이고 무료 결과는 나라와 상관없이 같다 | todo | TASK-0m, TASK-3, TASK-7 | 4 |
| [TASK-10](./TASK-10.md) | 결제 화면이 판매 제안으로 가격 줄과 공용 결제 흐름을 그리거나 EU·영국 접속에 결제 불가 화면만 그리고 진행·실패·거절 뒤 안내를 화면 언어로 보이며 영어 고지와 공통 영어 판 링크를 단다 | todo | TASK-0m, TASK-3, TASK-8, TASK-9 | 4 |
| [TASK-11](./TASK-11.md) | 영어판 배포 체크리스트와 배포 준비 판정, 연기 테스트의 EU·영국 모드를 두어 검증 배포의 사람 확인과 영어판 켜기·90일 지표를 기록할 자리를 만든다 | todo | TASK-0m, TASK-5, TASK-10 | 4 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (스텁·시험 진입점·Source 대응표)
  ↓
TASK-0d (지원 모듈·환경 확인)
  ↓
TASK-0b (자동 TC 45개, red-first)
  ↓
TASK-0m [머지 게이트, 상태 칸은 L0 몫]
  ↓
TASK-1 (나라 헤더·접속 갈래)  ‖  TASK-2 (구매 기록 칸·이관·저장소)
  ↓
TASK-3 (판매 제안·결제 시작, 1·2)  ‖  TASK-6 (로케일 en·첫 진입·문구 키, 1)
  ↓
TASK-4 (엑심베이 결제 확인·결제 미확인, 2·3)
  ↓
TASK-5 (환불·세기 스크립트, 2·3·4)  ‖  TASK-7 (영어 결과·리포트, 4·6)  ‖  TASK-8 (공통 영어 약관, 4·6)
  ↓
TASK-9 (안내 자리, 3·7)
  ↓
TASK-10 (결제 화면, 3·8·9)
  ↓
TASK-11 (배포 체크리스트·연기 테스트, 5·10)
```

- 크리티컬 패스: TASK-0a → 0d → 0b → 0m → 1 → 3 → 4 → 7 → 9 → 10 → 11.
- 같은 파일 때문에 생긴 의존: `worker.ts`(1 → 6), `app/actions.ts`(3 → 4), `server/payment/channel.ts`(2 → 3), `server/open-step/report-view.ts`·`ReportArea.tsx`(4 → 7), 결과·궁합 페이지(7 → 9), `components/global-launch/` 의 결제 불가 안내·문구(9 → 10). import 로 생긴 의존: 1 → 3(`classifyAccess`), 2 → 3·4·5(저장소 메서드), 4 → 5(`getPaymentLookup`), 4 → 8(`getRefundContact` 값이 `GLOBAL.en.json` 에 든다), 6 → 7·8(`AppLocale`·en 라우트), 8 → 10(`legalHref`), 5·10 → 11(스크립트 경로·선택자).
- 나눠 맡은 TC(pipeline 「뒤 task 와 나눈 TC」): TC-global-launch-002·003 은 TASK-7(무료 결과 영어)과 TASK-9(안내 자리 영어, 페이지 전체 한글 0), TC-global-launch-045 는 TASK-4(결제 미확인 갈래)와 TASK-7(영어 제목), TC-global-launch-046 은 TASK-4(결제 미확인 판정·문의처 값)와 TASK-8(`GLOBAL.en.json` 에 문의처 값)이 함께 V 로 둔다. 뒤 task 가 앞 task 에 직간접으로 기댄다. 여러 task 에 걸친 흐름 TC(006·042)는 마지막 통합 task TASK-10 하나에 둔다.
- 사람 대기: TASK-0a·0b·0d PR 머지(TASK-0m), 상류 확인 요청(N절)의 답, S5 뒤 epic root 의 main 머지, 그 뒤 TASK-11 체크리스트를 따른 배포 여섯 단계(이관 적용·시크릿 등록·배포는 사람 몫), device_manual TC 여섯(008·012·039·043·044·051)의 서명.

### 커버리지

| 대상 | task V |
|---|---|
| REQ-global-launch-001·003·021·024, UX-global-launch-01·06 | TASK-6(TC-001·004·005·035·036·041), TASK-10(TC-006) |
| REQ-global-launch-002·008 | TASK-7(TC-002·003·016·017), TASK-9(TC-002·003) |
| REQ-global-launch-004 | TASK-11(TC-007·008) |
| REQ-global-launch-005·006·019·023 | TASK-3(TC-011·033), TASK-10(TC-009·010·032·040), TASK-11(TC-012) |
| REQ-global-launch-007·009·025, UX-global-launch-02·03 unconfirmed | TASK-4(TC-013·014·015·045·046), TASK-2(TC-018), TASK-7(TC-045), TASK-8(TC-046) |
| REQ-global-launch-010·011·012·013, NFR-global-launch-01 | TASK-1(TC-021·022), TASK-3(TC-020), TASK-9(TC-023·024), TASK-10(TC-019·042), TASK-11(TC-043) |
| REQ-global-launch-014·020 | TASK-1(TC-022), TASK-6(TC-026), TASK-9(TC-025·034) |
| REQ-global-launch-015·017, UX-global-launch-05 | TASK-8(TC-027·029) |
| REQ-global-launch-016, UX-global-launch-04 | TASK-10(TC-028) |
| REQ-global-launch-018 | TASK-5(TC-030·031) |
| REQ-global-launch-022 | TASK-10(TC-037·038·049·050), TASK-11(TC-039·051) |
| REQ-global-launch-026 | TASK-10(TC-047·048) |
| NFR-global-launch-02 | TASK-5(세기 스크립트), TASK-11(TC-044) |
| AC-global-launch-001~006 | TASK-6(TC-001·004·005), TASK-7·9(TC-002·003), TASK-10(TC-006), TASK-11(TC-007·008) |
| AC-global-launch-007~012 | TASK-10(TC-009·010), TASK-3(TC-011), TASK-11(TC-012), TASK-4(TC-013~015), TASK-7(TC-016·017), TASK-2(TC-018) |
| AC-global-launch-013~017 | TASK-10(TC-019), TASK-3(TC-020), TASK-1(TC-021·022), TASK-9(TC-023·024·025), TASK-6(TC-026) |
| AC-global-launch-018~023 | TASK-8(TC-027·029), TASK-10(TC-028·032), TASK-5(TC-030·031), TASK-3(TC-033) |
| AC-global-launch-024·025 | TASK-10(TC-042), TASK-11(TC-043·044) |
| AC-global-launch-026~032 | TASK-9(TC-034), TASK-6(TC-035·036·041), TASK-10(TC-037·038·040), TASK-11(TC-039) |
| AC-global-launch-033~036 | TASK-4(TC-045·046), TASK-7(TC-045), TASK-8(TC-046), TASK-10(TC-047~050), TASK-11(TC-051) |

테스트 계획의 TC 51개(001~051)는 모두 어느 task 의 V 에 있다. 자동 TC 45개(oracle integration 서른아홉, widget 여섯)는 TASK-0b 가 쓰고(`authors`), device_manual TC 여섯(008·012·039·043·044·051)은 TASK-11 의 V 가 체크리스트 근거 칸과 연기 테스트로 서명을 준비한다. `baseline: green` 은 테스트 계획에 없다.

## N. Notes

- 첫 계획(S4a 반복 1). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001(`cic-0001-local-gates`, 필수, `corepack pnpm test --exclude '**/acceptance/**'` 포함 다섯 명령)과 CIC-0002(`cic-0002-acceptance`, 비필수, `corepack pnpm test test/acceptance integration_test/acceptance`)가 이미 있고 `pull_request` 트리거에 브랜치 필터가 없어 `epic/global-launch` 로 가는 task PR 에서 돈다. ADR-0015 7절은 새 job·새 CIC 를 두지 않았다. 그래서 `plan-infra-05` 는 해당 없다(인수 테스트가 필수 체크에서 이미 빠져 있다). 로컬 게이트 `ultra.config.json` 은 이 세션이 읽을 수 없는 경로(작업 디렉토리 밖 심볼릭 링크)라 확인하지 못했고 ADR-0015 7절의 "로컬 게이트와 차이 없다" 를 따른다. 모든 task V 의 CIC-0001 명령은 그 다섯 줄이다.
- TASK-0d 를 만든 까닭: 테스트 계획이 integration 층을 서른아홉 TC 에 배정했다(`plan-qa-05`). nextjs 라 공유 설정 파일 대신 지원 모듈과 `env:` 테스트로 환경을 세운다.
- 웹 venture 해당 없음: 입력 사본에 Product `epics/global-launch/release.json`·`analytics-spec.md` 가 없고 PRD·테스트 계획에 EVT·`observes` 가 없다. SEO·지표 이벤트·바닥 법적 링크 task(`plan-infra-08`·`plan-qa-06`)를 두지 않았다.
- risk 는 결제·결제 막기·첫 진입 이동을 건드리는 task(1·2·3·4·5·6·9·10)를 high 로 적었다. 최종값은 단계 루프의 규칙이 정한다.
- 상류 확인 요청(엔지니어 → PO·디자이너·QA·사람). 계획은 권고대로 두고 진행하되 답이 다르면 해당 task 를 blocked 로 둔다. 이 트랙은 질문 파일에 쓰지 않으므로 대화 세션이 옮긴다.
  1. ADR N절의 "TASK-0a 가 이 절에 적는다"(PO·사람): S4b 는 Product 를 쓰지 못한다. TASK-0a 대응표(PR 본문·구현 문서)와 `context/TASK-0a.md` 4절에 남기고 ADR N절로 옮기는 일은 PO·사람 몫이다.
  2. 첫 진입 이동의 자리와 꼴(엔지니어 → 디자이너·사람, ADR-0014 2절, 제안 표지 `[S3]`): ADR-0014 는 "기존 진입 미들웨어" 와 "이 에픽 전 ko 이동과 같은 상태 코드" 를 가정했지만 Source 에는 미들웨어가 없고 로케일 없는 경로를 `next.config.ts` 의 rewrite 가 안쪽에서 `/ko` 로 돌린다(이동 응답이 아니다, `apps/web/i18n/config.ts` `defaultLocaleRewrites`). 또 한국어 내부 링크(`localePath('ko', …)`)가 접두어 없는 주소를 만들어, 스위치를 켜면 `/ko/...` 를 보던 영어 브라우저 손님이 내부 링크를 누를 때마다 로케일 없는 경로로 들어가 en 으로 이동될 수 있다(AC-global-launch-028 의 뜻과 어긋남). 권고: (가) 이동은 `worker.ts` 에서 문서 요청에만 307 로 하고 ko 대상은 `/ko<경로>` 로 둔다, (나) 스위치가 켜지면 `localePath('ko', …)` 가 `/ko` 접두어를 붙인다. 답 전에는 TASK-6 이 (가)·(나)로 하고 PR 본문에 적는다. (나)가 이미 공유된 접두어 없는 링크를 깨지 않는 것은 rewrite 가 그대로라서다.
  3. 검증 배포의 나라 정보 없음 접속(엔지니어, 테스트 계획 N절 `design-engineer-03`): ADR-0012 6절 `withAccessCountryHeader` 는 시험 나라 헤더가 없으면 `cfCountry` 를 넣으므로 검증 배포에서 나라 정보 없음을 만들 수 없다. ADR-0015 2절 3 b 의 "헤더 없음" 을 빼는 것을 권고한다. TASK-11 체크리스트는 XX·T1 두 값으로 적고 나라 정보 없음은 TC-global-launch-050(자동)이 덮는다. 빈 시험 헤더 값의 뜻은 TASK-1 이 "헤더 없음" 으로 다룬다(`ALLOW_TEST_COUNTRY` 가 `'1'` 이어도 빈 값이면 `cfCountry`).
  4. 한국 접속 en 의 국내 채널 결제창 언어(PO, ADR-0012 N절 제안 표지 `[S2]`): 답 전에는 이 에픽 전 그대로(TASK-10 2절 제외).
  5. device_manual TC 서명 시점(PO): 012·039·043·051 은 검증 배포 뒤, 008 은 영어판 켜기 배포 뒤, 044 는 90일째 날이다. 008·044 는 S5 출구와 때가 어긋날 수 있어 PO 가 S5 에서 면제(WVR)나 서명 시점을 정한다.
  6. 리포트 자리·결제 화면 사전 자리(QA·엔지니어): Source 의 open-to-unlock 사전은 `apps/web/i18n/open-step.json`·`open-step-checkout.json` 으로 로케일 디렉터리 밖이다. ADR-0014 `flattenMessageKeys` 는 `apps/web/i18n/<locale>/` 만 보므로 TC-global-launch-004 가 이 두 사전의 en 키를 보지 않을 수 있다. 그 en 값은 TC-016·028 이 화면에서 본다. TASK-7·10 은 en 값 자리를 PR 본문에 적고, 키 짝 판정에 넣을지는 QA 가 S3 테스트 계획에서 정한다.
  7. 결제 확인 경로가 둘(엔지니어, ADR-0013 3절 리스크 둘째 행): Source 에 서버 액션 밖의 웹훅 결제 확인(`app/api/payment/webhook/route.ts`·`lib/payment/settle.ts`)이 있다. TASK-4 가 두 경로 모두 엑심베이 갈래를 `settleEximbayPayment` 로 보낸다(V3).
  8. 국내 채널 키 환경 값(QA, 테스트 계획 N절): `apps/web/lib/payment/config.ts` 의 `PORTONE_CHANNEL_KEY` 다. TC-global-launch-033 의 `<국내 키 이름>` 에 쓴다(TASK-0b 2절). 기존 `lib/payment/config.ts` 는 필수 환경 값 목록을 가진다. ADR-0013 `getPortOneConfig` 와 한 곳으로 모으는 일은 TASK-3 이다.
  9. Product `pipeline.yaml` 의 QA 쓰기 범위(사람): `dart_test.yaml`·`flutter_test_config.dart` 를 담아 nextjs 와 맞지 않는 것이 open-to-unlock 때와 같다. TASK-0b·0d 는 `test/acceptance/**`·`integration_test/acceptance/**` 안에서만 쓴다.
- S4b 워커는 Product 를 읽지 못해 설계 원문을 `context/` 네 파일과 brief.md 5절에 옮겼다. 원문과 다르면 원문이 이긴다. 이 세션이 읽은 Source 는 로컬 `epic/global-launch`(`f5662a4`)이고 `context/TASK-0a.md` 4절 값은 TASK-0a 가 원격 epic root 에서 다시 확인한다.
