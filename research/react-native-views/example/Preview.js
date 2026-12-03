import React from 'react';
import {View, Text, ScrollView, Image, StyleSheet} from 'react-native';
const dot='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAWElEQVR4nGNgoBAw4pIQT0j5j8x/uWAOVrUYguga0QG6QUykaMamhgmXBLGGMOFTSAxgItV2dFdQxwUDbwCuRIIPwPRQzwukuAJZLRMuCWI0MzBQITNRDAAc7SQaSs//7QAAAABJRU5ErkJggg==';
export default function Preview({theme='light'}){
  const ink=theme==='dark'?'#ffffff':'#173437';
  return <View style={[s.root,{backgroundColor:theme==='dark'?'#173437':'#f3f6f7'}]}>
    <Text style={[s.heading,{color:ink}]}>Overview</Text>
    <View style={s.card}>
      <Text style={s.label}>Total savings</Text>
      <Text style={s.balance}>$2,450.00</Text>
    </View>
    <Text style={[s.section,{color:ink}]}>Recent activity</Text>
    <ScrollView style={s.scroll}>
      {['Weekly savings','Deposit','Interest'].map((name,i)=><View key={name} style={s.row}>
        <Image source={{uri:dot}} style={s.icon}/>
        <Text style={[s.item,{color:ink}]}>{name}</Text>
        <Text style={{color:ink,fontSize:15}}>{['+$100','+$250','+$12'][i]}</Text>
      </View>)}
    </ScrollView>
  </View>;
}
const s=StyleSheet.create({
  root:{flex:1,padding:24},heading:{fontSize:30,fontWeight:'bold',marginBottom:24},
  card:{backgroundColor:'#176064',borderRadius:24,padding:24,marginBottom:24},
  label:{fontSize:15,color:'#ffffff',marginBottom:12},balance:{fontSize:32,fontWeight:'bold',color:'#ffffff'},
  section:{fontSize:20,fontWeight:'bold',marginBottom:12},scroll:{flex:1},
  row:{flexDirection:'row',alignItems:'center',paddingVertical:12},
  icon:{width:16,height:16,marginRight:12},item:{fontSize:16,flex:1}
});
