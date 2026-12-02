<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-12-02
last-reviewed: 2026-12-02
status: active
epic-key: ad-open-global-i2-redo
input-docs:
  - .planning/epics/ad-open-global-i2-redo/brief.md
related:
  - .planning/epics/ad-mode-global-redo/tasks/INDEX.md
  - .planning/epics/ad-open-global/tasks/INDEX.md
supersedes: null
superseded-by: null
---

# ad-open-global-i2-redo — Task Index

## 1. 개요

광고 열기 스위치를 실제로 켜기 전에 갖출 것을 채운다(ADR-0062, UXDR-0057). 규제 지역 밖 배너 광고 줄과 광고 동의 규칙, 규제 지역 Google 인증 동의 메시지, 지역·GPC·만 14세 미만에 따른 GPT 개인정보 설정, SSV `ad_unit` 대조와 불일치 건수, 켜기 준비 설정과 점검 모드, 처리방침 광고 절, 광고 모드 결과 화면 문구 확정, 운영 점검 절차서다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
~/.ai-config/rust-bin/aic-task-index-sync sync ad-open-global-i2-redo     # 세 컬럼을 task에 맞춘다
~/.ai-config/rust-bin/aic-task-index-sync verify ad-open-global-i2-redo   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0062 6절 인터페이스 스텁과 시험 도구 대역 | todo | _N/A_ | 6 |
| [TASK-0d](./TASK-0d.md) | 인수 시험 TC-001~009 작성과 앞 에픽 인수 시험의 광고 동의 기본값 고침 | todo | TASK-0a | 6 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 켜기 준비 설정·점검 모드·SSV 광고 단위 대조·처리방침 광고 절·결과 화면 문구 확정·운영 점검 절차서 | todo | TASK-0m | 7 |
| [TASK-2](./TASK-2.md) | 동의 배너 광고 줄·광고 동의 규칙·지역·GPC·아동 판정·Google 동의 메시지·GPT 개인정보 설정 | todo | TASK-1 | 7 |

### TC 배정

| TC | oracle | authors | tested-by |
|---|---|---|---|
| TC-ad-open-global-i2-redo-001 | widget | TASK-0d | TASK-2 |
| TC-ad-open-global-i2-redo-002 | widget | TASK-0d | TASK-2 |
| TC-ad-open-global-i2-redo-003 | widget | TASK-0d | TASK-2 |
| TC-ad-open-global-i2-redo-004 | widget | TASK-0d | TASK-2 |
| TC-ad-open-global-i2-redo-005 | integration | TASK-0d | TASK-1 |
| TC-ad-open-global-i2-redo-006 | integration | TASK-0d | TASK-1 |
| TC-ad-open-global-i2-redo-007 | integration | TASK-0d | TASK-1 |
| TC-ad-open-global-i2-redo-008 | widget | TASK-0d | TASK-2 |
| TC-ad-open-global-i2-redo-009 | integration, baseline green | TASK-0d | TASK-1 |
| TC-ad-open-global-i2-redo-010 | device_manual, post_deploy | _N/A_ | TASK-1(절차서) |

### must AC 덮기

| AC | TC | task V |
|---|---|---|
| AC-ad-open-global-i2-redo-001 | TC-001, TC-002 | TASK-2 V1 |
| AC-ad-open-global-i2-redo-002 | TC-003 | TASK-2 V1·V3·V4 |
| AC-ad-open-global-i2-redo-003 | TC-004 | TASK-2 V1·V3 |
| AC-ad-open-global-i2-redo-004 | TC-005 | TASK-1 V1 |
| AC-ad-open-global-i2-redo-005 | TC-006 | TASK-1 V1·V3 |
| AC-ad-open-global-i2-redo-006 | TC-007, TC-008 | TASK-1 V1·V2, TASK-2 V1 |
| AC-ad-open-global-i2-redo-007 | TC-009 | TASK-1 V1 |
| AC-ad-open-global-i2-redo-008 | TC-010 | TASK-1 V4(절차서), 운영 배포 뒤 서명 |

## 3. 실행 순서

```
TASK-0a
  ↓
TASK-0d
  ↓
TASK-0m
  ↓
TASK-1
  ↓
TASK-2
```

## N. Notes

- 인수 시험 작성: 이 저장소에서 `test/acceptance/`·`integration_test/acceptance/` 는 QA 소유(Product `pipeline.yaml` `owns.qa.source`)라 엔지니어 TASK-0a 가 쓰면 `scope_violation` 이다. 형제 에픽 ad-mode-global-redo 처럼 TASK-0a 는 스텁과 시험 대역(`apps/web/test-support/`, 엔지니어 소유)을 맡고, 인수 시험 작성과 앞 에픽 인수 시험 고침은 QA TASK-0d 가 맡는다. 테스트 계획이 integration 층을 배정해 TASK-0d 의 존재 조건(plan-qa-05)도 맞는다. 테스트 계획의 「TASK-0b」 는 TASK-0d 로 읽는다(context/TASK-0d.md 1절).
- TASK-0c 없음: 저장소에 `.github/workflows/ci.yml` 이 있고 ADR-0062 7절이 새 CIC 를 두지 않는다.
- 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 이 이미 있다(심볼릭 링크). 이 세션은 읽기 범위 밖이라 열지 않았고 고치지 않았다. ADR-0062 N절이 그 `gates` 의 시험 명령이 이미 `--exclude '**/acceptance/**'` 라고 적었다.
- 구현 task 를 둘로 나눈 까닭: 한 워커 세션에 넘치는 양이다. 서버 쪽(모드 판정·점검 모드·SSV 대조·마이그레이션·저장소 셋·처리방침 새 판·절차서)과 브라우저 쪽(배너 광고 줄·패널 동의 규칙·지역·GPC·아동·TCF 동의 메시지·GPT 설정 순서)이 각각 제품 코드 수백 줄과 단위 시험을 더하고 영향 경로가 겹치지 않는다. TASK-2 는 TASK-1 이 바꾼 `MonetizationConfig` 꼴을 import 해야 컴파일되고 TC-008 이 그 판정에 기대므로 TASK-1 에 의존한다. TASK-0m 뒤 사슬은 둘(TASK-1 → TASK-2)이다.
- 웹 venture 기본 task(SEO·지표 배너·바닥 법적 링크)는 두지 않는다. release.json `target` 이 `none` 이다(plan-infra-08 해당 없음). 지표 이벤트 TC(TC-002·003, `observes` EVT-01~04)는 TASK-0d 가 쓰는 인수 시험에 들어 있다(plan-qa-06).
- 외부 도구: Google Ad Manager 보상형 광고·SSV, Google Privacy & messaging, GPT `setPrivacySettings` 는 등록부(`references/infra/integrations.md`)에 없는 새 도구다. 에픽을 닫을 때 등록부에 줄을 더하도록 `/capture-knowledge` 로 넘긴다(ADR-0062 N절). Cloudflare Workers·D1 은 등록부 줄을 따르고 구현 task 의 `stack_references:` 에 `cloudflare-workers.md` 를 적었다.
- 운영 점검(AC-008, TC-010)은 운영 배포 뒤 운영자가 TASK-1 의 `ops-check.md` 대로 하고 서명한다. 스위치(`MONETIZATION_MODE=ad`)는 이 에픽의 task 가 켜지 않는다.
