export const editorialSans = 'Nunito';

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
    display: { fontFamily: editorialSans, fontSize: 44, lineHeight: 50, fontWeight: '700' as const },
    screenTitle: { fontFamily: editorialSans, fontSize: 40, lineHeight: 46, fontWeight: '700' as const },
    compactScreenTitle: { fontFamily: editorialSans, fontSize: 32, lineHeight: 38, fontWeight: '700' as const },
    section: { fontFamily: editorialSans, fontSize: 30, lineHeight: 36, fontWeight: '700' as const },
    compactSection: { fontFamily: editorialSans, fontSize: 22, lineHeight: 27, fontWeight: '700' as const },
    heroTitle: { fontFamily: editorialSans, fontSize: 30, lineHeight: 34, fontWeight: '700' as const },
    compactHeroTitle: { fontFamily: editorialSans, fontSize: 28, lineHeight: 32, fontWeight: '700' as const },
    cardTitle: { fontFamily: editorialSans, fontSize: 22, lineHeight: 28, fontWeight: '700' as const },
    compactCardTitle: { fontFamily: editorialSans, fontSize: 20, lineHeight: 26, fontWeight: '700' as const },
    dateTitle: { fontFamily: editorialSans, fontSize: 18, lineHeight: 24, fontWeight: '700' as const },
    body: { fontFamily: editorialSans, fontSize: 16, lineHeight: 23, fontWeight: '400' as const },
    compactBody: { fontFamily: editorialSans, fontSize: 13, lineHeight: 17, fontWeight: '400' as const },
    label: { fontFamily: editorialSans, fontSize: 14, lineHeight: 18, fontWeight: '700' as const, letterSpacing: 0.7 },
    button: { fontFamily: editorialSans, fontSize: 16, lineHeight: 20, fontWeight: '700' as const },
  },
} as const;
