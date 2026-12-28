import type { ReactNode } from "react";

import { KitFigure } from "@/components/newyear/KitFigure";
import {
  KR_BODY,
  KR_BRAND,
  KR_CAPTION,
  KR_HEADLINE,
  KR_LABEL,
  KR_PRIMARY_BUTTON,
  KR_READING,
  KrIcon,
  KrPiece,
  KrSeal,
} from "@/components/newyear/kr-ui";
import { fillCopy, kitAlt, newyearCopy, newyearDdiCopy } from "@/components/newyear/newyear-copy";
import { NewyearCrossLink } from "@/components/newyear/NewyearCrossLink";
import { NewyearEntryLink } from "@/components/newyear/NewyearEntryLink";
import { NewyearExplain } from "@/components/newyear/NewyearExplain";
import { NewyearFamilyLink } from "@/components/newyear/NewyearFamilyLink";
import { NewyearFriendsLink } from "@/components/newyear/NewyearFriendsLink";
import { NewyearBar, NewyearHead } from "@/components/newyear/NewyearHead";
import { NewyearMonths } from "@/components/newyear/NewyearMonths";
import { NewyearShareActions } from "@/components/newyear/NewyearShareActions";
import { NEWYEAR_SQUEEZE } from "@/components/newyear/squeeze";
import { Link } from "@/components/ui/Link";
import { KIT_BOOK_ASSET, kitAssetOfBranch } from "@/server/newyear/kit-names";
import { newyearInputPath } from "@/server/newyear/paths";
import { newyearOgImageUrl, newyearResultTitle, newyearSharedNote, newyearShareUrl } from "@/server/newyear/share";
import type { NewyearLocale } from "@/server/newyear/texts";
import type { DdiCard, NewyearView } from "@/server/newyear/view";

const uxKey = (name: string) => `ux.newyear_screens.02.${name}`;

/** 좁은 폭은 한 단, 1100 부터 576·336 두 단이다. 낮은 휴대폰에서는 머리 그림을 줄여 총평의 첫 줄을 쿠키 안내 위로 올린다. */
export const RESULT_GRID =
  `${NEWYEAR_SQUEEZE} grid gap-0.5 min-[1100px]:max-w-[936px] min-[1100px]:grid-cols-[minmax(0,576fr)_minmax(0,336fr)] ` +
  "min-[1100px]:grid-rows-[auto_auto_1fr] min-[1100px]:gap-x-6";

/** 옆 단이다. 좁은 폭에서는 묶음을 풀어 조각들이 본문 한 단에 끼어든다. 높은 화면에서만 위에 붙여 둔다. */
export const RESULT_SIDE =
  "contents min-[1100px]:col-start-2 min-[1100px]:row-span-3 min-[1100px]:row-start-1 min-[1100px]:grid " +
  "min-[1100px]:gap-0.5 min-[1100px]:self-start [@media(min-width:1100px)_and_(min-height:900px)]:sticky " +
  "[@media(min-width:1100px)_and_(min-height:900px)]:top-6";

/**
 * 신년 결과 한 장이다. 내 결과와 공유로 연 결과가 함께 쓴다.
 * 설 기준 띠를 모르는 결과(태어난 해만 넣은 결과, 공유로 연 결과)에는 두 기준이 같다는 말을 하지 않는다.
 */
