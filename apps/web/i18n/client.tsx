"use client";

import { createContext, useContext, type ReactNode } from "react";

import type { Locale } from "@crossfate/narrate";

import type { ClientMessages } from "./messages";

const I18nContext = createContext<{ locale: Locale; t: ClientMessages } | null>(null);

export function I18nProvider({
  locale,
  messages,
  children,
}: {
  locale: Locale;
  messages: ClientMessages;
  children: ReactNode;
}) {
  return (
    <I18nContext.Provider value={{ locale, t: messages }}>{children}</I18nContext.Provider>
  );
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error("I18nProvider 바깥에서 문구를 찾았습니다.");
  return value;
}
