import CustomButton from "../UI/CustomButton";
import { View, TextInput, StyleSheet } from 'react-native';
import CustomPicker from "../UI/CustomPicker";
import { createTransaction } from "../../utils/data-source-methods";
import { useState } from "react";

const optionsArray = [
        { label: 'Despesa', value: 'expense' },
        { label: 'Lucro', value: 'profit' }
    ]

export default function TransactionForm({callbackArr}) {
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [optionSelected, setOptionSelected] = useState('')

    const addTransaction = () => {
        createTransaction({ description: description, amount: amount, type: optionSelected, callbackArr: [() => setDescription(('')), () => setAmount(('')), () => setOptionSelected(('')), ...callbackArr] })
      };

    

    return (
        <View style={styles.container}>
            <TextInput
                placeholder="Descrição do gasto"
                value={description}
                onChangeText={setDescription}
                style={styles.input}
            />
            <TextInput
                placeholder="Valor"
                value={amount}
                onChangeText={setAmount}
                keyboardType="numeric"
                style={styles.input}
            />
            <CustomPicker optionsArray={optionsArray}
            optionSelected={optionSelected}setOptionSelected={setOptionSelected} />


            <CustomButton
                title="Salvar"
                color="#12a11cca"
                onPress={addTransaction} />
        </View>
    )

}

const styles = StyleSheet.create({
    container: { marginBottom: 10, zIndex: 1 },
    input: { borderWidth: 1, borderColor: '#ccc', marginBottom: 10, padding: 10, borderRadius: 4, height: 50 }
});