from __future__ import annotations

import json
import os
import re
from urllib.parse import quote
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[2]
IMAGE_FOCUS_INVENTORY = json.loads((ROOT / 'docs/design/evidence/knowledge-image-focus-2026-10-25/image-focus-inventory.json').read_text(encoding='utf-8'))
DAILY_CHECKLIST_SOURCE = (ROOT / 'src/features/home/DailyChecklistScreen.tsx').read_text(encoding='utf-8')
DAILY_ACTIVITY_SOURCE = (ROOT / 'src/components/ui/DailyActivityItem.tsx').read_text(encoding='utf-8')
REVIEW = os.environ.get('TASSLA_UI_REVIEW') == 'true'
BASE = os.environ.get('TASSLA_UI_BASE_URL', 'http://127.0.0.1:4173')
DEFAULT_EVIDENCE = ROOT / 'docs/design/evidence/vision-rev02/2026-10-21-home-panels-2-3-8/home' / ('review' if REVIEW else 'public')
OUT = Path(os.environ.get('TASSLA_UI_EVIDENCE', DEFAULT_EVIDENCE))
OUT.mkdir(parents=True, exist_ok=True)
results: list[dict[str, object]] = []
failures: list[str] = []


def record(name: str, passed: bool, details: dict[str, object] | None = None) -> None:
    result = {'check': name, 'result': 'PASS' if passed else 'FAIL', **(details or {})}
    results.append(result)
    if not passed:
        failures.append(name)
        print(f'FAIL {name}: {details}')
    else:
        print(f'PASS {name}')


def home_url(scenario: str = 'ready', daily_mutation: str | None = None, *, image_fixture: str | None = None,
             age_scenario: str | None = None) -> str:
    mutation = f'&dailyMutation={daily_mutation}' if daily_mutation else ''
    images = f'&imageFixture={image_fixture}' if image_fixture else ''
    age = f'&ageScenario={age_scenario}' if age_scenario else ''
    return f'{BASE}/?screen=home&homeScenario={scenario}{mutation}{images}{age}'


def first_day_url(day_add: str | None = None) -> str:
    outcome = f'&firstDayAdd={day_add}' if day_add else ''
    return f'{BASE}/?screen=home&state=empty&firstDay=true{outcome}'


def development_url(*, guides_state: str | None = None, age_scenario: str | None = None,
                    dog_name: str | None = None) -> str:
    query = ['screen=development']
    if guides_state:
        query.append(f'developmentGuidesState={guides_state}')
    if age_scenario:
        query.append(f'ageScenario={age_scenario}')
    if dog_name:
        query.append(f'developmentDogName={quote(dog_name)}')
    return f"{BASE}/?{'&'.join(query)}"


def progress_url(*, state: str = 'ready', completed: int | None = None) -> str:
    query = [f'screen=progress', f'homeScenario={state}']
    if completed is not None:
        query.append(f'progressCount={completed}')
    return f"{BASE}/?{'&'.join(query)}"


def profile_url(*, breed_count: int = 24, breed_scenario: str | None = None) -> str:
    scenario = f'&breedScenario={breed_scenario}' if breed_scenario else ''
    return f'{BASE}/?screen=profile&breedCount={breed_count}{scenario}'


def profile_create_url(*, breed_count: int = 24, breed_scenario: str | None = None) -> str:
    scenario = f'&breedScenario={breed_scenario}' if breed_scenario else ''
    return f'{BASE}/?screen=profile-create&breedCount={breed_count}{scenario}'


def profile_delete_url(*, last_dog: bool = False) -> str:
    return f'{BASE}/?screen=profile-delete&lastDog={"true" if last_dog else "false"}'


def insights_url(*, state: str = 'ready', period: str = 'week', origin: str = 'profile') -> str:
    return f'{BASE}/?screen=insights&origin={origin}&insightsPeriod={period}&insightsState={state}'


def image_fixture_url(screen: str) -> str:
    return f'{BASE}/?screen={screen}&imageFixture={screen}'


def article_reader_url(article_id: str | None = None, related_mode: str | None = None) -> str:
    selected = f'&articleId={article_id}' if article_id else ''
    related = f'&relatedMode={related_mode}' if related_mode else ''
    return f'{BASE}/?screen=knowledge&imageFixture=article-reader{selected}{related}'


def verify_knowledge_image_focus(browser) -> None:
    expected = {item['key']: item for item in IMAGE_FOCUS_INVENTORY['mappings']}
    for width, height in ((375, 844), (430, 844)):
        page = browser.new_page(viewport={'width': width, 'height': height})
        page_errors: list[str] = []
        page.on('pageerror', lambda error: page_errors.append(str(error)))
        page.goto(f'{BASE.rstrip("/")}/?screen=knowledge&imageFixture=image-focus-audit', wait_until='networkidle')
        audit = page.get_by_test_id('knowledge-image-focus-audit')
        expect(audit).to_be_visible()
        row_ids = audit.locator('[data-testid^="knowledge-image-focus-row-"]').evaluate_all(
            "nodes => nodes.map(node => node.getAttribute('data-testid').replace('knowledge-image-focus-row-', ''))")
        record(f'Knowledge focus audit includes the complete local mapping set at {width}px',
               len(row_ids) == len(expected) and set(row_ids) == set(expected),
               {'count': len(row_ids), 'expected_count': len(expected), 'missing': sorted(set(expected) - set(row_ids)),
                'unexpected': sorted(set(row_ids) - set(expected))})
        width_results = []
        for key in sorted(expected):
            mapping = expected[key]
            row = page.get_by_test_id(f'knowledge-image-focus-row-{key}')
            expect(row).to_be_visible()
            meta_text = page.get_by_test_id(f'knowledge-image-focus-meta-{key}').inner_text()
            meta = [part.strip() for part in meta_text.split('·')]
            source = mapping['asset']
            focus = IMAGE_FOCUS_INVENTORY['assets'][source]['focus']
            parts_match = len(meta) >= 7 and meta[0] == mapping['contentId'] and meta[1] == f"v{mapping['version']}"
            if mapping.get('slug'):
                parts_match = parts_match and meta[2] == mapping['slug']
            else:
                parts_match = parts_match and meta[2] == 'no slug'
            parts_match = parts_match and meta[3] == source
            actual_focus = [float(re.search(r'[-+]?\d*\.?\d+', meta[index]).group()) for index in (4, 5, 6)] if len(meta) >= 7 else []
            expected_focus = [focus['x'], focus['y'], focus['zoom']]
            row_ok = parts_match and len(actual_focus) == 3 and all(abs(actual - target) < 0.005 for actual, target in zip(actual_focus, expected_focus))
            frames = []
            for frame_key, target_ratio in (('featured', 16 / 9), ('related', 4 / 3), ('reader', 16 / 9)):
                frame = page.get_by_test_id(f'knowledge-image-focus-{key}-{frame_key}')
                box = frame.bounding_box()
                image = frame.locator('img')
                src = image.get_attribute('src') if image.count() else None
                loaded = image.evaluate('(node) => node.complete && node.naturalWidth > 0') if image.count() else False
                ratio = box['width'] / box['height'] if box and box['height'] else 0
                frame_ok = box is not None and abs(ratio - target_ratio) < 0.025 and loaded and bool(src) and source.rsplit('.', 1)[0] in src
                row_ok = row_ok and frame_ok
                frames.append({'frame': frame_key, 'ratio': ratio, 'target_ratio': target_ratio, 'image_loaded': loaded,
                               'actual_src': src, 'expected_source': source, 'pass': frame_ok})
            row_result = {'key': key, 'content_id': mapping['contentId'], 'version': mapping['version'], 'slug': mapping.get('slug'),
                          'asset': source, 'focus': focus, 'rendered_focus': actual_focus, 'pass': row_ok, 'frames': frames}
            width_results.append(row_result)
            record(f'{key}: face-focused source and all three crop frames at {width}px', row_ok,
                   {'source': source, 'rendered_focus': actual_focus, 'frames': frames})
            row.scroll_into_view_if_needed()
            row.screenshot(path=str(OUT / f'knowledge-image-focus-{key}-{width}.png'))
        no_overflow = page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
        record(f'Knowledge focus audit has no horizontal overflow or browser errors at {width}px', no_overflow and not page_errors,
               {'overflow': not no_overflow, 'page_errors': page_errors})
        (OUT / f'knowledge-image-focus-{width}-results.json').write_text(json.dumps(width_results, ensure_ascii=False, indent=2) + '\n')
        page.close()

    short_page = browser.new_page(viewport={'width': 375, 'height': 667})
    short_page.goto(f'{BASE.rstrip("/")}/?screen=knowledge&imageFixture=image-focus-audit', wait_until='networkidle')
    short_page.wait_for_timeout(100)
    scroll = short_page.get_by_test_id('knowledge-image-focus-audit').evaluate(
        '(node) => ({clientHeight: node.clientHeight, scrollHeight: node.scrollHeight, scrollTop: node.scrollTop})')
    short_page.get_by_test_id(f"knowledge-image-focus-row-{IMAGE_FOCUS_INVENTORY['mappings'][-1]['key']}").scroll_into_view_if_needed()
    scroll['scrollTopAfterLastRow'] = short_page.get_by_test_id('knowledge-image-focus-audit').evaluate('(node) => node.scrollTop')
    short_overflow = short_page.evaluate('document.documentElement.scrollWidth > innerWidth + 1')
    short_page.screenshot(path=str(OUT / 'knowledge-image-focus-short-375x667.png'), full_page=True)
    record('Knowledge image rows remain reachable without horizontal overflow at 375×667',
           scroll['scrollHeight'] > scroll['clientHeight'] and scroll['scrollTopAfterLastRow'] > 0 and not short_overflow,
           {'scroll': scroll, 'horizontal_overflow': short_overflow})
    short_page.close()

    contact = browser.new_page(viewport={'width': 1000, 'height': 2300})
    contact.goto(f'{BASE.rstrip("/")}/?screen=knowledge&imageFixture=image-focus-audit&focusContactSheet=true', wait_until='networkidle')
    contact.screenshot(path=str(OUT / 'knowledge-image-focus-contact-sheet.png', ), full_page=True)
    record('Contact sheet renders every audited mapping with three crop ratios',
           contact.get_by_test_id('knowledge-image-focus-audit').locator('[data-testid^="knowledge-image-focus-row-"]').count() == len(expected),
           {'mapping_count': len(expected), 'viewport': {'width': 1000, 'height': 2300}})
    contact.close()


def visible_destinations(page) -> list[dict[str, object]]:
    tiles = []
    for name in ('Öppna Logga', 'Öppna Träna', 'Öppna Kunskap'):
        locator = page.get_by_role('button', name=name, exact=True)
        expect(locator).to_be_visible(timeout=5000)
        tiles.append({'name': name, 'box': locator.bounding_box()})
    return tiles


def vertical_scroll_state(page) -> dict[str, object] | None:
    return page.evaluate("""() => {
      const candidates = [...document.querySelectorAll('*')].filter((element) => {
        const style = getComputedStyle(element);
        return (style.overflowY === 'auto' || style.overflowY === 'scroll')
          && element.clientHeight > 0 && element.scrollHeight > element.clientHeight + 8;
      }).sort((a, b) => b.clientHeight - a.clientHeight);
      const element = candidates[0];
      return element ? { top: element.scrollTop, max: element.scrollHeight - element.clientHeight,
        client: element.clientHeight, scroll: element.scrollHeight } : null;
    }""")


def set_vertical_scroll(page, offset: int) -> dict[str, object] | None:
    page.evaluate("""(requested) => {
      const candidates = [...document.querySelectorAll('*')].filter((element) => {
        const style = getComputedStyle(element);
        return (style.overflowY === 'auto' || style.overflowY === 'scroll')
          && element.clientHeight > 0 && element.scrollHeight > element.clientHeight + 8;
      }).sort((a, b) => b.clientHeight - a.clientHeight);
      const element = candidates[0];
      if (!element) return;
      element.scrollTop = requested;
      element.dispatchEvent(new Event('scroll', { bubbles: true }));
    }""", offset)
    page.wait_for_timeout(120)
    return vertical_scroll_state(page)


