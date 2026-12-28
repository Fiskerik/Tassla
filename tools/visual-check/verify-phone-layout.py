"""Phone-sized RN Web regression. The synthetic safe area reserves space, without simulating iOS."""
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
    for width, height, top in [(393, 852, 59), (402, 874, 62), (430, 932, 59), (440, 956, 62)]:
        page = browser.new_page(viewport={'width': width, 'height': height}, locale='sv-SE',
                                reduced_motion='reduce')
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.set_default_timeout(4000)
        page.clock.set_fixed_time('2026-12-18T10:00:00')

        def open_screen(query):
            page.goto(base + query)
            page.add_style_tag(content=f'#root {{ box-sizing:border-box; padding: {top}px 0 34px }}')
            page.wait_for_timeout(300)
            page.evaluate("document.fonts.ready")
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')

        def button(name):
            return page.get_by_role('button', name=name, exact=True)

        def header(title):
            heading = page.get_by_role('heading', name=title, exact=True)
            expect(heading).to_be_visible()
            return heading.bounding_box()

        def check_back(title):
            back = page.get_by_role('button', name=re.compile('^Tillbaka')).first
            rect = back.bounding_box()
            label = header(title)
            assert rect['width'] >= 44 and rect['height'] >= 44
            assert rect['x'] + rect['width'] < label['x'] and label['x'] + label['width'] <= width
            assert abs(label['y'] + label['height']/2 - rect['y'] - rect['height']/2) < 2
            return back

        open_screen('start-guide')
        guide = page.get_by_test_id('start-guide').bounding_box()
        quick = page.get_by_test_id('home-quick-log').get_by_role('button')
        expect(quick).to_have_count(4)
        for action in quick.all():
            rect = action.bounding_box()
            assert rect['y'] + rect['height'] + 4 <= guide['y'], (rect, guide)
            assert rect['height'] >= 44 and rect['width'] >= 44
        page.screenshot(path=out / f'guide-fit-{width}.png')
        button('Hoppa över guiden').click()
        page.get_by_test_id('home-week').click()
        button('Se veckans insikter').click()
        check_back('Insikter').click()
        header('Logga')

        open_screen('development&articleFixture=true&dogName=Alexanderson')
        title = page.get_by_role('heading').first.inner_text()
        assert 'Alexanderson' in title, title
        back = check_back(title)
        hero = page.get_by_test_id('development-hero').bounding_box()
        assert hero['y'] > back.bounding_box()['y'] + back.bounding_box()['height'] + 6
        page.screenshot(path=out / f'long-title-{width}.png')
        back.click()
        expect(page.get_by_test_id('home-week')).to_be_visible()

        for route, title in [('progress', 'Dagens framsteg'), ('checklist', 'Dagens uppgifter'),
                             ('planned', 'Planerad hälsa'), ('profile', 'Hundprofil')]:
            open_screen(route)
            check_back(title)
            if route == 'planned':
                button('Visa information om planerade hälsohändelser').click()
                expect(page.get_by_text('Om planerade hälsohändelser', exact=True)).to_be_visible()
            if route == 'progress':
                expect(page.get_by_text('Fredag 18 december', exact=True)).to_be_visible()

        titles = []
        for route, name in [('log&logScenario=palette', 'Logga'), ('training', 'Träning'),
                            ('knowledge', 'Kunskap'), ('more', 'Mer')]:
            open_screen(route)
            titles.append(header(name)['y'])
        assert max(titles) - min(titles) < 2, titles
        open_screen('sign-in')
        submit = button('Skicka inloggningslänk').bounding_box()
        assert submit['y'] + submit['height'] < height - 34
        page.get_by_role('textbox', name='E-postadress').fill('test@example.invalid')
        expect(button('Skicka inloggningslänk')).to_be_enabled()
        print('PASS', width, 'guide, actions, back, long title, headers and sign-in', flush=True)
        page.close()
    assert not errors, errors
    browser.close()
