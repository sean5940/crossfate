<!-- 워커용 설계 사본. 정본은 아래 원본이고 이 파일은 S4a 가 옮긴 것이다 -->
# TASK-0d 설계 사본 (테스트 계획 TC 원문, 공통 규칙, 실행 환경, 회귀 보존)

TASK-1·2·3 도 자기 `tested-by` TC 원문을 이 파일 2절에서 읽는다.

## 1. 원본

| 원본(Product) | git_blob |
|---|---|
| `epics/epic-20261116-i4/test-plan.md` | 2acec075a6769b94fe77149907db7833c1014f62 |
| `decisions/adr/0053-close-i3-carryover-and-ship.md` | 68394f1fe0940570124877f0c7b5a9e320207e53 |

2026-11-27 S3 재개 판(위 두 blob)에서 바뀐 것: TC-007 링크 줄에 `baseline: green` 이 붙었다(Q-epic-20261116-i4-01 답). TC-003 머리 단언에 `baseline.arch === 'arm64'` 가 더해졌다(ADR-0053 2.4 의 linux/arm64 manifest). 아래 사본은 새 판이다.
| `epics/epic-20261116-i4/ux/keys.md` | 86a6de13aa45eb7c167c3913cd064b2f545f7cdb |
| `epics/epic-20261116-i4/analytics-spec.md` | b5b8d13731353c01f77dba7b0814ee2aeb22f2ff |

## 2. TC 원문(테스트 계획 2절 그대로)

### TC-epic-20261116-i4-001 유형 페이지 32장(ko·en)의 다섯 절 문장에 같은 문장이 0쌍이고 나눌 수 없는 대유형 결과의 공용 문장이 shared_sentences 안에서 유형 페이지 같은 절 문장을 따르며 세부형 문장과 같지 않다
verifies: AC-epic-20261116-i4-001; oracle: integration

- 전제: `before = readSubtypeRegressionBase()`(B 에서 뽑은 기준. `typePageSentences[locale][typeKey]` 가 다섯 절 `{ personality, love, career, wealth, flow }`, ADR-0053 2.3). 머리 단언:
  - `TYPE_PAGE_SECTIONS` 가 `['personality','love','career','wealth','flow']` 이다. `before.typePageSentences` 가 로캘 둘·`TYPE_KEYS` 32 키 전부와 칸마다 다섯 절을 담고 절마다 문장 목록이 비어 있지 않다.
  - `normalizeSentenceForOverlap(' 돈이, 모여요. ', 'ko') === normalizeSentenceForOverlap('돈이 모여요', 'ko')` 이고 영어도 같은 꼴이다.
  - 거짓 통과 방지: `overlapGroups` 에 `before` 사본을 넣되 (i) 다른 유형의 애정 절 문장 하나를 같게, (ii) 한 장의 직업 절과 흐름 절 문장 하나를 같게, (iii) 한 절 안 두 자리를 같게 만들면 묶음이 각각 1 늘어난다.
  - 진단: `before` 의 로캘·절별 겹침 위치 수와 venture-brief A-epic-20261116-i4-01 네 장(「구름을 딛는 매」·「새벽의 제비」·「밤의 부엉이」·「안개 속 여우」)의 겹친 위치를 실패하지 않는 진단 줄로 출력한다. 겹침 수 자체는 단언하지 않는다(N절 「위치 수 0」).
- 동작:
  - (가) 로캘마다 32장의 유형 페이지를 ADR-0032 시험 진입점으로 서버 렌더하고 공통 규칙대로 다섯 절 문장을 읽는다. 같은 자리 `typePageSentences(typeKey, section, locale)` 를 읽는다.
  - (나) 시험이 직접 로캘마다 160 칸(32 × 5)의 문장 위치를 정규화해 같은 값의 위치쌍을 센다. `typePageOverlaps()` 를 부른다. `typePageFixTargets('ko')`·`('en')` 과 `TYPE_PAGE_FIXES` 칸을 읽는다.
  - (다) `typePageSentences` 전부 가운데 나눌 수 없는 대유형의 다섯 절 문장을 정규화해 `SUBTYPE_SENTENCES` 의 정규화 문장 집합과 견준다.
  - (라) F 의 나눌 수 없는 대유형 결과마다 ko·en 결과 화면을 결과를 만든 브라우저 문맥으로 렌더한다. `[data-ux-key="ux.epic_20261116_i4.02.shared_sentences"]` 요소마다 안의 `section_sentence` 글을 모은다. 같은 결과의 엔진 읽기(`buildResultReading(input, locale, R0)` 를 `followTypePageSentences` 가 거친 값)에서 `isTypeSentenceSource` 가 참인 문장과 `RESULT_SECTION_TYPE_PAGE_SECTION` 대응 절, `typeSentenceIndexOf(source, 절)` 을 읽는다. `sharedSentenceRuns(sentences, true)` 를 부른다.
  - (마) F 의 나눌 수 있는 대유형 결과를 같은 방법으로 렌더한다.
  - (바) `diffTypePageFixes(before, after)` 가 낸 달라진 위치의 한국어 문장을 `listKoreanResultSentences()` 문체 검사(`findStyleViolations`)와 해요체 검사에 넣는다.
