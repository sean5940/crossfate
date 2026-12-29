/** 종 아래의 읽을거리다. 검색으로 온 사람도 읽게 서버가 그린다. 글과 출처는 `content/bell/reading` 의 것을 그대로 보인다. */
import type { JSX } from "react";

import { KR_BRAND, KR_CAPTION, KR_LABEL, KR_READING } from "@/components/newyear/kr-ui";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type { BellCopy, BellReadingItem } from "@/content/bell";

export function ReadingPatches({ items, copy }: { items: readonly BellReadingItem[]; copy: BellCopy["reading"] }): JSX.Element | null {
  if (items.length === 0) return null;
  return (
    <PatchGrid columns={1} className="mt-6">
      {items.map((item) => (
        <Patch key={item.id} tone="kr-saemosi" weave>
          <article id={item.id} className="scroll-mt-6">
            <h2 className={KR_BRAND}>{item.title}</h2>
            <p className={`${KR_READING} mt-2`}>{item.body}</p>
            <details className="mt-3">
              <summary className={`${KR_LABEL} flex min-h-12 cursor-pointer items-center underline underline-offset-4`}>{copy.sources}</summary>
              <ul className={`${KR_CAPTION} grid gap-1`}>
                {item.sources.map((source) => (
                  <li key={source.url}>
                    <a href={source.url} target="_blank" rel="noopener noreferrer" className="inline-block py-1.5 break-words underline underline-offset-2">
                      {source.title}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          </article>
        </Patch>
      ))}
    </PatchGrid>
  );
}

/** 읽을거리 뒤에 종소리를 어떻게 만들었는지 한 줄로 밝힌다. */
export function BellReading({ items, copy }: { items: readonly BellReadingItem[]; copy: BellCopy["reading"] }): JSX.Element {
  return (
    <>
      <ReadingPatches items={items} copy={copy} />
      <p className={`${KR_CAPTION} mt-3 text-(--kr-text-muted)`}>{copy.soundNote}</p>
    </>
  );
}
