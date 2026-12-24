
import { Product, CartItem, NextDayPickupConfig, SwaddleDiscountConfig } from './types';

export const PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'The Dream Castle',
    price: 185,
    description: 'An intricate illustration of a whimsical palace in the clouds. Woven from the finest cashmere, this piece features subtle turret details and starry accents.',
    image: 'https://i.postimg.cc/9QVBP1b5/Gemini-Generated-Image-s2ybu4s2ybu4s2yb.png',
    material: '100% Grade-A Mongolian Cashmere',
    care: 'Dry clean recommended. Hand wash cold with gentle detergent. Lay flat to dry.',
    stock: 50
  },
  {
    id: '2',
    name: 'The Parisian Flight',
    price: 145,
    description: 'A majestic voyage begins. Vintage hot air balloons drifting over Parisian rooftops. A delicate blend of organic cotton and silk, finished with a refined latte border.',
    image: 'https://picsum.photos/seed/vintage-balloon/600/800',
    material: '80% Organic Cotton, 20% Mulberry Silk',
    care: 'Machine wash delicate cycle in laundry bag. Tumble dry low.',
    stock: 50,
    collection: 'Blankets',
    isLive: true
  },
  {
    id: 'cakenic-ticket-putrajaya',
    name: 'Cakenic Putrajaya',
    price: 68,
    description: 'Join us at Taman Botani Putrajaya (Theme: European Classical) for an unforgettable afternoon of cake sharing, picnic vibes, and sweet memories. Saturday, September 12, 2026.',
    image: 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=800&q=80',
    category: 'Event Ticket',
    collection: 'Cakenic Ticket',
    isCakenicOnly: true,
    stock: 45
  },
  {
    id: 'cakenic-ticket-johor',
    name: 'Cakenic JOHOR',
    price: 88,
    description: "An exclusive Southern Cakenic gathering at Eco Spring Garden (Theme: Rocco's Masquerade) featuring curated gift bags, prizes, and a dream botanical picnic setting. Saturday, October 24, 2026.",
    image: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=800&q=80',
    category: 'Event Ticket',
    collection: 'Cakenic Ticket',
    isCakenicOnly: true,
    stock: 30
  },
];

export const NAVIGATION_LINKS = [
  { name: 'Shop', href: '#products' },
  { name: 'Our Story', href: '/story' },
  { name: 'Collections', href: '#collections' },
];

export const getProductGroup = (product: Product): string => {
  if (product.productType === 'luggage-cover') return 'Luggage Cover';
  if (product.productType === 'swaddle') return 'Swaddle';
  if (product.productType === 'blanket') return 'Blankets';
  
  const raw = product.category?.trim() || product.collection || 'Blankets';
  const lower = raw.toLowerCase();
  if (lower.includes('luggage')) return 'Luggage Cover';
  if (lower.includes('blanket')) return 'Blankets';
  if (lower.includes('swaddle')) return 'Swaddle';
  return raw.charAt(0).toUpperCase() + raw.slice(1);
};

export const getProductSlug = (p: Product | string) => {
  if (!p) return '';
  if (typeof p === 'string') {
    return p.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
  }
  const nameSlug = (p.name || '').toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
  if (!nameSlug) return p.id || '';

  const isLuggage = p.productType === 'luggage-cover' || (p.collection && p.collection.toLowerCase().includes('luggage')) || (p.category && p.category.toLowerCase().includes('luggage'));
  const isBlanket = p.productType === 'blanket' || (!isLuggage && (!p.collection || p.collection === 'Blankets' || p.collection.toLowerCase().includes('blanket') || (p.category && p.category.toLowerCase().includes('blanket'))));
  const isSwaddle = p.productType === 'swaddle' || (!isLuggage && !isBlanket && ((p.collection && p.collection.toLowerCase().includes('swaddle')) || (p.category && p.category.toLowerCase().includes('swaddle'))));
  const group = isLuggage ? 'luggage-cover' : (isBlanket ? 'blanket' : (isSwaddle ? 'swaddle' : 'item'));

  if (nameSlug.endsWith('-blanket') || nameSlug.endsWith('-swaddle') || nameSlug.endsWith('-luggage-cover')) {
    return nameSlug;
  }

  return `${nameSlug}-${group}`;
};