- 관측 결과:
  - (가) 페이지마다 다섯 절이 하나씩 찾아지고 절마다 렌더한 문장을 정규화해 이은 값이 `typePageSentences` 의 같은 절을 정규화해 이은 값과 같다(페이지가 이 함수를 읽는다). 성격·재물운 Key 요소가 절 제목을 포함하지 않는다.
  - (나) 로캘 둘 모두 같은 정규화 문장 위치쌍이 0이다(다른 유형 사이·한 장의 다른 절 사이·한 절 안 모두). 네 장의 겹쳤던 위치도 0에 든다. `typePageOverlaps()` 가 빈 목록이다(`kind` 가 `page` 든 `subtype` 이든). `TYPE_PAGE_FIXES` 의 칸 집합이 `typePageFixTargets` 두 로캘 위치 집합과 같다.
  - (다) 교집합이 0이다.
  - (라) 묶음 안 `section_sentence` 글을 모두 이은 것이 그 결과의 공용 문장 목록(대응표에 든 구획의 `isTypeSentenceSource` 문장, 화면 순서)과 같고 문장마다 `typePageSentences(typeKey, 대응 절, locale)[typeSentenceIndexOf(source, 대응 절)]` 과 정규화가 같다. 묶음 수가 `sharedSentenceRuns` 구간 수와 같고 묶음 밖 `section_sentence` 가운데 `isTypeSentenceSource` 문장이 0개다. 묶음 요소에 글자 노드가 직접 없고 `className` 이 `contents` 다(모양 없음). 공용 문장이 세부형 문장 집합과 같은 것이 0개다.
  - (마) 나눌 수 있는 대유형 결과에 `shared_sentences` 요소가 0개이고 `sharedSentenceRuns(sentences, false)` 가 빈 목록이다.
  - (바) 위반 0이고 새 한국어 문장에 「반드시」·「틀림없이」·「확실히」 가 0개다. 영어 새 문장에 `certain`·`definitely`·`guaranteed` 가 0개다.

### TC-epic-20261116-i4-002 기준 파일과 견줘 나눌 수 있는 대유형 결과·궁합·유형 이름·유형 페이지 메타와 Key 목록·반응 항목이 같고 기준 시각 셋으로 두 번씩 계산해도 유형 키·세부형 코드 변화가 0이며 소축 ID·유형 키 32가 그대로다
verifies: AC-epic-20261116-i4-002; oracle: golden; baseline: green

- 전제: `before = readSubtypeRegressionBase()`. `sample = syntheticSample604()`, `sampleNoGender` 는 같은 표본에서 성별을 지운 것. 머리 단언:
  - (가) `before.sourceCommit` 이 40자 16진수이고 `git cat-file -e <sourceCommit>` 이 성공한다(B 가 저장소에 있다).
  - (나) `before.personal` 이 F 의 id 전부를 ko·en 로 담고 칸마다 `typeName`·구획 문장·`reactionItems`(키·글·순서)가 비어 있지 않다. `before.compat` 이 `SUBTYPE_REGRESSION_PAIRS` 전부를 ko·en 로 담는다.
  - (다) `before.typePageMeta` 와 `before.typePageUxKeys` 가 ko·en 둘 모두 `TYPE_KEYS` 32 키를 담고 메타 칸마다 `path`·`title`·`description`, Key 목록이 비어 있지 않다. `before.subAxisIds` 가 중복 없이 19개, `before.typeKeys` 가 중복 없이 32개다.
  - (라) `BOUNDARY_REFERENCE_TIMES` 가 서로 다른 시각 셋이다.
  - (마) 거짓 통과 방지: `before` 사본에서 한 칸씩만 바꾼 사본(나눌 수 있는 대유형 결과 문장 하나, `typeName` 하나, 궁합 본문 하나, 반응 항목 키 하나, 나눌 수 있는 대유형 결과의 반응 항목 글 하나, `typePageMeta.title` 하나, `typePageUxKeys` 의 값 하나, `subAxisIds` 하나 뺌, `typeKeys` 두 자리 맞바꿈)을 아래 diff 에 넣으면 각각 빈 목록이 아니다.
