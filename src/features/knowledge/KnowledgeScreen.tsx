import { useEffect, useRef, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { useFonts } from 'expo-font';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { HomeContent } from '../../data/app-data';
import type { PublishedFaq } from '../../data/workspace-data';
import { MessageCard, PrimaryButton, QuietButton } from '../../components/AppPrimitives';
import { AppBar, Skeleton, Tabs } from '../../components/ui';
import { tokens } from '../../theme/tokens';
import { editorial } from '../../theme/editorial';
import { HorizontalGestureRegion } from '../../components/ui/MainSwipeNavigation';
import { MotionPressable, ScreenTransition } from '../../components/ui/Motion';
import { getSafeContentSourceUrl } from './source-links';
import { getGuidePreviewText, parseGuideBody } from './guide-body';
import { guideSearchScopeKey, guideSearchValueForScope, normalizeGuideSearchText, searchGuideItems, type ScopedGuideSearchState } from './guide-search';
import { groupLibraryGuides } from './guide-topics';
import type { SupabaseClient } from '@supabase/supabase-js';
import { PuppyChecklistScreen } from './PuppyChecklistScreen';
import { checklistReadCacheScope } from './checklist-data';
import type { PendingChecklistMemory } from './checklist-intent';
import { FAQScreen } from './FAQScreen';
import { compareReading, readingReason } from '../../content/reading-priority';
import { CHECKLIST_DESTINATION_ID, FAQ_DESTINATION_ID } from './review-content';
import { knowledgeImageForGuide, editorialImageForGuide, knowledgeImageFocusForGuide } from './editorial-image-assignment';
import { KnowledgeImage } from './KnowledgeImage';
import { ContentSources } from './ContentSources';

type ContentState = 'loading' | 'ready' | 'error';
type KnowledgeTab = 'För dig' | 'Checklistor' | 'FAQ';
type ScopedGuideViewState = ScopedGuideSearchState & { showAll: boolean; topic?: string };

export function KnowledgeScreen({
  onBack,
  items = [],
  contentState = 'ready',
  faqItems = [],
  faqState = 'loading',
  onRetryFaq = () => undefined,
  focusedContentId = null,
  onSelectContent = () => undefined,
  onRetry = () => undefined,
  client,
  dogId = '',
  ageWeeks = 0,
  sessionKey = '',
  checklistPending = null,
  onChecklistPendingChange = () => undefined,
  onDetailChange,
  returnToTraining = false,
  returnToDevelopment = false,
  returnToHome = false,
}: {
  onBack: () => void;
  returnToTraining?: boolean;
  returnToDevelopment?: boolean;
  returnToHome?: boolean;
  items?: readonly HomeContent[];
  contentState?: ContentState;
  faqItems?: readonly PublishedFaq[];
  faqState?: ContentState;
  onRetryFaq?: () => void;
  focusedContentId?: string | null;
  onSelectContent?: (id: string | null) => void;
  onRetry?: () => void;
  client?: SupabaseClient;
  dogId?: string;
  ageWeeks?: number | null;
  sessionKey?: string;
  checklistPending?: PendingChecklistMemory | null;
  onChecklistPendingChange?: (state: PendingChecklistMemory | null) => void;
  onDetailChange?: (open: boolean) => void;
}) {
  const [iconsLoaded] = useFonts(Ionicons.font);
  const [sourceMessage, setSourceMessage] = useState('');
  const { width: viewportWidth, fontScale } = useWindowDimensions();
  const stackCategoryLinks = viewportWidth < 365 || fontScale > 1.1;
  const [openedId, setOpenedId] = useState<string | null>(focusedContentId);
  const [tab, setTab] = useState<KnowledgeTab>(() => focusedContentId === CHECKLIST_DESTINATION_ID ? 'Checklistor' : focusedContentId === FAQ_DESTINATION_ID ? 'FAQ' : 'För dig');
  const [checklistDetailOpen, setChecklistDetailOpen] = useState(false);
  const searchScopeKey = guideSearchScopeKey(sessionKey, dogId);
  const [guideViewState, setGuideViewState] = useState<ScopedGuideViewState>(() => ({ scopeKey: searchScopeKey, value: '', showAll: false }));
  const searchQuery = guideSearchValueForScope(guideViewState, searchScopeKey);
  const hasSearchQuery = normalizeGuideSearchText(searchQuery) !== '';
  const showAllGuides = guideViewState.scopeKey === searchScopeKey && guideViewState.showAll;
  if (guideViewState.scopeKey !== searchScopeKey) {
    setGuideViewState({ scopeKey: searchScopeKey, value: '', showAll: false });
  }

  const checklistInvalidate = useRef<(() => void) | null>(null);
  const selectedItem = items.find((item) => item.id === openedId) ?? null;
  const selectedImage = selectedItem ? knowledgeImageForGuide(selectedItem) ?? editorialImageForGuide(selectedItem) : null;
  const selectedImageFocus = selectedItem && selectedImage ? knowledgeImageFocusForGuide(selectedItem, selectedImage) : null;
  const relatedArticles = selectedItem
    ? visibleRecommendedArticles(items).filter((item) => item.id !== selectedItem.id)
    : [];
  const introductionIndex = selectedItem ? parseGuideBody(selectedItem.body).findIndex((block) => block.type === 'paragraph') : -1;
  const visibleItems = items
    .filter((item) => item.contentType === 'article' || item.contentType === 'guide' || item.contentType === 'checklist')
    .sort(compareGuideTitle);
  const recommendedItems = visibleItems.filter((item) => item.recommended !== false).sort(compareReading);
  const candidates = showAllGuides || hasSearchQuery ? visibleItems : recommendedItems;
  const matchingIds = new Set(searchGuideItems(candidates.map((item) => ({ ...item,
    title: item.title, body: item.body })), searchQuery).map((item) => item.id));
  const displayedItems = candidates.filter((item) => matchingIds.has(item.id));
  const cardItems = hasSearchQuery || showAllGuides ? displayedItems : displayedItems.slice(0, 3);
  const topics = showAllGuides && !hasSearchQuery ? groupLibraryGuides(cardItems) : [];
  const activeTopic = topics.find(({ title }) => title === guideViewState.topic)?.title;
  const listedTopics = activeTopic ? topics.filter(({ title }) => title === activeTopic) : topics;
  const hasMoreGuides = !hasSearchQuery && !showAllGuides && recommendedItems.length > 3;
  const detailOpen = Boolean(selectedItem) || (tab === 'Checklistor' && checklistDetailOpen);
  useEffect(() => { onDetailChange?.(detailOpen); }, [detailOpen, onDetailChange]);
  useEffect(() => () => { onDetailChange?.(false); }, [onDetailChange]);

  function openArticle(id: string) { setOpenedId(id); setSourceMessage(''); onSelectContent(id); }
  function clearSearch() { setGuideViewState((current) => ({ ...current, scopeKey: searchScopeKey, value: '' })); }
  function changeTab(nextTab: KnowledgeTab) {
    if (tab === 'Checklistor' && nextTab !== 'Checklistor') { checklistInvalidate.current?.(); checklistInvalidate.current = null; }
    setTab(nextTab);
  }

  async function openSource(source: string) {
    const url = getSafeContentSourceUrl(source);
    if (!url) return;
    try {
      await Linking.openURL(url);
      setSourceMessage('');
    } catch {
      setSourceMessage('Källan kunde inte öppnas just nu. Du kan försöka igen.');
    }
  }

  const reviewEnabled = process.env.EXPO_PUBLIC_TASSLA_REVIEW_CONTENT === 'true';
  const checklistScope = checklistReadCacheScope(sessionKey, dogId, reviewEnabled);
  const showGuideScreen = tab === 'För dig' || Boolean(selectedItem);

  function renderGuideCard(item: HomeContent, featured: boolean) {
    const reason = featured ? readingReason(item.readingMatch) : undefined;
    const label = `Läs ${item.title}`;
    const image = knowledgeImageForGuide(item) ?? editorialImageForGuide(item);
    const imageFocus = knowledgeImageFocusForGuide(item, image);
    return <MotionPressable
      key={item.id}
      testID={featured ? 'knowledge-featured-guide' : undefined}
      accessibilityRole="button"
      accessibilityLabel={reason ? `${label}, ${reason}` : label}
      onPress={() => openArticle(item.id)}
      style={featured ? styles.featured : styles.smallCard}
    >
      {image ? <View testID="knowledge-guide-image-frame" style={featured ? [styles.featuredImageFrame, stackCategoryLinks && styles.compactFeaturedImageFrame] : styles.smallImageFrame}>
        {iconsLoaded ? <Ionicons name="book-outline" size={featured ? tokens.size.iconLg : tokens.size.iconSm} color={tokens.colors.destination.knowledge.icon} accessibilityElementsHidden /> : null}
        <KnowledgeImage source={image} focus={imageFocus} />
      </View> : null}
      <View style={featured ? styles.cardCopy : styles.smallCardCopy}>
        <Text style={featured ? styles.guideTitle : styles.smallGuideTitle}>{item.title}</Text>
        {reason ? <Text style={styles.guidePreview}>{reason}</Text> : null}
        {featured && !stackCategoryLinks ? <Text style={styles.guidePreview} numberOfLines={2}>{getGuidePreviewText(item.body, 120)}</Text> : null}
        <View style={styles.metadataRow}>
          <Text style={[styles.metadataPill, featured && styles.featuredMetadata]}>{readingMinutes(item.body)} min</Text>
          {featured ? <Text style={[styles.metadataPill, styles.featuredMetadata]}>{item.contentType === 'checklist' ? 'Checklista' : item.contentType === 'guide' ? 'Guide' : 'Artikel'}</Text> : null}
          {featured ? <Ionicons name="arrow-forward" size={tokens.size.iconSm} color={tokens.colors.home.greenStrong} style={styles.featuredArrow} accessibilityElementsHidden /> : null}
        </View>
      </View>
      {!featured && iconsLoaded ? <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.textSecondary} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" /> : null}
    </MotionPressable>;
  }

  function renderRelatedArticle(item: HomeContent) {
    const image = knowledgeImageForGuide(item) ?? editorialImageForGuide(item);
    const imageFocus = knowledgeImageFocusForGuide(item, image);
    return <MotionPressable
      key={item.id}
      accessibilityRole="button"
      accessibilityLabel={`Läs ${item.title}`}
      accessibilityHint="Öppnar artikeln högst upp i läsvyn."
      onPress={() => openArticle(item.id)}
      style={styles.relatedCard}
    >
      <View style={styles.relatedImageFrame}><KnowledgeImage source={image} focus={imageFocus} /></View>
      <View style={styles.relatedCopy}>
        <Text style={styles.relatedTitle} numberOfLines={3}>{item.title}</Text>
        <View style={styles.metadataRow}>
          <Text style={styles.metadataPill}>{readingMinutes(item.body)} min</Text>
          <Text style={styles.metadataPill}>Artikel</Text>
        </View>
      </View>
    </MotionPressable>;
  }

  const screenContent = (
    <View style={[styles.screen, selectedItem && styles.articleScreen]}>
      {selectedItem ? <AppBar mode="Back" title="Kunskap" variant="compact"
        actionLabel={returnToHome ? 'Tillbaka till Hem' : returnToDevelopment ? 'Tillbaka till Utveckling' : 'Tillbaka till biblioteket'}
        onAction={() => {
          setOpenedId(null);
          onSelectContent(null);
          if (returnToDevelopment || returnToHome) onBack();
        }} /> : null}
      {!selectedItem && tab === 'För dig'
        ? returnToTraining
          ? <AppBar mode="Back" title="Kunskap" variant="compact" actionLabel="Tillbaka till Träning" onAction={onBack} />
          : <Text accessibilityRole="header" style={styles.pageTitle}>Kunskap</Text>
        : null}
      {!selectedItem && tab === 'FAQ' ? <AppBar mode="Back" title="Kunskap" variant="compact" actionLabel="Tillbaka till biblioteket" onAction={() => changeTab('För dig')} /> : null}
      {!selectedItem && tab === 'Checklistor' && !checklistDetailOpen ? <AppBar mode="Back" title="Listor för valpens fas" variant="compact" actionLabel="Tillbaka till biblioteket" onAction={() => changeTab('För dig')} /> : null}

      {tab === 'För dig' && !selectedItem ? <View style={styles.searchSection}>
        <View style={styles.searchField}>
          {iconsLoaded ? <Ionicons name="search-outline" size={tokens.size.iconSm} color={tokens.colors.textSecondary} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" /> : null}
          <TextInput
            accessibilityLabel={`Sök i biblioteket`}
            accessibilityHint={`Sök bland publicerade artiklar, guider och checklistor.`}
            value={searchQuery}
            onChangeText={(value) => setGuideViewState((current) => ({ ...current, scopeKey: searchScopeKey, value }))}
            placeholder={`Sök i biblioteket`}
            returnKeyType="search"
            style={styles.searchInput}
          />
          {searchQuery !== '' ? <MotionPressable accessibilityRole="button" accessibilityLabel="Rensa sökning" onPress={clearSearch} style={styles.clearSearch}>
            {iconsLoaded ? <Ionicons name="close-circle" size={tokens.size.iconMd} color={tokens.colors.textSecondary} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" /> : <Text style={styles.clearSearchText}>Rensa</Text>}
          </MotionPressable> : null}
        </View>
      </View> : null}

      {tab === 'För dig' && !selectedItem ? <Tabs
        items={['För dig', 'Biblioteket']}
        active={showAllGuides ? 'Biblioteket' : 'För dig'}
        variant="rev02-segmented"
        activeTone="home"
        accessibilityLabel="Visa biblioteket"
        onChange={(value) => setGuideViewState((current) => ({ ...current, scopeKey: searchScopeKey, showAll: value === 'Biblioteket' }))}
      /> : null}

      {tab === 'För dig' && !selectedItem && !showAllGuides && !hasSearchQuery ? <View style={styles.shortcuts}><View style={[styles.categoryLinks, stackCategoryLinks && styles.categoryLinksStacked]}>
        <MotionPressable accessibilityRole="button" accessibilityLabel="Öppna listor för valpens fas" onPress={() => changeTab('Checklistor')}
          style={({ pressed }) => [styles.categoryLink, pressed && styles.categoryLinkPressed]}>
          {iconsLoaded ? <Ionicons name="list-outline" size={tokens.size.iconSm} color={tokens.colors.destination.knowledge.icon} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" /> : null}
          <Text style={styles.categoryTitle}>Faslistor</Text>
          {iconsLoaded ? <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.destination.knowledge.icon} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" /> : null}
        </MotionPressable>
        <MotionPressable accessibilityRole="button" accessibilityLabel="Öppna Vanliga frågor" onPress={() => changeTab('FAQ')}
          style={({ pressed }) => [styles.categoryLink, pressed && styles.categoryLinkPressed]}>
          {iconsLoaded ? <Ionicons name="help-circle-outline" size={tokens.size.iconSm} color={tokens.colors.destination.knowledge.icon} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" /> : null}
          <Text style={styles.categoryTitle}>Vanliga frågor</Text>
          {iconsLoaded ? <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.destination.knowledge.icon} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" /> : null}
        </MotionPressable>
      </View></View> : null}

      {showGuideScreen && contentState === 'loading' && <Skeleton shape="card" lines={4} />}
      {showGuideScreen && contentState === 'error' && <>
        <MessageCard tone="error">Innehållet kunde inte hämtas. Försök igen.</MessageCard>
        <PrimaryButton title="Försök igen" onPress={onRetry} />
      </>}
      {tab === 'För dig' && !selectedItem && contentState === 'ready' && displayedItems.length === 0 && !hasSearchQuery && <MessageCard>
        {showAllGuides ? 'Inget innehåll är publicerat ännu.' : 'Inget rekommenderat innehåll för den valda hunden just nu. Du kan läsa allt i biblioteket.'}
      </MessageCard>}
      {tab === 'För dig' && !selectedItem && contentState === 'ready' && visibleItems.length > 0 && hasSearchQuery && displayedItems.length === 0
        ? <View style={styles.searchEmpty}>
          <MessageCard>{`Inget innehåll matchar "${searchQuery.trim()}" i biblioteket.`}</MessageCard>
          <QuietButton title="Rensa sökning" onPress={clearSearch} />
        </View>
        : null}
      {tab === 'För dig' && !selectedItem && contentState === 'ready' && hasSearchQuery && displayedItems.length > 0
        ? <Text style={styles.searchCount} accessibilityLiveRegion="polite">{displayedItems.length === 1 ? '1 träff' : `${displayedItems.length} träffar`}</Text>
        : null}
      {tab === 'FAQ' && !selectedItem ? <FAQScreen context="by_age" reviewEnabled={reviewEnabled} items={faqItems}
        state={faqState} onRetry={onRetryFaq} onOpenSource={openSource} sourceMessage={sourceMessage} /> : null}

      {showGuideScreen && !selectedItem && contentState === 'ready' && visibleItems.length > 0 && displayedItems.length > 0 ? <View style={styles.guideList}>
        {!hasSearchQuery && !showAllGuides ? <Text accessibilityRole="header" style={styles.recommendationHeading}>För er just nu</Text> : null}
        {topics.length > 1 ? <HorizontalGestureRegion>
          <ScrollView horizontal directionalLockEnabled showsHorizontalScrollIndicator={false}
            accessibilityLabel="Ämnen i biblioteket" contentContainerStyle={styles.topicFilters}>
            {['Alla', ...topics.map(({ title }) => title)].map((title) => {
              const selected = title === (activeTopic ?? 'Alla');
              return <MotionPressable key={title} accessibilityRole="button"
                accessibilityLabel={`Filtrera på ${title}`} accessibilityState={{ selected }} aria-pressed={selected}
                onPress={() => setGuideViewState((current) => ({ ...current, topic: title === 'Alla' ? undefined : title }))}
                style={styles.topicTarget}>
                <Text style={[styles.topicLabel, selected && styles.topicSelected]}>{title}</Text>
              </MotionPressable>;
            })}
          </ScrollView>
        </HorizontalGestureRegion> : null}
        <ScreenTransition testID="knowledge-list-transition" transitionKey={hasSearchQuery ? 'search' : showAllGuides ? activeTopic ?? 'all' : 'recommended'}
          distance={6} duration={170} opacityFrom={0.88}>
          {hasSearchQuery
            ? <View style={styles.articleGrid}>{cardItems.map((item) => renderGuideCard(item, false))}</View>
            : showAllGuides ? listedTopics.map(({ title, guides }) => <View key={title} style={[styles.articleGrid, styles.topicGroup]}>
              {!activeTopic ? <Text accessibilityRole="header" style={styles.recommendationHeading}>{title}</Text> : null}
              {guides.map((item) => renderGuideCard(item, false))}
            </View>) : <View style={styles.articleGrid}>
              {cardItems[0] ? renderGuideCard(cardItems[0], true) : null}
              {cardItems.length > 1 ? <View style={styles.articleGrid}>{cardItems.slice(1).map((item) => renderGuideCard(item, false))}</View> : null}
            </View>}
        </ScreenTransition>
        {hasMoreGuides ? <QuietButton title="Visa biblioteket" onPress={() => setGuideViewState((current) => ({ ...current, scopeKey: searchScopeKey, showAll: true }))} /> : null}
      </View> : null}

      {selectedItem && contentState === 'ready' ? <View testID="knowledge-article-reader" style={styles.article}>
        {selectedImage && selectedImageFocus ? <View testID="knowledge-article-hero" style={[styles.articleImageFrame, stackCategoryLinks && styles.compactArticleImageFrame]}>
          <KnowledgeImage source={selectedImage} focus={selectedImageFocus} />
        </View> : null}
        <View style={styles.articleCopy}>
        <Text style={styles.articleTitle} accessibilityRole="header">{selectedItem.title}</Text>
        <View style={styles.articleBody}>
          {parseGuideBody(selectedItem.body).map((block, index) => {
            if (block.type === 'heading') return <Text
              key={`${selectedItem.id}:heading:${index}`}
              accessibilityRole="header"
              style={block.level === 2 ? styles.bodyHeading : styles.bodySubheading}
            >{block.text}</Text>;
            if (block.type === 'callout') return <View key={`${selectedItem.id}:callout:${index}`}
              style={[styles.callout, block.tone === 'important' && styles.importantCallout]}>
              <View style={styles.calloutHeading}>
                {iconsLoaded ? <Ionicons name={block.tone === 'tip' ? 'bulb-outline' : 'alert-circle-outline'} size={tokens.size.iconMd}
                  color={block.tone === 'tip' ? tokens.colors.primary : tokens.colors.warning} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" /> : null}
                <Text accessibilityRole="header" style={styles.calloutLabel}>{block.tone === 'tip' ? 'Tips i vardagen' : 'Viktigt'}</Text>
              </View>
              <Text style={styles.calloutText}>{block.text}</Text>
            </View>;
            if (block.type === 'list') return <View key={`${selectedItem.id}:list:${index}`} style={styles.bodyList}>
              {block.items.map((item, itemIndex) => <Text key={`${selectedItem.id}:list:${index}:${itemIndex}`} style={styles.bodyListItem}>• {item}</Text>)}
            </View>;
            return <Text key={`${selectedItem.id}:paragraph:${index}`} style={[styles.bodyParagraph, index === introductionIndex && styles.articleIntro]}>{block.text}</Text>;
          })}
        </View>
        {selectedItem.sources.length > 0 ? <View style={styles.articleReferences} testID="article-references">
          <ContentSources sources={selectedItem.sources} onOpenSource={(source) => { void openSource(source); }} />
        </View> : null}
        {sourceMessage !== '' && <Text accessibilityLiveRegion="polite" style={styles.sourceMessage}>{sourceMessage}</Text>}
        </View>
      </View> : null}

      {selectedItem && contentState === 'ready' && relatedArticles.length > 0 ? <View style={styles.relatedSection}>
        <Text accessibilityRole="header" style={styles.relatedHeading}>Fler artiklar för din hund</Text>
        <ScrollView
          accessibilityLabel="Fler relevanta artiklar för din hund"
          contentContainerStyle={styles.relatedTrack}
          directionalLockEnabled
          horizontal
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          style={styles.relatedScroll}
          testID="knowledge-related-carousel"
        >
          {relatedArticles.map(renderRelatedArticle)}
        </ScrollView>
      </View> : null}

      {client && dogId ? <View style={{ display: tab === 'Checklistor' ? 'flex' : 'none' }}>
        <PuppyChecklistScreen key={`${sessionKey}:${dogId}`} cacheScope={checklistScope} client={client} dogId={dogId} ageWeeks={ageWeeks} active={tab === 'Checklistor'} pendingState={checklistPending} onPendingStateChange={onChecklistPendingChange} onDetailChange={setChecklistDetailOpen} onBack={() => changeTab('För dig')} registerInvalidate={(invalidate) => { checklistInvalidate.current = invalidate; }} />
      </View> : null}
    </View>
  );
  return <ScreenTransition testID="knowledge-reader-transition" transitionKey={selectedItem?.id ?? 'index'}
      direction={selectedItem ? 'forward' : 'backward'} axis="x" distance={14}
      duration={tokens.motion.enter} opacityFrom={0.94} preserveChildren>
    {screenContent}
  </ScreenTransition>;
}

function compareGuideTitle(left: HomeContent, right: HomeContent) {
  return left.title.localeCompare(right.title, 'sv-SE') || left.id.localeCompare(right.id);
}

function visibleRecommendedArticles(items: readonly HomeContent[]) {
  return items.filter((item) => item.contentType === 'article' && item.recommended === true).sort(compareReading);
}

function readingMinutes(body: string) { return Math.max(1, Math.ceil(body.split(/\s+/).length / 200)); }

const styles = StyleSheet.create({
  screen: { gap: tokens.spacing.md },
  articleScreen: { gap: tokens.spacing.xs },
  searchSection: { gap: tokens.spacing.xs },
  searchField: { minHeight: tokens.size.buttonHeight, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm, paddingHorizontal: tokens.spacing.md, borderWidth: tokens.size.stroke, borderColor: tokens.colors.border, borderRadius: tokens.radius.full, backgroundColor: tokens.colors.home.card },
  searchInput: { flex: 1, minWidth: 0, minHeight: tokens.size.touchMin, ...tokens.typography.body, color: tokens.colors.textPrimary, paddingVertical: 0 },
  clearSearch: { width: tokens.size.touchMin, minHeight: tokens.size.touchMin, alignItems: 'center', justifyContent: 'center' },
  clearSearchText: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  searchEmpty: { gap: tokens.spacing.xs },
  searchCount: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  pageTitle: { ...tokens.typography.screenTitle, color: editorial.colors.ink },
  recommendationHeading: { ...editorial.typography.compactCardTitle, color: editorial.colors.ink, textAlign: 'left' },
  shortcuts: { gap: tokens.spacing.xs },
  categoryLinks: { flexDirection: 'row', alignItems: 'stretch', gap: tokens.spacing.sm },
  categoryLinksStacked: { flexDirection: 'column' },
  categoryLink: { flex: 1, minWidth: 0, minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: tokens.spacing.xs, paddingHorizontal: tokens.spacing.sm, paddingVertical: tokens.spacing.xs, borderRadius: tokens.radius.md, backgroundColor: tokens.colors.home.card },
  categoryLinkPressed: { opacity: 0.75 },
  categoryTitle: { textAlign: 'center', flex: 1, minWidth: 0, ...tokens.typography.caption, fontWeight: '700', color: tokens.colors.textPrimary },
  categoryCopy: { flex: 1, minWidth: 0, paddingVertical: tokens.spacing.sm, gap: tokens.spacing.xs },
  featured: { backgroundColor: tokens.colors.home.card, borderWidth: tokens.size.stroke, borderColor: tokens.colors.border, borderRadius: tokens.radius.lg, overflow: 'hidden' },
  featuredImageFrame: { width: '100%', aspectRatio: 16 / 9, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: tokens.colors.destination.knowledge.surface },
  compactFeaturedImageFrame: { height: 96, aspectRatio: undefined },
  cardCopy: { paddingHorizontal: tokens.spacing.md, paddingVertical: tokens.spacing.sm, gap: tokens.spacing.xs },
  smallCardCopy: { flex: 1, minWidth: 0, padding: tokens.spacing.sm, gap: tokens.spacing.xs },
  metadataRow: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.xs },
  metadataPill: { ...tokens.typography.caption, color: tokens.colors.textSecondary, backgroundColor: tokens.colors.background, borderRadius: tokens.radius.full, paddingHorizontal: tokens.spacing.sm, paddingVertical: tokens.spacing.xs },
  featuredMetadata: { ...tokens.typography.smallCaption, paddingVertical: tokens.spacing.xs, color: tokens.colors.textSecondary },
  featuredArrow: { marginLeft: 'auto', alignSelf: 'center' },
  articleGrid: { flexDirection: 'column', alignItems: 'stretch', gap: tokens.spacing.sm },
  smallCard: { width: '100%', minWidth: 0, minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', backgroundColor: tokens.colors.home.card, borderWidth: tokens.size.stroke, borderColor: tokens.colors.border, borderRadius: tokens.radius.md, overflow: 'hidden' },
  smallImageFrame: { width: tokens.size.activityChoiceImage, height: tokens.size.activityChoiceImage, flexShrink: 0, alignItems: 'center', justifyContent: 'center', marginLeft: tokens.spacing.sm, borderRadius: tokens.radius.sm, overflow: 'hidden', backgroundColor: tokens.colors.destination.knowledge.surface },
  topicFilters: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', gap: tokens.spacing.xs },
  topicTarget: { flexShrink: 0, alignItems: 'center', minHeight: tokens.size.touchMin, minWidth: tokens.size.touchMin, justifyContent: 'center' },
  topicLabel: { ...tokens.typography.caption, color: editorial.colors.ink, textAlign: 'center', paddingHorizontal: tokens.spacing.sm, paddingVertical: tokens.spacing.xs, borderRadius: tokens.radius.md, overflow: 'hidden', backgroundColor: tokens.colors.surface },
  topicSelected: { backgroundColor: editorial.colors.moss, color: tokens.colors.onPrimary, fontWeight: '700' },
  topicGroup: { marginBottom: tokens.spacing.md },
  guideList: { gap: tokens.spacing.md },
  guideTitle: { ...editorial.typography.compactCardTitle, color: editorial.colors.ink },
  smallGuideTitle: { ...tokens.typography.label, color: tokens.colors.textPrimary },
  guidePreview: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  article: { alignSelf: 'stretch' },
  articleImageFrame: { alignSelf: 'stretch', aspectRatio: 16 / 9, marginTop: -tokens.spacing.md, marginHorizontal: -tokens.layout.pageInset, overflow: 'hidden', backgroundColor: tokens.colors.destination.knowledge.surface },
  compactArticleImageFrame: { aspectRatio: 2.6 },
  articleCopy: { paddingTop: tokens.spacing.md },
  articleIntro: { fontWeight: '700', marginTop: tokens.spacing.md, textAlign: 'left' },
  callout: { backgroundColor: 'transparent', borderLeftWidth: 3, borderLeftColor: tokens.colors.success, paddingVertical: tokens.spacing.sm, paddingLeft: tokens.spacing.md, marginTop: tokens.spacing.lg, gap: tokens.spacing.sm },
  importantCallout: { borderLeftColor: tokens.colors.warning },
  calloutHeading: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm },
  calloutLabel: { ...tokens.typography.label, color: tokens.colors.textPrimary, flex: 1 },
  calloutText: { ...tokens.typography.body, color: tokens.colors.textPrimary },
  articleTitle: { ...tokens.typography.title, color: tokens.colors.primary, textAlign: 'left' },
  articleBody: { marginTop: tokens.spacing.md },
  bodyHeading: { ...tokens.typography.heading, color: tokens.colors.primary, marginTop: tokens.spacing.xl, textAlign: 'left' },
  bodySubheading: { ...tokens.typography.label, color: tokens.colors.primary, marginTop: tokens.spacing.lg, textAlign: 'left' },
  bodyParagraph: { ...tokens.typography.body, color: tokens.colors.textPrimary, marginTop: tokens.spacing.sm, textAlign: 'left' },
  bodyList: { marginTop: tokens.spacing.sm, alignItems: 'flex-start' },
  bodyListItem: { ...tokens.typography.body, color: tokens.colors.textPrimary, marginTop: tokens.spacing.sm },
  articleReferences: { marginTop: tokens.spacing.md, alignSelf: 'stretch' },
  sourceMessage: { ...tokens.typography.caption, color: tokens.colors.textSecondary, marginTop: tokens.spacing.xs },
  relatedSection: { marginTop: tokens.spacing.xl, gap: tokens.spacing.sm },
  relatedHeading: { ...tokens.typography.heading, color: tokens.colors.primary, textAlign: 'left' },
  relatedScroll: { marginHorizontal: -tokens.layout.pageInset },
  relatedTrack: { paddingHorizontal: tokens.layout.pageInset, gap: tokens.spacing.md },
  relatedCard: { width: 240, borderWidth: tokens.size.stroke, borderColor: tokens.colors.border, borderRadius: tokens.radius.md, backgroundColor: tokens.colors.surface, overflow: 'hidden' },
  relatedImageFrame: { width: '100%', aspectRatio: 4 / 3, overflow: 'hidden', backgroundColor: tokens.colors.destination.knowledge.surface },
  relatedCopy: { gap: tokens.spacing.xs, padding: tokens.spacing.md },
  relatedTitle: { ...tokens.typography.label, color: tokens.colors.textPrimary, textAlign: 'left' },
});
