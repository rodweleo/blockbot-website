import { redirect } from "next/navigation";

// "My shop" moved into the seller app.
export default function ShopRedirect() {
  redirect("/app/shop");
}
