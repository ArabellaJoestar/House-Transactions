import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, FlatList, StyleSheet } from 'react-native';

export default function CustomPicker({ selectedValue, onValueChange, items, placeholder, style }) {
    const [modalVisible, setModalVisible] = useState(false);
    const selectedItem = items.find(i => String(i.value) === String(selectedValue));

    return (
        <View style={[styles.container, style]}>
            <TouchableOpacity style={styles.button} onPress={() => setModalVisible(true)}>
                <Text style={styles.buttonText} numberOfLines={1}>
                    {selectedItem ? selectedItem.label : placeholder}
                </Text>
            </TouchableOpacity>
            
            <Modal visible={modalVisible} transparent={true} animationType="fade" onRequestClose={() => setModalVisible(false)}>
                <TouchableOpacity style={styles.modalBg} activeOpacity={1} onPress={() => setModalVisible(false)}>
                    <View style={styles.modalContainer}>
                        <FlatList
                            data={items}
                            keyExtractor={item => String(item.value)}
                            renderItem={({ item }) => (
                                <TouchableOpacity style={styles.item} onPress={() => {
                                    onValueChange(item.value);
                                    setModalVisible(false);
                                }}>
                                    <Text style={[styles.itemText, String(selectedValue) === String(item.value) && styles.selectedText]}>
                                        {item.label}
                                    </Text>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    button: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        padding: 10,
        backgroundColor: '#fff',
        height: 40,
        justifyContent: 'center'
    },
    buttonText: { fontSize: 14, color: '#333' },
    modalBg: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center'
    },
    modalContainer: {
        width: '80%',
        maxHeight: '70%',
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 10,
        elevation: 5,
        shadowColor: '#000',
        shadowOpacity: 0.25,
        shadowRadius: 5,
        shadowOffset: { width: 0, height: 2 }
    },
    item: {
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#eee'
    },
    itemText: {
        fontSize: 16,
        textAlign: 'center',
        color: '#333'
    },
    selectedText: {
        fontWeight: 'bold',
        color: '#007AFF'
    }
});
