"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/app/PageHeader";
import { LinksList } from "@/components/seller/SellerLists";
import { SELLER_COPY } from "@/content/seller";

const COPY = SELLER_COPY.app;

export default function LinksPage() {
  return (
    <>
      <PageHeader
        title={COPY.linksTitle}
        lead={COPY.linksLead}
        action={
          <Link
            href="/app/new"
            className="press inline-flex items-center gap-1.5 rounded-pill bg-primary px-4 py-2.5 font-bold text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="size-4" /> {COPY.newLink}
          </Link>
        }
      />
      <LinksList />
    </>
  );
}
