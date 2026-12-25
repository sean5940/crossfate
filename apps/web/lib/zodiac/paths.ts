/** 띠 순서 쪽과 미리 만들어 둔 순서표의 주소다. 파일은 `public/zodiac/` 에 있고 `zodiac:files` 가 만든다. */
import type { ZodiacLocale } from "../../i18n/zodiac-locales";

export const ZODIAC_PATH = "/zodiac";

export const POSTER_SIZE = { width: 1080, height: 1350 } as const;

export const posterPngPath = (locale: ZodiacLocale): string => `${ZODIAC_PATH}/zodiac-order-${locale}.png`;
export const posterPdfPath = (locale: ZodiacLocale): string => `${ZODIAC_PATH}/zodiac-order-${locale}.pdf`;
