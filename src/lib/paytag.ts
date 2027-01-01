// Paytags: a short public name for a payment link, opened at the link
// service's /t/<tag> (printed QR codes, a tag said on a live stream). The
// service is the judge (store.ts validateTag); this only shapes input early.

import { LINKS_API_URL } from "./linksApi";

/** 3–30 lowercase letters, digits and single hyphens. */
export const TAG_PATTERN = /^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){2,29}$/;

/** What the payer or seller typed, as the service stores it. */
export function normalizeTag(input: string): string {
  return input.trim().toLowerCase().replace(/^@/, "");
}

/** Where a paytag opens. */
export function tagUrl(tag: string, base = LINKS_API_URL): string {
  return `${base}/t/${encodeURIComponent(normalizeTag(tag))}`;
}
