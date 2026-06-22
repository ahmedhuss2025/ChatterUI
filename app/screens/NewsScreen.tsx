import React, {useEffect, useState} from 'react'
import {View, Text, FlatList, StyleSheet} from 'react-native'

export default function NewsScreen() {
  const [news, setNews] = useState<any[]>([])

  useEffect(() => {
    fetchNews()
  }, [])

  async function fetchNews() {
    try {
      const r = await fetch('http://127.0.0.1:8001/news')
      const j = await r.json()
      setNews(j)
    } catch (e) {
      console.warn('news', e)
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Market News</Text>
      <FlatList
        data={news}
        keyExtractor={(i, idx) => String(idx)}
        renderItem={({item}) => (
          <View style={styles.row}>
            <Text style={styles.headline}>{item.title}</Text>
            <Text style={styles.source}>{item.source} — {item.published}</Text>
          </View>
        )}
      />
    </View>
  )
}

const styles = StyleSheet.create({container:{flex:1,padding:12},title:{fontSize:20,fontWeight:'700'},row:{padding:10,borderBottomWidth:1,borderColor:'#eee'},headline:{fontSize:16},source:{fontSize:12,color:'#666'}})
