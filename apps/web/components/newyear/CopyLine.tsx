"use client";

/**
 * 인사말 한 편을 복사하는 단추다. 고른 글만 클립보드에 넣고 우리 주소는 붙이지 않는다.
 * 복사한 글과 횟수는 어디에도 남기지 않는다.
 */
import { createContext, useContext, useEffect, useMemo, useState, type JSX, type ReactNode } from "react";

import { KR_LABEL, KrIcon } from "@/components/newyear/kr-ui";
import { copyShareUrl } from "@/components/omikuji/share-actions";
import { Link } from "@/components/ui/Link";

interface Result {
  id: string;
  ok: boolean;
}

/** 글을 보내고 돌아온 사람에게 보일 다음 길이다. */
export interface CopyNext {
  href: string;
  label: string;
  uxKey: string;
}

const COPIED_MS = 2000;

const CopyBoardContext = createContext<{
  result: Result | null;
  /** 마지막으로 복사한 글이다. 「복사했어요」가 지워진 뒤에도 남는다. */
  copiedId: string | null;
  words: { copied: string; failed: string };
  next?: CopyNext;
  copy: (id: string) => void;
} | null>(null);

/** 쪽에 하나만 두는 알림 자리다. 글이 여든 편이라 단추마다 두지 않는다. */
export function CopyBoard({ words, next, children }: { words: { copied: string; failed: string }; next?: CopyNext; children: ReactNode }): JSX.Element {
  const [result, setResult] = useState<Result | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (result?.ok !== true) return;
    const timer = setTimeout(() => setResult(null), COPIED_MS);
    return () => clearTimeout(timer);
  }, [result]);

  const board = useMemo(
    () => ({
      result,
      copiedId,
      words,
      next,
      copy: (id: string) => {
        const line = document.getElementById(id);
        if (line === null) return;
        void copyShareUrl(line.textContent ?? "").then((outcome) => {
          setResult({ id, ok: outcome === "copied" });
          if (outcome === "copied") setCopiedId(id);
          // 길게 누르지 않아도 되게 글을 고른 상태로 둔다.
          else window.getSelection()?.selectAllChildren(line);
        });
      },
    }),
    [result, copiedId, words, next],
  );

  return (
    <CopyBoardContext value={board}>
      {children}
      <p role="status" className="sr-only">
        {result === null ? "" : result.ok ? words.copied : words.failed}
      </p>
    </CopyBoardContext>
  );
}

/** `lineId` 는 복사할 글이 적힌 문단의 `id` 다. 화면에 보이는 글을 그대로 복사한다. */
export function CopyLine({
  lineId,
  label,
  uxKey,
  className,
}: {
  lineId: string;
  label: string;
  uxKey: string;
  className: string;
}): JSX.Element {
  const board = useContext(CopyBoardContext);
  if (board === null) throw new Error("CopyLine 은 CopyBoard 안에 둡니다");
  const { result, words, copy } = board;
  const copied = result?.id === lineId && result.ok;
  return (
    <button type="button" data-ux-key={uxKey} aria-describedby={lineId} onClick={() => copy(lineId)} className={className}>
      {copied ? words.copied : label}
    </button>
  );
}

/** 복사가 막혔을 때 그 글 아래에만 뜬다. 소리로 읽는 알림은 `CopyBoard` 가 맡는다. */
export function CopyFailed({ lineId }: { lineId: string }): JSX.Element | null {
  const board = useContext(CopyBoardContext);
  if (board === null || board.result?.id !== lineId || board.result.ok) return null;
  return <p className={`${KR_LABEL} mt-2 font-bold!`}>{board.words.failed}</p>;
}

/** 마지막으로 복사한 글 아래에만 나온다. 상을 당한 분께 보내는 글에는 두지 않는다. */
export function CopiedNext({ lineId }: { lineId: string }): JSX.Element | null {
  const board = useContext(CopyBoardContext);
  if (board?.next === undefined || board.copiedId !== lineId) return null;
  const { href, label, uxKey } = board.next;
  return (
    <Link href={href} prefetch={false} data-ux-key={uxKey} className={`${KR_LABEL} inline-flex min-h-12 items-center gap-1 underline decoration-1 underline-offset-4`}>
      {label}
      <KrIcon name="next" size={20} />
    </Link>
  );
}
