<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-10-29
last-reviewed: 2026-11-06
status: active
epic-key: global-launch
input-docs:
  - .planning/epics/global-launch/brief.md
related:
  - .planning/epics/global-launch/context/TASK-0a.md
  - .planning/epics/global-launch/context/TASK-0b.md
  - .planning/epics/global-launch/context/TASK-6.md
  - .planning/epics/global-launch/context/TASK-11.md
  - .planning/epics/global-launch/context/TASK-0e.md
  - .planning/epics/global-launch/context/TASK-12.md
  - .planning/epics/global-launch/context/TASK-0f.md
  - .planning/epics/global-launch/context/TASK-13.md
  - .planning/epics/global-launch/context/TASK-14.md
  - .planning/epics/global-launch/context/TASK-15.md
  - .planning/epics/open-to-unlock/tasks/INDEX.md
supersedes: null
superseded-by: null
---

# global-launch — Task Index

## 1. 개요

꺼져 있던 로케일 en 을 스위치 `GLOBAL_LAUNCH` 하나로 켜고, 로케일 없는 경로의 첫 진입을 브라우저 언어로 en·ko 에 보내며, 가격·통화·결제 채널을 접속 나라(모르면 화면 언어)로 정해 해외 판매 접속에는 포트원 엑심베이 채널 USD 1.99 로 판다. EU·영국 접속(38개 나라 코드)은 화면과 서버 모두 결제를 막고 무료 결과만 연다. 엑심베이 결제는 결제 키와 USD 199 상수를 대조한 뒤에만 결제 확인하고 어긋나면 리포트 자리에 결제 미확인 안내와 문의처를 보인다. 영어 화면의 약관 세 페이지는 공통 영어 판 하나이고 환불은 결제한 통화·금액 그대로다. 운영 켜기는 배포 체크리스트(모델 검수·운영자 훑어봄·가맹 승인)를 마친 뒤의 빌드다.

첫 계획의 진입 웨이브는 TASK-0a(스텁)·0d(테스트 환경)·0b(인수 테스트)와 머지 게이트 TASK-0m 이고 구현 task 는 열한 개다. TASK-0c 는 만들지 않았다(N절). 첫 웨이브는 모두 done 이다.

