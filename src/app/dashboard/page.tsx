import { redirect } from "next/navigation";
import { legacyDashboardHref } from "@/components/navigation/links";

// The dashboard moved into the seller app; old ?tab= links keep working.
export default async function DashboardRedirect({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { tab } = await searchParams;
  redirect(legacyDashboardHref(typeof tab === "string" ? tab : null));
}
