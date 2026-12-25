const REDACTED = "[REDACTED]";

// Each rule has a name for reporting, a pattern, and optionally a capture group
// that marks only the secret value, so surrounding context like "API_KEY=" stays visible.
const RULES = [
  {
    name: "private-key-block",
    pattern: /-----BEGIN ((?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY(?: BLOCK)?)-----[\s\S]*?-----END \1-----/g,
  },
  {
    name: "aws-access-key-id",
    pattern: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g,
  },
  {
    name: "github-token",
    pattern: /\bgh[pousr]_[A-Za-z0-9]{36,}\b/g,
  },
  {
    name: "slack-token",
    pattern: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g,
  },
  {
    name: "google-api-key",
    pattern: /\bAIza[0-9A-Za-z_-]{35}\b/g,
  },
  {
    name: "stripe-live-key",
    pattern: /\b(?:sk|rk)_live_[0-9A-Za-z]{16,}\b/g,
  },
  {
    name: "assigned-secret",
    // Matches lines like: API_KEY = "abc123", password: 'hunter2', secret=xyz
    // Captures only the quoted or bare value, keeping the key name visible.
    pattern: /((?:api[_-]?key|secret|token|password|passwd|pwd|auth[_-]?token|access[_-]?key)["']?\s*[:=]\s*["']?)([^\s"',;]{8,})/gi,
    group: 2,
  },
];

export function redact(content) {
  let result = content;
  let count = 0;

  for (const rule of RULES) {
    result = result.replace(rule.pattern, (...args) => {
      count++;
      if (rule.group) {
        // args: full match, then capture groups, then offset, then input string
        const groups = args.slice(1, -2);
        const full = args[0];
        const secret = groups[rule.group - 1];
        return full.replace(secret, REDACTED);
      }
      return REDACTED;
    });
  }

  return { content: result, count };
}