export const sortCollectionProducts = (collectionName: string, prods: Product[]): Product[] => {
  const list = [...prods];
  const collLower = (collectionName || '').toLowerCase();

  if (collLower.includes('luggage')) {
    return list.sort((a, b) => {
      const aName = (a.name || '').toLowerCase();
      const bName = (b.name || '').toLowerCase();
      
      const getLuggagePriority = (name: string) => {
        // Priority order: 1. Parisian, 2. Jubilee Carousel, 3. Dream Castle, 4. Balloon Ride
        if (name.includes('parisian') || name.includes('flight')) return 0;
        if (name.includes('carousel') || name.includes('jubilee')) return 1;
        if (name.includes('castle') || name.includes('dream')) return 2;
        if (name.includes('balloon') || name.includes('whimsy')) return 3;
        return 4;
      };

      const aP = getLuggagePriority(aName);
      const bP = getLuggagePriority(bName);

      if (aP !== bP) return aP - bP;
      return aName.localeCompare(bName);
    });
  }

  if (collLower.includes('blanket')) {
    return list.sort((a, b) => {
      const aName = (a.name || '').toLowerCase();
      const bName = (b.name || '').toLowerCase();
      const aIsJubilee = aName.includes('carousel') || aName.includes('jubilee');
      const bIsJubilee = bName.includes('carousel') || bName.includes('jubilee');
      if (aIsJubilee && !bIsJubilee) return -1;
      if (!aIsJubilee && bIsJubilee) return 1;
      return aName.localeCompare(bName);
    });
  }

  if (collLower.includes('swaddle')) {
    return list.sort((a, b) => {
      const aName = (a.name || '').toLowerCase();
      const bName = (b.name || '').toLowerCase();
      const aIsWhimsy = aName.includes('whimsy') || aName.includes('fair');
      const bIsWhimsy = bName.includes('whimsy') || bName.includes('fair');
      const aIsCandy = aName.includes('candy') || aName.includes('house');
      const bIsCandy = bName.includes('candy') || bName.includes('house');

      // Whimsy Fair #1 (matches collection preview card above), Candy House #2
      if (aIsWhimsy && !bIsWhimsy) return -1;
      if (!aIsWhimsy && bIsWhimsy) return 1;
      if (aIsCandy && !bIsCandy) return -1;
      if (!aIsCandy && bIsCandy) return 1;

      return aName.localeCompare(bName);
    });
  }

  return list;
};

const EAST_MALAYSIA_STATE_REGEX = /\b(sabah|sarawak|labuan|east\s+malaysia)\b/i;
const STREET_PREFIX_BEFORE_KEYWORD = /(?:jalan|jln|lorong|lrg|persiaran|lebuh)\s+(?:sabah|sarawak|labuan|kuching|miri|sibu|bintulu|sandakan|tawau|kota\s+kinabalu)\b/i;

const EAST_MALAYSIA_CITIES = [
  // Sabah
  'kota kinabalu', 'sandakan', 'tawau', 'lahad datu', 'keningau', 'semporna',
  'kudat', 'beaufort', 'ranau', 'papar', 'penampang', 'putatan', 'tuaran',
  'kota belud', 'kota marudu', 'sipitang', 'tenom', 'tambunan', 'kunak',
  'kinabatangan', 'beluran', 'tongod', 'nabawan', 'pitas', 'telupid',
  'kalabakan', 'bongawan', 'membakut', 'likas', 'inanam', 'menggatal', 'sepanggar',
  // Sarawak
  'kuching', 'miri', 'sibu', 'bintulu', 'samarahan', 'kota samarahan',
  'sri aman', 'sarikei', 'kapit', 'limbang', 'lawas', 'mukah', 'betong',
  'serian', 'lundu', 'marudi', 'kanowit', 'dalat', 'matu', 'daro',
  'julau', 'saratok', 'simunjan', 'asajaya', 'belaga', 'baram',
  'petra jaya', 'lutong', 'senadin'
];

