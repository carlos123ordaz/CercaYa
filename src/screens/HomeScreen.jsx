import { View, Text, TouchableOpacity, Vibration, FlatList, Alert, Dimensions } from 'react-native'
import React, { useContext, useEffect, useLayoutEffect, useRef, useCallback } from 'react'
import * as TaskManager from 'expo-task-manager';
import { FontAwesome5, MaterialCommunityIcons, MaterialIcons, Ionicons, Feather } from '@expo/vector-icons';
import { MainContext } from '../contexts/MainScreen';
import { getDistance } from 'geolib';
import * as Notifications from 'expo-notifications';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import MapView, { Marker, Circle, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { customMapStyle } from '../utils/CustomStyle';
import { Image } from 'react-native';
import { COLORS, SHADOWS } from '../theme/colors';

const { width } = Dimensions.get('window');

const HomeScreen = ({ navigation }) => {
    const navigate = useNavigation();
    const mapRef = useRef(null);

    useLayoutEffect(() => {
        navigate.setOptions({
            headerRight: () => (
                <TouchableOpacity
                    onPress={() => navigate.navigate('policy')}
                    style={{
                        flexDirection: 'row', minHeight: 44, alignItems: 'center',
                        backgroundColor: COLORS.primarySoft, borderRadius: 20, paddingHorizontal: 12,
                    }}>
                    <MaterialIcons name="shield" size={16} color={COLORS.primary} />
                    <Text style={{ color: COLORS.primary, fontWeight: '700', fontSize: 13, marginLeft: 5 }}>Privacidad</Text>
                </TouchableOpacity>
            ),
        });
    }, [navigate]);

    const {
        destination, position, initialPosition, setDestination,
        radio, ruta, programado, setProgramado,
        savedTrips = [], deleteSavedTrip, setRuta, setRegion, setRadio,
        loadSavedTrips
    } = useContext(MainContext);

    useFocusEffect(
        useCallback(() => {
            loadSavedTrips();
        }, [])
    );

    const stopTrip = async () => {
        Vibration.cancel();
        setDestination(null);
        setProgramado(false);
        try {
            await TaskManager.unregisterTaskAsync('background-location-task');
        } catch (e) { }
    }

    const getPercent = () => {
        if (!initialPosition || !destination || !position) return 0;
        const total = getDistance(initialPosition, destination);
        const actual = getDistance(position, destination);
        const percent = 100 - (actual * 100 / total);
        return percent < 0 ? 0 : percent > 100 ? 100 : percent;
    }

    const getDistanceText = () => {
        if (!position || !destination) return '--';
        const dist = getDistance(position, destination);
        if (dist >= 1000) return `${(dist / 1000).toFixed(1)} km`;
        return `${dist} m`;
    }

    useEffect(() => {
        if (programado && position && mapRef.current) {
            mapRef.current.animateToRegion({
                latitude: position.latitude,
                longitude: position.longitude,
                latitudeDelta: 0.008,
                longitudeDelta: 0.004,
            }, 1000);
        }
    }, [position, programado]);

    useEffect(() => {
        const sub = Notifications.addNotificationResponseReceivedListener(response => {
            const action = response.notification.request.content.data.action;
            if (action === 'stopTracking') stopTrip();
        });
        return () => sub.remove();
    }, []);

    const selectSavedTrip = (trip) => {
        setDestination({ latitude: trip.latitude, longitude: trip.longitude });
        setRuta({ latitude: trip.latitude, longitude: trip.longitude, name: trip.name, address: trip.address });
        const baseDelta = 0.005;
        const factor = Math.log10(radio + 1);
        setRegion({
            latitude: trip.latitude - 0.004,
            longitude: trip.longitude,
            latitudeDelta: baseDelta * factor,
            longitudeDelta: baseDelta * factor,
        });
        navigation.navigate('mapa');
    };

    const confirmDeleteTrip = (trip) => {
        Alert.alert(
            'Eliminar viaje',
            `¿Eliminar "${trip.name}"?`,
            [
                { text: 'No', style: 'cancel' },
                { text: 'Eliminar', style: 'destructive', onPress: () => deleteSavedTrip(trip.id) }
            ]
        );
    };

    const renderSavedTrip = ({ item, index }) => (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => selectSavedTrip(item)}
            onLongPress={() => confirmDeleteTrip(item)}
            style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: COLORS.cardBg,
                padding: 16,
                borderRadius: 16,
                marginBottom: 10,
                borderWidth: 1,
                borderColor: COLORS.border,
            }}>
            <View style={{
                width: 48, height: 48, borderRadius: 14,
                backgroundColor: COLORS.primarySoft,
                justifyContent: 'center', alignItems: 'center',
            }}>
                <Ionicons name="location" size={22} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={{ color: COLORS.textPrimary, fontSize: 16, fontWeight: '700' }} numberOfLines={1}>
                    {item.name}
                </Text>
                <Text style={{ color: COLORS.textSecondary, fontSize: 13, marginTop: 3 }} numberOfLines={1}>
                    {item.address}
                </Text>
            </View>
            <View style={{
                backgroundColor: COLORS.surfaceBg, borderRadius: 10,
                paddingHorizontal: 10, paddingVertical: 6,
            }}>
                <Ionicons name="arrow-forward" size={16} color={COLORS.textSecondary} />
            </View>
        </TouchableOpacity>
    );

    // =========== VIAJE ACTIVO ===========
    if (programado && destination && position) {
        return (
            <View style={{ flex: 1, backgroundColor: COLORS.darkBg }}>
                <View style={{ flex: 1 }}>
                    <MapView
                        ref={mapRef}
                        style={{ width: '100%', height: '100%' }}
                        provider={PROVIDER_GOOGLE}
                        customMapStyle={customMapStyle}
                        initialRegion={{
                            latitude: position.latitude,
                            longitude: position.longitude,
                            latitudeDelta: 0.008,
                            longitudeDelta: 0.004,
                        }}
                        showsCompass={false}
                    >
                        <Marker coordinate={position} tracksViewChanges={false}>
                            <Image source={require('../assets/punto.png')} style={{ width: 50, height: 50 }} />
                        </Marker>
                        <Circle
                            center={destination}
                            radius={radio}
                            strokeWidth={2}
                            strokeColor={COLORS.primary + '60'}
                            fillColor={COLORS.primarySoft}
                        />
                        <Circle
                            center={destination}
                            radius={12}
                            strokeWidth={2}
                            fillColor={COLORS.primary}
                            strokeColor={'#fff'}
                        />
                        <Polyline
                            coordinates={[position, destination]}
                            strokeColor={COLORS.cyan}
                            strokeWidth={3}
                            lineDashPattern={[10, 6]}
                        />
                    </MapView>

                    {/* Indicador de distancia flotante */}
                    <View style={{
                        position: 'absolute', top: 20, alignSelf: 'center',
                        backgroundColor: COLORS.cardBg, borderRadius: 20,
                        paddingHorizontal: 20, paddingVertical: 10,
                        borderWidth: 1, borderColor: COLORS.border,
                        ...SHADOWS.card,
                    }}>
                        <Text style={{ color: COLORS.cyan, fontSize: 22, fontWeight: '800', textAlign: 'center' }}>
                            {getDistanceText()}
                        </Text>
                        <Text style={{ color: COLORS.textSecondary, fontSize: 11, textAlign: 'center', fontWeight: '600' }}>
                            restantes
                        </Text>
                    </View>
                </View>

                {/* Panel inferior */}
                <View style={{
                    backgroundColor: COLORS.cardBg,
                    paddingHorizontal: 20, paddingTop: 20, paddingBottom: 30,
                    borderTopLeftRadius: 24, borderTopRightRadius: 24,
                    borderTopWidth: 1, borderColor: COLORS.border,
                    ...SHADOWS.bottomSheet,
                }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
                        <View style={{
                            width: 40, height: 40, borderRadius: 12,
                            backgroundColor: COLORS.primarySoft, justifyContent: 'center', alignItems: 'center',
                        }}>
                            <Ionicons name="navigate" size={18} color={COLORS.primary} />
                        </View>
                        <View style={{ flex: 1, marginLeft: 12 }}>
                            <Text style={{ color: COLORS.textPrimary, fontSize: 17, fontWeight: '800' }} numberOfLines={1}>
                                {ruta.name}
                            </Text>
                            <Text style={{ color: COLORS.textSecondary, fontSize: 12, marginTop: 2 }} numberOfLines={1}>
                                {ruta.address}
                            </Text>
                        </View>
                    </View>

                    <View style={{ marginBottom: 12 }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                            <Text style={{ color: COLORS.textMuted, fontSize: 12, fontWeight: '600' }}>Progreso</Text>
                            <Text style={{ color: COLORS.cyan, fontSize: 12, fontWeight: '800' }}>{Math.round(getPercent())}%</Text>
                        </View>
                        <View style={{ height: 6, backgroundColor: COLORS.surfaceBg, borderRadius: 3 }}>
                            <View style={{
                                backgroundColor: COLORS.cyan, width: `${Math.min(getPercent(), 100)}%`,
                                height: '100%', borderRadius: 3,
                            }} />
                        </View>
                    </View>

                    <View style={{
                        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                        backgroundColor: COLORS.cyanSoft, borderRadius: 12,
                        paddingVertical: 10, paddingHorizontal: 16, marginBottom: 16,
                    }}>
                        <MaterialCommunityIcons name="bell-ring-outline" size={16} color={COLORS.cyan} />
                        <Text style={{ color: COLORS.cyan, marginLeft: 8, fontSize: 13, fontWeight: '600' }}>
                            Alerta a {radio.toFixed(0)} m del destino
                        </Text>
                    </View>

                    <TouchableOpacity
                        activeOpacity={0.8}
                        style={{
                            backgroundColor: COLORS.danger, paddingVertical: 16, borderRadius: 16,
                            flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
                        }}
                        onPress={() => stopTrip()}>
                        <Ionicons name="stop-circle" size={20} color="white" />
                        <Text style={{ fontSize: 16, color: 'white', fontWeight: '800', marginLeft: 8 }}>
                            Detener viaje
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    // =========== SIN VIAJE ACTIVO ===========
    return (
        <View style={{ flex: 1, backgroundColor: COLORS.darkBg }}>
            {savedTrips.length === 0 ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 }}>
                    <View style={{ alignItems: 'center' }}>
                        <View style={{
                            width: 100, height: 100, borderRadius: 30,
                            backgroundColor: COLORS.primarySoft, justifyContent: 'center', alignItems: 'center',
                            marginBottom: 24,
                        }}>
                            <MaterialCommunityIcons name="navigation-variant" size={48} color={COLORS.primary} />
                        </View>
                        <Text style={{ color: COLORS.textPrimary, fontSize: 22, fontWeight: '800', textAlign: 'center' }}>
                            ¿A dónde vamos?
                        </Text>
                        <Text style={{ color: COLORS.textSecondary, fontSize: 15, textAlign: 'center', marginTop: 10, lineHeight: 22 }}>
                            Agrega tu primer destino y te avisaremos cuando estés cerca. Tus viajes se guardarán aquí.
                        </Text>
                    </View>
                </View>
            ) : (
                <View style={{ flex: 1 }}>
                    <FlatList
                        data={savedTrips}
                        renderItem={renderSavedTrip}
                        keyExtractor={(item) => item.id}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ padding: 16, paddingBottom: 110 }}
                        ListHeaderComponent={
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
                                <Ionicons name="bookmark" size={18} color={COLORS.primary} />
                                <Text style={{ color: COLORS.textPrimary, fontSize: 18, fontWeight: '800', marginLeft: 8 }}>
                                    Tus destinos
                                </Text>
                                <View style={{
                                    backgroundColor: COLORS.primarySoft, borderRadius: 10,
                                    marginLeft: 10, paddingHorizontal: 8, paddingVertical: 2,
                                }}>
                                    <Text style={{ color: COLORS.primary, fontSize: 12, fontWeight: '800' }}>
                                        {savedTrips.length}
                                    </Text>
                                </View>
                            </View>
                        }
                        ListFooterComponent={
                            <Text style={{ color: COLORS.textMuted, fontSize: 12, textAlign: 'center', marginTop: 8 }}>
                                Mantén presionado para eliminar
                            </Text>
                        }
                    />
                </View>
            )}

            {/* Botón flotante */}
            <View style={{
                position: 'absolute', bottom: 20, left: 16, right: 16,
            }}>
                <TouchableOpacity
                    activeOpacity={0.85}
                    style={{
                        backgroundColor: COLORS.primary,
                        paddingVertical: 18, borderRadius: 16,
                        flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
                        ...SHADOWS.button,
                    }}
                    onPress={() => navigation.navigate('mapa')}>
                    <Ionicons name="add-circle" size={22} color="white" />
                    <Text style={{ fontSize: 16, color: 'white', fontWeight: '800', marginLeft: 8 }}>
                        Nuevo destino
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    )
}

export default HomeScreen;