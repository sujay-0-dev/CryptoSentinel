// API Configuration
const API_CONFIG = {
  // CoinGecko API - No API key required (Free)
  COINGECKO_BASE_URL: "https://api.coingecko.com/api/v3",

  // CryptoPanic API - Requires free API key
  // Get your free API key from: https://cryptopanic.com/developers/api/
  CRYPTOPANIC_API_KEY: "YOUR_CRYPTOPANIC_API_KEY_HERE", // Replace with your actual API key
  CRYPTOPANIC_BASE_URL: "https://cryptopanic.com/api/developer/v2",

  // Default cryptocurrencies to display
  DEFAULT_CRYPTOS: ["bitcoin", "ethereum", "cardano", "polkadot", "chainlink", "litecoin"],

  // News settings
  NEWS_LIMIT: 12,

  // Chart settings
  CHART_DAYS: 7,
}

// API Key Instructions:
// 1. CoinGecko API: No API key needed - it's completely free!
// 2. CryptoPanic API:
//    - Go to https://cryptopanic.com/developers/api/
//    - Sign up for a free account
//    - Get your API key from the dashboard
//    - Replace 'YOUR_CRYPTOPANIC_API_KEY_HERE' above with your actual key
