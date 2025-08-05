
class CryptoSentinel {
  constructor() {
    this.sentimentAnalyzer = new SentimentAnalyzer()
    this.chart = null
    this.sentimentCounts = { positive: 0, neutral: 0, negative: 0 }
    this.currentCurrency = "usd"
    this.currentChartPeriod = 7
    this.achievements = []
    this.init()
  }

  init() {
    this.setupEventListeners()
    this.loadDefaultData()
    this.startAutoRefresh()
    this.updateLastUpdateTime()
    this.initializeMarketOverview()
  }

  setupEventListeners() {
    const searchBtn = document.getElementById("searchBtn")
    const searchInput = document.getElementById("cryptoSearch")
    const currencySelect = document.getElementById("currencySelect")

    // Search functionality
    searchBtn.addEventListener("click", () => this.searchCrypto())
    searchInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") this.searchCrypto()
    })

    // Currency change
    currencySelect.addEventListener("change", (e) => {
      this.currentCurrency = e.target.value
      this.loadDefaultData()
    })

    // Toggle buttons for gainers/losers
    document.querySelectorAll(".toggle-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        document.querySelectorAll(".toggle-btn").forEach((b) => b.classList.remove("active"))
        e.target.classList.add("active")
        const type = e.target.dataset.type
        this.loadGainersLosers(type)
      })
    })

    // Chart period buttons
    document.querySelectorAll(".chart-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        document.querySelectorAll(".chart-btn").forEach((b) => b.classList.remove("active"))
        e.target.classList.add("active")
        this.currentChartPeriod = Number.parseInt(e.target.dataset.period)
        this.loadPriceChart("bitcoin")
      })
    })

    // View controls
    document.querySelectorAll(".view-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        document.querySelectorAll(".view-btn").forEach((b) => b.classList.remove("active"))
        e.target.classList.add("active")
        const view = e.target.dataset.view
        this.toggleView(view)
      })
    })
  }

  async loadDefaultData() {
    await Promise.all([
      this.loadCryptoPrices(),
      this.loadCryptoNews(),
      this.loadPriceChart("bitcoin"),
      this.loadGainersLosers("gainers"),
      this.updateMarketOverview(),
    ])
  }

  async initializeMarketOverview() {
    // Initialize Fear & Greed Index (simulated)
    const fearGreedValue = Math.floor(Math.random() * 100)
    this.updateFearGreedMeter(fearGreedValue)

    // Initialize BTC Dominance
    const btcDominance = 45.2 + (Math.random() - 0.5) * 5
    this.updateBTCDominance(btcDominance)
  }

  updateFearGreedMeter(value) {
    const meter = document.getElementById("fearGreedFill")
    const valueEl = document.getElementById("fearGreedValue")
    const labelEl = document.getElementById("fearGreedLabel")

    if (meter && valueEl && labelEl) {
      valueEl.textContent = value

      let label, color
      if (value < 25) {
        label = "Extreme Fear"
        color = "#ef4444"
      } else if (value < 45) {
        label = "Fear"
        color = "#f59e0b"
      } else if (value < 55) {
        label = "Neutral"
        color = "#6b7280"
      } else if (value < 75) {
        label = "Greed"
        color = "#10b981"
      } else {
        label = "Extreme Greed"
        color = "#059669"
      }

      labelEl.textContent = label
      labelEl.style.color = color
    }
  }

  updateBTCDominance(percentage) {
    const fill = document.getElementById("btcDominanceFill")
    const value = document.getElementById("btcDominanceValue")

    if (fill && value) {
      fill.style.width = `${percentage}%`
      value.textContent = `${percentage.toFixed(1)}%`
    }
  }

  async updateMarketOverview() {
    try {
      const response = await fetch(`${API_CONFIG.COINGECKO_BASE_URL}/global`)
      if (response.ok) {
        const data = await response.json()
        const globalData = data.data

        // Update market cap
        const marketCapEl = document.getElementById("totalMarketCap")
        const marketCapChangeEl = document.getElementById("marketCapChange")

        if (marketCapEl && globalData.total_market_cap) {
          const marketCap = globalData.total_market_cap[this.currentCurrency]
          marketCapEl.textContent = this.formatCurrency(marketCap)
        }

        // Update volume
        const volumeEl = document.getElementById("totalVolume")
        if (volumeEl && globalData.total_volume) {
          const volume = globalData.total_volume[this.currentCurrency]
          volumeEl.textContent = this.formatCurrency(volume)
        }

        // Update BTC dominance
        if (globalData.market_cap_percentage && globalData.market_cap_percentage.btc) {
          this.updateBTCDominance(globalData.market_cap_percentage.btc)
        }
      }
    } catch (error) {
      console.error("Error updating market overview:", error)
    }
  }

  async loadGainersLosers(type = "gainers") {
    const loading = document.getElementById("gainersLoading")
    const grid = document.getElementById("gainersGrid")

    try {
      loading.style.display = "flex"
      grid.innerHTML = ""

      const response = await fetch(
        `${API_CONFIG.COINGECKO_BASE_URL}/coins/markets?vs_currency=${this.currentCurrency}&order=market_cap_desc&per_page=100&page=1&sparkline=false&price_change_percentage=24h`,
      )

      if (!response.ok) throw new Error("Failed to fetch market data")

      const data = await response.json()

      // Sort by 24h change
      const sorted = data.sort((a, b) => {
        if (type === "gainers") {
          return b.price_change_percentage_24h - a.price_change_percentage_24h
        } else {
          return a.price_change_percentage_24h - b.price_change_percentage_24h
        }
      })

      // Take top 6
      const topCoins = sorted.slice(0, 6)
      this.displayGainersLosers(topCoins, type)
    } catch (error) {
      console.error("Error loading gainers/losers:", error)
      grid.innerHTML = "<p>Error loading data. Please try again later.</p>"
    } finally {
      loading.style.display = "none"
    }
  }

  displayGainersLosers(coins, type) {
    const grid = document.getElementById("gainersGrid")

    coins.forEach((coin, index) => {
      const changeClass = coin.price_change_percentage_24h >= 0 ? "positive" : "negative"
      const changeSymbol = coin.price_change_percentage_24h >= 0 ? "+" : ""
      const rank = index + 1

      const card = document.createElement("div")
      card.className = "crypto-card"
      card.innerHTML = `
        <div class="rank-badge">#${rank}</div>
        <img src="${coin.image}" alt="${coin.name}" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTAiIGhlaWdodD0iNTAiIHZpZXdCb3g9IjAgMCA1MCA1MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjUiIGN5PSIyNSIgcj0iMjUiIGZpbGw9IiNmMGYwZjAiLz4KPHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4PSIxMyIgeT0iMTMiPgo8cGF0aCBkPSJNMTIgMkM2LjQ4IDIgMiA2LjQ4IDIgMTJzNC40OCAxMCAxMCAxMCAxMC00LjQ4IDEwLTEwUzE3LjUyIDIgMTIgMnptLTIgMTVsLTUtNSAxLjQxLTEuNDFMMTAgMTQuMTdsNy41OS03LjU5TDE5IDhsLTkgOXoiIGZpbGw9IiM5OTkiLz4KPC9zdmc+Cjwvc3ZnPgo='">
        <h3>${coin.name}</h3>
        <div class="crypto-symbol">${coin.symbol.toUpperCase()}</div>
        <div class="crypto-price">${this.formatPrice(coin.current_price)}</div>
        <div class="crypto-change ${changeClass}">
          ${type === "gainers" ? "🚀" : "📉"} ${changeSymbol}${coin.price_change_percentage_24h.toFixed(2)}%
        </div>
      `

      card.addEventListener("click", () => this.loadPriceChart(coin.id))
      grid.appendChild(card)
    })

    // Add rank badge styles
    const style = document.createElement("style")
    style.textContent = `
      .rank-badge {
        position: absolute;
        top: 10px;
        right: 10px;
        background: linear-gradient(135deg, var(--primary-purple), var(--primary-blue));
        color: white;
        padding: 5px 10px;
        border-radius: 15px;
        font-size: 0.8rem;
        font-weight: 600;
      }
      .crypto-card {
        position: relative;
      }
    `
    if (!document.querySelector("#rank-badge-styles")) {
      style.id = "rank-badge-styles"
      document.head.appendChild(style)
    }
  }

  async loadCryptoPrices(cryptos = API_CONFIG.DEFAULT_CRYPTOS) {
    const loading = document.getElementById("pricesLoading")
    const grid = document.getElementById("cryptoGrid")

    try {
      loading.style.display = "flex"
      grid.innerHTML = ""

      const cryptoList = Array.isArray(cryptos) ? cryptos.join(",") : cryptos
      const response = await fetch(
        `${API_CONFIG.COINGECKO_BASE_URL}/coins/markets?vs_currency=${this.currentCurrency}&ids=${cryptoList}&order=market_cap_desc&per_page=10&page=1&sparkline=true&price_change_percentage=24h,7d`,
      )

      if (!response.ok) throw new Error("Failed to fetch crypto prices")

      const data = await response.json()
      this.displayCryptoPrices(data)

      // Trigger achievement for loading portfolio
      this.triggerAchievement("Portfolio Loaded", "Successfully loaded your crypto portfolio!", "fas fa-check-circle")
    } catch (error) {
      console.error("Error loading crypto prices:", error)
      grid.innerHTML = "<p>Error loading crypto prices. Please try again later.</p>"
    } finally {
      loading.style.display = "none"
    }
  }

  displayCryptoPrices(coins) {
    const grid = document.getElementById("cryptoGrid")

    coins.forEach((coin) => {
      const changeClass = coin.price_change_percentage_24h >= 0 ? "positive" : "negative"
      const changeSymbol = coin.price_change_percentage_24h >= 0 ? "+" : ""
      const weeklyChange = coin.price_change_percentage_7d_in_currency || 0
      const weeklyClass = weeklyChange >= 0 ? "positive" : "negative"
      const weeklySymbol = weeklyChange >= 0 ? "+" : ""

      const card = document.createElement("div")
      card.className = "crypto-card"
      card.innerHTML = `
        <img src="${coin.image}" alt="${coin.name}" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTAiIGhlaWdodD0iNTAiIHZpZXdCb3g9IjAgMCA1MCA1MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjUiIGN5PSIyNSIgcj0iMjUiIGZpbGw9IiNmMGYwZjAiLz4KPHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4PSIxMyIgeT0iMTMiPgo8cGF0aCBkPSJNMTIgMkM2LjQ4IDIgMiA2LjQ4IDIgMTJzNC40OCAxMCAxMCAxMCAxMC00LjQ4IDEwLTEwUzE3LjUyIDIgMTIgMnptLTIgMTVsLTUtNSAxLjQxLTEuNDFMMTAgMTQuMTdsNy41OS03LjU5TDE5IDhsLTkgOXoiIGZpbGw9IiM5OTkiLz4KPC9zdmc+Cjwvc3ZnPgo='">
        <h3>${coin.name}</h3>
        <div class="crypto-symbol">${coin.symbol.toUpperCase()}</div>
        <div class="crypto-price">${this.formatPrice(coin.current_price)}</div>
        <div class="price-changes">
          <div class="crypto-change ${changeClass}">
            24h: ${changeSymbol}${coin.price_change_percentage_24h.toFixed(2)}%
          </div>
          <div class="crypto-change ${weeklyClass}">
            7d: ${weeklySymbol}${weeklyChange.toFixed(2)}%
          </div>
        </div>
        <div class="market-cap">
          Market Cap: ${this.formatCurrency(coin.market_cap)}
        </div>
        ${coin.sparkline_in_7d ? this.createMiniChart(coin.sparkline_in_7d.price) : ""}
      `

      card.addEventListener("click", () => this.loadPriceChart(coin.id))
      grid.appendChild(card)
    })
  }

  createMiniChart(prices) {
    if (!prices || prices.length === 0) return ""

    const width = 200
    const height = 50
    const min = Math.min(...prices)
    const max = Math.max(...prices)
    const range = max - min

    if (range === 0) return ""

    const points = prices
      .map((price, index) => {
        const x = (index / (prices.length - 1)) * width
        const y = height - ((price - min) / range) * height
        return `${x},${y}`
      })
      .join(" ")

    const isPositive = prices[prices.length - 1] > prices[0]
    const color = isPositive ? "#10b981" : "#ef4444"

    return `
      <div class="mini-chart">
        <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
          <polyline
            fill="none"
            stroke="${color}"
            stroke-width="2"
            points="${points}"
          />
        </svg>
      </div>
    `
  }

  async loadPriceChart(coinId) {
    try {
      const response = await fetch(
        `${API_CONFIG.COINGECKO_BASE_URL}/coins/${coinId}/market_chart?vs_currency=${this.currentCurrency}&days=${this.currentChartPeriod}`,
      )

      if (!response.ok) throw new Error("Failed to fetch chart data")

      const data = await response.json()
      this.displayChart(data.prices, coinId)
      this.updateTechnicalIndicators(data.prices)
    } catch (error) {
      console.error("Error loading chart:", error)
    }
  }

  displayChart(prices, coinId) {
    const ctx = document.getElementById("priceChart").getContext("2d")

    if (this.chart) {
      this.chart.destroy()
    }

    const labels = prices.map((price) => {
      const date = new Date(price[0])
      return this.currentChartPeriod <= 7
        ? date.toLocaleDateString()
        : date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
    })

    const data = prices.map((price) => price[1])
    const isPositive = data[data.length - 1] > data[0]

    this.chart = new Chart(ctx, {
      type: "line",
      data: {
        labels: labels,
        datasets: [
          {
            label: `${coinId.charAt(0).toUpperCase() + coinId.slice(1)} Price`,
            data: data,
            borderColor: isPositive ? "#10b981" : "#ef4444",
            backgroundColor: isPositive ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)",
            borderWidth: 3,
            fill: true,
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 6,
            pointHoverBackgroundColor: isPositive ? "#10b981" : "#ef4444",
            pointHoverBorderColor: "#ffffff",
            pointHoverBorderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: "top",
            labels: {
              color: "#ffffff",
              font: {
                family: "Orbitron",
                size: 14,
                weight: "bold",
              },
            },
          },
          tooltip: {
            backgroundColor: "rgba(26, 26, 46, 0.9)",
            titleColor: "#ffffff",
            bodyColor: "#ffffff",
            borderColor: "#8b5cf6",
            borderWidth: 1,
            cornerRadius: 10,
            displayColors: false,
            callbacks: {
              label: (context) => {
                return `Price: ${this.formatPrice(context.parsed.y)}`
              },
            },
          },
        },
        scales: {
          x: {
            grid: {
              color: "rgba(139, 92, 246, 0.1)",
              drawBorder: false,
            },
            ticks: {
              color: "#a1a1aa",
              font: {
                family: "Rajdhani",
                size: 12,
              },
            },
          },
          y: {
            grid: {
              color: "rgba(139, 92, 246, 0.1)",
              drawBorder: false,
            },
            ticks: {
              color: "#a1a1aa",
              font: {
                family: "Rajdhani",
                size: 12,
              },
              callback: (value) => this.formatPrice(value),
            },
          },
        },
        interaction: {
          intersect: false,
          mode: "index",
        },
      },
    })
  }

  updateTechnicalIndicators(prices) {
    // Simple RSI calculation (simplified)
    const rsi = this.calculateRSI(prices.map((p) => p[1]))
    const rsiEl = document.getElementById("rsiValue")
    if (rsiEl) {
      rsiEl.textContent = rsi.toFixed(1)
      const rsiFill = document.querySelector(".rsi-fill")
      if (rsiFill) {
        rsiFill.style.width = `${rsi}%`
      }
    }

    // Update support and resistance (simplified)
    const priceValues = prices.map((p) => p[1])
    const support = Math.min(...priceValues) * 1.02
    const resistance = Math.max(...priceValues) * 0.98

    const supportEl = document.getElementById("supportValue")
    const resistanceEl = document.getElementById("resistanceValue")

    if (supportEl) supportEl.textContent = this.formatPrice(support)
    if (resistanceEl) resistanceEl.textContent = this.formatPrice(resistance)
  }

  calculateRSI(prices, period = 14) {
    if (prices.length < period + 1) return 50

    let gains = 0
    let losses = 0

    for (let i = 1; i <= period; i++) {
      const change = prices[i] - prices[i - 1]
      if (change > 0) {
        gains += change
      } else {
        losses -= change
      }
    }

    const avgGain = gains / period
    const avgLoss = losses / period

    if (avgLoss === 0) return 100

    const rs = avgGain / avgLoss
    const rsi = 100 - 100 / (1 + rs)

    return Math.max(0, Math.min(100, rsi))
  }

  async loadCryptoNews() {
    const loading = document.getElementById("newsLoading")
    const grid = document.getElementById("newsGrid")

    try {
      loading.style.display = "flex"
      grid.innerHTML = ""

      // Reset sentiment counts
      this.sentimentCounts = { positive: 0, neutral: 0, negative: 0 }

      // Check if API key is configured
      if (API_CONFIG.CRYPTOPANIC_API_KEY === "YOUR_CRYPTOPANIC_API_KEY_HERE") {
        this.displayDemoNews()
        return
      }

      const response = await fetch(
        `${API_CONFIG.CRYPTOPANIC_BASE_URL}/posts/?auth_token=${API_CONFIG.CRYPTOPANIC_API_KEY}&public=true&limit=${API_CONFIG.NEWS_LIMIT}`,
      )

      if (!response.ok) throw new Error("Failed to fetch news")

      const data = await response.json()
      this.displayNews(data.results)
    } catch (error) {
      console.error("Error loading news:", error)
      this.displayDemoNews()
    } finally {
      loading.style.display = "none"
    }
  }

  displayDemoNews() {
    // Enhanced demo news data
    const demoNews = [
      {
        title: "Bitcoin Surges Past $50K as Institutional Adoption Accelerates",
        summary:
          "Major corporations and investment funds continue to allocate significant portions of their portfolios to Bitcoin, driving unprecedented institutional demand.",
        url: "#",
        published_at: new Date().toISOString(),
        source: "CryptoSentinel Intelligence",
      },
      {
        title: "Ethereum 2.0 Staking Rewards Hit All-Time High",
        summary:
          "The transition to proof-of-stake shows remarkable success with over 15 million ETH staked, providing validators with attractive returns.",
        url: "#",
        published_at: new Date(Date.now() - 3600000).toISOString(),
        source: "DeFi Analytics",
      },
      {
        title: "Regulatory Framework Brings Clarity to Crypto Markets",
        summary:
          "New comprehensive guidelines from financial regulators worldwide provide clearer operational framework for cryptocurrency businesses.",
        url: "#",
        published_at: new Date(Date.now() - 7200000).toISOString(),
        source: "Regulatory Watch",
      },
      {
        title: "Revolutionary DeFi Protocol Launches Cross-Chain Bridge",
        summary:
          "New decentralized finance platform introduces innovative cross-chain functionality, enabling seamless asset transfers between blockchains.",
        url: "#",
        published_at: new Date(Date.now() - 10800000).toISOString(),
        source: "DeFi Innovation Hub",
      },
      {
        title: "Central Bank Digital Currency Pilot Shows Promising Results",
        summary:
          "Government-backed digital currency trials demonstrate significant potential for mainstream adoption and financial inclusion.",
        url: "#",
        published_at: new Date(Date.now() - 14400000).toISOString(),
        source: "CBDC Research",
      },
      {
        title: "Market Volatility Raises Concerns Among Traditional Investors",
        summary:
          "Recent price fluctuations in cryptocurrency markets prompt discussions about risk management strategies and market maturity.",
        url: "#",
        published_at: new Date(Date.now() - 18000000).toISOString(),
        source: "Market Analysis",
      },
      {
        title: "NFT Marketplace Integration Drives Gaming Adoption",
        summary:
          "Major gaming platforms integrate NFT marketplaces, creating new opportunities for players to monetize their digital assets.",
        url: "#",
        published_at: new Date(Date.now() - 21600000).toISOString(),
        source: "Gaming Crypto News",
      },
      {
        title: "Layer 2 Solutions Show Massive Growth in Transaction Volume",
        summary:
          "Ethereum Layer 2 scaling solutions process record-breaking transaction volumes while maintaining low fees and fast confirmation times.",
        url: "#",
        published_at: new Date(Date.now() - 25200000).toISOString(),
        source: "Scaling Solutions",
      },
    ]

    this.displayNews(demoNews)
  }

  displayNews(articles) {
    const grid = document.getElementById("newsGrid")

    articles.forEach((article, index) => {
      const sentiment = this.sentimentAnalyzer.analyzeSentiment(article.title + " " + (article.summary || ""))
      this.sentimentCounts[sentiment]++

      const card = document.createElement("div")
      card.className = "news-card"
      card.style.animationDelay = `${index * 0.1}s`
      card.innerHTML = `
        <h4>${article.title}</h4>
        <p>${article.summary || "Click to read more..."}</p>
        <div class="news-meta">
          <span>${new Date(article.published_at).toLocaleDateString()}</span>
          <span class="sentiment-badge ${sentiment}">
            ${this.sentimentAnalyzer.getSentimentEmoji(sentiment)} ${sentiment.charAt(0).toUpperCase() + sentiment.slice(1)}
          </span>
        </div>
        <a href="${article.url}" target="_blank" class="news-link">
          Read Full Article <i class="fas fa-external-link-alt"></i>
        </a>
      `

      grid.appendChild(card)
    })

    this.updateSentimentCounts()
    this.updateSentimentMeter()
  }

  updateSentimentCounts() {
    const total = this.sentimentCounts.positive + this.sentimentCounts.neutral + this.sentimentCounts.negative

    document.getElementById("positiveCount").textContent = this.sentimentCounts.positive
    document.getElementById("neutralCount").textContent = this.sentimentCounts.neutral
    document.getElementById("negativeCount").textContent = this.sentimentCounts.negative

    // Update progress bars
    if (total > 0) {
      const positivePercent = (this.sentimentCounts.positive / total) * 100
      const neutralPercent = (this.sentimentCounts.neutral / total) * 100
      const negativePercent = (this.sentimentCounts.negative / total) * 100

      document.getElementById("positiveProgress").style.width = `${positivePercent}%`
      document.getElementById("neutralProgress").style.width = `${neutralPercent}%`
      document.getElementById("negativeProgress").style.width = `${negativePercent}%`
    }
  }

  updateSentimentMeter() {
    const total = this.sentimentCounts.positive + this.sentimentCounts.neutral + this.sentimentCounts.negative
    if (total === 0) return

    const positiveRatio = this.sentimentCounts.positive / total
    const negativeRatio = this.sentimentCounts.negative / total

    // Calculate overall sentiment score (-90 to +90 degrees)
    const sentimentScore = (positiveRatio - negativeRatio) * 90

    const needle = document.getElementById("sentimentNeedle")
    const scoreEl = document.getElementById("overallSentiment")

    if (needle) {
      needle.style.transform = `translateX(-50%) rotate(${sentimentScore}deg)`
    }

    if (scoreEl) {
      let label
      if (sentimentScore > 30) label = "Very Bullish"
      else if (sentimentScore > 10) label = "Bullish"
      else if (sentimentScore > -10) label = "Neutral"
      else if (sentimentScore > -30) label = "Bearish"
      else label = "Very Bearish"

      scoreEl.textContent = label
    }
  }

  async searchCrypto() {
    const searchInput = document.getElementById("cryptoSearch")
    const query = searchInput.value.trim().toLowerCase()

    if (!query) return

    try {
      // Search for the cryptocurrency
      const searchResponse = await fetch(`${API_CONFIG.COINGECKO_BASE_URL}/search?query=${query}`)

      if (!searchResponse.ok) throw new Error("Search failed")

      const searchData = await searchResponse.json()

      if (searchData.coins && searchData.coins.length > 0) {
        const coinId = searchData.coins[0].id
        await this.loadCryptoPrices([coinId])
        await this.loadPriceChart(coinId)
        searchInput.value = ""

        // Trigger achievement
        this.triggerAchievement("Crypto Hunter", `Found ${searchData.coins[0].name}!`, "fas fa-search")
      } else {
        alert("Cryptocurrency not found. Please try a different search term.")
      }
    } catch (error) {
      console.error("Error searching crypto:", error)
      alert("Error searching for cryptocurrency. Please try again.")
    }
  }

  toggleView(view) {
    const grid = document.getElementById("cryptoGrid")
    if (view === "list") {
      grid.style.gridTemplateColumns = "1fr"
    } else {
      grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(320px, 1fr))"
    }
  }

  formatPrice(price) {
    const symbol = this.getCurrencySymbol()
    if (price < 0.01) {
      return `${symbol}${price.toFixed(6)}`
    } else if (price < 1) {
      return `${symbol}${price.toFixed(4)}`
    } else {
      return `${symbol}${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    }
  }

  formatCurrency(amount) {
    const symbol = this.getCurrencySymbol()
    if (amount >= 1e12) {
      return `${symbol}${(amount / 1e12).toFixed(2)}T`
    } else if (amount >= 1e9) {
      return `${symbol}${(amount / 1e9).toFixed(2)}B`
    } else if (amount >= 1e6) {
      return `${symbol}${(amount / 1e6).toFixed(2)}M`
    } else if (amount >= 1e3) {
      return `${symbol}${(amount / 1e3).toFixed(2)}K`
    } else {
      return `${symbol}${amount.toFixed(2)}`
    }
  }

  getCurrencySymbol() {
    const symbols = {
      usd: "$",
      eur: "€",
      gbp: "£",
      jpy: "¥",
      btc: "₿",
      eth: "Ξ",
    }
    return symbols[this.currentCurrency] || "$"
  }

  triggerAchievement(title, description, icon) {
    const container = document.getElementById("achievementContainer")
    const achievement = document.createElement("div")
    achievement.className = "achievement"
    achievement.innerHTML = `
      <i class="${icon}"></i>
      <div>
        <div style="font-weight: 600;">${title}</div>
        <div style="font-size: 0.9rem; opacity: 0.9;">${description}</div>
      </div>
    `

    container.appendChild(achievement)

    // Remove after animation
    setTimeout(() => {
      if (achievement.parentNode) {
        achievement.parentNode.removeChild(achievement)
      }
    }, 4000)
  }

  updateLastUpdateTime() {
    const now = new Date()
    const timeString = now.toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
    })

    const lastUpdateEl = document.getElementById("lastUpdate")
    if (lastUpdateEl) {
      lastUpdateEl.textContent = timeString
    }
  }

  startAutoRefresh() {
    // Refresh prices every 2 minutes
    setInterval(
      () => {
        this.loadCryptoPrices()
        this.updateLastUpdateTime()
      },
      2 * 60 * 1000,
    )

    // Refresh news every 10 minutes
    setInterval(
      () => {
        this.loadCryptoNews()
      },
      10 * 60 * 1000,
    )

    // Update market overview every 5 minutes
    setInterval(
      () => {
        this.updateMarketOverview()
      },
      5 * 60 * 1000,
    )

    // Update time every minute
    setInterval(() => {
      this.updateLastUpdateTime()
    }, 60 * 1000)
  }
}

// Initialize the application when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  new CryptoSentinel()
})
