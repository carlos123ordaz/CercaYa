import { ScrollView, Text, View, TouchableOpacity, BackHandler } from 'react-native';
import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../theme/colors';

export default function PolicyScreen({ navigation }) {
    const aceptar = async () => {
        await AsyncStorage.setItem('policyPermited', 'true');
        navigation.navigate('tabs');
    }

    return (
        <View style={{ flex: 1, backgroundColor: COLORS.darkBg }}>
            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ padding: 20, paddingBottom: 120 }}
                showsVerticalScrollIndicator={false}
            >
                {/* Header icon */}
                <View style={{
                    width: 72, height: 72, borderRadius: 22,
                    backgroundColor: COLORS.primarySoft,
                    justifyContent: 'center', alignItems: 'center',
                    alignSelf: 'center', marginTop: 10, marginBottom: 24,
                }}>
                    <MaterialCommunityIcons name="shield-lock" size={36} color={COLORS.primary} />
                </View>

                <Text style={{
                    fontSize: 24, fontWeight: '800', color: COLORS.textPrimary,
                    textAlign: 'center', marginBottom: 8,
                }}>
                    Privacidad y Datos
                </Text>
                <Text style={{
                    fontSize: 15, color: COLORS.textSecondary, textAlign: 'center',
                    marginBottom: 30, lineHeight: 22,
                }}>
                    En CercaYa nos tomamos tu privacidad muy en serio. Lee cómo manejamos tus datos.
                </Text>

                {/* Sección: Ubicación */}
                <View style={{
                    backgroundColor: COLORS.cardBg, borderRadius: 16, padding: 20,
                    marginBottom: 12, borderWidth: 1, borderColor: COLORS.border,
                }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                        <View style={{
                            width: 36, height: 36, borderRadius: 10,
                            backgroundColor: COLORS.cyanSoft, justifyContent: 'center', alignItems: 'center',
                        }}>
                            <Ionicons name="location" size={18} color={COLORS.cyan} />
                        </View>
                        <Text style={{ color: COLORS.textPrimary, fontSize: 17, fontWeight: '700', marginLeft: 12 }}>
                            Ubicación en segundo plano
                        </Text>
                    </View>
                    <Text style={{ color: COLORS.textSecondary, fontSize: 14, lineHeight: 22 }}>
                        Recopilamos datos de ubicación para habilitar el seguimiento en tiempo real, alertas de proximidad y recomendaciones, incluso cuando la app está cerrada.
                    </Text>
                    <View style={{
                        backgroundColor: COLORS.surfaceBg, borderRadius: 12, padding: 14, marginTop: 14,
                        borderWidth: 1, borderColor: COLORS.border,
                    }}>
                        <FeatureItem icon="notifications" color={COLORS.warning} text="Notificarte cuando estés cerca de un lugar" />
                        <FeatureItem icon="navigate" color={COLORS.cyan} text="Rastrear tu progreso en una ruta" />
                        <FeatureItem icon="megaphone" color={COLORS.primary} text="Contenido y anuncios relevantes" />
                    </View>
                </View>

                {/* Sección: Consentimiento */}
                <View style={{
                    backgroundColor: COLORS.cardBg, borderRadius: 16, padding: 20,
                    marginBottom: 12, borderWidth: 1, borderColor: COLORS.border,
                }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                        <View style={{
                            width: 36, height: 36, borderRadius: 10,
                            backgroundColor: COLORS.successSoft, justifyContent: 'center', alignItems: 'center',
                        }}>
                            <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
                        </View>
                        <Text style={{ color: COLORS.textPrimary, fontSize: 17, fontWeight: '700', marginLeft: 12 }}>
                            Consentimiento y control
                        </Text>
                    </View>
                    <Text style={{ color: COLORS.textSecondary, fontSize: 14, lineHeight: 22 }}>
                        Solicitaremos tu consentimiento explícito antes de recopilar datos. Puedes revocar el permiso en cualquier momento desde los ajustes de tu dispositivo.
                    </Text>
                </View>

                {/* Sección: Seguridad */}
                <View style={{
                    backgroundColor: COLORS.cardBg, borderRadius: 16, padding: 20,
                    marginBottom: 12, borderWidth: 1, borderColor: COLORS.border,
                }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                        <View style={{
                            width: 36, height: 36, borderRadius: 10,
                            backgroundColor: COLORS.primarySoft, justifyContent: 'center', alignItems: 'center',
                        }}>
                            <Ionicons name="shield-checkmark" size={18} color={COLORS.primary} />
                        </View>
                        <Text style={{ color: COLORS.textPrimary, fontSize: 17, fontWeight: '700', marginLeft: 12 }}>
                            Seguridad de datos
                        </Text>
                    </View>
                    <Text style={{ color: COLORS.textSecondary, fontSize: 14, lineHeight: 22 }}>
                        Implementamos medidas técnicas y organizativas para proteger tus datos contra acceso no autorizado, alteración o destrucción.
                    </Text>
                </View>

                <Text style={{ color: COLORS.textMuted, fontSize: 13, textAlign: 'center', marginTop: 10, lineHeight: 20 }}>
                    Si tienes preguntas sobre nuestra política de privacidad, no dudes en contactarnos.
                </Text>
            </ScrollView>

            {/* Footer fijo */}
            <View style={{
                position: 'absolute', bottom: 0, left: 0, right: 0,
                backgroundColor: COLORS.darkBg,
                paddingHorizontal: 20, paddingTop: 12, paddingBottom: 30,
                borderTopWidth: 1, borderColor: COLORS.border,
            }}>
                <View style={{ flexDirection: 'row', gap: 12 }}>
                    <TouchableOpacity
                        style={{
                            flex: 1, paddingVertical: 16, borderRadius: 14,
                            backgroundColor: COLORS.cardBg, alignItems: 'center',
                            borderWidth: 1, borderColor: COLORS.border,
                        }}
                        onPress={() => BackHandler.exitApp()}>
                        <Text style={{ fontSize: 15, color: COLORS.textSecondary, fontWeight: '700' }}>
                            Rechazar
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={{
                            flex: 1.5, paddingVertical: 16, borderRadius: 14,
                            backgroundColor: COLORS.primary, alignItems: 'center',
                            ...SHADOWS.button,
                        }}
                        onPress={aceptar}>
                        <Text style={{ fontSize: 15, color: 'white', fontWeight: '800' }}>
                            Aceptar y continuar
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

function FeatureItem({ icon, color, text }) {
    return (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
            <Ionicons name={icon} size={16} color={color} />
            <Text style={{ color: COLORS.textSecondary, fontSize: 13, marginLeft: 10, flex: 1 }}>
                {text}
            </Text>
        </View>
    );
}