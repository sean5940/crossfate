"use client";

// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0017 6절).
import type { JSX } from "react";

import type { ReactionValue } from "@/server/reactions/reaction-store";
import type { ReactionMessages } from "./messages";

export interface ReactionListProps {
  resultId: string;
  items: readonly { itemKey: string; text: string }[];
  saved: Readonly<Record<string, ReactionValue>>;
  messages: ReactionMessages;
  endpoint?: string;
}

export function ReactionList(_props: ReactionListProps): JSX.Element {
  return <></>;
}
