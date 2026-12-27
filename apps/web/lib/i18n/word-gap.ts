/** 글과 글(또는 링크)을 이을 때 사이에 두는 빈칸이다. 번체는 낱말 사이를 띄우지 않고 문장 부호가 이미 자리를 차지해 비운다. */
export const wordGap = (locale: string): string => (locale === "zh-hant" ? "" : " ");

/** 이름이나 숫자를 죽 늘어놓을 때 사이에 두는 부호다. */
export const listComma = (locale: string): string => (locale === "zh-hant" ? "\u3001" : ", ");
