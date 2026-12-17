"""Verify direct exercise entry, original instructions and return with local content."""
import os
import json
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[2] / 'docs/content'
bundle = json.loads((root / 'mvp-content-bundle-v1.json').read_text('utf8'))
recall = json.loads((root / 'recall-program-v1.json').read_text('utf8'))
steps = [step for item in bundle['items'] if item['content_type'] == 'training_program'
         for step in item['versions'][0]['training_steps']]
assert len(steps) == 9 and len(recall['steps']) == 6
base = os.environ.get('TASSLA_UI_BASE_URL', 'http://127.0.0.1:5430/app/').rstrip('/')
prefix = base + ('?' if base.endswith('.html') else '/?')
out = Path(os.environ['TASSLA_UI_EVIDENCE'])
out.mkdir(parents=True, exist_ok=True)
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('TASSLA_UI_CHROMIUM'))
    for width, height in [(390, 844), (375, 667)]:
        page = browser.new_page(viewport={'width': width, 'height': height}, reduced_motion='reduce')
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.set_default_timeout(4000)
        for index, step in enumerate(steps + recall['steps'], 1):
            scenario = 'feedback' if index <= len(steps) else 'recall-draft'
            page.goto(f"{prefix}screen=training&trainingScenario={scenario}&progression=empty&exercisePreview={step['id']}")
            detail = page.get_by_test_id('training-exercise-page')
            expect(detail.get_by_text(step['title'], exact=True)).to_be_visible()
            expect(detail.get_by_test_id('training-exercise-goal')).to_be_visible()
            expect(detail.get_by_text('Gör så här', exact=True)).to_be_visible()
            expect(detail.get_by_test_id('training-exercise-guidance')).to_contain_text('veterinär')
            expect(page.get_by_role('dialog')).to_have_count(0)
            for mode in ('short', 'full'):
                if mode == 'full':
                    detail.get_by_role('button', name='Varför och mer om övningen').click()
                    expect(detail.get_by_text('Varför?', exact=True)).to_be_visible()
                    expect(detail.get_by_text('Steg för steg', exact=True)).to_be_visible()
                text = detail.inner_text()
                assert text.count('veterinär') >= 1, step['title']
                if scenario == 'recall-draft':
                    assert 'utan att jaga' in text and 'Straffa aldrig' in text
                    if step['position'] >= 4:
                        assert 'välpassande sele' in text and 'dra inte' in text
                if index == 2:
                    assert 'går undan' in text and 'Låt hunden välja kontakt' in text
                assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
                detail.get_by_text(step['title'], exact=True).evaluate(
                    "el => el.scrollIntoView({block: 'center'})")
                detail.get_by_role('button', name='Tillbaka', exact=True).scroll_into_view_if_needed()
                page.screenshot(path=str(out / f'guide-{width}-{index}-{mode}.png'), full_page=True)
                if width == 390 and index == 2 and mode == 'short':
                    page.screenshot(path=str(out / 'touch.png'))
                vet = detail.get_by_text('veterinär', exact=False).first
                vet.scroll_into_view_if_needed()
                expect(vet).to_be_in_viewport()
                page.screenshot(path=str(out / f'guide-{width}-{index}-{mode}-end.png'))
            detail.get_by_role('button', name='Visa korta steg').click()
            expect(detail.get_by_text('Gör så här', exact=True)).to_be_visible()
            detail.get_by_role('button', name='Tillbaka', exact=True).click()
            expect(detail).to_have_count(0)
            assert not page.evaluate('window.__tasslaTrainingProgressionOperations ?? []')
            assert not errors, errors
            print(width, index, step['title'], flush=True)
        page.close()
    browser.close()
