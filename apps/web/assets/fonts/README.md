# 신년 화면 글꼴

원본은 Google Fonts 저장소(`google/fonts` 의 `ofl/`)에서 2026-12-22 에 받았다. 세 글꼴 모두 SIL OFL 1.1 이고 라이선스 글은 `OFL-*.txt` 다.

| 파일 | 원본 | 쓰는 곳 |
|---|---|---|
| `hahmlet-var.woff2` | Hahmlet 가변(굵기 100~900) | 화면 제목 |
| `gothic-a1-400.woff2`·`-500`·`-700` | Gothic A1 | 화면 본문 |
| `noto-serif-kr-700-branches.ttf` | Noto Serif KR 굵기 700 | 낙관의 지지 열두 글자. 화면과 공유 이미지 |
| `noto-serif-kr-700-ganji.ttf` | Noto Serif KR 굵기 700. 천간 열 자와 지지 열두 자만 담았다. 2026-12-25 에 Google Fonts CSS API 의 `text=` 로 받았다 | 만세력 활자와 일간 카드 공유 그림 |
| `hahmlet-700-names.ttf`·`noto-serif-kr-700-names.ttf` | Hahmlet 700, Noto Serif KR 700. 이름 143개에 쓴 한글과 한자(뒤의 것은 부수 표의 글자까지)만 담았다. `names:glyphs` 가 Google Fonts CSS API 의 `text=` 로 받는다 | 한국 이름 화면(`/korean-name`)의 한글과 한자 |
| `hahmlet-700-kana.ttf` | Hahmlet 700. 가나를 옮기면 나올 수 있는 한글과 한국 이름·성에 쓰는 한글만 담았다. `name-match:font` 가 Google Fonts CSS API 의 `text=` 로 받는다 | 일본어 이름 궁합 화면의 한글 |
| `noto-serif-kr-500-jibang.ttf` | Noto Serif KR 500. 지방 글귀 표에 나오는 한자만 담았다. `jibang:glyphs` 가 Google Fonts CSS API 의 `text=` 로 받는다 | 지방 쓰는 법(`/jesa/jibang`)의 글귀 표 |
| `hahmlet-400-greetings.ttf` | `hahmlet-var.woff2` 의 굵기 400. `content/newyear-greetings/ja.json` 에 나오는 한글과 빈칸·`!`·`,`·`.` 만 담았다 | 일본어 인사말 쪽(`/ja/newyear/greetings`)의 한글 |
| `hahmlet-700-og-title.ttf` | Hahmlet 굵기 700 | 공유 이미지에 나오는 정해진 한국어 글(유형 이름과 앞말, 자기 칸 이름, 궁합 등급, 뽑기 등급, 요일 줄, 고정 문구)과 ASCII |

woff2 는 `pyftsubset` 으로 완성형 한글 2,350자, 자모, 라틴·라틴 확장, 문장 부호만 남겼다. 그 밖의 글자는 다음 순위 글꼴로 그린다.

유형 이름이나 공유 이미지 문구를 바꿔 `hahmlet-700-og-title.ttf` 에 글자가 빠지면 `components/og/__tests__/og-title-font.test.ts` 가 알려 준다. 그 글자를 더해 `pyftsubset` 으로 다시 뽑는다. 빠진 채로 두면 `next/og` 가 그 글자를 구글 글꼴 서버에 묻는다.

공유 이미지가 그릴 때 자기 주소에서 받는 글꼴은 `public/og-fonts/` 에 있다. 모두 굵기 700 이고 `og:fonts`(`scripts/og-fonts/build.mts`)가 만든다. 원본 전체를 Google Fonts 에서 받아 이 기기에서 `hb-subset` 으로 자른다. 공유 이미지 글에 새 글자가 나오면 `server/newyear/__tests__/og-own-fonts.test.ts` 가 알려 준다.

