import { View, Text, TouchableOpacity, Animated } from 'react-native'
import React, { useEffect, useRef } from 'react'
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons'
import { COLORS, SHADOWS } from '../theme/colors';

export default function ModalPermise({ setisModal, validateModal, onDecline }) {
    const scaleAnim = useRef(new Animated.Value(0.9)).current;
    const opacityAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.spring(scaleAnim, { toValue: 1, friction: 8, tension: 50, useNativeDriver: true }),
            Animated.timing(opacityAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        ]).start();
    }, []);

    return (
        <Animated.View style={{
            justifyContent: 'center', alignItems: 'center',
            height: '100%', position: 'absolute', width: '100%', zIndex: 3,
            backgroundColor: 'rgba(0,0,0,0.75)',
            opacity: opacityAnim,
        }}>
            <Animated.View style={{
                backgroundColor: COLORS.cardBg,
                padding: 24, width: '88%', borderRadius: 20,
                borderWidth: 1, borderColor: COLORS.border,
                transform: [{ scale: scaleAnim }],
                ...SHADOWS.card,
            }}>
                {/* Icono */}
                <View style={{
                    width: 64, height: 64, borderRadius: 20,
                    backgroundColor: COLORS.primarySoft,
                    justifyContent: 'center', alignItems: 'center',
                    alignSelf: 'center', marginBottom: 20,
                }}>
                    <MaterialCommunityIcons name="map-marker-radius" size={32} color={COLORS.primary} />
                </View>

                <Text style={{
                    color: COLORS.textPrimary, fontSize: 20, fontWeight: '800',
                    textAlign: 'center', marginBottom: 12,
                }}>
                    Permiso de ubicación
                </Text>

                <Text style={{ color: COLORS.textSecondary, fontSize: 15, lineHeight: 22, textAlign: 'center' }}>
                    CercaYa necesita acceder a tu ubicación para rastrear tu ruta en tiempo real y alertarte cuando estés cerca de tu destino, incluso en segundo plano.
                </Text>

                {/* Features */}
                <View style={{
                    backgroundColor: COLORS.surfaceBg, borderRadius: 14,
                    padding: 16, marginTop: 20, marginBottom: 8,
                    borderWidth: 1, borderColor: COLORS.border,
                }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                        <Ionicons name="navigate-circle" size={20} color={COLORS.cyan} />
                        <Text style={{ color: COLORS.textPrimary, fontSize: 14, fontWeight: '600', marginLeft: 10 }}>
                            Seguimiento en tiempo real
                        </Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                        <Ionicons name="notifications" size={20} color={COLORS.warning} />
                        <Text style={{ color: COLORS.textPrimary, fontSize: 14, fontWeight: '600', marginLeft: 10 }}>
                            Alertas de proximidad
                        </Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Ionicons name="shield-checkmark" size={20} color={COLORS.success} />
                        <Text style={{ color: COLORS.textPrimary, fontSize: 14, fontWeight: '600', marginLeft: 10 }}>
                            Datos protegidos siempre
                        </Text>
                    </View>
                </View>

                <Text style={{ color: COLORS.textMuted, fontSize: 12, textAlign: 'center', marginTop: 8, marginBottom: 20 }}>
                    Los datos también respaldan anuncios personalizados.
                </Text>

                {/* Botones */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
                    <TouchableOpacity
                        onPress={onDecline}
                        style={{
                            flex: 1, paddingVertical: 16, borderRadius: 14,
                            backgroundColor: COLORS.surfaceBg, alignItems: 'center',
                            borderWidth: 1, borderColor: COLORS.border,
                            minHeight: 52, justifyContent: 'center',
                        }}>
                        <Text style={{ color: COLORS.textSecondary, fontSize: 15, fontWeight: '700' }}>
                            No ahora
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={validateModal}
                        style={{
                            flex: 1.3, paddingVertical: 16, borderRadius: 14,
                            backgroundColor: COLORS.primary, alignItems: 'center',
                            minHeight: 52, justifyContent: 'center',
                            ...SHADOWS.button,
                        }}>
                        <Text style={{ color: 'white', fontSize: 15, fontWeight: '800' }}>
                            Permitir
                        </Text>
                    </TouchableOpacity>
                </View>
            </Animated.View>
        </Animated.View>
    )
}