- 동작: `after = currentSubtypeRegression()`(`before.referenceTime` 으로). `diffOutsideSubtype`·`diffUndivided`·`diffUnchangedReactions`·`diffTypePageMeta`·`diffTypePageUxKeys` 를 부른다. 나눌 수 없는 대유형 결과의 문장 가운데 `before` 와 글이 다른 것을 직접 모은다. 공유 그림 응답 바이트 sha256 을 지금 판에서 만들어 `readShareImageBaseline().hashes` 와 견준다(아래 환경 규칙). `countSubtypeChanges(sample, BOUNDARY_REFERENCE_TIMES)`·`countSubtypeChanges(sampleNoGender, …)`·`countTypeChanges` 둘을 부른다. `typeKeyCoverage(sample)`·`typeCoveragePasses` 를 부른다. 표본 앞 20명마다 `computeAxes(input)` 와 `subtypeSnapshot(input, 'ko', t)` 를 기준 시각 셋 각각에서 두 번씩 부른다. 지금 판의 `SUB_AXIS_IDS`·`TYPE_KEYS` 를 읽는다.
- 관측 결과:
  - diff 가 모두 빈 목록이다. 곧 32장(ko·en)의 주소·제목·설명 메타와 렌더한 `data-ux-key` 목록(나온 순서), 결과의 유형 이름, 궁합 결과 화면 본문, 나눌 수 있는 대유형 개인 결과의 모든 절 문장(글·출처), 모든 결과의 반응 항목 키·개수·순서, 나눌 수 있는 대유형 결과의 반응 항목 글이 기준과 같다.
  - 나눌 수 없는 대유형 결과에서 `before` 와 글이 다른 문장은 모두 `isTypeSentenceSource` 가 참이고 그 유형 `typePageSentences(typeKey, s, locale)` 의 어느 절 문장과 같다(AC-001 이 다루는 문장 밖은 같다). 반응 항목 글도 같은 조건에서만 다를 수 있다(ADR-0053 2.2 의 해석, N절 「나눌 수 없는 대유형 반응 항목의 글」).
  - 공유 그림: `shareImageEnvMatches(readShareImageBaseline(), currentShareImageEnv())` 가 참이면 결과·궁합 견본마다 해시가 같다. 거짓이면 이 줄만 「환경이 기준과 다름」 사유를 출력하고 넘어간다(엄격한 견줌은 TC-003).
  - 네 변화 호출의 `changed` 가 모두 빈 목록이다. `coverage.withGender`·`coverage.combined` 가 `TYPE_KEYS` 와 같은 32 집합이고 `typeCoveragePasses(coverage)` 가 true 다. 같은 입력·같은 기준 시각의 두 계산이 깊은 비교로 같다.
  - `SUB_AXIS_IDS`·`TYPE_KEYS` 가 `before.subAxisIds`·`before.typeKeys` 와 순서까지 같다(더하거나 빠진 것 0개).

### TC-epic-20261116-i4-003 공유 그림 기준 해시 파일이 CI 인수 job 과 같은 digest 고정 Linux 이미지에서 뽑힌 환경을 적고 그 이미지에서 해시가 같으며 다시 뽑으면 파일과 바이트까지 같다
verifies: AC-epic-20261116-i4-003; oracle: golden

- 전제: `baseline = readShareImageBaseline()`. 이 시험은 `corepack pnpm --filter @crossfate/web test:share-image:linux` 래퍼(같은 이미지에서 `docker run`, `SHARE_IMAGE_BASELINE_IMAGE` 를 넘김)나 CIC-0002 job 컨테이너 안에서 돈다. 머리 단언:
  - `baseline.image.name` 이 비어 있지 않고 `baseline.image.digest` 가 `sha256:` 뒤 64자 16진수다. `baseline.nodeVersion === PINNED_NODE_VERSION`(`'22.23.4'`)이고 `baseline.os`·`baseline.platform`·`baseline.arch` 가 비어 있지 않으며 `baseline.platform === 'linux'`·`baseline.arch === 'arm64'` 다(ADR-0053 2.4 의 linux/arm64 manifest. 러너를 바꾸면 ADR 과 함께 고친다).
  - `baseline.hashes` 의 견본 id 가 F 의 결과 공유 그림과 `SUBTYPE_REGRESSION_PAIRS` 의 궁합 공유 그림을 모두 담고 값이 64자 소문자 16진수다.
  - 파일 바이트가 키 정렬·2칸 들여쓰기·끝 개행 꼴이다(`JSON.stringify(sortKeys(parsed), null, 2) + '\n'` 과 같다).
- 동작: (가) `.github/workflows/ci.yml` 의 job `cic-0002-acceptance` 블록 글에서 `container` 의 `image` 값과 job `env` 의 `SHARE_IMAGE_BASELINE_IMAGE` 값을 읽는다(YAML 을 파싱하지 않고 그 job 블록을 훑는다). (나) `currentShareImageEnv()` 와 `shareImageEnvMatches(baseline, env)` 를 부른다. (다) 결과·궁합 공유 그림 응답 바이트 sha256 을 지금 판에서 만든다. (라) `dumpShareImageBaseline()` 을 불러 직렬화 문자열을 얻는다.
- 관측 결과:
  - (가) 두 값이 모두 `<baseline.image.name>@<baseline.image.digest>` 와 같다.
  - (나) `env.image` 가 그 값이고 `shareImageEnvMatches` 가 참이다. 거짓이면 해시를 건너뛰지 않고 「기준 환경 밖: 실행기 image=<값>, platform=<값>, node=<값>. test:share-image:linux 래퍼나 CIC-0002 컨테이너에서 돌릴 것」 을 이유로 실패한다(N절 「TC-003 과 ADR 2.4 의 건너뛰기」).
  - (다) 견본마다 해시가 `baseline.hashes` 와 같고 실패 0건이다.
  - (라) 문자열이 기준 파일 바이트와 같다(`Buffer.compare` 0).
  - 실패 메시지에 기준 파일의 이미지·판·OS, 실행기 값, 어긋난 견본 id 를 싣는다.

