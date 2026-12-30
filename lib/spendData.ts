import type { Lang } from "./i18n";

export const INITIAL_FORTUNE = 962_000_000_000;

export interface SpendItem {
  id: string;
  price: number;
  emoji: string;
  image: string;
  name: Record<Lang, string>;
}

export const SPEND_ITEMS: SpendItem[] = [
  {
    id: "iphone",
    price: 1_500,
    emoji: "📱",
    image: "/images/items/iphone.jpg",
    name: {
      uz: "iPhone 16 Pro Max",
      kaa: "iPhone 16 Pro Max",
    },
  },
  {
    id: "gaming-pc",
    price: 6_500,
    emoji: "🖥️",
    image: "/images/items/pro%20gaming%20compyuter.jpg",
    name: {
      uz: "Pro Gaming Kompyuter",
      kaa: "Pro Gaming Kompyuter",
    },
  },
  {
    id: "tesla",
    price: 110_000,
    emoji: "⚡",
    image: "/images/items/tesla.jpg",
    name: {
      uz: "Tesla Model S Plaid",
      kaa: "Tesla Model S Plaid",
    },
  },
  {
    id: "watch",
    price: 125_000,
    emoji: "⌚",
    image: "/images/items/rolex.jpg",
    name: {
      uz: "Hashamatli Shveytsariya Soati",
      kaa: "Sánli Shveycariya Saatı",
    },
  },
  {
    id: "bmw",
    price: 155_000,
    emoji: "🚘",
    image: "/images/items/bmw.jpg",
    name: {
      uz: "BMW M5 Competition",
      kaa: "BMW M5 Competition",
    },
  },
  {
    id: "mercedes",
    price: 220_000,
    emoji: "🚙",
    image: "/images/items/mercedes.jpg",
    name: {
      uz: "Mercedes-AMG G63 (G-Wagon)",
      kaa: "Mercedes-AMG G63 (G-Wagon)",
    },
  },
  {
    id: "bodyguard",
    price: 500_000,
    emoji: "🕶️",
    image: "/images/items/bodyguard.jpg",
    name: {
      uz: "Shaxsiy Qo‘riqchilar Jamoasi",
      kaa: "Jeke Qorǵawshılar Toparı",
    },
  },
  {
    id: "ferrari",
    price: 625_000,
    emoji: "🏎️",
    image: "/images/items/ferrari.jpg",
    name: {
      uz: "Ferrari SF90 Stradale",
      kaa: "Ferrari SF90 Stradale",
    },
  },
  {
    id: "lamborghini",
    price: 750_000,
    emoji: "🐆",
    image: "/images/items/lamborghini.jpg",
    name: {
      uz: "Lamborghini Revuelto",
      kaa: "Lamborghini Revuelto",
    },
  },
  {
    id: "tony-stark",
    price: 4_500_000,
    emoji: "🦾",
    image: "/images/items/tony-stark.jpg",
    name: {
      uz: "Tony Stark Kostyumi",
      kaa: "Tony Stark Kostyumi",
    },
  },
  {
    id: "mansion",
    price: 25_000_000,
    emoji: "🏰",
    image: "/images/items/mansion.jpg",
    name: {
      uz: "Hashamatli Villa",
      kaa: "Sánli Villa",
    },
  },
  {
    id: "rocket",
    price: 67_000_000,
    emoji: "🚀",
    image: "/images/items/rocket.jpg",
    name: {
      uz: "Falcon 9 Kosmik Raketasi",
      kaa: "Falcon 9 Kosmos Raketası",
    },
  },
  {
    id: "jet",
    price: 78_000_000,
    emoji: "✈️",
    image: "/images/items/jet.jpg",
    name: {
      uz: "Shaxsiy Reaktiv Samolyot",
      kaa: "Jeke Reaktiv Samolyot",
    },
  },
  {
    id: "island",
    price: 160_000_000,
    emoji: "🏝️",
    image: "/images/items/island.jpg",
    name: {
      uz: "Shaxsiy Tropik Orol",
      kaa: "Jeke Tropikalıq Ataw",
    },
  },
  {
    id: "yacht",
    price: 350_000_000,
    emoji: "🛥️",
    image: "/images/items/yacht.jpg",
    name: {
      uz: "Superyaxta",
      kaa: "Superyaxta",
    },
  },
  {
    id: "skyscraper",
    price: 1_200_000_000,
    emoji: "🏙️",
    image: "/images/items/business%20centr.jpg",
    name: {
      uz: "Osmono‘par Biznes Markaz",
      kaa: "Kókke shıqqan Biznes Oray",
    },
  },
  {
    id: "cruise-ship",
    price: 1_800_000_000,
    emoji: "🚢",
    image: "/images/items/katta-kema.png",
    name: {
      uz: "Gigant Kruiz Layneri",
      kaa: "Gigant Kruiz Layneri",
    },
  },
  {
    id: "chelsea",
    price: 4_000_000_000,
    emoji: "⚽",
    image: "/images/items/chelsea.jpg",
    name: {
      uz: "Chelsea FC Futbol Klubi",
      kaa: "Chelsea FC Futbol Klubı",
    },
  },
  {
    id: "nba",
    price: 5_000_000_000,
    emoji: "🏀",
    image: "/images/items/nba.jpg",
    name: {
      uz: "NBA Basketbol Jamoasi",
      kaa: "NBA Basketbol Komandası",
    },
  },
  {
    id: "metro",
    price: 5_000_000_000,
    emoji: "🚇",
    image: "/images/items/city%20metro.jpg",
    name: {
      uz: "Shahar Metro Tarmog‘i",
      kaa: "Qala Metro Tarmaǵı",
    },
  },
  {
    id: "mars-mission",
    price: 10_000_000_000,
    emoji: "🪐",
    image: "/images/items/mars%20travel%20ticket.jpg",
    name: {
      uz: "Mars Missiyasi",
      kaa: "Mars Missiyası",
    },
  },
  {
    id: "studio",
    price: 15_000_000_000,
    emoji: "🎬",
    image: "/images/items/studio.jpg",
    name: {
      uz: "Hollywood Kino Studiyasi",
      kaa: "Hollywood Kino Studiyası",
    },
  },
  {
    id: "moon-base",
    price: 120_000_000_000,
    emoji: "🌕",
    image: "/images/items/moon%20travel%20ticket.jpg",
    name: {
      uz: "Oydagi Tadqiqot Bazasi",
      kaa: "Aydaǵı İzertlew Bazası",
    },
  },
];

