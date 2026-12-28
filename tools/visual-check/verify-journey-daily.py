"""Exercise the daily home journey against the synthetic RN Web preview."""
import os
import re
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

base = os.environ['TASSLA_UI_BASE_URL'].rstrip('/') + '/?screen='
out = Path(os.environ['TASSLA_UI_EVIDENCE'])
out.mkdir(parents=True, exist_ok=True)
public = os.environ.get('TASSLA_PUBLIC_CHECK') == 'true'
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('TASSLA_UI_CHROMIUM'))
    for width, height in [(375, 667), (390, 844), (402, 874), (430, 932)]:
        page = browser.new_page(viewport={'width': width, 'height': height}, locale='sv-SE')
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.set_default_timeout(4300)
        by_id = page.get_by_test_id

        def button(name):
            return page.get_by_role('button', name=name, exact=True)

        def capture(name):
            page.wait_for_timeout(240)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.screenshot(path=out / f'{name}-{width}.png')
            print('PASS', name, width, flush=True)

        page.goto(base + 'home&ageExample=week20')
        expect(by_id('daily-trivia')).to_have_count(1)
        expect(by_id('daily-question')).to_have_count(0 if public else 1)
        if public:
            expect(by_id('daily-food')).to_have_count(0)
            assert 'UTKAST' not in page.locator('body').inner_text().upper()
            capture('public')
            by_id('daily-trivia').click()
            expect(by_id('trivia-content').get_by_role('radio')).to_have_count(3)
            page.goto(base + 'development&ageExample=stage-two-years&trainingScenario=journey')
            weeks = by_id('journey-weeks')
            expect(weeks).to_contain_text('2 år · Vuxen')
            photo = by_id('development-hero').bounding_box()
            assert photo['y'] == weeks.bounding_box()['y']
            assert photo['height'] < weeks.bounding_box()['height']
            expect(by_id('development-age-timeline')).to_have_count(0)
            toggle = by_id('focus-toggle')
            expect(toggle).to_contain_text('Automatiskt')
            toggle.click()
            assert button('Nosa').bounding_box()['y'] < button('Koppla av').bounding_box()['y']
            button('Koppla av').click()
            expect(toggle).to_have_attribute('aria-expanded', 'false')
            expect(toggle).to_contain_text('Koppla av')
            toggle.click()
            expect(button('Koppla av')).to_have_attribute('aria-selected', 'true')
            button('Automatiskt').click()
            expect(toggle).to_contain_text('Automatiskt')
            page.close()
            continue
        expect(by_id('daily-food')).to_have_count(1)
        expect(by_id('home-task-preview')).to_have_count(0)
        capture('home')
        by_id('home-toggle-tasks').click()
        expect(by_id('home-vertical-progress')).to_have_count(1)
        if width == 390:
            track = by_id('home-vertical-progress')
            expect(track).to_have_attribute('aria-label', '2 av 5 dagsuppgifter klara')
            def fill():
                return track.evaluate("e => e.firstElementChild.offsetHeight / e.offsetHeight")
            assert abs(fill() - 0.4) < 0.01
            page.get_by_role('checkbox').first.click()
            expect(track).to_have_attribute('aria-label', '3 av 5 dagsuppgifter klara')
            assert abs(fill() - 0.6) < 0.01
            capture('checked')
            page.get_by_role('checkbox').first.click()
        question = by_id('daily-question').get_by_role('button').first
        food = by_id('daily-food').get_by_role('button').first
        question.click()
        expect(question).to_have_attribute('aria-expanded', 'true')
        by_id('daily-question').evaluate("e => e.scrollIntoView({block:'center'})")
        capture('answer')
        food.click()
        expect(question).to_have_attribute('aria-expanded', 'false')
        expect(food).to_have_attribute('aria-expanded', 'true')
        by_id('daily-food').get_by_text('Källor (1)').click()
        expect(by_id('daily-food').get_by_role('link')).to_have_count(1)
        capture('food')
        food.click()
        button('Visa utveckling för Luna').click()
        expect(by_id('journey-weeks')).to_contain_text('20 veckor')
        capture('development')
        button('Nästa vecka').click()
        expect(by_id('journey-weeks')).to_contain_text('4 månader')
        expect(by_id('development-age-pill')).to_contain_text('20 veckor')
        capture('future')
        button('Till den här veckan').click()
        button('Föregående vecka').click()
        expect(by_id('journey-weeks')).to_contain_text('19 veckor')
        button('Tillbaka till Hem').click()
        expect(by_id('home-week')).to_have_count(1)
        expect(by_id('home-week')).to_be_in_viewport()
        assert by_id('home-week').bounding_box()['y'] < by_id('home-toggle-tasks').bounding_box()['y']
        capture('week')
        by_id('home-week').click()
        button('Se veckans insikter').click()
        expect(page.get_by_text('Insikter', exact=True).first).to_be_visible()
        capture('insights')

        page.goto(base + 'knowledge')
        button('Öppna Vanliga frågor').click()
        button('Kostråd').click()
        expect(by_id('library-chocolate')).to_contain_text('Kontakta veterinär omedelbart')
        by_id('library-chocolate').get_by_role('button').first.click()
        by_id('library-chocolate').evaluate("e => e.scrollIntoView({block:'center'})")
        capture('library')
        button('Vardagsfrågor').click()
        expect(by_id('library-chocolate')).to_have_count(0)
        expect(by_id('library-reward')).to_have_count(1)
        page.goto(base + 'knowledge')
        button('Öppna listor för valpens fas').click()
        expect(by_id('phase-vertical-progress').first).to_be_visible()
        capture('phase')
        page.goto(base + 'checklist')
        expect(by_id('daily-checklist-progress')).to_have_count(1)
        capture('checklist')
        page.goto(base + 'home&homeScenario=quick&state=empty')
        button('Logga mat').click()
        expect(by_id('home-quick-log')).to_contain_text('Mat har loggats')
        capture('saved')
        if width == 390:
            page.wait_for_timeout(2050)
            button('Logga mat').click()
            expect(button('Logga igen')).to_be_visible()
            capture('duplicate')
            button('Avbryt').click()
        button('Ångra').click()
        expect(by_id('home-quick-log')).to_contain_text('Loggningen är ångrad')
        capture('undo')
        if width == 390:
            for scenario, label in [('unsure', 'Kontrollera'), ('failed', 'Försök igen')]:
                page.goto(base + 'home&homeScenario=quick&state=empty&logScenario=accident-' + scenario)
                button('Logga kiss').click()
                expect(button('Logga mat')).to_be_disabled()
                capture(scenario)
                by_id('home-quick-log').get_by_text(label, exact=True).click()
                expect(by_id('home-quick-log')).to_contain_text('Kiss har loggats')
            def daily_pair():
                return tuple(by_id('daily-' + kind).inner_text() for kind in ['question', 'food'])
            page.goto(base + 'home&today=2026-12-18&ageExample=week20')
            first = daily_pair()
            page.reload()
            assert first == daily_pair()
            page.goto(base + 'home&today=2026-12-19&ageExample=week20')
            assert all(a != b for a, b in zip(first, daily_pair()))
            page.goto(base + 'development&ageExample=stage-two-years')
            expect(by_id('journey-weeks')).to_be_visible()
            capture('adult')
            page.goto(base + 'development&ageExample=invalid')
            expect(by_id('development-screen')).to_be_visible()
            expect(by_id('journey-weeks')).to_have_count(0)
        page.close()
    browser.close()
    assert not errors, errors
