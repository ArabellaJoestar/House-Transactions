import * as SQLite from 'expo-sqlite';
import { Alert } from 'react-native';

const db = SQLite.openDatabaseSync('local_finance.db');
const SERVER_URL = 'http://10.0.0.132:3000';

export const getAllExpenses = (setState) => {
    const result = db.getAllSync('SELECT * FROM expenses ORDER BY date DESC');
    setState(result);
};

export const createTransaction = ({description, amount, type, callbackFnc, callbackArr}) => {
    if (!description || !amount || !type) {
      Alert.alert("Algum dos dados não foi enviado, verifique os campos.");
      return
    }
    const id = `${Date.now().toString()}${Math.floor(Math.random() * 999999) + 10000}`;
    const date = new Date().toISOString();

    if (amount.startsWith(",")) {
        Alert.alert('ERRO', 'O valor não pode começar com "," .');
        return;
    }

    db.runSync(
      'INSERT INTO expenses (id, description, amount, type, date, synced) VALUES (?, ?, ?, ?, ?, 0)',
      id, description, parseFloat(amount), type, date
    );

    if(callbackFnc){
        callbackFnc
    }

    if(callbackArr){
        callbackArr.forEach(callbackFnc => {
            callbackFnc()
        });
    }
}

export const syncLocalDBData =  async (setState) =>{
    try {
          const unsynced = db.getAllSync('SELECT * FROM expenses WHERE synced = 0');
    
          if (unsynced.length === 0) {
            return;
          }
    
          const response = await fetch(`${SERVER_URL}/sync`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ expenses: unsynced }),
          });
    
          if (response.ok) {
            db.runSync('UPDATE expenses SET synced = 1 WHERE synced = 0');
            getAllExpenses(setState);
          } else {
            throw new Error('Falha na resposta do servidor');
          }
        } catch (error) {
            console.log(error)
          Alert.alert('Erro de Conexão', 'Não foi possível conectar ao servidor. Você está na sua rede doméstica?');
        }
}

