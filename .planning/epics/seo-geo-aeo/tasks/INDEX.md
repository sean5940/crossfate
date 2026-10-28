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

이 판은 두 번째 웨이브 계획이다. 웨이브 1(첫 S4a 승인)의 TASK-0a~0d·0m·1~5 는 epic root 에 머지돼 done 이다. 그 뒤 S3 가 Q-seo-geo-aeo-20(체계 해설·비교는 slug 마다, 개수는 셈으로, 경로 비교)·Q-seo-geo-aeo-21(결제 화면 전용 주소 없음) 답과 ADR-0009 판 변화(`WebSite.url` 은 운영 주소 하나, FAQ 는 `faqItemsFor`·`FAQ_DOM_ATTRS`)로 재승인됐다. 웨이브 2 는 그 차이만 다룬다: 진입 웨이브 TASK-0a(새 심볼 스텁)·0b(바뀐 TC)·0m(게이트)을 다시 열고, 웨이브 1 에서 막힌 TASK-6·7 과 남은 TASK-8 의 명세를 새 설계로 고치며, done 인 TASK-2·3 위에서 바뀐 결정을 구현할 TASK-9 를 새로 둔다.

설계는 S3 재승인본 ADR-0009(등록표·주소·JSON-LD·FAQ·robots·llms.txt), ADR-0010(해설 글), ADR-0011(배포·운영 기록, 7절 CI), ADR-0021(켜진 언어·공개 경로·영어 결제 막기), UXDR-0010·0011·0018, 테스트 계획(TC 63개)이다.

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(웨이브 2 에서 바뀐 6절 원문, 지금 코드와의 차이, 스텁 규칙), [context/TASK-0b.md](../context/TASK-0b.md)(바뀐 공통 규칙·TC, 웨이브 2 배정과 red-first), [context/TASK-0c.md](../context/TASK-0c.md)(ADR-0011 7절과 지금 CI, 웨이브 1 판 그대로)
- 웨이브 1 Source 대응: [impl/TASK-0a.md](../impl/TASK-0a.md) 「S」·「L」 표
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync seo-geo-aeo     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify seo-geo-aeo   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 웨이브 2 — S3 재승인 ADR 6절에서 바뀌거나 생긴 심볼을 스텁으로 더하고 결제 링크·FAQ 대조 페이지 대응을 대응표에 적는다 | todo | _N/A_ | 5 |
| [TASK-0b](./TASK-0b.md) | 웨이브 2 — S3 재승인 테스트 계획에서 바뀐 공통 규칙·TC 로 인수 테스트와 지원 모듈을 고치고 바뀐 단언이 assertion 으로 실패하는지 확인한다 | todo | TASK-0a, TASK-0c, TASK-0d | 5 |
| [TASK-0c](./TASK-0c.md) | CIC-0002 에 인수 테스트 JSON 리포트를 쓰고 올리는 단계를 더하고 두 job 명령이 로컬 게이트와 같은지 확인한다 | done | _N/A_ | 4 |
| [TASK-0d](./TASK-0d.md) | 새 TC 가 함께 쓸 주소·렌더·robots 판정 도우미와 글·운영 기록·비공개 페이지 픽스처를 QA 경로 지원 모듈에 두고 환경을 확인한다 | done | TASK-0a | 4 |
| [TASK-0m](./TASK-0m.md) | 웨이브 2 진입 웨이브(스텁·인수 테스트)가 epic root 에 머지된 것을 확인하는 머지 게이트 | done | TASK-0a, TASK-0b, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 켜진 언어를 환경값 `ENABLED_LOCALES` 하나로 읽고 공개 경로 함수를 두며 기존 켜진 언어 판정을 모두 그 함수로 바꾼다 | done | TASK-0m | 4 |
| [TASK-2](./TASK-2.md) | 운영 주소·표지·지금 동작 값·공개 페이지 등록표를 두고 공개 페이지에 대표 주소·대체 주소와 홈 소유 확인 메타를 단다 | done | TASK-0m, TASK-1 | 4 |
| [TASK-3](./TASK-3.md) | JSON-LD 빌더와 서버 컴포넌트를 두고 홈·FAQ 페이지·유형·체계 해설·비교에 화면과 같은 값으로 단다 | done | TASK-0m, TASK-2 | 4 |
| [TASK-4](./TASK-4.md) | 해설 글 출처·검사·언어판 이동 판정·영구 이동 규칙·문구 테스트와 글·목록 페이지·홈 링크를 둔다 | done | TASK-0m, TASK-1, TASK-2, TASK-3 | 5 |
| [TASK-5](./TASK-5.md) | 검색어 조사 기록의 대상 검색어로 한국어·영어 해설 글 각 10편을 글 데이터 파일에 쓰고 문구 테스트를 통과시킨다 | done | TASK-0m, TASK-4 | 4 |
| [TASK-6](./TASK-6.md) | 영어 화면의 결제 화면 자리를 응답에서 빼고 영어 결제 시작을 맨 앞에서 거절하며 영어 무료 결과·궁합·초대 주소를 공개 경로로 낸다 | todo | TASK-0m, TASK-1, TASK-4, TASK-5 | 4 |
| [TASK-7](./TASK-7.md) | 사이트맵·robots.txt·llms.txt 를 등록표에서 만들고 세 라우트가 한국어 rewrite 를 거치지 않게 하며 전체 공개 페이지에 대한 통합 흐름을 확인한다 | todo | TASK-0m, TASK-1, TASK-2, TASK-3, TASK-5, TASK-9 | 4 |
| [TASK-8](./TASK-8.md) | 측정 주 계산·운영 기록 검사기와 운영자 CLI 셋을 두고 배포 A·B 와 측정·판정 절차를 배포 체크리스트와 기록 양식으로 적는다 | todo | TASK-0m, TASK-2, TASK-5, TASK-6, TASK-9 | 5 |
| [TASK-9](./TASK-9.md) | 홈 WebSite 주소를 운영 주소 하나로 바꾸고 FAQ 를 `faqItemsFor` 하나로 화면·JSON-LD 에 함께 넘기며 공개 페이지 수 셈을 둔다 | todo | TASK-0m | 4 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄. 웨이브 1 의 done task(TASK-0c·0d·1~5)는 그래프에서 뺐다.

