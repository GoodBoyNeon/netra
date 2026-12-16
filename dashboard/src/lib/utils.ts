import { nepali } from "./localized";
import { Language } from "./types";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function tx(language: Language, value: string) {
  return language === "ne" ? (nepali[value] ?? value) : value;
}

export function formatDigits(value: string | number, language: Language) {
  return language === "ne"
    ? String(value).replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)])
    : String(value);
}