2026-11-05·11-06 S3 재실행 반영으로 두 번째 웨이브를 더했다(2026-11-05 판은 승인되지 않아 11-06 재계획에 합쳤다). 운영은 2026-11-01 부터 영어판이 켜져 있고(ADR-0022, Q-global-launch-23), 엑심베이 결제는 그와 따로 판매 스위치 `GLOBAL_SALES` 를 켠 배포에서 연다(Q-global-launch-24). 진입 task 는 TASK-0f(엔지니어 스텁과 `salesOpen` 칸 이름)와 TASK-0e(QA 인수 테스트 고침과 새 TC 052·053·054)다. 머지 게이트 뒤 구현 task 넷이 결제 통화 그대로 환불 문장(TASK-12), 스위치 셋과 첫 진입(TASK-13), 판매 스위치를 끈 판의 판매 판정(TASK-14), 엑심베이 결제 열기 기준 체크리스트와 90일 구간(TASK-15)을 맞춘다.

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0012·0013 2·6절 원문과 Source 대응), [context/TASK-6.md](../context/TASK-6.md)(ADR-0014 2·6절 원문), [context/TASK-11.md](../context/TASK-11.md)(ADR-0015 2·6·7절 원문), [context/TASK-0b.md](../context/TASK-0b.md)(테스트 계획 원문), [context/TASK-0f.md](../context/TASK-0f.md)(ADR-0012~0015 6절 새 심볼), [context/TASK-0e.md](../context/TASK-0e.md)(바뀐 TC·새 TC 원문, 새 환불 문장), [context/TASK-12.md](../context/TASK-12.md)(새 환불 문장·ADR-0014 N절), [context/TASK-13.md](../context/TASK-13.md)(ADR-0014 2·6절 스위치·첫 진입, ADR-0022), [context/TASK-14.md](../context/TASK-14.md)(ADR-0012 2·6절 판매 스위치·경계), [context/TASK-15.md](../context/TASK-15.md)(ADR-0015 2·6절, ADR-0013 세기 구간, device_manual TC 서명 자리). 두 번째 웨이브 사본은 2026-11-06 S3 재실행 판(test-plan `9f5bd88`, UX-05 `dc02b2f`, ADR-0012 `9870a48`, ADR-0013 `a9aace2`, ADR-0014 `563cea9`, ADR-0015 `522e583`, ADR-0022 `f39cb17`)이고 그 앞 네 사본은 첫 계획 때 판이다
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync global-launch     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify global-launch   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0012~0015 6절의 새 심볼과 시험 진입점을 타입 기본값 스텁으로 두고 ADR N절이 TASK-0a 에 맡긴 Source 대응을 적는다 | done | _N/A_ | 5 |
| [TASK-0b](./TASK-0b.md) | 테스트 계획의 자동 TC 45개를 인수 테스트로 쓰고 TASK-0a 스텁 대상으로 컴파일되며 assertion 으로 실패하는지 확인한다 | done | TASK-0a, TASK-0d | 5 |
| [TASK-0d](./TASK-0d.md) | global-launch TC 가 함께 쓸 독립 나라 표·셈 도우미 머리 단언·픽스처·환경 값 도우미를 QA 경로 지원 모듈에 두고 이 저장소에서 서는지 확인한다 | done | TASK-0a | 4 |
| [TASK-0e](./TASK-0e.md) | 인수 테스트를 2026-11-05·11-06 S3 재실행 판 테스트 계획에 맞추고 새 TC 셋(052·053·054)을 쓴다 | todo | TASK-0f | 4 |
| [TASK-0f](./TASK-0f.md) | 2026-11-06 S3 재실행 판 ADR-0012~0015 6절의 새 심볼을 타입 기본값 스텁으로 두고 시험 진입점의 globalLaunch 칸을 salesOpen 으로 바꾼다 | todo | _N/A_ | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·인수 테스트·테스트 환경)가 epic root 에 머지된 것을 확인하는 머지 게이트 | done | TASK-0a, TASK-0b, TASK-0d, TASK-0e, TASK-0f | 2 |
| [TASK-1](./TASK-1.md) | Worker 진입점이 접속 나라를 내부 헤더 하나로 늘 덮어써 넘기고 순수 함수가 접속 갈래 다섯을 정한다 | done | TASK-0m | 4 |
| [TASK-2](./TASK-2.md) | 구매 기록에 통화·결제 채널·결제 미확인 칸 넷을 이관으로 더하고 세 저장소에 결제 시작·엑심베이 결제 확인·결제 미확인 기록 메서드와 채널별 세기를 둔다 | done | TASK-0m | 4 |
| [TASK-3](./TASK-3.md) | 판매 제안 순수 함수와 결제 시작 서버 함수가 접속 갈래·화면 언어로 가격·통화·채널을 정하고 EU·영국과 빈 엑심베이 키를 구매 기록 전에 결과 코드로 거절한다 | done | TASK-0m, TASK-1, TASK-2 | 4 |
| [TASK-4](./TASK-4.md) | 엑심베이 결제 확인을 결제 키 대조와 USD 199 상수 대조 뒤에만 하고 어긋난 결제는 결제 미확인으로 남겨 리포트 자리에 안내와 문의처를 보인다 | done | TASK-0m, TASK-2, TASK-3 | 4 |
| [TASK-5](./TASK-5.md) | 환불 스크립트가 엑심베이 달러 구매를 국내와 같은 판정으로 보고 구매 기록의 통화·금액 그대로 취소를 요청하며 채널별 결제 확인 건수 스크립트를 둔다 | done | TASK-0m, TASK-2, TASK-3, TASK-4 | 4 |
| [TASK-6](./TASK-6.md) | 스위치 GLOBAL_LAUNCH 로 로케일 en 을 켜고 로케일 없는 경로의 첫 진입을 브라우저 언어로 en·ko 경로에 보내며 영어 문구 파일에 한국어 키를 모두 채운다 | done | TASK-0m, TASK-1 | 4 |
| [TASK-7](./TASK-7.md) | 무료 결과·궁합 문장과 리포트 원천·읽기 함수·열어보기 요청이 끝 인자 locale 을 받아 영어 화면에서 영어 문장과 영어 열어보기 단계를 낸다 | done | TASK-0m, TASK-4, TASK-6 | 4 |
| [TASK-8](./TASK-8.md) | 영어 화면의 약관 세 페이지가 접속 나라와 상관없이 공통 영어 판 GLOBAL.en 하나를 읽고 환불 정책에 국내와 같은 기준과 결제 통화 그대로 환불 문장을 둔다 | done | TASK-0m, TASK-4, TASK-6 | 3 |
| [TASK-9](./TASK-9.md) | 결과·궁합 페이지의 유료 상품 안내 자리가 판매 제안 하나로 가격 줄·구매 버튼을 보이거나 EU·영국 접속에 결제 불가 안내만 보이고 무료 결과는 나라와 상관없이 같다 | done | TASK-0m, TASK-3, TASK-7 | 4 |
| [TASK-10](./TASK-10.md) | 결제 화면이 판매 제안으로 가격 줄과 공용 결제 흐름을 그리거나 EU·영국 접속에 결제 불가 화면만 그리고 진행·실패·거절 뒤 안내를 화면 언어로 보이며 영어 고지와 공통 영어 판 링크를 단다 | done | TASK-0m, TASK-3, TASK-8, TASK-9 | 4 |
| [TASK-11](./TASK-11.md) | 영어판 배포 체크리스트와 배포 준비 판정, 연기 테스트의 EU·영국 모드를 두어 검증 배포의 사람 확인과 영어판 켜기·90일 지표를 기록할 자리를 만든다 | done | TASK-0m, TASK-5, TASK-10 | 4 |
| [TASK-12](./TASK-12.md) | 공통 영어 환불 정책의 결제 통화 그대로 환불 문장을 새 화면 명세 값으로 바꾼다 | todo | TASK-0m, TASK-0e, TASK-8 | 3 |
| [TASK-13](./TASK-13.md) | 켜진 언어를 ENABLED_LOCALES 하나로 두고 영어판 스위치와 판매 스위치를 그 위에 얹으며 틀린 조합은 빌드가 던지고 첫 진입은 en 일 때만 이동한다 | todo | TASK-0m, TASK-0e, TASK-6 | 4 |
| [TASK-14](./TASK-14.md) | 판매 스위치 GLOBAL_SALES 가 꺼진 동안 판매 제안이 ADR-0021 언어 판정과 같게 하고 결제 진입 자리를 판매 제안 하나와 판매 스위치로 가른다 | todo | TASK-0m, TASK-0e, TASK-13, TASK-10 | 4 |
| [TASK-15](./TASK-15.md) | 배포 체크리스트와 준비 판정을 엑심베이 결제 열기 기준으로 바꾸고 90일 셈을 그 시각의 KST 날짜부터의 구간으로 센다 | todo | TASK-0m, TASK-0e, TASK-5, TASK-11 | 4 |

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

