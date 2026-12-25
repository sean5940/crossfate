/** 신살 찾기 도구 쪽이다(`/sinsal`). 패와 서른두 이름의 표는 서버가 그려서 스크립트가 없어도 읽힌다. */
import type { JSX } from "react";

import { MethodLink } from "@/components/method/MethodLink";
import { KR_BODY, KR_DISPLAY, KR_HEADLINE } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { SINSAL_INDEX } from "@/content/sinsal/index-page";
import type { SinsalLocale } from "@/i18n/sinsal-locales";
import { CARD_SLUGS, type CardSlug } from "@/lib/sinsal/cards";
import { SINSAL_PATH } from "@/lib/sinsal/paths";

import { BirthForm } from "./BirthForm";
import { CardArt } from "./CardArt";
import { Deck } from "./Deck";
import { DeckAnswer } from "./DeckAnswer";
import { DeckShare } from "./DeckShare";
import { KindTable } from "./KindTable";
import { SharedCards } from "./SharedCards";
import { SinsalFrame } from "./SinsalFrame";
import { SinsalProvider } from "./SinsalProvider";

const UX = "ux.sinsal.01";
const key = (name: string) => `${UX}.${name}`;
const PREVIEW: readonly CardSlug[] = ["dohwasal", "yeokmasal", "cheoneulgwiin"];

export function SinsalTool({ locale, shared, pageUrl, kakaoKey }: { locale: SinsalLocale; shared: readonly CardSlug[]; pageUrl: string; kakaoKey: string | null }): JSX.Element {
  const received = shared.length > 0;
  return (
    <SinsalFrame locale={locale} path={SINSAL_PATH} ux={UX}>
      <SinsalProvider resume={!received}>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
          <PatchGrid columns={1} className="min-[1100px]:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
            <Patch tone="kr-ottchil-raised">
              <h1 data-ux-key={key("title")} className={received ? KR_HEADLINE : KR_DISPLAY}>
                {SINSAL_INDEX.name}
              </h1>
              {received ? (
                <SharedCards slugs={shared} uxKey={key("shared")} />
              ) : (
                <p data-cf-body="" data-ux-key={key("lead")} className={`${KR_BODY} mt-2`}>
                  {SINSAL_INDEX.lead}
                </p>
              )}
              {received ? null : (
                // 넓은 폭에서만 입력 칸 옆이 비어 패를 미리 보인다.
                <div aria-hidden="true" className="mt-6 hidden gap-4 min-[1100px]:flex">
                  {CARD_SLUGS.filter((slug) => PREVIEW.includes(slug)).map((slug) => (
                    <span key={slug} className="w-[108px]">
                      <CardArt slug={slug} sizes="108px" />
                    </span>
                  ))}
                </div>
              )}
            </Patch>
            <Patch tone="kr-saemosi">
              <h2 className={`${KR_HEADLINE} mb-3`}>{received ? "내 패도 뒤집어 보기" : "내 사주에 든 패 찾기"}</h2>
              <BirthForm button="내 패 뒤집기" ux={UX} />
            </Patch>
          </PatchGrid>

          <PatchGrid columns={1}>
            <DeckAnswer shared={shared} ux={UX} />
            <Patch tone="kr-ottchil-raised">
              <Deck ux={UX} />
              <DeckShare pageUrl={pageUrl} kakaoKey={kakaoKey} ux={UX} />
            </Patch>
          </PatchGrid>

          <section>
            <h2 className={KR_HEADLINE}>사주 살 종류 서른두 가지</h2>
            <p data-cf-body="" className={`${KR_BODY} mt-2 max-w-[640px]`}>
              찾는 방법이 같은 것끼리 모았어요. 자·축·인·묘처럼 한 글자로 적은 것은 네 기둥의 글자예요.
            </p>
            <KindTable ux={UX} />
          </section>

          <div>
            <Button href="/manse" variant="secondary" uxKey={key("to_manse")} className="max-w-[480px]">
              만세력에서 여덟 글자 자세히 보기
            </Button>
            <p className="mt-2">
              <MethodLink locale="ko" hours uxKey={key("to_hours")} />
            </p>
          </div>
        </div>
      </SinsalProvider>
    </SinsalFrame>
  );
}
