// Browser stand-in for the `jsonwebtoken` package. Circle's wallet library
// imports jsonwebtoken but only calls decode() (to read a social-login
// token's nonce), and the real package needs Node's crypto. next.config.ts
// points browser builds here. decode() never checks a signature, just like
// the real one.

function base64UrlToText(part) {
  const b64 = part.replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64 + "===".slice((b64.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function decode(token, options) {
  try {
    const parts = String(token).split(".");
    if (parts.length < 2) return null;
    const payload = JSON.parse(base64UrlToText(parts[1]));
    if (options && options.complete) {
      return {
        header: JSON.parse(base64UrlToText(parts[0])),
        payload,
        signature: parts[2],
      };
    }
    return payload;
  } catch {
    return null;
  }
}

exports.decode = decode;
