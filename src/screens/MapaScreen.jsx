import { View, Text, Image, TouchableOpacity, Alert, Animated, Dimensions } from 'react-native'
import React, { useContext, useEffect, useLayoutEffect, useState, useRef } from 'react'
import MapView, { Circle, Marker, PROVIDER_GOOGLE } from 'react-native-maps'
import { customMapStyle } from '../utils/CustomStyle'
import { Feather, FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons'
import * as Location from 'expo-location';
import Slider from '@react-native-community/slider';
import { MainContext } from '../contexts/MainScreen'
import * as Notifications from 'expo-notifications';
import { useRewardedAd } from 'react-native-google-mobile-ads'
import { getDistance } from 'geolib'
import { useNavigation } from '@react-navigation/native'
import ModalPermise from './ModalPermise'
import { COLORS, SHADOWS } from '../theme/colors';

const { width } = Dimensions.get('window');

export default function MapaScreen({ navigation }) {
    const [isModal, setIsModal] = useState(true);
    const { isLoaded, isClosed, load, show } = useRewardedAd('ca-app-pub-7986550598269480/8581042412');
    const {

        setProgramado, destination, setDestination, setInitialPosition,
        radio, ruta, setRadio, position, setPosition, region, setLlego, setRegion,
        saveTrip
    } = useContext(MainContext);
    const navigate = useNavigation();
    const sheetAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (!isModal) {
            Animated.spring(sheetAnim, {
                toValue: 1,
                friction: 8,
                tension: 40,
                useNativeDriver: true,
            }).start();
        }
    }, [isModal, destination]);

    useLayoutEffect(() => {
        navigate.setOptions({
            headerRight: () => (
                destination && (
                    <TouchableOpacity
                        onPress={() => {
                            setDestination(null);
                            navigate.navigate('search');
                        }}
                        style={{
                            flexDirection: 'row', alignItems: 'center',
                            backgroundColor: COLORS.dangerSoft, borderRadius: 20,
                            marginRight: 5, minHeight: 44, paddingHorizontal: 16,
                        }}>
                        <Ionicons name="close-circle" size={16} color={COLORS.danger} />
                        <Text style={{ color: COLORS.danger, fontSize: 13, fontWeight: '700', marginLeft: 5 }}>
                            Cambiar
                        </Text>
                    </TouchableOpacity>
                )
            ),
        });
    }, [destination]);

    const requestPermissions = async () => {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permiso denegado', 'Se necesita permiso para acceder a la ubicación');
            navigation.goBack();
        } else {
            const { status } = await Location.requestBackgroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permiso denegado', 'Se necesita permiso para acceder a la ubicación en segundo plano');
                navigation.goBack();
            } else {
                getPosition();
            }
        }
        return true;
    };

    const getPosition = async () => {
        try {
            let location = await Location.getCurrentPositionAsync({});
            const { latitude, longitude } = location.coords;
            setPosition({ latitude, longitude });
            setInitialPosition({ latitude, longitude });
            setRegion({ latitude, longitude, latitudeDelta: 0.008, longitudeDelta: 0.004 });
        } catch (error) {
            navigation.goBack();
        }
    }

    async function registerForPushNotificationsAsync() {
        const { status } = await Notifications.requestPermissionsAsync();
        if (status !== 'granted') {
            navigation.goBack();
        }
    }

    const validateModal = async () => {
        setIsModal(false);
        requestPermissions();
    }

    useEffect(() => {
        setDestination(null);
        setLlego(false);
        registerForPushNotificationsAsync();
    }, []);

    useEffect(() => {
        changeRegion();
    }, [radio]);

    const changeRegion = () => {
        const baseDelta = 0.005;
        const factor = Math.log10(radio + 1);
        setRegion(rgn => ({
            ...rgn,
            latitudeDelta: baseDelta * factor,
            longitudeDelta: baseDelta * factor,
        }));
    }

    const executeTrip = async () => {
        const taskName = 'background-location-task';
        if (getDistance(position, destination) <= radio)
            return alert('Ya te encuentras en el radio de tu destino');
        try {
            await Location.startLocationUpdatesAsync(taskName, {
                accuracy: Location.Accuracy.BestForNavigation,
                distanceInterval: 5,
                foregroundService: {
                    notificationTitle: 'CercaYa',
                    notificationBody: 'Rastreando tu ubicación',
                    notificationColor: '#0099FF',
                },
            });

            if (ruta && ruta.name) {
                saveTrip({
                    latitude: ruta.latitude,
                    longitude: ruta.longitude,
                    name: ruta.name,
                    address: ruta.address,
                });
            }

            navigation.navigate('home');
            setProgramado(true);
        } catch (error) {
            console.error('Error al iniciar las actualizaciones de ubicación:', error);
            Alert.alert('Error', 'Hubo un error al iniciar el viaje. Por favor, inténtalo de nuevo.');
        }
    }

    useEffect(() => {
        load();
    }, [load]);

    useEffect(() => {
        if (isClosed) executeTrip();
    }, [isClosed, navigation]);

    const getDistanceToDestination = () => {
        if (!position || !destination) return '';
        const dist = getDistance(position, destination);
        if (dist >= 1000) return `${(dist / 1000).toFixed(1)} km`;
        return `${dist} m`;
    };

    if (!position && !isModal) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.darkBg }}>
                <MaterialCommunityIcons name="navigation-variant" size={40} color={COLORS.primary} />
                <Text style={{ color: COLORS.textSecondary, marginTop: 12, fontSize: 15, fontWeight: '600' }}>
                    Obteniendo ubicación...
                </Text>
            </View>
        )
    }

    return (
        <View style={{ flex: 1, backgroundColor: COLORS.darkBg }}>
            {isModal && (
                <ModalPermise
                    setisModal={setIsModal}
                    validateModal={validateModal}
                    onDecline={() => navigation.goBack()}
                />
            )}

            <MapView style={{ width: '100%', height: '100%' }}
                region={region.latitude ? region : null}
                provider={PROVIDER_GOOGLE}
                customMapStyle={customMapStyle}
                showsCompass={false}
            >
                {position && (
                    <Marker coordinate={position} tracksViewChanges={false}>
                        <Image source={require('../assets/punto.png')} style={{ width: 50, height: 50 }} />
                    </Marker>
                )}
                {destination && (
                    <Circle
                        key={radio}
                        center={destination}
                        radius={radio}
                        strokeWidth={2}
                        strokeColor={COLORS.primary + '50'}
                        fillColor={COLORS.primarySoft}
                    />
                )}
                {destination && (
                    <Circle
                        center={destination}
                        radius={12}
                        strokeWidth={2}
                        fillColor={COLORS.primary}
                        strokeColor={'#fff'}
                    />
                )}
            </MapView>

            {/* Botón centrar en mi ubicación */}
            {!isModal && position && (
                <TouchableOpacity
                    onPress={() => {
                        setRegion({
                            latitude: position.latitude,
                            longitude: position.longitude,
                            latitudeDelta: 0.008,
                            longitudeDelta: 0.004,
                        });
                    }}
                    style={{
                        position: 'absolute', right: 16, top: 16,
                        width: 48, height: 48, borderRadius: 14,
                        backgroundColor: COLORS.cardBg, justifyContent: 'center', alignItems: 'center',
                        borderWidth: 1, borderColor: COLORS.border,
                        ...SHADOWS.card,
                    }}>
                    <MaterialCommunityIcons name="crosshairs-gps" size={22} color={COLORS.primary} />
                </TouchableOpacity>
            )}

            {/* Bottom Sheet */}
            {!isModal && (
                <Animated.View style={{
                    position: 'absolute', zIndex: 2, width: '100%',
                    bottom: 0,
                    borderTopRightRadius: 24, borderTopLeftRadius: 24,
                    backgroundColor: COLORS.cardBg,
                    paddingTop: 12, paddingBottom: 30, paddingHorizontal: 16,
                    borderTopWidth: 1, borderColor: COLORS.border,
                    ...SHADOWS.bottomSheet,
                    opacity: sheetAnim,
                    transform: [{
                        translateY: sheetAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [100, 0],
                        })
                    }],
                }}>
                    {/* Handle indicator */}
                    <View style={{
                        width: 40, height: 4, borderRadius: 2,
                        backgroundColor: COLORS.borderLight, alignSelf: 'center', marginBottom: 16,
                    }} />

                    {!destination && (
                        <TouchableOpacity activeOpacity={0.8} onPress={() => navigation.navigate('search')}>
                            <View style={{
                                flexDirection: 'row', alignItems: 'center',
                                backgroundColor: COLORS.surfaceBg,
                                paddingHorizontal: 20, paddingVertical: 16, borderRadius: 16,
                                borderWidth: 1, borderColor: COLORS.border,
                            }}>
                                <Feather name="search" size={22} color={COLORS.textSecondary} />
                                <Text style={{ color: COLORS.textSecondary, fontSize: 16, marginLeft: 14, fontWeight: '600' }}>
                                    ¿A dónde vas?
                                </Text>
                            </View>
                        </TouchableOpacity>
                    )}

                    {destination && (
                        <View>
                            {/* Info del destino */}
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
                                <View style={{
                                    width: 48, height: 48, borderRadius: 14,
                                    backgroundColor: COLORS.primarySoft,
                                    justifyContent: 'center', alignItems: 'center',
                                }}>
                                    <Ionicons name="location" size={22} color={COLORS.primary} />
                                </View>
                                <View style={{ flex: 1, marginLeft: 14 }}>
                                    <Text style={{ color: COLORS.textPrimary, fontSize: 19, fontWeight: '800' }}>
                                        {ruta ? ruta.name : ''}
                                    </Text>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                                        <View style={{
                                            backgroundColor: COLORS.surfaceBg, borderRadius: 8,
                                            paddingHorizontal: 8, paddingVertical: 3,
                                            flexDirection: 'row', alignItems: 'center',
                                        }}>
                                            <FontAwesome5 name="route" size={10} color={COLORS.cyan} />
                                            <Text style={{ color: COLORS.cyan, marginLeft: 5, fontSize: 12, fontWeight: '700' }}>
                                                {getDistanceToDestination()}
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            </View>

                            {/* Slider de radio */}
                            <View style={{
                                backgroundColor: COLORS.surfaceBg, borderRadius: 16,
                                padding: 16, marginBottom: 20,
                                borderWidth: 1, borderColor: COLORS.border,
                            }}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <MaterialCommunityIcons name="radar" size={18} color={COLORS.primary} />
                                        <Text style={{ color: COLORS.textPrimary, fontSize: 15, fontWeight: '700', marginLeft: 8 }}>
                                            Radio de alerta
                                        </Text>
                                    </View>
                                    <View style={{
                                        backgroundColor: COLORS.primarySoft, borderRadius: 10,
                                        paddingHorizontal: 10, paddingVertical: 4,
                                    }}>
                                        <Text style={{ color: COLORS.primary, fontSize: 14, fontWeight: '800' }}>
                                            {radio.toFixed(0)} m
                                        </Text>
                                    </View>
                                </View>

                                <Slider
                                    accessibilityLabel="Seleccionar distancia de aviso"
                                    style={{ width: '100%', height: 40, marginTop: 8 }}
                                    minimumValue={50}
                                    maximumValue={2000}
                                    value={radio}
                                    step={10}
                                    onValueChange={setRadio}
                                    minimumTrackTintColor={COLORS.primary}
                                    maximumTrackTintColor={COLORS.border}
                                    thumbTintColor={COLORS.primary}
                                />
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                    <Text style={{ color: COLORS.textMuted, fontSize: 11, fontWeight: '600' }}>50 m</Text>
                                    <Text style={{ color: COLORS.textMuted, fontSize: 11, fontWeight: '600' }}>2000 m</Text>
                                </View>
                            </View>

                            {/* Botón iniciar */}
                            <TouchableOpacity
                                activeOpacity={0.85}
                                onPress={() => {
                                    if (isLoaded) {
                                        show();
                                    } else {
                                        executeTrip();
                                    }
                                }}
                                style={{
                                    backgroundColor: COLORS.primary,
                                    paddingVertical: 18, borderRadius: 16,
                                    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
                                    ...SHADOWS.button,
                                }}>
                                <MaterialCommunityIcons name="navigation-variant" size={22} color="white" />
                                <Text style={{ textAlign: 'center', fontSize: 17, color: 'white', fontWeight: '800', marginLeft: 8 }}>
                                    Iniciar viaje
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </Animated.View>
            )}
        </View>
    )
}