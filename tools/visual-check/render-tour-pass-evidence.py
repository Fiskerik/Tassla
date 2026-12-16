"""Capture the normal-text workspace and print the Tassla-pass fixtures."""

import os
import subprocess
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
from pypdf import PdfReader


base = os.environ['TASSLA_UI_BASE_URL']
fixtures = Path(os.environ['TASSLA_PASSPORT_FIXTURES']).resolve()
output = Path(os.environ['TASSLA_UI_EVIDENCE']).resolve()
output.mkdir(parents=True, exist_ok=True)
errors = []

screens = (
    ('hem', 'home&homeScenario=product-daily', 'Dagens uppgifter'),
    ('logga', 'log', 'Snabblogga idag'),
    ('traning', 'training&trainingScenario=feedback&progression=active', 'Träning'),
    ('kunskap', 'knowledge&articleFixture=true', 'Kunskap'),
    ('mer', 'more', 'Kom igång'),
    ('checklistor', 'checklist&homeScenario=product-daily', 'Dagens uppgifter'),
    ('utveckling', 'development', 'Lunas utveckling'),
    ('insikter', 'log&logScenario=insights', 'Insikter'),
    ('tassla-pass-urval', 'passport', 'Tassla-pass'),
)

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=os.environ.get('TASSLA_UI_CHROMIUM', '/usr/bin/chromium'),
        args=['--no-sandbox', '--disable-crash-reporter', '--allow-file-access-from-files'],
    )
    page = browser.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                            timezone_id='Europe/Stockholm', reduced_motion='reduce')
    page.on('pageerror', lambda error: errors.append(str(error)))
    for filename, screen, anchor in screens:
        page.goto(f'{base}?screen={screen}')
        expect(page.get_by_text(anchor, exact=True).first).to_be_visible(timeout=7000)
        if filename == 'tassla-pass-urval':
            page.get_by_role('button', name='Välj avsnitt att dela').click()
            expect(page.get_by_role('checkbox', name='Hundprofil. Namn, ras och födelsedatum')).to_be_visible()
        page.evaluate('document.fonts.ready')
        page.evaluate('Promise.all(Array.from(document.images, image => image.decode().catch(() => undefined)))')
        assert page.evaluate('devicePixelRatio === 2 && visualViewport.scale === 1'), screen
        page.screenshot(path=str(output / f'{filename}.png'))
        print(f'PASS {filename}')

    page.set_viewport_size({'width': 900, 'height': 1100})
    for filename in ('tassla-pass', 'tassla-pass-loggexempel', 'tassla-pass-lang-historik'):
        page.goto((fixtures / f'{filename}.html').as_uri())
        expect(page.get_by_role('heading', name='Tassla-pass · Luna')).to_be_visible()
        expect(page.get_by_role('heading', name='Vardagsmönster')).to_have_count(int(filename.endswith('loggexempel')))
        pdf = output / f'{filename}.pdf' if not filename.endswith('lang-historik') else fixtures / f'{filename}.pdf'
        page.pdf(path=str(pdf), prefer_css_page_size=True, print_background=True, tagged=True)
        pages = PdfReader(pdf).pages
        text = '\n'.join(page.extract_text() for page in pages)
        assert 'Registrerad 2026-11-28' in text and 'Tassla-pass' in text, filename
        if filename.endswith('lang-historik'):
            assert text.count('Anteckning') >= 2 and 'Provanteckning 50.' in text and 'Provanteckning 1.' in text
        else:
            assert len(pages) == 1, filename
            subprocess.run(['pdftoppm', '-f', '1', '-l', '1', '-singlefile', '-r', '135', '-png', str(pdf), str(output / filename)], check=True)
        print(f'PASS {filename}.pdf')
    browser.close()

assert not errors, errors
