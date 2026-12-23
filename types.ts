
export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  additionalImages?: string[];
  badge?: string;
  material?: string;
  care?: string;
  collection?: string;
  category?: string;
  size?: string;
  stock?: number;
  babyStock?: number;
  adultStock?: number;
  hasSizes?: boolean;
  babyPrice?: number;
  babySizeDesc?: string;
  adultPrice?: number;
  adultSizeDesc?: string;
  isCheckoutAddon?: boolean;
  isPosOnly?: boolean;
  isLive?: boolean;
  isCakenicOnly?: boolean;
  addShippingBox?: boolean;
  designName?: string;
  productType?: 'blanket' | 'swaddle' | 'luggage-cover' | 'addon' | 'ticket' | 'other';
  sku?: string;
  noSizeReplacement?: boolean;
}

export interface CartItem extends Product {
  quantity: number;
  isPreOrder?: boolean;
  baseProductId?: string; // used for stock deduction if id is modified for variants
  sizeOption?: string;
  isPickedUp?: boolean; // POS-specific: customer already collected this item in store
  addShippingBox?: boolean;
  originalPrice?: number; // original unit price before automatic promo discount
  discountAmount?: number; // RM discount applied per unit
}

export interface SiteConfig {
  heroImage: string;
}

export interface NextDayPickupConfig {
  enabled: boolean;
  startDate: string; // YYYY-MM-DD (Malaysia MYT)
  endDate: string;   // YYYY-MM-DD (Malaysia MYT)
  address: string;
  hours: string;
}

export interface SwaddleDiscountConfig {
  enabled: boolean;
  discountAmount: number; // RM off per swaddle (e.g. 18 -> RM 128 becomes RM 110)
  label?: string;         // optional promo badge text (defaults to "RM X Off")
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'pending_transfer' | 'pending_whatsapp' | 'paid' | 'packed' | 'shipped' | 'delivered' | 'failed' | 'cancelled';
  date: string;
  shippingAddress: string;
  deliveryMethod?: 'shipping' | 'pickup';
  pickupLocation?: string;
  pickupHours?: string;
  pickupDate?: string;
  isGift?: boolean;
  giftTo?: string;
  giftFrom?: string;
  giftMessage?: string;
  adminNotes?: string;
  statusHistory?: { status: string; timestamp: string; source?: string }[];
  source?: 'online' | 'pos' | 'cakenic';
  channel?: string;
  paymentMethod?: 'bank_transfer' | 'qr' | 'online';
  trackingNumber?: string;
  chip_purchase_id?: string;
  chip_checkout_url?: string;
  chip_payment_status?: string;
  chip_paid_at?: string;
  chip_brand_id?: string;
  chip_event_type?: string;
  chip_verified_at?: string;
  promoCode?: string;
  discountCode?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  ambassadorCampaign?: string;
}

export interface Subscriber {
  id: string;
  email: string;
  date: string;
}

export interface Ambassador {
  id: string;
  name: string;
  email: string;
  phone: string;
  campaignCode: string;
  commissionRate: number; // e.g. 10 for 10%
  joinedDate: string;
  status: 'active' | 'inactive';
  instagram?: string;
  tiktok?: string;
  bankName?: string;
  accountNumber?: string;
  accountHolder?: string;
  notes?: string;
  paidCommission?: number;
  payoutHistory?: {
    id: string;
    amount: number;
    date: string;
    reference?: string;
    notes?: string;
  }[];
}

