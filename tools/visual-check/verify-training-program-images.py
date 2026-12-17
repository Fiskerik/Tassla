"""Verify the editorial hero photo and mapped alternatives on synthetic RN Web views."""
import json
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

base = os.environ['TASSLA_UI_BASE_URL'].rstrip('/')
base += '' if base.endswith('.html') else '/'
out = Path(os.environ.get('TASSLA_UI_EVIDENCE', 'docs/design/evidence/training-program-images-02'))
out.mkdir(parents=True, exist_ok=True)
errors, results = [], []

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('TASSLA_UI_CHROMIUM', '/usr/bin/chromium'), args=['--no-sandbox', '--disable-dev-shm-usage', '--allow-file-access-from-files'])
    for width, scale in ((375, 1), (390, 2), (430, 1)):
        page = browser.new_page(viewport={'width': width, 'height': 844}, device_scale_factor=scale)
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(base + '?screen=training&trainingScenario=feedback&progression=confirmed', wait_until='networkidle')
        hero = page.get_by_test_id('training-continue-card')
        hero_image = page.get_by_test_id('training-hero-image-image').locator('img').first
        expect(hero).to_be_visible()
        expect(hero_image).to_have_count(1)
        assert hero_image.evaluate('(element) => element.complete && element.naturalWidth > 0'), 'hero image failed to decode'
        assert 'puppy-training' in hero_image.get_attribute('src')
        hero_box = page.get_by_test_id('training-hero-image').bounding_box()
        hero_image_box = hero_image.bounding_box()
        assert hero_box and hero_image_box, 'hero image frame is missing its rendered image bounds'
        assert abs(hero_box['width'] - hero_image_box['width']) <= 1 and abs(hero_box['height'] - hero_image_box['height']) <= 1, (hero_box, hero_image_box)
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
            row_id = row.get_attribute('data-testid')
            assert row_id and row_id.startswith('training-recommendation-'), (width, index, row_id)
            program_id = row_id.removeprefix('training-recommendation-')
            image_frame = row.get_by_test_id(f'training-recommendation-image-{program_id}')
            image_box = image_frame.bounding_box()
            row_image_box = row_image.bounding_box()
            assert image_box and row_image_box, (width, index, image_box, row_image_box)
            assert abs(image_box['width'] - row_image_box['width']) <= 1 and abs(image_box['height'] - row_image_box['height']) <= 1, (width, index, image_box, row_image_box)
            asset = row_image.get_attribute('src')
            assert any(name in asset for name in ('puppy-training', 'training-hero-shiba-park', 'dog-resting', 'training-recommendation-puppy-black-tan-park')), asset
            page.screenshot(path=str(out / f'alternative-{index}-{width}.png'), full_page=True)
            row.click()
            modal = page.get_by_test_id('training-exercise-page')
            expect(modal).to_be_visible()
            detail_image = modal.get_by_test_id('training-exercise-banner').locator('img').first
            expect(detail_image).to_have_attribute('src', asset)
            assert detail_image.evaluate('(element) => element.complete && element.naturalWidth > 0'), 'exercise image failed to decode'
            results.append(f'{width}px @ {scale}x alternative {index}: image fills its frame and matches the exact exercise detail')
            modal.get_by_role('button', name='Tillbaka', exact=True).click()
            expect(modal).to_have_count(0)
            rows = page.get_by_test_id('training-recommendation-list').get_by_role('button')
        results.append(f'{width}px @ {scale}x hero: bundled photo fills its frame; {count} mapped recommendations rendered')
        page.close()

    fallback_page = browser.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    failed_requests = []
    fallback_page.on('requestfailed', lambda request: failed_requests.append(request.url))
    fallback_page.route('**/*puppy-training*', lambda route: route.abort())
    fallback_page.goto(base + '?screen=training&trainingScenario=feedback&progression=confirmed', wait_until='networkidle')
    expect(fallback_page.get_by_test_id('training-hero-image-fallback')).to_be_visible()
    expect(fallback_page.get_by_test_id('training-hero-image-image')).to_have_count(0)
    assert any('puppy-training' in url for url in failed_requests), failed_requests
    fallback_page.screenshot(path=str(out / 'hero-fallback-390.png'), full_page=True)
    results.append('390px @ 2x hero: intercepted asset request fails and existing fallback icon is visible')
    fallback_page.close()
    browser.close()

assert not errors, errors
(out / 'results.json').write_text(json.dumps({'environment': {'viewports': [{'width': width, 'height': 844, 'device_scale_factor': scale} for width, scale in ((375, 1), (390, 2), (430, 1))], 'text_scale': 'standard', 'data': 'synthetic'}, 'results': results, 'page_errors': errors, 'limits': 'Synthetic RN Web confirms bundled assets fill their rendered frames and match their exact exercise destination; it does not verify native iOS image decoding or owner photos.'}, ensure_ascii=False, indent=2) + '\n')
print('\n'.join(results))
