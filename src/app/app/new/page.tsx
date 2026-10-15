"use client";

import { PageHeader } from "@/components/app/PageHeader";
import { SellWizard } from "@/components/sell/SellWizard";
import { SELLER_COPY } from "@/content/seller";

const COPY = SELLER_COPY.app;

export default function NewLinkPage() {
  return (
    <>
      <PageHeader title={COPY.newTitle} lead={COPY.newLead} />
      <SellWizard />
    </>
  );
}
