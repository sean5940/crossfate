/**
 * 해요체 점검용 화면 문장 목록과 합쇼체 끝맺음 찾기 (ADR-0029 6절). 부수 효과가 없다.
 * 모두 이후 task 가 채우는 기본값 스텁이다.
 */
export interface ScreenSentence {
  source: string;
  key: string;
  text: string;
}

/** 스텁이다. 화면 문장을 모으는 일은 이후 task 가 채운다. */
export async function listKoreanScreenSentences(): Promise<readonly ScreenSentence[]> {
  return [];
}

/** 약관, 처리방침, 환불 정책 본문 파일과 `privacyGa4.*` 키 앞머리다. 목록은 이후 task 가 채운다. */
export const LEGAL_BODY_SOURCES: readonly string[] = [];

export interface FormalEnding {
  sentence: string;
  matched: string;
}

/** 스텁이다. 문장 끝의 합쇼체를 찾는 일은 이후 task 가 채운다. */
export function findFormalEndings(text: string): readonly FormalEnding[] {
  void text;
  return [];
}

export const HAEYO_ALLOWLIST: readonly { source: string; key: string; reason: string }[] = [];
