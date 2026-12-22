<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: active
epic-key: epic-20261220-i2
input-docs:
  - .planning/epics/epic-20261220-i2/brief.md
related: []
supersedes: null
superseded-by: null
---

# epic-20261220-i2 — Task Index

## 1. 개요

흔들어 뽑는 운세의 보이는 글을 한국 전통 점복의 말로 바꾸고, 새 뽑기를 구설·이사를 더한 열 항목의 2판 문구 판으로 발급하며, 배포 전 결과는 1판으로 처음 글 그대로 그린다. 궁합 공유 상자의 결제 안내를 무료 안내로 바꾸고 약관·환불 개정 초안을 문서로만 쓴다(ADR-0075, UXDR-0066).

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
~/.ai-config/rust-bin/aic-task-index-sync sync epic-20261220-i2     # 세 컬럼을 task에 맞춘다
~/.ai-config/rust-bin/aic-task-index-sync verify epic-20261220-i2   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 2판 문구 판·발급·결과 보기 인터페이스 스텁, 이관 0014, 코드 확인 | todo | _N/A_ | 6 |
| [TASK-0d](./TASK-0d.md) | 이 증분 인수 시험(TC-001~021)과 시험 실행 환경 | todo | TASK-0a | 6 |
| [TASK-0e](./TASK-0e.md) | 앞 증분(epic-20261220) 인수 시험의 바뀌는 기대값과 궁합 공유 상자 앞 에픽 골든 고치기 | todo | TASK-0a | 6 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0d, TASK-0e | 2 |
| [TASK-1](./TASK-1.md) | 2판 문구 판 발급·결과 화면 두 판 갈래, 보이는 글 교체, 궁합 공유 무료 안내 | todo | TASK-0m | 7 |
| [TASK-2](./TASK-2.md) | 이용 약관·환불 정책 무료 전환 개정 초안(게시 전 문서) | todo | TASK-0m | 4 |

## 3. 실행 순서

```
TASK-0a
  ↓
TASK-0d  ‖  TASK-0e
  ↓
TASK-0m
  ↓
TASK-1  ‖  TASK-2
```

### AC 와 TC 배치

| AC | TC | 쓰는 task | green 으로 만드는 task |
|---|---|---|---|
| AC-epic-20261220-i2-001 | 004·005·006·007·008 | TASK-0d | TASK-1 |
| AC-epic-20261220-i2-002 | 001·002·003 | TASK-0d | TASK-1 |
| AC-epic-20261220-i2-003 | 006·007·008·009·010·011 | TASK-0d | TASK-1 |
| AC-epic-20261220-i2-004 | 012, 022(사람) | TASK-0d | TASK-1 |
| AC-epic-20261220-i2-005 | 013·014·015(보존)·016·017, 023(사람, 배포 뒤) | TASK-0d | TASK-1 |
| AC-epic-20261220-i2-006 | 018·019 | TASK-0d | TASK-1 |
| AC-epic-20261220-i2-007 | 020, 021(보존) | TASK-0d | TASK-2 |

## N. Notes

