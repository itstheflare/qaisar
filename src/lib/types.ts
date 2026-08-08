export type Lang = "ar" | "en";

export interface Variant {
  id: string;
  ar: string;
  en: string;
  price: number;
}

export interface MenuItem {
  id: string;
  ar: string;
  en: string;
  descAr?: string | undefined;
  descEn?: string | undefined;
  longAr?: string | undefined;
  longEn?: string | undefined;
  image?: string | undefined;
  variants: Variant[];
}

export interface Category {
  id: string;
  ar: string;
  en: string;
  image?: string | undefined;
  items: MenuItem[];
}

export interface Section {
  id: string;
  ar: string;
  en: string;
  descAr?: string | undefined;
  descEn?: string | undefined;
  image?: string | undefined;
  categories: Category[];
}

export interface PhoneEntry {
  id: string;
  label: string;
  number: string;
  labelEn?: string | undefined;
  note?: string | undefined;
  noteEn?: string | undefined;
  whatsapp?: boolean | undefined;
}

/** Editable copy blocks, keyed. Every visible sentence lives here. */
export type CopyKey =
  | "heroBlurb"
  | "heroCta"
  | "sectionsTitleAr"
  | "sectionsBlurb"
  | "contactTitle"
  | "contactBlurb"
  | "phonesTitle"
  | "phonesBlurb"
  | "orderBlurb"
  | "estimateBlurb"
  | "footerNote";

export interface CopyEntry {
  ar: string;
  en: string;
}

export interface Settings {
  brandAr: string;
  brandEn: string;
  taglineAr: string;
  taglineEn: string;
  whatsapp: string;
  facebook: string;
  instagram: string;
  addressAr: string;
  addressEn: string;
  hoursAr: string;
  hoursEn: string;
  phones: PhoneEntry[];
  currencyAr: string;
  currencyEn: string;
  heroImage?: string | undefined;
  mapUrl?: string | undefined;
  /** Delivery / preparation estimate window, in minutes. */
  prepMin: number;
  prepMax: number;
  deliveryMin: number;
  deliveryMax: number;
  pickupMin: number;
  pickupMax: number;
  copy: Record<string, CopyEntry>;
}

export type OrderStatus = "new" | "preparing" | "ready" | "delivering" | "done" | "cancelled";

export interface OrderLine {
  key: string;
  itemId: string;
  ar: string;
  en: string;
  variantAr: string;
  variantEn: string;
  price: number;
  qty: number;
  image?: string | undefined;
}

export interface Order {
  id: string;
  code: string;
  createdAt: number;
  name: string;
  phone: string;
  address: string;
  notes: string;
  type: "delivery" | "pickup";
  lines: OrderLine[];
  total: number;
  status: OrderStatus;
  etaMin: number;
  etaMax: number;
}

export interface SiteContent {
  version: number;
  sections: Section[];
  settings: Settings;
}

export interface DB extends SiteContent {
  orders: Order[];
}
