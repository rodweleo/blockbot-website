// Copy for /app/developers (API keys). This page is for developers, so it may
// name the command line; it stays plain and sentence case.

export const API_KEYS_COPY = {
  title: "Developers",
  lead: "Sell and check sales from your own code or the command line. An API key works like your wallet sign-in, so keep it secret.",
  keysTitle: "API keys",
  nameLabel: "Name",
  namePlaceholder: "e.g. My blog",
  create: "Create key",
  missingName: "Give the key a name to continue.",
  newTitle: "Your new key",
  newBody:
    "Copy it now and keep it somewhere safe. You won't see it again. If it leaks, revoke it here.",
  copy: "Copy key",
  copied: "Copied",
  done: "I've saved it",
  empty: "No keys yet. Make one for each place you use it, so you can revoke one without the others.",
  created: "Created",
  lastUsed: "last used",
  neverUsed: "never used",
  revoke: "Revoke",
  revokeConfirm: "Revoke this key? Anything using it stops working at once.",
  keep: "Keep",
  limits:
    "Keys can create links and read sales and earnings. Only your wallet can make or revoke keys.",
  cliTitle: "From the command line",
  cliSteps: [
    "npm install -g paylight",
    "paylight login --service SERVICE_URL",
    "paylight sell notes.pdf --price 2",
  ],
  docs: "Read the API guide",
};
