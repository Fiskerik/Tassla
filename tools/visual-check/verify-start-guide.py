"""Exercise the nonmodal start guide against the synthetic RN Web workspace."""

import json
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


base = os.environ.get('TASSLA_UI_BASE_URL', 'http://127.0.0.1:4173/')
output = Path(os.environ.get('TASSLA_UI_EVIDENCE', 'node_modules/.cache/tassla-start-guide'))
output.mkdir(parents=True, exist_ok=True)
page_errors = []
checks = []
tabs = ('Hem', 'Logg', 'Träning', 'Kunskap', 'Mer')
step_titles = ('Börja på Hem', 'Logga vardagen', 'Träna i små steg', 'Hitta svar', 'Fler verktyg')


def open_route(page, route, extra=''):
    page.goto(f'{base}?screen={route}&homeScenario=product-daily{extra}')


def assert_menu_visible(page):
    menu = page.get_by_role('tablist', name='Huvudmeny', exact=True)
    expect(menu).to_be_visible()
    for label in tabs:
        tab = menu.get_by_role('tab', name=label, exact=True)
        expect(tab).to_be_visible()
        box = tab.bounding_box()
        assert box and box['width'] >= 44 and box['height'] >= 44, (label, box)
        assert box['y'] >= 0 and box['y'] + box['height'] <= page.viewport_size['height'], (label, box)
    return menu


def assert_step(page, index):
    expect(page.get_by_role('heading', name=step_titles[index], exact=True)).to_be_visible()
    expect(page.get_by_text(f'KOM IGÅNG · {index + 1} AV 5', exact=True)).to_be_visible()
    expect(page.get_by_role('tab', name=tabs[index], exact=True)).to_have_attribute('aria-selected', 'true')
    still = page.get_by_test_id('start-guide-still')
    if index == 4:
        expect(still).to_have_count(0)
    else:
        expect(still).to_be_visible()
        image = still.locator('img').first
        expect(image).to_have_count(1)
        assert image.evaluate('async img => { await img.decode(); return img.naturalWidth === 1200 && img.naturalHeight === 800 }')


