<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: active
epic-key: seo-geo-aeo
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
related:
  - .planning/epics/seo-geo-aeo/context/TASK-0a.md
  - .planning/epics/seo-geo-aeo/context/TASK-0b.md
  - .planning/epics/seo-geo-aeo/context/TASK-0c.md
supersedes: null
superseded-by: null
---

# seo-geo-aeo — Task Index

## 1. 개요

공개 페이지(홈·유형 32개·체계 해설·비교·약관·해설 글과 목록)에 사이트맵·robots.txt·대표 주소·언어별 대체 주소·JSON-LD·llms.txt 를 붙여 검색엔진과 AI 크롤러가 빠짐없이 찾고 언어판을 구분하게 한다. 질문형 해설 글을 한국어·영어 각 10편 내고, 운영에서 영어를 켜되 영어 화면의 유료 결제는 막는다. 색인 장치·해설 글·영어는 환경값 두 개(`SEO_GEO_AEO_INDEXING`·`ENABLED_LOCALES`)로 배포 B 에서 함께 열고, 그 전 배포 A 는 소유 확인 메타만 낸다. 운영자 몫(소유 확인·기준값·사이트맵 제출·측정·판정)은 기록 양식과 검사기·CLI 로 판정한다.

설계는 S3 승인본 ADR-0009(등록표·주소·JSON-LD·robots·llms.txt), ADR-0010(해설 글), ADR-0011(배포·운영 기록, 7절 CI), ADR-0021(켜진 언어·공개 경로·영어 결제 막기), UXDR-0010·0011·0018, 테스트 계획(TC 63개)이다.

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR 넷 6절 시그니처 원문, S4a 가 확인한 Source 대응), [context/TASK-0b.md](../context/TASK-0b.md)(테스트 계획 1절 공통 규칙·4·5절 원문 요지, TC 머리와 배정), [context/TASK-0c.md](../context/TASK-0c.md)(ADR-0011 7절과 지금 CI)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync seo-geo-aeo     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify seo-geo-aeo   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0009·0010·0011·0021 6절의 새 모듈을 타입 기본값 스텁으로 두고 Source 대응을 대응표에 적는다 | todo | _N/A_ | 5 |
| [TASK-0b](./TASK-0b.md) | 테스트 계획의 자동 TC 56개를 인수 테스트로 쓰고 골든 두 묶음을 남겨 스텁 대상으로 assertion 실패하는지 확인한다 | todo | TASK-0a, TASK-0c, TASK-0d | 5 |
| [TASK-0c](./TASK-0c.md) | CIC-0002 에 인수 테스트 JSON 리포트를 쓰고 올리는 단계를 더하고 두 job 명령이 로컬 게이트와 같은지 확인한다 | todo | _N/A_ | 4 |
| [TASK-0d](./TASK-0d.md) | 새 TC 가 함께 쓸 주소·렌더·robots 판정 도우미와 글·운영 기록·비공개 페이지 픽스처를 QA 경로 지원 모듈에 두고 환경을 확인한다 | todo | TASK-0a | 4 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·인수 테스트·CI 리포트·테스트 환경)가 epic root 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0b, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 켜진 언어를 환경값 `ENABLED_LOCALES` 하나로 읽고 공개 경로 함수를 두며 기존 켜진 언어 판정을 모두 그 함수로 바꾼다 | todo | TASK-0m | 4 |
| [TASK-2](./TASK-2.md) | 운영 주소·표지·지금 동작 값·공개 페이지 등록표를 두고 공개 페이지에 대표 주소·대체 주소와 홈 소유 확인 메타를 단다 | todo | TASK-0m, TASK-1 | 4 |
| [TASK-3](./TASK-3.md) | JSON-LD 빌더와 서버 컴포넌트를 두고 홈·FAQ 페이지·유형·체계 해설·비교에 화면과 같은 값으로 단다 | todo | TASK-0m, TASK-2 | 4 |
| [TASK-4](./TASK-4.md) | 해설 글 출처·검사·언어판 이동 판정·영구 이동 규칙·문구 테스트와 글·목록 페이지·홈 링크를 둔다 | todo | TASK-0m, TASK-1, TASK-2, TASK-3 | 5 |
| [TASK-5](./TASK-5.md) | 검색어 조사 기록의 대상 검색어로 한국어·영어 해설 글 각 10편을 글 데이터 파일에 쓰고 문구 테스트를 통과시킨다 | todo | TASK-0m, TASK-4 | 4 |
| [TASK-6](./TASK-6.md) | 영어 화면의 구매 진입점을 응답에서 빼고 영어 결제 시작을 맨 앞에서 거절하며 영어 무료 결과·궁합·초대 주소를 공개 경로로 낸다 | todo | TASK-0m, TASK-1, TASK-4, TASK-5 | 4 |
| [TASK-7](./TASK-7.md) | 사이트맵·robots.txt·llms.txt 를 등록표에서 만들고 세 라우트가 한국어 rewrite 를 거치지 않게 하며 전체 공개 페이지에 대한 통합 흐름을 확인한다 | todo | TASK-0m, TASK-1, TASK-2, TASK-3, TASK-5 | 4 |
| [TASK-8](./TASK-8.md) | 측정 주 계산·운영 기록 검사기와 운영자 CLI 셋을 두고 배포 A·B 와 측정·판정 절차를 배포 체크리스트와 기록 양식으로 적는다 | todo | TASK-0m, TASK-2, TASK-5, TASK-6 | 5 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (스텁·Source 대응표)   ‖   TASK-0c (CIC-0002 리포트 단계, 인프라)
  ↓
