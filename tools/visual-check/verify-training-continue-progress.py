"""Synthetic browser checks for the editorial training hero and its truthful progress."""
import json
import os
import re
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

base = os.environ['TASSLA_UI_BASE_URL'].rstrip('/')
base += '' if base.endswith('.html') else '/'
out = Path(os.environ.get('TASSLA_UI_EVIDENCE', 'docs/design/evidence/training-continue-progress-01'))
out.mkdir(parents=True, exist_ok=True)
results, errors = [], []

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('TASSLA_UI_CHROMIUM', '/usr/bin/chromium'), args=['--no-sandbox', '--disable-dev-shm-usage', '--allow-file-access-from-files'])
    cases = [
        ('active', '0 av 3 delmål', 'Fortsätt träna', '0 pass loggade', 0),
        ('confirmed', '1 av 3 delmål', 'Fortsätt träna', '1 pass loggat', 1),
        ('complete', '3 av 3 delmål', 'Fortsätt träna', '0 pass loggade', 3),
        ('paused', '0 av 3 delmål', 'Öppna träningen', '0 pass loggade', 0),
    ]
    for scenario, visible_progress, action, sessions, confirmed_segments in cases:
        page = browser.new_page(viewport={'width': 375, 'height': 844})
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(base + f'?screen=training&trainingScenario=feedback&progression={scenario}', wait_until='networkidle')
        card = page.get_by_test_id('training-continue-card')
        expect(card).to_be_visible()
        expect(card).to_contain_text(action)
        expect(card).to_contain_text(visible_progress)
        expect(card).to_have_attribute('aria-label', re.compile(re.escape(visible_progress.replace(' delmål', ' delmål bekräftade')) + '.*' + re.escape(sessions)))
        track = card.get_by_test_id('training-hero-progress-track')
        expect(track).to_be_visible()
        segments = track.locator(':scope > div')
        expect(segments).to_have_count(3)
        filled_segments = track.evaluate('(element) => [...element.children].filter(segment => segment.firstElementChild.getBoundingClientRect().width > 0.5).length')
        assert filled_segments == confirmed_segments, (scenario, filled_segments)
        actual_image = card.get_by_test_id('training-hero-image-image').locator('img').first
        expect(actual_image).to_have_count(1)
        assert actual_image.evaluate('(element) => element.complete && element.naturalWidth > 0'), 'hero photograph did not decode'
        card.scroll_into_view_if_needed()
        page.screenshot(path=str(out / f'{scenario}-375.png'))
        if scenario == 'paused':
            card.click()
            expect(page.get_by_role('heading', name='Trygg hantering i små steg', exact=True)).to_be_visible()
        results.append(f'{scenario}: honest CTA, compact confirmed count and accessible session count')
        page.close()

    for pending, status in [('pending', 'Sparar ändringen…'), ('unknown', 'Ändringen behöver kontrolleras')]:
        page = browser.new_page(viewport={'width': 375, 'height': 844})
        page.goto(base + f'?screen=training&trainingScenario=feedback&progression=confirmed&completionPending={pending}')
        card = page.get_by_test_id('training-continue-card')
        expect(card).to_contain_text('Öppna träningen')
        expect(card).to_contain_text(status)
        expect(card.get_by_test_id('training-hero-progress-track')).to_have_count(0)
        card.click()
        expect(page.get_by_role('heading', name='Trygg hantering i små steg', exact=True)).to_be_visible()
        results.append(f'{pending}: opens exact training program and does not claim a continuation is ready')
        page.close()

    page = browser.new_page(viewport={'width': 375, 'height': 844})
    page.goto(base + '?screen=training&trainingScenario=feedback')
    expect(page.get_by_test_id('training-continue-card')).to_contain_text('Börja träna')
    hero_program = page.get_by_test_id('training-continue-card').get_attribute('aria-label').split(', ', 1)[1].split('. ', 1)[0]
    expect(page.get_by_test_id('training-continue-card')).to_contain_text(hero_program)
    expect(page.get_by_test_id('training-recommendation-list')).to_be_visible()
    expect(page.get_by_test_id('training-recommendation-list')).not_to_contain_text(hero_program)
    results.append('unstarted: begins a real step, names its program and excludes it from alternatives')
    page.close()

    page = browser.new_page(viewport={'width': 375, 'height': 844})
    page.goto(base + '?screen=training&trainingScenario=recall-draft')
    expect(page.get_by_test_id('training-continue-card')).to_contain_text('Börja träna')
    expect(page.get_by_text('Inga fler rekommendationer', exact=True)).to_be_visible()
    expect(page.get_by_text('Inga övningar tillgängliga ännu', exact=True)).to_have_count(0)
    results.append('single program: no contradictory empty claim when the hero offers a real exercise')
    page.close()

    page = browser.new_page(viewport={'width': 375, 'height': 844})
    page.goto(base + '?screen=training&trainingScenario=no-recommendations&progressionRead=error')
    expect(page.get_by_test_id('training-continue-card')).to_have_count(0)
    expect(page.get_by_test_id('training-overview-empty')).to_be_visible()
    expect(page.get_by_test_id('training-open-all')).to_be_visible()
    results.append('empty/error: no false continue action and catalog remains reachable')
    page.close()

    page = browser.new_page(viewport={'width': 320, 'height': 667})
    page.goto(base + '?screen=training&trainingScenario=feedback&progression=confirmed')
    page.evaluate("""() => document.querySelectorAll('[dir=auto]').forEach(element => {
      const style = getComputedStyle(element);
      element.style.fontSize = `${parseFloat(style.fontSize) * 1.4}px`;
      if (style.lineHeight !== 'normal') element.style.lineHeight = `${parseFloat(style.lineHeight) * 1.4}px`;
    })""")
    action = page.get_by_test_id('training-hero-action')
    action_box = action.bounding_box()
    nav_box = page.get_by_role('tablist', name='Huvudmeny').bounding_box()
    shortcuts_box = page.get_by_test_id('training-program-links').bounding_box()
    hero_box = page.get_by_test_id('training-continue-card').bounding_box()
    assert action_box and nav_box and shortcuts_box and hero_box
    assert action_box['y'] + action_box['height'] <= nav_box['y'], (action_box, nav_box)
    assert shortcuts_box['y'] + shortcuts_box['height'] <= hero_box['y'], (shortcuts_box, hero_box)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.screenshot(path=str(out / 'layout-320x667-text140.png'), full_page=True)
    results.append('320x667 at 140% text: shortcuts remain above hero and the yellow action stays above navigation')
    page.close()
    browser.close()

assert not errors, errors
(out / 'results.json').write_text(json.dumps({'results': results, 'errors': errors, 'limits': 'Synthetic RN Web verifies copy and routes, not native VoiceOver or live progression.'}, ensure_ascii=False, indent=2) + '\n')
print('\n'.join(results))
