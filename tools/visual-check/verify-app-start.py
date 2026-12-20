"""Run AppFlow in the app-start.tsx build with controlled service responses."""
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

base = os.environ['TASSLA_UI_BASE_URL'].rstrip('/') + '/'
out = Path(os.environ['TASSLA_UI_EVIDENCE'])
out.mkdir(parents=True, exist_ok=True)
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('TASSLA_UI_CHROMIUM'))
    page = browser.new_page(viewport={'width': 393, 'height': 852}, locale='sv-SE')
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(1600)
    ball = page.get_by_test_id('startup-ball')

    def visible(text):
        page.get_by_text(text, exact=True).wait_for()

    def session(status):
        page.evaluate('s => changeSession(s)', status)

    def settle(index=0, dogs='[{id:"Luna"}]'):
        page.wait_for_function(f'pendingDogs.length > {index}')
        page.evaluate(f'pendingDogs[{index}].resolve({dogs})')

    def start():
        ball.wait_for()
        page.evaluate("""() => {
            window.firstBall = document.querySelector('[data-testid=startup-ball]');
            window.started = performance.now();
        }""")

    def elapsed():
        return page.evaluate('performance.now() - started')

    def finish(where):
        visible('Välkommen!')
        assert not page.get_by_role('progressbar').count()
        assert not page.locator('[aria-busy=true]').count()
        assert page.evaluate('firstBall.isConnected')
        pos = ball.bounding_box()
        page.wait_for_timeout(410)
        assert pos != ball.bounding_box()
        page.screenshot(path=out / ('welcome-' + where + '.png'))
        page.wait_for_timeout(max(0, 3650 - elapsed()))
        assert page.evaluate('firstBall.isConnected')
        visible(where)
        duration = elapsed()
        assert 3850 < duration < 4700, duration
        assert ball.count() == 0
        print('PASS', where, round(duration), 'ms', flush=True)

    page.goto(base)
    start()
    page.wait_for_timeout(650)
    session('signedIn')
    visible('Hämtar hunduppgifter…')
    settle()
    assert elapsed() < 2000
    finish('Hem Luna')

    session('signedOut')
    visible('Logga in')
    session('signedIn')
    start()
    settle(1, '[]')
    finish('Skapa profil')

    page.goto(base)
    start()
    session('signedOut')
    finish('Logga in')

    page.goto(base + '?initial=signedIn')
    start()
    page.wait_for_timeout(5100)
    visible('Hämtar hunduppgifter…')
    assert page.evaluate('firstBall.isConnected')
    settle()
    visible('Hem Luna')
    assert elapsed() < 6200
    print('PASS slow fetch without second delay', round(elapsed()), 'ms', flush=True)

    page.goto(base + '?initial=signedIn&icons=pending')
    start()
    settle()
    visible('Förbereder vyn…')
    page.wait_for_timeout(4300)
    assert page.evaluate('firstBall.isConnected')
    assert not page.get_by_text('Välkommen!', exact=True).count()
    page.evaluate('finishIcons()')
    visible('Hem Luna')
    assert elapsed() < 5400
    page.goto(base + '?initial=signedIn&icons=error')
    settle()
    visible('Ikonerna kunde inte laddas. Starta om appen och försök igen.')
    assert not ball.count()
    print('PASS delayed icons keep the same scene, icon error exits immediately', flush=True)

    page.goto(base + '?initial=signedIn')
    page.wait_for_function('pendingDogs.length === 1')
    page.evaluate('pendingDogs[0].reject()')
    page.get_by_role('button', name='Försök igen').click()
    settle(1)
    visible('Hem Luna')
    page.goto(base)
    session('unavailable')
    visible('Tassla vilar en stund')
    page.goto(base + '?initial=signedOut')
    visible('Logga in')
    assert not ball.count()
    print('PASS immediate error, retry and signed-out return', flush=True)

    session('signedIn')
    settle()
    visible('Välkommen!')
    session('signedOut')
    visible('Logga in')
    session('signedIn')
    page.wait_for_function('pendingDogs.length === 2')
    page.evaluate("changeSession('signedIn','second')")
    settle(1, '[{id:"old"}]')
    visible('Hämtar hunduppgifter…')
    settle(2)
    visible('Välkommen!')
    page.emulate_media(reduced_motion='reduce')
    visible('Hem Luna')
    page.goto(base + '?initial=signedIn')
    settle()
    visible('Hem Luna')
    assert not errors, errors
    print('PASS logout, account change, late response and reduced motion', flush=True)
    browser.close()
