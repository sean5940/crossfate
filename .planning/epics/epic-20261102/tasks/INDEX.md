<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-03
last-reviewed: 2026-11-03
status: active
epic-key: epic-20261102
input-docs:
  - .planning/epics/epic-20261102/brief.md
related:
  - .planning/epics/epic-20261102/context/TASK-0a.md
  - .planning/epics/epic-20261102/context/TASK-0b.md
  - .planning/epics/epic-20261102/context/TASK-0d.md
  - .planning/epics/epic-20261102/context/TASK-1.md
  - .planning/epics/epic-20261102/context/TASK-2.md
  - .planning/epics/epic-20261102/context/TASK-8.md
  - .planning/epics/global-launch/tasks/INDEX.md
supersedes: null
superseded-by: null
---

# epic-20261102 — Task Index

## 1. 개요

메인(`/`·`/en`)의 「무료로 내 운세 보기」 버튼 자리를 소개 제목·안내 한 줄·결과 수 줄(저장소에 남은 개인·궁합 결과 합, 100 이상이고 500ms 안에 읽었을 때만, 10분 캐시)·같은 꼴 기능 카드(ko 셋, en 둘)로 바꾼다. 그룹·궁합 카드는 주소 인자 `start` 로 생년월일 입력과 결과 화면까지 시작 표시를 넘기고, 결과 화면은 기존 그룹 만들기·궁합 초대 자리를 시작 자리 제목으로 감싸 포커스를 둔 뒤 주소에서 `start` 를 지운다. 결제 화면(luck-deep·match-deep)은 청약철회 안내를 두 문장으로 나눠 제한 사실 문장과 동의 칸을 결제 버튼 바로 앞 접힘 밖에 두고 나머지를 접힌 결제 전 안내와 환불 정책 링크로 보낸다. GA4 이벤트 넷을 분석 쿠키 동의(화면 아래 띠, 쿠키 `analytics_consent` 180일)를 받은 뒤에만 보내고 개인정보처리방침에 GA4 항목을 더한다. 배포는 운영자가 배포 체크리스트로 한다.

