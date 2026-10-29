// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0012 6절 그대로.
import type { PremiumProduct } from "@/server/purchases/purchase-store";

export type GlobalLaunchScreen = "01" | "02" | "03" | "04" | "05" | "06";

export function uxKeyGL(screen: GlobalLaunchScreen, element: string): string {
  void screen;
  void element;
  return "";
}

export function offerScreenOf(product: PremiumProduct): "02" | "03" {
  void product;
  return "02";
}
