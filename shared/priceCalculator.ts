/**
 * 價格計算工具函數
 */

export interface PriceCalculationInput {
  basePrice: number;
  earlyBirdPrice?: number | null;
  earlyBirdDeadline?: Date | null;
  groupDiscountThreshold?: number | null;
  groupDiscountPrice?: number | null;
  participantCount?: number;
  registrationDate?: Date;
}

export interface PriceCalculationResult {
  originalPrice: number;
  finalPrice: number;
  discount: number;
  discountType: "none" | "earlyBird" | "group" | "both";
  savings: number;
  pricePerPerson: number;
}

/**
 * 計算課程或潛旅的最終價格
 */
export function calculatePrice(input: PriceCalculationInput): PriceCalculationResult {
  const {
    basePrice,
    earlyBirdPrice,
    earlyBirdDeadline,
    groupDiscountThreshold,
    groupDiscountPrice,
    participantCount = 1,
    registrationDate = new Date(),
  } = input;

  let finalPrice = basePrice;
  let discountType: PriceCalculationResult["discountType"] = "none";
  let appliedEarlyBird = false;
  let appliedGroup = false;

  // 檢查早鳥優惠
  if (
    earlyBirdPrice &&
    earlyBirdDeadline &&
    registrationDate <= earlyBirdDeadline
  ) {
    finalPrice = earlyBirdPrice;
    appliedEarlyBird = true;
    discountType = "earlyBird";
  }

  // 檢查團體優惠
  if (
    groupDiscountThreshold &&
    groupDiscountPrice &&
    participantCount >= groupDiscountThreshold
  ) {
    // 如果已經有早鳥優惠，比較哪個更優惠
    if (appliedEarlyBird) {
      if (groupDiscountPrice < finalPrice) {
        finalPrice = groupDiscountPrice;
        discountType = "group";
      }
    } else {
      finalPrice = groupDiscountPrice;
      appliedGroup = true;
      discountType = "group";
    }
  }

  const totalOriginalPrice = basePrice * participantCount;
  const totalFinalPrice = finalPrice * participantCount;
  const savings = totalOriginalPrice - totalFinalPrice;
  const discount = basePrice > 0 ? Math.round((savings / totalOriginalPrice) * 100) : 0;

  return {
    originalPrice: basePrice,
    finalPrice,
    discount,
    discountType,
    savings,
    pricePerPerson: finalPrice,
  };
}

/**
 * 格式化價格顯示
 */
export function formatPrice(price: number): string {
  return `NT$ ${price.toLocaleString()}`;
}

/**
 * 檢查是否有可用的優惠
 */
export function hasAvailableDiscount(input: PriceCalculationInput): boolean {
  const result = calculatePrice(input);
  return result.discountType !== "none";
}

/**
 * 取得優惠說明文字
 */
export function getDiscountDescription(result: PriceCalculationResult): string {
  switch (result.discountType) {
    case "earlyBird":
      return `早鳥優惠：省下 ${formatPrice(result.savings)}`;
    case "group":
      return `團體優惠：省下 ${formatPrice(result.savings)}`;
    case "both":
      return `早鳥 + 團體優惠：省下 ${formatPrice(result.savings)}`;
    default:
      return "";
  }
}