### TC-epic-20261116-i4-004 기존 인수 시험을 돌린 실패 이름이 모두 B 실패 이름 안에 있고 B 이후 기대값을 바꾼 시험이 모두 목록에 근거 AC 와 함께 있으며 B 이전에 바뀐 reaction-slot 시험은 목록 대상이 아니다
verifies: AC-epic-20261116-i4-004; oracle: integration; baseline: green

- 전제: `baselineRed`(`integration_test/acceptance/epic-20261116-i4/baseline-red.json`, 칸 `sourceCommit`·`image`·`failures`). 목록 `readAcceptanceDiffList()`(`integration_test/acceptance/epic-20261116-i4/acceptance-diff.md`, 표 머리 `시험 파일 | 시험 이름 | B 와 달라진 기대값 | 근거 AC`). 머리 단언:
  - `baselineRed.sourceCommit` 이 `readSubtypeRegressionBase().sourceCommit` 과 같고 저장소에 있다. `baselineRed.image` 가 TC-003 의 `<name>@<digest>` 와 같다. `failures` 가 중복 없는 「파일 경로 › 전체 이름」 문자열 목록이다(비어 있어도 된다).
  - 목록 파일이 있고 표 머리가 위 넷이다.
  - 거짓 통과 방지: (i) `newAcceptanceFailures(baselineRed, report)` 에 `baselineRed.failures` 의 이름 하나와 없는 이름 하나를 실패로 담은 가짜 vitest JSON 리포트를 넣으면 없는 이름 하나만 나온다. 통과만 담은 리포트는 빈 목록이다. (ii) 임시 git 저장소에서 기준 커밋 뒤 `x/acceptance/a.test.ts` 를 고친 커밋을 만들면 `changedAcceptanceTests` 꼴의 판정이 그 경로를 낸다(시험 도움이 저장소 경로를 인자로 받지 못하면 이 줄은 지금 저장소의 B 와 `HEAD` 사이에 대해 출력 꼴만 본다). (iii) 없는 커밋을 넘기면 throw 한다.
- 동작:
  - (가) 하위 프로세스로 `corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/epic-20261116-i4/**' --reporter=json --outputFile.json=<임시 파일>` 을 돌린다(CIC-0002 2단계와 같은 명령에서 이 에픽 디렉터리만 뺀다. 이 시험이 자기를 다시 부르지 않는다). 종료 코드는 보지 않고 리포트를 읽는다. `newAcceptanceFailures(baselineRed, report)` 를 부른다.
  - (나) `changedAcceptanceTests(baselineRed.sourceCommit)` 와 `readAcceptanceDiffList()` 를 부른다.
  - (다) 경로 `integration_test/acceptance/epic-20261116-i2/reaction-slot.test.ts` 의 B 와 `HEAD` 사이 변경 여부를 git 으로 직접 본다.
- 관측 결과:
  - (가) 리포트가 읽히고 시험 파일이 하나 이상 돌았다. `newAcceptanceFailures` 가 빈 목록이다(새 실패 0건). 실패 메시지에 새 실패 이름과 그 오류 첫 줄을 싣는다.
  - (나) 바뀐 시험 파일 집합이 목록의 `시험 파일` 집합에 모두 든다(목록에 없는데 기대값이 바뀐 시험 0개). 목록 행마다 `근거 AC` 가 `AC-epic-20261116-i4-001`·`002`·`003` 가운데 하나이고 `시험 이름`·`B 와 달라진 기대값` 이 비어 있지 않으며 `시험 파일` 이 바뀐 집합에 든다. 같은 (파일, 이름) 쌍이 두 번 나오지 않는다. `epic-20261116-i4/` 아래 새 파일은 바뀐 집합에 없다.
  - (다) `reaction-slot.test.ts` 가 B 이후 바뀌지 않았으면 바뀐 집합에 없다(B 이전 변경이 「목록에 없다」 로 걸리지 않는다). B 이후 바뀌었으면 목록에 행이 있다.
  - 목록이 머리 줄만 있고 바뀐 시험이 없을 때도 통과한다(작성 task 시점).

### TC-epic-20261116-i4-005 배포 뒤 운영 주소 crossfate.app 의 네 유형 페이지가 바꾼 판의 다섯 절 문장을 보이고 매·제비 두 장 네 절에 같은 문장이 없으며 배포 리포트에 운영 반영 날짜가 있다
verifies: AC-epic-20261116-i4-005; oracle: device_manual; phase: post_deploy; web-path: /, /type/%EA%B5%AC%EB%A6%84%EC%9D%84-%EB%94%9B%EB%8A%94-%EB%A7%A4, /type/%EC%83%88%EB%B2%BD%EC%9D%98-%EC%A0%9C%EB%B9%84, /type/%EB%B0%A4%EC%9D%98-%EB%B6%80%EC%97%89%EC%9D%B4, /type/%EC%95%88%EA%B0%9C-%EC%86%8D-%EC%97%AC%EC%9A%B0

