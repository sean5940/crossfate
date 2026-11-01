"use client";

// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0016 6절).
import type { JSX, ReactNode } from "react";

export interface FoldedSectionProps {
  id: string;
  title: string;
  body: ReactNode;
}

export interface FoldedSectionListProps {
  sections: readonly FoldedSectionProps[];
}

export function FoldedSectionList(_props: FoldedSectionListProps): JSX.Element {
  return <></>;
}
