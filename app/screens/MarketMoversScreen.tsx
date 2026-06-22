import React, { useEffect, useState } from 'react'
import { Button, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Href, useRouter } from 'expo-router'

const API_BASE = 'http://127.0.0.1:8001'

export default function MarketMoversScreen() {
  const router = useRouter()
  const [egx, setE] = useState<any[]>([])
  const [ksa, setK] = useState<any[]>([])

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    try {
      const r1 = await fetch(`${API_BASE}/markets/EGX/quotes?limit=10`)
      const e = await r1.json()
      setE(e)
      const r2 = await fetch(`${API_BASE}/markets/TADAWUL/quotes?limit=10`)
      const k = await r2.json()
      setK(k)
    } catch (err) {
      console.warn('fetch movers', err)
    }
  }

  const renderItem = (market: string) => ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.row}
      onPress={() =>
        router.push((`/screens/StockDetailScreen?symbol=${encodeURIComponent(item.symbol)}&market=${encodeURIComponent(market)}`) as Href)
      }>
      <Text style={styles.symbol}>
        {item.symbol} {item.close} ({item.change_pct?.toFixed(2)}%)
      </Text>
      <Text style={styles.description}>{item.name || item.description || ''}</Text>
    </TouchableOpacity>
  )

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Top Movers — EGX</Text>
      <FlatList data={egx} keyExtractor={(i) => i.symbol} renderItem={renderItem('EGX')} />
      <Text style={styles.title}>Top Movers — TADAWUL</Text>
      <FlatList data={ksa} keyExtractor={(i) => i.symbol} renderItem={renderItem('TADAWUL')} />
      <View style={styles.bottomButton}>
        <Button title="Refresh" onPress={fetchData} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 18, fontWeight: '700', marginTop: 16, marginBottom: 8 },
  row: { padding: 12, borderBottomWidth: 1, borderColor: '#eee' },
  symbol: { fontSize: 16, fontWeight: '600' },
  description: { marginTop: 4, color: '#666' },
  bottomButton: { marginTop: 16 },
})
