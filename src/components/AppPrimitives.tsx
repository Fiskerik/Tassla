import type { ReactNode, RefObject } from 'react';
import { AccessibilityInfo, Animated, findNodeHandle, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Button } from './ui/Button';
import { shiftCalendarMonth } from './calendar-month';
import { useReducedMotion } from './ui/Motion';
import { ModalSwipeHandle, useModalSwipeDismiss } from './ui/modal-swipe-dismiss';
import { theme, tokens } from '../theme/tokens';
import { editorial, editorialSans } from '../theme/editorial';

const PageScroll = createContext<RefObject<ScrollView | null> | null>(null);

/** Inline subpages share the parent keyboard-aware scroll view. */
export function usePageStart(pageKey: string | null) {
  const scroll = useContext(PageScroll);
  const previous = useRef(pageKey);
  useLayoutEffect(() => {
    if (previous.current === pageKey) return;
    previous.current = pageKey;
    scroll?.current?.scrollTo({ y: 0, animated: false });
  }, [pageKey, scroll]);
}

export function AppScreen({ children, footer, scrollKey, preserveScrollKey, scrollMemoryScope, refreshing = false, onRefresh, refreshAccessibilityLabel = 'Uppdatera sidan' }: { children: ReactNode; footer?: ReactNode; scrollKey?: string; preserveScrollKey?: string; scrollMemoryScope?: string; refreshing?: boolean; onRefresh?: () => void; refreshAccessibilityLabel?: string }) {
  const scroll = useRef<ScrollView>(null);
  const preservedOffsets = useRef(new Map<string, number>());
  const previousScrollMemoryScope = useRef(scrollMemoryScope);
  const preserveFlowActive = useRef(false);
  const insets = useSafeAreaInsets();
  const hasFooter = Boolean(footer);
  useLayoutEffect(() => {
    if (previousScrollMemoryScope.current !== scrollMemoryScope) {
      preservedOffsets.current.clear();
      previousScrollMemoryScope.current = scrollMemoryScope;
    }
    const flowActive = Boolean(preserveScrollKey && scrollKey);
    preserveFlowActive.current = flowActive;
    const y = flowActive && scrollKey === preserveScrollKey ? preservedOffsets.current.get(scrollKey ?? '') ?? 0 : 0;
    if (!flowActive) preservedOffsets.current.clear();
    scroll.current?.scrollTo({ y, animated: false });
  }, [preserveScrollKey, scrollKey, scrollMemoryScope]);
  const canPreserveActiveRoute = Boolean(preserveScrollKey && scrollKey && scrollKey === preserveScrollKey);
  return (
    <SafeAreaView style={styles.safeArea} edges={hasFooter ? ['top', 'left', 'right'] : ['top', 'right', 'bottom', 'left']}>
      <View style={styles.screenLayout}>
        <KeyboardAvoidingView style={styles.keyboardLayout} behavior="padding">
          <ScrollView ref={scroll} directionalLockEnabled onScroll={canPreserveActiveRoute ? (event) => { if (preserveFlowActive.current && scrollKey) preservedOffsets.current.set(scrollKey, Math.max(0, event.nativeEvent.contentOffset.y)); } : undefined} scrollEventThrottle={canPreserveActiveRoute ? 16 : undefined} showsVerticalScrollIndicator={false} style={styles.scrollArea} contentContainerStyle={styles.page} keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" refreshControl={onRefresh ? <RefreshControl accessibilityLabel={refreshAccessibilityLabel} refreshing={refreshing} onRefresh={onRefresh} tintColor={tokens.colors.primary} colors={[tokens.colors.primary]} /> : undefined}>
            <PageScroll.Provider value={scroll}>{children}</PageScroll.Provider>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
      {hasFooter ? <View style={[styles.footerSurface, { paddingBottom: insets.bottom }]}><View style={styles.footerContent}>{footer}</View></View> : null}
    </SafeAreaView>
  );
}

export function PageHeading({ title, description }: { title: string; description?: string }) {
  return (
    <View style={styles.heading}>
      <Text style={styles.title} accessibilityRole="header">{title}</Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
    </View>
  );
}

