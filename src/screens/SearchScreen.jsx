import { View, Text, TextInput, TouchableOpacity, Animated, Keyboard } from 'react-native'
import React, { useContext, useEffect, useRef, useState } from 'react'
import { Feather, FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons'
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MainContext } from '../contexts/MainScreen';
import { CONFIG } from '../../config';
import { COLORS } from '../theme/colors';

export default function SearchScreen({ navigation }) {
    const [results, setResults] = useState([]);
    const [recientes, setRecientes] = useState([]);
    const [searchText, setSearchText] = useState('');
    const { setDestination, position, radio, setRegion, setRuta } = useContext(MainContext);
    const inputRef = useRef(null);
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
        setTimeout(() => inputRef.current?.focus(), 300);
    }, []);

    const saveReciente = async (place) => {
        let aux = [place, ...recientes].slice(0, 6);
        await AsyncStorage.setItem('places', JSON.stringify(aux));
    }

    const getRecientes = async () => {
        const arr = await AsyncStorage.getItem('places');
        if (arr) {
            setRecientes(JSON.parse(arr));
        }
    }

    useEffect(() => {
        getRecientes();
    }, [])

    const getSites = (value) => {
        setSearchText(value);
        if (value == "" || value.trim() == "" || value == null) {
            setResults([]);
            return;
        }

        const requestData = {
            input: value,
            locationBias: {
                circle: {
                    center: position,
                    radius: 20000.0
                }
            },
            languageCode: 'es'
        };

        const headers = {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': CONFIG.apiKey
        };

        axios.post(CONFIG.uriMap, requestData, { headers })
            .then(response => {
                setResults(response.data.suggestions || []);
            })
            .catch(error => {
                console.error('Error en la solicitud:', error.response?.status);
            });
    }

    const positionDestination = (value) => {
        Keyboard.dismiss();
        axios.get(`https://maps.googleapis.com/maps/api/place/details/json?place_id=${value.placePrediction.placeId}&key=${CONFIG.apiKey}`)
            .then(response => {
                const { name, formatted_address, geometry } = response.data.result;
                const { lat, lng } = geometry.location;
                setDestination({ longitude: lng, latitude: lat });
                setRuta({ latitude: lat, longitude: lng, name, address: formatted_address });
                saveReciente({ latitude: lat, longitude: lng, name, address: formatted_address });
                changeRegion(lat, lng);
                navigation.navigate('mapa');
            })
            .catch(error => {
                console.log(error);
            })
    }

    const changeRegion = (lat, lng) => {
        const baseDelta = 0.005;
        const factor = Math.log10(radio + 1);
        setRegion({
            latitude: lat - 0.004,
            longitude: lng,
            latitudeDelta: baseDelta * factor,
            longitudeDelta: baseDelta * factor
        });
    }

    const positionSaved = (place) => {
        Keyboard.dismiss();
        const { latitude, longitude, name, address } = place;
        setDestination({ longitude, latitude });
        setRuta({ latitude, longitude, name, address });
        changeRegion(latitude, longitude);
        navigation.navigate('mapa');
    }

    return (
        <Animated.View style={{
            flex: 1, backgroundColor: COLORS.darkBg,
            opacity: fadeAnim,
        }}>
            {/* Barra de búsqueda */}
            <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
                <View style={{
                    flexDirection: 'row', alignItems: 'center',
                    backgroundColor: COLORS.cardBg,
                    borderRadius: 16, paddingHorizontal: 16,
                    borderWidth: 1, borderColor: COLORS.border,
                }}>
                    <Feather name="search" size={20} color={COLORS.textSecondary} />
                    <TextInput
                        ref={inputRef}
                        onChangeText={getSites}
                        value={searchText}
                        style={{
                            flex: 1, fontSize: 16, padding: 16, paddingLeft: 12,
                            color: COLORS.textPrimary,
                            fontWeight: '500',
                        }}
                        placeholder='Busca una dirección o lugar...'
                        placeholderTextColor={COLORS.textMuted}
                        returnKeyType="search"
                    />
                    {searchText.length > 0 && (
                        <TouchableOpacity onPress={() => { setSearchText(''); setResults([]); }}>
                            <Ionicons name="close-circle" size={20} color={COLORS.textMuted} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Resultados de búsqueda */}
            {results.length > 0 && (
                <View style={{ paddingHorizontal: 16, marginTop: 8 }}>
                    {results.map((x, index) => (
                        <TouchableOpacity
                            key={index}
                            activeOpacity={0.7}
                            onPress={() => positionDestination(x)}
                            style={{
                                flexDirection: 'row', alignItems: 'center',
                                paddingVertical: 14, paddingHorizontal: 4,
                                borderBottomWidth: 1, borderBottomColor: COLORS.border,
                            }}>
                            <View style={{
                                width: 40, height: 40, borderRadius: 12,
                                backgroundColor: COLORS.primarySoft,
                                justifyContent: 'center', alignItems: 'center',
                            }}>
                                <Ionicons name="location" size={18} color={COLORS.primary} />
                            </View>
                            <Text style={{
                                flex: 1, marginLeft: 14, color: COLORS.textPrimary,
                                fontSize: 15, fontWeight: '500',
                            }} numberOfLines={2}>
                                {x.placePrediction.text.text}
                            </Text>
                            <Ionicons name="arrow-forward" size={16} color={COLORS.textMuted} />
                        </TouchableOpacity>
                    ))}
                </View>
            )}

            {/* Recientes */}
            {results.length === 0 && recientes.length > 0 && (
                <View style={{ paddingHorizontal: 16, marginTop: 20 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                        <MaterialCommunityIcons name="history" size={18} color={COLORS.textSecondary} />
                        <Text style={{
                            fontSize: 14, marginLeft: 8, fontWeight: '700',
                            color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5,
                        }}>
                            Recientes
                        </Text>
                    </View>
                    {recientes.map((x, index) => (
                        <TouchableOpacity
                            key={index}
                            activeOpacity={0.7}
                            onPress={() => positionSaved(x)}
                            style={{
                                flexDirection: 'row', alignItems: 'center',
                                paddingVertical: 14, paddingHorizontal: 4,
                                borderBottomWidth: 1, borderBottomColor: COLORS.border,
                            }}>
                            <View style={{
                                width: 40, height: 40, borderRadius: 12,
                                backgroundColor: COLORS.cyanSoft,
                                justifyContent: 'center', alignItems: 'center',
                            }}>
                                <MaterialCommunityIcons name="clock-outline" size={18} color={COLORS.cyan} />
                            </View>
                            <View style={{ flex: 1, marginLeft: 14 }}>
                                <Text style={{ color: COLORS.textPrimary, fontSize: 15, fontWeight: '600' }} numberOfLines={1}>
                                    {x.name}
                                </Text>
                                <Text style={{ color: COLORS.textMuted, fontSize: 12, marginTop: 2 }} numberOfLines={1}>
                                    {x.address}
                                </Text>
                            </View>
                            <Ionicons name="arrow-forward" size={16} color={COLORS.textMuted} />
                        </TouchableOpacity>
                    ))}
                </View>
            )}

            {/* Estado vacío */}
            {results.length === 0 && recientes.length === 0 && (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 }}>
                    <MaterialCommunityIcons name="map-search" size={48} color={COLORS.textMuted} />
                    <Text style={{ color: COLORS.textSecondary, fontSize: 15, textAlign: 'center', marginTop: 16, fontWeight: '500' }}>
                        Busca una dirección, lugar o punto de interés
                    </Text>
                </View>
            )}
        </Animated.View>
    )
}