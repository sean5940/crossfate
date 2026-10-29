// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0014 6절 그대로.
import type { AppLocale } from "./config";

export async function flattenMessageKeys(locale: AppLocale, root?: string): Promise<Map<string, unknown>> {
  void locale;
  void root;
  return new Map();
}

export async function missingMessageKeys(from: AppLocale, to: AppLocale, root?: string): Promise<string[]> {
  void from;
  void to;
  void root;
  return [];
}

export async function emptyMessageKeys(locale: AppLocale, root?: string): Promise<string[]> {
  void locale;
  void root;
  return [];
}
