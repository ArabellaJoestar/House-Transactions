import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert, ActivityIndicator, Keyboard, TouchableWithoutFeedback, TouchableOpacity } from 'react-native';
import CustomPicker from '../components/CustomPicker';
import { apiCall } from '../api';

export default function TransactionDetailScreen({ route, navigation }) {
    const { item } = route.params;
    const [description, setDescription] = useState(item.description);
    const [amount, setAmount] = useState(String(item.amount));
    const [category, setCategory] = useState(item.category);
    const [type, setType] = useState(item.type);
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        if (!description || !amount) {
            Alert.alert("Atenção", "Preencha a descrição e valor.");
            return;
        }
        setLoading(true);
        try {
            await apiCall(`/api/transactions/${item.id}`, 'PUT', {
                description,
                amount: parseFloat(amount),
                category,
                type
            });
            Alert.alert("Sucesso", "Lançamento editado com sucesso!");
            navigation.goBack();
        } catch (e) {
            Alert.alert("Erro", "Erro ao editar: " + e.message);
        } finally {
            setLoading(false);
        }
    }

    const handleDelete = async () => {
        Alert.alert("Atenção", "Deseja confirmar a exclusão deste lançamento?", [
            { text: "Cancelar", style: "cancel" },
            {
                text: "Excluir", style: "destructive", onPress: async () => {
                    setLoading(true);
                    try {
                        await apiCall(`/api/transactions/${item.id}`, 'DELETE');
                        Alert.alert("Sucesso", "Excluído com sucesso!");
                        navigation.goBack();
                    } catch (e) {
                        Alert.alert("Erro", "Falha ao excluir.");
                    } finally {
                        setLoading(false);
                    }
                }
            }
        ]);
    }

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#0000ff" />
            </View>
        );
    }

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
            <View style={styles.container}>

                <Text style={styles.label}>Descrição:</Text>
                <TextInput style={styles.input} value={description} onChangeText={setDescription} />

                <Text style={styles.label}>Valor:</Text>
                <TextInput style={styles.input} keyboardType="numeric" value={amount} onChangeText={setAmount} />

                <Text style={styles.label}>Tipo:</Text>
                <View style={styles.pickerWrapper}>
                    <CustomPicker style={styles.picker}
                        selectedValue={type}
                        placeholder="Tipo"
                        onValueChange={setType}
                        items={[
                            { label: 'Gasto', value: 'Gasto' },
                            { label: 'Receita', value: 'Receita' }
                        ]} />
                </View>

                <Text style={styles.label}>Categoria:</Text>
                <View style={styles.pickerWrapper}>
                    <CustomPicker style={styles.picker}
                        selectedValue={category}
                        placeholder="Categoria"
                        onValueChange={setCategory}
                        items={[
                            { label: "Alimentação", value: "Alimentação" },
                            { label: "Transporte", value: "Transporte" },
                            { label: "Moradia", value: "Moradia" },
                            { label: "Salário", value: "Salário" },
                            { label: "Lazer", value: "Lazer" },
                            { label: "Outro", value: "Outro" }
                        ]} />
                </View>

                <View style={styles.buttonRow}>
                    <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                        <Text style={styles.btnText}>Salvar Alterações</Text>
                    </TouchableOpacity>
                    
                    <View style={{ width: 10 }} />
                    
                    <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
                        <Text style={styles.btnText}>Excluir</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </TouchableWithoutFeedback>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 25, backgroundColor: '#f5f5f5' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    label: { fontSize: 16, fontWeight: 'bold', marginTop: 15, marginBottom: 5 },
    input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, backgroundColor: '#fff', fontSize: 16 },
    pickerWrapper: { height: 55, justifyContent: 'center', marginBottom: 5 },
    picker: { flex: undefined, height: 50 },
    buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 30 },
    saveBtn: { flex: 1, backgroundColor: '#4CAF50', paddingVertical: 14, borderRadius: 8, alignItems: 'center', elevation: 2 },
    deleteBtn: { flex: 1, backgroundColor: '#f44336', paddingVertical: 14, borderRadius: 8, alignItems: 'center', elevation: 2 },
    btnText: { color: '#ffffff', fontSize: 16, fontWeight: 'bold' }
});
