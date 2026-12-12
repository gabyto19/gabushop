// GEL per 1 USD from the National Bank of Georgia, refreshed hourly.
// Falls back to a fixed rate if the bank's API is unreachable.
const FALLBACK = 2.7;
const NBG = "https://nbg.gov.ge/gw/api/ct/monetarypolicy/currencies/en/json/?currencies=USD";

export async function GET() {
  try {
    const res = await fetch(NBG, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) });
    const json = await res.json();
    const rate = Number(json?.[0]?.currencies?.[0]?.rate);
    if (rate > 0) return Response.json({ rate, source: "nbg" });
  } catch {
    // fall through
  }
  return Response.json({ rate: FALLBACK, source: "fallback" });
}
