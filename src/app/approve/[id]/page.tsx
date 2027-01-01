import { ApprovalScreen } from "@/components/buyer/ApprovalScreen";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ApprovalScreen id={id} />;
}