첫 계획이다. 진입 웨이브는 TASK-0a(스텁)·0d(테스트 환경)·0b(인수 테스트·골든·open-to-unlock 시험 고침)와 머지 게이트 TASK-0m 이고 구현 task 는 여덟이다. TASK-0c 는 만들지 않았다(N절).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0023 2·6절 원문과 Source 대응), [context/TASK-2.md](../context/TASK-2.md)(ADR-0024 2·6절 원문), [context/TASK-8.md](../context/TASK-8.md)(ADR-0025 2·6절 원문과 7절 요지), [context/TASK-1.md](../context/TASK-1.md)(화면 명세 3절 문구), [context/TASK-0b.md](../context/TASK-0b.md)·[context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 원문)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync epic-20261102     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify epic-20261102   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0023·0024 6절의 새 심볼과 시험 진입점을 타입 기본값 스텁으로 두고 ADR N절이 TASK-0a 에 맡긴 Source 대응을 적는다 | todo | _N/A_ | 5 |
| [TASK-0b](./TASK-0b.md) | 테스트 계획의 자동 TC 36개와 골든 파일을 인수 테스트로 쓰고 open-to-unlock 결제 화면 인수 시험을 새 배치로 고쳐 TASK-0a 스텁 대상에서 assertion 으로 실패하는지 확인한다 | todo | TASK-0a, TASK-0d | 5 |
| [TASK-0d](./TASK-0d.md) | epic-20261102 TC 가 함께 쓸 Key 상수·문구 기대값·결과 수 원천 대역·GA4 요청 세기·동의 감쌈·결제 흐름 대역을 QA 경로 지원 모듈에 두고 이 저장소에서 서는지 확인한다 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·인수 테스트·테스트 환경)가 epic root 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0b, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 메인이 서버 렌더 때 결과 수를 500ms 상한·10분 캐시로 읽어 기능 카드 목록(ko 셋, en 둘)과 함께 그린다 | todo | TASK-0m | 4 |
| [TASK-2](./TASK-2.md) | 지표 이벤트를 trackEvent·trackEventThen 한 곳에서 동의·허용 매개변수·주소 지우기를 거쳐 보내고 메인이 home_view 와 카드 누름 home_card_click 을 이동 전에 낸다 | todo | TASK-0m, TASK-1 | 4 |
| [TASK-3](./TASK-3.md) | 그룹·궁합 카드의 시작 표시를 주소 인자 start 로 생년월일 입력의 숨은 칸과 결과 주소까지 넘기고 결과 화면이 기존 자리를 시작 자리로 감싸 제목에 포커스를 둔 뒤 주소에서 지운다 | todo | TASK-0m, TASK-2 | 5 |
| [TASK-4](./TASK-4.md) | 결제 화면이 청약철회 안내를 두 문장으로 나눠 제한 사실 문장과 동의 칸을 결제 버튼 바로 앞 접힘 밖에 두고 나머지 안내를 접힌 결제 전 안내와 환불 정책 링크로 보낸다 | todo | TASK-0m | 5 |
| [TASK-5](./TASK-5.md) | 결제 화면이 그려질 때 checkout_view 를, 동의 칸을 통과해 결제창을 열기 직전에 purchase_button_click 을 보내고 GA4 가 막혀도 결제창 열기를 300ms 안에 이어간다 | todo | TASK-0m, TASK-2, TASK-3, TASK-4 | 4 |
| [TASK-6](./TASK-6.md) | 루트 레이아웃이 분석 쿠키 동의 띠와 쿠키 설정 링크를 그려 허용했을 때만 GA4 를 불러오고 선택을 쿠키 analytics_consent 에 180일 저장하며 거두면 수집을 멈추고 _ga 쿠키를 지운다 | todo | TASK-0m, TASK-2, TASK-3, TASK-5 | 5 |
| [TASK-7](./TASK-7.md) | 한국어·영어 개인정보처리방침 본문 끝에 Google Analytics 항목 한 절과 개정 시행일을 끼우고 보유 기간 문구를 GA4_DATA_RETENTION_MONTHS 상수에서 만든다 | todo | TASK-0m, TASK-6 | 5 |
| [TASK-8](./TASK-8.md) | 배포 체크리스트에 배포 전 확인 여섯·운영 배포 D·배포 뒤 확인·환불 다툼 문의 주간 기록·접힘 되돌림 F·판정 기간 끝 합계 항목을 두고 접힘 되돌림 커밋 둘을 적는다 | todo | TASK-0m, TASK-4, TASK-7 | 4 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (스텁·시험 진입점·gtag 대역·Source 대응표)
  ↓
TASK-0d (지원 모듈·환경 확인)
  ↓
TASK-0b (자동 TC 36개·골든 넷·open-to-unlock 시험 고침, red-first)
  ↓
TASK-0m [머지 게이트, 상태 칸은 L0 몫]
  ↓
TASK-1 (메인 결과 수·카드)  ‖  TASK-4 (결제 화면 접힘)
  ↓
TASK-2 (지표 이벤트 핵심·메인 이벤트, 1)
  ↓
TASK-3 (시작 표시, 2)
  ↓
TASK-5 (결제 화면 이벤트, 2·3·4)
  ↓
TASK-6 (동의 배너·쿠키 설정·레이아웃, 2·3·5)
  ↓
TASK-7 (처리방침 GA4 항목, 6)
  ↓
