"""Check the first viewport and task disclosure in the synthetic RN Web app."""
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

base = os.environ['TASSLA_UI_BASE_URL'].rstrip('/') + '/?screen=home&'
out = Path(os.environ['TASSLA_UI_EVIDENCE'])
out.mkdir(parents=True, exist_ok=True)
errors = []

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('TASSLA_UI_CHROMIUM'))
    for width, height in [(375, 667), (390, 844), (402, 874), (430, 932)]:
        page = browser.new_page(viewport={'width': width, 'height': height}, locale='sv-SE',
                                reduced_motion='reduce' if width in (375, 402) else 'no-preference')
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.set_default_timeout(5000)
        by_id = page.get_by_test_id
        toggle = by_id('home-toggle-tasks')
        stats = by_id('home-open-progress')
        preview = by_id('home-task-preview')
        boxes = page.get_by_role('checkbox')

        def capture(name):
            page.wait_for_timeout(240)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.screenshot(path=out / f'overview-{name}-{width}.png')

        page.clock.set_fixed_time('2026-12-18T18:00:00')
        page.goto(base + 'ageExample=week20&logScenario=insights')
        expect(toggle).to_have_attribute('aria-expanded', 'false')
        expect(preview).to_have_count(0)
        expect(boxes).to_have_count(0)
        expect(stats).to_contain_text('2/5')
        capture('start')
        quick = by_id('home-quick-log')
        expect(quick.get_by_role('button')).to_have_count(4)
        week = by_id('home-week')
        chart = by_id('home-week-chart')
        expect(week).to_have_count(1)
        expect(week).to_contain_text('Din vecka med Luna')
        expect(week).to_contain_text('Se insikter')
        expect(by_id('home-week-evening')).to_be_visible()
        assert week.get_attribute('aria-label').startswith('Din vecka med Luna.')
        expect(chart).to_be_visible()
        assert 'Loggningar per dag' in week.get_attribute('aria-label')
        assert 'Lördag' not in week.get_attribute('aria-label')
        top = week.bounding_box()
        assert top['y'] > by_id('home-dog-portrait').bounding_box()['height']
        assert top['y'] + top['height'] < toggle.bounding_box()['y'] < quick.bounding_box()['y']
        rect = quick.bounding_box()
        assert rect['y'] + rect['height'] < height - 90
        for control in [toggle, stats, by_id('home-dog-portrait')]:
            assert min(control.bounding_box()[dim] for dim in ('height', 'width')) >= 44
        toggle.click()
        expect(toggle).to_have_attribute('aria-expanded', 'true')
        expect(boxes.first).not_to_be_checked()
        capture('open')
        boxes.first.click()
        expect(stats).to_contain_text('3/5')
        toggle.click()
        expect(preview).to_have_count(0)
        expect(stats).to_contain_text('3/5')
        capture('closed')
        toggle.click()
        expect(boxes.first).to_be_checked()
        toggle.click()
        stats.click()
        expect(by_id('daily-progress-screen')).to_be_visible()
        page.get_by_role('button', name='Tillbaka till Hem', exact=True).click()
        expect(toggle).to_have_attribute('aria-expanded', 'false')
        capture('return')

        product = base + 'ageExample=stage-two-years&homeScenario=product-daily&activityManager=true'
        page.goto(product + '&checklistScopeReset=true')
        expect(stats).to_contain_text('3/5')
        expect(preview).to_have_count(0)
        capture('adult')
        toggle.click()
        expect(by_id('home-plan-routines')).to_be_visible()
        expect(by_id('home-open-checklist')).to_be_visible()
        capture('adult-open')
        page.evaluate('window.__homeFirstDayAdvance()')
        expect(page.get_by_text('Inget planerat idag.', exact=True)).to_be_visible()
        expect(boxes).to_have_count(0)
        expect(stats).not_to_contain_text('3/5')
        page.goto(product + '&checklistScopeReset=true')
        toggle.click()
        by_id('home-open-checklist').click()
        page.get_by_role('button', name='Byt hund i testfixture').click()
        expect(page.get_by_text('Milo', exact=True)).to_be_visible()
        expect(week).to_have_count(0)
        expect(toggle).to_have_attribute('aria-expanded', 'false')
        expect(preview).to_have_count(0)

        for state in ['workspaceState=refresh-error', 'dailyMutation=pending', 'dailyMutation=unknown',
                      'state=error', 'state=loading', 'state=empty']:
            page.goto(product + '&' + state)
            expect(preview).to_be_visible()
            expect(toggle).to_have_count(0)
            if state == 'state=empty':
                expect(page.get_by_role('button', name='Planera dagen', exact=True)).to_be_visible()
            if state == 'workspaceState=refresh-error':
                expect(page.get_by_text('Uppdateringen kunde inte hämtas.', exact=False)).to_be_visible()
            capture(state.split('=')[1])
        page.goto(base + 'homeScenario=quick&logScenario=insights-empty')
        expect(week).to_contain_text('Här syns era loggningar')
        expect(chart).to_have_count(0)
        page.get_by_role('button', name='Logga mat', exact=True).click()
        expect(week).to_contain_text('1 loggning')
        expect(chart).to_be_visible()
        assert 'Fredag 1' in week.get_attribute('aria-label')
        capture('first-log')
        quick.get_by_role('button', name='Ångra', exact=True).click()
        expect(week).to_contain_text('Här syns era loggningar')
        expect(chart).to_have_count(0)
        page.goto(base + 'logScenario=insights-paged')
        expect(week).to_be_visible()
        expect(chart).to_have_count(0)
        page.clock.set_fixed_time('2026-12-18T15:00:00')
        page.goto(base + 'ageExample=week20&logScenario=insights')
        expect(by_id('home-week-day')).to_be_visible()
        expect(week).to_contain_text('Din vecka med Luna')
        expect(chart).to_be_visible()
        capture('day')
        page.goto(base + 'articleFixture=true&dogName=Alexanderson&logScenario=insights')
        expect(week).to_contain_text('Din vecka med Alexanderson')
        expect(by_id('home-week-day')).to_be_visible()
        profile_name = page.get_by_text('Alexanderson', exact=True).first.bounding_box()
        assert profile_name['x'] + profile_name['width'] <= by_id('home-dog-portrait').bounding_box()['x']
        capture('long-name')
        page.close()
        assert not errors, errors
        print('PASS overview, disclosure, progress, adult, recovery and empty day', width, flush=True)
    browser.close()
