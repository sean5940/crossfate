// uxKeyGL 몸체는 TASK-6 이 채웠다. 시그니처는 ADR-0012 6절 그대로.
import type { PremiumProduct } from "@/server/purchases/purchase-store";

export type GlobalLaunchScreen = "01" | "02" | "03" | "04" | "05" | "06";

export function uxKeyGL(screen: GlobalLaunchScreen, element: string): string {
  return `ux.global_launch.${screen}.${element}`;
}

export function offerScreenOf(product: PremiumProduct): "02" | "03" {
  return product === "match-deep" ? "03" : "02";
}