def verify_development_views(browser) -> None:
    for width, app_height in ((375, 844), (430, 844)):
        page = browser.new_page(viewport={'width': width, 'height': app_height + 0})
        page_errors: list[str] = []
        page.on('pageerror', lambda error: page_errors.append(str(error)))
        page.goto(home_url(), wait_until='networkidle')
        page.get_by_role('button', name='Visa utveckling för Luna', exact=True).click()
        expect(page.get_by_test_id('development-screen')).to_be_visible()
        expect(page.get_by_text('11 veckor · Valp', exact=True)).to_be_visible()
        phase_toggle = page.get_by_test_id('development-phase-toggle')
        expect(phase_toggle).to_be_visible()
        expect(phase_toggle).to_have_attribute('aria-expanded', 'false')
        expect(page.get_by_role('tab', name='Utifrån ålder', exact=True)).to_have_count(0)
        expect(page.get_by_text('Läs vidare', exact=True)).to_be_visible()
        guides_box = page.get_by_test_id('development-guides').bounding_box()
        phase_box = page.get_by_test_id('development-phase-suggestions').bounding_box()
        record(f'Development prioritizes reading before optional phase settings at {width}px',
               guides_box is not None and phase_box is not None and guides_box['y'] < phase_box['y'])
        phase_toggle.click()
        expect(page.get_by_role('tab', name='Utifrån ålder', exact=True)).to_have_attribute('aria-selected', 'true')
        expect(page.get_by_text('Standardbild', exact=True)).to_have_count(0)
        phase_rows = page.locator('[data-testid^="development-phase-item-"]')
        record(f'Development shows three voluntary phase suggestions at {width}px', phase_rows.count() == 3,
               {'row_count': phase_rows.count()})
        screen_title = page.get_by_role('heading', name='Lunas utveckling', exact=True)
        title_box = screen_title.bounding_box()
        hero_box = page.get_by_test_id('development-hero').bounding_box()
        title_style = screen_title.evaluate("element => { const style = getComputedStyle(element); return { fontSize: style.fontSize, lineHeight: style.lineHeight, fontWeight: style.fontWeight }; }")
        title_gap = hero_box['y'] - (title_box['y'] + title_box['height']) if title_box and hero_box else None
        record(f'Development uses a 24/30 bold title with compact portrait spacing at {width}px',
               title_style == {'fontSize': '24px', 'lineHeight': '30px', 'fontWeight': '700'}
               and title_gap is not None and 12 <= title_gap <= 20,
               {'title_style': title_style, 'title_box': title_box, 'hero_box': hero_box, 'gap_pt': title_gap})
        age_pill = page.get_by_test_id('development-age-pill')
        age_pill_box = age_pill.bounding_box()
        record(f'Development age pill has a 44pt touch target at {width}px',
               age_pill_box is not None and age_pill_box['width'] >= 44 and age_pill_box['height'] >= 44,
               {'box': age_pill_box})
        puppy_range = page.get_by_text('0–6 mån', exact=True).bounding_box()
        adolescent_label = page.get_by_text('Unghund', exact=True).bounding_box()
        phase_gap = adolescent_label['x'] - (puppy_range['x'] + puppy_range['width']) if puppy_range and adolescent_label else None
        record(f'Development phase labels have breathing room at {width}px', phase_gap is not None and phase_gap >= 28,
               {'gap_pt': phase_gap, 'puppy_range': puppy_range, 'adolescent_label': adolescent_label})
        age_pill.click()
        expect(page.get_by_test_id('development-age-pill')).to_have_count(0)
        marker_toggle = page.get_by_test_id('development-age-marker-toggle')
        expect(marker_toggle).to_be_visible()
        marker_box = marker_toggle.bounding_box()
        record(f'Development age marker stays discoverable as a 44pt toggle at {width}px',
               marker_box is not None and marker_box['width'] >= 44 and marker_box['height'] >= 44,
               {'box': marker_box})
        if width == 375:
            page.screenshot(path=str(OUT / 'development-age-pill-hidden-375.png'), full_page=True)
        marker_toggle.click()
        expect(page.get_by_test_id('development-age-pill')).to_be_visible()
        record(f'Development age pill toggles off and back on from the marker at {width}px', True,
               {'initial_pill': age_pill_box})
        image = page.get_by_test_id('development-screen').locator('img').first.bounding_box()
        image_ratio = image['height'] / image['width'] if image and image['width'] else 0
        image_is_prominent = image is not None and image['height'] >= 180 and 0.55 <= image_ratio <= 0.57
        record(f'Development hero retains its large unique generic image at {width}px', image_is_prominent, {'image_box': image})
        if REVIEW:
            guide = page.get_by_role('button', name='Öppna: Så bygger ni lugna rutiner', exact=True)
            expect(guide).to_be_visible()
            page.screenshot(path=str(OUT / f'development-{width}.png'), full_page=True)
            guide.click()
            expect(page.get_by_role('button', name='Tillbaka till Utveckling', exact=True)).to_be_visible()
            expect(page.get_by_text('Så bygger ni lugna rutiner', exact=True)).to_be_visible()
            page.screenshot(path=str(OUT / f'development-guide-{width}.png'), full_page=True)
            page.get_by_role('button', name='Tillbaka till Utveckling', exact=True).click()
            expect(page.get_by_test_id('development-screen')).to_be_visible()
            expect(guide).to_be_visible()
            record(f'Development guide returns directly to Development at {width}px', True)
        else:
            expect(page.get_by_text('Ingen läsning rekommenderas just nu.', exact=True)).to_be_visible()
            page.screenshot(path=str(OUT / f'development-{width}.png'), full_page=True)
            page.get_by_role('button', name='Tillbaka till Hem', exact=True).click()
            expect(page.get_by_text('Dagens att göra', exact=True)).to_be_visible()
            record(f'Public Development empty-guide state returns to Home at {width}px', True)
        record(f'Development render has no browser errors or horizontal overflow at {width}px',
               not page_errors and page.evaluate('document.documentElement.scrollWidth <= innerWidth'),
               {'page_errors': page_errors})
        page.close()

    short_page = browser.new_page(viewport={'width': 375, 'height': 667})
    short_page.goto(development_url(), wait_until='networkidle')
    expect(short_page.get_by_test_id('development-phase-suggestions')).to_be_visible()
    short_page.screenshot(path=str(OUT / 'development-short-375x667.png'), full_page=True)
    short_page.evaluate("""() => document.querySelectorAll('[dir="auto"]').forEach((element) => {
      const style = getComputedStyle(element);
      const size = parseFloat(style.fontSize);
      const line = parseFloat(style.lineHeight);
      if (Number.isFinite(size)) element.style.fontSize = `${size * 1.4}px`;
      if (Number.isFinite(line)) element.style.lineHeight = `${line * 1.4}px`;
    })""")
    large_text_no_overflow = short_page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    short_page.screenshot(path=str(OUT / 'development-text-140-375x667.png'), full_page=True)
    record('Development short viewport scrolls with no horizontal overflow at 140% text proxy',
           large_text_no_overflow,
           {'horizontal_overflow': not large_text_no_overflow,
            'scroll_height': short_page.evaluate('document.documentElement.scrollHeight')})
    short_page.close()

    last_row_page = browser.new_page(viewport={'width': 375, 'height': 844})
    last_row_page.goto(development_url(), wait_until='networkidle')
    last_row_page.get_by_test_id('development-phase-toggle').click()
    last_row = last_row_page.get_by_test_id('development-phase-item-alone')
    last_row.scroll_into_view_if_needed()
    last_row_box = last_row.bounding_box()
    bottom_nav_box = last_row_page.get_by_role('tablist', name='Huvudmeny').bounding_box()
    row_reachable = last_row_box is not None and bottom_nav_box is not None and last_row_box['height'] >= 44 \
        and last_row_box['y'] + last_row_box['height'] <= bottom_nav_box['y']
    record('Last phase suggestion remains fully reachable above fixed navigation after scrolling', row_reachable,
           {'row': last_row_box, 'bottom_nav': bottom_nav_box})
    last_row_page.screenshot(path=str(OUT / 'development-last-milestone-reachable-375.png'), full_page=True)
    last_row_page.close()


    if not REVIEW:
        return

    # Rendered three-route scroll-memory scenario at a short viewport. The fixture
    # changes only its memory-scope token; ProductWorkspace's real scope fields are
    # separately asserted by the Node route test.
    page = browser.new_page(viewport={'width': 375, 'height': 540})
    page.goto(home_url('seven'), wait_until='networkidle')
    expect(page.get_by_test_id('review-app-viewport')).to_be_visible()
    set_vertical_scroll(page, 82)
    development_entry = page.get_by_role('button', name='Visa utveckling för Luna', exact=True)
    development_entry.scroll_into_view_if_needed()
    home_before = vertical_scroll_state(page)
    development_entry.click()
    expect(page.get_by_test_id('development-screen')).to_be_visible()
    dev_before = set_vertical_scroll(page, 188)
    guide = page.get_by_role('button', name='Öppna: Så bygger ni lugna rutiner', exact=True)
    guide.scroll_into_view_if_needed()
    dev_before = vertical_scroll_state(page)
    assert dev_before is not None and float(dev_before['top']) > 0, 'Development should scroll at the short viewport.'
    guide.click()
    expect(page.get_by_role('button', name='Tillbaka till Utveckling', exact=True)).to_be_visible()
    page.get_by_role('button', name='Tillbaka till Utveckling', exact=True).click()
    dev_after = vertical_scroll_state(page)
    record('Development guide roundtrip restores its own rendered offset',
           dev_before is not None and dev_after is not None and abs(float(dev_after['top']) - float(dev_before['top'])) <= 1,
           {'before': dev_before, 'after': dev_after})
    page.get_by_role('button', name='Tillbaka till Hem', exact=True).click()
    home_after = vertical_scroll_state(page)
    record('Development return restores the separate Home offset',
           home_before is not None and home_after is not None and abs(float(home_after['top']) - float(home_before['top'])) <= 1,
           {'before': home_before, 'after': home_after})

    checklist_control = page.get_by_test_id('home-open-checklist')
    checklist_control.scroll_into_view_if_needed()
    home_checklist_origin = vertical_scroll_state(page)
    checklist_control.click()
    expect(page.get_by_test_id('daily-checklist-screen')).to_be_visible()
    checklist_before = set_vertical_scroll(page, 104)
    assert checklist_before is not None, 'Checklist should have its own scrollable route at the short viewport.'
    page.get_by_role('button', name='Tillbaka till Hem', exact=True).click()
    home_from_checklist = vertical_scroll_state(page)
    record('Checklist return preserves the Home flow offset',
           home_from_checklist is not None and home_checklist_origin is not None
           and abs(float(home_from_checklist['top']) - float(home_checklist_origin['top'])) <= 1,
           {'before': home_checklist_origin, 'after': home_from_checklist})
    page.get_by_test_id('home-open-checklist').click()
    expect(page.get_by_test_id('daily-checklist-screen')).to_be_visible()
    page.wait_for_timeout(500)
    checklist_after = vertical_scroll_state(page)
    record('Home → Checklist restores the third independent route offset',
           checklist_before is not None and checklist_after is not None
           and abs(float(checklist_after['top']) - float(checklist_before['top'])) <= 1,
           {'before': checklist_before, 'after': checklist_after})
    page.get_by_role('button', name='Tillbaka till Hem', exact=True).click()
    # Logg now owns its own preserved flow; Training is the non-preserved main route.
    page.get_by_role('tab', name='Träning', exact=True).click()
    expect(page.get_by_role('heading', name='Träning', exact=True)).to_be_visible()
    expect(page.get_by_role('tablist', name='Huvudmeny').get_by_role('tab', name='Träning', exact=True)).to_have_attribute('aria-selected', 'true')
    page.get_by_role('tab', name='Hem', exact=True).click()
    flow_exit_home = vertical_scroll_state(page)
    record('Leaving the Home child flow for non-preserved Training clears the old Home scroll offset',
           flow_exit_home is None or float(flow_exit_home['top']) <= 1,
           {'after_flow_exit': flow_exit_home})

    page.get_by_role('button', name='Visa utveckling för Luna', exact=True).click()
    set_vertical_scroll(page, 142)
    changed_scopes: list[dict[str, object]] = []
    for dimension in ('account', 'account-generation', 'dog-id', 'breed', 'exact-birth-date', 'derived-age', 'review-public'):
        page.evaluate('(dimension) => window.__homePanelsChangeScrollScope?.(dimension)', dimension)
        page.wait_for_timeout(120)
        state = vertical_scroll_state(page)
        changed_scopes.append({'dimension': dimension, 'state': state})
        set_vertical_scroll(page, 142)
    record('Account, dog, breed, exact DOB, age and review-scope changes clear route offsets before reuse',
           all(item['state'] is not None and float(item['state']['top']) <= 1 for item in changed_scopes),
           {'scopes': changed_scopes})
    page.screenshot(path=str(OUT / 'development-short-viewport-375.png'), full_page=True)

    page.goto(home_url(), wait_until='networkidle')
    page.get_by_role('button', name='Visa utveckling för Luna', exact=True).click()
    page.evaluate("""() => {
      const root = document.querySelector('[data-testid="development-screen"]');
      if (!root) return;
      root.querySelectorAll('*').forEach((element) => {
        const style = getComputedStyle(element);
        const size = parseFloat(style.fontSize);
        const line = parseFloat(style.lineHeight);
        if (Number.isFinite(size)) element.style.fontSize = `${size * 1.4}px`;
        if (Number.isFinite(line)) element.style.lineHeight = `${line * 1.4}px`;
      });
    }""")
    text_fit = page.evaluate("""() => {
      const root = document.querySelector('[data-testid="development-screen"]');
      const heroRight = root?.querySelector('[data-testid="development-hero"]')?.getBoundingClientRect().right ?? 0;
      const range = [...(root?.querySelectorAll('*') ?? [])].find((element) => element.textContent?.trim() === '6–24 mån');
      const rangeRight = range?.getBoundingClientRect().right ?? Infinity;
      const agePill = root?.querySelector('[data-testid="development-age-pill"]');
      const ageText = [...(agePill?.querySelectorAll('*') ?? [])].find((element) =>
        element.childElementCount === 0 && element.textContent?.trim() === '11 veckor · Valp');
      const ageTextBox = ageText?.getBoundingClientRect();
      return { no_document_overflow: document.documentElement.scrollWidth <= innerWidth,
        phase_range_within_screen: rangeRight <= heroRight + 1, range_right: rangeRight, hero_right: heroRight,
        age_label_single_line: Boolean(ageTextBox && ageTextBox.height <= 24), age_label_height: ageTextBox?.height ?? null };
    }""")
    record('Development phase ranges and age pill remain readable with the 140% text layout proxy',
           text_fit['no_document_overflow'] and text_fit['phase_range_within_screen'] and text_fit['age_label_single_line'],
           text_fit)
    page.screenshot(path=str(OUT / 'development-text-140-375.png'), full_page=True)
    large_text_target = page.get_by_role('button', name='Öppna: Så bygger ni lugna rutiner', exact=True)
    large_text_target.scroll_into_view_if_needed()
    target_box = large_text_target.bounding_box()
    bottom_nav = page.get_by_role('tablist', name='Huvudmeny').bounding_box()
    record('Development remains scrollable at 140% with content above the bottom menu',
           target_box is not None and bottom_nav is not None and target_box['y'] >= 0
           and target_box['y'] + target_box['height'] <= bottom_nav['y'],
           {'content': target_box, 'bottom_nav': bottom_nav})
    page.screenshot(path=str(OUT / 'development-text-140-bottom-375.png'))
    page.close()



def verify_development_states(browser) -> None:
    for state in ('loading', 'error'):
        page = browser.new_page(viewport={'width': 375, 'height': 844 + 0})
        page.goto(development_url(guides_state=state), wait_until='networkidle')
        if state == 'loading':
            expect(page.get_by_role('progressbar', name='Laddar innehåll')).to_have_count(2)
        else:
            expect(page.get_by_text('Rekommendationerna kunde inte hämtas just nu.', exact=True)).to_be_visible()
            retry = page.get_by_role('button', name='Hämta rekommenderad läsning igen', exact=True)
            expect(retry).to_be_visible()
            page.screenshot(path=str(OUT / 'development-guides-error-375.png'), full_page=True)
            retry.click()
            record('Development guide retry invokes the supplied retry action',
                   page.evaluate('window.__developmentGuideRetryCalls === 1'))
        page.screenshot(path=str(OUT / f'development-guides-{state}-375.png'), full_page=True)
        page.close()
        record(f'Development guide {state} state renders distinctly', True)

    for scenario in ('missing', 'invalid', 'future'):
        page = browser.new_page(viewport={'width': 375, 'height': 844 + 0})
        page.goto(development_url(age_scenario=scenario), wait_until='networkidle')
        expect(page.get_by_text('Ålder visas när ett giltigt födelsedatum finns.', exact=True)).to_be_visible()
        expect(page.get_by_test_id('development-age-pill')).to_have_count(0)
        expect(page.get_by_test_id('development-age-timeline')).to_have_count(0)
        expect(page.get_by_role('tab', name='Utifrån ålder', exact=True)).to_have_count(0)
        page.screenshot(path=str(OUT / f'development-age-{scenario}-375.png'), full_page=True)
        page.close()
        record(f'Development {scenario} birth date uses the neutral unknown-age state', True)


