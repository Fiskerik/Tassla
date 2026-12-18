"""Exercise the actual startup scene against mocked readiness, without an account."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

base = os.environ['TASSLA_UI_BASE_URL']
evidence = Path(os.environ['TASSLA_UI_EVIDENCE'])
evidence.mkdir(parents=True, exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('TASSLA_UI_CHROMIUM'))
    for width, height in [(375, 667), (390, 844), (402, 874), (430, 932)]:
        page = browser.new_page(viewport={'width': width, 'height': height}, reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(base + '/#launch')
        status = page.get_by_role('progressbar')
        assert status.inner_text() == 'Öppnar appen…'
        ball = page.get_by_test_id('startup-ball')
        puppy = page.get_by_test_id('startup-puppy')
        start = ball.bounding_box()
        page.wait_for_timeout(525)
        assert start == ball.bounding_box()
        assert page.evaluate('document.images.length > 0 && [...document.images].every(i => i.naturalWidth)')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert status.bounding_box()['y'] < height - 48
        page.screenshot(path=evidence / f'launch-{width}.png')
        print('PASS', width, 'still, decoded, readable')
        page.emulate_media(reduced_motion='no-preference')
        page.evaluate("location.hash='dogs'")
        page.get_by_text('Hämtar hunduppgifter…').wait_for()
        page.wait_for_function("""() => document.querySelector('[data-testid=startup-ball]').getBoundingClientRect().left > innerWidth/2+40""", timeout=5000)
        assert puppy.is_visible()
        page.screenshot(path=evidence / f'dogs-{width}.png')
        page.emulate_media(reduced_motion='reduce')
        page.wait_for_timeout(250)
        assert ball.bounding_box() == start
        page.wait_for_timeout(450)
        assert ball.bounding_box() == start
        print('PASS', width, 'ball crosses and stops on preference change')
        page.emulate_media(reduced_motion='no-preference')
        page.evaluate("location.hash='finishing'")
        page.get_by_text('Förbereder vyn…').wait_for()
        page.evaluate("location.hash='ready'")
        page.get_by_text('Hem', exact=True).wait_for(timeout=1000)
        assert not status.count() and not ball.count() and not errors, errors
        print('PASS', width, 'ready replaces scene')
        page.close()
    browser.close()