export function PrimaryButton({
  title,
  onPress,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return <View style={styles.buttonSpacing}><Button label={title} accessibilityLabel={title} onPress={onPress} disabled={disabled} /></View>;
}

export function QuietButton({ title, onPress, disabled = false }: { title: string; onPress: () => void; disabled?: boolean }) {
  return <Button variant="tertiary" label={title} accessibilityLabel={title} onPress={onPress} disabled={disabled} />;
}

export function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  autoCapitalize,
  autoComplete,
  textContentType,
  returnKeyType,
  onSubmitEditing,
  editable = true,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: 'default' | 'email-address' | 'numbers-and-punctuation';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoComplete?: 'email' | 'off';
  textContentType?: 'emailAddress' | 'none';
  returnKeyType?: 'done' | 'next';
  onSubmitEditing?: () => void;
  editable?: boolean;
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        autoCapitalize={autoCapitalize}
        autoComplete={autoComplete}
        editable={editable}
        keyboardType={keyboardType}
        onChangeText={onChangeText}
        onSubmitEditing={() => {
          onSubmitEditing?.();
          if (returnKeyType === 'done') Keyboard.dismiss();
        }}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.mutedText}
        returnKeyType={returnKeyType}
        style={styles.input}
        textContentType={textContentType}
        value={value}
      />
    </View>
  );
}

export function MessageCard({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'error' }) {
  return (
    <View style={[styles.messageCard, tone === 'error' && styles.errorCard]} accessibilityLiveRegion="polite">
      <Text style={[styles.messageText, tone === 'error' && styles.errorText]}>{children}</Text>
    </View>
  );
}

function focusAccessibilityNode(ref: RefObject<Text | null>) {
  const handle = findNodeHandle(ref.current);
  if (handle !== null) AccessibilityInfo.setAccessibilityFocus(handle);
}

