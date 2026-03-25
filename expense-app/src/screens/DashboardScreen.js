import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { apiCall } from '../api';

export default function DashboardScreen() {
    const [data, setData] = useState({ summary: [], byCategory: [] });
    const [loading, setLoading] = useState(false);
    const [isOffline, setIsOffline] = useState(false);

    useFocusEffect(
        useCallback(() => {
            loadDashboard();
        }, [])
    );

    const loadDashboard = async () => {
        setLoading(true);
        try {
            const result = await apiCall('/api/dashboard');
            setData(result);
            setIsOffline(false);
        } catch (e) {
            setIsOffline(true);
        } finally {
            setLoading(false);
        }
    };

    const totalIncome = data.summary.find(d => d.type === 'Receita')?.total || 0;
    const totalExpense = data.summary.find(d => d.type === 'Gasto')?.total || 0;
    const balance = totalIncome - totalExpense;

    return (
        <ScrollView style={styles.container}>
            {isOffline && (
                <View style={{ backgroundColor: '#ff9800', padding: 10, alignItems: 'center' }}>
                    <Text style={{ color: 'white', fontWeight: 'bold' }}>Modo Offline - Dashboard indisponível.</Text>
                </View>
            )}
            
            {loading ? <ActivityIndicator size="large" style={{ marginTop: 50 }} /> : (
                <View style={styles.content}>
                    
                    <View style={[styles.card, styles.balanceCard, { backgroundColor: balance >= 0 ? '#e8f5e9' : '#ffebee' }]}>
                        <Text style={styles.balanceLabel}>Saldo Atual</Text>
                        <Text style={[styles.balanceValue, { color: balance >= 0 ? 'green' : 'red' }]}>
                            R$ {balance.toFixed(2)}
                        </Text>
                    </View>

                    <View style={styles.rowCards}>
                        <View style={[styles.card, { flex: 1, marginRight: 5, backgroundColor: '#e8f5e9' }]}>
                            <Text style={styles.label}>Receitas</Text>
                            <Text style={[styles.value, { color: 'green' }]}>R$ {totalIncome.toFixed(2)}</Text>
                        </View>
                        <View style={[styles.card, { flex: 1, marginLeft: 5, backgroundColor: '#ffebee' }]}>
                            <Text style={styles.label}>Gastos</Text>
                            <Text style={[styles.value, { color: 'red' }]}>R$ {totalExpense.toFixed(2)}</Text>
                        </View>
                    </View>

                    <Text style={styles.sectionTitle}>Por Categoria</Text>
                    
                    {data.byCategory.length === 0 ? <Text style={styles.empty}>Nenhum dado encontrado.</Text> : null}
                    
                    {data.byCategory.map((cat, idx) => (
                        <View key={idx} style={styles.categoryRow}>
                            <View style={styles.catLeft}>
                                <Text style={styles.catName}>{cat.category}</Text>
                                <Text style={styles.catType}>{cat.type}</Text>
                            </View>
                            <Text style={[styles.catTotal, { color: cat.type === 'Receita' ? 'green' : 'red' }]}>
                                R$ {Number(cat.total).toFixed(2)}
                            </Text>
                        </View>
                    ))}
                    
                </View>
            )}
            {isOffline && <View style={{ height: 200, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ color: 'gray' }}>Conecte-se à rede da casa para ver o Dashboard atualizado.</Text>
            </View>}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    content: { padding: 20 },
    card: { padding: 20, backgroundColor: 'white', borderRadius: 10, elevation: 2, marginBottom: 15, alignItems: 'center' },
    balanceCard: { padding: 30 },
    balanceLabel: { fontSize: 16, color: 'gray', marginBottom: 5 },
    balanceValue: { fontSize: 32, fontWeight: 'bold' },
    rowCards: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    label: { fontSize: 14, color: 'gray', marginBottom: 5 },
    value: { fontSize: 20, fontWeight: 'bold' },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
    categoryRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, backgroundColor: 'white', marginBottom: 10, borderRadius: 8, elevation: 1 },
    catLeft: { flex: 1 },
    catName: { fontSize: 16, fontWeight: 'bold' },
    catType: { fontSize: 12, color: 'gray' },
    catTotal: { fontSize: 16, fontWeight: 'bold' },
    empty: { textAlign: 'center', color: 'gray', fontStyle: 'italic' }
});