def verify_development_progress(browser) -> None:
    progress_lengths: dict[str, float] = {}
    for width in (375, 430):
        for scenario in ('early', 'normal', 'midpoint', 'late'):
            page = browser.new_page(viewport={'width': width, 'height': 844})
            page.goto(development_url(age_scenario=scenario), wait_until='networkidle')
            progress = page.get_by_test_id('development-age-progress')
            track = page.get_by_test_id('development-age-timeline-track')
            marker = page.get_by_test_id('development-age-marker')
            expect(progress).to_be_visible()
            expect(track).to_be_visible()
            progress_attributes = progress.evaluate("element => ({ width: parseFloat(element.style.width), background: getComputedStyle(element).backgroundColor })")
            track_attributes = track.evaluate("element => ({ background: getComputedStyle(element).backgroundColor, width: element.getBoundingClientRect().width })")
            progress_box = progress.bounding_box()
            track_box = track.bounding_box()
            marker_box = marker.bounding_box()
            marker_center_x = marker_box['x'] + marker_box['width'] / 2 if marker_box else None
            progress_endpoint_x = progress_box['x'] + progress_box['width'] if progress_box else None
            marker_error = abs(progress_endpoint_x - marker_center_x) if marker_center_x is not None and progress_endpoint_x is not None else None
            record(f'{scenario} age renders a straight green progress line over a neutral track at {width}px',
                   progress_attributes['background'] == 'rgb(33, 116, 72)'
                   and track_attributes['background'] == 'rgb(83, 98, 87)'
                   and progress_box is not None and track_box is not None
                   and progress_box['y'] == track_box['y'] and marker_error is not None and marker_error < 2,
                   {'progress': progress_attributes, 'track': track_attributes, 'progress_box': progress_box,
                    'marker_box': marker_box, 'endpoint_error_pt': marker_error})
            if width == 375:
                progress_lengths[scenario] = float(progress_box['width']) if progress_box else 0
            page.screenshot(path=str(OUT / f'development-progress-{scenario}-{width}.png'), full_page=True)
            if scenario in ('normal', 'late'):
                age_label = page.get_by_test_id('development-age-pill')
                age_label_box = age_label.bounding_box()
                record(f'Age label remains a 44pt control at {width}px',
                       age_label_box is not None and age_label_box['width'] >= 44 and age_label_box['height'] >= 44,
                       {'box': age_label_box})
                age_label.click()
                expect(page.get_by_test_id('development-age-progress')).to_be_visible()
                marker = page.get_by_test_id('development-age-marker-toggle')
                marker_box = marker.bounding_box()
                area_box = page.get_by_test_id('development-age-timeline').bounding_box()
                record(f'{scenario} age marker stays inside its timeline with a 44pt touch target at {width}px',
                       marker_box is not None and area_box is not None and marker_box['width'] >= 44
                       and marker_box['height'] >= 44 and marker_box['x'] >= area_box['x'] - 1
                       and marker_box['x'] + marker_box['width'] <= area_box['x'] + area_box['width'] + 1,
                       {'marker': marker_box, 'timeline': area_box})
                marker.click()
                expect(page.get_by_test_id('development-age-pill')).to_be_visible()
                record(f'{scenario} age progress remains visible when the age label is hidden and restored at {width}px', True)
            page.close()

    record('Age progress length increases monotonically from early puppy to late adolescence',
           0 < progress_lengths['early'] < progress_lengths['normal'] < progress_lengths['midpoint'] < progress_lengths['late'],
           {'lengths': progress_lengths})

    for width in (375, 430):
        for scenario in ('adult', 'missing', 'invalid', 'future'):
            page = browser.new_page(viewport={'width': width, 'height': 844})
            page.goto(development_url(age_scenario=scenario), wait_until='networkidle')
            expect(page.get_by_test_id('development-age-progress')).to_have_count(0)
            expect(page.get_by_test_id('development-age-timeline-track')).to_have_count(0)
            if scenario == 'adult':
                expect(page.get_by_test_id('development-age-label')).to_have_count(1)
                expect(page.get_by_test_id('development-age-label')).to_contain_text('Vuxen')
                expect(page.get_by_text('2 år', exact=True)).to_have_count(0)
            else:
                expect(page.get_by_test_id('development-age-label')).to_have_count(0)
            page.screenshot(path=str(OUT / f'development-age-{scenario}-{width}.png'), full_page=True)
            page.close()
            record(f'{scenario} age state does not show an inapplicable age timeline at {width}px', True)

    for width in (375, 430):
        page = browser.new_page(viewport={'width': width, 'height': 844})
        page.goto(development_url(dog_name='Doos'), wait_until='networkidle')
        expect(page.get_by_role('button', name='Tillbaka till Hem', exact=True)).to_be_visible()
        expect(page.get_by_text('Doos utveckling', exact=True)).to_be_visible()
        page.screenshot(path=str(OUT / f'development-doos-title-{width}.png'), full_page=True)
        page.close()
        record(f'Dog name ending in s renders without a duplicated genitive s at {width}px', True)

    for width in (375, 430):
        page = browser.new_page(viewport={'width': width, 'height': 844})
        page.goto(home_url(age_scenario='midpoint'), wait_until='networkidle')
        phase_button = page.get_by_test_id('home-development-phase')
        expect(phase_button).to_be_visible()
        expect(phase_button).to_have_attribute('aria-label', 'Visa utveckling för Luna')
        expect(phase_button).to_have_attribute('aria-description', re.compile('Ungefärlig fas: unghund'))
        expect(phase_button.get_by_text('Unghund', exact=True)).to_be_visible()
        button_box = phase_button.bounding_box()
        portrait_box = page.get_by_test_id('home-dog-portrait').bounding_box()
        button_style = phase_button.evaluate("element => { const label = getComputedStyle(element.querySelector('[dir=auto]')); return { labelColor: label.color, labelWeight: label.fontWeight }; }")
        portrait_clearance = button_box is not None and portrait_box is not None and button_box['x'] + button_box['width'] <= portrait_box['x']
        record(f'Home phase action reads as a button and clears the portrait at {width}px',
               button_box is not None and button_box['height'] >= 44 and portrait_clearance
               and button_style['labelColor'] == 'rgb(33, 116, 72)'
               and button_style['labelWeight'] == '700'
               and page.evaluate('document.documentElement.scrollWidth <= innerWidth'),
               {'button': button_box, 'portrait': portrait_box, 'clear': portrait_clearance, 'style': button_style})
        page.screenshot(path=str(OUT / f'home-development-phase-midpoint-{width}.png'), full_page=True)
        if width == 375:
            page.evaluate("""() => {
              const root = document.querySelector('[data-testid="home-development-phase"]');
              root?.querySelectorAll('*').forEach((element) => {
                const style = getComputedStyle(element);
                const size = parseFloat(style.fontSize);
                const line = parseFloat(style.lineHeight);
                if (Number.isFinite(size)) element.style.fontSize = `${size * 1.4}px`;
                if (Number.isFinite(line)) element.style.lineHeight = `${line * 1.4}px`;
              });
            }""")
            scaled_button = phase_button.bounding_box()
            portrait_box = page.get_by_test_id('home-dog-portrait').bounding_box()
            scaled_clearance = scaled_button is not None and portrait_box is not None and scaled_button['x'] + scaled_button['width'] <= portrait_box['x']
            record('Home phase action wraps without portrait overlap at the 140% text proxy',
                   scaled_clearance and page.evaluate('document.documentElement.scrollWidth <= innerWidth'),
                   {'button': scaled_button, 'portrait': portrait_box, 'clear': scaled_clearance})
            page.screenshot(path=str(OUT / 'home-development-phase-midpoint-text-140-375.png'), full_page=True)
        phase_button.click()
        expect(page.get_by_test_id('development-screen')).to_be_visible()
        expect(page.get_by_text('Lunas utveckling', exact=True)).to_be_visible()
        page.close()
        record(f'Home phase action opens the existing Development route at {width}px', True)

def verify_insights_views(browser) -> None:
    for width in (375, 430):
        page = browser.new_page(viewport={'width': width, 'height': 844 + 0})
        page_errors: list[str] = []
        page.on('pageerror', lambda error: page_errors.append(str(error)))
        page.goto(profile_url(), wait_until='networkidle')
        entry = page.get_by_role('button', name='Insikter', exact=True)
        expect(entry).to_be_visible()
        expect(entry).to_be_enabled()
        page.screenshot(path=str(OUT / f'profile-insights-entry-{width}.png'), full_page=True)

        # The actual edit form owns this action. A dirty profile draft keeps it visible but blocks navigation.
        name = page.get_by_role('textbox', name='Hundens namn', exact=True)
        name.fill('Luna prov')
        expect(entry).to_be_disabled()
        expect(page.get_by_text('Spara eller ändra tillbaka profiluppgifterna för att öppna Insikter.', exact=True)).to_be_visible()
        name.fill('Luna')
        expect(entry).to_be_enabled()
        entry.click()
        expect(page.get_by_role('tablist', name='Loggvy')).to_be_visible()
        expect(page.get_by_role('tab', name='Översikt', exact=True)).to_have_attribute('aria-selected', 'true')
        return_button = page.get_by_role('button', name='Tillbaka till Hundprofil', exact=True)
        expect(return_button).to_be_visible()
        expect(page.get_by_text('Registreringar över tid med Luna.', exact=True)).to_be_visible()
        if REVIEW:
            expect(page.get_by_text('Kiss ·', exact=False)).to_be_visible()
            expect(page.get_by_text('Bajs ·', exact=False)).to_be_visible()
        else:
            expect(page.get_by_text('Inga kiss-, bajs- eller olycksmarkeringar i perioden.', exact=True)).to_be_visible()
        page.screenshot(path=str(OUT / f'insights-week-profile-{width}.png'), full_page=True)

        page.get_by_role('tab', name='Månad', exact=True).click()
        expect(page.get_by_role('tab', name='Månad', exact=True)).to_have_attribute('aria-selected', 'true')
        page.screenshot(path=str(OUT / f'insights-month-profile-{width}.png'), full_page=True)
        page.get_by_role('tab', name='Sedan första loggen', exact=True).click()
        expect(page.get_by_role('tab', name='Sedan första loggen', exact=True)).to_have_attribute('aria-selected', 'true')
        if REVIEW:
            latest_marker = page.get_by_text('Pågår', exact=True).first
            expect(latest_marker).to_be_visible()
            record(f'All-history timeline opens at its current month at {width}px', True)
            other_marker = page.get_by_text('Andra', exact=True)
            other_marker.scroll_into_view_if_needed()
            expect(other_marker).to_be_visible()
            page.screenshot(path=str(OUT / f'insights-history-sparse-{width}.png'), full_page=True)
            gap_count = page.locator('[aria-label*="månader utan registreringar"]').count()
            record(f'Sparse history explains each omitted month interval at {width}px', gap_count > 0, {'accessible_gap_columns': gap_count})
            expect(page.get_by_text('Från första registreringen', exact=False)).to_be_visible()
        else:
            expect(page.get_by_text('Du har inga registreringar ännu', exact=True)).to_be_visible()
            log_button = page.get_by_role('button', name='Logga', exact=True)
            expect(log_button).to_be_visible()
            log_button.click()
            expect(page.get_by_role('tab', name='Idag', exact=True)).to_have_attribute('aria-selected', 'true')
            expect(page.get_by_role('button', name='Tillbaka till Hundprofil', exact=True)).to_be_visible()
            page.get_by_role('tab', name='Översikt', exact=True).click()
        page.screenshot(path=str(OUT / f'insights-history-profile-{width}.png'), full_page=True)

        # Idag keeps the profile return action until the main Logg tab is explicitly selected.
        page.get_by_role('tab', name='Idag', exact=True).click()
        expect(page.get_by_role('button', name='Tillbaka till Hundprofil', exact=True)).to_be_visible()
        page.get_by_role('tab', name='Översikt', exact=True).click()
        page.get_by_role('button', name='Tillbaka till Hundprofil', exact=True).click()
        expect(page.get_by_role('button', name='Insikter', exact=True)).to_be_visible()
        page.get_by_role('button', name='Insikter', exact=True).click()
        page.get_by_role('tab', name='Logg', exact=True).click()
        expect(page.get_by_role('tab', name='Idag', exact=True)).to_have_attribute('aria-selected', 'true')
        expect(page.get_by_role('button', name='Tillbaka till Hundprofil', exact=True)).to_have_count(0)
        record(f'Profile-origin return can be explicitly cleared from the selected Logg tab at {width}px', True)
        record(f'Profile entry, draft gate, shared overview periods and scoped return work at {width}px', not page_errors,
               {'page_errors': page_errors})
        page.close()

    # Distinct loading/error/empty copy and an actionable retry, using the same production LogScreen.
    page = browser.new_page(viewport={'width': 375, 'height': 844 + 0})
    page.goto(insights_url(state='loading'), wait_until='networkidle')
    expect(page.get_by_text('Hämtar registreringar…', exact=True)).to_be_visible()
    page.screenshot(path=str(OUT / 'insights-loading-375.png'), full_page=True)
    page.close()

    page = browser.new_page(viewport={'width': 375, 'height': 844 + 0})
    page.goto(insights_url(state='error'), wait_until='networkidle')
    expect(page.get_by_text('Insikterna kunde inte hämtas', exact=True)).to_be_visible()
    retry = page.get_by_role('button', name='Försök igen', exact=True)
    expect(retry).to_be_visible()
    retry.click()
    record('Insights error state offers the supplied retry action', page.evaluate('window.__insightsRefreshCalls === 1'))
    page.screenshot(path=str(OUT / 'insights-error-375.png'), full_page=True)
    page.close()

    # 375×667 and a 140% web text proxy check the chart/footer fit and scroll path.
    page = browser.new_page(viewport={'width': 375, 'height': 667 + 0})
    page.goto(insights_url(), wait_until='networkidle')
    page.get_by_text('Sömnmarkeringar', exact=True).scroll_into_view_if_needed()
    chart_title = page.get_by_text('Sömnmarkeringar', exact=True).bounding_box()
    bottom_nav = page.get_by_role('tablist', name='Huvudmeny').bounding_box()
    record('Insights remains scrollable above the fixed menu at 375×667',
           chart_title is not None and bottom_nav is not None and chart_title['y'] + chart_title['height'] <= bottom_nav['y'],
           {'chart_title': chart_title, 'bottom_nav': bottom_nav})
    page.screenshot(path=str(OUT / 'insights-short-viewport-375.png'), full_page=True)
    page.evaluate("""() => document.querySelectorAll('[dir="auto"]').forEach((element) => {
      const style = getComputedStyle(element);
      element.style.fontSize = `${parseFloat(style.fontSize) * 1.4}px`;
      element.style.lineHeight = `${parseFloat(style.lineHeight) * 1.4}px`;
    })""")
    page.get_by_text('Sömnmarkeringar', exact=True).scroll_into_view_if_needed()
    large_text_fits = page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    record('Insights has no horizontal page overflow with the 140% text layout proxy', large_text_fits)
    page.screenshot(path=str(OUT / 'insights-text-140-375.png'), full_page=True)
    page.close()


