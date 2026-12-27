import { KR_BRAND, KR_SECONDARY_BUTTON, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { newyearFamilyCopy } from "@/components/newyear/newyear-copy";
import { Link } from "@/components/ui/Link";
import { newyearFamilyPath } from "@/server/newyear/paths";
import type { NewyearLocale } from "@/server/newyear/texts";

/** 가족 띠·삼재 화면으로 가는 조각이다. 입력 화면과 결과 화면이 함께 쓴다. */
export function NewyearFamilyLink({
  locale,
  uxKey,
  className,
}: {
  locale: NewyearLocale;
  uxKey: string;
  className?: string;
}) {
  const copy = newyearFamilyCopy(locale);
  return (
    <KrPiece as="div" tone="jjok" className={className}>
      <h2 className={KR_BRAND}>{copy.linkTitle}</h2>
      <Link
        href={newyearFamilyPath(locale)}
        prefetch={false}
        data-ux-key={uxKey}
        className={`${KR_SECONDARY_BUTTON} mt-3`}
      >
        {copy.linkButton}
        <KrIcon name="next" size={20} />
      </Link>
    </KrPiece>
  );
}
