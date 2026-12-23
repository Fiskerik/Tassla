"""Synthetic UI journey using actual PublishedTrainingScreen and existing operation fixture."""
import json
import os
import re
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
base = os.environ.get('TASSLA_UI_BASE_URL', 'http://127.0.0.1:5430/app/').rstrip('/')
url_prefix = base + ('?' if base.endswith('.html') else '/?')
out = Path(os.environ.get('TASSLA_UI_EVIDENCE', 'docs/design/evidence/training-pinned-session-01/after'))
out.mkdir(parents=True, exist_ok=True)
errors, results = [], []
with sync_playwright() as p:
    launch_options = {'args': ['--no-sandbox', '--disable-dev-shm-usage']}
    if os.environ.get('TASSLA_UI_CHROMIUM'):
        launch_options['executable_path'] = os.environ['TASSLA_UI_CHROMIUM']
    browser = p.chromium.launch(**launch_options)
    def open_step(query='', width=375, height=844, step_title='Prova en kort beröring', progression='timeline'):
        page = browser.new_page(viewport={'width': width, 'height': height})
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(f'{url_prefix}screen=training&trainingScenario=feedback&progression={progression}{query}')
        return open_step_in_page(page, step_title), page
    def open_step_in_page(page, step_title, expected_session_summary=None):
        active_step = page.get_by_role('button', name=re.compile(r'^(Öppna aktivt steg|Öva igen): ' + re.escape(step_title) + '$'))
        if not active_step.count():
            all_exercises = page.get_by_role('button', name='Alla övningar', exact=True)
            if all_exercises.count():
                all_exercises.click()
            program_button = page.get_by_role('button', name='Trygg hantering i små steg', exact=False).first
            if program_button.count():
                program_button.click()
        if expected_session_summary:
            expect(page.get_by_text(expected_session_summary, exact=True)).to_be_visible()
        active_step.click()
        detail = page.get_by_test_id('training-exercise-page')
        expect(detail).to_be_visible()
        page.wait_for_timeout(400)
        return detail
    def shot(page, name):
        page.wait_for_timeout(350)
        page.screenshot(path=str(out / f'{name}.png'))
    def ops(page):
        return page.evaluate('window.__tasslaTrainingProgressionOperations ?? []')
    def fill_pass(detail, choice='Gick som planerat'):
        detail.get_by_role('button', name=re.compile('^Logga ett träningspass (för|till)')).click()
        detail.get_by_role('radio', name=choice, exact=True).click()
    detail,page=open_step(width=390,height=844,step_title='Låt hunden välja kontakt',progression='active')
    fill_pass(detail,'Vi fortsätter öva')
    detail.get_by_role('button',name='Tillbaka',exact=True).click()
    expect(detail).to_have_count(0)
    assert ops(page)==[], 'closing the exercise page before saving must not write'
    detail=open_step_in_page(page,'Låt hunden välja kontakt')
    expect(detail.get_by_role('heading',name='Mål med övningen',exact=True)).to_be_visible()
    expect(detail.get_by_test_id('training-session-feedback')).to_have_count(0)
    results.append('390x844: dismissing the exercise page discards unsaved feedback and reopens the instruction')
    detail.get_by_role('button',name=re.compile('^Logga ett träningspass (för|till)')).click()
    detail.get_by_role('radio',name='Vi fortsätter öva',exact=True).click()
    detail.get_by_role('button',name='Avbryt passloggning',exact=True).click()
    expect(detail.get_by_role('heading',name='Mål med övningen',exact=True)).to_be_visible()
    expect(detail.get_by_text('Ge utrymme för frivillig kontakt utan att locka närmare.',exact=True)).to_be_visible()
    assert ops(page)==[], 'cancelling the first pass must not write'
    fill_pass(detail,'Vi fortsätter öva')
    detail.get_by_role('button',name='Spara träningspass',exact=True).click()
    expect(detail).to_have_count(0)
    assert [item['action']['kind'] for item in ops(page)]==['record_session']
    page.get_by_test_id('training-saved-session').get_by_role('button',name='Stäng passbekräftelsen').click()
    detail=open_step_in_page(page,'Låt hunden välja kontakt','1 pass loggat · 0/3 delmål')
    fill_pass(detail,'Vi fortsätter öva')
    expect(detail.get_by_role('button',name='Avbryt passloggning',exact=True)).to_be_enabled()
    detail.get_by_role('button',name='Avbryt passloggning',exact=True).click()
    expect(detail.get_by_role('heading',name='Mål med övningen',exact=True)).to_be_visible()
    expect(detail.get_by_text('Ge utrymme för frivillig kontakt utan att locka närmare.',exact=True)).to_be_visible()
    assert len(ops(page))==1, 'cancelling a repeated pass must not add an operation'
    fill_pass(detail,'Vi fortsätter öva')
    detail.get_by_role('button',name='Spara träningspass',exact=True).click()
    expect(detail).to_have_count(0)
    assert [item['action']['kind'] for item in ops(page)]==['record_session','record_session']
    page.get_by_test_id('training-saved-session').get_by_role('button',name='Stäng passbekräftelsen').click()
    detail=open_step_in_page(page,'Låt hunden välja kontakt','2 pass loggade · 0/3 delmål')
    expect(detail.get_by_role('button',name=re.compile('^Logga ett träningspass till'))).to_be_visible()
    assert len(ops(page))==2, 'reopening the exact active step must preserve both saved passes'
    shot(page,'cancel-first-repeat-and-revisit-390x844')
    results.append('390x844: cancel first and repeated pass returns to full instruction without writes; exact step reopens with two saved sessions')
    page.close()
    detail,page=open_step(width=375,height=667,step_title='Låt hunden välja kontakt',progression='active')
    action=detail.get_by_role('button',name=re.compile('^Logga ett träningspass för'))
    expect(page.get_by_test_id('center-modal-bottom-sheet')).to_have_count(0)
    expect(detail.get_by_role('button',name='Tillbaka',exact=True)).to_be_in_viewport()
    action.scroll_into_view_if_needed()
    expect(action).to_be_in_viewport()
    action.click()
    expect(detail.get_by_test_id('training-session-feedback')).to_be_in_viewport()
    expect(detail.get_by_role('button',name='Spara träningspass',exact=True)).to_be_in_viewport()
    results.append('375x667: one scroll reaches the pass action and feedback opens at the top')
    page.close()
    for width, height in [(390,844), (430,844), (375,667)]:
        detail, page = open_step(width=width,height=height)
        label=f'{width}x{height}'
        image=detail.get_by_test_id('training-exercise-banner')
        title=detail.get_by_role('heading',name='Prova en kort beröring',exact=True)
        before=[image.bounding_box(),title.bounding_box()]
        confirm = detail.get_by_role('button',name='Bekräfta delmålet för Prova en kort beröring').bounding_box()
        assert 44 <= confirm['width'] < width * .7 and confirm['height'] >= 44
        shot(page,f'reading-{label}')
        detail.get_by_role('button',name=re.compile('^Logga ett träningspass (för|till)')).scroll_into_view_if_needed()
        after=[image.bounding_box(),title.bounding_box()]
        for a,b in zip(before,after):
            assert b['y'] <= a['y'] + 1 and abs(a['height']-b['height']) < 1,(a,b)
        shot(page,f'scrolled-{label}')
        fill_pass(detail)
        detail.get_by_role('button',name='Spara träningspass',exact=True).click()
        expect(detail).to_have_count(0)
        card=page.get_by_test_id('training-saved-session')
        expect(card.get_by_text('Passet sparat',exact=True)).to_be_visible()
        expect(card.get_by_text('Prova en kort beröring',exact=True)).to_be_visible()
        expect(card.get_by_role('button',name='Bekräfta delmålet för Prova en kort beröring')).to_be_visible()
        assert [x['action']['kind'] for x in ops(page)]==['record_session']
        confirm = card.get_by_role('button',name='Bekräfta delmålet för Prova en kort beröring').bounding_box()
        assert 44 <= confirm['width'] < width * .7 and confirm['height'] >= 44
        shot(page,f'pass-saved-{label}')
        card.get_by_role('button',name='Bekräfta delmålet för Prova en kort beröring').click()
        expect(card).to_have_count(0)
        assert [x['action']['kind'] for x in ops(page)]==['record_session','confirm_step']
        results.append(f'{label}: photo and title scroll together, saved-only close/card, explicit separate milestone')
        page.close()
    for choice in ['Vi fortsätter öva','Vi avslutade tidigare']:
        detail,page=open_step(step_title='Prova en kort beröring');fill_pass(detail,choice);detail.get_by_role('button',name='Spara träningspass',exact=True).click()
        expect(detail).to_have_count(0)
        card=page.get_by_test_id('training-saved-session');expect(card.get_by_role('button',name='Bekräfta delmålet för Prova en kort beröring')).to_have_count(0)
        assert [x['action']['kind'] for x in ops(page)]==['record_session']
        card.get_by_role('button',name='Stäng passbekräftelsen').click();expect(card).to_have_count(0)
        results.append(choice+': save closes, no milestone offer, dismiss works');page.close()
    detail,page=open_step('&progressionWrite=pending');fill_pass(detail);detail.get_by_role('button',name='Spara träningspass',exact=True).click()
    expect(detail).to_be_visible();expect(detail.get_by_role('button',name='Avbryt passloggning',exact=True)).to_have_count(0)
    expect(detail.get_by_role('radio',name='Gick som planerat',exact=True)).to_be_disabled()
    expect(page.get_by_test_id('training-saved-session')).to_have_count(0);expect(detail).to_have_count(0)
    results.append('Pending keeps detail until saved receipt and disables feedback/cancel');page.close()
    detail,page=open_step('&progressionWrite=failed-session');fill_pass(detail);detail.get_by_role('button',name='Spara träningspass',exact=True).click()
    expect(detail.get_by_text('Ändringen kunde inte sparas. Försök igen.',exact=True)).to_be_visible()
    expect(detail.get_by_role('button',name='Spara träningspass',exact=True)).to_be_enabled()
    expect(page.get_by_test_id('training-saved-session')).to_have_count(0);shot(page,'failed-session')
    detail.get_by_role('button',name='Avbryt passloggning',exact=True).click()
    expect(detail.get_by_role('heading',name='Mål med övningen',exact=True)).to_be_visible()
    fill_pass(detail)
    expect(detail.get_by_text('Ändringen kunde inte sparas. Försök igen.',exact=True)).to_have_count(0)
    results.append('Failed: cancel returns to instruction and a new pass clears stale error');page.close()
    detail,page=open_step('&progressionWrite=unknown-session-once');fill_pass(detail);detail.get_by_role('button',name='Spara träningspass',exact=True).click()
    expect(page.get_by_test_id('training-saved-session')).to_have_count(0)
    expect(detail.get_by_role('button',name='Avbryt passloggning',exact=True)).to_have_count(0)
    expect(detail.get_by_test_id('training-session-feedback')).to_have_count(0)
    detail.get_by_role('button',name='Kontrollera samma träningsändring igen').click()
    expect(detail).to_have_count(0);expect(page.get_by_test_id('training-saved-session')).to_be_visible()
    operations=ops(page);assert len(operations)==2 and operations[0]['operationId']==operations[1]['operationId']
    shot(page,'same-operation-retry-saved');results.append('Unknown keeps detail; same-operation retry saved closes and shows exact step card');page.close()
    browser.close()
assert not errors,errors
(out/'results.json').write_text(json.dumps({'results':results,'page_errors':errors,'limits':'Synthetic RNWeb; native behavior unverified; no live database'},ensure_ascii=False,indent=2)+'\n')
print('\n'.join(results))