| 파일 | 원본과 담은 글자 | 쓰는 곳 | 라이선스 |
|---|---|---|---|
| `gothic-a1-700.ttf` | `gothic-a1-700.woff2` 를 그대로 푼 것 | 별명, 신년 그림의 한국어 본문 | `OFL-gothic-a1.txt` |
| `noto-sans-jp-700.ttf` | Noto Sans JP. 가나, 상용한자와 인명용 한자(Unicode Unihan), 라틴·베트남어 글자, 별·하트 기호 | 일본어 그림의 글, 가나·한자·베트남어 별명 | `OFL-noto-sans-jp.txt` |
| `noto-sans-tc-700.ttf` | Noto Sans TC. 번체 그림에 나오는 글자만 | 번체 그림의 글 | `OFL-noto-sans-tc.txt` |
| `noto-sans-thai-700.ttf` | Noto Sans Thai. 태국 글자 전체와 ASCII | 태국어 그림의 글, 태국어 별명 | `OFL-noto-sans-thai.txt` |

`hahmlet-400-greetings.ttf` 에 빠진 글자는 `components/newyear/__tests__/newyear-greetings-abroad.test.tsx` 가 알려 준다. 글자를 파일(`hangul.txt`)에 모아 HarfBuzz 로 다시 뽑는다. 밖에서 받지 않는다: `hb-subset --face-loader=ft --no-hinting hahmlet-var.woff2 --text-file=hangul.txt --variations="wght=400" -o hahmlet-400-greetings.ttf`

다른 언어의 산통 공유 그림 글꼴은 그림을 만드는 `scripts/omikuji-grade-preview/` 에 있다. 모두 굵기 700 이고 카드에 쓰는 글자만 남겼다. 만들 때만 읽고 화면에는 싣지 않는다.

| 파일 | 원본 | 라이선스 |
|---|---|---|
| `noto-serif-jp-700-santong.ttf` | Noto Serif JP | `OFL-noto-serif-jp.txt` |
| `noto-serif-tc-700-santong.ttf` | Noto Serif TC | `OFL-noto-serif-tc.txt` |
| `noto-serif-thai-700-santong.ttf` | Noto Serif Thai | `OFL-noto-serif-thai.txt` |
| `hahmlet-700-santong-vi.ttf` | Hahmlet | `OFL-hahmlet.txt` |

공개 페이지 공유 그림(`public/og/`)의 글꼴은 `scripts/share-preview/fonts/<언어>.ttf` 다. 한국어·영어·베트남어는 Hahmlet, 일본어는 Noto Serif JP, 번체는 Noto Serif TC, 태국어는 Noto Serif Thai 이고 모두 굵기 700, SIL OFL 1.1 이다. 그림에 쓰는 글자만 담았고 새 글자가 나오면 `share:previews` 가 다시 받는다.

지방 종이의 글자는 글꼴 대신 윤곽선(`content/jesa/jibang-glyphs.json`, 본관은 `jibang-clan-glyphs.json`)으로 그린다. 같은 명령이 한글은 Hahmlet 500, 한자는 Noto Serif KR 500 에서 뽑는다. 본관 표를 바꾸면 다시 돌린다. 빠진 글자는 `lib/jibang/__tests__/paper.test.ts` 가 알려 준다.

달력 인쇄본(`public/calendar/2027/*.pdf`·`*.png`)의 글꼴은 저장소에 두지 않는다. `calendar:files` 가 만들 때만 Google Fonts 에서 받고 PDF 에는 쓰인 글자만 실린다. 제목·본문 차례로 한국어·영어는 Hahmlet·Gothic A1, 일본어는 Noto Serif JP·Noto Sans JP, 번체는 Noto Serif TC·Noto Sans TC, 태국어는 Noto Serif Thai·Noto Sans Thai, 베트남어는 Hahmlet·Noto Sans 다. 모두 SIL OFL 1.1 이라 문서에 넣어 나눠 줄 수 있다(2026-12-25 확인).

산통 그림의 뒤 세 글꼴은 2026-12-25 에 Google Fonts CSS API 의 `text=` 로 받았다. 등급 이름이나 공유 그림 문구를 바꿔 글자가 빠지면 `components/omikuji/__tests__/` 의 언어별 문구 시험이 알려 준다.
