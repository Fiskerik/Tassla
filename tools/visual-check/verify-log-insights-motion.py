"""Interaction evidence for confirm-only progress, timeline sorting and Insights navigation."""
import os
import re
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

base = os.environ['TASSLA_UI_BASE_URL'].rstrip('/') + '/?screen='
out = Path(os.environ['TASSLA_UI_EVIDENCE'])
out.mkdir(parents=True, exist_ok=True)
errors = []


def button(name):
    return page.get_by_role('button', name=name, exact=True)


def tab(group, name):
    return page.get_by_role('tablist', name=group).get_by_role('tab', name=name, exact=True)


def sample_motion(test_id, trigger, expected):
    page.wait_for_timeout(380)
    page.evaluate("""id => {
      window.framesSeen = [];
      window.sampling = true;
      function sample() {
        const node = document.querySelector('[data-testid="' + id + '"]');
        if (node) {
          const s = getComputedStyle(node);
          window.framesSeen.push(s.transform + ' ' + s.opacity);
        }
        if (window.sampling) requestAnimationFrame(sample);
      }
      sample();
    }""", test_id)
    trigger.click()
    page.wait_for_timeout(470)
    frames = page.evaluate('() => {window.sampling = false; return window.framesSeen}')
    assert len(frames) >= 3, (test_id, frames)
    assert (len(set(frames)) > 1) == expected, (test_id, expected, set(frames))
    assert frames[0] == frames[-1], (test_id, frames[0], frames[-1])
    print(test_id, len(set(frames)), 'distinct states', flush=True)


def capture(name):
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
    page.wait_for_timeout(300)
    page.screenshot(path=str(out / f'{width}-{name}.png'))


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('TASSLA_UI_CHROMIUM'))
    for width, height, reduced in [(390, 844, False), (375, 667, True)]:
        page = browser.new_page(viewport={'width': width, 'height': height}, locale='sv-SE',
                                timezone_id='Europe/Stockholm', reduced_motion='reduce' if reduced else 'no-preference')
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.set_default_timeout(5000)
        page.goto(base + 'home&firstDay=true&state=empty&homeScenario=all-complete')
        button('Planera dagen').click()
        button('Använd exemplet Morgonrutin, 3 punkter').click()
        button('Lägg till idag').click()
        check = page.get_by_role('checkbox', name=re.compile('Gå ut och rasta'))
        expect(check).not_to_be_checked()
        capture('progress-before')
        sample_motion('home-progress-pulse', check, not reduced)
        expect(check).to_be_checked()
        expect(page.get_by_test_id('home-open-progress')).to_contain_text('1/3')
        capture('progress-after')
        sample_motion('home-progress-pulse', check, False)
        expect(check).not_to_be_checked()
        page.get_by_test_id('home-open-progress').click()
        expect(page.get_by_role('heading', name='Dagens framsteg', exact=True)).to_be_visible()

        page.goto(base + 'log&logScenario=palette')
        rows = page.get_by_role('button', name=re.compile('tryck för att ändra'))
        expect(rows.first).to_contain_text('06:50')
        capture('log')
        sample_motion('log-day-transition', button('Äldst först'), not reduced)
        expect(rows.first).to_contain_text('14:00')
        capture('latest')
        button('Anpassa snabbval').click()
        capture('custom')
        button('Mat, Till Fler typer').click()
        button('Klar med snabbval').click()
        expect(button('Logga mat')).to_have_count(0)
        button('Visa fler loggtyper').click()
        expect(button('Logga mat')).to_be_visible()
        assert page.evaluate('window.__tasslaLogWrites ?? 0') == 0
        button('Logga mat').click()
        assert page.evaluate('window.__tasslaLogWrites') == 1

        page.goto(base + 'log&logScenario=insights&today=2026-12-06')
        expect(tab('Diagramtyp', 'Kiss & bajs')).to_be_visible()
        capture('insights')
        sample_motion('insights-chart', tab('Diagramtyp', 'Sömn'), not reduced)
        capture('sleep')
        sample_motion('insights-view', button('Visa alla händelser i perioden'), not reduced)
        expect(page.get_by_text('Kiss eller bajs registrerades', exact=False)).to_have_count(0)
        expect(page.get_by_role('button', name=re.compile('Öppna Promenad,'))).to_be_visible()
        capture('all')
        sample_motion('insights-rows', tab('Filtrera händelser', 'Kiss & bajs'), not reduced)
        expect(page.get_by_role('button', name=re.compile('Öppna Sömn,'))).to_have_count(0)
        capture('events')
        button('Tillbaka till diagrammet').click()
        expect(tab('Diagramtyp', 'Kiss & bajs')).to_have_attribute('aria-selected', 'true')
        button('Tillbaka till Logga').click()
        expect(button('Öppna insikter')).to_be_visible()
        assert page.evaluate('window.__tasslaLogWrites ?? 0') == 0
        assert not errors, errors
        print('PASS', width, 'reduced', reduced, flush=True)
        page.close()
    browser.close()
