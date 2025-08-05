// Basic Sentiment Analysis
class SentimentAnalyzer {
  constructor() {
    // Positive words related to crypto
    this.positiveWords = [
      "bullish",
      "moon",
      "pump",
      "surge",
      "rally",
      "breakout",
      "gains",
      "profit",
      "buy",
      "hodl",
      "diamond",
      "hands",
      "rocket",
      "lambo",
      "adoption",
      "partnership",
      "upgrade",
      "launch",
      "success",
      "growth",
      "rise",
      "increase",
      "up",
      "high",
      "good",
      "great",
      "excellent",
      "amazing",
      "fantastic",
      "positive",
      "optimistic",
      "confident",
      "strong",
      "solid",
      "promising",
      "breakthrough",
      "milestone",
    ]

    // Negative words related to crypto
    this.negativeWords = [
      "bearish",
      "dump",
      "crash",
      "drop",
      "fall",
      "decline",
      "loss",
      "sell",
      "panic",
      "fear",
      "fud",
      "scam",
      "hack",
      "exploit",
      "vulnerability",
      "risk",
      "bubble",
      "overvalued",
      "correction",
      "dip",
      "down",
      "low",
      "bad",
      "terrible",
      "awful",
      "disaster",
      "collapse",
      "fail",
      "failure",
      "weak",
      "concerning",
      "worried",
      "uncertain",
      "volatile",
      "unstable",
      "dangerous",
      "warning",
    ]

    // Neutral words
    this.neutralWords = [
      "stable",
      "sideways",
      "consolidation",
      "range",
      "analysis",
      "technical",
      "fundamental",
      "market",
      "trading",
      "volume",
      "price",
      "chart",
      "data",
      "report",
      "news",
      "update",
      "announcement",
      "development",
      "project",
    ]
  }

  analyzeSentiment(text) {
    if (!text) return "neutral"

    const words = text.toLowerCase().split(/\s+/)
    let positiveScore = 0
    let negativeScore = 0
    let neutralScore = 0

    words.forEach((word) => {
      // Remove punctuation
      const cleanWord = word.replace(/[^\w]/g, "")

      if (this.positiveWords.includes(cleanWord)) {
        positiveScore++
      } else if (this.negativeWords.includes(cleanWord)) {
        negativeScore++
      } else if (this.neutralWords.includes(cleanWord)) {
        neutralScore++
      }
    })

    // Determine sentiment based on scores
    if (positiveScore > negativeScore && positiveScore > 0) {
      return "positive"
    } else if (negativeScore > positiveScore && negativeScore > 0) {
      return "negative"
    } else {
      return "neutral"
    }
  }

  getSentimentEmoji(sentiment) {
    switch (sentiment) {
      case "positive":
        return "😊"
      case "negative":
        return "😟"
      default:
        return "😐"
    }
  }

  getSentimentColor(sentiment) {
    switch (sentiment) {
      case "positive":
        return "#28a745"
      case "negative":
        return "#dc3545"
      default:
        return "#ffc107"
    }
  }
}
