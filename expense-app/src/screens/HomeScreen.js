import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, Button, FlatList, StyleSheet, Alert, TouchableOpacity, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import CustomPicker from '../components/CustomPicker';
import { apiCall, saveOfflineTransaction, syncOfflineTransactions } from '../api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function HomeScreen({ navigation }) {
    const [transactions, setTransactions] = useState([]);
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('Alimentação');
    const [type, setType] = useState('Gasto');
    const [loading, setLoading] = useState(false);

    useFocusEffect(
        useCallback(() => {
            loadTransactions();
        }, [])
    );

    const loadTransactions = async () => {
        try {
            await syncOfflineTransactions();
            const data = await apiCall('/api/transactions?limit=20');

            await AsyncStorage.setItem('@cached_txs', JSON.stringify(data.slice(0, 20)));

            const offline = await AsyncStorage.getItem('@offline_txs');
            const offlineTxs = offline ? JSON.parse(offline) : [];

            setTransactions([...offlineTxs.reverse(), ...data].slice(0, 20));
        } catch (e) {
            const offline = await AsyncStorage.getItem('@offline_txs');
            const offlineTxs = offline ? JSON.parse(offline) : [];
            const cached = await AsyncStorage.getItem('@cached_txs');
            const cachedTxs = cached ? JSON.parse(cached) : [];

            setTransactions([...offlineTxs.reverse(), ...cachedTxs].slice(0, 20));
        }
    };

    const handleSave = async () => {
        if (!description || !amount) {
            Alert.alert("Atenção", "Preencha a descrição e valor.");
            return;
        }
        setLoading(true);
        try {
            const userId = await AsyncStorage.getItem('userId');
            const userName = await AsyncStorage.getItem('userName');

            const txData = {
                description,
                amount: parseFloat(amount),
                category,
                type,
                userId,
                userName
            };

            try {
                await apiCall('/api/transactions', 'POST', txData);
                Alert.alert("Sucesso", "Lançamento salvo no servidor!");
            } catch (networkErr) {
                await saveOfflineTransaction(txData);
                Alert.alert("Lançamento Computado", "Você parece estar offline ou fora de casa. O gasto foi salvo e será enviado assim que a rede do servidor for encontrada!");
            }

            setDescription('');
            setAmount('');
            loadTransactions();
        } catch (e) {
            Alert.alert("Erro", "Falha interna: " + e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            {/* Lançamento (Entry) Area */}
            <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
                <View style={styles.entrySection}>
                    <Text style={styles.title}>Novo Lançamento</Text>
                    <TextInput style={styles.input} placeholder="Descrição" value={description} onChangeText={setDescription} />
                    <TextInput style={styles.input} placeholder="Valor" keyboardType="numeric" value={amount} onChangeText={setAmount} />

                    <View style={[styles.row, { gap: 10 }]}>
                        <CustomPicker
                            style={styles.picker}
                            selectedValue={type}
                            placeholder="Selecione o Tipo"
                            onValueChange={(v) => setType(v)}
                            items={[
                                { label: "Gasto", value: "Gasto" },
                                { label: "Receita", value: "Receita" }
                            ]}
                        />
                        <CustomPicker
                            style={styles.picker}
                            selectedValue={category}
                            placeholder="Categoria"
                            onValueChange={(v) => setCategory(v)}
                            items={[
                                { label: "Alimentação", value: "Alimentação" },
                                { label: "Transporte", value: "Transporte" },
                                { label: "Moradia", value: "Moradia" },
                                { label: "Salário", value: "Salário" },
                                { label: "Lazer", value: "Lazer" },
                                { label: "Outro", value: "Outro" }
                            ]}
                        />
                    </View>

                    <Button title={loading ? "Salvando..." : "Salvar"} onPress={handleSave} disabled={loading} color="#4CAF50" />
                </View>
            </TouchableWithoutFeedback>

            {/* Listagem (Recent Transactions) Area */}
            <View style={styles.listSection}>
                <Text style={styles.title}>Lançamentos Recentes</Text>
                <FlatList
                    keyboardShouldPersistTaps="handled"
                    onScrollBeginDrag={Keyboard.dismiss}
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
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    entrySection: { padding: 20, backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#e0e0e0', elevation: 2 },
    listSection: { flex: 1, padding: 20 },
    title: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
    input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 10 },
    row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
    picker: { flex: 1, height: 50 },
    item: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, backgroundColor: 'white', marginBottom: 10, borderRadius: 8, elevation: 1 },
    itemLeft: { flex: 1 },
    itemDesc: { fontSize: 16, fontWeight: 'bold' },
    itemCat: { fontSize: 12, color: 'gray' },
    itemAmount: { fontSize: 16, fontWeight: 'bold' },
    itemDate: { fontSize: 10, color: 'silver' },
});
