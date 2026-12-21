"""Exercise the synthetic poll, including real touch drags and recovery."""
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

base = os.environ['TASSLA_UI_BASE_URL'].rstrip('/') + '/?screen=home&ageExample=week20'
out = Path(os.environ['TASSLA_UI_EVIDENCE'])
out.mkdir(parents=True, exist_ok=True)
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('TASSLA_UI_CHROMIUM'))
    for width, height in [(393, 852), (390, 844), (375, 667), (402, 874), (430, 932)]:
        page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=True, locale='sv-SE')
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.set_default_timeout(3900)
        by_id = page.get_by_test_id
        cdp = page.context.new_cdp_session(page)

        def open_poll(scenario='normal'):
            page.goto(base + '&poll=' + scenario)
            header = by_id('daily-poll')
            expect(header).to_have_attribute('aria-expanded', 'false')
            expect(by_id('poll-content')).to_have_count(0)
            header.click()
            expect(header).to_have_attribute('aria-expanded', 'true')
            expect(by_id('poll-card').get_by_test_id('poll-content')).to_be_visible()
            expect(page.get_by_role('dialog')).to_have_count(0)

        def capture(name):
            by_id('poll-card').evaluate("el => el.scrollIntoView({block: 'center'})")
            page.wait_for_timeout(330)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.screenshot(path=out / f'poll-{name}-{width}.png')
            print('PASS', name, width, flush=True)

        def swipe(right):
            box = by_id('poll-content').bounding_box()
            y = box['y'] + 88
            for i in range(10):
                fraction = (i if right else 9 - i) / 12 + 0.1
                cdp.send('Input.dispatchTouchEvent', {
                    'type': 'touchMove' if i else 'touchStart',
                    'touchPoints': [{'x': box['x'] + fraction * box['width'], 'y': y}],
                })
                page.wait_for_timeout(22)
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})

        open_poll()
        vote = page.get_by_role('button', name='Rösta', exact=True)
        expect(vote).to_have_count(0)
        expect(page.get_by_role('radio')).to_have_count(3)
        capture('today')
        preview = page.get_by_role('button', name='Övrigt eller vet ej. Visa svar utan att rösta')
        back = page.get_by_role('button', name='Tillbaka till frågan')
        preview.click()
        expect(by_id('poll-results')).to_contain_text('15 svar')
        expect(vote).to_have_count(0)
        expect(by_id('poll-content')).not_to_contain_text('Din röst är räknad')
        capture('preview')
        back.click()
        expect(vote).to_have_count(0)
        swipe(True)
        expect(by_id('poll-results')).to_be_visible()
        capture('yesterday')
        expect(page.get_by_role('radio')).to_have_count(0)
        swipe(False)
        page.get_by_role('radio').first.click()
        expect(by_id('poll-content')).to_contain_text('Din röst är räknad')
        expect(by_id('poll-card').get_by_test_id('poll-results')).to_contain_text('15 svar')
        expect(page.get_by_role('radio')).to_have_count(0)
        expect(page.get_by_role('dialog')).to_have_count(0)
        capture('receipt')
        by_id('daily-poll').click()
        expect(by_id('daily-poll')).to_have_attribute('aria-expanded', 'false')
        expect(by_id('poll-content')).to_have_count(0)
        capture('collapsed')
        by_id('daily-poll').click()
        expect(by_id('poll-card').get_by_test_id('poll-results')).to_be_visible()
        expect(by_id('poll-content')).to_contain_text('Din röst är räknad')
        page.get_by_role('tab', name='Igår, visa resultat').click()
        expect(by_id('poll-results')).to_be_visible()
        page.get_by_role('tab', name='Idag, visa frågan').click()
        expect(vote).to_have_count(0)
        old_title = by_id('daily-poll').get_attribute('aria-label')
        page.evaluate('window.__homeFirstDayAdvance()')
        expect(by_id('daily-poll')).to_have_attribute('aria-expanded', 'false')
        expect(by_id('daily-poll')).not_to_have_attribute('aria-label', old_title)
        expect(by_id('poll-results')).to_have_count(0)
        by_id('daily-poll').click()
        expect(page.get_by_role('radio')).to_have_count(3)
        expect(by_id('poll-content')).not_to_contain_text('Din röst är räknad')
        capture('next-day')
        if width == 390:
            open_poll('few')
            preview.click()
            expect(by_id('poll-content')).to_contain_text('när minst fem har svarat')
            expect(by_id('poll-results')).to_have_count(0)
            back.click()
            expect(vote).to_have_count(0)
            page.get_by_role('radio').first.click()
            expect(by_id('poll-content')).to_contain_text('Din röst är räknad')
            expect(by_id('poll-content')).to_contain_text('när minst fem har svarat')
            page.get_by_role('tab', name='Igår, visa resultat').click()
            expect(by_id('poll-content')).to_contain_text('Minst fem behövs')
            expect(by_id('poll-results')).to_have_count(0)
            capture('few')
            open_poll('uncertain')
            page.get_by_role('radio').first.click()
            expect(by_id('poll-content')).to_contain_text('Vi vet inte')
            page.get_by_role('button', name='Kontrollera omröstningen').click()
            expect(by_id('poll-content')).to_contain_text('Din röst är räknad')
            open_poll('error')
            expect(by_id('poll-content')).to_contain_text('Kunde inte hämta')
            expect(by_id('poll-results')).to_have_count(0)
            capture('error')
        page.close()
    browser.close()
    assert not errors, errors