- 전제: S6 가 이 증분 병합 커밋을 운영에 반영했고 배포 리포트(`epics/epic-20261116-i4/release-report.md`)가 있다. 비교 기준은 같은 병합 커밋의 `typePageSentences(typeKey, section, 'ko')` 출력이다. 서명자는 S6 가 함께 남긴 네 장의 운영 HTML 캡처나, 같은 커밋에서 `corepack pnpm --filter @crossfate/narrate exec` 로 뽑은 네 유형의 다섯 절 문장 목록을 받는다(목록을 뽑는 명령은 TASK-0a 가 ADR N절에 적는다).
- 동작: 운영 주소 `https://crossfate.app` 에서 web-path 다섯 곳을 연다. 홈에서 서비스 이름을 본다. 네 유형 페이지(한국어)마다 성격·애정·직업·재물·흐름 절 문장을 옮겨 기준 목록과 견준다. 「구름을 딛는 매」·「새벽의 제비」 의 성격·애정·직업·재물 절 문장을 서로 견준다. 배포 리포트를 연다.
- 관측 결과:
  - 홈에 「교차운세」 가 보이고 네 유형 페이지 제목(`h1`)이 각 유형 이름이다(release.json 스모크와 같은 문구).
  - 네 장의 다섯 절 문장이 기준 목록과 앞뒤 공백·문장부호를 지우고 같다.
  - 매·제비 두 장의 성격·애정·직업·재물 절 문장 가운데 서로 같은 것이 0개다.
  - 배포 리포트에 「운영 반영 끝 시각」(날짜 포함)이 적혀 있고 그 대상 주소에 crossfate.app 이 든다.
  - 서명 문서의 `device` 칸에 브라우저·OS, 본문에 연 시각과 견준 결과를 적는다. 하나라도 어긋나면 `result: fail` 로 서명한다.

S4a 덧붙임: Product ADR 에 쓸 수 없어 목록 뽑기 명령은 TASK-0a 확인 12 가 `impl/TASK-0a.md` 에 적고 TASK-3 이 그 출력을 `impl/TASK-3.md` 에 남긴다.

### TC-epic-20261116-i4-006 분석 쿠키에 동의한 문맥에서 이벤트 여섯이 각각 1건 B 와 같은 매개변수 키로 나가고 동의하지 않은 문맥에서는 0건이며 출생 입력 값이 실리지 않는다
verifies: AC-epic-20261116-i4-006; oracle: widget; observes: EVT-epic-20261116-i4-01, EVT-epic-20261116-i4-02, EVT-epic-20261116-i4-03, EVT-epic-20261116-i4-04, EVT-epic-20261116-i4-05, EVT-epic-20261116-i4-06; baseline: green

- 전제: GA4 대역(`consent: 'granted'`). `before.analyticsEventParams`(B 의 `ANALYTICS_EVENT_PARAMS` 에서 뽑은 여섯 이벤트 허용 키, ADR-0053 2.3). F 의 나눌 수 있는 대유형 결과 `r` 하나와 그 입력 `p`. 머리 단언:
  - `before.analyticsEventParams` 가 여섯 이벤트 키를 모두 담는다. `calc_start` 가 빈 목록이다.
  - `observeSubtypeScreen({ resultId: r, locale: 'ko', creator: true })` 의 `reactionItems` 가운데 `variant` 가 null 이 아닌 세부형 문장 항목 `i` 가 하나 이상 있다(없으면 F 의 다른 나눌 수 있는 대유형 결과로 찾고, 모두 없으면 실패).
  - 거짓 통과 방지: 대역이 `result_section_view` 1건을 기록하는 것을 먼저 본다.
- 동작(한 대역을 이어 쓴다):
  - (가) ko 유형 페이지 `/type/<r 의 유형 slug>` 를 렌더한다.
  - (나) 맨 위 결과 만들기 버튼(`typePageUxKey('cta_top')`)의 `href` 경로를 읽고 출생 정보 입력 화면 시험 진입점(`birthPageElement`)을 렌더한다.
  - (다) `r` 의 ko 결과 화면을 결과를 만든 브라우저 문맥으로 렌더한다. `reaction_text` 가 `i` 의 글인 항목의 `reaction_yes` 를 누르고 `reaction_saved` 가 보일 때까지 기다린다. 반응 요청은 `handleReactionRequest` 대역으로 보낸다.
  - (라) `guide_button` 의 `href` 로 결제 화면(`checkoutPageElement`, `opener` 는 호출만 기록하는 대역)을 렌더하고 동의 칸을 확인한 뒤 `pay_button` 을 한 번 누른다.
  - (마) 대역을 `consent: 'denied'` 로 다시 놓고 (가)~(라)를 되풀이한다.
- 관측 결과:
  - (가)~(라) 동의 문맥에서 `type_page_view`·`calc_start`·`result_view`·`trait_feedback`·`checkout_view`·`purchase_button_click` 이 각각 정확히 1건이고 이 순서로 나온다. (나)의 `href` 경로가 입력 화면 경로다.
  - 이벤트마다 사용자 정의 매개변수 키 집합이 `before.analyticsEventParams[이벤트]` 집합과 같다. 곧 `type_page_view` 는 `type_key`, `calc_start` 는 키 0개, `result_view` 는 `type_key`·`type_changed`, `trait_feedback` 은 `axis`·`value`·`variant`(값 `value === 'yes'`, `variant === i.variant`), `checkout_view`·`purchase_button_click` 은 `product`(값 `luck-deep`)다. `opener` 가 1번 불렸다.
  - (마) 거부 문맥에서 여섯 이벤트가 모두 0건이고 반응 저장 요청은 성공한다.
  - 모든 문맥의 모든 이벤트 매개변수 값 가운데 `p` 의 생년월일·성별·출생 시각·출생지와 같은 것과 결과 아이디가 든 것이 0개다.
  - 실패 메시지에 문맥·이벤트별 호출 수·순서·매개변수를 싣는다.

