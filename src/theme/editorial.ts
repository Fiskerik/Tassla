import { Platform } from 'react-native';

const editorialSerif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' });

export const editorial = {
  colors: {
    canvas: '#F7F1E6',
    ink: '#243B2D',
    moss: '#244635',
    muted: '#536657',
    gold: '#FFDD89',
    paper: '#FFFCF6',
    line: '#E4D9C8',
  },
  typography: {
    display: { fontFamily: editorialSerif, fontSize: 44, lineHeight: 50, fontWeight: '700' as const },
    screenTitle: { fontFamily: editorialSerif, fontSize: 40, lineHeight: 46, fontWeight: '700' as const },
    compactScreenTitle: { fontFamily: editorialSerif, fontSize: 32, lineHeight: 38, fontWeight: '700' as const },
    section: { fontFamily: editorialSerif, fontSize: 30, lineHeight: 36, fontWeight: '700' as const },
    compactSection: { fontFamily: editorialSerif, fontSize: 22, lineHeight: 27, fontWeight: '700' as const },
    heroTitle: { fontFamily: editorialSerif, fontSize: 30, lineHeight: 34, fontWeight: '700' as const },
    compactHeroTitle: { fontFamily: editorialSerif, fontSize: 28, lineHeight: 32, fontWeight: '700' as const },
    cardTitle: { fontFamily: editorialSerif, fontSize: 22, lineHeight: 28, fontWeight: '700' as const },
    compactCardTitle: { fontFamily: editorialSerif, fontSize: 20, lineHeight: 26, fontWeight: '700' as const },
    dateTitle: { fontFamily: editorialSerif, fontSize: 18, lineHeight: 24, fontWeight: '700' as const },
    body: { fontFamily: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }), fontSize: 16, lineHeight: 23, fontWeight: '400' as const },
    compactBody: { fontFamily: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }), fontSize: 13, lineHeight: 17, fontWeight: '400' as const },
    label: { fontFamily: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }), fontSize: 14, lineHeight: 18, fontWeight: '700' as const, letterSpacing: 0.7 },
    button: { fontFamily: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }), fontSize: 16, lineHeight: 20, fontWeight: '700' as const },
  },
} as const;
