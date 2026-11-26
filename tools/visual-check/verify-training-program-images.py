"""Verify the editorial hero photo and mapped alternatives on synthetic RN Web views."""
import json
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

base = os.environ['TASSLA_UI_BASE_URL'].rstrip('/')
base += '' if base.endswith('.html') else '/'
out = Path(os.environ.get('TASSLA_UI_EVIDENCE', 'docs/design/evidence/training-program-images-01'))
out.mkdir(parents=True, exist_ok=True)
errors, results = [], []

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('TASSLA_UI_CHROMIUM', '/usr/bin/chromium'), args=['--no-sandbox', '--disable-dev-shm-usage', '--allow-file-access-from-files'])
    for width in (375, 430):
        page = browser.new_page(viewport={'width': width, 'height': 844})
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(base + '?screen=training&trainingScenario=feedback&progression=confirmed', wait_until='networkidle')
        hero = page.get_by_test_id('training-continue-card')
        hero_image = page.get_by_test_id('training-hero-image-image').locator('img').first
        expect(hero).to_be_visible()
        expect(hero_image).to_have_count(1)
        assert hero_image.evaluate('(element) => element.complete && element.naturalWidth > 0'), 'hero image failed to decode'
        assert 'puppy-training' in hero_image.get_attribute('src')
        page.screenshot(path=str(out / f'hero-{width}.png'), full_page=True)

        rows = page.get_by_test_id('training-recommendation-list').get_by_role('button')
        count = rows.count()
        assert count == 2, f'expected two distinct alternatives, got {count}'
        for index in range(count):
            row = rows.nth(index)
            size = row.bounding_box()
            assert size and 44 <= size['height'] <= 74, (width, index, size)
            row_image = row.locator('img').first
            assert row_image.evaluate('(element) => element.complete && element.naturalWidth > 0'), 'alternative image failed to decode'
            asset = row_image.get_attribute('src')
            assert any(name in asset for name in ('puppy-training', 'training-hero-shiba-park', 'dog-resting', 'training-recommendation-puppy-black-tan-park')), asset
            page.screenshot(path=str(out / f'alternative-{index}-{width}.png'), full_page=True)
            row.click()
            modal = page.get_by_test_id('center-modal-bottom-sheet')
            expect(modal).to_be_visible()
            detail_image = modal.get_by_test_id('training-exercise-banner').locator('img').first
            expect(detail_image).to_have_attribute('src', asset)
            assert detail_image.evaluate('(element) => element.complete && element.naturalWidth > 0'), 'exercise image failed to decode'
            results.append(f'{width}px alternative {index}: mapped photo decodes and matches the exact exercise detail')
            modal.get_by_role('button', name='Stäng', exact=True).click()
            expect(modal).to_have_count(0)
            rows = page.get_by_test_id('training-recommendation-list').get_by_role('button')
        results.append(f'{width}px hero: bundled puppy-training image decodes; {count} mapped recommendations rendered')
        page.close()
    browser.close()

assert not errors, errors
(out / 'results.json').write_text(json.dumps({'results': results, 'page_errors': errors, 'limits': 'Synthetic RN Web confirms bundled assets render and match their exact exercise destination; it does not verify native image decoding or owner photos.'}, ensure_ascii=False, indent=2) + '\n')
print('\n'.join(results))
