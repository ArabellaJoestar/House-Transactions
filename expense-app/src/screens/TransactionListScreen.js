import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TextInput, StyleSheet, Button, ActivityIndicator, TouchableOpacity } from 'react-native';
import CustomPicker from '../components/CustomPicker';
import { useFocusEffect } from '@react-navigation/native';
import { apiCall } from '../api';

export default function TransactionListScreen({ navigation }) {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isOffline, setIsOffline] = useState(false);
    
    const [descFilter, setDescFilter] = useState('');
    const [minAmount, setMinAmount] = useState('');
    const [maxAmount, setMaxAmount] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [userFilter, setUserFilter] = useState('');
    
    const [users, setUsers] = useState([]);

    useFocusEffect(
        useCallback(() => {
            loadUsers();
            loadTransactions();
        }, [])
    );

    const loadUsers = async () => {
        try {
            const data = await apiCall('/api/users');
            setUsers(data);
        } catch (e) {
            console.error(e);
        }
    };

    const loadTransactions = async () => {
        setLoading(true);
        try {
            let query = '/api/transactions?';
            if (categoryFilter) query += `category=${categoryFilter}&`;
            if (typeFilter) query += `type=${typeFilter}&`;
            if (userFilter) query += `userId=${userFilter}&`;
            if (minAmount) query += `minAmount=${minAmount}&`;
            if (maxAmount) query += `maxAmount=${maxAmount}&`;
            if (descFilter) query += `description=${descFilter}&`;

            const data = await apiCall(query);
            setTransactions(data);
            setIsOffline(false);
        } catch (e) {
            setIsOffline(true);
            setTransactions([]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            {isOffline && (
                <View style={styles.offlineBanner}>
                    <Text style={styles.offlineText}>Você está Offline. Busca e histórico completo indisponíveis.</Text>
                </View>
            )}
            <View style={[styles.filterSection, isOffline && { opacity: 0.5 }]} pointerEvents={isOffline ? 'none' : 'auto'}>
                <TextInput style={styles.input} placeholder="Descrição" value={descFilter} onChangeText={setDescFilter} />
                <View style={styles.row}>
                    <TextInput style={[styles.input, {flex: 1, marginRight: 5}]} placeholder="Min R$" keyboardType="numeric" value={minAmount} onChangeText={setMinAmount} />
                    <TextInput style={[styles.input, {flex: 1}]} placeholder="Max R$" keyboardType="numeric" value={maxAmount} onChangeText={setMaxAmount} />
                </View>

                <View style={[styles.row, { gap: 10 }]}>
                    <CustomPicker
                        style={styles.picker}
                        selectedValue={typeFilter}
                        placeholder="Tipos (Geral)"
                        onValueChange={setTypeFilter}
                        items={[
                            { label: "Todos Tipos", value: "" },
                            { label: "Gasto", value: "Gasto" },
                            { label: "Receita", value: "Receita" }
                        ]}
                    />
                    <CustomPicker
                        style={styles.picker}
                        selectedValue={categoryFilter}
                        placeholder="Categoria"
                        onValueChange={setCategoryFilter}
                        items={[
                            { label: "Todas Categorias", value: "" },
                            { label: "Alimentação", value: "Alimentação" },
                            { label: "Transporte", value: "Transporte" },
                            { label: "Moradia", value: "Moradia" },
                            { label: "Salário", value: "Salário" },
                            { label: "Lazer", value: "Lazer" },
                            { label: "Outro", value: "Outro" }
                        ]}
                    />
                </View>
                
                <View style={[styles.row, { gap: 10 }]}>
                    <CustomPicker
                        style={styles.picker}
                        selectedValue={userFilter}
                        placeholder="Usuário"
                        onValueChange={setUserFilter}
                        items={[
                            { label: "Todos Usuários", value: "" },
                            ...users.map(u => ({ label: u.name, value: u.id }))
                        ]}
                    />
                </View>
                
                <Button title="Filtrar" onPress={loadTransactions} />
            </View>

            {loading ? <ActivityIndicator size="large" /> : (
                <FlatList
                    style={styles.list}
                    data={transactions}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <TouchableOpacity style={styles.item} activeOpacity={0.7} onPress={() => navigation.navigate('TransactionDetail', { item })}>
                            <View style={styles.itemLeft}>
                                <Text style={styles.itemDesc}>{item.description}</Text>
                                <Text style={styles.itemCat}>{item.category} • {item.userName}</Text>
                                <Text style={styles.itemDate}>{new Date(item.date).toLocaleDateString()}</Text>
                            </View>
                            <Text style={[styles.itemAmount, { color: item.type === 'Receita' ? 'green' : 'red' }]}>
                                R$ {item.amount.toFixed(2)}
                            </Text>
                        </TouchableOpacity>
                    )}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    offlineBanner: { backgroundColor: '#ff9800', padding: 10, alignItems: 'center' },
    offlineText: { color: 'white', fontWeight: 'bold' },
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    filterSection: { padding: 15, backgroundColor: 'white', borderBottomWidth: 1, borderColor: '#ddd' },
    input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 8, marginBottom: 10 },
    row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
    picker: { flex: 1, height: 40 },
    list: { padding: 10 },
    item: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, backgroundColor: 'white', marginBottom: 10, borderRadius: 8, elevation: 1 },
    itemLeft: { flex: 1 },
    itemDesc: { fontSize: 16, fontWeight: 'bold' },
    itemCat: { fontSize: 12, color: 'gray' },
    itemDate: { fontSize: 10, color: 'silver' },
    itemAmount: { fontSize: 16, fontWeight: 'bold' }
});
