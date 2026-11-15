<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-15
last-reviewed: 2026-11-15
status: draft
epic-key: epic-20261115-2
task-id: TASK-1
input-docs:
  - .planning/epics/epic-20261115-2/brief.md
  - .planning/epics/epic-20261115-2/tasks/TASK-1.md
  - .planning/epics/epic-20261115-2/context/TASK-1.md
  - .planning/epics/epic-20261115-2/context/TASK-0a.md
related:
  - .planning/epics/epic-20261115-2/impl/TASK-0d.md
supersedes: null
superseded-by: null
---

# Impl: TASK-1 공유·초대 버튼이 내보내는 링크에 수단·자리별 출처 표지를 붙인다

## 판정 요약

- 만드는 것: `apps/web/lib/traffic/share-tag.ts` 스텁 세 함수의 몸체, 공유 부품 셋(`ShareBar.tsx` 의 `ShareBar`·`MatchShareBox`, `InviteLink.tsx`, `fortune-calendar/LinkActions.tsx`)이 나가는 링크에 `tagShareUrl` 을 거는 일, 비인수 단위 시험 고침과 새 단위 시험.
- 지금 판정할 것: task 2절은 `match-share-box.test.tsx` 의 63·78행만 고치라고 했지만 98행(다른 앱으로 보내기의 `url`)도 지금 주소 글자로 견줘 표지를 달면 깨진다. ADR-0034 2.7 「내보내는 링크를 글자 그대로 견주는 시험은 `tagShareUrl(<지금 기대 주소>, <수단>)` 으로 바꾼다」 에 따라 98행도 같은 꼴로 고쳤다. 시험 수는 6건 그대로다.
- 남은 위험: 보이는 주소를 손으로 복사하면 표지가 없다(UXDR-0027 3절 Negative, task N절). 카카오 SDK 는 운영에 없어 카카오 등록 도메인 검사와 쿼리의 관계는 SDK 가 켜질 때 확인한다(ADR-0034 2.1 추론).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1 (UI task 판정): UI task 가 아니다. 화면 모양·문구·Key·보이는 주소를 바꾸지 않고 버튼이 내보내는 링크의 쿼리만 바꾼다(ADR-0034 2.7).
- A2 (로캘 접두 판정): `shareCampaignOf` 는 `i18n/config` 를 import 하지 않는다(이 폴더는 `@/` 별칭을 쓰지 않고 Worker 번들 순수 모듈로 둔다). 경로 첫 마디가 `^[a-z]{2}(-[a-z]+)?$` 꼴이면 로캘 접두로 보고 다음 마디를 본다. 지원 로캘 아홉(`zh-hant` 포함)이 모두 이 꼴이고 자리 이름(`result`·`match`·`invite`·`group`)은 이 꼴이 아니다.
- A3 (복사로 대신할 때의 수단): 「공유」 가 공유 시트 없이 `copy()` 로 넘어가는 길은 기존대로 `copy()` 를 부른다. `copy()` 가 언제나 `copy` 표지를 붙이므로 UXDR-0027 2절 「대신 복사하면 `copy`」 를 따로 갈래 없이 지킨다.
- A4 (구현 주체): 바뀌는 파일이 여섯이고 함수 셋·호출 자리 일곱이라 impl-worker 위임 없이 메인이 직접 구현했다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `apps/web/lib/traffic/share-tag.ts` | 수정 | 스텁 몸체(ADR-0034 2.1) |
| `apps/web/lib/traffic/__tests__/share-tag.test.ts` | 신규 | 게이트 안 단위 시험 |
| `apps/web/components/ShareBar.tsx` | 수정 | 결과 공유 copy·native, 궁합 보내기 kakao·copy·native |
| `apps/web/components/InviteLink.tsx` | 수정 | 초대 링크 copy·native |
| `apps/web/components/fortune-calendar/LinkActions.tsx` | 수정 | 그룹 초대 copy·native |
| `apps/web/components/__tests__/match-share-box.test.tsx` | 수정 | 63·78·98행 기대값을 `tagShareUrl` 꼴로 |
| `.planning/epics/epic-20261115-2/impl/TASK-1.md` | 신규 | 이 문서 |

