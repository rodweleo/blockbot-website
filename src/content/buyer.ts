// Copy for buyers: /wallet, /approve/[id] and /connect. Plain words,
// sentence case, honest that this is test money. copyRules.test.ts checks it.

export const BUYER_COPY = {
  testMode:
    "Test mode: this wallet holds test USDC, which has no real value. No real money moves.",
  off: "Paying from a Paylight wallet isn't switched on here yet.",
  sessionEnded: "Your sign-in ended. Sign in again to continue.",
  genericError: "Something went wrong. Try again.",
  loading: "Loading…",

  signIn: {
    title: "Sign in with your email",
    lead: "We'll email you a 6-digit code. There's no password.",
    emailLabel: "Email",
    emailPlaceholder: "you@example.com",
    send: "Email me a code",
    sending: "Sending…",
    codeLabel: "6-digit code",
    codeSent: (email: string) =>
      `We sent a code to ${email}. It works for 10 minutes.`,
    verify: "Sign in",
    verifying: "Checking…",
    resend: "Send a new code",
    resent: "We sent a new code.",
    otherEmail: "Use a different email",
    invalidEmail: "Enter an email address, like you@example.com.",
    invalidCode: "Enter the 6 digits from the email.",
    signedInAs: (email: string) => `Signed in as ${email}`,
    signOut: "Sign out",
  },

  wallet: {
    title: "Your wallet",
    lead: "Pay Paylight stores from your AI chat. Your AI can ask to buy something, but only you can approve it, with your PIN.",
    create: {
      title: "Create your wallet",
      body: "Circle, our wallet partner, keeps it safe. In Circle's window you'll set a 6-digit PIN and answer a few recovery questions. Paylight never sees your PIN.",
      cta: "Create my wallet",
      opening: "Opening Circle's window…",
    },
    settingUp: "Setting up your wallet. This takes a few seconds…",
    settingUpSlow:
      "Still setting up. Keep this page open; it updates on its own.",
    ready: "Your wallet is ready.",
    unavailable: "We couldn't load your wallet. Refresh the page to try again.",
    addressLabel: "Your wallet address",
    copy: "Copy address",
    copied: "Address copied",
    viewAddress: "View on the Arc explorer",
    balanceLabel: "Balance",
    balance: (usdc: string) => `${usdc} USDC`,
    balanceNote: "Test USDC, no real value.",
    refresh: "Refresh balance",
    fundTitle: "Add test USDC",
    fundBody:
      "Circle gives out free test USDC. On Circle's page, choose Arc, paste your wallet address and send. It arrives in about a minute.",
    fundCta: "Get test USDC",
    opensNewTab: "(opens in a new tab)",
  },

  limits: {
    title: "Spending limits",
    lead: "Your AI can't ask for more than this, and you still approve every purchase.",
    perPurchase: "Most per purchase",
    perDay: "Most per day",
    unit: "USDC",
    today: (spent: string, left: string) =>
      `Spent today: ${spent} USDC. Left today: ${left} USDC.`,
    save: "Save limits",
    saving: "Saving…",
    saved: "Limits saved.",
    invalid: "Enter an amount above zero with at most 2 decimals, like 5 or 2.50.",
    tooHigh: (max: string) => `In test mode the most you can set is ${max} USDC.`,
  },

  purchases: {
    title: "Purchases",
    empty:
      "No purchases yet. When your AI finds something, it sends you a link to approve.",
    status: {
      pending: "Waiting for you",
      signing: "Paying",
      paid: "Paid",
      refused: "Not bought",
      expired: "Expired",
      failed: "Didn't go through",
    } as Record<string, string>,
    open: "Review",
    openLabel: (title: string) => `Review ${title}`,
    viewTx: "View transaction",
    from: (store: string) => `from ${store}`,
  },

  connections: {
    title: "Connected apps",
    lead: "AI apps you've let find products and ask you to approve purchases.",
    empty:
      "No apps connected yet. Add Paylight in Claude or ChatGPT to connect one.",
    connected: (date: string) => `Connected ${date}`,
    lastUsed: (date: string) => `last used ${date}`,
    notUsed: "not used yet",
    disconnect: "Disconnect",
    disconnecting: "Disconnecting…",
    disconnectLabel: (name: string) => `Disconnect ${name}`,
    disconnected: (name: string) =>
      `${name} is disconnected. It can't ask you to buy anything now.`,
  },

  approve: {
    title: "Approve this purchase",
    signInLead:
      "Sign in with the email you used to connect your AI app. We'll email you a 6-digit code.",
    tryAgain: "Try again",
    loading: "Loading the purchase…",
    askedBy: (name: string) => `${name} asked to buy this for you.`,
    askedByUnknown: "Your AI asked to buy this for you.",
    fromOrder:
      "These details come from Paylight's order, not from your AI chat. The item's name is written by the store.",
    store: "Store",
    item: "Item",
    quantity: (n: number) => `Quantity: ${n}`,
    amount: "Amount",
    network: "Network",
    timeLeft: "Time left",
    limitLeft: "Left of today's limit",
    perPurchase: "Your limit per purchase",
    approve: "Approve and pay",
    dontBuy: "Don't buy",
    pinNote:
      "Circle's window opens next. Enter your PIN there to pay. No money moves until you do.",
    steps: {
      starting: "Getting the payment ready…",
      pin: "Enter your PIN in Circle's window to pay.",
      finishing: "Paying the store…",
      refusing: "Cancelling…",
    },
    paid: {
      title: "Paid",
      body: (amount: string, store: string) =>
        `You paid ${amount} USDC to ${store}.`,
      tx: "View transaction",
      back: "Go back to your AI chat. It can now get what you bought.",
    },
    refused: {
      title: "Not bought",
      body: "Nothing was paid. You can close this page and go back to your AI chat.",
    },
    expired: {
      title: "This purchase has expired",
      body: "Nothing was paid. Ask your AI to try again if you still want it.",
    },
    failed: {
      title: "The payment didn't go through",
      body: "Ask your AI to try again, or check your balance on your wallet page.",
    },
    /** The service's reason codes, in plain words. Unknown codes use failed.body. */
    failedReasons: {
      order_expired:
        "The store's hold on this item ran out before the payment. Ask your AI to order it again.",
      order_already_paid: "This order was already paid. Check your purchases on your wallet page.",
      payment_expired: "The payment took too long and ran out. Ask your AI to try again.",
      insufficient_funds:
        "Your wallet doesn't have enough test USDC. Add some on your wallet page, then ask your AI to try again.",
    },
    stillConfirming:
      "Your payment was sent and is still being confirmed. Check your purchases on your wallet page in a minute. You won't be charged twice.",
    signing: {
      title: "Payment in progress",
      body: "This payment was started already. If you closed Circle's window without paying, you can try again.",
    },
    overLimit: {
      title: "This is over your spending limit",
      body: "Raise your limit on your wallet page if you want to buy it, then come back here.",
      cta: "Change my limits",
    },
    notFound: {
      title: "We can't find this purchase",
      body: "It may belong to a different account. Sign in with the email you used when you connected your AI app.",
      cta: "Sign in with a different email",
    },
    noWallet: {
      title: "You need a wallet first",
      body: "Create your wallet and add test USDC, then come back to this page.",
      cta: "Go to my wallet",
    },
    walletLink: "Go to my wallet",
    left: (text: string) => `${text} left`,
    nothingLeft: "No time left",
  },

  connect: {
    pageTitle: "Connect an AI app",
    signInLead:
      "Sign in to Paylight first. We'll email you a 6-digit code. Use the same email each time.",
    title: (name: string) => `Connect ${name}`,
    body: (name: string) =>
      `Let ${name} find products and ask you to approve purchases. It can't spend without your approval.`,
    returnTo: (host: string) => `After you answer, you go back to ${host}.`,
    allow: "Allow",
    deny: "Don't allow",
    working: "One moment…",
    redirecting: "Taking you back…",
    loading: "Loading the request…",
    missing: {
      title: "This connect link is incomplete",
      body: "Start again from your AI app.",
    },
    expired: {
      title: "This connect link has expired",
      body: "Start again from your AI app. Links last a few minutes.",
    },
    badRedirect:
      "We couldn't send you back to the app. Start again from your AI app.",
  },

  /** Problems in Circle's wallet window (see lib/circleWallet.ts). */
  circle: {
    cancelled: "You closed Circle's window before finishing. Nothing changed.",
    pin_locked:
      "Your PIN is locked after too many wrong tries. Wait a while, then try again.",
    wrong_pin: "That PIN or answer didn't match. Try again.",
    expired: "This took too long and timed out. Try again.",
    network: "Circle couldn't be reached. Check your connection and try again.",
    window: "Circle's window couldn't open. Refresh the page and try again.",
    failed: "Circle couldn't finish this step. Try again.",
  },
};
