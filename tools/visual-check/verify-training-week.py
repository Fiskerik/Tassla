"""Exercise the feedback-driven weekly journey with synthetic events in React Native Web."""
import os
import re
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

base = os.environ['TASSLA_UI_BASE_URL'].rstrip('/') + '/?trainingScenario=adaptive&ageExample=week20&'
out = Path(os.environ['TASSLA_UI_EVIDENCE'])
out.mkdir(parents=True, exist_ok=True)
cases = [
    ('practice', 'Vi fortsätter öva', 'Prova när det är tyst i rummet.', 'fortsätta med samma steg'),
    ('early', 'Vi avslutade tidigare', 'Låt valpen vila', 'trygg träning'),
    ('worked', 'Gick som planerat', 'Valpen lystrar', 'Fånga en liten vändning'),
]
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('TASSLA_UI_CHROMIUM'))
    for width,height in [(393,852),(402,874),(375,667)]:
        page = browser.new_page(viewport={'width':width,'height':height},reduced_motion='reduce')
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.set_default_timeout(4500)
        tid = page.get_by_test_id
        button = lambda name: page.get_by_role('button',name=name,exact=True)
        def capture(name,loc):
            loc.evaluate("el=>el.scrollIntoView({block:'center'})")
            page.wait_for_timeout(300)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.screenshot(path=out/f'{name}-{width}.png')
        for key,answer,advice,preview in cases:
            page.goto(base+'screen=training&progression=active')
            tid('training-continue-card').click()
            page.get_by_role('button',name=re.compile('^Logga ett träningspass')).click()
            page.get_by_role('radio',name=answer,exact=True).click()
            button('Spara träningspass').click()
            expect(tid('training-saved-session')).to_be_visible()
            page.get_by_role('tab',name='Hem',exact=True).click()
            page.get_by_role('button',name=re.compile('Öppna veckorapport och minnen')).click()
            plan = tid('training-week-plan')
            expect(plan).to_contain_text(advice)
            capture(key+'-week',plan)
            button('Se utvecklingen').click()
            expect(plan).to_contain_text(advice)
            capture(key+'-now',plan)
            button('Nästa vecka').click()
            expect(plan).to_have_count(0)
            future = tid('training-week-preview')
            expect(future).to_contain_text(preview)
            expect(future.get_by_role('button')).to_have_count(0)
            capture(key+'-future',future)
            button('Till den här veckan').click()
            button('Föregående vecka').click()
            expect(plan).to_have_count(0)
            expect(future).to_have_count(0)
            button('Till den här veckan').click()
            plan.get_by_role('button').click()
            expect(tid('training-priority-guidance')).to_contain_text(advice)
            expect(tid('training-milestone-ready')).to_have_count(int(key=='worked'))
            assert page.evaluate('window.__tasslaTrainingProgressionOperations.map(i=>i.action.kind)') == ['record_session']
            print(width,key,'PASS',flush=True)
        page.close()
    browser.close()
    assert not errors,errors
