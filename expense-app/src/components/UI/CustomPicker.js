import { View, Text, TouchableOpacity, StyleSheet, Platform, ActionSheetIOS } from 'react-native';
import { Picker } from '@react-native-picker/picker';

export default function CustomPicker({ optionsArray, optionSelected, setOptionSelected }) {

    if (Platform.OS === 'ios') {
        const handlePress = () => {
            const options = [...optionsArray.map(opt => opt.label), 'Cancelar'];

            ActionSheetIOS.showActionSheetWithOptions(
                {
                    options: options,
                    cancelButtonIndex: options.length - 1,
                },
                (buttonIndex) => {
                    if (buttonIndex !== options.length - 1) {
                        setOptionSelected(optionsArray[buttonIndex].value);
                    }
                }
            );
        };

        const currentOption = optionsArray.find(opt => opt.value === optionSelected);
        const displayLabel = currentOption ? currentOption.label : 'Selecione';

        return (
            <TouchableOpacity style={styles.iosButton} onPress={handlePress}>
                <Text style={styles.iosButtonText}>{displayLabel}</Text>
            </TouchableOpacity>
        );
    }

    return (
        <View style={styles.pickerContainer}>
            <Picker
                selectedValue={optionSelected}
                onValueChange={(itemValue) => setOptionSelected(itemValue)}
                style={styles.picker}
            >
                {optionsArray.map((option) => (
                    <Picker.Item
                        key={option.value}
                        label={option.label}
                        value={option.value}
                    />
                ))}
            </Picker>
        </View>
    );
}

const styles = StyleSheet.create({
    pickerContainer: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 4,
        marginBottom: 10,
        justifyContent: 'center',
    },
    picker: {
        width: '100%',
        height: 50,
    },
    iosButton: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 4,
        marginBottom: 0,
        padding: 15,
        justifyContent: 'center',
        height: 50,
    },
    iosButtonText: {
        fontSize: 16,
    }
});