def verify_breed_picker(browser) -> None:
    page = browser.new_page(viewport={'width': 375, 'height': 844 + 0})
    page_errors: list[str] = []
    page.on('pageerror', lambda error: page_errors.append(str(error)))
    page.goto(profile_url(breed_count=24), wait_until='networkidle')
    trigger = page.get_by_test_id('breed-picker-trigger')
    expect(trigger).to_be_visible()
    expect(trigger).to_have_accessible_name('Ras: Golden retriever')
    name = page.get_by_role('textbox', name='Hundens namn', exact=True)
    name.fill('Luna utkast')
    page.screenshot(path=str(OUT / 'breed-picker-profile-collapsed-375.png'), full_page=True)

    trigger.click()
    expect(page.get_by_text('Välj ras', exact=True)).to_be_visible()
    expect(page.get_by_test_id('breed-option-golden')).to_have_attribute('aria-checked', 'true')
    expect(page.get_by_test_id('breed-option-beagle')).to_have_attribute('aria-checked', 'false')
    record('The open edit picker exposes selected and unselected radio states', True)
    page.get_by_role('button', name='Stäng', exact=True).last.click()
    expect(trigger).to_have_accessible_name('Ras: Golden retriever')
    record('Closing the picker without choosing keeps the previous breed', True)

    trigger.click()
    search = page.get_by_role('textbox', name='Sök hundras', exact=True)
    expect(search).to_be_visible()
    search.fill('bOxEr')
    match = page.get_by_test_id('breed-option-synthetic-12')
    expect(match).to_be_visible()
    rendered_options = page.locator('[data-testid^="breed-option-"]').count()
    calls_after_typing = page.evaluate('window.__breedFetchCalls')
    record('Breed search filters the fetched options case-insensitively with no request per keystroke',
           rendered_options == 1 and calls_after_typing == 1,
           {'rendered_options': rendered_options, 'fetch_calls': calls_after_typing})
    page.screenshot(path=str(OUT / 'breed-picker-filtered-375.png'), full_page=True)

    page.get_by_role('button', name='Rensa sökning', exact=True).click()
    list_view = page.get_by_test_id('breed-options-list')
    list_metrics = list_view.evaluate("""element => ({
      clientHeight: element.clientHeight,
      scrollHeight: element.scrollHeight,
      overflowY: getComputedStyle(element).overflowY
    })""")
    record('Breed picker owns one scrollable list for the 24-option fixture',
           list_metrics['scrollHeight'] > list_metrics['clientHeight'] and list_metrics['overflowY'] in ('auto', 'scroll'),
           list_metrics)
    list_view.evaluate("""element => {
      element.scrollTop = element.scrollHeight;
      element.dispatchEvent(new Event('scroll', { bubbles: true }));
    }""")
    expect(page.get_by_test_id('breed-option-synthetic-20')).to_be_visible()

    search.fill('rasnamn-som-inte-finns')
    expect(page.get_by_text('Ingen ras hittades', exact=True)).to_be_visible()
    unknown_action = page.get_by_role('button', name='Välj Okänd ras', exact=True)
    expect(unknown_action).to_be_visible()
    unknown_box = unknown_action.bounding_box()
    record('No-match state offers the real Okänd ras action with a 44pt target',
           unknown_box is not None and unknown_box['width'] >= 44 and unknown_box['height'] >= 44,
           {'box': unknown_box})
    page.screenshot(path=str(OUT / 'breed-picker-no-match-375.png'), full_page=True)
    unknown_action.click()
    expect(page.get_by_text('Välj ras', exact=True)).to_have_count(0)
    expect(trigger).to_have_accessible_name('Ras: Okänd ras')
    expect(name).to_have_value('Luna utkast')
    record('Selecting Okänd ras closes the sheet and preserves other profile fields',
           page.evaluate('window.__breedFetchCalls === 1') and not page_errors,
           {'fetch_calls': page.evaluate('window.__breedFetchCalls'), 'page_errors': page_errors})
    page.close()

    page = browser.new_page(viewport={'width': 375, 'height': 667 + 0})
    page.goto(profile_url(breed_count=24), wait_until='networkidle')
    page.get_by_test_id('breed-picker-trigger').click()
    search = page.get_by_role('textbox', name='Sök hundras', exact=True)
    search.fill('Nova Scotia')
    long_row = page.get_by_test_id('breed-option-long-label')
    expect(long_row).to_be_visible()
    long_row_box = long_row.bounding_box()
    record('Long breed names stay fully selectable on a short screen',
           long_row_box is not None and long_row_box['height'] >= 43.99
           and page.evaluate('document.documentElement.scrollWidth <= innerWidth'),
           {'row': long_row_box})
    page.screenshot(path=str(OUT / 'breed-picker-long-label-375x667.png'), full_page=True)
    page.evaluate("""() => document.querySelectorAll('[dir="auto"]').forEach(element => {
      const style = getComputedStyle(element);
      element.style.fontSize = `${parseFloat(style.fontSize) * 1.4}px`;
      element.style.lineHeight = `${parseFloat(style.lineHeight) * 1.4}px`;
    })""")
    search.scroll_into_view_if_needed()
    large_text_fits = page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    record('Search and long breed row have no horizontal overflow with the 140% text proxy', large_text_fits)
    page.screenshot(path=str(OUT / 'breed-picker-text-140-375x667.png'), full_page=True)
    page.close()

    page = browser.new_page(viewport={'width': 430, 'height': 844 + 0})
    page.goto(profile_url(breed_count=40), wait_until='networkidle')
    trigger = page.get_by_test_id('breed-picker-trigger')
    trigger.click()
    search = page.get_by_role('textbox', name='Sök hundras', exact=True)
    input_box = search.bounding_box()
    page.screenshot(path=str(OUT / 'breed-picker-open-40-430.png'), full_page=True)
    record('Search control remains a full-size target with 40 options at 430pt',
           input_box is not None and input_box['height'] >= 44,
           {'box': input_box})
    page.close()

    page = browser.new_page(viewport={'width': 375, 'height': 844 + 0})
    page.goto(profile_url(breed_count=1, breed_scenario='legacy'), wait_until='networkidle')
    trigger = page.get_by_test_id('breed-picker-trigger')
    expect(trigger).to_have_accessible_name('Ras: Ras saknas i listan')
    expect(page.get_by_text('retired-test-breed', exact=True)).to_have_count(0)
    page.get_by_role('textbox', name='Hundens namn', exact=True).fill('Luna bevarad ras')
    page.get_by_role('button', name='Spara profil', exact=True).click()
    page.wait_for_function('window.__profileSaveCalls === 1')
    legacy_save_id = page.evaluate('window.__profileSavedBreedId')
    record('Saving other profile fields keeps an unchanged missing legacy breed ID', legacy_save_id == 'retired-test-breed',
           {'saved_breed_id': legacy_save_id})

    trigger.click()
    search = page.get_by_role('textbox', name='Sök hundras', exact=True)
    search.fill('ingen-sådan-ras')
    expect(page.get_by_text('Ingen ras hittades', exact=True)).to_be_visible()
    expect(page.get_by_role('button', name='Välj Okänd ras', exact=True)).to_have_count(0)
    page.screenshot(path=str(OUT / 'breed-picker-legacy-no-unknown-option-375.png'), full_page=True)
    record('Missing catalog row does not synthesize an Okänd ras option', True)
    page.close()

    page = browser.new_page(viewport={'width': 375, 'height': 844 + 0})
    page.goto(profile_create_url(), wait_until='networkidle')
    if REVIEW:
        expect(page.get_by_text('Granskningsdata', exact=True)).to_have_count(0)
    trigger = page.get_by_test_id('breed-picker-trigger')
    expect(trigger).to_have_accessible_name('Ras: Välj ras')
    page.screenshot(path=str(OUT / 'breed-picker-create-collapsed-375.png'), full_page=True)
    trigger.click()
    expect(page.locator('[data-testid^="breed-option-"][aria-checked="true"]')).to_have_count(0)
    page.get_by_role('button', name='Stäng', exact=True).last.click()
    expect(trigger).to_have_accessible_name('Ras: Välj ras')
    trigger.click()
    page.get_by_test_id('breed-option-synthetic-03').click()
    expect(page.get_by_text('Välj ras', exact=True)).to_have_count(0)
    expect(trigger).to_have_accessible_name('Ras: Alaskan malamute')
    expect(page.get_by_role('textbox', name='Hundens namn', exact=True)).to_have_value('')
    page.screenshot(path=str(OUT / 'breed-picker-create-selected-375.png'), full_page=True)
    record('Create flow starts with no preselected breed, keeps empty state on cancel and stores the chosen option',
           page.evaluate('window.__breedFetchCalls === 1'))
    page.close()

    page = browser.new_page(viewport={'width': 375, 'height': 844 + 0})
    page.goto(profile_create_url(breed_count=24, breed_scenario='retry'), wait_until='networkidle')
    expect(page.get_by_text('Raslistan kunde inte hämtas. Kontrollera anslutningen och försök igen.', exact=True)).to_be_visible()
    page.get_by_role('button', name='Hämta raslistan igen', exact=True).click()
    page.wait_for_function('window.__breedFetchCalls === 2')
    expect(page.get_by_test_id('breed-picker-trigger')).to_be_visible()
    record('Create flow recovers from a breed-fetch error using one explicit retry',
           page.evaluate('window.__breedFetchCalls === 2'))
    page.screenshot(path=str(OUT / 'breed-picker-retry-success-375.png'), full_page=True)
    page.close()


