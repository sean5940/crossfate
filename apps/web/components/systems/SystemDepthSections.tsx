/** 체계 해설과 비교 쪽의 계산한 보기, 자주 헷갈리는 것, 읽은 자료 구획이다. 표와 링크는 해설 글의 부품을 쓴다. 서버 컴포넌트다. */
import type { JSX } from "react";

import { GuideByline, GuidePageLink, GuideSources, GuideTable } from "@/components/guides/GuideBlocks";
import { KR_BODY, KR_BRAND } from "@/components/newyear/kr-ui";
import { HeadingText } from "@/components/ui/HeadingText";
import { patchClass } from "@/components/ui/Patch";
import type { GuideLang } from "@/server/guides/guide-types";
import type { GuideUiCopy } from "@/server/guides/guide-ui-copy";
import type { SystemBlock, SystemDepth } from "@/server/systems/system-depth";

import { SYSTEMS_DEPTH_UX_KEYS, type DepthUxKeys } from "./ux-key";

interface SectionProps {
  depth: SystemDepth;
  lang: GuideLang;
  /** 비교 쪽은 자기 Key 를 준다. */
  keys?: DepthUxKeys;
}

const TITLE = `${KR_BRAND} break-keep wrap-break-word`;

function Blocks({ blocks, lang }: { blocks: readonly SystemBlock[]; lang: GuideLang }): JSX.Element {
  return (
    <>
      {blocks.map((block, at) => {
        switch (block.kind) {
          case "paragraph":
            return (
              <p key={at} className={`mt-3 ${KR_BODY}`}>
                <HeadingText text={block.text} locale={lang} />
              </p>
            );
          case "table":
            return <GuideTable key={at} block={block} lang={lang} />;
          case "link":
            return <GuidePageLink key={at} block={block} lang={lang} />;
        }
      })}
    </>
  );
}

export function SystemExample({ depth, lang, keys = SYSTEMS_DEPTH_UX_KEYS }: SectionProps): JSX.Element {
  return (
    <section data-ui="patch" data-ux-key={keys.example} className={patchClass("kr-saemosi")}>
      <h2 className={TITLE}>
        <HeadingText text={depth.example.title} locale={lang} />
      </h2>
      <Blocks blocks={depth.example.body} lang={lang} />
    </section>
  );
}

export function SystemQuestions({ depth, lang, keys = SYSTEMS_DEPTH_UX_KEYS }: SectionProps): JSX.Element {
  return (
    <section data-ui="patch" data-ux-key={keys.questions} className={patchClass("kr-saemosi")}>
      <h2 className={TITLE}>
        <HeadingText text={depth.questions.title} locale={lang} />
      </h2>
      <div className="mt-3">
        {depth.questions.items.map(({ question, body }) => (
          <div key={question} className="border-t border-(--kr-seam-line) py-4 last:pb-0">
            <h3 className="text-[16px] leading-[26px] font-bold break-keep wrap-break-word">
              <HeadingText text={question} locale={lang} />
            </h3>
            <Blocks blocks={body} lang={lang} />
          </div>
        ))}
      </div>
    </section>
  );
}

/** 읽은 자료와 쓴 날이다. 날짜 줄은 쪽마다 글자가 같아 본문 겹침 판정에서 뺀다. */
export function SystemReferences({ depth, copy, lang, keys = SYSTEMS_DEPTH_UX_KEYS }: SectionProps & { copy: GuideUiCopy }): JSX.Element {
  const { datePublished, dateModified, sources } = depth;
  return (
    <div data-ui="patch" data-ux-key={keys.references} className={patchClass("kr-saemosi")}>
      <GuideSources block={{ kind: "sources", items: sources }} copy={copy} lang={lang} className="" />
      <GuideByline article={{ lang, datePublished, dateModified }} copy={copy} template />
    </div>
  );
}
