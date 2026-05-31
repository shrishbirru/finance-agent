import type { Category, CategorizedTransaction, RawTransaction } from "../types";

interface Rule {
  category: Category;
  keywords: string[];
}

// Ordered rules — first match wins. Keywords are matched against merchant + description.
const RULES: Rule[] = [
  { category: "Income", keywords: ["payroll", "salary deposit", "deposit", "refund"] },
  { category: "Housing", keywords: ["apartments", "rent", "greystar", "mortgage", "landlord"] },
  {
    category: "Utilities",
    keywords: ["gas & electric", "pg&e", "electric", "water", "xfinity", "comcast", "internet", "t-mobile", "phone plan", "verizon"],
  },
  {
    category: "Subscriptions",
    keywords: ["netflix", "spotify", "icloud", "planet fitness", "gym", "subscription", "membership", "prime"],
  },
  {
    category: "Groceries",
    keywords: ["whole foods", "trader joe", "costco", "grocery", "safeway", "kroger"],
  },
  {
    category: "Dining",
    keywords: ["starbucks", "chipotle", "sweetgreen", "uber eats", "bistro", "restaurant", "coffee", "lunch", "dinner", "doordash"],
  },
  {
    category: "Transportation",
    keywords: ["uber", "lyft", "shell", "fuel", "parking", "chevron", "gas station", "transit"],
  },
  {
    category: "Travel",
    keywords: ["air lines", "airlines", "delta", "united", "hotel", "airbnb", "marriott", "flights"],
  },
  {
    category: "Health",
    keywords: ["cvs", "pharmacy", "walgreens", "clinic", "dental", "doctor", "health"],
  },
  {
    category: "Entertainment",
    keywords: ["amc", "theatres", "steam", "cinema", "concert", "game", "movie"],
  },
  {
    category: "Shopping",
    keywords: ["amazon", "target", "best buy", "nike", "apple store", "pottery barn", "store", "macbook", "electronics", "apparel"],
  },
];

function classify(text: string): { category: Category; confidence: number } {
  const haystack = text.toLowerCase();
  for (const rule of RULES) {
    for (const kw of rule.keywords) {
      if (haystack.includes(kw)) {
        // Longer, more specific keywords get higher confidence.
        const confidence = Math.min(0.99, 0.8 + kw.length / 60);
        return { category: rule.category, confidence };
      }
    }
  }
  return { category: "Other", confidence: 0.4 };
}

export function categorizeTransactions(
  transactions: RawTransaction[]
): CategorizedTransaction[] {
  return transactions.map((t) => {
    const { category, confidence } = classify(`${t.merchant} ${t.description}`);
    // Income is detected by sign too: negative amounts are inflows.
    const resolved: Category = t.amount < 0 ? "Income" : category;
    return { ...t, category: resolved, confidence };
  });
}
