// Paleta inspirada en Waze
// Negro profundo, off-white cálido (Merino), azul vibrante (Azure Radiance),
// con acentos de cyan y toques de color para alertas

export const COLORS = {
    // Primarios
    black: '#000000',
    darkBg: '#0B0B0F',
    cardBg: '#1A1A22',
    surfaceBg: '#121218',

    // Merino (off-white cálido de Waze)
    merino: '#F9F6ED',
    merinoSoft: '#F5F2E9',

    // Azure Radiance (azul principal de Waze)
    primary: '#0099FF',
    primaryDark: '#0077CC',
    primaryLight: '#33ADFF',
    primarySoft: 'rgba(0, 153, 255, 0.15)',

    // Cyan vibrante (acento Waze)
    cyan: '#05C8F7',
    cyanSoft: 'rgba(5, 200, 247, 0.15)',

    // Acentos
    success: '#1FE093',
    successSoft: 'rgba(31, 224, 147, 0.15)',
    warning: '#FCE453',
    warningSoft: 'rgba(252, 228, 83, 0.15)',
    danger: '#FF4D67',
    dangerSoft: 'rgba(255, 77, 103, 0.15)',

    // Textos
    textPrimary: '#FFFFFF',
    textSecondary: '#A0A3AB',
    textMuted: '#6B6E76',
    textDark: '#1A1A22',

    // Bordes y separadores
    border: '#2A2A35',
    borderLight: '#3A3A45',

    // Tab bar
    tabBarBg: '#0F0F15',
    tabInactive: '#5A5D65',
    tabActive: '#0099FF',
};

export const SHADOWS = {
    card: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    button: {
        shadowColor: '#0099FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 10,
        elevation: 8,
    },
    bottomSheet: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.25,
        shadowRadius: 12,
        elevation: 10,
    }
};

export const FONTS = {
    bold: { fontWeight: '800' },
    semiBold: { fontWeight: '700' },
    medium: { fontWeight: '600' },
    regular: { fontWeight: '400' },
};