### TC-epic-20261116-i4-007 유형 페이지 32장(ko·en)의 화면 Key 문자열이 typePageUxKey 한 함수의 출력과 같고 그 출력이 앞 에픽 레지스트리 값과 같다
verifies: AC-epic-20261116-i4-002; oracle: integration; baseline: green

- 전제: 앞 에픽 레지스트리 두 파일(Product `epics/type-intro-pages-32/ux/keys.md`·`epics/epic-20261116-i2/ux/keys.md`)에서 접두가 `ux.type_intro_pages_32.01.`·`ux.epic_20261116_i2.02.` 인 UXKEY 값(`uxkey:` 를 뗀 값)을 시험이 직접 읽어 `REG` 를 만든다. 레지스트리 파일은 작성 task 가 시험 픽스처로 복사해 둔다(Source 에 Product 가 없다). `TYPE_PAGE_UX_ELEMENTS`·`typePageUxKey`(ADR-0049 6절)를 읽는다. 머리 단언: `REG` 가 비어 있지 않고 `TYPE_PAGE_UX_ELEMENTS` 에 중복이 없다. 이 에픽 레지스트리(`epics/epic-20261116-i4/ux/keys.md`)에 접두 `ux.epic_20261116_i4.01.` 인 값이 0개다(유형 페이지에 새 Key 없음, UXDR-0049).
- 동작: (가) 요소마다 `typePageUxKey(element)` 를 부른다. (나) 로캘마다 32장을 서버 렌더해 `[data-ux-key]` 값 목록 `S[locale][typeKey]` 를 모은다. (다) 유형 페이지 컴포넌트 소스(`apps/web/components/type-pages/` 아래 `.ts`·`.tsx`, 위치는 TASK-0a 가 적은 대로)에서 `ux.type_intro_pages_32.01.`·`ux.epic_20261116_i2.02.` 로 시작하는 문자열 리터럴이 `typePageUxKey` 정의 파일 밖에 있는지 센다.
- 관측 결과:
  - (가) 출력 집합이 `REG` 와 같고 요소마다 출력이 서로 다르다.
  - (나) 모든 `S[locale][typeKey]` 값이 (가) 출력 집합 안에 있고 `personality_section`·`wealth_section` Key 가 페이지마다 정확히 1개다. `S` 가 `readSubtypeRegressionBase().typePageUxKeys` 와 같다(TC-002 와 같은 값을 이 TC 도 본다).
  - (다) 정의 파일 밖 Key 문자열 리터럴이 0개다.
  - 실패 메시지에 로캘·유형·어긋난 Key·파일 경로를 싣는다.

### TC-epic-20261116-i4-008 바꾸기 전에 다른 문장과 겹치지 않던 유형 페이지 다섯 절 문장은 글까지 그대로이고 겹침 묶음마다 첫 위치가 남으며 절마다 문장 목록 길이가 같다
verifies: AC-epic-20261116-i4-001; oracle: golden; baseline: green

- 전제: `before = readSubtypeRegressionBase()`. TC-001 과 같은 자체 함수 `overlapGroups` 와 같은 머리 단언 둘(`before.typePageSentences` 의 모양, 정규화 동일성).
- 동작: 로캘·유형·절·자리마다 `before.typePageSentences` 문장과 지금 판 `typePageSentences(typeKey, section, locale)` 문장을 견준다. `overlapGroups(before)` 로 겹치지 않던 위치와 겹침 묶음마다의 첫 위치(`TYPE_KEYS` → `TYPE_PAGE_SECTIONS` → 목록 자리 순, ADR-0053 2.1)를 가른다. `diffTypePageFixes(before, after)` 를 부른다.
- 관측 결과:
  - 겹치지 않던 위치와 겹침 묶음의 첫 위치의 지금 문장이 `before` 와 글까지 같다.
  - 로캘·유형·절 칸이 하나도 빠지거나 더해지지 않았고 절마다 문장 목록 길이가 `before` 와 같다.
  - `diffTypePageFixes` 가 낸 달라진 위치가 모두 「겹침 묶음의 첫 위치가 아닌 위치」 이거나 「나눌 수 없는 대유형 문장 가운데 B 에서 세부형 문장과 같던 위치」 다.
  - 실패 메시지에 바뀐 위치와 `before`·지금 글을 싣는다.

### TC-epic-20261116-i4-009 배포 전 판에서 네 유형 페이지(ko)를 서버 렌더하면 다섯 절 문장이 그 판의 typePageSentences 와 같고 매·제비 두 장 네 절에 같은 문장이 0개다
verifies: AC-epic-20261116-i4-005; oracle: integration

