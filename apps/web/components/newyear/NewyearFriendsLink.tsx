import { KR_BODY, KR_BRAND, KR_SECONDARY_BUTTON, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { newyearCopy } from "@/components/newyear/newyear-copy";
import { TypeFace } from "@/components/TypeFace";
import { Link } from "@/components/ui/Link";
import { withStartIntent } from "@/lib/start-intent";
import { birthPagePath } from "@/server/newyear/paths";
import type { NewyearLocale } from "@/server/newyear/texts";

/** 색과 생김새가 멀어 작게 놓아도 서로 다르게 보이는 셋이다. 글과 짝짓지 않는 장식이다. */
const FACES = ["mist-fox.webp", "stream-squirrel.webp", "golden-lion.webp"] as const;

/** 친구에게 보낼 링크를 만들러 가는 조각이다. 생년월일을 내면 자기 초대 화면으로 간다. */
export function NewyearFriendsLink({
  locale,
  uxKey,
  className,
}: {
  locale: NewyearLocale;
  uxKey: string;
  className?: string;
}) {
  const { result } = newyearCopy(locale);
  return (
    <KrPiece as="div" tone="chija" className={className}>
      <div className="mb-3 flex">
        {FACES.map((art) => (
          <TypeFace key={art} art={art} size={48} lazy />
        ))}
      </div>
      <h2 className={KR_BRAND}>{result.friendsTitle}</h2>
      <p className={`${KR_BODY} mt-1`}>{result.friendsBody}</p>
      <Link
        href={withStartIntent(birthPagePath(locale), "match")}
        prefetch={false}
        data-ux-key={uxKey}
        className={`${KR_SECONDARY_BUTTON} mt-3`}
      >
        {result.friendsButton}
        <KrIcon name="next" size={20} />
      </Link>
    </KrPiece>
  );
}
