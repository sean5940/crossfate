/** 언어 접두어가 없는 주소다. 등록표도 읽으므로 글을 끌어오지 않는다. 첫 마디 `match` 는 비공개 경로라 쓰지 않는다. */
export const ZODIAC_MATCH_PATH = "/zodiac-match";

/** 궁합표를 미리 뽑아 둔 파일이다. `scripts/zodiac-match/files.mts` 가 만든다. */
export const zodiacTablePath = (locale: string, kind: "png" | "pdf"): string => `${ZODIAC_MATCH_PATH}/table-${locale}.${kind}`;

/** 표 파일이 있는 언어다. 번체는 표에 쓰는 글자가 저장소의 글꼴에 다 없어 파일을 만들지 않고 저장 링크도 두지 않는다. */
export const ZODIAC_TABLE_LOCALES = ["ko", "en", "ja", "th"] as const;

export type ZodiacTableLocale = (typeof ZODIAC_TABLE_LOCALES)[number];

export const hasZodiacTable = (locale: string): locale is ZodiacTableLocale => (ZODIAC_TABLE_LOCALES as readonly string[]).includes(locale);

export const zodiacSignPath = (slug: string): string => `${ZODIAC_MATCH_PATH}/${slug}`;
