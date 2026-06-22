import React from 'react'
import {View, Text, Button, StyleSheet} from 'react-native'

export default function SettingsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>
      <Text>Language:</Text>
      <View style={{flexDirection:'row', marginVertical:8}}>
        <Button title="English" onPress={()=>{}} />
        <View style={{width:12}} />
        <Button title="العربية" onPress={()=>{}} />
      </View>
      <Text>Notifications: (configure alert thresholds)</Text>
    </View>
  )
}

const styles = StyleSheet.create({container:{flex:1,padding:12},title:{fontSize:20,fontWeight:'700'}})
