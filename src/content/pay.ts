// Copy for /pay: someone types the paytag they saw on a vehicle, a stall
// sign or a live stream. copyRules.test.ts checks it.

export const PAY_COPY = {
  title: "Pay a paytag",
  lead: "Saw a paytag on a matatu, a stall or a live stream? Type it here to pay that person.",
  label: "Paytag",
  placeholder: "e.g. mama-mboga",
  hint: "Letters, numbers and hyphens, like kbx-123a.",
  invalid:
    "That doesn't look like a paytag. Check it with the person you're paying.",
  submit: "Continue to pay",
  how: [
    "You see who you're paying and what for before anything happens.",
    "Pay with a Stellar wallet. M-Pesa is coming.",
    "You get a receipt as soon as the payment goes through.",
  ],
  sellerTitle: "Want a paytag of your own?",
  sellerBody:
    "Make one in the seller app and print its QR code for your vehicle, stall or stream.",
  sellerCta: "Get my paytag",
};