export function InfoModal({ visible, title, children, onClose, onDismiss }: {
  visible: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
  onDismiss?: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const swipe = useModalSwipeDismiss(visible, onClose, reduceMotion);
  const headingRef = useRef<Text>(null);
  return <Modal
    visible={visible}
    transparent
    animationType={reduceMotion || Platform.OS === 'android' ? 'none' : 'fade'}
    onShow={() => focusAccessibilityNode(headingRef)}
    onRequestClose={onClose}
    onDismiss={onDismiss}
    accessibilityViewIsModal
  >
    <View style={styles.modalBackdrop}>
      <Animated.View testID="center-modal-info" style={[styles.modalCard, { transform: [{ translateX: swipe.translateX }] }]}>
        <ModalSwipeHandle panHandlers={swipe.panHandlers} />
        <Text ref={headingRef} accessible accessibilityRole="header" style={styles.modalTitle}>{title}</Text>
        <ScrollView showsVerticalScrollIndicator={false} style={styles.modalScroll} contentContainerStyle={styles.modalContent}>{children}</ScrollView>
        <QuietButton title="Stäng information" onPress={onClose} />
      </Animated.View>
    </View>
  </Modal>;
}

export function ActionFeedbackModal({ visible, message, onClose, onShown, autoDismiss = true }: {
  visible: boolean;
  message: string;
  onClose: () => void;
  onShown?: (message: string) => void;
  autoDismiss?: boolean;
}) {
  const headingRef = useRef<Text>(null);
  const closeRef = useRef(onClose);
  const shownRef = useRef(onShown);
  useEffect(() => {
    closeRef.current = onClose;
    shownRef.current = onShown;
  }, [onClose, onShown]);
  useEffect(() => {
    if (!visible) return;
    shownRef.current?.(message);
    if (!autoDismiss) return;
    const timeout = setTimeout(() => closeRef.current(), 4000);
    return () => clearTimeout(timeout);
  }, [message, visible, autoDismiss]);
  if (!visible) return null;
  return <View style={styles.feedbackCard} accessibilityLiveRegion="polite">
    <Text ref={headingRef} accessible accessibilityRole="alert" style={styles.messageText}>{message}</Text>
    <QuietButton title="Stäng status" onPress={onClose} />
  </View>;
}

export function DatePickerField({ label, value, onChangeText, disabled = false }: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  disabled?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotion();
  const swipe = useModalSwipeDismiss(visible, () => setVisible(false), reduced);
  const parsed = parseDateValue(value) ?? new Date();
  const [month, setMonth] = useState(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
  const days = calendarDays(month);
  const monthLabel = month.toLocaleDateString('sv-SE', { month: 'long', year: 'numeric' });
  return <View style={styles.datePickerField}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <View style={styles.datePickerRow}>
      <TextInput accessibilityLabel={`${label}, år-månad-dag`} editable={!disabled} keyboardType="numbers-and-punctuation"
        onChangeText={onChangeText} placeholder="ÅÅÅÅ-MM-DD" placeholderTextColor={theme.colors.mutedText}
        returnKeyType="done" style={[styles.datePickerInput, { minWidth: 0 }]} value={value} />
      <Pressable accessibilityRole="button" accessibilityLabel={`Öppna kalender för ${label}`} disabled={disabled}
        onPress={() => { const next = parseDateValue(value); if (next) setMonth(new Date(next.getFullYear(), next.getMonth(), 1)); setVisible(true); }} style={styles.pickerButton}>
        <Ionicons name="calendar-outline" size={tokens.size.iconMd} color={theme.colors.accent} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
      </Pressable>
    </View>
    <Modal visible={visible} transparent animationType={reduced ? 'none' : 'fade'} onRequestClose={() => setVisible(false)}>
      <View style={styles.dateModalBackdrop}><Animated.View testID="center-modal-date-picker" style={[styles.dateModalCard, { transform: [{ translateX: swipe.translateX }] }]}>
        <ModalSwipeHandle panHandlers={swipe.panHandlers} />
        <Text style={styles.modalTitle}>{label}</Text>
        <View style={styles.calendarHeader}><Button variant="icon" label="Föregående månad" accessibilityLabel={`Visa månaden före ${monthLabel}`} iconName="chevron-back" onPress={() => setMonth((currentMonth) => shiftCalendarMonth(currentMonth, -1))} /><Text style={styles.calendarMonth}>{monthLabel}</Text><Button variant="icon" label="Nästa månad" accessibilityLabel={`Visa månaden efter ${monthLabel}`} iconName="chevron-forward" onPress={() => setMonth((currentMonth) => shiftCalendarMonth(currentMonth, 1))} /></View>
        <View style={styles.calendarGrid}>{days.map((day, index) => day ? <Pressable key={`${day}-${index}`} accessibilityRole="button" accessibilityLabel={formatDateValue(day)} onPress={() => { onChangeText(formatDateValue(day)); setVisible(false); }} style={styles.calendarDay}><Text style={styles.calendarDayText}>{day.getDate()}</Text></Pressable> : <View key={`empty-${index}`} style={styles.calendarDay} />)}</View>
        <TextInput accessibilityLabel="Manuellt datum, år-månad-dag" keyboardType="numbers-and-punctuation" onChangeText={onChangeText} placeholder="ÅÅÅÅ-MM-DD" placeholderTextColor={theme.colors.mutedText} style={styles.input} value={value} />
        <QuietButton title="Stäng kalender" onPress={() => setVisible(false)} />
      </Animated.View></View>
    </Modal>
  </View>;
}

export function TimePickerField({ label, value, onChangeText, disabled = false }: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  disabled?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const [draft, setDraft] = useState(value);
  const reducedMotion = useReducedMotion();
  const swipe = useModalSwipeDismiss(visible, () => setVisible(false), reducedMotion);
  const insets = useSafeAreaInsets();
  const validDraft = draft === '' || /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(draft);
  const times = Array.from({ length: 96 }, (_, index) => `${String(Math.floor(index / 4)).padStart(2, '0')}:${String((index % 4) * 15).padStart(2, '0')}`);
  return <View style={styles.datePickerField}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <View style={styles.datePickerRow}><TextInput accessibilityLabel={`${label}, timmar och minuter`} editable={!disabled} keyboardType="numbers-and-punctuation" maxLength={5}
      onChangeText={onChangeText} placeholder="09:00" placeholderTextColor={theme.colors.mutedText} returnKeyType="done" style={[styles.datePickerInput, { minWidth: 0 }]} value={value} />
      <Pressable accessibilityRole="button" accessibilityLabel={`Öppna tidsväljare för ${label}`} disabled={disabled} onPress={() => { setDraft(value); setVisible(true); }} style={styles.pickerButton}><Ionicons name="time-outline" size={tokens.size.iconMd} color={theme.colors.accent} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" /></Pressable>
    </View>
    <Modal visible={visible} transparent animationType={reducedMotion ? 'none' : 'fade'} onRequestClose={() => setVisible(false)} accessibilityViewIsModal>
      <View style={styles.timeModalBackdrop}>
        <KeyboardAvoidingView style={styles.timeModalKeyboard} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={[styles.timeModalFrame, { paddingTop: Math.max(insets.top, tokens.spacing.md), paddingBottom: Math.max(insets.bottom, tokens.spacing.md) }]}>
          <Animated.View testID="center-modal-time-picker" style={[styles.timeModalCard, { transform: [{ translateX: swipe.translateX }] }]}>
            <ModalSwipeHandle panHandlers={swipe.panHandlers} />
            <View style={styles.timeModalHeader}>
              <Text style={styles.timeModalTitle} accessibilityRole="header">{label}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Avbryt tid" onPress={() => setVisible(false)} style={styles.timeModalClose}>
                <Ionicons name="close" size={tokens.size.iconMd} color={tokens.colors.textPrimary} />
              </Pressable>
            </View>
            <Text style={styles.timeModalCaption}>Välj en tid eller skriv HH:mm</Text>
            <TextInput accessibilityLabel="Manuell tid, timmar och minuter" keyboardType="numbers-and-punctuation" maxLength={5}
              onChangeText={setDraft} placeholder="HH:MM" placeholderTextColor={tokens.colors.textSecondary}
              returnKeyType="done" style={styles.timeModalInput} value={draft} />
            <Text style={styles.timeModalCaption}>Eller välj en tid</Text>
            <ScrollView showsVerticalScrollIndicator={false} testID="time-picker-options" style={styles.timeModalList} keyboardShouldPersistTaps="handled">
              {times.map((time) => <Pressable key={time} accessibilityRole="button" accessibilityLabel={`Välj ${time}`}
                accessibilityState={{ selected: draft === time }} onPress={() => setDraft(time)}
                style={({ pressed }) => [styles.timeOption, draft === time && styles.timeOptionSelected, pressed && styles.pressed]}>
                <Text style={[styles.timeOptionText, draft === time && styles.timeOptionTextSelected]}>{time}</Text>
              </Pressable>)}
            </ScrollView>
            <Button label="Bekräfta tid" accessibilityLabel="Bekräfta tid" disabled={!validDraft} onPress={() => {
              Keyboard.dismiss();
              onChangeText(draft);
              setVisible(false);
            }} />
          </Animated.View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  </View>;
}

function parseDateValue(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return date.getFullYear() === Number(match[1]) && date.getMonth() === Number(match[2]) - 1 && date.getDate() === Number(match[3]) ? date : null;
}
function formatDateValue(date: Date): string { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; }
function calendarDays(month: Date): (Date | null)[] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7;
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  return [...Array(offset).fill(null), ...Array.from({ length: count }, (_, index) => new Date(month.getFullYear(), month.getMonth(), index + 1))];
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: editorial.colors.canvas },
  screenLayout: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  keyboardLayout: { flex: 1 },
  scrollArea: { flex: 1 },
  page: { flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: tokens.layout.pageInset, paddingTop: tokens.spacing.xs, paddingBottom: tokens.spacing.xxl },
  footerSurface: { alignSelf: 'stretch', width: '100%', backgroundColor: tokens.colors.surface },
  footerContent: { width: '100%', maxWidth: 560, alignSelf: 'center' },
  buttonSpacing: { marginTop: tokens.spacing.sm },
  heading: { marginTop: tokens.spacing.sm, marginBottom: tokens.spacing.lg },
  title: { ...editorial.typography.section, color: editorial.colors.ink },
  description: { ...tokens.typography.body, color: editorial.colors.muted, marginTop: tokens.spacing.sm },
  fieldGroup: { marginBottom: 18 },
  fieldLabel: { color: theme.colors.text, fontFamily: editorialSans, fontSize: 15, fontWeight: '700', marginBottom: 8 },
  input: { minHeight: 56, paddingHorizontal: 16, borderRadius: theme.radius.button, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface, color: theme.colors.text, fontFamily: editorialSans, fontSize: 17 },
  messageCard: { padding: 16, borderRadius: theme.radius.card, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: '#EFE8DA', marginTop: 18 },
  messageText: { color: theme.colors.text, fontFamily: editorialSans, fontSize: 15, lineHeight: 22 },
  errorCard: { borderColor: '#D5A5A0', backgroundColor: '#F7EAE7' },
  errorText: { color: theme.colors.error },
  modalBackdrop: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#0008' },
  dateModalBackdrop: { flex: 1, justifyContent: 'center', paddingHorizontal: tokens.spacing.sm, paddingVertical: tokens.spacing.lg, backgroundColor: '#0008' },
  modalCard: { maxHeight: '85%', padding: 20, borderRadius: theme.radius.card, backgroundColor: theme.colors.surface },
  dateModalCard: { maxHeight: '85%', padding: tokens.spacing.sm, borderRadius: theme.radius.card, backgroundColor: theme.colors.surface },
  modalTitle: { color: theme.colors.text, fontFamily: editorialSans, fontSize: 20, fontWeight: '800', marginBottom: 12 },
  modalScroll: { flexShrink: 1 },
  modalContent: { paddingBottom: 8 },
  feedbackCard: { padding: 14, marginTop: 12, borderRadius: theme.radius.button, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: '#EAF3EC' },
  datePickerField: { marginBottom: 18 },
  datePickerRow: { minHeight: 54, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.button, backgroundColor: theme.colors.surface },
  datePickerInput: { flex: 1, minHeight: 52, paddingHorizontal: 14, color: theme.colors.text, fontFamily: editorialSans, fontSize: 17 },
  pickerButton: { width: tokens.size.touchMin, minWidth: tokens.size.touchMin, minHeight: 52, paddingHorizontal: tokens.spacing.sm, alignItems: 'center', justifyContent: 'center', borderLeftWidth: 1, borderLeftColor: theme.colors.border },
  calendarHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  calendarMonth: { color: theme.colors.text, fontFamily: editorialSans, fontSize: 16, fontWeight: '800', textTransform: 'capitalize' },
  calendarGrid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  calendarDay: { width: tokens.size.touchMin, height: tokens.size.touchMin, alignItems: 'center', justifyContent: 'center' },
  calendarDayText: { color: theme.colors.text, fontFamily: editorialSans, fontSize: 16, fontWeight: '700' },
  timeModalBackdrop: { flex: 1, backgroundColor: tokens.colors.overlay },
  timeModalKeyboard: { flex: 1 },
  timeModalFrame: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: tokens.layout.pageInset, paddingVertical: tokens.spacing.md },
  timeModalCard: { width: '100%', maxWidth: 560, maxHeight: '100%', padding: tokens.spacing.lg, gap: tokens.spacing.md, borderRadius: tokens.radius.lg, borderWidth: tokens.size.stroke, borderColor: tokens.colors.border, backgroundColor: tokens.colors.surface },
  timeModalHeader: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm },
  timeModalClose: { width: tokens.size.touchMin, height: tokens.size.touchMin, alignItems: 'center', justifyContent: 'center' },
  timeModalTitle: { ...tokens.typography.heading, color: tokens.colors.textPrimary, flex: 1, flexShrink: 1 },
  timeModalCaption: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  timeModalInput: { minHeight: tokens.size.touchMin + tokens.spacing.sm, paddingHorizontal: tokens.spacing.md, borderRadius: tokens.radius.md, borderWidth: tokens.size.stroke, borderColor: tokens.colors.border, backgroundColor: tokens.colors.surface, color: tokens.colors.textPrimary, ...tokens.typography.heading },
  timeModalList: { maxHeight: tokens.size.buttonHeight * 4, flexShrink: 1 },
  timeOption: { minHeight: tokens.size.touchMin, alignItems: 'center', justifyContent: 'center', borderBottomWidth: tokens.size.stroke, borderBottomColor: tokens.colors.border },
  timeOptionSelected: { backgroundColor: tokens.colors.successSurface },
  timeOptionText: { ...tokens.typography.body, color: tokens.colors.textPrimary, textAlign: 'center' },
  timeOptionTextSelected: { color: tokens.colors.primary, fontWeight: '800' },
  pressed: { opacity: 0.85 },
});