```
TASK-0a (웨이브 2 스텁·대응표)
  ↓
TASK-0b (바뀐 TC·지원 모듈, QA)
  ↓
TASK-0m [머지 게이트, 상태 칸은 L0 몫]
  ↓
TASK-9 (WebSite.url·FAQ·공개 페이지 수)   ‖   TASK-6 (영어 결제 막기·영어 무료 흐름)
  ↓                                          ↓
TASK-7 (사이트맵·robots·llms.txt, 통합 흐름)   TASK-8 (운영 기록 검사기·CLI·배포 체크리스트, TASK-6·9 뒤)
```

- 크리티컬 패스: TASK-0a → 0b → 0m → 6 → 8. TASK-9 는 홈 `page.tsx` 를 고치고 TASK-6 은 결과·궁합 페이지와 `actions.ts` 를 고쳐 파일이 겹치지 않는다(웨이브 1 확인 L8: 홈에는 결제 화면이 없다).
- TASK-7 이 마지막 통합 흐름 task 다. 등록표·JSON-LD·FAQ·글·이동 규칙을 한꺼번에 보는 TC(001·005·016·049~051·055~057)를 맡는다. `countPublicPages`·`faqItemsFor` 를 TASK-9 에서 받는다.
- 사람 대기: 웨이브 2 진입 웨이브 PR 머지, N절 상류 확인 요청의 답, S5 뒤 epic root 의 main 머지, 그 뒤 TASK-8 체크리스트를 따른 배포 A·B 와 12주 측정, device_manual TC 7개 서명.

