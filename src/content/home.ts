// Copy for the Paylight home page (creators first). Plain words only:
// copyRules.test.ts keeps developer jargon and all-caps out of this file.

export const HOME = {
  hero: {
    title: "Get paid for anything you share.",
    highlight: "anything",
    lead: "Recipes, class notes, templates, photos, guides. Set a price, share one link, and keep 90% of every sale.",
    cta: "Create a paid link",
    secondary: "See how it works",
    testMode: "Free to start. Test mode for now: no real money moves yet.",
  },
  steps: [
    "Upload chili-recipe.pdf",
    "Price 2 USDC (about $2), open for 30 days",
    "Share paylight.link/8yHSW",
  ],
  sale: "+ 1.80 USDC · Amina just bought your recipe",
  heroTag: "Example",
  examplesTitle: "Things people sell with one link",
  examplesNote: "Examples. Prices in USDC, digital dollars: 1 USDC is about $1.",
  examples: [
    { title: "Grandma's chili recipe", meta: "PDF, 2 pages", price: "2 USDC" },
    { title: "Calculus notes, term 1", meta: "40 pages", price: "5 USDC" },
    { title: "Monthly budget template", meta: "Notion", price: "3 USDC" },
    { title: "Wedding photo pack", meta: "24 photos", price: "10 USDC" },
    { title: "Freelance contract", meta: "Word template", price: "4 USDC" },
    { title: "Swahili flashcards", meta: "300 cards", price: "2 USDC" },
  ],
  howTitle: "How it works",
  how: [
    {
      title: "Create a link",
      body: "Upload a file, paste some text or add a web address. Pick a price and how long one payment unlocks it.",
    },
    {
      title: "Share it anywhere",
      body: "WhatsApp, Instagram, email, your class group. Anyone with the link can pay and open it in seconds.",
    },
    {
      title: "Get paid",
      body: "Each sale lands in your earnings, held safely on Stellar. Withdraw to your wallet whenever you like.",
    },
  ],
  getPaid: [
    {
      title: "Keep 90% of every sale",
      body: "Paylight keeps 10%. Nobody can change that split, including us.",
    },
    {
      title: "No forms, no passwords",
      body: "A free Stellar wallet is your account, and it takes about two minutes to set up. On a phone, xBull works right in your browser.",
    },
    {
      title: "Paid in seconds",
      body: "Money arrives seconds after a buyer pays. Withdraw any time.",
    },
    {
      title: "Test mode first",
      body: "No real money moves yet. Try everything with free test funds.",
    },
  ],
  buyerTitle: "What your buyers see",
  buyerBody:
    "A clean page with your title, the price and one button. They pay with a Stellar wallet and the file opens straight away. AI agents can pay the same link too.",
  websiteTitle: "Put a paywall on your own website",
  websiteBody:
    "Keep your blog or site where it is. Paste one short snippet, and readers pay in a box on your page to read the rest.",
  websiteCta: "Paywall a page",
  websitePoints: [
    "Works on any site where you can paste a snippet",
    "Readers pay once and come back for as long as you choose",
    "Your own server can check payments, for content worth guarding",
  ],
  developersTitle: "Building something?",
  developersBody:
    "The same paid links work from code, and AI agents can buy from them on their own.",
  developersCta: "Paylight for developers",
  faqTitle: "Questions",
  faq: [
    {
      q: "What can I sell?",
      a: "Files up to 25 MB, a piece of text, or a link to a web page. Recipes, notes, templates, photos, music, guides: if you can share it, you can sell it.",
    },
    {
      q: "How do buyers pay?",
      a: "With a Stellar wallet. We recommend Freighter, a free browser extension. Buyers pay in USDC (digital dollars) or XLM (Stellar's own currency).",
    },
    {
      q: "My buyers don't have crypto. Can they still buy?",
      a: "Today buyers need a Stellar wallet with a little USDC or XLM in it. Setting one up takes a few minutes, and in test mode the funds are free. Paying by card isn't built yet; it's on our list.",
    },
    {
      q: "What do I need to start selling?",
      a: "A free Stellar wallet. On a computer, Freighter is a browser extension. On a phone, xBull works right in your browser. Your wallet is how you sign in, and it's where your earnings go.",
    },
    {
      q: "What does it cost?",
      a: "Nothing to start. Paylight keeps 10% of each sale, and we cover the network fees when you withdraw.",
    },
    {
      q: "When do I get my money?",
      a: "Sales arrive in seconds. Withdraw to your wallet from your dashboard whenever you like.",
    },
    {
      q: "What is test mode?",
      a: "Paylight runs on Stellar's test network for now, so no real money moves. It's the safe way to try everything before launch.",
    },
    {
      q: "Can buyers get a refund?",
      a: "Payments on Stellar are final, so there are no chargebacks. If a buyer has a problem, you can send their money back from your wallet.",
    },
    {
      q: "Can AI agents buy my things?",
      a: "Yes. The same link works for people and for AI agents, which pay automatically.",
    },
  ],
  finalTitle: "Your first sale is one link away.",
  finalCta: "Start selling",
};
