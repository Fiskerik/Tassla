"""Verify daily routine shortcuts against the local review fixture."""
import os
import re
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

base = os.environ['TASSLA_UI_BASE_URL'].rstrip('/') + '/?screen=home&homeScenario=product-daily&activityManager=true'
out = Path(os.environ['TASSLA_UI_EVIDENCE'])
out.mkdir(parents=True, exist_ok=True)
errors = []


def button(name):
    return page.get_by_role('button', name=name, exact=True)


def capture(name):
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
    page.screenshot(path=str(out / f'{width}-{name}.png'))


def add_point(number, label):
    button('Lägg till punkt').click()
    field = page.get_by_role('textbox', name=f'Checklistepunkt {number}', exact=True)
    expect(field).to_be_focused()
    field.fill(label)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('TASSLA_UI_CHROMIUM'))
    for width, height in [(375, 667), (390, 844), (402, 874), (430, 932)]:
        page = browser.new_page(viewport={'width': width, 'height': height}, locale='sv-SE',
                                timezone_id='Europe/Stockholm', reduced_motion='reduce')
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.set_default_timeout(4000)
        page.goto(base)
        page.get_by_test_id('home-toggle-tasks').click()
        plan = page.get_by_test_id('home-plan-routines')
        expect(plan).to_be_visible()
        expect(page.get_by_role('progressbar', name='3 av 5 dagsuppgifter klara')).to_be_visible()
        capture('home')
        plan.click()
        add = button('Lägg till Kvällsrutin idag')
        expect(add).to_be_enabled()
        expect(button('Lägg till Morgonrutin idag')).to_have_count(0)
        expect(page.get_by_text('Med idag', exact=True)).to_have_count(2)
        assert add.bounding_box()['height'] >= 44
        capture('overview')
        add.click()
        expect(add).to_have_count(0)
        expect(page.get_by_text('Med idag', exact=True)).to_have_count(3)
        capture('chosen')
        button('Klar').click()
        button('Visa listan med dagens uppgifter').click()
        tooth = page.get_by_role('checkbox', name=re.compile('Borsta tänderna'))
        expect(tooth).to_have_count(1)
        expect(tooth).not_to_be_checked()
        tooth.click()
        expect(tooth).to_be_checked()
        capture('list')
        button('Hantera rutiner och aktiviteter').click()
        expect(add).to_have_count(0)
        button('Öppna rutin Kvällsrutin').click()
        button('Redigera rutin Kvällsrutin').click()
        add_point(3, 'Lägg fram filten')
        capture('edit')
        button('Spara rutin Kvällsrutin').click()
        expect(page.get_by_text('Lägg fram filten', exact=True)).to_be_visible()
        button('Klar').click()
        expect(tooth).to_be_checked()
        expect(page.get_by_role('checkbox', name=re.compile('Lägg fram filten'))).to_have_count(0)
        button('Tillbaka till Hem').click()
        page.get_by_test_id('home-toggle-tasks').click()
        expect(plan).to_be_visible()
        expect(page.get_by_role('progressbar', name='4 av 7 dagsuppgifter klara')).to_be_visible()
        capture('return')
        plan.click()
        button('Skapa en ny rutin').click()
        page.get_by_role('textbox', name='Namn på rutin', exact=True).fill('Utflykt')
        page.get_by_role('textbox', name='Checklistepunkt 1', exact=True).fill('Packa vatten')
        add_point(2, 'Ta med koppel')
        capture('create')
        button('Tillbaka').click()
        button('Fortsätt redigera').click()
        expect(page.get_by_role('textbox', name='Checklistepunkt 2')).to_have_value('Ta med koppel')
        button('Tillbaka').click()
        button('Lämna utan att spara').click()
        expect(button('Öppna rutin Utflykt')).to_have_count(0)
        expect(button('Skapa en ny rutin')).to_be_visible()
        for state in ['workspaceState=refreshing', 'workspaceState=refresh-error', 'dailyMutation=pending', 'dailyMutation=unknown']:
            page.goto(base + '&' + state)
            if state == 'workspaceState=refreshing':
                page.get_by_test_id('home-toggle-tasks').click()
            plan.click()
            expect(add).to_be_disabled()
        for state in ['error', 'loading']:
            page.goto(base + '&state=' + state)
            expect(page.get_by_text('Dagens uppgifter', exact=True)).to_be_visible()
            expect(plan).to_have_count(0)
        assert not errors, errors
        print(width, 'add, completion, edit, return, discard and blocked actions OK', flush=True)
        page.close()
    browser.close()