### 커버리지

| 대상 | task V |
|---|---|
| REQ-seo-geo-aeo-034·035·036 | TASK-1(TC-054, done), TASK-7(TC-055·056·057) |
| REQ-seo-geo-aeo-004·005·006·024, UX-seo-geo-aeo-04 | TASK-2(TC-006·032, done), TASK-7(TC-005·008·033·053) |
| REQ-seo-geo-aeo-008·009, NFR-seo-geo-aeo-03 | TASK-9(TC-011·012), TASK-7(TC-016·051) |
| REQ-seo-geo-aeo-011·012 | TASK-3(TC-014·015, done), TASK-4(TC-017, done), TASK-7(TC-016) |
| REQ-seo-geo-aeo-010·017~023·030·033, NFR-seo-geo-aeo-04, UX-seo-geo-aeo-01·02·03 | TASK-4(TC-007·017·024·025·026·029·044, done), TASK-5(TC-013·023·027·028·030·052, done), TASK-7(TC-031·040·043) |
| REQ-seo-geo-aeo-015 | TASK-5(TC-020, done) |
| REQ-seo-geo-aeo-037·038, UX-seo-geo-aeo-05·06·07(폐기) | TASK-6(TC-010·059·060·061), TASK-8(TC-058·062) |
| REQ-seo-geo-aeo-001·002·003·007·013, NFR-seo-geo-aeo-01·02 | TASK-7(TC-001~005·008·009·018·045·049·050) |
| REQ-seo-geo-aeo-014·016·025~029·031·032·039 | TASK-8(TC-019·021·022·034~039·041·042·046~048·063) |

테스트 계획의 TC 63개는 모두 어느 task 의 V 와 `tested-by` 에 있다. 웨이브 2 의 todo task 가 맡는 TC 는 44개다(TASK-6 4, TASK-7 21, TASK-8 17, TASK-9 2, 서로 겹치지 않는다). 나머지 19개(TC-006·007·013·014·015·017·020·023~030·032·044·052·054)는 동작이 바뀌지 않아 done 인 웨이브 1 task 의 `tested-by` 그대로다. TC-011·012 는 웨이브 1 TASK-3 의 `tested-by` 에도 남아 있다(done task 파일은 고치지 않았다). 자동 TC 56개는 TASK-0b 가 다시 `authors` 로 갖는다. device_manual TC 7개(019·045·046·047·048·053·058)는 TASK-7(045·053)·TASK-8(019·046·047·048·058)의 V 가 서명 준비를 맡는다. `baseline: green` 은 TC-010(TASK-6)·015(TASK-3) 둘이다. PRD 의 scope in REQ 39개는 모두 어느 task 의 `implements` 에 있다. UX 7개(UX-seo-geo-aeo-01~07)도 그렇다. 폐기된 UX-seo-geo-aeo-07 은 frontmatter `status: deprecated` 가 문서 상태라 게이트가 활성으로 세므로 같은 REQ-seo-geo-aeo-038·AC-seo-geo-aeo-042 를 덮는 TASK-6 `implements` 에 둔다(N절 반복 2). 상류가 없는 `derived` task 는 없다. 이 에픽에는 S0 가설·지표와 analytics-spec 이 없고 `release.json` 이 `target: none` 이라 웹 venture 기본 task 셋(SEO 파일·지표 이벤트·법적 링크)과 `plan-qa-06`·`plan-infra-08` 은 해당 없다(ADR-0011 7절 「배포 명세」).

## N. Notes

