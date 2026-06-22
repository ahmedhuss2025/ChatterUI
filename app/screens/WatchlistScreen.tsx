import React, { useEffect, useState } from 'react'
import { Button, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { Href, useRouter } from 'expo-router'

const API_BASE = 'http://127.0.0.1:8001'

export default function WatchlistScreen() {
  const router = useRouter()
  const [items, setItems] = useState<any[]>([])
  const [newSymbol, setNewSymbol] = useState('')

  useEffect(() => {
    fetchList()
  }, [])

  async function fetchList() {
    try {
      const r = await fetch(`${API_BASE}/watchlist`)
      const data = await r.json()
      setItems(data)
    } catch (e) {
      console.warn('fetch watchlist', e)
    }
  }

  async function addToWatchlist() {
    const symbol = newSymbol.trim().toUpperCase()
    if (!symbol) return
    try {
      await fetch(`${API_BASE}/watchlist/${encodeURIComponent(symbol)}`, {
        method: 'POST',
      })
      setNewSymbol('')
      fetchList()
    } catch (e) {
      console.warn('add watchlist', e)
    }
  }

  async function removeFromWatchlist(symbol: string) {
    try {
      await fetch(`${API_BASE}/watchlist/${encodeURIComponent(symbol)}`, {
        method: 'DELETE',
      })
      fetchList()
    } catch (e) {
      console.warn('remove watchlist', e)
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Watchlist</Text>
      <View style={styles.formRow}>
        <TextInput
          value={newSymbol}
          placeholder="Add symbol e.g. EGX:DEIN"
          onChangeText={setNewSymbol}
          style={styles.input}
          autoCapitalize="characters"
        />
        <Button title="Add" onPress={addToWatchlist} />
      </View>
      <FlatList
        data={items}
        keyExtractor={(i) => i.symbol}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() =>
              router.push((`/screens/StockDetailScreen?symbol=${encodeURIComponent(item.symbol)}&market=${encodeURIComponent(
                item.symbol.startsWith('TADAWUL') ? 'TADAWUL' : 'EGX'
              )}`) as Href)
            }>
            <View style={styles.rowText}>
              <Text style={styles.symbol}>{item.symbol}</Text>
              <Text style={styles.added}>{item.added_at}</Text>
            </View>
            <Button title="Remove" onPress={() => removeFromWatchlist(item.symbol)} />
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
    marginBottom: 14,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 10,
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
