import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Platform,
    Alert,
    ActivityIndicator,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import apiClient from '../api/apiClient';

interface KundliCreationScreenProps {
    onKundliCreated: (userId: string) => void;
}

export default function KundliCreationScreen({ onKundliCreated }: KundliCreationScreenProps) {
    const [step, setStep] = useState(1);
    const [name, setName] = useState('');
    const [birthDate, setBirthDate] = useState(new Date());
    const [birthTime, setBirthTime] = useState(new Date());
    const [birthPlace, setBirthPlace] = useState('');
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);
    const [isCreating, setIsCreating] = useState(false);

    const indianCities = [
        { name: 'Mumbai, Maharashtra', lat: 19.0760, lon: 72.8777 },
        { name: 'Delhi, Delhi', lat: 28.7041, lon: 77.1025 },
        { name: 'Bangalore, Karnataka', lat: 12.9716, lon: 77.5946 },
        { name: 'Hyderabad, Telangana', lat: 17.3850, lon: 78.4867 },
        { name: 'Chennai, Tamil Nadu', lat: 13.0827, lon: 80.2707 },
        { name: 'Kolkata, West Bengal', lat: 22.5726, lon: 88.3639 },
        { name: 'Pune, Maharashtra', lat: 18.5204, lon: 73.8567 },
        { name: 'Ahmedabad, Gujarat', lat: 23.0225, lon: 72.5714 },
        { name: 'Jaipur, Rajasthan', lat: 26.9124, lon: 75.7873 },
        { name: 'Lucknow, Uttar Pradesh', lat: 26.8467, lon: 80.9462 },
    ];

    const handleNext = () => {
        if (step === 1 && !name.trim()) {
            Alert.alert('Required', 'Please enter your name');
            return;
        }
        if (step === 4 && !birthPlace.trim()) {
            Alert.alert('Required', 'Please select your birth place');
            return;
        }
        if (step < 4) {
            setStep(step + 1);
        } else {
            handleSubmit();
        }
    };

    const handleBack = () => {
        if (step > 1) {
            setStep(step - 1);
        }
    };

    const handleSubmit = async () => {
        setIsCreating(true);

        try {
            // Find city coordinates
            const selectedCity = indianCities.find(city =>
                city.name.toLowerCase() === birthPlace.toLowerCase()
            );

            const birthPlaceData = selectedCity || {
                name: birthPlace,
                lat: 28.6139, // Default to Delhi
                lon: 77.2090,
                timezone: 'Asia/Kolkata', // Ensure timezone is set
            };

            // Call backend using API Client (which automatically sends x-user-id)
            // We use the 'protected' route now because our middleware allows guest IDs
            const response = await apiClient.createKundli({
                birthDate: birthDate.toISOString(),
                birthTime: {
                    hour: birthTime.getHours(),
                    minute: birthTime.getMinutes(),
                },
                birthPlace: {
                    name: birthPlaceData.name,
                    latitude: birthPlaceData.lat,
                    longitude: birthPlaceData.lon,
                    timezone: 'Asia/Kolkata',
                },
            });

            if (response.success) {
                // Determine user ID to pass back
                // With guest mode, apiClient sends our ID, so backend likely used it or we can just proceed.
                // If backend returns a user associated with the kundli, it's safer, but passing existing is fine too.
                // The 'create' endpoint returns { success: true, data: kundli }.

                // We'll just callback with success. App.tsx manages the ID primarily.
                // But let's pass null or the current ID if we had access, 
                // actually App.tsx handles the callback logic.
                // We'll pass a placeholder since apiClient manages the ID context now.
                onKundliCreated('guest-user'); // Value ignored by App.tsx logic largely but needed for type
            } else {
                throw new Error(response.error || 'Failed to create Kundli');
            }
        } catch (error: any) {
            console.error('Kundli creation error:', error);
            Alert.alert('Error', error.message || 'Failed to create Kundli. Please check your connection.');
        } finally {
            setIsCreating(false);
        }
    };

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                    <View style={styles.stepContainer}>
                        <Text style={styles.stepTitle}>What's your name?</Text>
                        <Text style={styles.stepSubtitle}>
                            This will personalize your astrological readings
                        </Text>
                        <TextInput
                            style={styles.input}
                            value={name}
                            onChangeText={setName}
                            placeholder="Enter your full name"
                            placeholderTextColor="#666"
                            autoFocus
                        />
                    </View>
                );

            case 2:
                return (
                    <View style={styles.stepContainer}>
                        <Text style={styles.stepTitle}>When were you born?</Text>
                        <Text style={styles.stepSubtitle}>
                            Select your date of birth
                        </Text>

                        <TouchableOpacity
                            style={styles.dateButton}
                            onPress={() => setShowDatePicker(true)}
                        >
                            <Text style={styles.dateButtonText}>
                                📅 {birthDate.toLocaleDateString('en-IN', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric',
                                })}
                            </Text>
                        </TouchableOpacity>

                        {showDatePicker && (
                            <DateTimePicker
                                value={birthDate}
                                mode="date"
                                display="spinner"
                                onChange={(event, selectedDate) => {
                                    setShowDatePicker(Platform.OS === 'ios');
                                    if (selectedDate) {
                                        setBirthDate(selectedDate);
                                    }
                                }}
                                maximumDate={new Date()}
                                minimumDate={new Date(1900, 0, 1)}
                            />
                        )}
                    </View>
                );

            case 3:
                return (
                    <View style={styles.stepContainer}>
                        <Text style={styles.stepTitle}>What time were you born?</Text>
                        <Text style={styles.stepSubtitle}>
                            Exact time is important for accurate predictions
                        </Text>

                        <TouchableOpacity
                            style={styles.dateButton}
                            onPress={() => setShowTimePicker(true)}
                        >
                            <Text style={styles.dateButtonText}>
                                🕐 {birthTime.toLocaleTimeString('en-IN', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    hour12: true,
                                })}
                            </Text>
                        </TouchableOpacity>

                        {showTimePicker && (
                            <DateTimePicker
                                value={birthTime}
                                mode="time"
                                display="spinner"
                                onChange={(event, selectedTime) => {
                                    setShowTimePicker(Platform.OS === 'ios');
                                    if (selectedTime) {
                                        setBirthTime(selectedTime);
                                    }
                                }}
                            />
                        )}

                        <Text style={styles.helpText}>
                            💡 If you don't know exact time, select approximate time
                        </Text>
                    </View>
                );

            case 4:
                return (
                    <View style={styles.stepContainer}>
                        <Text style={styles.stepTitle}>Where were you born?</Text>
                        <Text style={styles.stepSubtitle}>
                            Select your birth city
                        </Text>

                        <ScrollView style={styles.cityList} showsVerticalScrollIndicator={false}>
                            {indianCities.map((city, index) => (
                                <TouchableOpacity
                                    key={index}
                                    style={[
                                        styles.cityButton,
                                        birthPlace === city.name && styles.cityButtonSelected,
                                    ]}
                                    onPress={() => setBirthPlace(city.name)}
                                >
                                    <Text
                                        style={[
                                            styles.cityButtonText,
                                            birthPlace === city.name && styles.cityButtonTextSelected,
                                        ]}
                                    >
                                        📍 {city.name}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                );

            default:
                return null;
        }
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>🌟 Create Your Kundli</Text>
                <Text style={styles.headerSubtitle}>
                    Step {step} of 4
                </Text>
            </View>

            {/* Progress Bar */}
            <View style={styles.progressBar}>
                {[1, 2, 3, 4].map((s) => (
                    <View
                        key={s}
                        style={[
                            styles.progressDot,
                            s <= step && styles.progressDotActive,
                        ]}
                    />
                ))}
            </View>

            {/* Step Content */}
            <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
                {renderStep()}
            </ScrollView>

            {/* Buttons */}
            <View style={styles.buttonContainer}>
                {step > 1 && (
                    <TouchableOpacity style={styles.backButton} onPress={handleBack} disabled={isCreating}>
                        <Text style={styles.backButtonText}>← Back</Text>
                    </TouchableOpacity>
                )}

                <TouchableOpacity
                    style={[styles.nextButton, step === 1 && styles.nextButtonFull]}
                    onPress={handleNext}
                    disabled={isCreating}
                >
                    {isCreating ? (
                        <ActivityIndicator color="#ffffff" />
                    ) : (
                        <Text style={styles.nextButtonText}>
                            {step === 4 ? 'Create Kundli ✨' : 'Next →'}
                        </Text>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f0f1e',
    },
    header: {
        paddingTop: 60,
        paddingBottom: 20,
        paddingHorizontal: 20,
        backgroundColor: '#1a1a2e',
        borderBottomWidth: 1,
        borderBottomColor: '#9d4edd',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#ffffff',
        marginBottom: 5,
    },
    headerSubtitle: {
        fontSize: 14,
        color: '#9d4edd',
    },
    progressBar: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 20,
        gap: 10,
    },
    progressDot: {
        width: 40,
        height: 4,
        backgroundColor: '#333',
        borderRadius: 2,
    },
    progressDotActive: {
        backgroundColor: '#9d4edd',
    },
    content: {
        flex: 1,
    },
    contentContainer: {
        padding: 20,
    },
    stepContainer: {
        flex: 1,
    },
    stepTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#ffffff',
        marginBottom: 10,
    },
    stepSubtitle: {
        fontSize: 16,
        color: '#999',
        marginBottom: 30,
    },
    input: {
        backgroundColor: '#1a1a2e',
        borderWidth: 1,
        borderColor: '#9d4edd',
        borderRadius: 12,
        padding: 15,
        fontSize: 16,
        color: '#ffffff',
    },
    dateButton: {
        backgroundColor: '#1a1a2e',
        borderWidth: 1,
        borderColor: '#9d4edd',
        borderRadius: 12,
        padding: 20,
        alignItems: 'center',
    },
    dateButtonText: {
        fontSize: 18,
        color: '#ffffff',
        fontWeight: '600',
    },
    helpText: {
        fontSize: 14,
        color: '#9d4edd',
        marginTop: 15,
        textAlign: 'center',
    },
    cityList: {
        maxHeight: 400,
    },
    cityButton: {
        backgroundColor: '#1a1a2e',
        borderWidth: 1,
        borderColor: '#333',
        borderRadius: 12,
        padding: 15,
        marginBottom: 10,
    },
    cityButtonSelected: {
        borderColor: '#9d4edd',
        backgroundColor: '#9d4edd20',
    },
    cityButtonText: {
        fontSize: 16,
        color: '#ffffff',
    },
    cityButtonTextSelected: {
        color: '#9d4edd',
        fontWeight: '600',
    },
    buttonContainer: {
        flexDirection: 'row',
        padding: 20,
        gap: 10,
    },
    backButton: {
        flex: 1,
        backgroundColor: '#333',
        padding: 18,
        borderRadius: 12,
        alignItems: 'center',
    },
    backButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '600',
    },
    nextButton: {
        flex: 2,
        backgroundColor: '#9d4edd',
        padding: 18,
        borderRadius: 12,
        alignItems: 'center',
    },
    nextButtonFull: {
        flex: 1,
    },
    nextButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