- S4a 웨이브 2 반복 1(2026-10-28). 입력 사본에 `findings/` 가 없어 고친 지문이 없다. 입력 sha256 은 `context/TASK-0a.md` 1절에 적었다.
- S4a 웨이브 2 반복 2(2026-10-28). 지문 `trace_check:S4a uncovered UX-seo-geo-aeo-07` 를 고쳤다. 반복 1 이 폐기된 UX-seo-geo-aeo-07 을 TASK-6 `implements` 에서 뺐으나, 단일 항목 문서의 frontmatter `status` 는 문서 상태라 항목 폐기 표시로 읽히지 않아(추적 스키마 `[fields.status]` desc) `[needs.S4a]` 의 UX 행이 그 화면을 여전히 활성으로 본다. 그 화면이 그리던 결과(영어 결제 화면 없음)를 TASK-6 이 덮으므로 TASK-6 `implements` 에 다시 넣었다. 다른 task 는 바꾸지 않았다. 열린 점(디자이너·하네스): 폐기한 단일 항목 문서를 S4a needs 에서 빼는 표기가 스키마에 없다. 폐기 화면을 implements 로 잇는 것이 맞지 않다고 보면 하네스 스키마나 trace_check 가 문서 `status: deprecated` 를 항목 폐기로 읽게 고칠 일이다.
- 웨이브 2 를 이렇게 나눈 까닭:
  - done 인 웨이브 1 task(TASK-0c·0d·1~5)의 파일은 고치지 않았다. 본문이 시점 박제이고 검증 행이 남아 있다. 바뀐 결정 가운데 그 task 몫이던 것(`WebSite.url`, FAQ, 공개 페이지 수)은 새 TASK-9 가 맡는다.
  - 진입 웨이브 TASK-0a·0b·0m 은 같은 ID 로 다시 열었다. 하네스의 두 번째 웨이브 판정(task 검증의 `retained`·`wave_base`)이 작성 task TASK-0b 를 같은 ID 로 다시 도는 것을 전제한다. TASK-0c(CI)·0d(지원 모듈)는 바뀐 것이 없어 done 그대로이고 0d 지원 모듈의 고침은 같은 QA 소유인 TASK-0b 가 맡는다.
  - 웨이브 1 에서 막힌 TASK-6(`spec_gap`, 결제 화면 route)·TASK-7(`scope_violation`, 인수 테스트 고침)은 막힌 까닭이 S3 재승인으로 풀려 명세를 다시 쓰고 todo 로 돌렸다. 각 파일의 옛 blocked 사유 소절은 남겨 두었다.
