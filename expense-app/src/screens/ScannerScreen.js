import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Button, TextInput, Alert, ActivityIndicator } from 'react-native';
import { Camera, CameraView, useCameraPermissions } from 'expo-camera';
import { apiCall, setBaseURL } from '../api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ScannerScreen({ navigation }) {
    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);
    const [userName, setUserName] = useState('');
    const [foundIp, setFoundIp] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkExistingData = async () => {
            try {
                const ip = await AsyncStorage.getItem('serverIP');
                const userId = await AsyncStorage.getItem('userId');
                if (ip && userId) {
                    navigation.replace('Main');
                } else {
                    setLoading(false);
                }
            } catch (e) {
                setLoading(false);
            }
        };
        checkExistingData();
    }, []);

    if (loading) {
        return (
            <View style={[styles.container, { justifyContent: 'center' }]}>
                <ActivityIndicator size="large" color="#0000ff" />
                <Text>Verificando acesso armazenado...</Text>
            </View>
        );
    }

    if (!permission) {
        return <View />;
    }

    if (!permission.granted) {
        return (
            <View style={styles.container}>
                <Text style={styles.text}>Precisamos da sua permissão para usar a câmera e ler o QR Code do servidor.</Text>
                <Button onPress={requestPermission} title="Conceder Permissão" />
            </View>
        );
    }

    const handleBarCodeScanned = async ({ type, data }) => {
        setScanned(true);
        try {
            const ipMatch = data.match(/http:\/\/([^:]+):3000/);
            const ip = ipMatch ? ipMatch[1] : data;
            
            await setBaseURL(ip);
            setFoundIp(ip);
            Alert.alert('Servidor Encontrado!', `IP: ${ip}\nAguarde a verificação...`);
            
            setLoading(true);
            const status = await apiCall('/api/status');
            
            if (!status.setupRequired) {
                // Existe usuário, então vamos tentar registrar se for novo aparelho
                // ou apenas entrar. A regra é registrar toda vez no celular novo?
                // Actually if it's not setupRequired, the user is already set or this is a new device?
                // The prompt says: "A primeira entrada no APP deve registrar um nome".
            }
            
            setLoading(false);
        } catch (e) {
            setLoading(false);
            Alert.alert('Erro', 'Código QR inválido ou servidor inacessível.');
        }
    };

    const handleRegister = async () => {
        if (!userName.trim()) {
            Alert.alert('Erro', 'Por favor, insira seu nome.');
            return;
        }
        setLoading(true);
        try {
            const res = await apiCall('/api/setup', 'POST', { name: userName });
            if (res.success) {
                await AsyncStorage.setItem('userId', res.user.id);
                await AsyncStorage.setItem('userName', res.user.name);
                navigation.replace('Main');
            }
        } catch (e) {
            Alert.alert('Erro', 'Erro ao registrar: ' + e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            {!foundIp ? (
                <>
                    <Text style={styles.title}>Escaneie o QR Code do Servidor</Text>
                    <View style={styles.cameraContainer}>
                        <CameraView
                            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
                            barcodeScannerSettings={{
                                barcodeTypes: ["qr"],
                            }}
                            style={StyleSheet.absoluteFillObject}
                        />
                    </View>
                    {scanned && <Button title={'Tentar Novamente'} onPress={() => setScanned(false)} />}
                </>
            ) : (
                <View style={styles.formContainer}>
                    <Text style={styles.title}>Conectado: {foundIp}</Text>
                    <Text style={styles.subtitle}>Digite seu nome para acessar/registrar:</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Seu Nome"
                        value={userName}
                        onChangeText={setUserName}
                    />
                    {loading ? (
                        <ActivityIndicator size="large" color="#0000ff" />
                    ) : (
                        <Button title="Entrar" onPress={handleRegister} />
                    )}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    title: { fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
    subtitle: { fontSize: 16, marginBottom: 10 },
    text: { textAlign: 'center', marginBottom: 20 },
    cameraContainer: { width: 300, height: 300, overflow: 'hidden', borderRadius: 20, marginBottom: 20 },
    formContainer: { width: '100%', alignItems: 'center' },
    input: { width: '80%', height: 40, borderColor: 'gray', borderWidth: 1, marginBottom: 20, paddingHorizontal: 10, borderRadius: 5 }
});
