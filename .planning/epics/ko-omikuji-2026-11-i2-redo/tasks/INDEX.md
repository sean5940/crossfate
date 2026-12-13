<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-12-13
last-reviewed: 2026-12-13
status: active
epic-key: ko-omikuji-2026-11-i2-redo
input-docs:
  - .planning/epics/ko-omikuji-2026-11-i2-redo/brief.md
related:
  - .planning/epics/ko-omikuji-2026-11-i2-redo/context/TASK-0a.md
  - .planning/epics/ko-omikuji-2026-11-i2-redo/context/TASK-0d.md
  - .planning/epics/ko-omikuji-2026-11-i2-redo/context/TASK-1.md
supersedes: null
superseded-by: null
---

# ko-omikuji-2026-11-i2-redo — Task Index

## 1. 개요

공개 주소 색인 조건 확인과 검색 도구 제출 확인 증분의 구현 계획이다(ADR-0064·UXDR-0059). 첫 화면에서 보이는 것은 바꾸지 않는다. 바꾸는 것은 넷이다. 색인 판정 순수 함수, 첫 화면이 링크하는 등록표 밖 페이지의 `NOINDEX_ROBOTS`, 운영 빌드의 소유 확인 값 검사, 운영자 CLI `seo-index-check` 다. 앞단 403 고치기와 검색 도구 제출은 운영자 몫이다. 배포는 S6 가 `cloudflare-workers` 로 한다(release.json).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(6절 시그니처·확인 항목·스텁 규칙), [context/TASK-0d.md](../context/TASK-0d.md)(자동 TC 일곱 원문·실행 환경), [context/TASK-1.md](../context/TASK-1.md)(ADR 2.1~2.6·7절, UXDR-0059, 배포 뒤 TC 원문)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
~/.ai-config/rust-bin/aic-task-index-sync sync ko-omikuji-2026-11-i2-redo     # 세 컬럼을 task에 맞춘다
~/.ai-config/rust-bin/aic-task-index-sync verify ko-omikuji-2026-11-i2-redo   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0064 확인 항목을 답하고 6절 새 심볼을 스텁으로 둔다 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 인수 시험 TC-001·002·003·004·006·007·011 작성 | todo | TASK-0a | 6 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 색인 판정 함수·등록표 밖 페이지 noindex·운영 빌드 소유 확인 검사·운영 확인 CLI | todo | TASK-0m | 8 |

### TC 배정

| TC | oracle | authors | tested-by |
|---|---|---|---|
| TC-ko-omikuji-2026-11-i2-redo-001 | integration | TASK-0d | TASK-1 |
| TC-ko-omikuji-2026-11-i2-redo-002 | integration | TASK-0d | TASK-1 |
| TC-ko-omikuji-2026-11-i2-redo-003 | integration | TASK-0d | TASK-1 |
| TC-ko-omikuji-2026-11-i2-redo-004 | integration | TASK-0d | TASK-1 |
| TC-ko-omikuji-2026-11-i2-redo-005 | device_manual, post_deploy | _N/A_ | _N/A_(TASK-1 V7 이 PR 본문에 서명 절차를 넘긴다) |
| TC-ko-omikuji-2026-11-i2-redo-006 | integration | TASK-0d | TASK-1 |
| TC-ko-omikuji-2026-11-i2-redo-007 | integration | TASK-0d | TASK-1 |
| TC-ko-omikuji-2026-11-i2-redo-008 | device_manual, post_deploy | _N/A_ | _N/A_(TASK-1 V7) |
| TC-ko-omikuji-2026-11-i2-redo-009 | device_manual, post_deploy | _N/A_ | _N/A_(TASK-1 V7) |
| TC-ko-omikuji-2026-11-i2-redo-010 | device_manual, post_deploy | _N/A_ | _N/A_(TASK-1 V7) |
| TC-ko-omikuji-2026-11-i2-redo-011 | integration, baseline green | TASK-0d | TASK-1 |

### must AC 커버리지

