export interface PhoneDetectionResult {
  detected: boolean;
  reason: string;
  matchedPattern?: string;
}

const INDIAN_MOBILE_REGEX = /(?:\+?91[\s.-]*)?(?:0[\s.-]*)?([6-9](?:[\s._-]*\d){9})\b/;
const TEN_DIGITS_CONTINUOUS = /\b\d{10,12}\b/;

const NUMBER_WORDS: Record<string, string> = {
  zero: "0",
  shunya: "0",
  one: "1",
  ek: "1",
  two: "2",
  do: "2",
  three: "3",
  teen: "3",
  four: "4",
  char: "4",
  chaar: "4",
  five: "5",
  paanch: "5",
  panch: "5",
  six: "6",
  chhe: "6",
  che: "6",
  seven: "7",
  saat: "7",
  eight: "8",
  aath: "8",
  ath: "8",
  nine: "9",
  nau: "9",
  no: "9",
};

/**
 * Detects phone numbers or contact-sharing attempts in chat messages.
 * Checks standard Indian mobile patterns, spaced digits, and spoken Hindi/English digit sequences.
 */
export function detectPhoneNumberInText(input: string): PhoneDetectionResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { detected: false, reason: "" };
  }

  const mobileMatch = trimmed.match(INDIAN_MOBILE_REGEX);
  if (mobileMatch) {
    return {
      detected: true,
      reason: "Phone number detected (mobile pattern). Direct contact sharing is blocked to prevent bypass.",
      matchedPattern: mobileMatch[0],
    };
  }

  const continuousDigits = trimmed.match(TEN_DIGITS_CONTINUOUS);
  if (continuousDigits) {
    return {
      detected: true,
      reason: "10+ digit number detected. If this was a quantity typo, Admin can review and unblock.",
      matchedPattern: continuousDigits[0],
    };
  }

  // Check for obfuscated spoken digits (e.g., "nine eight seven six five four three two one zero")
  const tokens = trimmed
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  let consecutiveDigitTokens = 0;
  let maxConsecutive = 0;
  for (const token of tokens) {
    if (token in NUMBER_WORDS || /^\d$/.test(token)) {
      consecutiveDigitTokens += 1;
      if (consecutiveDigitTokens > maxConsecutive) {
        maxConsecutive = consecutiveDigitTokens;
      }
    } else {
      consecutiveDigitTokens = 0;
    }
  }

  if (maxConsecutive >= 7) {
    return {
      detected: true,
      reason: "Spoken or obfuscated phone number sequence detected in message.",
      matchedPattern: `${maxConsecutive} digit words`,
    };
  }

  return { detected: false, reason: "" };
}