- 전제: venture-brief A-epic-20261116-i4-01 네 유형의 키를 `TYPE_KEYS` 에서 한국어 유형 이름(「구름을 딛는 매」·「새벽의 제비」·「밤의 부엉이」·「안개 속 여우」)으로 찾는다. 머리 단언: 넷이 모두 찾아지고 각 `/type/<slug>` 의 퍼센트 인코딩 경로가 TC-005 `web-path` 와 같다(두 TC 가 같은 장을 본다). release.json 스모크 경로 `/type/%EA%B5%AC%EB%A6%84%EC%9D%84-%EB%94%9B%EB%8A%94-%EB%A7%A4` 가 그 가운데 하나다.
- 동작: 네 장을 ADR-0032 시험 진입점으로 서버 렌더하고 공통 규칙대로 다섯 절 문장을 읽는다. 같은 판의 `typePageSentences(typeKey, section, 'ko')` 를 읽는다. 매·제비 두 장의 성격·애정·직업·재물 절 문장을 정규화해 견준다.
- 관측 결과: 네 장의 `h1` 이 각 유형 이름이다. 다섯 절 문장이 `typePageSentences` 와 정규화가 같다. 매·제비 두 장의 네 절 문장 가운데 정규화가 같은 쌍이 0개다. 실패 메시지에 유형·절·겹친 문장을 싣는다. 이 TC 는 AC-005 의 운영 주소 확인을 대신하지 않는다(그 몫은 TC-005).

## 3. 공통 규칙(테스트 계획 1절 그대로)

- Key: 이 에픽 Key 는 `ux.epic_20261116_i4.02.shared_sentences` 하나다(레지스트리 값에서 `uxkey:` 를 뗀 값, ADR-0053 6절 `SHARED_SENTENCES_UX_KEY`). 시험은 레지스트리 값을 상수로 두고 그 상수와 `SHARED_SENTENCES_UX_KEY` 가 같은지 머리에서 단언한다. 결과 화면 기존 Key: 구획 본문 `ux.result_expectation_gap.02.section_body`, 문장 줄 `ux.result_expectation_gap.02.section_sentence`, 반응 항목 `ux.result_expectation_gap.03.reaction_*`(`reaction_list`·`reaction_item`·`reaction_text`·`reaction_yes`·`reaction_saved`), 결제 진입 `ux.epic_20261104.03.guide_button`, 결제 버튼 `ux.open_to_unlock.04.pay_button`, 입력 화면 표지 `ux.epic_20261116_i3.03.calc_start_mark`. 유형 페이지 Key 는 `typePageUxKey(element)` 로 찾는다(그 함수가 레지스트리와 같은지는 TC-007).
- 유형 페이지 다섯 절 찾기: 성격·재물운은 `typePageUxKey('personality_section')`·`typePageUxKey('wealth_section')` 요소 안 글, 애정·직업·흐름은 그 절 제목 `h2` 다음부터 다음 `h2` 앞까지의 문장 글이다(UX-epic-20261116-i4-01 4절, UXDR-0049). 절 제목 문구는 TASK-0a 가 B 의 렌더에서 읽어 ADR N절에 적은 로캘별 값을 상수로 둔다. 페이지마다 다섯 절이 모두 하나씩 찾아지지 않으면 실패한다.
- 겹침: 로캘마다 32 유형 × `TYPE_PAGE_SECTIONS` 다섯 절의 문장 위치를 모두 모아 `normalizeSentenceForOverlap(문장, 로캘)` 이 같은 두 위치를 겹침으로 센다. 다른 유형 사이·한 장의 다른 절 사이·한 절 안 모두 센다. 시험이 자체 함수 `overlapGroups(lists)` 로 센다(구현의 `typePageFixTargets`·`typePageOverlaps` 를 믿지 않고 둘 다 견준다).
- 세부형 문장: 출처 `system` 이 `SUBTYPE_SYSTEM` 인 문장이고 묶음은 `SUBTYPE_SENTENCES` 다(로캘·절·세부형 무관하게 모은다). 코드·문장 값을 손으로 적지 않는다.
- 나눌 수 있는·없는 대유형: 표본을 쓰는 TC 는 `syntheticSample604()` 에서 `computeAxes(input).typeKey` 로 유형별 인원을 세어 2명 이상이면 나눌 수 있는 대유형, 1명이면 나눌 수 없는 대유형으로 가르고 그 결과가 `SUBTYPE_SPEC[typeKey] === null` 과 같은지 머리에서 단언한다. 픽스처만 쓰는 TC 는 `SUBTYPE_SPEC` 로 가른다. 유형·인원 수를 기대값으로 박지 않는다.
- 지원 언어 판: `ko`·`en`. `en` 화면이 필요한 TC 는 `enabledLocales()` 가 `['ko', 'en']` 을 내게 모듈 대체하고 끝에서 되돌린다. 환경 값을 바꾸지 않는다.
- 기준 시각: `R0 = new Date('2026-11-17T00:00:00+09:00')`. 기준 시각을 받는 함수에는 늘 인자로 넘긴다. 테스트는 `TZ` 를 정하지 않는다.
- 결과 화면 문맥: `resultPageElement({ locale, country: 'KR', salesOpen: true, store: createMemoryPurchaseStore([]), id })` 로 렌더한다(ADR-0012). 결과를 만든 브라우저는 `readRequestCookieHeader()` 가 `creatorCookieHeader([id])` 를 내게 모듈 대체한 문맥이다. 저장소는 `sqliteD1()`, `server-only` 는 `vi.mock('server-only', () => ({}))` 로 비운다.
- 픽스처 결과 F: `fixtures = await subtypeKindFixtures()` 의 입력마다 `createResult` 로 `sqliteD1()` 에 넣는다(아이디 `fx-<inputId>`). 머리 단언: F 에 나눌 수 있는 대유형 결과와 나눌 수 없는 대유형 결과가 각각 하나 이상이다. 없으면 건너뛰지 않고 실패한다.
- GA4 대역: `resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent, measurementId: 'G-TEST1234', callbackDelayMs: 0 })`, 끝에서 `restore()`. 대역이 늘 0건을 내 거짓 통과하지 않게 파일 머리에서 `trackEvent('result_section_view', { section: 'timing' })` 1건을 먼저 확인하고 대역을 다시 놓는다. `calls` 가운데 `command === 'event'` 를 이벤트로 센다. GA4 기본 칸(`page_location`·`page_referrer`·`page_title`·`event_callback`·`event_timeout`·`transport_type`)을 뺀 키가 사용자 정의 매개변수다.
- 개인 정보 대조: 그 입력의 생년월일(`YYYY-MM-DD`·`YYYYMMDD`)·성별 값·출생 시각(`HH:mm`)·출생지와 결과 아이디다.
- 실패 메시지: 위치(로캘·유형 키·절·자리)·기대 값·실제 값을 싣는다. 목록이 비어 TC 를 세울 수 없으면 건너뛰지 않고 실패한다.