def verify_profile_density(browser) -> None:
    for width, height in ((375, 667), (375, 844), (430, 844)):
        page = browser.new_page(viewport={'width': width, 'height': height + 0})
        page_errors: list[str] = []
        page.on('pageerror', lambda error: page_errors.append(str(error)))
        page.goto(BASE + '/?screen=profile-create', wait_until='networkidle')
        expect(page.get_by_role('heading', name='Hundens profil', exact=True)).to_be_visible()
        name = page.get_by_role('textbox', name='Hundens namn', exact=True)
        breed = page.get_by_test_id('breed-picker-trigger')
        birth_date = page.get_by_role('textbox', name='Födelsedatum, år-månad-dag', exact=True)
        expect(name).to_be_visible()
        expect(breed).to_be_visible()
        expect(birth_date).to_be_visible()
        create_heading = page.get_by_role('heading', name='Hundens uppgifter', exact=True).bounding_box()
        name_box = name.bounding_box()
        kennel_entry = page.get_by_text('Kennelkod', exact=False).first.bounding_box()
        record(f'Profile create presents essential fields before optional kennel details at {width}×{height}',
               create_heading is not None and name_box is not None and kennel_entry is not None
               and create_heading['y'] < name_box['y'] < kennel_entry['y']
               and page.evaluate('document.documentElement.scrollWidth <= innerWidth') and not page_errors,
               {'heading': create_heading, 'name': name_box, 'kennel': kennel_entry, 'page_errors': page_errors})
        expect(page.get_by_text('Valfritt', exact=True)).to_be_visible()
        if REVIEW:
            expect(page.get_by_text('Granskningsdata', exact=True)).to_have_count(0)
        page.screenshot(path=str(OUT / f'profile-create-{width}x{height}.png'), full_page=True)
        page.close()

    page = browser.new_page(viewport={'width': 375, 'height': 667 + 0})
    page_errors = []
    page.on('pageerror', lambda error: page_errors.append(str(error)))
    page.goto(profile_url(), wait_until='networkidle')
    active_dog = page.get_by_role('button', name='Byt hund. Aktiv hund: Luna', exact=True)
    form_heading = page.get_by_role('heading', name='Hundens uppgifter', exact=True)
    expect(active_dog).to_be_visible()
    expect(form_heading).to_be_visible()
    dog_y = active_dog.bounding_box()['y']
    form_y = form_heading.bounding_box()['y']
    name = page.get_by_role('textbox', name='Hundens namn', exact=True)
    name.fill('Luna utkast')
    page.wait_for_function('window.__profileExitSnapshot?.profileDirty === true')
    page.screenshot(path=str(OUT / 'profile-edit-375x667.png'), full_page=True)
    record('Edit profile shows a compact active dog before the main form and reports dirtiness',
           dog_y < form_y and not page_errors,
           {'active_dog_y': dog_y, 'form_y': form_y, 'page_errors': page_errors})

    active_dog.click()
    expect(page.get_by_role('heading', name='Välj hund', exact=True)).to_be_visible()
    milo = page.get_by_role('radio', name='Milo', exact=False)
    expect(milo).to_be_visible()
    expect(page.get_by_role('button', name='Lägg till hund', exact=True)).to_be_visible()
    milo.click()
    record('The profile reuses the shared dog switcher',
           page.evaluate("window.__profileDogSwitchTarget === '00000000-0000-4000-8000-000000000022'")
           and page.evaluate('window.__profileAddDogCalls ?? 0') == 0)
    page.get_by_role('button', name='Stäng', exact=True).last.click()

    page.get_by_role('button', name='Om hundens profil', exact=True).click()
    expect(page.get_by_role('heading', name='Om hundens profil', exact=True)).to_be_visible()
    page.get_by_role('button', name='Stäng information', exact=True).click()
    record('Profile help is available through one compact information entry', not page_errors, {'page_errors': page_errors})
    page.evaluate("""() => document.querySelectorAll('[dir="auto"]').forEach((element) => {
      const style = getComputedStyle(element);
      element.style.fontSize = (parseFloat(style.fontSize) * 1.4) + 'px';
      element.style.lineHeight = (parseFloat(style.lineHeight) * 1.4) + 'px';
    })""")
    record('Profile edit has no horizontal overflow with the 140% text proxy', page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
    page.screenshot(path=str(OUT / 'profile-edit-text-140-375x667.png'), full_page=True)
    page.close()

    page = browser.new_page(viewport={'width': 375, 'height': 844 + 0})
    page.goto(BASE + '/?screen=profile&profileAttribution=connected', wait_until='networkidle')
    expect(page.get_by_text('Kopplad till Solgläntans kennel', exact=True)).to_be_visible()
    expect(page.get_by_role('textbox', name='Kennelkod, valfri', exact=True)).to_have_count(0)
    page.get_by_text('Kopplad till Solgläntans kennel', exact=True).click()
    expect(page.get_by_role('textbox', name='Kennelkod, valfri', exact=True)).to_be_visible()
    expect(page.get_by_text('Koppla en kennel om du vill. Det påverkar inte hundprofilen.', exact=True)).to_be_visible()
    record('A saved kennel connection stays collapsed until the owner opens it explicitly', True)
    page.screenshot(path=str(OUT / 'profile-kennel-expanded-375x844.png'), full_page=True)
    page.close()

    page = browser.new_page(viewport={'width': 375, 'height': 844 + 0})
    page.goto(BASE + '/?screen=profile&profileAttribution=error', wait_until='networkidle')
    expect(page.get_by_text('Kennelkopplingen kunde inte hämtas. Du kan försöka igen utan att ändra hundprofilen.', exact=True)).to_be_visible()
    expect(page.get_by_role('button', name='Försök hämta kennelkopplingen igen', exact=True)).to_be_visible()
    record('Kennel load errors expand the section and retain their retry action', True)
    page.screenshot(path=str(OUT / 'profile-kennel-error-375x844.png'), full_page=True)
    page.close()


def verify_dog_profile_deletion(browser) -> None:
    for width in (375, 430):
        page = browser.new_page(viewport={'width': width, 'height': 844})
        page.goto(profile_delete_url(), wait_until='networkidle')
        action = page.get_by_role('button', name='Radera hundprofilen för Luna', exact=True)
        expect(action).to_be_visible()
        page.screenshot(path=str(OUT / f'dog-profile-delete-profile-{width}x844.png'), full_page=True)
        action.click()
        expect(page.get_by_role('heading', name='Radera Luna?', exact=True)).to_be_visible()
        expect(page.get_by_text('Övriga hundprofiler och Tassla-kontot finns kvar.', exact=False)).to_be_visible()
        expect(page.get_by_text('Det går inte att ångra.', exact=False)).to_be_visible()
        if width == 375:
            page.screenshot(path=str(OUT / 'dog-profile-delete-confirm-375x844.png'), animations='disabled')
        page.get_by_role('button', name='Behåll hundprofilen', exact=True).click()
        expect(page.get_by_role('heading', name='Radera Luna?', exact=True)).to_have_count(0)
        record(f'Dog deletion at {width} pt has a named, dog-only confirmation and a clear cancel path',
               page.evaluate('window.__dogDeleteCalls ?? 0') == 0)

        action.click()
        page.get_by_role('button', name='Radera hundprofilen', exact=True).click()
        expect(page.get_by_text('Vi kunde inte bekräfta om hundprofilen raderades. Kontrollera statusen innan du försöker igen.', exact=True)).to_be_visible()
        status_check = page.get_by_role('button', name='Kontrollera om hundprofilen har raderats', exact=True)
        expect(status_check).to_be_visible()
        expect(action).to_be_disabled()
        record(f'Dog deletion at {width} pt reports an unknown result without repeating the delete',
               page.evaluate('window.__dogDeleteCalls ?? 0') == 1 and page.evaluate('window.__dogDeletionReadbackCalls ?? 0') == 0)
        if width == 375:
            status_check.scroll_into_view_if_needed()
            page.screenshot(path=str(OUT / 'dog-profile-delete-unknown-375x844.png'), full_page=True, animations='disabled')
            unknown_check_box = status_check.bounding_box()
            footer_box = page.get_by_text('Mer', exact=True).bounding_box()
            record('Unknown-state status check is scrolled above the fixed bottom navigation',
                   unknown_check_box is not None and footer_box is not None
                   and unknown_check_box['y'] + unknown_check_box['height'] <= footer_box['y'],
                   {'status_check': unknown_check_box, 'bottom_navigation': footer_box})
        page.get_by_role('button', name='Kontrollera om hundprofilen har raderats', exact=True).click()
        expect(page.get_by_text('Hundprofilen finns kvar. Ingen radering är bekräftad.', exact=False)).to_be_visible()
        expect(action).to_be_enabled()
        record(f'Dog deletion at {width} pt provides a separate owner-list status readback',
               page.evaluate('window.__dogDeleteCalls ?? 0') == 1 and page.evaluate('window.__dogDeletionReadbackCalls ?? 0') == 1)
        if width == 375:
            page.screenshot(path=str(OUT / 'dog-profile-delete-status-present-375x844.png'), full_page=True, animations='disabled')
            page.evaluate("""() => document.querySelectorAll('[dir="auto"]').forEach((element) => {
              const style = getComputedStyle(element);
              element.style.fontSize = (parseFloat(style.fontSize) * 1.4) + 'px';
              element.style.lineHeight = (parseFloat(style.lineHeight) * 1.4) + 'px';
            })""")
            record('Dog deletion profile has no horizontal overflow with a 140% text proxy',
                   page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
            status_check.scroll_into_view_if_needed()
            page.screenshot(path=str(OUT / 'dog-profile-delete-text-140-375x844.png'), full_page=True, animations='disabled')
        page.close()

    page = browser.new_page(viewport={'width': 375, 'height': 667})
    page.goto(profile_delete_url(last_dog=True), wait_until='networkidle')
    page.get_by_role('button', name='Radera hundprofilen för Luna', exact=True).click()
    expect(page.get_by_text('Tassla-kontot och din inloggning finns kvar. Du kan lägga till en ny hund efteråt.', exact=False)).to_be_visible()
    page.screenshot(path=str(OUT / 'dog-profile-delete-last-dog-375x667.png'), animations='disabled')
    record('Last-dog confirmation keeps account and sign-in, with the next add-dog path explicit', True)
    page.close()

def verify_image_diversity(browser, *, include_home_and_training: bool = True) -> None:
    if not REVIEW:
        for width in (375, 430):
            page = browser.new_page(viewport={'width': width, 'height': 844})
            page.goto(image_fixture_url('knowledge'), wait_until='networkidle')
            expect(page.get_by_text('Inget rekommenderat innehåll för den valda hunden just nu. Du kan läsa allt i biblioteket.', exact=True)).to_be_visible()
            page.get_by_role('tablist', name='Visa biblioteket').get_by_role('tab', name='Biblioteket', exact=True).click()
            expect(page.get_by_text('Inget innehåll är publicerat ännu.', exact=True)).to_be_visible()
            record(f'Public Knowledge keeps recommendations and the full-library empty state distinct at {width}px',
                   page.get_by_role('tablist', name='Visa biblioteket').get_by_role('tab', name='Biblioteket', exact=True).get_attribute('aria-selected') == 'true', {})
            page.screenshot(path=str(OUT / f'knowledge-empty-{width}.png'), full_page=True)
            page.goto(image_fixture_url('training'), wait_until='networkidle')
            expect(page.get_by_text('Inga övningar tillgängliga ännu', exact=True)).to_be_visible()
            record(f'Public Knowledge and Training use honest empty content at {width}px',
                   page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
            page.screenshot(path=str(OUT / f'training-empty-{width}.png'), full_page=True)
            page.close()
        return

    for width in (375, 430):
        page = browser.new_page(viewport={'width': width, 'height': 844})
        page_errors: list[str] = []
        page.on('pageerror', lambda error: page_errors.append(str(error)))
        page.goto(image_fixture_url('knowledge'), wait_until='networkidle')
        expect(page.get_by_text('Granskningsdata', exact=True)).to_have_count(0)
        guide_cards = [
            page.get_by_role('button', name='Läs Trygg start hemma', exact=True),
            page.get_by_role('button', name='Läs Kontakt och namn', exact=True),
            page.get_by_role('button', name='Läs Vardagsro och hantering', exact=True),
        ]
        image_sources: list[str | None] = []
        image_boxes = []
        image_frame_boxes = []
        for guide in guide_cards:
            expect(guide).to_be_visible()
            image = guide.locator('img').first
            image_sources.append(image.get_attribute('src'))
            image_boxes.append(image.bounding_box())
            image_frame_boxes.append(guide.get_by_test_id('knowledge-guide-image-frame').bounding_box())
        record(f'Knowledge maps three stable guide identities to three different visible photos at {width}px',
               all(image_sources) and len(set(image_sources)) == 3,
               {'image_sources': image_sources, 'image_boxes': image_boxes, 'image_frame_boxes': image_frame_boxes})
        record(f'Knowledge uses a real two-option recommendation/library switch at {width}px',
               page.get_by_role('tablist', name='Visa biblioteket').get_by_role('tab', name='För dig', exact=True).get_attribute('aria-selected') == 'true'
               and page.get_by_role('tablist', name='Visa biblioteket').get_by_role('tab', name='Biblioteket', exact=True).get_attribute('aria-selected') == 'false'
               and page.get_by_role('heading', name='Rekommenderat för er just nu', exact=True).is_visible(),
               {'tabs': page.get_by_role('tablist', name='Visa biblioteket').inner_text()})
        tabs_box = page.get_by_role('tablist', name='Visa biblioteket').bounding_box()
        recommendation_box = page.get_by_role('heading', name='Rekommenderat för er just nu', exact=True).bounding_box()
        featured_box = page.get_by_role('button', name='Läs Kontakt och namn', exact=True).bounding_box()
        tabs_to_heading = recommendation_box['y'] - (tabs_box['y'] + tabs_box['height']) if tabs_box and recommendation_box else None
        heading_to_feature = featured_box['y'] - (recommendation_box['y'] + recommendation_box['height']) if recommendation_box and featured_box else None
        record(f'Knowledge keeps recommendation spacing compact at {width}px',
               tabs_to_heading is not None and 18 <= tabs_to_heading <= 30
               and heading_to_feature is not None and 6 <= heading_to_feature <= 18,
               {'tabs_to_heading': tabs_to_heading, 'heading_to_feature': heading_to_feature})
        expected_ratios = [16 / 9 if guide.get_attribute('data-testid') == 'knowledge-featured-guide' else 1 for guide in guide_cards]
        record(f'Knowledge uses one 16:9 feature and compact square thumbnails at {width}px',
               expected_ratios.count(16 / 9) == 1
               and all(box is not None and abs(box['width'] / box['height'] - ratio) <= 0.02
                       for box, ratio in zip(image_frame_boxes, expected_ratios)),
               {'image_frame_boxes': image_frame_boxes})
        record(f'Knowledge focal crops cover their full image frames at {width}px',
               all(image_box is not None and frame_box is not None
                   and image_box['x'] <= frame_box['x'] + 1 and image_box['y'] <= frame_box['y'] + 1
                   and image_box['x'] + image_box['width'] >= frame_box['x'] + frame_box['width'] - 1
                   and image_box['y'] + image_box['height'] >= frame_box['y'] + frame_box['height'] - 1
                   for image_box, frame_box in zip(image_boxes, image_frame_boxes)),
               {'image_boxes': image_boxes, 'image_frame_boxes': image_frame_boxes})
        page.screenshot(path=str(OUT / f'knowledge-guides-{width}.png'), full_page=True)
        expect(page.get_by_role('textbox', name='Sök i biblioteket', exact=True)).to_be_visible()
        expect(page.get_by_role('tablist', name='Huvudmeny').get_by_role('tab', name='Kunskap', exact=True)).to_be_visible()
        record(f'Knowledge guide search and the selected bottom destination remain visible at {width}px',
               not page_errors and page.evaluate('document.documentElement.scrollWidth <= innerWidth'),
               {'page_errors': page_errors})
        expect(page.get_by_role('button', name='Läs En artikel utan hundmatchning', exact=True)).to_have_count(0)
        page.get_by_role('tablist', name='Visa biblioteket').get_by_role('tab', name='Biblioteket', exact=True).click()
        expect(page.get_by_role('button', name='Läs En artikel utan hundmatchning', exact=True)).to_be_visible()
        record(f'All articles includes library content outside dog recommendations at {width}px',
               page.get_by_role('tablist', name='Visa biblioteket').get_by_role('tab', name='Biblioteket', exact=True).get_attribute('aria-selected') == 'true', {})
        page.screenshot(path=str(OUT / f'knowledge-library-{width}.png'), full_page=True)
        page.get_by_role('tablist', name='Visa biblioteket').get_by_role('tab', name='För dig', exact=True).click()
        expect(page.get_by_role('button', name='Läs En artikel utan hundmatchning', exact=True)).to_have_count(0)
        page.get_by_role('textbox', name='Sök i biblioteket', exact=True).fill('utan hundmatchning')
        expect(page.get_by_role('button', name='Läs En artikel utan hundmatchning', exact=True)).to_be_visible()
        expect(page.get_by_role('heading', name='Rekommenderat för er just nu', exact=True)).to_have_count(0)
        record(f'Knowledge search reaches non-recommended library content without a false recommendation heading at {width}px',
               page.get_by_role('tablist', name='Visa biblioteket').get_by_role('tab', name='För dig', exact=True).get_attribute('aria-selected') == 'true'
               and page.get_by_role('button', name='Läs En artikel utan hundmatchning', exact=True).is_visible()
               and page.get_by_role('heading', name='Rekommenderat för er just nu', exact=True).count() == 0, {})
        page.get_by_role('textbox', name='Sök i biblioteket', exact=True).fill('')
        page.get_by_role('tablist', name='Visa biblioteket').get_by_role('tab', name='För dig', exact=True).click()
        guide_cards[0].click()
        expect(page.get_by_role('heading', name='Trygg start hemma', exact=True)).to_be_visible()
        article_frame = page.get_by_test_id('knowledge-article-hero')
        article_image = article_frame.locator('img')
        article_image_box = article_image.bounding_box()
        article_frame_box = article_frame.bounding_box()
        record(f'Knowledge article image covers its 16:9 frame at {width}px',
               article_image_box is not None and article_frame_box is not None
               and abs(article_frame_box['width'] / article_frame_box['height'] - 16 / 9) <= 0.02
               and article_image_box['x'] <= article_frame_box['x'] + 1
               and article_image_box['x'] + article_image_box['width'] >= article_frame_box['x'] + article_frame_box['width'] - 1
               and article_image_box['y'] <= article_frame_box['y'] + 1
               and article_image_box['y'] + article_image_box['height'] >= article_frame_box['y'] + article_frame_box['height'] - 1
               and not page_errors,
               {'image_box': article_image_box, 'image_frame_box': article_frame_box, 'page_errors': page_errors})
        page.screenshot(path=str(OUT / f'knowledge-article-{width}.png'), full_page=True)
        page.close()

    # A short viewport plus enlarged text proxy checks wrapping and access to the persistent destination bar.
    page = browser.new_page(viewport={'width': 375, 'height': 667})
    page_errors: list[str] = []
    page.on('pageerror', lambda error: page_errors.append(str(error)))
    page.goto(image_fixture_url('knowledge'), wait_until='networkidle')
    page.evaluate("""() => {
      const text = [...document.querySelectorAll('*')]
        .filter(element => [...element.childNodes].some(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim()));
      const sizes = text.map(element => parseFloat(getComputedStyle(element).fontSize));
      const lines = text.map(element => parseFloat(getComputedStyle(element).lineHeight));
      text.forEach((element, index) => {
        if (Number.isFinite(sizes[index])) element.style.fontSize = `${sizes[index] * 1.4}px`;
        if (Number.isFinite(lines[index])) element.style.lineHeight = `${lines[index] * 1.4}px`;
      });
    }""")
    expect(page.get_by_role('heading', name='Rekommenderat för er just nu', exact=True)).to_be_visible()
    expect(page.get_by_role('tablist', name='Huvudmeny').get_by_role('tab', name='Kunskap', exact=True)).to_be_visible()
    short_view_ok = page.evaluate('document.documentElement.scrollWidth <= innerWidth') and not page_errors
    record('Knowledge stays readable and avoids horizontal overflow at 375×667 with a 140% text-size proxy', short_view_ok,
           {'page_errors': page_errors, 'viewport': {'width': 375, 'height': 667}})
    page.screenshot(path=str(OUT / 'knowledge-guides-375x667-text140.png'), full_page=True)
    nav_box = page.get_by_role('tablist', name='Huvudmeny').bounding_box()
    for label in ('Öppna Checklistor', 'Öppna Vanliga frågor'):
        entry = page.get_by_role('button', name=label, exact=True)
        entry.scroll_into_view_if_needed()
        entry_box = entry.bounding_box()
        reachable = entry_box is not None and nav_box is not None and entry_box['height'] >= 44
        reachable = reachable and entry_box['x'] >= -1 and entry_box['x'] + entry_box['width'] <= 376
        reachable = reachable and entry_box['y'] + entry_box['height'] <= nav_box['y'] + 1
        record(f'{label} stays reachable above the bottom bar at 375×667 and 140% text', reachable,
               {'entry_box': entry_box, 'nav_box': nav_box})
    page.get_by_role('button', name='Öppna Vanliga frågor', exact=True).click()
    expect(page.get_by_role('heading', name='Vanliga frågor', exact=True)).to_be_visible()
    expect(page.get_by_role('button', name='När passar en valpkurs?, visa svar', exact=True)).to_be_visible()
    record('Knowledge opens FAQ and displays its review-gated content from the guide overview', True)
    page.get_by_role('button', name='Tillbaka till biblioteket', exact=True).click()
    expect(page.get_by_role('textbox', name='Sök i biblioteket', exact=True)).to_be_visible()
    page.get_by_role('button', name='Öppna Checklistor', exact=True).click()
    expect(page.get_by_role('button', name='Tillbaka till biblioteket', exact=True)).to_be_visible()
    record('Knowledge enters the Checklistor destination and retains its return path', True)
    page.get_by_role('button', name='Tillbaka till biblioteket', exact=True).click()
    expect(page.get_by_role('heading', name='Rekommenderat för er just nu', exact=True)).to_be_visible()
    page.screenshot(path=str(OUT / 'knowledge-shortcuts-375x667-text140.png'), full_page=True)
    page.close()

    if not include_home_and_training:
        return

    # Home opens the exact stable guide identity used by Knowledge's image manifest.
    page = browser.new_page(viewport={'width': 375, 'height': 844})
    page_errors: list[str] = []
    page.on('pageerror', lambda error: page_errors.append(str(error)))
    page.goto(home_url(image_fixture='knowledge'), wait_until='networkidle')
    home_knowledge = page.get_by_role('button', name='Just nu med Luna: Trygg start hemma', exact=True)
    home_knowledge.scroll_into_view_if_needed()
    page.screenshot(path=str(OUT / 'home-knowledge-card-375.png'), full_page=True)
    home_knowledge.click()
    expect(page.get_by_role('heading', name='Trygg start hemma', exact=True)).to_be_visible()
    record('Home knowledge recommendation opens its exact guide identity',
           page.evaluate("window.__homePanelsOpened === 'content:review-v1:training:trygg-start'") and not page_errors,
           {'page_errors': page_errors})
    page.close()



    # The generic Home shortcut reaches the editorial hero and its exact current exercise.
    page = browser.new_page(viewport={'width': 375, 'height': 844})
    page_errors = []
    page.on('pageerror', lambda error: page_errors.append(str(error)))
    page.goto(home_url(image_fixture='training'), wait_until='networkidle')
    home_training = page.get_by_role('button', name='Utforska träning', exact=True)
    home_training.scroll_into_view_if_needed()
    page.screenshot(path=str(OUT / 'home-training-card-375.png'), full_page=True)
    home_training.click()
    expect(page.get_by_role('heading', name='Träning', exact=True)).to_be_visible()
    continue_card = page.get_by_test_id('training-continue-card')
    continue_card.scroll_into_view_if_needed()
    training_image = continue_card.locator('[data-testid="training-hero-image-image"]')
    training_source = training_image.get_attribute('src')
    training_box = training_image.bounding_box()
    page.screenshot(path=str(OUT / 'training-continuation-375.png'), full_page=True)
    record('Training hero uses the bundled puppy photo in a wide crop',
           training_box is not None
           and abs(training_box['width'] / training_box['height'] - 16 / 9) < 0.03
           and training_image.evaluate('(element) => element.complete && element.naturalWidth > 0'),
           {'training_source': training_source, 'training_image': training_box})
    record('Training retains the exact next exercise after opening the generic Home shortcut',
           'Vila nära' in continue_card.inner_text())
    continue_card.click()
    expect(page.get_by_role('dialog')).to_be_visible()
    expect(page.get_by_role('dialog').get_by_text('Vila nära', exact=True)).to_be_visible()
    expect(page.get_by_role('button', name='Markera övningen som genomförd', exact=True)).to_be_visible()
    record('Training continuation still opens the same in-progress exercise', not page_errors, {'page_errors': page_errors})
    page.close()

    for width in (375, 430):
        page = browser.new_page(viewport={'width': width, 'height': 844})
        page_errors = []
        page.on('pageerror', lambda error: page_errors.append(str(error)))
        page.goto(image_fixture_url('training'), wait_until='networkidle')
        expect(page.get_by_role('heading', name='Träning', exact=True)).to_be_visible()
        continuation = page.get_by_test_id('training-continue-card')
        continuation.scroll_into_view_if_needed()
        image_box = continuation.locator('[data-testid="training-hero-image-image"]').bounding_box()
        nav_box = page.get_by_role('tablist', name='Huvudmeny').bounding_box()
        record(f'Training hero has a wide photo and clear navigation at {width}px',
               image_box is not None and abs(image_box['width'] / image_box['height'] - 16 / 9) < 0.03
               and nav_box is not None and image_box['y'] + image_box['height'] <= nav_box['y'] and not page_errors,
               {'image': image_box, 'bottom_nav': nav_box, 'page_errors': page_errors})
        page.screenshot(path=str(OUT / f'training-overview-{width}.png'), full_page=True)
        page.close()

    # Short device and large-text layout proxy keep the large photographs scrollable above navigation.
    for screen in ('knowledge', 'training'):
        page = browser.new_page(viewport={'width': 375, 'height': 667})
        page.goto(image_fixture_url(screen), wait_until='networkidle')
        if screen == 'knowledge':
            page.get_by_role('button', name='Läs Vardagsro och hantering', exact=True).scroll_into_view_if_needed()
            target = page.get_by_role('button', name='Läs Vardagsro och hantering', exact=True).locator('img').first
        else:
            continuation = page.get_by_test_id('training-continue-card')
            continuation.scroll_into_view_if_needed()
            target = continuation.locator('[data-testid="training-hero-image-image"]')
        image_box = target.bounding_box()
        nav_box = page.get_by_role('tablist', name='Huvudmeny').bounding_box()
        record(f'{screen.title()} crop is reachable without covering the bottom menu at 375×667',
               image_box is not None and nav_box is not None and image_box['y'] + image_box['height'] <= nav_box['y'],
               {'image': image_box, 'bottom_nav': nav_box})
        page.screenshot(path=str(OUT / f'{screen}-short-375.png'), full_page=True)
        page.evaluate("""() => document.querySelectorAll('[dir="auto"]').forEach((element) => {
          const style = getComputedStyle(element);
          element.style.fontSize = `${parseFloat(style.fontSize) * 1.4}px`;
          element.style.lineHeight = `${parseFloat(style.lineHeight) * 1.4}px`;
        })""")
        page.wait_for_timeout(80)
        record(f'{screen.title()} has no horizontal overflow with 140% text proxy',
               page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        page.screenshot(path=str(OUT / f'{screen}-text-140-375.png'), full_page=True)
        page.close()


def verify_article_reader(browser) -> None:
    if not REVIEW:
        page = browser.new_page(viewport={'width': 375, 'height': 844})
        page.goto(article_reader_url(), wait_until='networkidle')
        expect(page.get_by_text('Inget rekommenderat innehåll för den valda hunden just nu. Du kan läsa allt i biblioteket.', exact=True)).to_be_visible()
        record('Article-reader fixtures stay hidden outside explicit review mode', True)
        page.close()
        return

    for width in (375, 430):
        page = browser.new_page(viewport={'width': width, 'height': 844})
        page_errors: list[str] = []
        page.on('pageerror', lambda error: page_errors.append(str(error)))
        page.goto(article_reader_url('review-article:first-day:v1', 'none'), wait_until='networkidle')
        expect(page.get_by_role('heading', name='Första dygnet hemma', exact=True)).to_be_visible()
        expect(page.get_by_text('Fler artiklar för din hund', exact=True)).to_have_count(0)
        record(f'Article reader hides an empty related-article carousel at {width}px', True)
        page.close()

        page = browser.new_page(viewport={'width': width, 'height': 844})
        page_errors: list[str] = []
        page.on('pageerror', lambda error: page_errors.append(str(error)))
        page.goto(article_reader_url(), wait_until='networkidle')
        search = page.get_by_role('textbox', name='Sök i biblioteket', exact=True)
        search.fill('En artikel utan hundmatchning')
        unmatched = page.get_by_role('button', name='Läs En artikel utan hundmatchning', exact=True)
        expect(unmatched).to_be_visible()
        unmatched.click()
        expect(page.get_by_role('heading', name='En artikel utan hundmatchning', exact=True)).to_be_visible()
        expect(page.get_by_text('Fler artiklar för din hund', exact=True)).to_be_visible()
        unmatched_related = page.get_by_test_id('knowledge-related-carousel')
        unmatched_related.scroll_into_view_if_needed()
        expect(page.get_by_role('button', name='Läs Första dygnet hemma', exact=True)).to_be_visible()
        page.get_by_role('button', name='Tillbaka till biblioteket', exact=True).click()
        expect(search).to_have_value('En artikel utan hundmatchning')
        record(f'Published-library search opens a non-recommended article and preserves search on Back at {width}px', not page_errors,
               {'page_errors': page_errors})
        search.fill('Rumsrenhet')

        lower_article = page.get_by_role('button', name='Läs Rumsrenhet – så hjälper du valpen att lyckas', exact=True)
        lower_article.scroll_into_view_if_needed()
        library_position = vertical_scroll_state(page)
        lower_article.click()
        expect(page.get_by_role('heading', name='Rumsrenhet – så hjälper du valpen att lyckas', exact=True)).to_be_visible()
        page.wait_for_timeout(100)
        article_position = vertical_scroll_state(page)
        hero = page.get_by_test_id('knowledge-article-hero')
        hero_box = hero.bounding_box()
        hero_frame_ratio = hero_box['width'] / hero_box['height'] if hero_box else 0
        article_container = page.get_by_test_id('knowledge-article-reader')
        container_style = article_container.evaluate("element => ({ border: getComputedStyle(element).borderWidth, background: getComputedStyle(element).backgroundColor })")
        intro = page.get_by_text('En liten valp kan ännu inte hålla sig som en vuxen hund.', exact=False).first
        intro_weight = intro.evaluate('element => getComputedStyle(element).fontWeight')
        subheading = page.get_by_role('heading', name='När ska ni gå ut?', exact=True)
        subheading_color = subheading.evaluate('element => getComputedStyle(element).color')
        references = page.get_by_test_id('article-references')
        reference_links = references.get_by_role('link')
        expect(reference_links).to_have_count(3)
        reference_labels = [reference_links.nth(index).inner_text() for index in range(3)]
        reference_boxes = [reference_links.nth(index).bounding_box() for index in range(3)]
        visible_article_text = article_container.inner_text()
        record(f'Article sources render as tightly grouped numbered links at {width}px',
               reference_labels == ['1)', '2)', '3)']
               and all(box is not None and box['width'] == 44 and box['height'] == 44 for box in reference_boxes)
               and all(abs(reference_boxes[index + 1]['x'] - (reference_boxes[index]['x'] + 44)) <= 1 for index in range(2))
               and 'https://' not in visible_article_text,
               {'labels': reference_labels, 'link_targets': reference_boxes, 'raw_url_visible': 'https://' in visible_article_text})
        record(f'Article detail resets to top, uses an unboxed reader and full-width 16:9 hero at {width}px',
               article_position is not None and article_position['top'] <= 2
               and hero_box is not None and abs(hero_box['x']) <= 1 and abs(hero_box['width'] - width) <= 2
               and abs(hero_frame_ratio - 16 / 9) <= 0.02
               and container_style['border'] == '0px' and container_style['background'] in ('rgba(0, 0, 0, 0)', 'transparent'),
               {'scroll': article_position, 'hero': hero_box, 'hero_ratio': hero_frame_ratio, 'container': container_style})
        record(f'Article lead is bold and subhead uses Tassla green at {width}px',
               intro_weight in ('700', '800', 'bold') and subheading_color not in ('rgb(0, 0, 0)', 'rgb(28, 48, 39)'))
        page.screenshot(path=str(OUT / f'article-reader-top-{width}.png'), full_page=True)

        set_vertical_scroll(page, 100000)
        references.scroll_into_view_if_needed()
        page.screenshot(path=str(OUT / f'article-reader-references-{width}.png'), full_page=True)
        expect(page.get_by_text('Fler artiklar för din hund', exact=True)).to_be_visible()
        carousel = page.get_by_test_id('knowledge-related-carousel')
        carousel_metrics = carousel.evaluate("element => ({clientWidth: element.clientWidth, scrollWidth: element.scrollWidth, scrollLeft: element.scrollLeft})")
        included = [
            page.get_by_role('button', name='Läs Första dygnet hemma', exact=True).count() == 1,
            page.get_by_role('button', name='Läs Hur mycket ska en valp sova?', exact=True).count() == 1,
        ]
        excluded = [
            page.get_by_role('button', name='Läs Rumsrenhet – så hjälper du valpen att lyckas', exact=True).count() == 0,
            page.get_by_role('button', name='Läs En artikel utan hundmatchning', exact=True).count() == 0,
            page.get_by_role('button', name='Läs En artikel med okänd matchning', exact=True).count() == 0,
            page.get_by_role('button', name='Läs Trygg start hemma', exact=True).count() == 0,
        ]
        carousel.evaluate('element => { element.scrollLeft = 120; element.dispatchEvent(new Event("scroll", { bubbles: true })); }')
        page.wait_for_timeout(120)
        carousel_metrics['scrolledLeft'] = carousel.evaluate('element => element.scrollLeft')
        record(f'Related carousel includes only other explicitly recommended articles and can scroll horizontally at {width}px',
               all(included) and all(excluded) and carousel_metrics['scrollWidth'] > carousel_metrics['clientWidth']
               and carousel_metrics['scrolledLeft'] > 0,
               {'metrics': carousel_metrics, 'included': included, 'excluded': excluded})
        page.screenshot(path=str(OUT / f'article-reader-carousel-{width}.png'), full_page=True)

        page.get_by_role('button', name='Läs Första dygnet hemma', exact=True).click()
        expect(page.get_by_role('heading', name='Första dygnet hemma', exact=True)).to_be_visible()
        page.wait_for_timeout(100)
        switched_position = vertical_scroll_state(page)
        page.get_by_role('button', name='Tillbaka till biblioteket', exact=True).click()
        expect(search).to_have_value('Rumsrenhet')
        restored_position = vertical_scroll_state(page)
        record(f'Switching carousel articles resets to top and Back restores the scrolled library position at {width}px',
               switched_position is not None and switched_position['top'] <= 2
               and library_position is not None and restored_position is not None
               and abs(restored_position['top'] - library_position['top']) <= 5
               and not page_errors,
               {'source_library_scroll': library_position, 'switched_article_scroll': switched_position,
                'restored_library_scroll': restored_position, 'page_errors': page_errors})
        page.screenshot(path=str(OUT / f'article-reader-library-restored-{width}.png'), full_page=True)
        page.close()

    page = browser.new_page(viewport={'width': 375, 'height': 667})
    page.goto(article_reader_url('review-article:first-day:v1'), wait_until='networkidle')
    scaled_text_count = page.evaluate("""() => {
      const text = [...document.querySelectorAll('[dir="auto"]')];
      text.forEach((element) => {
        const style = getComputedStyle(element);
        const fontSize = parseFloat(style.fontSize);
        const lineHeight = parseFloat(style.lineHeight);
        if (Number.isFinite(fontSize)) element.style.fontSize = `${fontSize * 1.4}px`;
        if (Number.isFinite(lineHeight)) element.style.lineHeight = `${lineHeight * 1.4}px`;
      });
      return text.length;
    }""")
    page.wait_for_timeout(100)
    expect(page.get_by_role('heading', name='Första dygnet hemma', exact=True)).to_be_visible()
    reader = page.get_by_test_id('knowledge-article-reader')
    reader.scroll_into_view_if_needed()
    set_vertical_scroll(page, 100000)
    related = page.get_by_test_id('knowledge-related-carousel')
    related.scroll_into_view_if_needed()
    expect(page.get_by_text('Fler artiklar för din hund', exact=True)).to_be_visible()
    overflow = page.evaluate('document.documentElement.scrollWidth > innerWidth + 1')
    carousel_metrics = related.evaluate('element => ({ clientWidth: element.clientWidth, scrollWidth: element.scrollWidth })')
    page.screenshot(path=str(OUT / 'article-reader-text-140-375x667.png'), full_page=True)
    record('Article reader remains readable and horizontally contained with 140% text proxy at 375×667',
           scaled_text_count > 0 and not overflow and carousel_metrics['clientWidth'] > 0
           and carousel_metrics['scrollWidth'] > carousel_metrics['clientWidth'],
           {'scaled_text_elements': scaled_text_count, 'document_overflow': overflow, 'carousel': carousel_metrics})
    page.close()


def verify_progress_views(browser) -> None:
    if not REVIEW:
        page = browser.new_page(viewport={'width': 375, 'height': 844})
        page.goto(progress_url(), wait_until='networkidle')
        expect(page.get_by_test_id('daily-progress-screen')).to_be_visible()
        expect(page.get_by_text('Inga aktiviteter idag', exact=True)).to_be_visible()
        expect(page.get_by_role('progressbar')).to_have_count(0)
        primary = page.get_by_role('button', name='Hantera dagens aktiviteter', exact=True)
        expect(primary).to_be_visible()
        record('Public empty Progress shows no 0/0 ring and one primary action',
               primary.count() == 1 and page.get_by_text('0 av 0', exact=True).count() == 0)
        page.screenshot(path=str(OUT / 'progress-empty-375.png'), full_page=True)
        primary.click()
        expect(page.get_by_test_id('daily-checklist-screen')).to_be_visible()
        expect(page.get_by_role('dialog')).to_be_visible()
        record('Empty Progress action opens the existing activity manager', True)
        page.close()
        return

    for width in (375, 430):
        page = browser.new_page(viewport={'width': width, 'height': 844})
        page_errors: list[str] = []
        page.on('pageerror', lambda error: page_errors.append(str(error)))
        page.goto(progress_url(completed=2), wait_until='networkidle')
        expect(page.get_by_test_id('daily-progress-screen')).to_be_visible()
        completed_heading = page.get_by_test_id('daily-progress-group-complete')
        remaining_heading = page.get_by_test_id('daily-progress-group-remaining')
        expect(completed_heading).to_have_text('Klart idag')
        expect(remaining_heading).to_have_text('Kvar idag')
        ring = page.get_by_role('progressbar', name='2 av 5 dagsuppgifter klara', exact=True)
        expect(ring).to_be_visible()
        box = ring.bounding_box()
        ring_stroke_count = page.get_by_test_id('daily-progress-ring-progress').count()
        summary_count = page.get_by_test_id('daily-progress-count')
        expect(summary_count).to_have_text('2 av 5')
        completed_y = completed_heading.bounding_box()['y']
        remaining_y = remaining_heading.bounding_box()['y']
        training_status = page.get_by_test_id('daily-training-status-checkbox')
        training_status_box = training_status.bounding_box()
        expect(page.get_by_text('Dagens lista är klar', exact=True)).to_have_count(0)
        record(f'Progress uses a continuous 40% ring and shared 2/5 list at {width}px',
               box is not None and abs(box['width'] - 124) <= 1 and abs(box['height'] - 124) <= 1
               and ring_stroke_count == 1 and completed_y < remaining_y
               and page.get_by_text('Kissa', exact=True).is_visible(),
               {'ring': box, 'vector_strokes': ring_stroke_count, 'completed_y': completed_y, 'remaining_y': remaining_y})
        record(f'Environment-training status is a round 28pt checkbox at {width}px',
               training_status_box is not None and abs(training_status_box['width'] - 28) <= 1
               and abs(training_status_box['height'] - 28) <= 1
               and training_status.evaluate('(element) => parseFloat(getComputedStyle(element).borderRadius) >= element.getBoundingClientRect().width / 2'),
               {'checkbox': training_status_box})
        record(f'Progress does not invent completion timestamps at {width}px',
               page.get_by_text('07:12', exact=True).count() == 0 and page.get_by_text('08:45', exact=True).count() == 0)
        overflow = page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        record(f'Progress fits without horizontal overflow or browser errors at {width}px', overflow and not page_errors,
               {'page_errors': page_errors})
        if width == 375:
            page.screenshot(path=str(OUT / 'progress-375.png'), full_page=True)
        page.close()

    page = browser.new_page(viewport={'width': 320, 'height': 667})
    page.goto(progress_url(completed=2), wait_until='networkidle')
    scaled_text_count = page.evaluate("""() => {
      const text = [...document.querySelectorAll('[dir="auto"]')];
      text.forEach((element) => {
        const style = getComputedStyle(element);
        const fontSize = parseFloat(style.fontSize);
        const lineHeight = parseFloat(style.lineHeight);
        if (Number.isFinite(fontSize)) element.style.fontSize = `${fontSize * 1.4}px`;
        if (Number.isFinite(lineHeight)) element.style.lineHeight = `${lineHeight * 1.4}px`;
      });
      return text.length;
    }""")
    summary = page.get_by_test_id('daily-progress-summary').bounding_box()
    count = page.get_by_test_id('daily-progress-count').bounding_box()
    label = page.get_by_test_id('daily-progress-summary-label').bounding_box()
    page_width = page.evaluate('document.documentElement.scrollWidth')
    record('Progress count and summary copy fit inside the warm summary at 320×667 with 140% text proxy',
           scaled_text_count > 0 and summary is not None and count is not None and label is not None
           and page_width <= 320 and count['x'] >= summary['x'] and count['x'] + count['width'] <= summary['x'] + summary['width'] + 1
           and label['x'] >= summary['x'] and label['x'] + label['width'] <= summary['x'] + summary['width'] + 1
           and count['y'] + count['height'] <= summary['y'] + summary['height'] + 1
           and label['y'] + label['height'] <= summary['y'] + summary['height'] + 1,
           {'scaled_text_count': scaled_text_count, 'summary': summary, 'count': count, 'label': label, 'document_width': page_width})
    page.screenshot(path=str(OUT / 'progress-text-140-320x667.png'), full_page=True)
    page.close()

    page = browser.new_page(viewport={'width': 375, 'height': 876})
    page.goto(progress_url(completed=5), wait_until='networkidle')
    ring = page.get_by_role('progressbar', name='5 av 5 dagsuppgifter klara', exact=True)
    expect(ring).to_be_visible()
    expect(page.get_by_test_id('daily-progress-complete-note')).to_be_visible()
    expect(page.get_by_test_id('daily-progress-group-remaining')).to_have_count(0)
    expect(page.get_by_text('5 aktiviteter markerade som klara idag.', exact=True)).to_be_visible()
    training_check = page.get_by_test_id('daily-training-status-checkmark')
    expect(page.get_by_text('Miljöträning – nya ljud', exact=True)).to_be_visible()
    expect(training_check).to_have_count(1)
    record('100% vector ring closes and the factual completion note appears only when complete',
           page.get_by_test_id('daily-progress-ring-progress').count() == 1
           and training_check.is_visible())
    page.screenshot(path=str(OUT / 'progress-complete-375.png'), full_page=True)
    page.get_by_test_id('daily-progress-complete-note').scroll_into_view_if_needed()
    page.screenshot(path=str(OUT / 'progress-complete-bottom-375.png'), full_page=True)
    page.close()
    verify_progress_additional_states(browser)


def create_first_day_routine(page) -> None:
    page.get_by_test_id('home-open-checklist').click()
    expect(page.get_by_test_id('daily-checklist-screen')).to_be_visible()
    page.get_by_role('button', name='Hantera dagens aktiviteter', exact=True).click()
    expect(page.get_by_role('dialog')).to_be_visible()
    page.get_by_role('button', name='Skapa en ny rutin', exact=True).click()
    page.get_by_role('textbox', name='Namn på rutin', exact=True).fill('Första rundan')
    page.get_by_role('textbox', name='Checklistepunkt 1', exact=True).fill('Lugn start')
    page.get_by_role('button', name='Lägg till checklistepunkt sist', exact=True).click()
    page.get_by_role('textbox', name='Checklistepunkt 2', exact=True).fill('Kort paus')
    page.get_by_role('button', name='Spara rutin', exact=True).click()


def verify_first_day_journey(browser) -> None:
    for width in (375, 430):
        page = browser.new_page(viewport={'width': width, 'height': 844})
        page.goto(first_day_url(), wait_until='networkidle')
        expect(page.get_by_text('Skapa en rutin eller välj ett träningssteg att ha med idag.', exact=True)).to_be_visible()
        expect(page.get_by_test_id('home-open-checklist')).to_be_visible()
        expect(page.get_by_role('progressbar')).to_have_count(0)
        record(f'first-day empty Home retains the approved compact entry at {width}px',
               page.get_by_test_id('home-open-checklist').count() == 1
               and page.get_by_text('Hantera', exact=True).count() == 0
               and page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        page.screenshot(path=str(OUT / f'home-first-day-empty-{width}.png'), full_page=True)
        page.close()

    page = browser.new_page(viewport={'width': 375, 'height': 844})
    page.goto(first_day_url(), wait_until='networkidle')
    record('first-day fixture mode is active', page.evaluate('window.__homeFirstDayMode === true'))
    date_before = page.evaluate('window.__homeFirstDayDate')
    create_first_day_routine(page)
    record('first-day create callback ran once', page.evaluate('window.__homeFirstDayMutationCounts.createCalls === 1'),
           page.evaluate('window.__homeFirstDayMutationCounts'))
    expect(page.get_by_text('Första rundan', exact=True)).to_be_visible()
    page.get_by_role('button', name='Klar', exact=True).click()
    expect(page.get_by_role('checkbox')).to_have_count(2)
    page.get_by_role('button', name='Tillbaka till Hem', exact=True).click()
    page.wait_for_timeout(400)
    first_item = page.get_by_role('checkbox', name='Rutin Första rundan, punkt Lugn start, inte klar', exact=True)
    expect(first_item).to_have_attribute('aria-checked', 'false')
    page.screenshot(path=str(OUT / 'home-first-day-created-375.png'), full_page=True)
    first_item.click()
    expect(page.get_by_role('checkbox', name='Rutin Första rundan, punkt Lugn start, klar', exact=True)).to_have_attribute('aria-checked', 'true')
    expect(page.get_by_text('1/2 · Framsteg', exact=True)).to_be_visible()
    page.get_by_test_id('home-open-progress').click()
    expect(page.get_by_test_id('daily-progress-screen')).to_be_visible()
    expect(page.get_by_text('1 av 2 klara', exact=True)).to_be_visible()
    page.get_by_role('button', name='Tillbaka till Hem', exact=True).click()
    page.get_by_test_id('home-open-checklist').click()
    expect(page.get_by_test_id('daily-checklist-screen')).to_be_visible()
    expect(page.get_by_test_id('daily-checklist-progress')).to_have_attribute('aria-label', '1 av 2 dagsuppgifter klara')
    expect(page.get_by_role('checkbox', name='Rutin Första rundan, punkt Lugn start, klar', exact=True)).to_have_attribute('aria-checked', 'true')
    expect(page.get_by_role('checkbox', name='Rutin Första rundan, punkt Kort paus, inte klar', exact=True)).to_have_attribute('aria-checked', 'false')
    page.get_by_role('button', name='Tillbaka till Hem', exact=True).click()
    page.wait_for_timeout(400)
    page.screenshot(path=str(OUT / 'home-first-day-completed-375.png'), full_page=True)
    page.evaluate('window.__homeFirstDayAdvance()')
    expect(page.get_by_text('Skapa en rutin eller välj ett träningssteg att ha med idag.', exact=True)).to_be_visible()
    expect(page.get_by_text('Första rundan', exact=True)).to_have_count(0)
    expect(page.get_by_role('checkbox')).to_have_count(0)
    record('first-day routine appears once, completion agrees across Home/Checklistor/Framsteg, and the old day is absent next day',
           page.evaluate('window.__homeFirstDayDate') != date_before
           and page.get_by_role('progressbar').count() == 0)
    page.close()

    page = browser.new_page(viewport={'width': 375, 'height': 844})
    page.goto(first_day_url('unknown'), wait_until='networkidle')
    create_first_day_routine(page)
    expect(page.get_by_text('Rutinen sparades, men vi kunde inte bekräfta om den lades till på den valda dagen. Kontrollera samma ändring innan du fortsätter.', exact=True)).to_be_visible()
    expect(page.get_by_role('button', name='Kontrollera samma ändring igen', exact=True)).to_be_visible()
    page.screenshot(path=str(OUT / 'home-first-day-retry-pending-375.png'), full_page=True)
    counts = page.evaluate('window.__homeFirstDayMutationCounts')
    page.get_by_role('button', name='Kontrollera samma ändring igen', exact=True).click()
    expect(page.get_by_role('button', name='Kontrollera samma ändring igen', exact=True)).to_have_count(0)
    page.get_by_role('button', name='Klar', exact=True).click()
    expect(page.get_by_role('checkbox')).to_have_count(2)
    after_retry = page.evaluate('window.__homeFirstDayMutationCounts')
    record('unknown day-add retry attaches the existing saved routine without creating it again',
           counts['createCalls'] == 1 and after_retry['createCalls'] == 1
           and counts['dayAddCalls'] == 1 and after_retry['dayAddCalls'] == 2
           and counts['routineId'] == after_retry['routineId']
           and counts['dayRowId'] == after_retry['dayRowId']
           and counts['mutationId'] == after_retry['mutationId']
           and counts['dateKey'] == after_retry['dateKey'])
    page.screenshot(path=str(OUT / 'home-first-day-retry-confirmed-375.png'), full_page=True)
    page.close()

    page = browser.new_page(viewport={'width': 375, 'height': 844})
    page.goto(first_day_url('failed'), wait_until='networkidle')
    create_first_day_routine(page)
    expect(page.get_by_text('Rutinen sparades, men den kunde inte läggas till på den valda dagen. Öppna Checklistor och lägg till den från rutinhallen.', exact=True)).to_be_visible()
    page.get_by_role('button', name='Klar', exact=True).click()
    page.get_by_role('button', name='Tillbaka till Hem', exact=True).click()
    page.wait_for_timeout(400)
    expect(page.get_by_role('checkbox')).to_have_count(0)
    expect(page.get_by_role('progressbar')).to_have_count(0)
    page.get_by_test_id('home-open-checklist').click()
    page.get_by_role('button', name='Hantera dagens aktiviteter', exact=True).click()
    add_saved_routine = page.get_by_role('button', name='Lägg till rutinen Första rundan på Hemskärmen', exact=True)
    expect(add_saved_routine).to_be_visible()
    add_saved_routine.click()
    page.get_by_role('button', name='Klar', exact=True).click()
    expect(page.get_by_role('checkbox')).to_have_count(2)
    record('definite day-selection failure preserves the routine template and its manual add path', True)
    page.screenshot(path=str(OUT / 'home-first-day-manual-recovery-375.png'), full_page=True)
    page.close()


def verify_progress_additional_states(browser) -> None:
    for state, message in (
        ('loading', 'Laddar innehåll'),
        ('error', 'Dagens framsteg kunde inte hämtas. Inget antal visas förrän aktiviteterna har lästs in.'),
        ('unknown', 'Dagens aktiviteter är inte tillgängliga ännu. Inget antal visas.'),
        ('partial', 'Dagens sammanställning är inte komplett ännu. Inget antal visas.'),
    ):
        page = browser.new_page(viewport={'width': 375, 'height': 876})
        page.goto(progress_url(state=state), wait_until='networkidle')
        if state == 'loading':
            expect(page.get_by_role('progressbar', name='Laddar innehåll')).to_have_count(2)
        else:
            expect(page.get_by_text(message, exact=True)).to_be_visible()
        expect(page.get_by_role('progressbar', name='0 av 0 dagsuppgifter klara')).to_have_count(0)
        if state == 'error':
            retry = page.get_by_role('button', name='Hämta dagens framsteg igen', exact=True)
            expect(retry).to_be_visible()
            page.screenshot(path=str(OUT / 'progress-error-375.png'), full_page=True)
        if state == 'loading':
            page.screenshot(path=str(OUT / 'progress-loading-375.png'), full_page=True)
        record(f'Progress {state} state is distinct and never shows a 0/0 ring', True)
        page.close()

    page = browser.new_page(viewport={'width': 375, 'height': 699})
    page.goto(progress_url(completed=2), wait_until='networkidle')
    expect(page.get_by_test_id('review-app-viewport')).to_be_visible()
    content = page.get_by_role('button', name='Öppna hela dagens checklista', exact=True)
    content.scroll_into_view_if_needed()
    nav = page.get_by_role('tablist', name='Huvudmeny').bounding_box()
    action = content.bounding_box()
    record('Progress remains naturally scrollable at the short viewport with its action above navigation',
           action is not None and nav is not None and action['y'] + action['height'] <= nav['y']
           and page.evaluate('document.documentElement.scrollWidth <= innerWidth'),
           {'action': action, 'nav': nav})
    page.screenshot(path=str(OUT / 'progress-short-375.png'), full_page=True)
    page.close()

    page = browser.new_page(viewport={'width': 375, 'height': 876})
    page.goto(progress_url(completed=5), wait_until='networkidle')
    page.evaluate("""() => document.querySelectorAll('[dir="auto"]').forEach((element) => {
      const style = getComputedStyle(element);
      element.style.fontSize = `${parseFloat(style.fontSize) * 1.4}px`;
      element.style.lineHeight = `${parseFloat(style.lineHeight) * 1.4}px`;
    })""")
    complete_note = page.get_by_test_id('daily-progress-complete-note')
    complete_note.scroll_into_view_if_needed()
    nav = page.get_by_role('tablist', name='Huvudmeny').bounding_box()
    note = complete_note.bounding_box()
    record('Progress completion content remains reachable at the 140% text proxy',
           page.evaluate('document.documentElement.scrollWidth <= innerWidth') and note is not None and nav is not None
           and note['y'] + note['height'] <= nav['y'], {'note': note, 'nav': nav})
    page.screenshot(path=str(OUT / 'progress-text-140-bottom-375.png'))
    page.close()


if os.environ.get('TASSLA_UI_PANEL') == 'development':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=True,
            executable_path=os.environ.get('TASSLA_UI_CHROMIUM', '/usr/bin/chromium'),
            args=['--no-sandbox'],
        )
        verify_development_views(browser)
        verify_development_states(browser)
        verify_development_progress(browser)
        browser.close()
    report = {'mode': 'review' if REVIEW else 'public', 'panel': 'development', 'evidence_dir': str(OUT), 'results': results, 'failures': failures}
    (OUT / 'RESULTS.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'RESULTS {len(results) - len(failures)}/{len(results)} PASS; evidence={OUT}')
    raise SystemExit(1 if failures else 0)


if os.environ.get('TASSLA_UI_PANEL') == 'progress':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=True,
            executable_path=os.environ.get('TASSLA_UI_CHROMIUM', '/usr/bin/chromium'),
            args=['--no-sandbox'],
        )
        verify_progress_views(browser)
        browser.close()
    report = {'mode': 'review' if REVIEW else 'public', 'panel': 'progress', 'evidence_dir': str(OUT), 'results': results, 'failures': failures}
    (OUT / 'RESULTS.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(f'RESULTS {len(results) - len(failures)}/{len(results)} PASS; evidence={OUT}')
    raise SystemExit(1 if failures else 0)


if os.environ.get('TASSLA_UI_PANEL') == 'first-day':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=True,
            executable_path=os.environ.get('TASSLA_UI_CHROMIUM', '/usr/bin/chromium'),
            args=['--no-sandbox'],
        )
        verify_first_day_journey(browser)
        browser.close()
    report = {'mode': 'review' if REVIEW else 'public', 'panel': 'first-day', 'evidence_dir': str(OUT), 'results': results, 'failures': failures}
    (OUT / 'RESULTS.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(f'RESULTS {len(results) - len(failures)}/{len(results)} PASS; evidence={OUT}')
    raise SystemExit(1 if failures else 0)


if os.environ.get('TASSLA_UI_PANEL') == 'insights':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=True,
            executable_path=os.environ.get('TASSLA_UI_CHROMIUM', '/usr/bin/chromium'),
            args=['--no-sandbox'],
        )
        verify_insights_views(browser)
        browser.close()
    report = {'mode': 'review' if REVIEW else 'public', 'panel': 'insights', 'evidence_dir': str(OUT), 'results': results, 'failures': failures}
    (OUT / 'RESULTS.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(f'RESULTS {len(results) - len(failures)}/{len(results)} PASS; evidence={OUT}')
    raise SystemExit(1 if failures else 0)


if os.environ.get('TASSLA_UI_PANEL') == 'breed-picker':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=True,
            executable_path=os.environ.get('TASSLA_UI_CHROMIUM', '/usr/bin/chromium'),
            args=['--no-sandbox'],
        )
        verify_breed_picker(browser)
        browser.close()
    report = {'mode': 'review' if REVIEW else 'public', 'panel': 'breed-picker', 'evidence_dir': str(OUT), 'results': results, 'failures': failures}
    (OUT / 'RESULTS.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(f'RESULTS {len(results) - len(failures)}/{len(results)} PASS; evidence={OUT}')
    raise SystemExit(1 if failures else 0)


if os.environ.get('TASSLA_UI_PANEL') == 'profile-density':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=True,
            executable_path=os.environ.get('TASSLA_UI_CHROMIUM', '/usr/bin/chromium'),
            args=['--no-sandbox'],
        )
        verify_profile_density(browser)
        browser.close()
    report = {'mode': 'review' if REVIEW else 'public', 'panel': 'profile-density', 'evidence_dir': str(OUT), 'results': results, 'failures': failures}
    (OUT / 'RESULTS.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(f'RESULTS {len(results) - len(failures)}/{len(results)} PASS; evidence={OUT}')
    raise SystemExit(1 if failures else 0)


if os.environ.get('TASSLA_UI_PANEL') == 'dog-profile-delete':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=True,
            executable_path=os.environ.get('TASSLA_UI_CHROMIUM', '/usr/bin/chromium'),
            args=['--no-sandbox'],
        )
        verify_dog_profile_deletion(browser)
        browser.close()
    report = {'mode': 'review' if REVIEW else 'public', 'panel': 'dog-profile-delete', 'evidence_dir': str(OUT), 'results': results, 'failures': failures}
    (OUT / 'RESULTS.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(f'RESULTS {len(results) - len(failures)}/{len(results)} PASS; evidence={OUT}')
    raise SystemExit(1 if failures else 0)


if os.environ.get('TASSLA_UI_PANEL') == 'article-reader':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=True,
            executable_path=os.environ.get('TASSLA_UI_CHROMIUM', '/usr/bin/chromium'),
            args=['--no-sandbox'],
        )
        verify_article_reader(browser)
        browser.close()
    report = {'mode': 'review' if REVIEW else 'public', 'panel': 'article-reader', 'evidence_dir': str(OUT), 'results': results, 'failures': failures}
    (OUT / 'RESULTS.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(f'RESULTS {len(results) - len(failures)}/{len(results)} PASS; evidence={OUT}')
    raise SystemExit(1 if failures else 0)


if os.environ.get('TASSLA_UI_PANEL') == 'knowledge-image-focus':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=True,
            executable_path=os.environ.get('TASSLA_UI_CHROMIUM', '/usr/bin/chromium'),
            args=['--no-sandbox'],
        )
        verify_knowledge_image_focus(browser)
        browser.close()
    report = {'mode': 'review' if REVIEW else 'public', 'panel': 'knowledge-image-focus',
              'evidence_dir': str(OUT), 'results': results, 'failures': failures,
              'catalog_status': IMAGE_FOCUS_INVENTORY['catalog_snapshot']['deployed_catalog']}
    (OUT / 'RESULTS.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(f'RESULTS {len(results) - len(failures)}/{len(results)} PASS; evidence={OUT}')
    raise SystemExit(1 if failures else 0)


if os.environ.get('TASSLA_UI_PANEL') in ('image-diversity', 'knowledge-images'):
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=True,
            executable_path=os.environ.get('TASSLA_UI_CHROMIUM', '/usr/bin/chromium'),
            args=['--no-sandbox'],
        )
        verify_image_diversity(browser, include_home_and_training=os.environ.get('TASSLA_UI_PANEL') == 'image-diversity')
        browser.close()
    report = {'mode': 'review' if REVIEW else 'public', 'panel': os.environ.get('TASSLA_UI_PANEL'), 'evidence_dir': str(OUT), 'results': results, 'failures': failures}
    (OUT / 'RESULTS.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(f'RESULTS {len(results) - len(failures)}/{len(results)} PASS; evidence={OUT}')
    raise SystemExit(1 if failures else 0)


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        headless=True,
        executable_path=os.environ.get('TASSLA_UI_CHROMIUM', '/usr/bin/chromium'),
        args=['--no-sandbox'],
    )
    for width, app_height in ((375, 844), (430, 844)):
        page = browser.new_page(viewport={'width': width, 'height': app_height + 0})
        page_errors: list[str] = []
        page.on('pageerror', lambda error: page_errors.append(str(error)))
        page.goto(home_url(), wait_until='networkidle')
        expect(page.get_by_text('Dagens att göra', exact=True)).to_have_count(1)
        expect(page.get_by_test_id('home-open-checklist')).to_be_visible()
        checklist_control = page.get_by_test_id('home-open-checklist')
        expect(page.get_by_role('button', name='Öppna Checklistor', exact=True)).to_be_visible()
        expect(page.get_by_text('Visa checklistan', exact=True)).to_have_count(1)
        checklist_chevron = page.get_by_test_id('home-open-checklist-chevron')
        expect(checklist_chevron).to_be_visible()
        control_box = checklist_control.bounding_box()
        chevron_box = checklist_chevron.bounding_box()
        record(f'Home checklist action is a text-link touch target at {width}px',
               control_box is not None and chevron_box is not None
               and control_box['width'] >= 44 and control_box['height'] >= 44
               and control_box['x'] <= chevron_box['x']
               and chevron_box['x'] + chevron_box['width'] <= control_box['x'] + control_box['width'],
               {'control': control_box, 'chevron': chevron_box})
        record(f'Home checklist link is visible and no manager text action appears at {width}px',
               page.get_by_text('Visa checklistan', exact=True).count() == 1
               and page.get_by_text('Visa alla', exact=True).count() == 0
               and page.get_by_text('Hantera', exact=True).count() == 0)
        tiles = visible_destinations(page)
        tiles_fit = all(tile['box'] is not None and tile['box']['x'] >= -1
                        and tile['box']['x'] + tile['box']['width'] <= width + 1
                        for tile in tiles)
        record(f'Home destination shortcuts wrap without clipping at {width}px', tiles_fit, {'tiles': tiles})
        touch_targets = []
        for name, locator in (
            ('Checklistor link', page.get_by_test_id('home-open-checklist')),
            ('Logga', page.get_by_role('button', name='Öppna Logga', exact=True)),
            ('Träna', page.get_by_role('button', name='Öppna Träna', exact=True)),
            ('Kunskap', page.get_by_role('button', name='Öppna Kunskap', exact=True)),
        ):
            box = locator.bounding_box()
            touch_targets.append({'name': name, 'box': box})
        touch_targets_ok = all(target['box'] is not None and target['box']['width'] >= 44 and target['box']['height'] >= 44 for target in touch_targets)
        record(f'Home actions meet the 44pt touch target at {width}px', touch_targets_ok, {'targets': touch_targets})
        if REVIEW:
            checkbox = page.get_by_role('checkbox').first.bounding_box()
            record(f'Home routine checkbox target meets 44pt at {width}px', checkbox is not None and checkbox['width'] >= 44 and checkbox['height'] >= 44, {'box': checkbox})
        nav = page.get_by_role('tablist', name='Huvudmeny').bounding_box()
        tile_bottom = max(tile['box']['y'] + tile['box']['height'] for tile in tiles if tile['box'])
        clearance = nav['y'] - tile_bottom if nav else None
        viewport_box = page.get_by_test_id('review-app-viewport').bounding_box()
        min_clearance = 16
        record(
            f'initial Home and three destinations at {width}x{app_height} ({"review" if REVIEW else "public"})',
            nav is not None and clearance is not None and clearance >= min_clearance
            and viewport_box is not None
            and abs(viewport_box['height'] + viewport_box['y'] - page.evaluate('innerHeight')) <= 1,
            {'app_viewport': viewport_box, 'nav': nav, 'destination_tiles': tiles, 'clearance_pt': clearance,
             'minimum_clearance_pt': min_clearance},
        )
        record(f'no horizontal overflow or browser error at {width}px', page.evaluate('document.documentElement.scrollWidth <= innerWidth') and not page_errors, {'page_errors': page_errors})
        if REVIEW:
            expect(page.get_by_test_id('review-banner')).to_have_count(0)
            expect(page.get_by_label('2 av 5 dagsuppgifter klara', exact=True)).to_be_visible()
            expect(page.get_by_role('button', name='Öppna Checklistor', exact=True)).to_be_visible()
        else:
            expect(page.get_by_text('Skapa en rutin eller välj ett träningssteg att ha med idag.', exact=True)).to_be_visible()
            record(f'public empty day has no 0/0 progress at {width}px', page.locator('[role="progressbar"][aria-label$="dagsuppgifter klara"]').count() == 0)
        page.screenshot(path=str(OUT / f'home-default-{width}.png'), full_page=True)

        # The arrow opens the full Checklistor route.
        page.get_by_test_id('home-open-checklist').click()
        expect(page.get_by_test_id('daily-checklist-screen')).to_be_visible()
        expect(page.get_by_role('heading', name='Checklistor', exact=True)).to_be_visible()
        record(f'chevron opens Checklistor route at {width}px', page.evaluate('window.__homePanelsOpened') == 'checklist')
        page.screenshot(path=str(OUT / f'checklist-{width}.png'), full_page=True)
        if REVIEW:
            expect(page.get_by_text('Håll inne på en rutinpunkt för att öppna redigeringen.', exact=True)).to_be_visible()
            if width == 375:
                routine_button = page.get_by_role('button', name='Öppna Rutin Morgonrutin, punkt Kissa', exact=True)
                has_native_hint = "accessibilityHint={item.kind === 'routine' && routineDay?.routine_id ? 'Håll inne på en rutinpunkt för att öppna redigeringen.' : undefined}" in DAILY_CHECKLIST_SOURCE
                hint_is_forwarded = 'accessibilityHint={accessibilityHint}' in DAILY_ACTIVITY_SOURCE
                record('routine detail passes the exact hold-to-edit accessibility hint', has_native_hint and hint_is_forwarded,
                       {'native_hint_source': has_native_hint, 'hint_forwarded_to_pressable': hint_is_forwarded,
                        'react_native_web_note': 'RN Web does not expose React Native accessibilityHint as a DOM attribute'})

                routine_checkbox = page.get_by_role('checkbox', name='Rutin Morgonrutin, punkt Kissa, inte klar', exact=True)
                expect(routine_checkbox).to_have_attribute('aria-checked', 'false')
                # A normal press opens the focused manager and preserves its accessible pencil.
                routine_button.click()
                expect(page.get_by_text('Hantera Morgonrutin', exact=True)).to_be_visible()
                expect(page.get_by_role('button', name='Redigera rutin Morgonrutin', exact=True)).to_be_visible()
                record('ordinary routine press opens the focused manager without edit mode',
                       page.get_by_role('textbox', name='Namn på rutin Morgonrutin', exact=True).count() == 0)
                page.screenshot(path=str(OUT / 'checklist-routine-manager-375.png'), full_page=True)
                page.get_by_role('button', name='Stäng', exact=True).first.click()

                # A real held pointer exercises Pressable's long-press responder.
                routine_button = page.get_by_role('button', name='Öppna Rutin Morgonrutin, punkt Kissa', exact=True)
                toggle_calls_before = page.evaluate('window.__routineToggleCalls || 0')
                box = routine_button.bounding_box()
                assert box is not None
                page.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
                page.mouse.down()
                page.wait_for_timeout(750)
                page.mouse.up()
                expect(page.get_by_role('textbox', name='Namn på rutin Morgonrutin', exact=True)).to_be_visible()
                record('longpress opens edit mode without falling through to ordinary onPress', True)
                expect(routine_checkbox).to_have_attribute('aria-checked', 'false')
                toggle_calls_after = page.evaluate('window.__routineToggleCalls || 0')
                record('longpress does not invoke the separate routine checkbox action', toggle_calls_after == toggle_calls_before,
                       {'before': toggle_calls_before, 'after': toggle_calls_after, 'checkbox': routine_checkbox.get_attribute('aria-checked')})
                page.screenshot(path=str(OUT / 'checklist-routine-longpress-edit-375.png'), full_page=True)
                page.get_by_role('button', name='Stäng', exact=True).first.click()

        # Standard Home at 140% text; the app stays naturally scrollable with no horizontal clipping.
        page.goto(home_url(), wait_until='networkidle')
        page.evaluate("""() => {
          document.querySelectorAll('[dir="auto"]').forEach((element) => {
            const style = getComputedStyle(element);
            element.style.fontSize = `${parseFloat(style.fontSize) * 1.4}px`;
            element.style.lineHeight = `${parseFloat(style.lineHeight) * 1.4}px`;
          });
        }""")
        scaled_tiles = visible_destinations(page)
        record(f'140% text does not overflow horizontally at {width}px', page.evaluate('document.documentElement.scrollWidth <= innerWidth'), {'destination_tiles': scaled_tiles})
        page.screenshot(path=str(OUT / f'home-text-140-{width}.png'), full_page=True)
        page.close()

    verify_development_views(browser)
    verify_development_states(browser)
    verify_insights_views(browser)

    # Loading, empty, error, unknown and partial source states keep the full-list control visible.
    for scenario, message in (
        ('loading', None),
        ('empty', 'Skapa en rutin eller välj ett träningssteg att ha med idag.'),
        ('error', 'Dagens uppgifter kunde inte hämtas. Ingen status räknas just nu.'),
        ('unknown', 'Dagens uppgifter är inte tillgängliga ännu.'),
        ('partial', 'Dagens uppgifter är inte tillgängliga ännu.'),
    ):
        page = browser.new_page(viewport={'width': 375, 'height': 844 + 0})
        page.goto(home_url(scenario), wait_until='networkidle')
        expect(page.get_by_test_id('home-open-checklist')).to_be_visible()
        if message:
            expect(page.get_by_text(message, exact=True)).to_be_visible()
        if scenario in ('empty', 'unknown', 'partial'):
            record(f'{scenario} daily source does not show 0/0', page.locator('[role="progressbar"][aria-label$="dagsuppgifter klara"]').count() == 0)
        if scenario == 'error':
            expect(page.get_by_role('button', name='Hämta dagens uppgifter igen', exact=True)).to_be_visible()
        if scenario in ('unknown', 'partial'):
            expect(page.get_by_role('button', name='Hämta dagens uppgifter', exact=True)).to_be_visible()
        page.screenshot(path=str(OUT / f'home-{scenario}-375.png'), full_page=True)
        page.close()
        record(f'{scenario} state keeps one checklist control', True)

    if REVIEW:
        # Seven items preserve the total while the compact Home preview stays at three.
        page = browser.new_page(viewport={'width': 375, 'height': 876})
        page.goto(home_url('seven'), wait_until='networkidle')
        expect(page.get_by_text('2/7 · Framsteg', exact=True)).to_be_visible()
        expect(page.get_by_label('2 av 7 dagsuppgifter klara', exact=True)).to_be_visible()
        expect(page.get_by_role('button', name='Öppna Checklistor', exact=True)).to_be_visible()
        record('seven-item fixture shows total count and keeps only the chevron action',
               page.get_by_test_id('home-open-checklist').count() == 1
               and page.get_by_text('Visa alla', exact=True).count() == 0)
        page.screenshot(path=str(OUT / 'home-seven-items-375.png'), full_page=True)
        page.close()

        # A routine's visible check only follows confirmed persistence; each unresolved result keeps its retry path.
        for mode, message in (
            ('pending', 'Sparar…'),
            ('failed', 'Ändringen sparades inte. Kontrollera anslutningen och försök igen.'),
            ('unknown', 'Vi kunde inte bekräfta om ändringen sparades. Ingen ny bock visas. Kontrollera samma ändring innan du fortsätter.'),
            ('readback', 'Ändringen sparades, men dagens lista kunde inte hämtas. Status räknas först efter en ny avläsning.'),
        ):
            page = browser.new_page(viewport={'width': 375, 'height': 876})
            page.goto(home_url('ready', mode), wait_until='networkidle')
            expect(page.get_by_text(message, exact=True)).to_be_visible()
            checkbox = page.get_by_role('checkbox', name='Rutin Morgonrutin, punkt Kissa, inte klar', exact=True)
            expect(checkbox).to_have_attribute('aria-checked', 'false')
            if mode in ('failed', 'unknown', 'readback'):
                expect(page.get_by_role('button', name='Kontrollera ändringen för Kissa igen', exact=True)).to_be_visible()
            page.screenshot(path=str(OUT / f'home-mutation-{mode}-375.png'), full_page=True)
            record(f'{mode} routine status keeps the unconfirmed checkbox and feedback', True)
            page.close()

        # Exercise the production Home checkbox callback. The harness holds the
        # confirmed activity snapshot until its synthetic success/readback resolves.
        page = browser.new_page(viewport={'width': 375, 'height': 876})
        page.goto(home_url('ready', 'interaction'), wait_until='networkidle')
        unchecked = page.get_by_role('checkbox', name='Rutin Morgonrutin, punkt Kissa, inte klar', exact=True)
        expect(unchecked).to_have_attribute('aria-checked', 'false')
        unchecked.click()
        expect(page.get_by_text('Sparar…', exact=True)).to_be_visible()
        expect(page.get_by_role('checkbox', name='Rutin Morgonrutin, punkt Kissa, inte klar', exact=True)).to_have_attribute('aria-checked', 'false')
        confirmed = page.get_by_role('checkbox', name='Rutin Morgonrutin, punkt Kissa, klar', exact=True)
        expect(confirmed).to_have_attribute('aria-checked', 'true', timeout=5000)
        expect(page.get_by_label('3 av 5 dagsuppgifter klara', exact=True)).to_be_visible()
        page.screenshot(path=str(OUT / 'home-mutation-confirmed-375.png'), full_page=True)
        record('routine interaction stays unchecked while pending, then updates checkbox and count after synthetic confirmation', True)
        page.close()

    # The shorter screen is reachable by scrolling; destinations remain above the fixed menu.
    page = browser.new_page(viewport={'width': 375, 'height': 667 + 0})
    page.goto(home_url(), wait_until='networkidle')
    page.get_by_role('button', name='Öppna Kunskap', exact=True).scroll_into_view_if_needed()
    last_tile = page.get_by_role('button', name='Öppna Kunskap', exact=True).bounding_box()
    nav = page.get_by_role('tablist', name='Huvudmeny').bounding_box()
    record('375x667 Home scroll reaches the last destination above the menu', last_tile is not None and nav is not None and last_tile['y'] + last_tile['height'] <= nav['y'])
    page.screenshot(path=str(OUT / 'home-short-viewport-375.png'), full_page=True)
    page.close()
    browser.close()

report = {'mode': 'review' if REVIEW else 'public', 'evidence_dir': str(OUT), 'results': results, 'failures': failures}
(OUT / 'RESULTS.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(f'RESULTS {len(results) - len(failures)}/{len(results)} PASS; evidence={OUT}')
raise SystemExit(1 if failures else 0)
