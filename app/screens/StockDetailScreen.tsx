import React, { useEffect, useMemo, useState } from 'react'
import { Alert, Button, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import Svg, { Line, Polyline, Rect } from 'react-native-svg'
import * as Notifications from 'expo-notifications'
import { registerForPushNotificationsAsync } from '@lib/notifications/Notifications'

const API_BASE = 'http://127.0.0.1:8001'

const parseMarketFromSymbol = (symbol: string) => {
  if (symbol.startsWith('TADAWUL:')) return 'TADAWUL'
  if (symbol.startsWith('EGX:')) return 'EGX'
  return 'EGX'
}

export default function StockDetailScreen() {
  const router = useRouter()
  const { symbol: symbolParam, market: marketParam } = useLocalSearchParams<{ symbol?: string; market?: string }>()
  const symbol = symbolParam ?? 'EGX:DEIN'
  const market = marketParam ?? parseMarketFromSymbol(symbol)
  const [quote, setQuote] = useState<any>(null)
  const [history, setHistory] = useState<any[]>([])
  const [analysis, setAnalysis] = useState<any>(null)
  const [alertPrice, setAlertPrice] = useState('')
  const [alertDirection, setAlertDirection] = useState<'above' | 'below'>('above')
  const [alertEnabled, setAlertEnabled] = useState(false)
  const [alertSent, setAlertSent] = useState(false)
  const [portfolioShares, setPortfolioShares] = useState('')
  const [portfolioPrice, setPortfolioPrice] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchData()
  }, [symbol, market])

  useEffect(() => {
    if (!alertEnabled || !quote || !alertPrice) return
    const currentPrice = Number(quote.close)
    const threshold = Number(alertPrice)
    if (Number.isNaN(currentPrice) || Number.isNaN(threshold)) return
    const condition =
      alertDirection === 'above' ? currentPrice >= threshold : currentPrice <= threshold
    if (condition && !alertSent) {
      sendNotification()
    }
    if (!condition) {
      setAlertSent(false)
    }
  }, [alertEnabled, alertDirection, alertPrice, alertSent, quote])

  const chartPoints = useMemo(() => {
    if (history.length < 2) return ''
    const closes = history.map((item) => Number(item.close)).filter((n) => !Number.isNaN(n))
    if (closes.length < 2) return ''
    const width = 320
    const height = 140
    const padding = 16
    const min = Math.min(...closes)
    const max = Math.max(...closes)
    const range = max === min ? 1 : max - min
    return closes
      .map((value, index) => {
        const x = padding + (index * (width - padding * 2)) / (closes.length - 1)
        const y = height - padding - ((value - min) / range) * (height - padding * 2)
        return `${x},${y}`
      })
      .join(' ')
  }, [history])

  async function fetchData() {
    setLoading(true)
    try {
      const r = await fetch(`${API_BASE}/markets/${market}/quotes?limit=200`)
      const data = await r.json()
      const symbolHistory = data.filter((d: any) => d.symbol === symbol)
      const latestQuote = symbolHistory[0] || data.find((d: any) => d.symbol === symbol) || data[0]
      setQuote(latestQuote)
      setHistory(symbolHistory.slice(0, 40))
    } catch (e) {
      console.warn('fetch quote', e)
    } finally {
      setLoading(false)
    }
  }

  async function runAnalysis() {
    try {
      const r = await fetch(`${API_BASE}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol }),
      })
      const j = await r.json()
      setAnalysis(j)
    } catch (e) {
      console.warn('analysis', e)
    }
  }

  async function addToWatchlist() {
    try {
      await fetch(`${API_BASE}/watchlist/${encodeURIComponent(symbol)}`, {
        method: 'POST',
      })
      Alert.alert('Watchlist', `${symbol} added to watchlist`)
    } catch (e) {
      console.warn('add watchlist', e)
    }
  }

  async function addPortfolioEntry() {
    const shares = Number(portfolioShares)
    const price = Number(portfolioPrice)
    if (!symbol || Number.isNaN(shares) || Number.isNaN(price)) {
      Alert.alert('Portfolio', 'Enter valid shares and price')
      return
    }
    try {
      await fetch(`${API_BASE}/portfolio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol, shares, avg_price: price }),
      })
      setPortfolioShares('')
      setPortfolioPrice('')
      Alert.alert('Portfolio', `${symbol} position saved`)
    } catch (e) {
      console.warn('add portfolio', e)
    }
  }

  async function sendNotification() {
    const granted = await registerForPushNotificationsAsync()
    if (!granted) {
      Alert.alert('Notifications', 'Permission required to send alerts')
      return
    }
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `${symbol} Alert`,
          body: `Price ${alertDirection} ${alertPrice} reached: ${quote?.close}`,
          data: { symbol, market },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 1,
        },
      })
      setAlertSent(true)
      setAlertEnabled(false)
      Alert.alert('Alert Scheduled', `Notification for ${symbol} has been queued.`)
    } catch (e) {
      console.warn('notification', e)
    }
  }

  const isLoading = loading && !quote

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{symbol}</Text>
      <Text style={styles.subtitle}>{market} · Detail page</Text>
      {isLoading && <Text style={styles.loading}>Loading current quote...</Text>}
      {quote ? (
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.metricLabel}>Price</Text>
            <Text style={styles.metricValue}>{quote.close}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.metricLabel}>Change</Text>
            <Text style={styles.metricValue}>{quote.change_pct?.toFixed(2)}%</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.metricLabel}>Volume</Text>
            <Text style={styles.metricValue}>{quote.volume ?? 'N/A'}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.metricLabel}>High / Low</Text>
            <Text style={styles.metricValue}>
              {quote.high} / {quote.low}
            </Text>
          </View>
        </View>
      ) : (
        !isLoading && <Text style={styles.loading}>Quote not found.</Text>
      )}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Price History</Text>
        {chartPoints ? (
          <Svg width="100%" height={160} viewBox="0 0 320 160">
            <Rect x="0" y="0" width="320" height="160" fill="#121827" rx="16" />
            <Polyline points={chartPoints} fill="none" stroke="#38bdf8" strokeWidth="3" />
            <Line x1="16" y1="24" x2="304" y2="24" stroke="#ffffff22" strokeWidth="1" />
            <Line x1="16" y1="80" x2="304" y2="80" stroke="#ffffff22" strokeWidth="1" />
            <Line x1="16" y1="136" x2="304" y2="136" stroke="#ffffff22" strokeWidth="1" />
          </Svg>
        ) : (
          <Text style={styles.loading}>Price timeline unavailable.</Text>
        )}
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Alerts</Text>
        <View style={styles.formRow}>
          <TextInput
            value={alertPrice}
            onChangeText={setAlertPrice}
            placeholder="Alert Price"
            keyboardType="numeric"
            style={styles.input}
          />
          <Button
            title={alertDirection === 'above' ? 'Above' : 'Below'}
            onPress={() => setAlertDirection(alertDirection === 'above' ? 'below' : 'above')}
          />
        </View>
        <View style={styles.actionRow}>
          <Button
            title={alertEnabled ? 'Disable Alert' : 'Enable Alert'}
            onPress={() => setAlertEnabled((prev) => !prev)}
          />
          <Button title="Send Test" onPress={sendNotification} />
        </View>
        <Text style={styles.note}>
          Alerts trigger when the current quote crosses the selected threshold while on this page.
        </Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Portfolio</Text>
        <View style={styles.formRow}>
          <TextInput
            value={portfolioShares}
            onChangeText={setPortfolioShares}
            placeholder="Shares"
            keyboardType="numeric"
            style={[styles.input, { flex: 1 }]}
          />
          <TextInput
            value={portfolioPrice}
            onChangeText={setPortfolioPrice}
            placeholder="Avg Price"
            keyboardType="numeric"
            style={[styles.input, { flex: 1 }]}
          />
        </View>
        <Button title="Add Position" onPress={addPortfolioEntry} />
      </View>
      <View style={styles.section}>
        <Button title="Add to Watchlist" onPress={addToWatchlist} />
      </View>
      <View style={styles.section}>
        <Button title="Run AI Analysis" onPress={runAnalysis} />
        {analysis && (
          <View style={styles.analysisCard}>
            <Text style={styles.sectionTitle}>AI Analysis</Text>
            <Text style={styles.analysisText}>{JSON.stringify(analysis, null, 2)}</Text>
          </View>
        )}
      </View>
      <View style={styles.section}>
        <Button title="Back to Market" onPress={() => router.back()} />
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 24, fontWeight: '800', marginBottom: 6 },
  subtitle: { fontSize: 14, color: '#666', marginBottom: 16 },
  loading: { fontSize: 14, color: '#888', marginVertical: 12 },
  card: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#f8fafc',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  metricLabel: { color: '#4b5563', fontWeight: '600' },
  metricValue: { fontWeight: '700' },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 10 },
  formRow: { flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 12 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
  },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginBottom: 12 },
  note: { color: '#6b7280', fontSize: 12 },
  analysisCard: {
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#111827',
  },
  analysisText: { color: '#f8fafc', fontSize: 12, lineHeight: 18 },
})
