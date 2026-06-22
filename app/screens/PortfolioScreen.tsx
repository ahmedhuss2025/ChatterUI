import React, { useEffect, useState } from 'react'
import { Button, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { Href, useRouter } from 'expo-router'

const API_BASE = 'http://127.0.0.1:8001'

export default function PortfolioScreen() {
  const router = useRouter()
  const [items, setItems] = useState<any[]>([])
  const [symbol, setSymbol] = useState('')
  const [shares, setShares] = useState('')
  const [avgPrice, setAvgPrice] = useState('')

  useEffect(() => {
    fetchList()
  }, [])

  async function fetchList() {
    try {
      const r = await fetch(`${API_BASE}/portfolio`)
      const data = await r.json()
      setItems(data)
    } catch (e) {
      console.warn('fetch portfolio', e)
    }
  }

  async function addPortfolioEntry() {
    const symbolValue = symbol.trim().toUpperCase()
    const sharesValue = parseFloat(shares)
    const avgPriceValue = parseFloat(avgPrice)
    if (!symbolValue || isNaN(sharesValue) || isNaN(avgPriceValue)) return

    try {
      await fetch(`${API_BASE}/portfolio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol: symbolValue, shares: sharesValue, avg_price: avgPriceValue }),
      })
      setSymbol('')
      setShares('')
      setAvgPrice('')
      fetchList()
    } catch (e) {
      console.warn('add portfolio', e)
    }
  }

  async function removePortfolioEntry(entryId: number) {
    try {
      await fetch(`${API_BASE}/portfolio/${entryId}`, {
        method: 'DELETE',
      })
      fetchList()
    } catch (e) {
      console.warn('remove portfolio', e)
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Portfolio</Text>
      <View style={styles.formRow}>
        <TextInput
          value={symbol}
          placeholder="Symbol"
          style={[styles.input, { flex: 1 }]}
          autoCapitalize="characters"
          onChangeText={setSymbol}
        />
        <TextInput
          value={shares}
          placeholder="Shares"
          style={[styles.input, { width: 90 }]}
          keyboardType="numeric"
          onChangeText={setShares}
        />
        <TextInput
          value={avgPrice}
          placeholder="Price"
          style={[styles.input, { width: 90 }]}
          keyboardType="numeric"
          onChangeText={setAvgPrice}
        />
      </View>
      <View style={styles.addButton}>
        <Button title="Add Position" onPress={addPortfolioEntry} />
      </View>
      <FlatList
        data={items}
        keyExtractor={(i) => String(i.id)}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() =>
              router.push((`/screens/StockDetailScreen?symbol=${encodeURIComponent(item.symbol)}&market=${encodeURIComponent(
                item.symbol.startsWith('TADAWUL') ? 'TADAWUL' : 'EGX'
              )}`) as Href)
            }>
            <View style={styles.rowText}>
              <Text style={styles.symbol}>
                {item.symbol} — {item.shares} @ {item.avg_price}
              </Text>
              <Text style={styles.added}>{item.added_at}</Text>
            </View>
            <Button title="Remove" onPress={() => removePortfolioEntry(item.id)} />
          </TouchableOpacity>
        )}
      />
      <View style={styles.bottomButton}>
        <Button title="Refresh" onPress={fetchList} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 12 },
  formRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButton: {
    marginBottom: 12,
  },
  row: {
    padding: 12,
    borderBottomWidth: 1,
    borderColor: '#eee',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowText: {
    flex: 1,
    paddingRight: 10,
  },
  symbol: { fontSize: 16, fontWeight: '600' },
  added: { fontSize: 12, color: '#666', marginTop: 4 },
  bottomButton: {
    marginTop: 12,
  },
})
