"""Verify visible labels, accessible progress and recovery on the synthetic RN Web screens."""
import os
import re
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

base = os.environ['TASSLA_UI_BASE_URL'].rstrip('/') + '/?screen='
out = Path(os.environ['TASSLA_UI_EVIDENCE'])
out.mkdir(parents=True, exist_ok=True)
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('TASSLA_UI_CHROMIUM'))
    for width, height in [(375, 667), (390, 844), (402, 874), (430, 932)]:
        page = browser.new_page(viewport={'width': width, 'height': height}, locale='sv-SE')
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.set_default_timeout(5000)

        def open_screen(query):
            page.goto(base + query)

        def button(name):
            return page.get_by_role('button', name=name, exact=True)

        def capture(name):
            page.wait_for_timeout(300)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.screenshot(path=out / f'clarity-{name}-{width}.png')
            print('PASS', name, width, flush=True)

        open_screen('sign-in')
        button('Fortsätt med Google').click()
        handoff = page.get_by_text(re.compile('Fortsätt i webbläsaren'))
        expect(handoff).to_have_count(1)
        expect(button('Skicka inloggningslänk')).to_be_disabled()
        button('Avbryt Google-inloggning').click()
        expect(handoff).to_have_count(0)
        page.get_by_role('textbox', name='E-postadress').fill('test@example.invalid')
        button('Skicka inloggningslänk').click()
        expect(page.get_by_text(re.compile('Om adressen kan ta emot'))).to_have_count(1)
        capture('email')
        open_screen('sign-in&signinScenario=google-error')
        button('Fortsätt med Google').click()
        expect(page.get_by_text(re.compile('Google-inloggningen kunde inte'))).to_be_visible()
        expect(handoff).to_have_count(0)
        capture('google-error')

        open_screen('profile-create')
        expect(page.get_by_role('heading', name='Hundens profil')).to_be_visible()
        expect(page.get_by_text('Hundens uppgifter', exact=True)).to_have_count(0)
        expect(page.get_by_text('Valfritt', exact=True)).to_have_count(0)
        code = page.get_by_role('button', name=re.compile('Kennelkod.*valfritt'))
        code.click()
        page.get_by_role('textbox', name='Kennelkod').fill('TEST123')
        expect(code).to_contain_text('inte kopplad')
        expect(page.get_by_role('checkbox').first).not_to_be_checked()
        button('Ta bort kennelkod').click()
        expect(code).not_to_contain_text('inte kopplad')
        capture('profile')
        open_screen('profile-edit')
        expect(page.get_by_role('textbox', name='Hundens namn')).to_have_value('Luna')
        expect(page.get_by_text('Hundens uppgifter', exact=True)).to_have_count(0)
        capture('edit')

        open_screen('checklist')
        expect(page.get_by_text('Idag', exact=True)).to_have_count(1)
        expect(page.get_by_role('heading', name=re.compile('^Idag, '))).to_be_visible()
        expect(page.get_by_role('progressbar', name='3 av 7 dagsuppgifter klara')).to_be_visible()
        capture('checklist')

        open_screen('log&logScenario=insights&today=2026-12-06')
        expect(page.get_by_text('Kiss & bajs', exact=True)).to_have_count(1)
        expect(page.get_by_text('30 nov–6 dec 2026', exact=True)).to_be_visible()
        expect(page.get_by_text(re.compile('Visar data till och med'))).to_have_count(0)
        page.get_by_role('tab', name='Sömn', exact=True).click()
        expect(page.get_by_text(re.compile('Markeringar, inte sovtid'))).to_be_visible()
        capture('sleep')
        page.get_by_role('tab', name='Idag', exact=True).click()
        expect(page.get_by_text('6 dec 2026', exact=True)).to_have_count(1)
        capture('today')

        for scenario, step, confirmed in [('complete', 3, 3), ('timeline', 2, 1)]:
            open_screen(f'training&trainingScenario=feedback&progression={scenario}&exercisePreview=63000000-0000-4000-8000-00000000000{step}')
            detail = page.get_by_test_id('training-exercise-page')
            expect(detail.get_by_text(f'Steg {step}/3', exact=True)).to_have_count(1)
            label = f'{confirmed} av 3 delmål bekräftade'
            expect(detail.get_by_text(label, exact=True)).to_have_count(0)
            bar = detail.get_by_role('progressbar', name=label)
            expect(bar).to_be_visible()
            fill = bar.evaluate('''element => {
                const track = element.firstElementChild;
                return track.firstElementChild.getBoundingClientRect().width / track.getBoundingClientRect().width;
            }''')
            assert abs(fill - confirmed / 3) < 0.01, (fill, step, confirmed)
            expect(detail.get_by_text('Trygg träning', exact=True)).to_be_visible()
            capture(scenario)
            button('Tillbaka').click()
            expect(detail).to_have_count(0)
        page.close()
    browser.close()
assert not errors, errors