TASK-0d (지원 모듈·픽스처, QA)
  ↓
TASK-0b (자동 TC 56개·골든, QA)
  ↓
TASK-0m [머지 게이트, 상태 칸은 L0 몫]
  ↓
TASK-1 (켜진 언어·공개 경로)
  ↓
TASK-2 (운영 주소·표지·등록표·대체 주소·소유 확인)
  ↓
TASK-3 (JSON-LD)
  ↓
TASK-4 (해설 글 장치·페이지·홈 링크)
  ↓
TASK-5 (해설 글 20편)   [운영자 검색어 조사 기록이 먼저]
  ↓
TASK-6 (영어 결제 막기·영어 무료 흐름)   ‖   TASK-7 (사이트맵·robots·llms.txt, 통합 흐름)
  ↓
TASK-8 (운영 기록 검사기·CLI·배포 체크리스트, TASK-6 뒤)
```

- 크리티컬 패스: TASK-0a → 0d → 0b → 0m → 1 → 2 → 3 → 4 → 5 → 6 → 8. TASK-2·3·4 가 홈 페이지 파일을 차례로 고쳐 같은 파일 규칙으로 줄을 세웠다. TASK-6 은 PAID_ENTRY_SITES 에 홈이 들 수 있어 TASK-4 뒤다.
- 실제 글 20편을 기대 집합에 쓰는 TC(사이트맵·llms.txt·대체 주소·영어 운영 확인 대상)는 TASK-5 뒤 task(TASK-5·6·7·8)에 두었다. 글이 0편인 동안 그 TC 가 다른 task 검증을 막지 않게 하려는 것이다.
- TASK-7 이 마지막 통합 흐름 task 다. 등록표·JSON-LD·글·이동 규칙을 한꺼번에 보는 TC(001·005·016·049~051·055~057)를 맡는다.
- 사람 대기: 진입 웨이브 PR 머지, 운영자 검색어 조사 기록(TASK-5 전), N절 상류 확인 요청 1·2·4 의 답, S5 뒤 epic root 의 main 머지, 그 뒤 TASK-8 체크리스트를 따른 배포 A·B 와 12주 측정, device_manual TC 7개 서명.

### 커버리지

| 대상 | task V |
|---|---|
| REQ-seo-geo-aeo-034·035·036 | TASK-1(TC-054), TASK-7(TC-055·056·057) |
| REQ-seo-geo-aeo-004·005·006·024, UX-seo-geo-aeo-04 | TASK-2(TC-006·032), TASK-7(TC-005·008·033·053) |
| REQ-seo-geo-aeo-008·009·011·012, NFR-seo-geo-aeo-03 | TASK-3(TC-011·012·014·015), TASK-4(TC-017), TASK-7(TC-016·051) |
| REQ-seo-geo-aeo-010·017~023·030·033, NFR-seo-geo-aeo-04, UX-seo-geo-aeo-01·02·03 | TASK-4(TC-007·017·024·025·026·029·044), TASK-5(TC-013·023·027·028·030·052), TASK-7(TC-031·040·043) |
| REQ-seo-geo-aeo-015 | TASK-5(TC-020) |
| REQ-seo-geo-aeo-037·038, UX-seo-geo-aeo-05·06·07 | TASK-6(TC-010·059·060·061), TASK-8(TC-058·062) |
| REQ-seo-geo-aeo-001·002·003·007·013, NFR-seo-geo-aeo-01·02 | TASK-7(TC-001~005·008·009·018·045·049·050) |
| REQ-seo-geo-aeo-014·016·025~029·031·032·039 | TASK-8(TC-019·021·022·034~039·041·042·046~048·063) |

테스트 계획의 TC 63개는 모두 어느 task 의 V 와 `tested-by` 에 있다(TASK-1 1, TASK-2 2, TASK-3 4, TASK-4 7, TASK-5 7, TASK-6 4, TASK-7 21, TASK-8 17). 자동 TC 56개는 TASK-0b 가 쓰고(`authors`), device_manual TC 7개(019·045·046·047·048·053·058)는 TASK-7(045·053)·TASK-8(019·046·047·048·058)의 V 가 서명 준비를 맡는다. `baseline: green` 은 TC-010(TASK-6)·015(TASK-3) 둘이고 TASK-2·4·6 의 V 가 회귀로도 본다. PRD 의 scope in REQ 39개와 UX 7개는 모두 어느 task 의 `implements` 에 있다. 상류가 없는 `derived` task 는 없다. 이 에픽에는 S0 가설·지표와 analytics-spec 이 없고 `release.json` 이 `target: none` 이라 웹 venture 기본 task 셋(SEO 파일·지표 이벤트·법적 링크)과 `plan-qa-06`·`plan-infra-08` 은 해당 없다(ADR-0011 7절 「배포 명세」).

## N. Notes

- S4a 반복 1(2026-10-28). 입력 사본에 `findings/` 가 없어 고친 지문이 없다. 입력 sha256 은 `context/TASK-0a.md` 1절에 적었다.
- 상류 확인 요청과 열린 점(엔지니어 → QA·PO·인프라·사람). 계획은 권고대로 두고 진행하되 답이 다르면 해당 task 를 blocked 로 둔다. 이 트랙은 질문 파일에 쓰지 않으므로 대화 세션이 옮긴다.
  1. 체계 해설·비교 페이지가 여럿이다(ADR-0009·테스트 계획, QA·엔지니어 S3). Source 는 `app/[locale]/system/[slug]`(`SYSTEM_SLUGS`)·`compare/[slug]`(`compares`)라 페이지가 slug 마다 있다. ADR-0009 2절 등록표는 `system`·`compare` 를 페이지 하나로, 테스트 계획 1절 `expectedPublicUrls` 는 `pp(l, '/system')`·`pp(l, '/compare')`, TC-015 는 골든 수 `2 × 34`, TC-057·062 는 46 이라 적었다. 테스트 계획 1절은 경로 모양을 TASK-0a 가 고치면 도우미만 고친다고 적었지만 고정 개수는 남는다. 권고: 등록표 키를 `system:<slug>`·`compare:<slug>` 로(시그니처 `key: string` 안), 테스트 계획의 고정 개수를 "유형 32 + 체계 해설 slug 수 + 비교 slug 수" 로 고치는 S3 갱신. 제안 표지 `[S3]`. 답 전에는 TASK-0d 도우미가 실제 경로를 쓰고 TASK-0b 는 고정 개수 단언을 원문대로 두어 그 단언만 red 로 남는다.
  2. 별도 결제 화면 route 가 없다(ADR-0021·테스트 계획 TC-060·061·062·058, PO·엔지니어 S3). `app/` 아래에 결제 화면·계약 내용 화면 route 가 없고 `CheckoutForm`·`PurchaseReceipt` 는 결과·궁합 페이지 안 컴포넌트다. AC-seo-geo-aeo-042 의 "영어판 결제 페이지 경로를 요청하면 404" 와 ADR-0021 `checkoutPagePath`·`CHECKOUT_PAGE_PATTERNS` 가 가리킬 경로가 없을 수 있다. TASK-0a 가 결제 화면이 주소로 열리는 길(쿼리·대행사 창)을 모두 찾아 대응표에 적는다. 선택지: (가) 결제 화면이 주소를 갖는 길이 있으면 그 주소를 `checkoutPagePath` 로 쓴다 / (나) 없으면 AC-seo-geo-aeo-042 의 결제 페이지 404 문장을 "결제 화면 컴포넌트가 영어 응답에 없다" 로 바꾸는 CR 과 ADR-0021·테스트 계획 갱신. 권고는 TASK-0a 결과에 따른다. 제안 표지 `[S2]`(AC 문장이 바뀔 수 있다). 답 전에는 TASK-6 이 그 부분에서 blocked 다.
  3. TASK-0c 를 두는 까닭(인프라): 대상 저장소에 CI 가 있어 sdlc-plan 처리 절차 3번의 TASK-0c 조건(CI 없음)에는 맞지 않는다. 그러나 ADR-0011 7절이 요구한 CIC-0002 리포트 단계가 main 에 없고 workflow 는 인프라 소유라 엔지니어 TASK-0a 가 고치면 소유 범위 위반이다. 그래서 그 단계만 하는 인프라 task 로 두었다. fortune-calendar epic root 가 먼저 main 에 머지돼 같은 단계가 생기면 TASK-0c 는 바꿀 것 없이 V2~V4 만 본다.
  4. 영어 AI 투 규칙(ADR-0010 N절 상류 확인 요청, PO): `docs/conventions.md` 7번 섹션에 영어 AI 투 규칙이 없으면 AC-seo-geo-aeo-019 의 영어 글 지목(TC-026)이 설 수 없다. TASK-0a 가 확인하고, 없으면 TASK-4 가 blocked 이고 답(7번 섹션에 영어 규칙을 더하는 문서 변경 / AC 를 금지어 영어 글로 바꾸는 CR)을 기다린다. 제안 표지 `[S2]`.
  5. 테스트 계획 원문을 S4b 워커에 싣기(L0·사람): `context/TASK-0b.md` 는 공통 규칙과 TC 머리만 옮기고 TC 본문(전제·동작·관측 결과)을 옮기지 않았다(594줄, 사본 어긋남 위험). TASK-0b·0d 워커 입력에 S3 승인 테스트 계획(Product `epics/seo-geo-aeo/test-plan.md`, brief.md 4절 blob `1c565ff8…`)을 싣지 못하면 두 task 는 blocked 다. 그때는 이 계획을 다시 돌려 원문을 context 로 옮긴다.
  6. CI 빌드의 `NEXT_PUBLIC_SITE_URL`(인프라): 지금 CI job 환경에 이 값이 없다. Source 에 `apps/web/.env.production`(`https://crossfate.app`)이 있고 레이아웃은 값이 없으면 `localhost` 로 물러서며, 표지가 꺼진 빌드는 `getSiteOrigin()` 을 부르지 않게 설계했다. 그래서 TASK-0c 는 job 환경을 바꾸지 않는다. TASK-2·7 의 CIC-0001 빌드가 `SiteOriginError` 로 깨지면 그 task 를 blocked 로 두고 인프라가 CIC-0001 job 환경에 시험용 운영 주소 값을 더하는 PR 을 낸다(ADR-0011 7절).
  7. 운영자 검색어 조사 기록(사람): REQ-seo-geo-aeo-016 은 운영자가 글을 쓰기 전에 `query-research.md` 20행을 남기라고 정했고 ADR-0011 2절 배포 순서 0 은 그 기록이 글 커밋보다 먼저여야 한다고 정했다. TASK-5 는 epic root 에 그 기록이 머지된 뒤에만 시작한다(TASK-5 V2). 기록 경로는 Source `.planning/epics/seo-geo-aeo/query-research.md`, 표 열은 `slug | lang | target_query | source | researched_on` 이다.
  8. 미리보기 봇·그룹 경로(ADR-0009 N절 상류 확인 요청, PO): 답 전에는 ADR-0009 대로 결과·궁합·초대를 모든 user-agent 에 막고(선택지 1) 그룹 경로를 robots.txt 에 적지 않는다. 답이 바뀌면 TASK-7 을 다시 연다.
  9. device_manual TC 서명 시점(PO·사람): TC-045·053 은 S5 시험 대상 커밋으로 서명할 수 있다. TC-019·046·047·048·058 은 배포 A·B 와 배포 뒤 12주가 지나야 서명할 수 있어 S5 판정 때 서명이 없다. 테스트 계획 N절 6 대로 S5 는 그 TC 가 덮는 must AC 를 사람이 만든 면제(WVR)로 넘기고 서명은 각 단계 뒤에 남긴다.
  10. Product `pipeline.yaml` 의 `owns.qa.source` 가 `dart_test.yaml`·`flutter_test_config.dart` 를 담아 nextjs 와 맞지 않는다. TASK-0b·0d 는 `test/acceptance/**`·`integration_test/acceptance/**` 안에서만 쓴다. 범위 줄은 사람이 고친다.
  11. TASK-0b red-first: S3 승인본의 `baseline: green` 은 TC-010·015 둘뿐이다. 그 밖에 스텁 대상에서 통과하는 TC 가 나오면 task 글로 풀지 않고 S3 테스트 계획을 고칠 상류 결함으로 돌린다(`plan-qa-04`).
- 소유 경로 메모: 구현 문서 `.planning/epics/seo-geo-aeo/impl/TASK-N.md` 와 TASK-8 의 기록 양식·배포 체크리스트는 S4b 워커가 쓴다. 이 계획은 `tasks/` 와 `context/` 만 썼다.
- `decided-by` 는 task frontmatter 에 적은 선택 칸이다. 번호는 Product `decisions/adr`·`decisions/uxdr` 의 것이고, TASK-0m 이 말하는 "ADR-0009 2.3" 은 하네스(ai-config) ADR 이라 다른 문서다.