S4a 덧붙임:

- 절 제목 문구는 Product ADR 대신 TASK-0a 확인 9(`impl/TASK-0a.md`)에서 읽는다.
- `REG` 값: Product 레지스트리 파일을 시험이 읽지 못하고 Product 를 고치지 않는다(앞 증분 2026-11-23 `scope_violation`). 그래서 시험 안 상수로 둔다. 값은 `ux.type_intro_pages_32.01.` 뒤에 `page_title`·`cta_top`·`systems_section`·`systems_heading`·`system_item`·`system_name`·`system_value`·`system_body`·`cta_systems`·`example_section`·`example_heading`·`example_item`·`faq_section`·`faq_heading`·`faq_item`·`faq_question`·`faq_answer`·`cta_bottom`·`hub_link` 19개, `ux.epic_20261116_i2.02.` 뒤에 `personality_section`·`wealth_section` 2개다(앞 증분 `.planning/epics/epic-20261116-i3/context/TASK-0d.md` 3절과 같다). 이 에픽 레지스트리 값은 `ux.epic_20261116_i4.02.shared_sentences` 하나다.
- 유형 페이지 서버 렌더 진입점·`birthPageElement`·`checkoutPageElement` 인자 꼴은 TASK-0a 확인 10·11 을 따른다.

## 4. 실행 환경과 기존 시험 고치기(테스트 계획 4·5절 요지)

- 테스트 루트: golden·widget TC 는 `test/acceptance/epic-20261116-i4/`, integration TC 와 목록 파일(`baseline-red.json`·`acceptance-diff.md`)은 `integration_test/acceptance/epic-20261116-i4/` 에 둔다. CIC-0002 에서 돌고 CIC-0001 은 `--exclude '**/acceptance/**'` 로 뺀다.
- 실행기: vitest. golden·integration 파일은 `// @vitest-environment node`, widget 파일은 `// @vitest-environment jsdom`. 서버 렌더는 `react-dom/server`.
- 환경 값: `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 job 환경에 넣지 않는다. 측정 ID 는 시험 안에서 `'G-TEST1234'` 를 넘긴다. `SHARE_IMAGE_BASELINE_IMAGE` 는 CIC-0002 job 과 래퍼만 넘긴다.
- 외부 호출: GA4·결제 대행사·운영 D1 에 닿지 않는다. 컨테이너 이미지 받기만 예외다.
- 회귀 보존(5절 원문 요지): 앞 증분 결정성·32 유형 TC 는 단언을 바꾸지 않고 green 이어야 한다. B 에서 green 인 i2·i3 인수 시험은 이 증분 뒤에도 green 이어야 한다. 기준 파일 칸이 바뀌어 기대값을 고쳐야 하는 시험은 시험 수정 task 가 고치고 `acceptance-diff.md` 에 근거 AC(`001`·`002`·`003`)와 함께 올린다. 값을 지어 맞추지 않는다. B 에서 이미 red 인 시험은 고치지 않는다. 반응 항목 시험의 항목 수·묶음 모양·항목 키 단언은 바꾸지 않는다. 결과 화면 HTML 을 통째로 견주는 시험이 `shared_sentences` 묶음 하나 때문에 바뀌면 AC-001 갈래로 목록에 오른다.
- 기존 시험 고치기 규칙: 고친 시험마다 고치기 전후 단언을 PR 본문에 적는다. 단언을 지우거나 건너뜀(`skip`)으로 바꾸지 않는다. 기준 파일 칸 이름이 옮겨 간 시험은 새 자리(`share-image-baseline.json` 의 `hashes`, 다섯 절 `typePageSentences`)를 읽게 바꾼다.
