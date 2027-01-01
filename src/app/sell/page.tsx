import { redirect } from "next/navigation";

// Creating a link moved into the seller app.
export default function SellRedirect() {
  redirect("/app/new");
}
