<!-- 워커용 설계 사본. 정본은 아래 원본이고 이 파일은 S4a 가 옮긴 것이다 -->
# TASK-3 설계 사본 (ADR-0053 2.1 문장 규칙·2.5·2.6, TC-001·004·007)

## 1. 원본

| 원본(Product) | git_blob |
|---|---|
| `decisions/adr/0053-close-i3-carryover-and-ship.md` | 68394f1fe0940570124877f0c7b5a9e320207e53 |
| `epics/epic-20261116-i4/test-plan.md` | 2acec075a6769b94fe77149907db7833c1014f62 |
| `epics/epic-20261116-i4/prd.md` | b084950a83a3308ac7822ebbfcb7dba581e66748 |
| `epics/epic-20261116-i4/release.json` | 89df8f4c631f6fb0d557200dbca8fe69f6879b7b |

6절 시그니처와 2.1·2.4·2.5 원문은 `context/TASK-0a.md` 2·3절이다. TC-001·004·007 의 전제·동작 원문은 `context/TASK-0d.md` 2절이다.

## 2. ADR-0053 원문(이 task 가 따르는 부분)

### 2.1 새 문장 조건

> - 새 문장 조건(ADR-0045 2.4 그대로): 해요체, 고치는 자리 문장과 비슷한 길이, 단정 낱말(「반드시」·「틀림없이」·「확실히」)과 건강·돈·관계 결과 약속 금지, 같은 유형·절의 뜻을 잇되 다른 어느 문장(유형 페이지 문장·세부형 문장)과도 정규화가 같지 않음. 한국어 문장은 ADR-0019 `listKoreanResultSentences()` 출처에 든 `TYPE_PAGE_FIXES` 로 문체 검사와 해요체 검사를 받는다. 영어 문장은 같은 겹침 게이트를 받는다.

S4a 덧붙임: 영어에는 해요체가 없다. 지금 영어 유형 페이지 문장의 말투(2인칭, 짧은 평서문)와 길이를 따른다. 테스트 계획 TC-001 (바)는 영어 새 문장에 `certain`·`definitely`·`guaranteed` 가 0개이기를 본다.

### 2.5 목록 파일 꼴 게이트(원문)

> - 꼴 게이트: 필수 게이트 `acceptance diff list rows are valid`(비인수, CIC-0001)가 행마다 근거 AC 칸이 셋 안인지 본다. 경로를 새 파일로 바꾼다.
> - 시험 파일 수정은 QA 소유라 시험 수정 요청으로 가고 S4a 가 작성 task 로 둔다. 구현 task 는 목록 파일 밖의 시험을 고치지 않는다.

### 2.6 배포(원문 요지)

> - 배포 대상: release.json target 을 `cloudflare-workers` 로 둔다. 빌드 명령·출력 디렉터리·서비스 이름·사이트는 프로젝트 release.json·auto-deploy-s6 와 같다(`corepack pnpm --filter @crossfate/web release:build`, `apps/web/.open-next`). D1 이관이 없다(`db_migrations` 빈 목록).
> - 배포 차례: S6 가 S5 통과 뒤 병합 커밋에서 Source 배포 실행기 `release:run`(ADR-0043)을 부른다.
> - 배포 전제(hypothesis 3절 (1)~(4)): AC-001~004 의 TC 와 앞 증분 결정성·32 유형 TC 가 S5 에서 pass 여야 S6 가 열린다.
> - 운영 주소와 반영 날짜: 배포 리포트의 「운영 반영 끝 시각」 이 반영 날짜다. AC-005 는 `crossfate.app` 에서 본다.
> - 스모크: release.json 스모크는 홈 `/` 와 AC-001 네 장 가운데 「구름을 딛는 매」 한국어 유형 페이지다.
> - 검색 노출: 메타·Open Graph·schema.org·sitemap·robots·llms.txt 는 기존 앱 코드가 만들고 이 증분이 바꾸지 않는다(PRD 5절). 운영 주소가 박히는 산출물은 S6 가 넘기는 `SDLC_SITE_URL` 을 읽는 기존 빌드를 쓴다(ADR-0043 2.9 의 `REQUIRED_BUILD_ENV`).

## 3. TC 관측 결과(테스트 계획 2절 원문)

### TC-epic-20261116-i4-001 (integration)
verifies: AC-epic-20261116-i4-001; oracle: integration