TASK-8 (배포 체크리스트, 4·7)
```

- 크리티컬 패스: TASK-0a → 0d → 0b → 0m → 1 → 2 → 3 → 5 → 6 → 7 → 8.
- 같은 파일 때문에 생긴 의존: `components/home/HomeCardLink.tsx`(1 → 2), `lib/analytics/consent-client.ts`(2 → 6), 결제 화면 컴포넌트·`CheckoutPayFlow`(4 → 5). import·TC 로 생긴 의존: 2 → 3(TC-003 이 카드 누름 이동을 본다), 3 → 5(TC-026 이 `submitBirthForm` 의 `start` 결과 주소를 쓴다), 3·5 → 6(TC-031·034 가 `02.intent_form`, TC-032 가 `checkout_view` 를 본다), 6 → 7(`CookieSettingsButton`·`privacyGa4Href`, TC-035), 4·7 → 8(되돌림 커밋, 개정 시행일 상수).
- 흐름 TC 의 자리: 여러 task 에 걸친 TC-026(이벤트 전체 흐름)은 TASK-5, TC-035(거두기 → 처리방침 쿠키 설정)는 TASK-7 에 둔다. 앞 task(2·6)의 코드가 그 TC 의 핵심이므로 실패하면 앞 task 코드부터 본다(각 task N절).
- 사람 대기: 상류 확인 요청(N절)의 답, device_manual TC 넷의 서명(007·037 은 S5 시험 대상 커밋에서, 021 은 S5 시험 대상 커밋의 open-to-unlock 묶음과 Product diff 로, 028 은 판정 기간 끝 뒤), TASK-8 체크리스트를 따른 운영자의 배포(S6 는 열리지 않는다).

### 커버리지

| 대상 | task V |
|---|---|
| REQ-epic-20261102-001·002, UX-epic-20261102-01 | TASK-1(TC-001·002) |
| REQ-epic-20261102-003 | TASK-1(카드 `href`), TASK-3(TC-003) |
| REQ-epic-20261102-004·005, UX-epic-20261102-02·03 | TASK-3(TC-004·005·006·007) |
| REQ-epic-20261102-006~009, NFR-epic-20261102-01 | TASK-1(TC-008·009·010·011·012·029) |
| REQ-epic-20261102-010~015, UX-epic-20261102-04 | TASK-4(TC-013·014·015·016·017·018·019·020·021) |
| REQ-epic-20261102-016·017 | TASK-2(TC-022·023) |
| REQ-epic-20261102-018·019 | TASK-5(TC-024·025) |
| REQ-epic-20261102-020·021 | TASK-2(이벤트 길), TASK-5(TC-026·027) |
| REQ-epic-20261102-022~027, UX-epic-20261102-05 | TASK-6(TC-030·031·032·033·034·036·037·038), TASK-7(TC-035) |
| REQ-epic-20261102-028, UX-epic-20261102-06 | TASK-7(TC-039·040) |
| NFR-epic-20261102-02 | TASK-8(TC-028) |
| AC-epic-20261102-001~003 | TASK-1(TC-001·002), TASK-3(TC-003) |
| AC-epic-20261102-004·005 | TASK-3(TC-004·005·006·007) |
| AC-epic-20261102-006~010 | TASK-1(TC-008·009·010·011·012) |
| AC-epic-20261102-011~018 | TASK-4(TC-013~021) |
| AC-epic-20261102-019·020 | TASK-2(TC-022·023) |
| AC-epic-20261102-021~024 | TASK-5(TC-024·025·026·027) |
| AC-epic-20261102-025 | TASK-1(TC-029) |
| AC-epic-20261102-026 | TASK-8(TC-028) |
| AC-epic-20261102-027~031·033·034 | TASK-6(TC-030·031·032·033·034·036·037·038) |
| AC-epic-20261102-032·035·036 | TASK-7(TC-035·039·040) |
| EVT-epic-20261102-01~04(`observes`) | TASK-0b(TC-022·023·024·025·032·034 를 씀), TASK-2·5·6 의 V |

테스트 계획의 TC 40개(001~040)는 모두 어느 task 의 V 에 있다. 자동 TC 36개(oracle integration 열셋, widget 열여덟, golden 다섯)는 TASK-0b 가 쓰고(`authors`), device_manual TC 넷(007·021·028·037)은 TASK-3·4·8·6 의 V 가 서명을 준비한다. `baseline: green` 은 TC-018·019·020 셋이고 TASK-0b·0a 가 그 셋을 스텁 단계에서 green 으로 지킨다.

## N. Notes

- 첫 계획(S4a 반복 1). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001(`cic-0001-local-gates`, 필수, `corepack pnpm test --exclude '**/acceptance/**'` 포함 다섯 명령)과 CIC-0002(`cic-0002-acceptance`, 비필수, JSON 리포터와 `ultra-acceptance-report` 업로드 포함)가 이미 있고 `pull_request` 트리거에 브랜치 필터가 없어 `epic/epic-20261102` 로 가는 task PR 에서 돈다. ADR-0025 7절은 새 job·새 CIC 를 두지 않았고 인수 테스트는 이미 필수 체크에서 빠져 있어 `plan-infra-05` 는 해당 없다. 로컬 게이트 `ultra.config.json` 은 이 세션의 작업 디렉토리에 없어 확인하지 못했고 ADR-0025 7절의 "로컬 게이트와 차이 없다"(입력 사본 `settings/local-gates.json` 근거)를 따른다. 모든 task V 의 CIC-0001 명령은 그 다섯 줄이다.
- TASK-0d 를 만든 까닭: 테스트 계획이 integration 층을 열세 TC 에 배정했다(`plan-qa-05`). nextjs 라 공유 설정 파일 대신 지원 모듈과 `env:` 테스트로 환경을 세운다.
- 웹 venture 기본 task(SEO 파일·지표 이벤트와 동의 배너·바닥 법적 링크, `plan-infra-08`)는 해당 없다. ADR-0025 7절이 release.json `target` 을 `none` 으로 적었고(기존 앱, S6 를 열지 않음) 메인 SEO 장치는 seo-geo-aeo 가 둔 그대로다. 지표 이벤트와 동의 배너는 이 에픽 REQ 라 TASK-2·5·6 이 맡고 이벤트 TC 는 TASK-0b 에 있다(`plan-qa-06`).
- risk 는 결제 화면·결제창·동의·처리방침을 건드리는 task(4·5·6·7)를 high, 메인·이벤트·시작 표시(1·2·3)를 medium 으로 적었다. 최종값은 단계 루프의 규칙이 정한다.
- 상류 확인 요청(엔지니어 → PO·디자이너·QA·사람). 계획은 기본값대로 두고 진행하되 답이 다르면 해당 task 를 blocked 로 둔다. 이 트랙은 질문 파일에 쓰지 않으므로 대화 세션이 옮긴다.
  1. ADR N절의 "TASK-0a 가 이 절에 적는다"(PO·사람): S4b 는 Product 를 쓰지 못한다. TASK-0a 대응표(PR 본문·구현 문서)에 남기고 ADR-0023·0024 N절로 옮기는 일은 PO·사람 몫이다.
  2. 접힘 구현과 open-to-unlock 시험 고침의 한 PR(엔지니어·QA → 사람, ADR-0023 2.4·ADR-0025 2절·3절 리스크, 제안 표지 `[S3]`): ADR 은 둘을 한 PR 에 넣어 revert 한 번으로 되돌리라고 했지만 시험 파일(`test/acceptance/open-to-unlock/**`)은 QA 쓰기 범위이고 접힘 구현(`apps/web/**`)은 엔지니어 범위라 한 task·한 PR 로 둘 수 없다(앞 에픽 fortune-calendar TASK-0d 도 같은 까닭으로 ADR 의 "같은 PR" 을 QA task 로 옮겼다). 기본값: open-to-unlock 시험 고침을 TASK-0b PR 안의 따로 된 커밋 하나로 두고(진입 웨이브라 red-first 로 함께 검증된다), 접힘을 되돌릴 때 TASK-4 머지 커밋과 그 커밋을 함께 revert 한다(TASK-8 체크리스트에 두 sha). 사람이 ADR 대로 한 PR 을 고집하면 그 PR 에만 소유 범위 예외를 주는 길밖에 없다.
  3. 포커스 돌려주기 대상 `main`(엔지니어 → 디자이너, ADR-0024 2.2): ADR 은 "레이아웃의 `main` 에 `tabIndex={-1}`" 를 가정했지만 Source 의 `main` 은 레이아웃(`app/[locale]/layout.tsx`)이 아니라 각 페이지 안에 있다. 기본값: 배너가 닫힐 때 문서의 첫 `main` 을 찾아 `tabindex` 가 없으면 `-1` 을 달고 포커스한다(페이지 파일을 고치지 않는다, TASK-6). TC-032 의 「`document.activeElement` 가 `main`」 은 그대로 선다.
  4. 메인 위쪽 블록의 바꿀 범위(엔지니어 → 디자이너, UX-epic-20261102-01 1절): 화면 명세는 "기존 사이트 머리 → 새 `h1`·안내 → 결과 수 → 카드 → 기존 메인 아래쪽 요소" 이고 ADR-0023 6절은 "기존 「무료로 내 운세 보기」 자리" 라고 했다. 지금 메인은 그 버튼 위에 `h1` 제목·부제·리드·「what」 목록이 있고 아래쪽에 같은 행선지의 CTA 가 하나 더 있다. 기본값: `NoticeBanner`·JSON-LD·영문 머리 라벨은 두고 `h1` 부터 위쪽 CTA 와 그 안내 줄까지를 `HomeDashboard` 로 바꾸며(`h1` 이 둘이 되지 않는다), 아래쪽 요소(해설 글 링크·why·체계·궁합 소개·FAQ·아래쪽 CTA)는 그대로 둔다(TASK-1).
  5. `CheckoutOpenStepBlockProps`(QA·엔지니어, 테스트 계획 N절 2 첫 줄): ADR-0023 6절 props 에 ADR-0012 의 `payButtonAddon`·`afterPayButton`·`paySlot` 이 없다. 기본값: 셋을 남기고 진행 표시는 버튼 안, 실패 표시는 버튼 뒤 그대로 둔다(TASK-0a·4, 테스트 계획 권고와 같다). ADR-0023 6절에 셋을 다시 적는 일은 PO·사람 몫이다.
  6. device_manual TC 서명 시점(PO): 007·037 은 시험 빌드에서 S5 때, 021 은 S5 시험 대상 커밋에서, 028 은 판정 기간 끝 뒤라 S5 출구와 때가 어긋난다. 테스트 계획 3절대로 S5 는 028 을 면제(WVR)로 넘긴다.
  7. 그룹 기능 운영 단계 표지(PO): REQ-epic-20261102-004 는 그룹 자리가 운영에서 열려 있어야 선다(ADR-0023 3절 리스크). TASK-0a 대응표가 닫혀 있다고 적으면 ADR-0025 배포 전 확인 6 이 배포를 막고 PO 에게 올린다. 이 계획은 표지를 바꾸지 않는다.
  8. Product `pipeline.yaml` 의 QA 쓰기 범위(사람): `dart_test.yaml`·`flutter_test_config.dart` 를 담아 nextjs 와 맞지 않는 것이 앞 에픽과 같다. TASK-0b·0d 는 `test/acceptance/**`·`integration_test/acceptance/**` 안에서만 쓴다.
- S4b 워커는 Product 를 읽지 못해 설계 원문을 `context/` 여섯 파일과 brief.md 5절에 옮겼다. 원문과 다르면 원문이 이긴다. 이 세션이 읽은 Source 는 로컬 `epic/epic-20261102`(`4acae5c3`)이고 `context/TASK-0a.md` 5절 값은 TASK-0a 가 원격 epic root 에서 다시 확인한다.
