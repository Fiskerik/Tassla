"""Exercise the actual album and timeline in React Native Web with synthetic data."""
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

base = os.environ['TASSLA_UI_BASE_URL'].rstrip('/') + '/?trainingScenario=adaptive&today=2026-12-19&'
out = Path(os.environ['TASSLA_UI_EVIDENCE'])
out.mkdir(parents=True, exist_ok=True)
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('TASSLA_UI_CHROMIUM'))
    for width,height in [(393,852),(402,874),(430,932),(375,667),(440,956)]:
        page = browser.new_page(viewport={'width':width,'height':height},locale='sv-SE',
                                reduced_motion='no-preference' if width == 402 else 'reduce')
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.set_default_timeout(5500)
        tid = page.get_by_test_id
        button = lambda name: page.get_by_role('button',name=name,exact=True)
        tab = lambda name: page.get_by_role('tab',name=name,exact=True)
        timeline = tid('life-timeline')
        history = tid('life-history')
        def capture(name,loc=None):
            if loc: loc.evaluate("el=>el.scrollIntoView({block:'start'})")
            page.wait_for_timeout(410)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.screenshot(path=out/f'{name}-{width}.png')
        page.goto(base+'screen=home&ageExample=week20&reportDemo=full&olderError&progression=confirmed')
        button('Visa utveckling för Luna').click()
        capture('week')
        tab('Tidslinje').click()
        expect(timeline).to_contain_text('Valptiden')
        expect(history).to_contain_text('Vi såg havet')
        expect(history).to_contain_text('Ge namnet en glad klang')
        expect(history).not_to_contain_text('PRIVATE-NOTE')
        capture('now')
        tid('life-ahead').click()
        expect(tid('life-ahead-content')).to_contain_text('Vuxentiden')
        capture('upcoming')
        tid('life-ahead').click()
        capture('moments',history)
        button('Visa äldre händelser').click()
        expect(history).to_contain_text('Kunde inte hämta äldre minnen.')
        history.get_by_role('button',name='Försök igen',exact=True).click()
        expect(history).to_contain_text('Hemma hos oss')
        expect(history).to_contain_text('1 aug 2026')
        capture('older',history.get_by_text('Första gången på bussen'))
        button('Nytt minne').click()
        field = page.get_by_label('Skriv ett minne',exact=True)
        field.fill('Vi hittade en ny stig i skogen.')
        tab('Min vecka').click()
        expect(timeline).to_be_hidden()
        tab('Tidslinje').click()
        expect(field).to_have_value('Vi hittade en ny stig i skogen.')
        capture('edit',field)
        button('Spara minne').click()
        expect(history).to_contain_text('Vi hittade en ny stig')
        expect(timeline).to_contain_text('Minnet är sparat.')
        capture('saved',history)
        button('Alternativ för minne från 19 dec 2026, Vi hittade en ny stig i skogen.').click()
        remove=button('Ta bort minne från 19 dec 2026, Vi hittade en ny stig i skogen.')
        remove.click()
        expect(history).to_contain_text('Vi hittade en ny stig')
        page.evaluate("window.__tasslaAlertActions=['Ta bort']")
        remove.click()
        expect(history).not_to_contain_text('Vi hittade en ny stig')
        button('Nytt minne').click()
        field.fill('Avbrutet')
        button('Avbryt').click()
        expect(history).not_to_contain_text('Avbrutet')
        button('Tillbaka till Hem').click()
        expect(tid('home-week')).to_be_visible()
        button('Visa utveckling för Luna').click()
        tab('Tidslinje').click()
        timeline.get_by_test_id('training-week-plan').get_by_role('button').click()
        expect(tid('development-screen')).to_have_count(0)
        expect(button('Fortsätt med Fånga en liten vändning')).to_be_enabled()
        assert page.evaluate('(window.__tasslaTrainingProgressionOperations ?? []).length') == 0
        capture('exercise')
        if width == 393:
            for age,title in [('stage-six','Unghundstiden'),('stage-two-years','Vuxenlivet'),
                              ('missing','Er resa'),('week20','Inför hemkomsten')]:
                page.goto(base+'screen=development&albumError=true&ageExample='+age+
                          ('&expectedArrival=2027-01-02&reportDemo=full' if age=='week20' else ''))
                tab('Tidslinje').click()
                expect(timeline).to_contain_text(title)
                button('Hämta minnen igen').click()
                expect(button('Nytt minne')).to_be_enabled()
                expect(timeline.get_by_test_id('training-week-plan')).to_have_count(0)
                capture(age)
        print(width,'PASS',flush=True)
        page.close()
    browser.close()
    assert not errors,errors
