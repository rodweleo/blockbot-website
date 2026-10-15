// Copy for /sell and /dashboard. Plain words, sentence case, exact about
// money. copyRules.test.ts checks it against the PRODUCT.md glossary.

export const SELLER_COPY = {
  sellPage: {
    title: "Put a price on anything",
    lead: "Upload a file, paste some text or add a web address. You get one link that people and AI agents can pay to open, and the money comes to you.",
  },
  wizard: {
    steps: ["What you're selling", "Price", "Your link"],
    whatTitle: "What are you selling?",
    kinds: {
      file: {
        title: "A file",
        hint: "PDF, ebook, photo, music, zip. Up to 25 MB",
      },
      text: { title: "Some text", hint: "A recipe, a guide, a code, a tip" },
      url: {
        title: "A web address",
        hint: "A page or API. Buyers pay each time they open it",
      },
    },
    fileLabel: "Your file",
    fileDrop: "Drop a file here, or choose one",
    textLabel: "What buyers get after paying",
    textPlaceholder: "e.g. The full recipe, step by step",
    urlLabel: "Web address",
    urlPlaceholder: "e.g. https://example.com/report",
    urlHint:
      "Paylight opens this address for each buyer, so it stays private. Only sell what you have the rights to.",
    titleLabel: "Title",
    titlePlaceholder: "e.g. Grandma's chili recipe",
    descriptionLabel: "Short description (optional)",
    descriptionPlaceholder: "e.g. Serves six, ready in an hour",
    missing: {
      file: "Add a file to continue.",
      text: "Write what buyers get to continue.",
      url: "Add a web address starting with https:// to continue.",
    },
    next: "Next: set a price",
    back: "Back",
    priceTitle: "How much does it cost?",
    priceLabel: "Price",
    pricePlaceholder: "e.g. 2",
    priceInvalid: "Enter a number above zero, like 0.5 or 2.",
    currencyLabel: "Currency",
    accessLabel: "One payment unlocks it for",
    buyerPays: "Buyer pays",
    fee: "Paylight fee",
    youGet: "You get",
    create: "Create my link",
    missingPrice: "Add a price to continue.",
    howTitle: "How it works",
    how: [
      "Share your link anywhere: WhatsApp, Instagram, email, a class group.",
      "Buyers pay with a Stellar wallet. AI agents can pay too.",
      "Your earnings are held safely on Stellar. Withdraw them to your wallet from your dashboard.",
    ],
    accountLoading: "Getting your earnings ready…",
    accountReady:
      "Your earnings are ready to collect. 90% of every sale is yours and 10% goes to Paylight. Nobody can change that split, including us.",
  },
  linkReady: {
    title: "Your link is live",
    copy: "Copy link",
    copied: "Copied",
    share:
      "Share it anywhere. Buyers see your title and price, pay with a Stellar wallet, and open it straight away.",
    preview: "See what buyers see",
    another: "Sell something else",
    dashboard: "Go to my dashboard",
  },
  displayName: {
    label: "Your name or shop name (optional)",
    placeholder: "e.g. Amina's Kitchen",
    hint: 'Buyers see "Sold by" and this name.',
    save: "Save name",
    saved: "Saved",
  },
  gate: {
    loading: "Checking your wallet…",
    slowWallet:
      "Still looking for your wallet. Make sure Freighter is unlocked, then refresh the page.",
    refresh: "Refresh",
    installTitle: "Get a Stellar wallet",
    installBody:
      "Paylight pays you into a Stellar wallet, and you use it to sign in. We recommend Freighter, a free browser extension. No password to remember.",
    installCta: "Get Freighter",
    installedAlready: "Installed it already?",
    checkAgain: "Check again",
    connectTitle: "Connect your wallet",
    connectBody: "Your earnings go straight to this wallet.",
    connectCta: "Connect wallet",
    testModeTitle: "Switch your wallet to Test network",
    testModeBody:
      "Paylight is in test mode, so no real money moves yet. In Freighter, open the network menu at the top and pick Test Net.",
    mainTitle: "Switch your wallet to Main network",
    mainBody:
      "In Freighter, open the network menu at the top and pick Main Net.",
    switched: "I've switched",
    signInTitle: "Sign in to sell",
    signInBody:
      "Your wallet will ask you to sign a short message. It proves the wallet is yours. It's free and doesn't move any money.",
    signInCta: "Sign in with my wallet",
  },
  dashboard: {
    title: "Your sales",
    wallet: "Your wallet",
    copyAddress: "Copy wallet address",
    readyToWithdraw: "Ready to withdraw",
    withdraw: "Withdraw",
    nothingToWithdraw: "Nothing to withdraw yet",
    earningsNote:
      "Your earnings are held safely on Stellar until you withdraw. Withdrawing sends 90% to your wallet and 10% to Paylight. Network fees are on us.",
    balanceUnavailable:
      "Couldn't read your balance right now. Try again in a moment.",
    allTime: "All-time sales",
    viewEarnings: "View your earnings on Stellar",
    tabs: { links: "My links", sales: "Sales", withdrawals: "Withdrawals" },
    newLink: "New link",
    noLinks: "You haven't made a link yet. Your first one takes a minute.",
    firstLink: "Create your first link",
    noSales:
      "No sales yet. Share your link where your audience hangs out: WhatsApp, Instagram, your class group.",
    noWithdrawals:
      "No withdrawals yet. Each payout shows up here with a link to the transaction.",
    sentToWallet: "Sent to your wallet",
    deletedLink: "Deleted link",
    deleteConfirm: "Delete this link?",
    delete: "Delete",
    keep: "Keep",
  },
};
