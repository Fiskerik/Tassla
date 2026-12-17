from datetime import datetime, timezone
from pathlib import Path
import os
import re

from playwright.sync_api import expect, sync_playwright

base = os.environ.get('TASSLA_UI_BASE_URL', 'http://127.0.0.1:4391/')
out = Path(os.environ.get('TASSLA_UI_EVIDENCE', 'docs/design/evidence/insights-ux-revamp-01'))
out.mkdir(parents=True, exist_ok=True)
errors = []

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True, executable_path=os.environ.get('TASSLA_UI_CHROMIUM', '/usr/bin/chromium'), args=['--no-sandbox', '--allow-file-access-from-files'])

    for width in (390, 375):
        page = browser.new_page(viewport={'width': width, 'height': 844}, device_scale_factor=2)
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(f'{base}?screen=log&logScenario=insights&today=2026-12-06')
        expect(page.get_by_role('heading', name='Insikter')).to_be_visible()
        expect(page.get_by_text('Kiss eller bajs registrerades på 3 dagar.')).to_be_visible()
        expect(page.get_by_role('tablist', name='Diagramtyp').get_by_role('tab', name='Kiss & bajs')).to_be_visible()
        chart_action = page.get_by_role('button', name='Visa kiss- och bajsregistreringar i perioden')
        expect(chart_action).to_be_visible()
        chart_action_box = chart_action.bounding_box()
        assert chart_action_box and chart_action_box['y'] + chart_action_box['height'] <= 844, 'chart CTA should fit in the first iPhone viewport'
        page.screenshot(path=str(out / f'insights-rich-{width}x844.png'))

        chart_action.click()
        expect(page.get_by_role('heading', name='Händelser i perioden')).to_be_visible()
        expect(page.get_by_role('tablist', name='Filtrera händelser')).to_be_visible()
        expect(page.get_by_role('button', name=re.compile('Öppna Olycka,')).first).to_be_visible()
        page.get_by_role('tablist', name='Filtrera händelser').get_by_role('tab', name='Sömn').click()
        expect(page.get_by_role('button', name=re.compile('Öppna Sömn,')).first).to_be_visible()
        expect(page.get_by_role('button', name=re.compile('Öppna Vaken,')).first).to_be_visible()
        page.get_by_role('tablist', name='Filtrera händelser').get_by_role('tab', name='Alla').click()
        expect(page.get_by_role('button', name=re.compile('Öppna Promenad,')).first).to_be_visible()
        page.screenshot(path=str(out / f'insights-all-events-{width}x844.png'))
        page.close()

    page = browser.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    page.goto(f'{base}?screen=log&logScenario=insights-sparse&today=2026-12-06')
    expect(page.get_by_text('1 kiss- eller bajsmarkering i perioden.')).to_be_visible()
    expect(page.get_by_role('button', name='Gå till Logga för idag')).to_be_visible()
    page.goto(f'{base}?screen=log&logScenario=insights-empty&today=2026-12-06')
    expect(page.get_by_text('0 kiss- eller bajsmarkeringar i perioden.')).to_be_visible()
    page.get_by_role('button', name='Visa kiss- och bajsregistreringar i perioden').click()
    expect(page.get_by_text('Inga hämtade händelser av den här typen.')).to_be_visible()
    page.get_by_role('tablist', name='Filtrera händelser').get_by_role('tab', name='Alla').click()
    expect(page.get_by_text('Inga hämtade händelser i perioden.')).to_be_visible()

    page.goto(f'{base}?screen=log&logScenario=insights&insightsState=loading&today=2026-12-06')
    expect(page.get_by_text('Hämtar registreringar…')).to_be_visible()
    page.goto(f'{base}?screen=log&logScenario=insights&insightsState=error&today=2026-12-06')
    expect(page.get_by_role('heading', name='Insikterna kunde inte hämtas')).to_be_visible()
    expect(page.get_by_role('button', name='Försök igen')).to_be_visible()

    page.goto(f'{base}?screen=log&logScenario=insights-paged&today=2026-12-06')
    page.get_by_role('button', name='Visa kiss- och bajsregistreringar i perioden').click()
    expect(page.get_by_role('button', name='Visa fler händelser')).to_be_visible()
    page.get_by_role('button', name='Visa fler händelser').click()
    page.get_by_role('button', name='Hämta fler händelser').click()
    expect(page.get_by_role('button', name='Försök hämta händelser igen')).to_be_visible()
    page.get_by_role('button', name='Försök hämta händelser igen').click()
    page.get_by_role('tablist', name='Filtrera händelser').get_by_role('tab', name='Alla').click()
    expect(page.get_by_text('Visar 11 av 11 hämtade händelser.')).to_be_visible()
    latest = page.get_by_role('button', name=re.compile('Öppna Mat,')).first
    latest.click()
    expect(page.get_by_test_id('center-modal-bottom-sheet').get_by_text('Ändra händelse', exact=True)).to_be_visible()
    assert page.evaluate('window.__tasslaLogViewOptions.preserveEventId') == 'insights-older'
    page.close()

    page = browser.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                            timezone_id='Europe/Stockholm', reduced_motion='reduce')
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.clock.set_fixed_time(datetime(2026, 12, 6, 14, tzinfo=timezone.utc))
    page.goto(f'{base}?screen=log&logScenario=palette&today=2026-12-06')
    selected_date = page.get_by_test_id('log-selected-date')
    today_label = selected_date.inner_text()
    page.get_by_role('button', name='Visa föregående dag', exact=True).click()
    previous_label = selected_date.inner_text()
    assert previous_label != today_label
    page.get_by_role('button', name='Öppna insikter', exact=True).click()
    expect(page.get_by_role('heading', name='Insikter', exact=True)).to_be_visible()
    page.get_by_role('tablist', name='Diagramtyp').get_by_role('tab', name='Sömn', exact=True).click()
    page.get_by_role('button', name='Tillbaka till Logga', exact=True).click()
    expect(selected_date).to_have_text(previous_label)
    assert page.evaluate('window.__tasslaLogWrites ?? 0') == 0
    page.close()
    browser.close()

assert not errors, errors
print('PASS: Insights states, category filters, pagination retry, event detail and return to the same date; synthetic RN Web at 390×844 and 375×844')
