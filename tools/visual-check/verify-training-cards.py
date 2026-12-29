"""Synthetic phone checks for the training program list, milestone and one-tap progression."""
import os
import re
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

base = os.environ['TASSLA_UI_BASE_URL'].rstrip('/') + '/?screen=training&trainingScenario=brush&progression='
out = Path(os.environ['TASSLA_UI_EVIDENCE'])
out.mkdir(parents=True, exist_ok=True)
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('TASSLA_UI_CHROMIUM'))
    for width,height in [(393,852),(375,667),(402,874),(430,932),(440,956)]:
        page = browser.new_page(viewport={'width':width,'height':height},locale='sv-SE',
                                reduced_motion='no-preference' if width == 402 else 'reduce')
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.set_default_timeout(5000)
        tid = page.get_by_test_id
        button = lambda name: page.get_by_role('button',name=name,exact=True)
        step = lambda n: tid('training-timeline-step-frivillig-borstning-'+str(n-1))
        ops = lambda: page.evaluate('window.__tasslaTrainingProgressionOperations ?? []')
        card = page.get_by_role('button',name=re.compile('^Borstning i hundens takt,'))
        def visit(state, open_card=True):
            page.goto(base+state)
            button('Alla övningar').click()
            if open_card: card.click()
        def snap(key):
            page.wait_for_timeout(350)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.screenshot(path=out/f'{key}-{width}.png')
        visit('mixed-programs',False)
        cards = tid('training-all-view').get_by_role('button')
        for index,label in enumerate(['Pågående','Ej startad','Färdig']):
            expect(cards.nth(index)).to_contain_text(label)
        expect(cards.nth(1).get_by_role('progressbar')).to_have_count(0)
        expect(cards.nth(1)).not_to_contain_text('Aktivitetsmarkeringar')
        snap('list')
        card.click()
        expect(step(3)).to_contain_text('Starta övningen')
        expect(step(2)).to_contain_text('Öva igen')
        expect(button('Fortsätt med Invänta en ny inbjudan')).to_have_count(1)
        snap('steps')
        step(3).click()
        expect(tid('training-exercise-step-position')).to_have_text('Steg 3/3')
        expect(tid('training-step-read-only')).to_have_count(0)
        expect(button('Logga ett träningspass för Invänta en ny inbjudan')).to_be_enabled()
        assert len(ops()) == 1 and ops()[0]['action']['kind']=='next'
        assert ops()[0]['action']['stepId']=='frivillig-borstning-1'
        snap('step3')
        visit('confirmable')
        step(2).get_by_role('button').click()
        confirm=tid('training-milestone-ready').get_by_role('button',name=re.compile('^Bekräfta delmålet'))
        confirm.scroll_into_view_if_needed()
        snap('confirm')
        box=confirm.bounding_box()
        assert box['height'] >= 44 and abs(box['x'] + box['width']/2 - width/2) < 1
        confirm.click()
        expect(button('Fortsätt till nästa träningssteg')).to_be_enabled()
        expect(tid('training-exercise-step-position')).to_have_text('Steg 2/3')
        button('Tillbaka').click()
        expect(step(3)).to_contain_text('Starta övningen')
        step(3).click()
        expect(tid('training-exercise-step-position')).to_have_text('Steg 3/3')
        assert [row['action']['kind'] for row in ops()] == ['confirm_step','next']
        if width == 393:
            for state in ['confirmed','paused','confirmable']:
                visit(state)
                step(3).click()
                expect(tid('training-step-read-only')).to_be_visible()
                assert not ops()
            visit('confirmed-current&progressionWrite=failed')
            step(3).click()
            expect(page.get_by_text('Ändringen kunde inte sparas. Försök igen.')).to_be_visible()
            expect(step(3)).to_be_enabled()
            visit('confirmed-current&progressionWrite=unknown-once')
            step(3).click()
            button('Kontrollera samma träningsändring igen').click()
            expect(tid('training-exercise-step-position')).to_have_text('Steg 3/3')
            assert len(ops())==2 and ops()[0]['operationId']==ops()[1]['operationId']
            visit('confirmed-current&progressionWrite=pending&progressionRefresh=delayed')
            step(3).evaluate("el=>{el.click();el.click()}")
            expect(tid('training-journey-timeline')).to_have_count(0)
            expect(tid('training-exercise-step-position')).to_have_text('Steg 3/3')
            assert len(ops())==1
        print(width,'PASS',flush=True)
        page.close()
    browser.close()
    assert not errors,errors