| AC | 덮는 task V |
|---|---|
| AC-ko-omikuji-2026-11-i2-redo-001 | TASK-1 V2(TC-001), V7(TC-008) |
| AC-ko-omikuji-2026-11-i2-redo-002 | TASK-1 V2(TC-002·011), V5, V7(TC-008) |
| AC-ko-omikuji-2026-11-i2-redo-003 | TASK-1 V2(TC-003), V7(TC-008) |
| AC-ko-omikuji-2026-11-i2-redo-004 | TASK-1 V2(TC-004), V7(TC-005) |
| AC-ko-omikuji-2026-11-i2-redo-005 | TASK-1 V2(TC-006·007), V4, V7(TC-008) |
| AC-ko-omikuji-2026-11-i2-redo-006 | TASK-1 V7(TC-009·010, 배포 뒤) |

## 3. 실행 순서

```
TASK-0a
  ↓
TASK-0d
  ↓
TASK-0m
  ↓
TASK-1
```

## N. Notes

- 2026-12-13 S4a 엔지니어 반복 1. 직전 findings 없음.
- 구현 task 는 하나다(ADR-0067). 이 증분의 제품 코드는 판정 함수·검사 스크립트·CLI·metadata 몇 줄이라 한 워커 세션에 든다. 맡는 앱·역할도 하나다.
- TASK-0b 를 만들지 않는다(ADR-0069). 인수 시험은 TASK-0a 대신 TASK-0d(QA)가 쓴다. 이 저장소에서 `integration_test/acceptance/`·`test/acceptance/` 는 QA 소유(`owns.qa.source`)라 TASK-0a 가 쓰면 `foreign_owned` 다. 앞 증분 ko-omikuji-2026-11 과 같은 꼴이다. TASK-0d 가 integration 층 실행 환경 task(`plan-qa-05`)를 겸한다.
- TASK-0c 를 만들지 않는다. `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002 job 이 이미 있고 ADR-0064 7절이 새 job 을 두지 않는다. 그 workflow 의 `on:` 트리거는 이 증분 범위 밖이라 고치지 않는다.
- 인수 시험 제외: vitest 라 `--exclude-tags acceptance` 대신 `--exclude '**/acceptance/**'` 가 같은 일을 한다(CIC-0001 둘째 명령, `ultra.config.json` gates, TASK-0a V1).
- `ultra.config.json`: 작업 디렉토리 루트에 없어 이 세션이 템플릿에서 옮겨 썼다. gates 는 ADR-0064 7절·N절의 CIC-0001 다섯 명령이다. vitest 저장소라 `bundle_gates`·`related_gate` 를 넣었다. 루트 vitest 설정이 프로젝트로 나뉘지 않아 `--project` 대신 `--exclude` 를 쓴다.
- `release.json` 의 `build.command`(`release:build`)를 gates 마지막 줄에 두지 않았다. sdlc-plan 처리 절차 4 의 기본 규칙과 다르다. `release:build` 는 `GA4_MEASUREMENT_ID` 와 두 소유 확인 값이 없으면 설계대로 멈춘다(ADR-0055 2.3, ADR-0064 2.4). 워커 환경에는 그 값이 없어 게이트가 늘 red 가 된다. 운영 빌드 실패 가능성은 gates 의 `corepack pnpm build`(같은 Next 빌드)가 잡는다. 소유 확인 검사는 TASK-1 V4 가, 실제 운영 빌드는 S6 가 본다.
- 웹 venture 기본 task(SEO 파일·지표 이벤트와 동의 배너·바닥 법적 링크)를 따로 두지 않는다. 셋 다 앞 에픽(ADR-0009·0011·0024)이 이미 운영에 두었고 이 증분은 바꾸지 않는다. S6 사전 검사는 TASK-1 V6(`aic-seo-static`·`aic-ui-lint`)이 S4b 에서 돌린다. 이벤트 TC 는 TC-011(EVT-02·03, 인수 시험)과 TC-010(EVT-01·02·03, 배포 뒤)이다.
- 상류 확인 요청(S3 테스트 계획·ADR 을 고칠 때 볼 것. 계획은 기본 갈래로 진행한다):
  1. 테스트 계획 TC-011 이 돌라고 한 「TC-epic-20261115-008·009」 는 Source 에 없다. `result_view`·`purchase_button_click` 을 보는 시험은 `test/acceptance/epic-20261115-i2/` 의 `TC-epic-20261115-i2-008`·`009` 다. TASK-0d 는 이 둘을 대상으로 삼는다.
  2. TC-006 은 지금 첫 화면이 이미 두 소유 확인 `<meta>` 를 내므로 사실상 지금 동작 보존 TC 인데 `baseline: green` 이 없다. red-first 를 지키려고 TASK-0a 의 `checkHomeVerification` 스텁이 문제 하나를 낸다. 테스트 계획에 `baseline: green` 을 다는 쪽이 맞을 수 있다.
  3. TC-002 의 「등록표 밖 경로 noindex 는 `follow: true` 꼴」 은 이미 `{ index: false, follow: false }` 인 페이지(group·match·result 등)와 어긋난다. ADR-0064 2.1 이 그 페이지를 고치지 않는다고 정해서 TASK-0d 는 이 단언을 이 증분이 새로 다는 경로에만 건다.
  4. ADR-0064 6절 운영 CLI 사용 줄이 `exec tsx` 를 쓰지만 이 저장소에는 tsx 가 없다. TASK-1 은 같은 폴더 선례대로 `node apps/web/scripts/ops/seo-index-check.ts` 로 돌게 쓴다. TC-008 의 명령도 배포 뒤 서명 때 이 꼴로 돈다.
- 운영자 확인(사람 몫, ADR-0064 N절):
  1. S6 빌드 환경 허용 목록과 배포 환경에 `GOOGLE_SITE_VERIFICATION`·`NAVER_SITE_VERIFICATION` 을 넣는다. 없으면 TASK-1 뒤 운영 빌드가 멈춘다.
  2. `/sitemap.xml` 403 원인 가르기와 Cloudflare 앞단 설정 변경(ADR-0064 2.3). 앱 쪽 원인이면 TASK-0a 확인 6 과 TASK-1 범위가 다룬다.
  3. 배포 뒤 두 검색 도구 제출·상태 확인과 `ops-log.md` 기록, 판정 기간 시작일 넘기기(TC-009).
- 2026-12-13 S4a 재계획(반복 1, 직전 findings 없음). S3 를 다시 생산해 승인 blob 이 바뀌었다. ADR-0064 는 7d6d002 에서 fa938dc 로, 테스트 계획은 cd24080 에서 d350ddf 로, UXDR-0059 는 6e57151 에서 818212b 로 바뀌었다.
  - 대조 결과: ADR-0064 2절·6절·7절 명령, UXDR-0059 결정, 테스트 계획 TC 원문은 글자가 같다. 바뀐 곳은 ADR N절과 7절 「로컬 게이트와 차이」 출처 문장, 테스트 계획 N절뿐이다.
  - 그래서 task 분해·deps·V 는 그대로 두었다. `context/TASK-0a.md`·`TASK-0d.md`·`TASK-1.md` 의 출처 해시만 새 blob 으로 바꿨다.
  - 위 상류 확인 요청 1~4 는 새 테스트 계획·ADR 에서도 그대로 남아 있다.
  - `ultra.config.json` 은 작업 디렉토리 루트에 있어 고치지 않았다.
- 2026-12-14 S4a 다시 생산(반복 1, 직전 findings 없음). 입력 매니페스트의 상류 blob 이 위 재계획 때와 같다(ADR-0064 fa938dc, 테스트 계획 d350ddf, UXDR-0059 818212b, analytics-spec 7e0584c, keys.md 6db75f5). 그래서 task 분해·deps·V·context 사본을 바꾸지 않았다.
  - Source 사실을 다시 대조했다. `.github/workflows/ci.yml` 49행이 `corepack pnpm test --exclude '**/acceptance/**'` 다. `TC-epic-20261115-i2-008`·`009` 는 `test/acceptance/epic-20261115-i2/checkout-view.test.tsx`·`purchase-click.test.tsx` 에 있다. `ultra.config.json` 의 gates 둘째 줄과 `related_gate` 가 같은 제외를 쓴다.
  - `ultra.config.json` 은 루트에 있어 고치지 않았다. 상류 확인 요청 1~4 는 그대로 남는다.
