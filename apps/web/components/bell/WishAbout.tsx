/** 소원지를 어떻게 걸고 어떤 소원이 있는지 적은 글이다. 검색으로 온 사람도 읽게 서버가 그린다. */
import type { JSX } from "react";

import { KR_BODY, KR_BRAND, KR_READING } from "@/components/newyear/kr-ui";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type { BellWishCopy } from "@/content/bell";

export function WishAbout({ copy }: { copy: Pick<BellWishCopy, "about" | "wishes"> }): JSX.Element {
  return (
    <PatchGrid columns={1} className="mt-6">
      <Patch tone="kr-saemosi" weave>
        <article>
          <h2 className={KR_BRAND}>{copy.about.title}</h2>
          <p className={`${KR_READING} mt-2`}>{copy.about.body}</p>
          <ul className={`${KR_BODY} mt-3 list-disc pl-5`}>
            {copy.wishes.map((wish) => (
              <li key={wish}>{wish}</li>
            ))}
          </ul>
        </article>
      </Patch>
    </PatchGrid>
  );
}
