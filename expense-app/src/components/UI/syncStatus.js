import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

export default function SyncStatus({ syncStatus }) {

  const syncStatusMap = {
    "1": ["#12a11cca", "✓"],
    "0": ["#b7000fca", "!"],
    "2": ["#d7c203ca", "🕛"]
  }
  return (
   <Text style={[styles.status, {color: syncStatusMap[syncStatus][0]}]}>
    {syncStatusMap[syncStatus][1]}
   </Text>
  );
}

const styles = StyleSheet.create({
  status: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  }
});