**손대지 말 것**: 인수 시험(`test/acceptance/**`·`integration_test/acceptance/**`), `apps/web/server/**`, `apps/web/worker.ts`, `scripts/**`, GA4 `sanitizePageUrl`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 표지 함수와 공유 부품 셋 | 2절 전부 | V1~V6 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 |
|---|---|---|---|
| V1 | 1 | integration | TC-001 |
| V2 | 1 | widget | TC-002~005 |
| V3 | 1 | integration·widget | TC-006·007 |
| V4 | 1 | widget | 앞 에픽 인수 묶음을 epic root 와 이 브랜치에서 JSON 리포트로 돌려 실패 testcase 이름 대조 |
| V5 | 1 | static | 게이트 래퍼 green, `match-share-box.test.tsx` 6건 |
| V6 | 1 | static | `git diff --name-only`, 부품 셋 Grep `utm_` 0줄 |

## 5. 리스크·트레이드오프

- 쿼리 조각을 `&` 로만 나눠 키를 글자 그대로 본다. `utm%5Fsource` 처럼 키를 인코딩한 조각은 표지로 보지 않고 남긴다. 다시 인코딩하지 않는다는 ADR 2.1 을 우선했다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1·V2·V3 충족 · `corepack pnpm test test/acceptance/epic-20261115-2 integration_test/acceptance/epic-20261115-2 apps/web/lib/traffic apps/web/components/__tests__/match-share-box.test.tsx -t "TC-epic-20261115-2-00[1-7]\|..."` 에서 TC-001~007 일곱 건 모두 통과, 새 단위 시험 19건·`match-share-box` 6건 통과. 같은 디렉토리의 TC-008~014 는 TASK-2 몫 스텁이라 실패(이 task 범위 밖). V4 충족 · 아래 N.1. V5 충족 · 게이트 래퍼 `--base origin/epic/epic-20261115-2` GATE_VERIFY_RESULT=green checks=5. V6 충족 · 아래 N.2 | skip: 바뀐 심볼의 호출자는 부품 셋뿐이고 task 2절이 이미 짚었다 | TC-001~005 는 epic root(스텁)에서 assertion 실패였다(TASK-0d 구현 문서 6절 batch 4·5). 그 위에 구현을 얹어 통과했다 | 테스트: `apps/web/lib/traffic/__tests__/share-tag.test.ts`(신규 19건), `apps/web/components/__tests__/match-share-box.test.tsx`(기대값 셋 고침) ← V1·V5 |

## N. Notes

### N.1 V4 앞 에픽 인수 시험 견주기

`corepack pnpm test test/acceptance/epic-20261104 test/acceptance/fortune-calendar integration_test/acceptance/fortune-calendar integration_test/acceptance/seo-geo-aeo` 를 JSON 리포트로 받았다.

| 판 | 전체 | 통과 | 실패 testcase |
|---|---|---|---|
| epic root `171eb3c0`(detached worktree) | 548 | 546 | TC-epic-20261104-034, TC-epic-20261104-029 |
| 이 브랜치 | 548 | 547 | TC-epic-20261104-034 |

- TC-epic-20261104-029 가 이 task 로 green 이 됐다(tested-by).
- TC-epic-20261104-034 는 epic root 부터 실패라 이 task 의 새 실패가 아니다.

### N.2 V6 범위

- 바뀐 경로는 2절 표 일곱 개뿐이다. `integration_test/**`·`test/acceptance/**`·`apps/web/server/**`·`apps/web/worker.ts`·`scripts/**` 는 없다.
- `utm_` 글자는 `share-tag.ts` 와 그 단위 시험에만 있다. 부품 셋은 `tagShareUrl` 만 부른다.
