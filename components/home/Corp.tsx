// Shared by the home strip (a client component) and the /corporate page (a server one), so no "use client" here.

export const CORP_LINE = "باكدجات هدايا رمضان فاخرة بلوجو شركتك، من عشرات لآلاف، ونسلّمها قبل رمضان.";

/** The two cross-fading gift photos under a green shade (home strip, /corporate header). */
export function CorpPhotos() {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="bgA" src="/images/corporate/corporate-1.jpg" alt="" aria-hidden="true" loading="lazy" decoding="async" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="bgB" src="/images/corporate/corporate-2.jpg" alt="" aria-hidden="true" loading="lazy" decoding="async" />
      <div className="corpShade" aria-hidden="true" />
    </>
  );
}
