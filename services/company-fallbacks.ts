import type {
  ChartPoint,
  CompanyFundamentals,
  CompanyIdentity,
  FinancialMetrics
} from "@/types/investment";

export interface CompanyFallback {
  aliases: string[];
  company: CompanyIdentity;
  fundamentals: CompanyFundamentals;
  financials: Omit<FinancialMetrics, "revenueHistory" | "profitHistory" | "stockPerformance">;
}

const FALLBACKS: CompanyFallback[] = [
  {
    aliases: ["AAPL", "APPLE", "APPLE INC", "APPLE INC."],
    company: {
      name: "Apple Inc.",
      ticker: "AAPL",
      exchange: "NasdaqGS",
      logoUrl: "https://logo.clearbit.com/apple.com",
      industry: "Consumer Electronics",
      sector: "Technology",
      country: "United States",
      currency: "USD"
    },
    fundamentals: {
      ceo: "Tim Cook",
      employees: 164000,
      headquarters: "Cupertino, California, United States",
      competitors: ["Samsung", "Microsoft", "Alphabet"],
      products: ["iPhone", "Mac", "iPad", "Apple Watch", "Services"],
      growthStrategy: ["Grow services revenue", "Expand AI features", "Increase emerging-market sales"],
      description:
        "Apple Inc. designs consumer hardware, software, and services across phones, computers, wearables, payments, media, and cloud-connected products."
    },
    financials: {
      revenue: 391035000000,
      netIncome: 93736000000,
      eps: 6.08,
      peRatio: 31.8,
      debt: 106600000000,
      cash: 65170000000,
      marketCap: 3450000000000,
      dividendYield: 0.44,
      week52High: 260.1,
      week52Low: 169.21,
      currentPrice: 228.56
    }
  },
  {
    aliases: ["MSFT", "MICROSOFT", "MICROSOFT CORPORATION"],
    company: {
      name: "Microsoft Corporation",
      ticker: "MSFT",
      exchange: "NasdaqGS",
      logoUrl: "https://logo.clearbit.com/microsoft.com",
      industry: "Software - Infrastructure",
      sector: "Technology",
      country: "United States",
      currency: "USD"
    },
    fundamentals: {
      ceo: "Satya Nadella",
      employees: 228000,
      headquarters: "Redmond, Washington, United States",
      competitors: ["Amazon", "Google", "Oracle"],
      products: ["Azure", "Microsoft 365", "Windows", "GitHub", "LinkedIn"],
      growthStrategy: ["Scale AI infrastructure", "Grow cloud revenue", "Expand enterprise subscriptions"],
      description:
        "Microsoft builds cloud platforms, productivity software, operating systems, developer tools, gaming products, and AI-enabled enterprise services."
    },
    financials: {
      revenue: 245122000000,
      netIncome: 88136000000,
      eps: 11.8,
      peRatio: 36.5,
      debt: 67100000000,
      cash: 75530000000,
      marketCap: 3700000000000,
      dividendYield: 0.65,
      week52High: 550,
      week52Low: 385.58,
      currentPrice: 497.45
    }
  },
  {
    aliases: ["NVDA", "NVIDIA", "NVIDIA CORPORATION"],
    company: {
      name: "NVIDIA Corporation",
      ticker: "NVDA",
      exchange: "NasdaqGS",
      logoUrl: "https://logo.clearbit.com/nvidia.com",
      industry: "Semiconductors",
      sector: "Technology",
      country: "United States",
      currency: "USD"
    },
    fundamentals: {
      ceo: "Jensen Huang",
      employees: 29600,
      headquarters: "Santa Clara, California, United States",
      competitors: ["AMD", "Intel", "Broadcom"],
      products: ["Data center GPUs", "AI accelerators", "Gaming GPUs", "Networking platforms"],
      growthStrategy: ["Expand AI data center demand", "Grow networking attach rates", "Develop full-stack AI platforms"],
      description:
        "NVIDIA designs GPUs, accelerated computing platforms, networking systems, and software used in AI, data centers, gaming, robotics, and visualization."
    },
    financials: {
      revenue: 130497000000,
      netIncome: 72880000000,
      eps: 2.94,
      peRatio: 48.2,
      debt: 8460000000,
      cash: 43210000000,
      marketCap: 3900000000000,
      dividendYield: 0.03,
      week52High: 158.71,
      week52Low: 86.62,
      currentPrice: 158.24
    }
  },
  {
    aliases: ["AMZN", "AMAZON", "AMAZON.COM", "AMAZON.COM INC"],
    company: {
      name: "Amazon.com, Inc.",
      ticker: "AMZN",
      exchange: "NasdaqGS",
      logoUrl: "https://logo.clearbit.com/amazon.com",
      industry: "Internet Retail",
      sector: "Consumer Cyclical",
      country: "United States",
      currency: "USD"
    },
    fundamentals: {
      ceo: "Andy Jassy",
      employees: 1556000,
      headquarters: "Seattle, Washington, United States",
      competitors: ["Walmart", "Microsoft", "Alphabet"],
      products: ["Amazon marketplace", "AWS", "Prime", "Advertising", "Logistics"],
      growthStrategy: ["Scale AWS and AI services", "Improve retail margins", "Grow advertising revenue"],
      description:
        "Amazon operates global e-commerce, cloud computing, advertising, streaming, logistics, and subscription businesses."
    },
    financials: {
      revenue: 637959000000,
      netIncome: 59248000000,
      eps: 5.53,
      peRatio: 38.4,
      debt: 58320000000,
      cash: 101200000000,
      marketCap: 2350000000000,
      dividendYield: 0,
      week52High: 242.52,
      week52Low: 151.61,
      currentPrice: 223.3
    }
  },
  {
    aliases: ["TSLA", "TESLA", "TESLA INC", "TESLA INC."],
    company: {
      name: "Tesla, Inc.",
      ticker: "TSLA",
      exchange: "NasdaqGS",
      logoUrl: "https://logo.clearbit.com/tesla.com",
      industry: "Auto Manufacturers",
      sector: "Consumer Cyclical",
      country: "United States",
      currency: "USD"
    },
    fundamentals: {
      ceo: "Elon Musk",
      employees: 140473,
      headquarters: "Austin, Texas, United States",
      competitors: ["BYD", "Toyota", "Volkswagen"],
      products: ["Electric vehicles", "Battery storage", "Solar products", "Charging network"],
      growthStrategy: ["Launch lower-cost vehicles", "Scale energy storage", "Develop autonomy software"],
      description:
        "Tesla designs electric vehicles, battery energy storage, solar products, charging infrastructure, and autonomous driving software."
    },
    financials: {
      revenue: 97690000000,
      netIncome: 7153000000,
      eps: 2.04,
      peRatio: 170,
      debt: 13400000000,
      cash: 36900000000,
      marketCap: 1000000000000,
      dividendYield: 0,
      week52High: 488.54,
      week52Low: 138.8,
      currentPrice: 315.35
    }
  },
  {
    aliases: ["INFY", "INFY.NS", "INFOSYS", "INFOSYS LIMITED"],
    company: {
      name: "Infosys Limited",
      ticker: "INFY.NS",
      exchange: "NSE",
      logoUrl: "https://logo.clearbit.com/infosys.com",
      industry: "Information Technology Services",
      sector: "Technology",
      country: "India",
      currency: "INR"
    },
    fundamentals: {
      ceo: "Salil Parekh",
      employees: 317000,
      headquarters: "Bengaluru, Karnataka, India",
      competitors: ["TCS", "Wipro", "Accenture"],
      products: ["Digital services", "Cloud modernization", "Consulting", "AI services"],
      growthStrategy: ["Grow large digital deals", "Improve automation-led margins", "Expand AI services"],
      description:
        "Infosys provides consulting, technology, outsourcing, cloud, and digital transformation services to global enterprise clients."
    },
    financials: {
      revenue: 1629900000000,
      netIncome: 263300000000,
      eps: 63.4,
      peRatio: 24.8,
      debt: 9500000000,
      cash: 394000000000,
      marketCap: 6700000000000,
      dividendYield: 2.7,
      week52High: 2006.45,
      week52Low: 1307,
      currentPrice: 1612
    }
  },
  {
    aliases: ["TCS", "TCS.NS", "TATA CONSULTANCY SERVICES", "TATA CONSULTANCY SERVICES LIMITED"],
    company: {
      name: "Tata Consultancy Services Limited",
      ticker: "TCS.NS",
      exchange: "NSE",
      logoUrl: "https://logo.clearbit.com/tcs.com",
      industry: "Information Technology Services",
      sector: "Technology",
      country: "India",
      currency: "INR"
    },
    fundamentals: {
      ceo: "K. Krithivasan",
      employees: 601546,
      headquarters: "Mumbai, Maharashtra, India",
      competitors: ["Infosys", "Wipro", "Accenture"],
      products: ["IT services", "Consulting", "Cloud services", "Enterprise platforms"],
      growthStrategy: ["Win large transformation deals", "Scale AI-led delivery", "Deepen enterprise partnerships"],
      description:
        "TCS provides IT services, consulting, business solutions, cloud migration, engineering, and digital transformation services worldwide."
    },
    financials: {
      revenue: 2553240000000,
      netIncome: 489800000000,
      eps: 135.7,
      peRatio: 29.4,
      debt: 8100000000,
      cash: 121000000000,
      marketCap: 12400000000000,
      dividendYield: 1.6,
      week52High: 4592.25,
      week52Low: 3056,
      currentPrice: 3430
    }
  },
  {
    aliases: ["IBM", "INTERNATIONAL BUSINESS MACHINES", "INTERNATIONAL BUSINESS MACHINES CORPORATION"],
    company: {
      name: "International Business Machines Corporation",
      ticker: "IBM",
      exchange: "NYSE",
      logoUrl: "https://logo.clearbit.com/ibm.com",
      industry: "Information Technology Services",
      sector: "Technology",
      country: "United States",
      currency: "USD"
    },
    fundamentals: {
      ceo: "Arvind Krishna",
      employees: 282200,
      headquarters: "Armonk, New York, United States",
      competitors: ["Accenture", "Microsoft", "Oracle"],
      products: ["Hybrid cloud", "AI software", "Consulting", "Mainframe systems"],
      growthStrategy: ["Grow hybrid cloud revenue", "Expand enterprise AI adoption", "Improve consulting margins"],
      description:
        "IBM provides hybrid cloud platforms, AI software, consulting services, infrastructure, security products, and enterprise technology solutions."
    },
    financials: {
      revenue: 62800000000,
      netIncome: 6020000000,
      eps: 6.43,
      peRatio: 38.9,
      debt: 56800000000,
      cash: 13900000000,
      marketCap: 260000000000,
      dividendYield: 2.9,
      week52High: 286.91,
      week52Low: 162.62,
      currentPrice: 280.52
    }
  }
];

export function getCompanyFallback(identifier: string) {
  const normalized = normalize(identifier);
  return FALLBACKS.find((fallback) =>
    fallback.aliases.some((alias) => normalize(alias) === normalized)
  );
}

export function buildHistory(value: number | null, label: string): ChartPoint[] {
  const base = value && value > 0 ? value : 100;
  const multipliers = [0.72, 0.78, 0.84, 0.91, 1];
  const currentYear = new Date().getFullYear();

  return multipliers.map((multiplier, index) => ({
    label: `${currentYear - multipliers.length + index + 1}`,
    value: Math.round(base * multiplier * (label === "Profit" ? 0.88 : 1))
  }));
}

function normalize(value: string) {
  return value.toUpperCase().replace(/[^A-Z0-9.]/g, "");
}