export interface StockAsset {
  id: string;
  symbol: string;
  name: string;
  basePrice: number;
  defaultLot: number;
  emoji: string;
}

export const STOCK_ASSETS: StockAsset[] = [
  {
    id: "tsla",
    symbol: "TSLA",
    name: "Tesla",
    basePrice: 260,
    defaultLot: 1_000_000,
    emoji: "⚡",
  },
  {
    id: "aapl",
    symbol: "AAPL",
    name: "Apple",
    basePrice: 230,
    defaultLot: 1_000_000,
    emoji: "🍎",
  },
  {
    id: "spacex",
    symbol: "SPACEX",
    name: "SpaceX",
    basePrice: 185,
    defaultLot: 1_000_000,
    emoji: "🚀",
  },
  {
    id: "btc",
    symbol: "BTC",
    name: "Bitcoin",
    basePrice: 95_000,
    defaultLot: 10_000,
    emoji: "₿",
  },
];

export function formatUSD(amount: number): string {
  const rounded = Math.round(amount);
  return "$" + rounded.toLocaleString("en-US");
}

export function formatCompactUSD(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";
  if (abs >= 1_000_000_000_000) {
    return `${sign}$${(abs / 1_000_000_000_000).toFixed(2)}T`;
  }
  if (abs >= 1_000_000_000) {
    return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
  }
  if (abs >= 1_000_000) {
    return `${sign}$${(abs / 1_000_000).toFixed(1)}M`;
  }
  if (abs >= 1_000) {
    return `${sign}$${(abs / 1_000).toFixed(1)}K`;
  }
  return `${sign}$${Math.round(abs).toLocaleString("en-US")}`;
}