export const isEastMalaysiaAddress = (address: string = '', postcode: string = '', city: string = ''): boolean => {
  const cleanPostcode = postcode.trim();
  const cleanCity = city.trim();
  const cleanAddress = address.trim();

  // 1. Official Pos Malaysia 5-digit East Malaysia postcode ranges:
  //    87000-87999 (Labuan), 88000-91999 (Sabah), 93000-98999 (Sarawak)
  if (/^\d{5}$/.test(cleanPostcode)) {
    const pcNum = parseInt(cleanPostcode, 10);
    if ((pcNum >= 87000 && pcNum <= 91999) || (pcNum >= 93000 && pcNum <= 98999)) {
      return true;
    }
  }

  // 2. Explicit state/region name in city or postcode field
  if (EAST_MALAYSIA_STATE_REGEX.test(cleanCity) || EAST_MALAYSIA_STATE_REGEX.test(cleanPostcode)) {
    return true;
  }

  // 3. Explicit state/region name in street address (unless it's a street name like "Jalan Sabah" with a West Malaysia postcode)
  const isWestPostcode = /^\d{5}$/.test(cleanPostcode) && parseInt(cleanPostcode, 10) < 87000;
  if (EAST_MALAYSIA_STATE_REGEX.test(cleanAddress)) {
    if (!isWestPostcode || !STREET_PREFIX_BEFORE_KEYWORD.test(cleanAddress)) {
      return true;
    }
  }

  // 4. Known East Malaysia cities/towns in city field
  const cityMatch = EAST_MALAYSIA_CITIES.some((c) => new RegExp(`\\b${c}\\b`, 'i').test(cleanCity));
  if (cityMatch) {
    return true;
  }

  // 5. Known East Malaysia cities/towns in address field (skip street names like "Jalan Kuching" when West Malaysia postcode is entered)
  const strippedAddress = cleanAddress.replace(STREET_PREFIX_BEFORE_KEYWORD, '');
  if (!isWestPostcode && EAST_MALAYSIA_CITIES.some((c) => new RegExp(`\\b${c}\\b`, 'i').test(strippedAddress))) {
    return true;
  }

  return false;
};

export const isBlanketProductType = (p?: Partial<Product> | null): boolean => {
  if (!p) return false;
  const col = (p.collection || '').toLowerCase();
  const cat = (p.category || '').toLowerCase();
  const name = (p.name || '').toLowerCase();
  const pt = (p.productType || '').toLowerCase();

  if (
    p.isCakenicOnly ||
    pt === 'ticket' ||
    col.includes('cakenic') ||
    cat.includes('ticket')
  ) {
    return false;
  }

  if (pt === 'luggage-cover' || col.includes('luggage') || cat.includes('luggage')) {
    return false;
  }

  const isOil = /\bhair oil\b|\bbody oil\b|\bessential oil\b|\bperfume oil\b|\boil\b/.test(name);
  if (
    p.isCheckoutAddon ||
    pt === 'addon' ||
    col.includes('add-on') ||
    col.includes('addon') ||
    cat.includes('add-on') ||
    cat.includes('addon') ||
    name.includes('perfume') ||
    isOil ||
    name.includes('mirror') ||
    name.includes('gift card') ||
    name.includes('gift box') ||
    name.includes('edition box')
  ) {
    return false;
  }

  if (pt === 'swaddle' || col.includes('swaddle') || cat.includes('swaddle')) {
    return false;
  }

  return (
    pt === 'blanket' ||
    !p.collection ||
    col === 'blankets' ||
    col.includes('blanket') ||
    cat.includes('blanket')
  );
};

export const usesSeparateBlanketStock = (p?: Partial<Product> | null): boolean => {
  if (!p || !isBlanketProductType(p)) return false;
  return Boolean(
    p.hasSizes ||
    p.babyStock !== undefined ||
    p.adultStock !== undefined
  );
};