[두 번째 웨이브, 2026-11-05·11-06 S3 재실행 반영]
(사람: epic root 를 main 에 맞춤. ADR-0022 PR #273 이 base 에 있어야 한다)
  ↓
TASK-0f (새 심볼 스텁·salesOpen 칸 이름, 엔지니어)
  ↓
TASK-0e (인수 테스트 고침·새 TC 셋, QA. 007·029·052·053·054 가 red)
  ↓
TASK-0m [머지 게이트 다시 열기, 상태 칸은 L0 몫]
  ↓
TASK-12 (환불 문장, 0e·8)  ‖  TASK-13 (스위치 셋·첫 진입, 0e·6)  ‖  TASK-15 (체크리스트·90일 구간, 0e·5·11)
  ↓
TASK-14 (판매 스위치 끈 판, 0e·13·10)
```

- 두 번째 웨이브: TASK-0f → 0e → 0m → 12·13·15 → 14. 구현 task 넷은 모두 deps 에 TASK-0e 를 직접 가진다. TASK-0m 이 첫 웨이브 done 으로 남아 있어도 TASK-0e(그리고 그 선행 TASK-0f)가 머지되기 전에는 ready 가 아니다.
- 두 번째 웨이브의 TC 배정: TASK-0e 가 `authors` 로 가진 다섯이 하나씩 구현 task 의 `tested-by` 다. 007·054 는 TASK-15, 029 는 TASK-12, 052 는 TASK-14, 053 은 TASK-13. 시험을 고치는 QA task 가 엔지니어 task 앞이다.
- 두 번째 웨이브의 같은 파일·import 의존: `global-en-clauses.json`(8 → 12), `config.ts`·`entry-locale.ts`·`entry-gate.ts`(6 → 13), `isGlobalSalesOpen`(13 → 14), 결제 화면·`unlockReport`·안내 자리(9·10 → 14), 세기 스크립트(5 → 15), `launch-checklist.ts`·`deploy-checklist.md`(11 → 15). 12·13·15 는 서로 파일이 겹치지 않는다.

- 크리티컬 패스: TASK-0a → 0d → 0b → 0m → 1 → 3 → 4 → 7 → 9 → 10 → 11.
- 같은 파일 때문에 생긴 의존: `worker.ts`(1 → 6), `app/actions.ts`(3 → 4), `server/payment/channel.ts`(2 → 3), `server/open-step/report-view.ts`·`ReportArea.tsx`(4 → 7), 결과·궁합 페이지(7 → 9), `components/global-launch/` 의 결제 불가 안내·문구(9 → 10). import 로 생긴 의존: 1 → 3(`classifyAccess`), 2 → 3·4·5(저장소 메서드), 4 → 5(`getPaymentLookup`), 4 → 8(`getRefundContact` 값이 `GLOBAL.en.json` 에 든다), 6 → 7·8(`AppLocale`·en 라우트), 8 → 10(`legalHref`), 5·10 → 11(스크립트 경로·선택자).
- 나눠 맡은 TC(pipeline 「뒤 task 와 나눈 TC」): TC-global-launch-002·003 은 TASK-7(무료 결과 영어)과 TASK-9(안내 자리 영어, 페이지 전체 한글 0), TC-global-launch-045 는 TASK-4(결제 미확인 갈래)와 TASK-7(영어 제목), TC-global-launch-046 은 TASK-4(결제 미확인 판정·문의처 값)와 TASK-8(`GLOBAL.en.json` 에 문의처 값)이 함께 V 로 둔다. 뒤 task 가 앞 task 에 직간접으로 기댄다. 여러 task 에 걸친 흐름 TC(006·042)는 마지막 통합 task TASK-10 하나에 둔다.
- 사람 대기: TASK-0a·0b·0d PR 머지(TASK-0m), 상류 확인 요청(N절)의 답, S5 뒤 epic root 의 main 머지, 그 뒤 TASK-11 체크리스트를 따른 배포 여섯 단계(이관 적용·시크릿 등록·배포는 사람 몫), device_manual TC 여섯(008·012·039·043·044·051)의 서명.

### 커버리지

| 대상 | task V |
|---|---|
| REQ-global-launch-001·003·021·024, UX-global-launch-01·06 | TASK-6(TC-001·004·005·035·036·041), TASK-10(TC-006) |
| REQ-global-launch-002·008 | TASK-7(TC-002·003·016·017), TASK-9(TC-002·003) |
| REQ-global-launch-004 | TASK-11(TC-007·008, 첫 판), TASK-15(TC-007·008), TASK-13(TC-053), TASK-14(TC-052) |
| REQ-global-launch-021·024 (2026-11-06, ko 이동 없음) | TASK-13(TC-035·041 회귀, 진입 이동의 스위치 판정) |
| REQ-global-launch-005·006·019·023 | TASK-3(TC-011), TASK-10(TC-009·010·032·033·040), TASK-11(TC-012) |
| REQ-global-launch-007·009·025, UX-global-launch-02·03 unconfirmed | TASK-4(TC-013·014·015·045·046), TASK-2(TC-018), TASK-7(TC-045), TASK-8(TC-046) |
| REQ-global-launch-010·011·012·013, NFR-global-launch-01 | TASK-1(TC-021·022), TASK-3(TC-020), TASK-9(TC-023·024), TASK-10(TC-019·042), TASK-11(TC-043) |
| REQ-global-launch-014·020 | TASK-1(TC-022), TASK-6(TC-026), TASK-9(TC-025·034) |
| REQ-global-launch-015·017, UX-global-launch-05 | TASK-8(TC-027·029), TASK-12(TC-029, 2026-11-05 새 환불 문장) |
| REQ-global-launch-016, UX-global-launch-04 | TASK-10(TC-028) |
| REQ-global-launch-018 | TASK-5(TC-030·031) |
| REQ-global-launch-022 | TASK-10(TC-037·038·049·050), TASK-11(TC-039·051) |
| REQ-global-launch-026 | TASK-10(TC-047·048) |
| NFR-global-launch-02 | TASK-5(세기 스크립트), TASK-11(TC-044, 첫 판), TASK-15(TC-044·054) |
| REQ-global-launch-010·019 (판매 스위치 끈 판) | TASK-14(TC-052, 스위치를 켠 판 TC 회귀) |
| AC-global-launch-001~006 | TASK-6(TC-001·004·005), TASK-7·9(TC-002·003), TASK-10(TC-006), TASK-15(TC-007·008), TASK-14(TC-052), TASK-13(TC-053) |
| AC-global-launch-007~012 | TASK-10(TC-009·010), TASK-3(TC-011), TASK-11(TC-012), TASK-4(TC-013~015), TASK-7(TC-016·017), TASK-2(TC-018) |
| AC-global-launch-013~017 | TASK-10(TC-019), TASK-3(TC-020), TASK-1(TC-021·022), TASK-9(TC-023·024·025), TASK-6(TC-026) |
| AC-global-launch-018~023 | TASK-8(TC-027·029), TASK-10(TC-028·032·033), TASK-5(TC-030·031) |
| AC-global-launch-024·025 | TASK-10(TC-042), TASK-11(TC-043), TASK-15(TC-043 서명 자리·044·054) |
| AC-global-launch-026~032 | TASK-9(TC-034), TASK-6(TC-035·036·041), TASK-10(TC-037·038·040), TASK-11(TC-039) |
| AC-global-launch-033~036 | TASK-4(TC-045·046), TASK-7(TC-045), TASK-8(TC-046), TASK-10(TC-047~050), TASK-11(TC-051) |

테스트 계획의 TC 54개(001~054)는 모두 어느 task 의 V 에 있다. 2026-11-06 판은 TC 052·053·054 를 더하고 007·035·041·044 를 고쳤다. 자동 TC 48개(oracle integration 마흔둘, widget 여섯)는 TASK-0b 가 쓰고(`authors`) 이번 웨이브에서 바뀐 것과 새 것(007·029·052·053·054)은 TASK-0e 가 다시 쓴다. device_manual TC 여섯(008·012·039·043·044·051)은 TASK-15 가 새 체크리스트에 서명 자리를 다시 마련한다(첫 판은 TASK-11). `baseline: green` 은 테스트 계획에 없다.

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
- 2026-11-05 재계획(S4a 반복 1, S3 재실행 반영). 입력 사본에 `findings/` 가 없다. S3 재실행 판과 지금 Source(로컬 `epic/global-launch`, `195a919`)를 견줘 바뀐 것마다 처리를 정했다.
  - UX-global-launch-05 3절 결제 통화 그대로 환불 문장(ADR-0014 N절): Source `global-en-clauses.json` 과 인수 테스트 사본 `SPEC_EN.legal.refundSameCurrency` 가 옛 문장이다. TASK-0e(QA) → TASK-12(엔지니어)로 나눴다. `legal-en.test.ts` 의 afterEach 머리 단언이 그 값을 TC-027·028 에도 견주므로 TASK-0e 가 그 대조를 TC-029 본문으로 옮겨 앞 task 의 TC 가 래칫 `regression` 으로 막히지 않게 한다(`plan-qa-07`).
  - TC-global-launch-012 근거 칸의 포트원 콘솔 통화·금액(ADR-0013 N절 상류 확인 요청): TASK-12 가 `deploy-checklist.md` 검증 배포 행에 더한다. 지금 행은 TC-012·039·043 의 서명 자리를 엇갈려 적어 같은 task 에서 바로 잡는다.
  - 테스트 계획 5절 예외(open-to-unlock 인수 테스트에 새 필수 칸을 국내 기본값으로 더하는 것만 허용): 새 task 를 두지 않았다. open-to-unlock 시드(`integration_test/acceptance/open-to-unlock/support/purchase-rows.ts`)는 새 칸 없이 `PurchaseRecord` 를 만든다. 인수 테스트는 `corepack pnpm typecheck`(apps·packages 참조만) 밖이고, 첫 웨이브 task 1~11 의 검증이 CIC-0002 래칫으로 앞 에픽 테스트를 보았다. 이 세션은 테스트를 돌리지 못했다. S5 나 다음 task 검증에서 open-to-unlock TC 가 red 면 그 예외대로 QA task 를 더한다.
  - TC-008·044 의 `phase: post_deploy`: 배정과 체크리스트 서명 자리는 그대로다(TASK-11).
  - ADR-0015 7절 CIC-0002 리포트 단계: `.github/workflows/ci.yml` 에 JSON 리포터와 `ultra-acceptance-report` 업로드가 이미 있어 workflow 를 바꾸지 않는다(7절 「main 에 이미 있으면」). `if-no-files-found` 가 ADR 글(`warn`)과 달리 `ignore` 지만 동작 차이는 경고 줄 하나라 task 로 두지 않았다.
  - ADR-0015 7절 job 환경(`GLOBAL_LAUNCH`·`ALLOW_TEST_COUNTRY`·`ENABLED_LOCALES`·`SEO_GEO_AEO_INDEXING`·`TZ`·채널 키 없음): 지금 workflow 에 env 는 `COREPACK_ENABLE_DOWNLOAD_PROMPT` 하나라 맞는다. 배포 명세 `release.json` 은 target none 이라 S6·웹 venture task 는 해당 없다.
  - ADR-0015 2절 3 b 의 「헤더 없음」 삭제: 체크리스트가 이미 XX·T1 두 값으로 적혀 있어 바뀌지 않는다(위 상류 확인 요청 3 닫힘).
- 두 번째 웨이브의 TASK-0m(S4a 반복 2, findings `TASK-global-launch-0m|plan-infra-04` 반영): deps 에 TASK-0e 를 넣고 V1·V2 를 이번 웨이브 기준(새로 볼 머지는 TASK-0e PR, 머지 뒤 CIC-0002 는 TC-global-launch-029 만 red)으로 고쳤다. 앞 실행에서는 세션 밖 쓰기가 frontmatter 를 `status: done`·`evidence: gate-global-launch-TASK-0m` 으로 되돌렸다(첫 웨이브 게이트 기록을 다시 쓰는 L0 쪽 동작으로 보인다).
- 2026-11-05 새 S4a 실행 반복 1(findings 없음): 입력 사본의 상류 blob(test-plan `4019eaf`, UX-05 `dc02b2f`, ADR-0013 `b25e859`, ADR-0014 `0723fda`, ADR-0015 `9897eb6`)이 두 번째 웨이브 사본과 같고 Source 도 그대로다(`global-en-clauses.json`·`SPEC_EN.legal.refundSameCurrency` 는 옛 문장, 체크리스트 검증 배포 행은 서명 자리가 엇갈린 채). 그래서 TASK-0e·12 와 사본 둘은 바꾸지 않았다. TASK-0m 을 다시 `status: todo` 로 쓰고 `evidence` 를 지웠으며 표의 상태 칸도 todo 다. 작업 디렉토리 루트의 `ultra.config.json` 은 Source 정본으로 이어진 심볼릭 링크라 읽기만 하고 고치지 않았다(이 세션 도구로는 링크 너머를 읽지 못한다).
  - 거짓 ready 를 막는 구조: TASK-12 의 deps 에 TASK-0e 를 직접 넣었다. TASK-0e 는 todo 이므로 TASK-0m 상태와 상관없이 TASK-12 는 TASK-0e 가 done 이 되기 전에는 ready 가 아니다. TASK-12 는 여전히 TASK-0m 에 의존한다(`plan-infra-04`). 2026-11-06 재계획에서 TASK-13·14·15 도 같은 구조다.
  - 남은 일(L0·사람): TASK-0m 을 todo 로 두고 TASK-0e 머지 뒤 V1·V2 로 다시 done 을 쓴다. 되돌리는 쓰기가 어디서 오는지 L0 쪽에서 확인한다.
- 상류 확인 요청(2026-11-05 추가, 이 트랙은 질문 파일에 쓰지 않는다): ADR-0015 N절의 「운영이 이미 `GLOBAL_LAUNCH=on` 이고 ADR-0022 가 로케일 없는 주소의 ko 이동을 하지 않기로 했는가」 의 답이 (a) 면 PRD AC-global-launch-027·032 CR 뒤 TC-035·041 기대값과 TASK-6 의 진입 이동이 바뀐다. 이번 재계획은 승인된 PRD 그대로라 task 를 더하지 않았다. ADR-0013 N절의 엑심베이 청구·조회 통화 질문은 TASK-12 의 체크리스트 칸이 사실 확인 자리다.
- 2026-11-06 새 S4a 실행 반복 1(PRD 재승인 뒤 S3 재실행 판). findings 하나(`index_mismatch` INDEX 52행, TASK-0m 상태 칸 todo 인데 task 파일은 done)를 받았다.
  - 고친 것: 표의 TASK-0m 상태 칸을 task 파일과 같은 done 으로 맞췄다. 이 세션이 TASK-0m 파일을 `status: todo` 로 쓴 직후 세션 밖 쓰기가 다시 `status: done`·`evidence: gate-global-launch-TASK-0m` 으로 되돌렸다. 세 번째 같은 되돌림이라 파일 상태를 정본으로 두고 맞서지 않았다. 구현 task 넷이 모두 TASK-0e 를 직접 선행으로 가져 거짓 ready 는 생기지 않는다. 게이트 V1·V2 는 이번 웨이브 기준(TASK-0e·0f 머지, red 는 007·029·052·053·054)으로 고쳐 두었다. 이 되돌림이 어디서 오는지는 L0·사람이 본다.
  - 상류에서 바뀐 것과 처리: Q-global-launch-23 답(운영 영어판 이미 켜짐, ADR-0022 가 맞음)과 Q-global-launch-24 답(90일 첫날은 엑심베이 결제를 연 날)으로 ADR-0012~0015 가 판매 스위치 `GLOBAL_SALES` 를 영어판 스위치와 나눴다. 테스트 계획은 TC 052·053·054 를 더하고 007·035·041·044 와 진입점 칸 `salesOpen` 을 고쳤다. 스텁과 칸 이름 바꾸기는 TASK-0f, 인수 테스트는 TASK-0e, 구현은 TASK-13(스위치 셋·첫 진입)·14(판매 스위치 끈 판)·15(체크리스트·90일 구간)로 나눴다. 2026-11-05 판 TASK-0e(환불 문장 기대값만)와 TASK-12(환불 문장과 체크리스트 행)는 승인되지 않아 이번 판에 합쳤다. TASK-0e 를 넓혔고 TASK-12 는 환불 문장만 맡으며 체크리스트 행 고침은 TASK-15 로 옮겼다.
  - epic root 와 main: 로컬 `epic/global-launch`(`92f0efe7`)의 `entry-locale.ts` 는 ko 에도 `/ko` 를 내고 `config.ts` 는 `GLOBAL_LAUNCH` 로 en 을 켠다. ADR-0022 는 그 동작을 main PR #273(`f8a2b4f`)에서 이미 고쳤고 운영은 main 판이다. ADR-0021 이 정한 정적 페이지 결제 진입 자리(ADR-0023·0027·0029)도 main 쪽이다. 그래서 이번 웨이브는 epic root 가 main 을 담은 뒤에 돌아야 한다. main 을 epic root 에 머지하는 일은 사람 몫이고(워커는 머지하지 못한다) TASK-0f V1 이 base 에 #273 머지가 있는지 먼저 본다. 없으면 TASK-0f 가 `needs_human` 으로 멈춘다.
  - 사람 대기(추가): 위 main 머지, TASK-0f·0e PR 머지(TASK-0m), 운영 환경 값 `ENABLED_LOCALES=ko,en` 확인(TASK-13 뒤 en 은 이 값으로만 켜진다), ADR-0015 2절 1~6 의 배포.
  - 웨이브 밖으로 둔 것: `scripts/smoke.mjs`(ADR-0015 6절 인자 꼴 그대로), CI workflow 와 job 환경(ADR-0015 7절, 세 스위치 값을 넣지 않음, 지금 workflow 와 맞음), 웹 venture task(`release.json` target none).
  - 상류 확인 요청(이 트랙은 질문 파일에 쓰지 않는다): ADR-0015 N절의 엑심베이 결제를 열기 전 판매 모양((a) 지금 운영 그대로, 제안)은 답이 없다. TASK-14 와 TC-052 는 (a) 다. ADR-0013 N절의 엑심베이 청구·조회 통화는 TASK-15 의 체크리스트 칸이 사실 확인 자리다.
  - `ultra.config.json`: 작업 디렉토리 루트에 Source 정본으로 이어진 심볼릭 링크가 있어 쓰지 않았다(이 세션 도구로는 링크 너머를 읽지 못한다). 이번 웨이브 V 명령은 첫 웨이브와 같은 `corepack pnpm` 접두와 `rg`·`git log`·`git diff`·`git fetch`·`gh pr view` 다.
- S4b 워커는 Product 를 읽지 못해 설계 원문을 `context/` 파일과 brief.md 5절에 옮겼다. 원문과 다르면 원문이 이긴다. 이 세션이 읽은 Source 는 로컬 `epic/global-launch`(`f5662a4`)이고 `context/TASK-0a.md` 4절 값은 TASK-0a 가 원격 epic root 에서 다시 확인한다.
