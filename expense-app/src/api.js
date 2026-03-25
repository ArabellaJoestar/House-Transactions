import AsyncStorage from '@react-native-async-storage/async-storage';

let baseURL = '';

export const setBaseURL = async (ip) => {
  baseURL = `http://${ip}:3000`;
  await AsyncStorage.setItem('serverIP', ip);
};

export const getBaseURL = async () => {
  if (!baseURL) {
    const ip = await AsyncStorage.getItem('serverIP');
    if (ip) {
      baseURL = `http://${ip}:3000`;
    }
  }
  return baseURL;
};

export const apiCall = async (endpoint, method = 'GET', body = null) => {
  const url = await getBaseURL();
  if (!url) throw new Error("Server IP not set");

  const options = {
    method,
    headers: {
      'Content-Type': 'application/json'
    }
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), 250); 
  try {
    const response = await fetch(`${url}${endpoint}`, { ...options, signal: controller.signal });
    clearTimeout(id);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'API Error');
    return data;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
};

export const saveOfflineTransaction = async (tx) => {
  const current = await AsyncStorage.getItem('@offline_txs');
  const txs = current ? JSON.parse(current) : [];
  txs.push({ ...tx, date: new Date().toISOString(), id: `local_${Date.now()}` });
  await AsyncStorage.setItem('@offline_txs', JSON.stringify(txs));
};

export const syncOfflineTransactions = async () => {
  try {
    const current = await AsyncStorage.getItem('@offline_txs');
    if (!current) return;
    const txs = JSON.parse(current);
    if (txs.length === 0) return;

    const url = await getBaseURL();
    if (!url) return;

    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 3000);

    const res = await fetch(`${url}/api/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transactions: txs }),
      signal: controller.signal
    });

    clearTimeout(id);
    if (res.ok) {
      await AsyncStorage.removeItem('@offline_txs');
    }
  } catch (e) {
  }
};
