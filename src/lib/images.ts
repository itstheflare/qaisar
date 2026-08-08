import hero from "@/assets/hero-grill.jpg";
import grills from "@/assets/sec-grills.jpg";
import meals from "@/assets/sec-meals.jpg";
import sandwiches from "@/assets/sec-sandwiches.jpg";
import kitchen from "@/assets/sec-kitchen.jpg";
import oven from "@/assets/sec-oven.jpg";
import drinks from "@/assets/sec-drinks.jpg";
import kofta from "@/assets/it-kofta.jpg";
import chicken from "@/assets/it-chicken.jpg";
import tray from "@/assets/it-tray.jpg";
import meal from "@/assets/it-meal.jpg";
import pan from "@/assets/it-pan.jpg";
import sandwich from "@/assets/it-sandwich.jpg";
import burger from "@/assets/it-burger.jpg";
import sauce from "@/assets/it-sauce.jpg";
import pasta from "@/assets/it-pasta.jpg";
import salad from "@/assets/it-salad.jpg";
import sweet from "@/assets/it-sweet.jpg";
import soda from "@/assets/it-soda.jpg";

export const IMAGES: Record<string, string> = {
  hero,
  grills,
  meals,
  sandwiches,
  kitchen,
  oven,
  drinks,
  kofta,
  chicken,
  tray,
  meal,
  pan,
  sandwich,
  burger,
  sauce,
  pasta,
  salad,
  sweet,
  soda,
};

/** Resolve an image reference: either a bundled key or a full URL. */
export function img(ref?: string): string {
  const fallback = grills;
  if (!ref) return fallback;
  if (/^(https?:|data:|\/)/.test(ref)) return ref;
  return IMAGES[ref] ?? fallback;
}