- 입력: 매니페스트의 PRD(`2b15347e`), ADR-0075(`844c220d`), UXDR-0066(`6ce94522`), 테스트 계획(`279561c1`), analytics-spec(`a6031375`), release.json(`6db68b94`), keys.md(`8f3220c2`), 화면 명세 UX-01(`a92d6bb0`)·02(`88abd7ff`)·03(`852a00e4`).
- 지난 S4a 실행: 반복 1 은 직전 findings 없이 시작했다. 반복 2 는 findings 두 건(`task_owns_check` `task_path_foreign`: TASK-1(engineer) 범위의 앞 에픽 골든 둘이 QA 소유)을 고쳤다. 두 골든 고치기는 QA task TASK-0e 로 옮겼다.
- 이번 S4a 실행(S3 재승인 뒤 반복 1, findings 없음): S3 가 약관 초안 자리를 Source `docs/legal-drafts/` 로 정하고(ADR-0075 2.6·6절·N절 판단 6·확인 8) TC-020 에 「운영 빌드에서 초안이 열리지 않고 sitemap·llms.txt 에 오르지 않는다」 관측을 더했다. 그래서 고친 것은 넷이다. context 사본의 원본 해시와 TC-020·2.6 원문을 새 판으로 바꿨다. TASK-0a 확인 항목에 8 을 더했다. TASK-0d 가 `LEGAL_DRAFT_PATH` 를 `support/` 에 두게 했다. TASK-2 에 빌드 산출물 V4 를 더했다. 2.1~2.5·2.7·2.8·7절 명령과 다른 TC 는 바뀌지 않아 task 구성·deps·tested-by 는 그대로다.
- 구현 task 를 둘로 나눈 까닭: TASK-2 는 앱 밖 법 문서 하나만 쓰고 TASK-1 과 영향 경로가 겹치지 않는다. 둘은 동시에 돈다. 앱 동작(발급·저장·결과 화면·문구·공유 상자)은 서로 함께 바뀌어 TASK-1 하나로 묶었다.
- TASK-0b 는 만들지 않았다(ADR-0069). 인수 시험은 QA 소유 경로 `test/acceptance/` 에 있어 선례(epic-20261220)처럼 QA task TASK-0d 가 쓰고 시험 실행 환경도 맡는다. 테스트 계획이 integration 층을 배정해 TASK-0d 의 존재 조건이 선다.
- TASK-0e 는 앞 증분 인수 시험의 기대값과 앞 에픽 궁합 골든 둘을 고친다. 엔지니어 PR 은 QA 소유 시험 경로를 고칠 수 없으므로 TASK-1 보다 앞(진입 웨이브)에 둔다. `authors` 에 고치는 TC 셋을 적었다.
- TASK-0c 는 없다. `.github/workflows/ci.yml` 에 CIC-0001(필수, 인수 제외 `--exclude '**/acceptance/**'`)과 CIC-0002(비필수 인수) job 이 이미 있다(ADR-0075 7절).
- 드레인 설정: 작업 디렉토리 루트의 `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크로 이미 있다. 이 세션은 읽지도 고치지도 않았다(--restricted 범위 밖). ADR-0075 N절이 그 `gates` 의 테스트 명령이 인수 시험을 뺀 꼴이라고 적었다. 이 계획의 V 명령(`aic-gate-verify run`, CIC-0002 인수 명령, `cf:build`, `aic-seo-static`, `aic-ui-lint`, `d1:local`, `git diff`, `grep`)을 allowlist 가 받는지는 단계 루프 게이트 `ultra_config_check` 가 본다.
- 웹 venture 세 task(SEO 파일·지표 동의·바닥 법적 링크)를 따로 두지 않았다. 세 가지는 앞 에픽들이 이미 운영에 두었고(ADR-0009 공개 페이지 등록표, ADR-0024 동의, 바닥 링크) 이 증분은 뽑기 줄의 제목·설명 문자열만 바꾼다(ADR-0075 2.4·2.7). 대신 통합 흐름 task TASK-1 의 V4·V5 가 `aic-seo-static` 과 `aic-ui-lint` 0건을 본다. 이벤트 TC(006·010·011)는 인수 시험 TASK-0d 에 들어 있다.
- 빌드 확인: 운영 빌드 `release:build` 는 측정 ID 같은 운영 환경 값이 없으면 멈춘다. 그래서 V 는 같은 OpenNext 빌드인 `cf:build` 로 본다. 운영 빌드는 S6 가 돌린다.
- 렌더 골든: 이 프로젝트에서 `test/acceptance/**/__golden__/` 은 QA 소유(`owns.qa.source`)라 엔지니어 task 가 다시 뽑을 수 없다. 그래서 궁합 결제 안내가 든 앞 에픽 골든 둘(`seo-geo-aeo/__golden__/private-match.ko.html`, `fortune-calendar/__golden__/match-m-fc-x.closed.html`)은 QA task TASK-0e 가 진입 웨이브에서 손으로 고친다. TC-019 새 골든은 TASK-0d 가 쓴다. 세 골든과 TASK-1 은 무료 안내 줄의 렌더 꼴 하나(`context/TASK-1.md` 2.5 S4a 주)를 함께 따른다. 그 꼴은 지금 `MatchShareBox` 의 `note` `<p>` 에 `data-ux-key` 를 첫 prop 으로 더한 것이라 미리 정할 수 있다. S4a 가 Source 를 찾아보니 뽑기 화면 글(「오미쿠지」·「第 NN 番」)이 든 골든은 없었다. `vitest -u` 는 쓰지 않는다(ADR-0075 2.5). 골든 셋은 TASK-1 머지 전까지 red 이고 인수 시험은 필수 체크가 아니다.
- S4a 가 Source 에서 미리 본 값(확인은 TASK-0a 가 기록한다):
  - 확인 1: `apps/web/server/paid-sale/free-open.ts` 가 `FREE_OPEN: boolean = true` 다. AC-006 전제가 선다.
  - 확인 3: 이관은 `0013` 까지 있다. 다음 번호는 `0014` 다.
  - 확인 4: 1판 `HEALTH_FORBIDDEN_TERMS` 에 「치료」·「진료」 가 이미 있다.
  - 확인 5: 공유 상자는 `apps/web/components/ShareBar.tsx` 의 `MatchShareBox` 다(ADR 6절의 `components/match/` 가 아니다). 결제 문구는 `ui.json` `share.match.note` 다. 그 문구가 든 곳은 골든 둘과 `scripts/smoke.mjs` 다.
  - 확인 2 관련: 뽑기 보이는 글은 `ui.json` 이 아니라 `apps/web/components/omikuji/copy.ts` 와 `apps/web/i18n/ko/home-omikuji-entry.json` 에 있다. ADR-0075 2.4 와 TC-003 은 ui.json 키를 가정했다. 그래서 TASK-0a 가 출처를 담은 키 목록과 시험 지원 해석 도우미를 둔다(`context/TASK-0a.md` 4절).
- 약관 초안 자리(닫힘): 지난 실행의 열린 점은 ADR-0075 N절 판단 6 이 Source `docs/legal-drafts/terms-refund-free-open-draft.md` 로 정해 닫혔다. TASK-2 가 그 파일을 쓰고 TC-020 을 tested-by 로 잇는다. 시험 지원 상수 `LEGAL_DRAFT_PATH` 는 QA 소유 경로라 TASK-0d 가 둔다. S4a 가 본 저장소 루트 `docs/` 에는 이미 문서 넷이 있고 `apps/web` 밖이다. `docs/` 가 엔지니어 소유 glob 에 없으면 S4a 게이트가 `task_path_foreign` 으로 알린다.
- 열린 점(디자이너 트랙): UX-epic-20261220-i2-02 의 건강(흉) 시안 문구가 진료를 권해 AC-004 와 어긋난다. TASK-1 은 ADR-0075 N절 판단 3 대로 진료·치료를 쓰지 않는다.
- 남은 위험: 낱말 목록으로 못 잡는 문구 단정은 사람 서명 TC-022 가 본다. 배포 전 실제 결과는 배포 뒤 TC-023 이 본다.
