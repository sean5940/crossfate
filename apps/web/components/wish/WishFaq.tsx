/** 종 화면의 물음과 답이다. 파는 동안에만 서버가 그린다. */
import type { JSX } from "react";

import { KR_BRAND, KR_READING } from "@/components/newyear/kr-ui";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type wishCopy from "@/content/wish/copy.ko.json";

export function WishFaq({ copy }: { copy: (typeof wishCopy)["faq"] }): JSX.Element {
  return (
    <PatchGrid columns={1} className="mt-6">
      <Patch tone="kr-saemosi" weave>
        <article>
          <h2 className={KR_BRAND}>{copy.title}</h2>
          <p className={`${KR_READING} mt-2`}>{copy.body}</p>
        </article>
      </Patch>
    </PatchGrid>
  );
}
