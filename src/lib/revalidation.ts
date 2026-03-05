/**
 * Cross-app ISR revalidation helper.
 * Triggers on-demand revalidation on the public site (v3.material.cf.design)
 * after publish/unpublish actions in the admin app.
 *
 * Best-effort: never throws. Publish/unpublish must succeed even if
 * revalidation fails (e.g., public site is down, env vars not set).
 */

export async function triggerRevalidation(
  slug: string
): Promise<{ success: boolean; error?: string }> {
  const publicSiteUrl = process.env.PUBLIC_SITE_URL;
  const secret = process.env.REVALIDATION_SECRET;

  if (!publicSiteUrl || !secret) {
    console.warn(
      "Revalidation not configured — PUBLIC_SITE_URL or REVALIDATION_SECRET missing"
    );
    return { success: false, error: "Not configured" };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);

    const res = await fetch(`${publicSiteUrl}/api/revalidate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, slug }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error(`Revalidation failed (${res.status}):`, body);
      return { success: false, error: `HTTP ${res.status}` };
    }

    return { success: true };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unknown revalidation error";
    console.error("Revalidation error:", message);
    return { success: false, error: message };
  }
}
