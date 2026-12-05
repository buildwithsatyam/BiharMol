import type { LanguageMode } from "@/types/molbhaav";

export function t(
  lang: LanguageMode,
  copy: { hi: string; en: string; hinglish: string }
): string {
  if (lang === "hindi") return copy.hi;
  if (lang === "english") return copy.en;
  return copy.hinglish;
}

export const UI_COPY = {
  tagline: {
    hi: "बिहार के छोटे किसानों का ग्रुप सेलिंग मंच",
    en: "Bihar's group-selling platform for small farmers",
    hinglish: "Bihar ke chhote kisanon ka group-selling platform",
  },
  heroTitleA: {
    hi: "साथ बेचें,",
    en: "Sell Together,",
    hinglish: "Saath Bechein,",
  },
  heroTitleB: {
    hi: "बेहतर दाम पाएं",
    en: "Get Better Price",
    hinglish: "Behtar Daam Paayein",
  },
  heroSub: {
    hi: "बड़े खरीदार का सही रेट, वेरिफाइड क्वालिटी और सीधा बैंक पेमेंट — किसान से ₹0 फीस।",
    en: "Direct big-buyer rates, verified quality, and instant bank payout — ₹0 fee for farmers.",
    hinglish: "Bade buyer ka sahi rate, verified quality aur seedha bank payment — Kisan se ₹0 fee.",
  },
  joinGroupBtn: {
    hi: "ग्रुप से जुड़ें",
    en: "Join a Group",
    hinglish: "Group Mein Judo",
  },
  signInTitle: {
    hi: "बिहारमोल में आपका स्वागत है",
    en: "Welcome to BiharMol",
    hinglish: "BiharMol Mein Aapka Swagat Hai",
  },
  signInSub: {
    hi: "आगे बढ़ने के लिए अपनी भूमिका चुनें (किसान या खरीदार)",
    en: "Choose how you want to sign in",
    hinglish: "Aage badhne ke liye apna panel chunein",
  },
  farmerLoginTitle: {
    hi: "किसान साइन-इन (Farmer)",
    en: "Farmer Sign In",
    hinglish: "Kisan Sign In (Farmer)",
  },
  buyerLoginTitle: {
    hi: "खरीदार साइन-इन (Buyer)",
    en: "Buyer Sign In",
    hinglish: "Buyer Sign In (Kharidar)",
  },
  adminFooterLink: {
    hi: "एडमिन के रूप में साइन-इन करें",
    en: "Sign in as Admin",
    hinglish: "As an Admin Sign In",
  },
};
