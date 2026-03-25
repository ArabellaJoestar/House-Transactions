import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import ScannerScreen from './src/screens/ScannerScreen';
import HomeScreen from './src/screens/HomeScreen';
import TransactionListScreen from './src/screens/TransactionListScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import TransactionDetailScreen from './src/screens/TransactionDetailScreen';
import Entypo from '@expo/vector-icons/Entypo';
import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome from '@expo/vector-icons/FontAwesome';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Transação" component={HomeScreen} options={{
        tabBarIcon: ({ color, size }) => (
          <AntDesign name="plus" size={size} color={color} />
        )
      }} />
      <Tab.Screen name="Buscar" component={TransactionListScreen} options={{
        tabBarIcon: ({ color, size }) => (
          <Entypo name="magnifying-glass" size={size} color={color} />
        )
      }} />
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{
        tabBarIcon: ({ color, size }) => (
          <FontAwesome name="dashboard" size={24} color="black" />
        )
      }} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Scanner" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Scanner" component={ScannerScreen} />
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="TransactionDetail" component={TransactionDetailScreen} options={{ headerShown: true, title: 'Detalhes' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}