export function NewyearResultSheet({
  view,
  kakaoKey,
  shared,
  bell = null,
}: {
  view: NewyearView;
  kakaoKey: string | null;
  shared: boolean;
  /** 종으로 잇는 조각이다. 철이 지났는지는 서버가 보므로 쪽이 그려서 넘긴다. */
  bell?: ReactNode;
}) {
  const { locale, tojeong } = view;
  const copy = newyearCopy(locale);
  const { result } = copy;
  const kind = tojeong === null ? "ddi" : "tojeong";
  const send = (
    <KrPiece>
      <h2 className={`${KR_BRAND} mb-3`}>{copy.share.title}</h2>
      <NewyearShareActions
        locale={locale}
        kind={kind}
        shareUrl={newyearShareUrl(locale, view.shareToken)}
        title={newyearResultTitle(view)}
        imageUrl={newyearOgImageUrl(locale, view.shareToken)}
        kakaoKey={kakaoKey}
        quiet={shared}
      />
    </KrPiece>
  );

  return (
    <div data-newyear-state="default">
      <NewyearBar locale={locale} backHref={newyearInputPath(locale)} backUxKey={uxKey("back")} />
      <div className={RESULT_GRID}>
        <NewyearHead locale={locale} kind="year" />

        <div className="grid min-w-0 gap-0.5">
          {shared ? <SharedEntry view={view} /> : null}
          <KrPiece className={shared ? undefined : "pt-8"}>
            <h2 className={KR_HEADLINE}>{result.summaryTitle}</h2>
            {tojeong === null ? null : (
              <p data-ux-key={uxKey("gua_number")} className={`${KR_LABEL} mt-1 tabular-nums`}>
                {fillCopy(result.guaNumber, { key: tojeong.guaKey })}
              </p>
            )}
            {/* 총평은 길다. 책을 옆 칸에 두면 좁은 폭에서 한 줄이 여덟 글자로 끝까지 내려가서 글이 책을 돌아 흐르게 한다. */}
            <div className="mt-3 flow-root">
              {tojeong === null ? null : (
                <KitFigure
                  asset={KIT_BOOK_ASSET}
                  size={384}
                  box={88}
                  alt={kitAlt(locale, "book", KIT_BOOK_ASSET)}
                  className="float-right mb-2 ml-4 min-[1100px]:ml-6 min-[1100px]:size-[152px]!"
                />
              )}
              <p className={KR_READING} data-ux-key={uxKey("summary")}>
                {tojeong === null ? view.ddiText : tojeong.overview}
              </p>
            </div>
            {tojeong === null ? null : <p className={`${KR_CAPTION} mt-4`}>{tojeong.basisText}</p>}
          </KrPiece>
        </div>

        <div className={RESULT_SIDE}>
          {/* 내 결과는 총평을 읽은 자리에서 바로 보내고, 공유로 연 화면은 보낸 사람의 띠를 먼저 읽는다. */}
          {shared ? null : send}
          <DdiPiece view={view} shared={shared} />
          {shared ? send : null}
          <NewyearCrossLink locale={locale} kind={kind} className="order-2" />
        </div>

        <div className="order-1 min-w-0 min-[1100px]:col-start-1 min-[1100px]:row-start-3">
          {tojeong === null ? (
            <KrPiece as="div">
              <p>{result.yearOnlyNote}</p>
              <Link
                href={newyearInputPath(locale)}
                prefetch={false}
                className={`${KR_LABEL} mt-2 inline-flex min-h-11 items-center gap-1 font-bold underline underline-offset-4`}
              >
                {result.yearOnlyButton}
                <KrIcon name="next" size={20} />
              </Link>
            </KrPiece>
          ) : (
            <NewyearMonths locale={locale} months={tojeong.months} tracked={!shared} />
          )}
          {/* 종 조각은 이음선을 안쪽에 두고 옆 조각들은 바깥에 둔다. 2 씩 넓혀 두 선을 겹친다. */}
          <div className="-mx-0.5 -mb-0.5 empty:hidden">{bell}</div>
          <NewyearFriendsLink locale={locale} uxKey={uxKey("friends")} className="mt-0.5" />
          <NewyearFamilyLink locale={locale} uxKey={uxKey("family")} className="mt-0.5" />
        </div>
      </div>

      <footer className="mt-0.5 min-[1100px]:max-w-[936px]">
        <NewyearExplain locale={locale} className="mb-0.5" />
        <p className={`${KR_CAPTION} px-5 pt-5`}>{view.disclaimer}</p>
      </footer>
    </div>
  );
}

