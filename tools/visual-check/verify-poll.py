"""Exercise the offline daily trivia, including real touch drags and rollover."""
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

        def open_quiz():
            page.goto(base + '&today=2026-12-23')
            header = by_id('daily-trivia')
            expect(header).to_have_attribute('aria-expanded', 'false')
            expect(by_id('trivia-content')).to_have_count(0)
            page.context.set_offline(True)
            header.click()
            expect(header).to_have_attribute('aria-expanded', 'true')
            expect(by_id('trivia-content')).to_be_visible()
            expect(page.get_by_role('dialog')).to_have_count(0)

        def capture(name):
            by_id('trivia-card').evaluate("el => el.scrollIntoView({block: 'center'})")
            page.wait_for_timeout(330)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.screenshot(path=out / f'trivia-{name}-{width}.png')
            print('PASS', name, width, flush=True)

        def swipe(right):
            box = by_id('trivia-content').bounding_box()
            y = box['y'] + 88
            for i in range(10):
                fraction = (i if right else 9 - i) / 12 + 0.1
                cdp.send('Input.dispatchTouchEvent', {
                    'type': 'touchMove' if i else 'touchStart',
                    'touchPoints': [{'x': box['x'] + fraction * box['width'], 'y': y}],
                })
                page.wait_for_timeout(22)
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})

        open_quiz()
        header = by_id('daily-trivia')
        answers = by_id('trivia-content').get_by_role('radio')
        result = by_id('trivia-result')
        expect(answers).to_have_count(3)
        expect(result).to_have_count(0)
        expect(header).to_contain_text('Vilka färger')
        capture('today')
        assert all(answer.bounding_box()['height'] >= 44 for answer in answers.all())
        answers.first.click()
        expect(result).to_contain_text('Blått och gult är rätt svar')
        expect(answers.nth(1)).to_be_disabled()
        capture('wrong')
        result.get_by_role('button', name='Källor (1)').click()
        expect(result.get_by_role('link')).to_have_count(1)
        result.get_by_role('button', name='Källor (1)').click()
        capture('source-closed')
        swipe(True)
        expect(header).to_contain_text('Gårdagens fråga')
        expect(result).to_have_count(0)
        answers.first.click()
        expect(result).to_contain_text('Rätt!')
        capture('yesterday')
        swipe(False)
        expect(header).to_contain_text('Dagens fråga')
        expect(result).to_contain_text('Blått och gult är rätt svar')
        page.get_by_role('tab', name='Igår, visa frågan').click()
        expect(result).to_contain_text('Rätt!')
        page.get_by_role('tab', name='Idag, visa frågan').click()
        header.click()
        expect(by_id('trivia-content')).to_have_count(0)
        header.click()
        expect(result).to_contain_text('Blått och gult är rätt svar')
        old_title = header.get_attribute('aria-label')
        page.evaluate('window.__homeFirstDayAdvance()')
        expect(header).to_have_attribute('aria-expanded', 'false')
        expect(header).not_to_have_attribute('aria-label', old_title)
        header.click()
        expect(result).to_have_count(0)
        expect(answers).to_have_count(3)
        expect(answers.first).to_be_enabled()
        expect(header).to_contain_text('2025')
        answers.last.click()
        expect(result).to_contain_text('Rätt!')
        expect(result).to_contain_text('8 636')
        capture('statistics')
        page.close()
    browser.close()
    assert not errors, errors