export const getBlanketVariantStock = (p: Partial<Product> | null | undefined, size: 'baby' | 'adult'): number => {
  if (!p) return 0;
  if (size === 'adult') {
    return p.adultStock !== undefined && p.adultStock !== null
      ? Number(p.adultStock)
      : Number(p.stock || 0);
  }
  return p.babyStock !== undefined && p.babyStock !== null
    ? Number(p.babyStock)
    : Number(p.stock || 0);
};

export const getBlanketCombinedStock = (babyStock: number, adultStock: number): number => {
  const b = Number(babyStock) || 0;
  const a = Number(adultStock) || 0;
  const positiveTotal = Math.max(0, b) + Math.max(0, a);
  if (positiveTotal > 0) return positiveTotal;
  return b + a;
};

export const getBlanketTotalDisplayStock = (p?: Partial<Product> | null): number => {
  if (!p) return 0;
  if (!usesSeparateBlanketStock(p)) return Number(p.stock || 0);
  return getBlanketCombinedStock(
    getBlanketVariantStock(p, 'baby'),
    getBlanketVariantStock(p, 'adult')
  );
};

export const resolveCartItemBlanketSize = (item: { sizeOption?: string; id?: string; name?: string }): 'baby' | 'adult' | null => {
  const sizeOpt = (item.sizeOption || '').trim().toLowerCase();
  if (sizeOpt === 'adult' || sizeOpt.includes('adult')) return 'adult';
  if (sizeOpt === 'baby' || sizeOpt.includes('baby')) return 'baby';

  const idLower = (item.id || '').toLowerCase();
  if (idLower.endsWith('-adult') || idLower.endsWith('-adult-protected')) return 'adult';
  if (idLower.endsWith('-baby') || idLower.endsWith('-baby-protected')) return 'baby';

  const nameLower = (item.name || '').toLowerCase();
  if (/\(adult\b/.test(nameLower)) return 'adult';
  if (/\(baby\b/.test(nameLower)) return 'baby';

  return null;
};

export const computeOrderStockUpdate = (
  productData: Partial<Product>,
  deltas: { babyQty: number; adultQty: number; unknownQty: number },
  mode: 'deduct' | 'restore' | 'rededuct'
): Partial<Product> => {
  const totalQty = (deltas.babyQty || 0) + (deltas.adultQty || 0) + (deltas.unknownQty || 0);

  if (usesSeparateBlanketStock(productData)) {
    const curBaby = getBlanketVariantStock(productData, 'baby');
    const curAdult = getBlanketVariantStock(productData, 'adult');
    const babyDelta = (deltas.babyQty || 0) + (deltas.unknownQty || 0);
    const adultDelta = deltas.adultQty || 0;

    let newBaby = curBaby;
    let newAdult = curAdult;

    if (mode === 'deduct') {
      newBaby = curBaby - babyDelta;
      newAdult = curAdult - adultDelta;
    } else if (mode === 'restore') {
      newBaby = curBaby + babyDelta;
      newAdult = curAdult + adultDelta;
    } else {
      newBaby = Math.max(0, curBaby - babyDelta);
      newAdult = Math.max(0, curAdult - adultDelta);
    }

    return {
      babyStock: newBaby,
      adultStock: newAdult,
      stock: getBlanketCombinedStock(newBaby, newAdult),
    };
  }

  const curStock = Number(productData.stock || 0);
  const newStock =
    mode === 'deduct'
      ? curStock - totalQty
      : mode === 'restore'
        ? curStock + totalQty
        : Math.max(0, curStock - totalQty);

  return { stock: newStock };
};

export const DEFAULT_NEXT_DAY_PICKUP_CONFIG: NextDayPickupConfig = {
  enabled: true,
  startDate: '2026-12-18',
  endDate: '2026-12-28',
  address: 'AG01, PV2 Platinum Hill, Jalan Taman Melati 1, Taman Melati, Kuala Lumpur, 53100',
  hours: '12 PM - 8 PM',
};

export const getMalaysiaDateStr = (date: Date = new Date()): string => {
  return date.toLocaleDateString('en-CA', { timeZone: 'Asia/Kuala_Lumpur' });
};

export const getMalaysiaNextDayLabel = (date: Date = new Date()): string => {
  const tomorrow = new Date(date.getTime() + 24 * 60 * 60 * 1000);
  return tomorrow.toLocaleDateString('en-MY', {
    timeZone: 'Asia/Kuala_Lumpur',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const isNextDayPickupWindowActive = (
  config?: NextDayPickupConfig | null,
  now: Date = new Date()
): boolean => {
  if (!config || !config.enabled) return false;
  const todayMYT = getMalaysiaDateStr(now);
  if (config.startDate && todayMYT < config.startDate) return false;
  if (config.endDate && todayMYT > config.endDate) return false;
  return true;
};

export const isFourthEditionBoxProduct = (p?: Partial<Product | CartItem> | null): boolean => {
  if (!p) return false;
  if (p.id === 'Niqha3IVt9VjGwtwfT4A' || (p as CartItem).baseProductId === 'Niqha3IVt9VjGwtwfT4A') {
    return true;
  }
  const name = (p.name || '').toLowerCase();
  const isCardOrOil =
    name.includes('mirror') ||
    name.includes('gift card') ||
    name.includes('perfume') ||
    name.includes('oil');
  if (isCardOrOil) return false;
  return (
    name.includes('4th edition') ||
    name.includes('bear box') ||
    (name.includes('edition') && name.includes('box')) ||
    (name.includes('signature') && name.includes('box'))
  );
};

export interface NextDayPickupEligibility {
  eligibleItemsOnly: boolean;
  canSelectPickup: boolean;
  needsBearBox: boolean;
  requiredBearBoxes: number;
  missingBearBoxes: number;
  babyBlanketCount: number;
  swaddleCount: number;
  bearBoxCount: number;
  hasIneligibleMainItem: boolean;
  hasPreOrderItem: boolean;
  ineligibleReason: string | null;
}

export const evaluateNextDayPickupEligibility = (
  cart: CartItem[],
  products?: Product[]
): NextDayPickupEligibility => {
  let babyBlanketCount = 0;
  let swaddleCount = 0;
  let bearBoxCount = 0;
  let hasIneligibleMainItem = false;
  let hasPreOrderItem = false;

  const isAddonCartItem = (item: CartItem) => {
    const name = (item.name || '').toLowerCase();
    const col = (item.collection || '').toLowerCase();
    const cat = (item.category || '').toLowerCase();
    const isOil = /\bhair oil\b|\bbody oil\b|\bessential oil\b|\bperfume oil\b|\boil\b/.test(name);
    return (
      Boolean(item.isCheckoutAddon) ||
      item.productType === 'addon' ||
      col.includes('add-on') ||
      col.includes('addon') ||
      cat.includes('add-on') ||
      cat.includes('addon') ||
      name.includes('perfume') ||
      isOil ||
      name.includes('mirror') ||
      name.includes('gift card') ||
      name.includes('gift box') ||
      name.includes('edition box')
    );
  };

  for (const item of cart) {
    if (!item) continue;
    const qty = Number(item.quantity || 1);

    if (isFourthEditionBoxProduct(item)) {
      bearBoxCount += qty;
    }

    if (isAddonCartItem(item)) {
      continue;
    }

    const col = (item.collection || '').toLowerCase();
    const cat = (item.category || '').toLowerCase();
    const pt = (item.productType || '').toLowerCase();
    const name = (item.name || '').toLowerCase();

    // Ticket or Luggage Cover -> ineligible
    if (
      item.isCakenicOnly ||
      pt === 'ticket' ||
      col.includes('cakenic') ||
      cat.includes('ticket') ||
      pt === 'luggage-cover' ||
      col.includes('luggage') ||
      cat.includes('luggage') ||
      name.includes('luggage')
    ) {
      hasIneligibleMainItem = true;
      continue;
    }

    const baseId = (item.baseProductId || item.id || '').replace(/-protected$/, '').replace(/-(baby|adult)$/i, '');
    const liveProduct = products?.find(p => p.id === baseId || p.id === item.baseProductId || p.id === item.id);

    if (isBlanketProductType(item)) {
      const size = resolveCartItemBlanketSize(item) || 'baby';
      if (size === 'adult') {
        hasIneligibleMainItem = true;
        continue;
      }

      const liveBabyStock = liveProduct ? getBlanketVariantStock(liveProduct, 'baby') : undefined;
      const isItemPreOrder =
        Boolean(item.isPreOrder) ||
        (liveBabyStock !== undefined && liveBabyStock < qty);

      if (isItemPreOrder) {
        hasPreOrderItem = true;
        continue;
      }

      babyBlanketCount += qty;
    } else {
      // Swaddle
      const liveSwaddleStock = liveProduct ? Number(liveProduct.stock ?? 0) : undefined;
      const isItemPreOrder =
        Boolean(item.isPreOrder) ||
        (liveSwaddleStock !== undefined && liveSwaddleStock < qty);

      if (isItemPreOrder) {
        hasPreOrderItem = true;
        continue;
      }

      swaddleCount += qty;
    }
  }

  const mainEligibleCount = babyBlanketCount + swaddleCount;
  const eligibleItemsOnly = mainEligibleCount > 0 && !hasIneligibleMainItem && !hasPreOrderItem;
  const requiredBearBoxes = eligibleItemsOnly ? babyBlanketCount : 0;
  const missingBearBoxes = Math.max(0, requiredBearBoxes - bearBoxCount);
  const needsBearBox = eligibleItemsOnly && missingBearBoxes > 0;
  const canSelectPickup = eligibleItemsOnly && !needsBearBox;

  let ineligibleReason: string | null = null;
  if (mainEligibleCount === 0 && !hasIneligibleMainItem && !hasPreOrderItem) {
    ineligibleReason = 'Add an in-stock Baby Blanket or Swaddle to use Next-Day Self Pickup.';
  } else if (hasIneligibleMainItem && hasPreOrderItem) {
    ineligibleReason = 'Next-Day Pickup is only available for in-stock Baby Blankets and Swaddles.';
  } else if (hasIneligibleMainItem) {
    ineligibleReason = 'Next-Day Pickup is only available for Baby Blankets and Swaddles (excludes Adult Blankets & Luggage Covers).';
  } else if (hasPreOrderItem) {
    ineligibleReason = 'Next-Day Pickup is only available for in-stock items (not valid for Pre-order items).';
  }

  return {
    eligibleItemsOnly,
    canSelectPickup,
    needsBearBox,
    requiredBearBoxes,
    missingBearBoxes,
    babyBlanketCount,
    swaddleCount,
    bearBoxCount,
    hasIneligibleMainItem,
    hasPreOrderItem,
    ineligibleReason,
  };
};

export const isNextDayPickupOrder = (order?: {
  deliveryMethod?: string;
  shippingAddress?: string;
} | null): boolean => {
  if (!order) return false;
  if (order.deliveryMethod === 'pickup') return true;
  return Boolean(order.shippingAddress && order.shippingAddress.includes('[NEXT-DAY PICKUP]'));
};

export const DEFAULT_SWADDLE_DISCOUNT_CONFIG: SwaddleDiscountConfig = {
  enabled: true,
  discountAmount: 18,
  label: 'RM 18 Off',
};

export const isSwaddleProductType = (p?: Partial<Product | CartItem> | null): boolean => {
  if (!p) return false;
  const col = (p.collection || '').toLowerCase();
  const cat = (p.category || '').toLowerCase();
  const name = (p.name || '').toLowerCase();
  const pt = (p.productType || '').toLowerCase();

  if (
    p.isCakenicOnly ||
    pt === 'ticket' ||
    col.includes('cakenic') ||
    cat.includes('ticket') ||
    pt === 'luggage-cover' ||
    col.includes('luggage') ||
    cat.includes('luggage')
  ) {
    return false;
  }

  const isOil = /\bhair oil\b|\bbody oil\b|\bessential oil\b|\bperfume oil\b|\boil\b/.test(name);
  if (
    p.isCheckoutAddon ||
    pt === 'addon' ||
    col.includes('add-on') ||
    col.includes('addon') ||
    cat.includes('add-on') ||
    cat.includes('addon') ||
    name.includes('perfume') ||
    isOil ||
    name.includes('mirror') ||
    name.includes('gift card') ||
    name.includes('gift box') ||
    name.includes('edition box')
  ) {
    return false;
  }

  if (pt === 'swaddle' || col.includes('swaddle') || cat.includes('swaddle')) {
    return true;
  }

  return false;
};

export interface SwaddlePricing {
  hasDiscount: boolean;
  originalPrice: number;
  finalPrice: number;
  discountAmount: number;
  label: string;
}

export const getSwaddlePricing = (
  product?: Partial<Product | CartItem> | null,
  discountConfig?: SwaddleDiscountConfig | null
): SwaddlePricing => {
  const basePrice = Number(product?.price ?? 0);
  if (
    !product ||
    !discountConfig ||
    !discountConfig.enabled ||
    Number(discountConfig.discountAmount || 0) <= 0 ||
    !isSwaddleProductType(product)
  ) {
    return {
      hasDiscount: false,
      originalPrice: basePrice,
      finalPrice: basePrice,
      discountAmount: 0,
      label: '',
    };
  }

  const requestedDiscount = Math.max(0, Number(discountConfig.discountAmount || 0));
  const actualDiscount = Math.min(basePrice, requestedDiscount);
  if (actualDiscount <= 0) {
    return {
      hasDiscount: false,
      originalPrice: basePrice,
      finalPrice: basePrice,
      discountAmount: 0,
      label: '',
    };
  }

  const customLabel = (discountConfig.label || '').trim();
  const formattedAmt = Number.isInteger(actualDiscount) ? `${actualDiscount}` : actualDiscount.toFixed(2);
  return {
    hasDiscount: true,
    originalPrice: basePrice,
    finalPrice: Math.max(0, basePrice - actualDiscount),
    discountAmount: actualDiscount,
    label: customLabel || `RM ${formattedAmt} Off`,
  };
};

export const formatRMPrice = (amount: number): string => {
  const num = Number(amount || 0);
  return Number.isInteger(num) ? `${num}` : num.toFixed(2);
};

const BIRTHDAY_EDITION_BLANKET_IDS = new Set([
  'kSR7X0cLpMDuWHiMjcKp', // The Birthday Carousel
  'HZO2sMT4CCwg3pWfK9iM', // The Cake Parade
]);

export const isBirthdayEditionBlanket = (p?: Partial<Product | CartItem> | null): boolean => {
  if (!p) return false;
  if (!isBlanketProductType(p)) return false;
  const baseId = (p.id || '').replace(/-protected$/, '').replace(/-(baby|adult)$/i, '');
  if (
    BIRTHDAY_EDITION_BLANKET_IDS.has(baseId) ||
    BIRTHDAY_EDITION_BLANKET_IDS.has((p as CartItem).baseProductId || '')
  ) {
    return true;
  }
  const name = (p.name || '').toLowerCase();
  return name.includes('birthday carousel') || name.includes('cake parade');
};

export interface BirthdayEditionCountdown {
  daysLeft: number;
  label: string;
  detailText: string;
}

export const getBirthdayEditionCountdown = (
  p?: Partial<Product | CartItem> | null,
  now: Date = new Date()
): BirthdayEditionCountdown | null => {
  if (!isBirthdayEditionBlanket(p)) return null;
  const todayMYT = getMalaysiaDateStr(now); // YYYY-MM-DD
  const [, monthStr, dayStr] = todayMYT.split('-');
  const month = Number(monthStr);
  const day = Number(dayStr);

  // Only active in December (inclusive through Dec 31; e.g. Dec 24 -> 8 days left)
  if (month !== 12 || Number.isNaN(day) || day < 1 || day > 31) return null;

  const daysLeft = 31 - day + 1;
  if (daysLeft === 1) {
    return {
      daysLeft,
      label: 'Last Day • Leaves Tonight',
      detailText: 'Birthday Blanket Edition — only available in December. Last day to order before it leaves!',
    };
  }
  return {
    daysLeft,
    label: `Leaving in ${daysLeft} days`,
    detailText: `Birthday Blanket Edition — leaving in ${daysLeft} days (December exclusive, ends 31 Dec).`,
  };
};






