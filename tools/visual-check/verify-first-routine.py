import os
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

base = os.environ.get("TASSLA_UI_BASE_URL", "http://127.0.0.1:4190/")
chromium = os.environ.get("TASSLA_UI_CHROMIUM", "/usr/bin/chromium")
out = Path(os.environ.get("TASSLA_UI_EVIDENCE", "docs/design/evidence/first-routine-01"))
out.mkdir(parents=True, exist_ok=True)
errors = []

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        headless=True,
        executable_path=chromium,
        args=["--no-sandbox", "--disable-crash-reporter", "--disable-breakpad"],
    )
    page = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=1)
    page.on("pageerror", lambda error: errors.append(str(error)))

    def open_empty(add_mode=""):
        suffix = f"&firstDayAdd={add_mode}" if add_mode else ""
        page.goto(f"{base}?screen=home&firstDay=true&state=empty&homeScenario=all-complete{suffix}")
        expect(page.get_by_role("button", name="Planera dagen")).to_be_visible()

    def create_morning():
        page.get_by_role("button", name="Planera dagen").click()
        page.get_by_role("button", name=re.compile("Använd exemplet Morgonrutin")).click()
        expect(page.get_by_text("Bara idag", exact=True)).to_be_visible()
        page.get_by_role("button", name="Lägg till idag").click()

    def capture(name):
        page.wait_for_timeout(250)
        page.screenshot(path=str(out / f"{name}-390x844.png"), full_page=True)

    open_empty()
    capture("before-empty-home")
    create_morning()
    checkbox = page.get_by_role("checkbox", name=re.compile("Rutin Morgonrutin, punkt Gå ut och rasta"))
    expect(page.get_by_test_id("home-toggle-tasks")).to_have_attribute("aria-expanded", "true")
    expect(checkbox).to_be_visible()
    capture("confirmed-return")
    checkbox.click()
    expect(checkbox).to_be_checked()
    capture("first-check")
    counts = page.evaluate("window.__homeFirstDayMutationCounts")
    assert counts["createCalls"] == 1 and counts["dayAddCalls"] == 1, counts

    open_empty("failed")
    create_morning()
    expect(page.get_by_test_id("daily-activity-manager")).to_be_visible()
    expect(page.get_by_text(re.compile("kunde inte läggas till|inte kunde läggas till|kunde inte sparas"), exact=False)).to_be_visible()
    expect(page.get_by_role("checkbox", name=re.compile("Rutin Morgonrutin"))).to_have_count(0)
    page.get_by_role("button", name="Klar").click()
    expect(page.get_by_role("button", name="Planera dagen")).to_be_visible()
    page.get_by_role("button", name="Planera dagen").click()
    expect(page.get_by_role("button", name="Öppna rutin Morgonrutin")).to_be_visible()
    capture("failed-manual-recovery")

    open_empty("unknown")
    create_morning()
    expect(page.get_by_test_id("daily-activity-manager")).to_be_visible()
    expect(page.get_by_text(re.compile("kunde inte bekräfta|kontrollera samma ändring"), exact=False)).to_be_visible()
    expect(page.get_by_role("checkbox", name=re.compile("Rutin Morgonrutin"))).to_have_count(0)
    page.get_by_role("button", name="Kontrollera samma ändring igen").click()
    expect(page.get_by_role("checkbox", name=re.compile("Rutin Morgonrutin, punkt Gå ut och rasta"))).to_be_visible()
    expect(page.get_by_test_id("daily-activity-manager")).to_have_count(0)

    browser.close()

assert not errors, "browser errors: " + "; ".join(errors)
print("PASS: four-step success, confirmed checkbox, failed manual recovery, and same-operation unknown retry")
print(f"Evidence: {out}")