- (가) 페이지마다 다섯 절이 하나씩 찾아지고 절마다 렌더한 문장을 정규화해 이은 값이 `typePageSentences` 의 같은 절을 정규화해 이은 값과 같다(페이지가 이 함수를 읽는다). 성격·재물운 Key 요소가 절 제목을 포함하지 않는다.
- (나) 로캘 둘 모두 같은 정규화 문장 위치쌍이 0이다(다른 유형 사이·한 장의 다른 절 사이·한 절 안 모두). 네 장의 겹쳤던 위치도 0에 든다. `typePageOverlaps()` 가 빈 목록이다(`kind` 가 `page` 든 `subtype` 이든). `TYPE_PAGE_FIXES` 의 칸 집합이 `typePageFixTargets` 두 로캘 위치 집합과 같다.
- (다) 교집합이 0이다.
- (라) 묶음 안 `section_sentence` 글을 모두 이은 것이 그 결과의 공용 문장 목록(대응표에 든 구획의 `isTypeSentenceSource` 문장, 화면 순서)과 같고 문장마다 `typePageSentences(typeKey, 대응 절, locale)[typeSentenceIndexOf(source, 대응 절)]` 과 정규화가 같다. 묶음 수가 `sharedSentenceRuns` 구간 수와 같고 묶음 밖 `section_sentence` 가운데 `isTypeSentenceSource` 문장이 0개다. 묶음 요소에 글자 노드가 직접 없고 `className` 이 `contents` 다(모양 없음). 공용 문장이 세부형 문장 집합과 같은 것이 0개다.
- (마) 나눌 수 있는 대유형 결과에 `shared_sentences` 요소가 0개이고 `sharedSentenceRuns(sentences, false)` 가 빈 목록이다.
- (바) 위반 0이고 새 한국어 문장에 「반드시」·「틀림없이」·「확실히」 가 0개다. 영어 새 문장에 `certain`·`definitely`·`guaranteed` 가 0개다.

### TC-epic-20261116-i4-004 (integration, baseline green)
verifies: AC-epic-20261116-i4-004; oracle: integration; baseline: green

- (가) 리포트가 읽히고 시험 파일이 하나 이상 돌았다. `newAcceptanceFailures` 가 빈 목록이다(새 실패 0건). 실패 메시지에 새 실패 이름과 그 오류 첫 줄을 싣는다.
- (나) 바뀐 시험 파일 집합이 목록의 `시험 파일` 집합에 모두 든다(목록에 없는데 기대값이 바뀐 시험 0개). 목록 행마다 `근거 AC` 가 `AC-epic-20261116-i4-001`·`002`·`003` 가운데 하나이고 `시험 이름`·`B 와 달라진 기대값` 이 비어 있지 않으며 `시험 파일` 이 바뀐 집합에 든다. 같은 (파일, 이름) 쌍이 두 번 나오지 않는다. `epic-20261116-i4/` 아래 새 파일은 바뀐 집합에 없다.
- (다) `reaction-slot.test.ts` 가 B 이후 바뀌지 않았으면 바뀐 집합에 없다(B 이전 변경이 「목록에 없다」 로 걸리지 않는다). B 이후 바뀌었으면 목록에 행이 있다.
- 목록이 머리 줄만 있고 바뀐 시험이 없을 때도 통과한다(작성 task 시점).

### TC-epic-20261116-i4-007 (integration, baseline green)
verifies: AC-epic-20261116-i4-002; oracle: integration; baseline: green

- (가) 출력 집합이 `REG` 와 같고 요소마다 출력이 서로 다르다.
- (나) 모든 `S[locale][typeKey]` 값이 (가) 출력 집합 안에 있고 `personality_section`·`wealth_section` Key 가 페이지마다 정확히 1개다. `S` 가 `readSubtypeRegressionBase().typePageUxKeys` 와 같다(TC-002 와 같은 값을 이 TC 도 본다).
- (다) 정의 파일 밖 Key 문자열 리터럴이 0개다.
- 실패 메시지에 로캘·유형·어긋난 Key·파일 경로를 싣는다.

S4a 덧붙임: B 에 `typePageUxKey` 가 이미 있어(`apps/web/server/type-pages/ux-key.ts` 61행) TC-007 은 작성 직후 green 이다. S3 재개 판이 `baseline: green` 을 달았다(Q-epic-20261116-i4-01 답). 이 task 는 그 상태를 지키기만 한다. `typePageUxKey` 를 고칠 일이 없다.
