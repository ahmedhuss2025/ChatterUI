import React, {useState} from 'react'
import {View, TextInput, Button, StyleSheet} from 'react-native'

export default function SearchBar({onSearch}: any) {
  const [q, setQ] = useState('')
  return (
    <View style={styles.wrapper}>
      <TextInput value={q} onChangeText={setQ} placeholder="Search symbol or company" style={styles.input} />
      <Button title="Search" onPress={()=>onSearch && onSearch(q)} />
    </View>
  )
}

const styles = StyleSheet.create({wrapper:{flexDirection:'row',alignItems:'center',padding:8},input:{flex:1,borderWidth:1,borderColor:'#ccc',padding:8,marginRight:8,borderRadius:4}})