- 게이트 상태(사람·L0 확인 필요): 이 세션이 TASK-0m 을 `status: todo` 로 쓴 뒤 세션 도중 디스크의 TASK-0m 이 `status: done`·`evidence: gate-seo-geo-aeo-TASK-0m`(웨이브 1 게이트 기록)으로 되돌아갔다. 이 세션 밖의 쓰기다. 웨이브 2 진입 웨이브(TASK-0a·0b)가 머지되기 전에 게이트가 done 이면 TASK-6·9 가 새 스텁·고친 인수 테스트 없이 ready 가 된다. INDEX 표는 지금 파일대로 done 으로 적었다. S4a 승인 전에 TASK-0m 을 todo 로 두는지 L0 쪽에서 확인해야 한다.
- 상류 확인 요청과 열린 점(엔지니어 → QA·PO·인프라·사람). 계획은 권고대로 두고 진행하되 답이 다르면 해당 task 를 blocked 로 둔다. 이 트랙은 질문 파일에 쓰지 않으므로 대화 세션이 옮긴다.
  1. 웨이브 2 red-first(QA): 테스트 쪽 결함(고정 개수·부분 문자열)만 고쳐 done 인 구현으로 바로 green 이 되는 TC 가 나오면 TASK-0b 검증이 막힌다(기준 red → 지금 green). `countPublicPages` 를 스텁으로 둔 것이 TC-057 같은 후보를 묶어 두지만 다 막는다는 보장은 없다. 그런 TC 가 나오면 task 글로 풀지 않고 S3 테스트 계획을 고칠 상류 결함으로 돌린다(`plan-qa-04`, `context/TASK-0b.md` 5절). 제안 표지 `[S3]`.
  2. 영어 AI 투 규칙(ADR-0010 N절 상류 확인 요청, PO): 웨이브 1 확인 L7 대로 `docs/conventions.md` 7번 섹션에 영어 AI 투 규칙이 없다. TC-026 은 TASK-4 몫이고 done 이다. ADR-0010 N절의 요청(7번 섹션에 영어 규칙을 더하는 문서 변경 / AC 를 금지어 영어 글로 바꾸는 CR)이 아직 답이 없으면 S5 판정 때 TC-026 의 영어 지목 부분을 PO 가 본다. 제안 표지 `[S2]`.
  3. 미리보기 봇·그룹 경로(ADR-0009 N절 상류 확인 요청, PO): 답 전에는 ADR-0009 대로 결과·궁합·초대를 모든 user-agent 에 막고(선택지 1) 그룹 경로를 robots.txt 에 적지 않는다. 답이 바뀌면 TASK-7 을 다시 연다.
  4. 결제 확인과 결제 복귀(PO·엔지니어): 웨이브 1 확인 S5 대로 `confirmPayment` 액션과 결제 복귀 GET(`/api/payment/return/<locale>/…`)도 locale 을 받는다. ADR-0021 은 결제 복귀 route 를 고치지 않는다고 적었고 `confirmPayment` 는 다루지 않는다. 영어 결제 시작이 맨 앞에서 거절돼 영어로 시작된 구매가 생길 수 없다는 ADR-0021 의 읽기를 따라 TASK-6 은 둘을 고치지 않고 사실만 impl 문서에 적는다. 막아야 한다고 보면 ADR-0021 갱신이다. 제안 표지 `[S3]`.
  5. CI 빌드의 `NEXT_PUBLIC_SITE_URL`(인프라): 웨이브 1 판과 같다. TASK-7·9 의 CIC-0001 빌드가 `SiteOriginError` 로 깨지면 그 task 를 blocked 로 두고 인프라가 CIC-0001 job 환경에 시험용 운영 주소 값을 더하는 PR 을 낸다(ADR-0011 7절).
  6. device_manual TC 서명 시점(PO·사람): TC-045·053 은 S5 시험 대상 커밋으로 서명할 수 있다. TC-019·046·047·048·058 은 배포 A·B 와 배포 뒤 12주가 지나야 서명할 수 있어 S5 판정 때 서명이 없다. 테스트 계획 N절 6 대로 S5 는 그 TC 가 덮는 must AC 를 사람이 만든 면제(WVR)로 넘긴다.
  7. Product `pipeline.yaml` 의 `owns.qa.source` 가 `dart_test.yaml`·`flutter_test_config.dart` 를 담아 nextjs 와 맞지 않는다. TASK-0b 는 `test/acceptance/**`·`integration_test/acceptance/**` 안에서만 쓴다. 범위 줄은 사람이 고친다.
  8. 웨이브 1 INDEX N절의 1(체계 해설·비교 slug)·2(결제 화면 route)는 Q-seo-geo-aeo-20·21 답과 S3 재승인으로 닫혔다. 옛 5(테스트 계획 원문을 워커에 싣기)는 웨이브 2 에도 같다. `context/TASK-0b.md` 는 바뀐 단언의 길잡이만 담는다.
- 소유 경로 메모: 구현 문서 `.planning/epics/seo-geo-aeo/impl/TASK-N.md` 와 TASK-8 의 기록 양식·배포 체크리스트는 S4b 워커가 쓴다. 이 계획은 `tasks/` 와 `context/` 만 썼다.
- `decided-by` 는 task frontmatter 에 적은 선택 칸이다. 번호는 Product `decisions/adr`·`decisions/uxdr` 의 것이고, TASK-0m 이 말하는 "ADR-0009 2.3" 은 하네스(ai-config) ADR 이라 다른 문서다.