def capture(page, name):
    page.evaluate('document.fonts.ready')
    page.screenshot(path=str(output / f'{name}.png'))


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=os.environ.get('TASSLA_UI_CHROMIUM', '/usr/bin/chromium'),
        args=['--no-sandbox', '--disable-crash-reporter', '--allow-file-access-from-files'],
    )
    for height in (844, 667):
        page = browser.new_page(viewport={'width': 390, 'height': height}, device_scale_factor=2, reduced_motion='reduce')
        page.on('pageerror', lambda error: page_errors.append(str(error)))
        open_route(page, 'start-guide')
        home = page.get_by_role('region', name='Dagens uppgifter', exact=True)
        expect(home).to_be_visible()
        menu = assert_menu_visible(page)
        expect(page.get_by_text('Kom igång', exact=True)).to_be_visible()
        expect(page.get_by_role('button', name='Visa startguiden, steg 1 av 5', exact=True)).to_be_visible()
        expect(page.get_by_role('button', name='Hoppa över guiden', exact=True)).to_be_visible()
        capture(page, f'notis-390x{height}')
        page.get_by_role('button', name='Visa startguiden, steg 1 av 5', exact=True).click()
        assert_step(page, 0)
        capture(page, f'bubbla-hem-390x{height}')

        for index, label in enumerate(tabs):
            menu.get_by_role('tab', name=label, exact=True).click()
            assert_step(page, index)
            assert_menu_visible(page)
        checks.append(f'Notis och utökad guide låter hela menyn användas vid 390 × {height}')

        menu.get_by_role('tab', name='Träning', exact=True).click()
        assert_step(page, 2)
        page.get_by_role('button', name='Hoppa över guiden', exact=True).click()
        expect(page.get_by_role('heading', name=step_titles[2], exact=True)).to_have_count(0)
        expect(page.get_by_role('tab', name='Träning', exact=True)).to_have_attribute('aria-selected', 'true')
        checks.append(f'Hoppa över lämnar användaren kvar på vald flik vid 390 × {height}')

        open_route(page, 'start-guide')
        page.get_by_role('button', name='Visa startguiden, steg 1 av 5', exact=True).click()
        for index in range(4):
            assert_step(page, index)
            page.get_by_role('button', name=f'Nästa steg: {step_titles[index + 1]}', exact=True).click()
        assert_step(page, 4)
        page.get_by_role('button', name='Avsluta startguiden', exact=True).click()
        expect(page.get_by_role('heading', name=step_titles[4], exact=True)).to_have_count(0)
        expect(page.get_by_role('tab', name='Mer', exact=True)).to_have_attribute('aria-selected', 'true')
        checks.append(f'Nästa följer ordinarie menyordning och Klar stannar på Mer vid 390 × {height}')

        open_route(page, 'more')
        more = page.get_by_role('heading', name='Mer', exact=True)
        guide_entry = page.get_by_role('button', name='Kom igång. En snabb guide till Tassla', exact=True)
        expect(more).to_be_visible()
        guide_entry.click()
        assert_step(page, 0)
        page.get_by_role('button', name='Hoppa över guiden', exact=True).click()
        expect(page.get_by_role('tab', name='Hem', exact=True)).to_have_attribute('aria-selected', 'true')
        expect(page.get_by_test_id('start-guide')).to_have_count(0)
        page.get_by_role('tab', name='Mer', exact=True).click()
        guide_entry.click()
        assert_step(page, 0)
        capture(page, f'mer-ateroppning-390x{height}')
        checks.append(f'Mer öppnar guiden från Hem och Hoppa över stänger guiden vid 390 × {height}')

        open_route(page, 'log', '&guide=true&logScenario=insights')
        expect(page.get_by_role('tab', name='Logg', exact=True)).to_have_attribute('aria-selected', 'true')
        expect(page.get_by_role('heading', name='Insikter', exact=True)).to_be_visible()
        expect(page.get_by_test_id('start-guide')).to_have_count(0)
        expect(page.get_by_test_id('start-guide-tab-hint')).to_have_count(0)
        checks.append(f'Guidebubblan är dold i loggens insikter vid 390 × {height}')
        page.close()

    for preference in ('no-preference', 'reduce'):
        page = browser.new_page(viewport={'width': 390, 'height': 844}, reduced_motion=preference)
        page.on('pageerror', lambda error: page_errors.append(str(error)))
        open_route(page, 'start-guide')
        indicator = page.get_by_test_id('start-guide-tab-hint')
        expect(indicator).to_be_visible()
        # A tab change restarts the pulse so the sample need not race initial page load.
        prelude = '''() => {
          window.guideOpacity = [];
          const end = performance.now() + 1200;
          function sample() {
            const hint = document.querySelector('[data-testid="start-guide-tab-hint"]');
            if (hint) window.guideOpacity.push(Number(getComputedStyle(hint).opacity));
            if (performance.now() < end) requestAnimationFrame(sample);
          }
          requestAnimationFrame(sample);
        }'''
        page.evaluate(prelude)
        page.get_by_role('tab', name='Logg', exact=True).click()
        page.wait_for_timeout(1250)
        opacity = page.evaluate('window.guideOpacity')
        assert opacity and opacity[-1] > 0.99, (preference, opacity)
        assert (min(opacity) < 0.8) == (preference == 'no-preference'), (preference, opacity)
        checks.append(f'Flikens markering avslutar pulsen eller förblir statisk vid {preference}')
        page.close()
    browser.close()

assert not page_errors, page_errors
(output / 'results.json').write_text(json.dumps({'checks': checks, 'pageErrors': page_errors}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
for check in checks:
    print(f'PASS {check}')