/**
 * 공유로 연 사람이 자기 운세로 넘어가는 조각이다. 받은 사람이 다음에 할 일이라 결과 글보다 먼저 두고 이 화면의 주 버튼으로 쓴다.
 */
function SharedEntry({ view }: { view: NewyearView }) {
  const { locale } = view;
  const label = newyearDdiCopy(locale).myReading;
  return (
    <KrPiece as="div" tone="chija" className="pt-7">
      <p className={KR_LABEL}>{newyearSharedNote(view)}</p>
      <NewyearEntryLink locale={locale} place="shared" uxKey={uxKey("my_reading")} className={`${KR_PRIMARY_BUTTON} mt-3`}>
        {label}
        <KrIcon name="next" size={20} />
      </NewyearEntryLink>
    </KrPiece>
  );
}

function DdiPiece({ view, shared }: { view: NewyearView; shared: boolean }) {
  const { locale, tojeong, ddi } = view;
  const { result } = newyearCopy(locale);
  const samjae = ddi.ipchun.stage === "none" ? result.samjaeNone : result.samjaeOut;
  const sameBasis = !shared && tojeong !== null && !ddi.split;

  return (
    <KrPiece tone="jjok">
      <h2 className={KR_HEADLINE}>{result.ddiTitle}</h2>
      <div className="mt-3 grid gap-3">
        <Seal
          locale={locale}
          card={ddi.ipchun}
          basis={ddi.split ? result.basisIpchun : sameBasis ? result.basisBoth : null}
        />
        {ddi.split && ddi.seol !== null ? <Seal locale={locale} card={ddi.seol} basis={result.basisSeol} /> : null}
      </div>
      {sameBasis ? <p className={`${KR_LABEL} mt-3`}>{fillCopy(result.sameDdi, { name: ddi.ipchun.name })}</p> : null}
      {view.splitText === null ? null : <p className={`${KR_LABEL} mt-3`}>{view.splitText}</p>}
      {ddi.timeCheckNeeded ? <p className={`${KR_LABEL} mt-3`}>{result.timeCheck}</p> : null}
      {tojeong === null && !shared ? <p className={`${KR_LABEL} mt-3`}>{result.yearOnlyDdi}</p> : null}
      {tojeong === null ? null : <p className={`${KR_BODY} mt-3`}>{view.ddiText}</p>}
      <p className="mt-4">
        <span
          data-ux-key={uxKey("samjae_chip")}
          className={`${KR_LABEL} inline-block bg-(--kr-jjok) px-3 py-1 font-bold text-(--kr-mosi) dark:bg-(--kr-jagae) dark:text-(--kr-ottchil)`}
        >
          {samjae}
        </span>
      </p>
      <p className={`${KR_BODY} mt-2`}>{view.samjaeText}</p>
      <p className={`${KR_CAPTION} mt-3`}>{view.basisText}</p>
    </KrPiece>
  );
}

/** 띠 패 한 장이다. 그림·낙관·띠 이름을 한 묶음으로 둔다. */
function Seal({ locale, card, basis }: { locale: NewyearLocale; card: DdiCard; basis: string | null }) {
  const { result } = newyearCopy(locale);
  const asset = kitAssetOfBranch(card.branch);
  return (
    <div className="flex items-center gap-4">
      <div className="flex min-w-0 items-center gap-4" data-ux-key={uxKey("ddi_seal")}>
        <KitFigure
          asset={asset}
          size={160}
          box={72}
          alt={kitAlt(locale, "ddi", asset)}
          className="min-[1100px]:size-[88px]!"
        />
        <span className={`${KR_BRAND} flex flex-wrap items-center gap-2`}>
          {fillCopy(result.ddiName, { name: card.name })}
          <KrSeal hanja={card.hanja} stamp />
        </span>
      </div>
      {basis === null ? null : <span className={`${KR_CAPTION} ml-auto text-right`}>{basis}</span>}
    </div>
  );
}
