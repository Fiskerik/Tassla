"""Public RN Web trip from More via Dog Profile or directly to Development and back."""
import os
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


base = os.environ["TASSLA_UI_BASE_URL"].rstrip("/") + "/?screen="
out = Path(os.environ["TASSLA_UI_EVIDENCE"])
out.mkdir(parents=True, exist_ok=True)
errors = []


def button(name):
    return page.get_by_role("button", name=name, exact=isinstance(name, str))


def active(name):
    menu = page.get_by_role("tablist", name="Huvudmeny")
    expect(menu.get_by_role("tab", name=name, exact=True)).to_have_attribute("aria-selected", "true")
    expect(menu.locator('[aria-selected="true"]')).to_have_count(1)


def capture(name):
    page.wait_for_timeout(360)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.screenshot(path=str(out / f"{width}-{name}.png"))


def check_phase():
    toggle = page.get_by_test_id("development-phase-toggle")
    expect(toggle).to_have_attribute("aria-expanded", "false")
    toggle.click()
    choices = page.get_by_role("tablist", name="Välj sammanhang")
    page.get_by_test_id("development-phase-suggestions").scroll_into_view_if_needed()
    capture("suggestions")
    expect(choices.get_by_role("tab")).to_have_count(3)
    tabs = choices.get_by_role("tab").all()
    assert len({round(el.bounding_box()["y"]) for el in tabs}) == 1
    for choice in tabs:
        assert choice.bounding_box()["height"] >= 44
        assert choice.evaluate("""el => {
            const range = document.createRange();
            range.selectNodeContents(el);
            return new Set([...range.getClientRects()].filter(r => r.width > 0).map(r => r.top)).size === 1;
        }"""), choice.inner_text()
    page.evaluate("""() => {
      window.states = new Set();
      function tick() {
        const node = document.querySelector('[data-testid="development-phase-transition"]');
        if (node) window.states.add(getComputedStyle(node).opacity);
        window.frame = requestAnimationFrame(tick);
      }
      tick();
    }""")
    choices.get_by_role("tab", name="Före hemkomst").click()
    expect(page.get_by_test_id("development-phase-item-safe-space")).to_be_visible()
    capture("before-homecoming")
    states = page.evaluate("() => {cancelAnimationFrame(window.frame); return window.states.size}")
    assert (states > 1) == (not reduced), (reduced, states)
    choices.get_by_role("tab", name="Första dagarna").click()
    expect(page.get_by_test_id("development-phase-item-quiet-start")).to_be_visible()
    choices.get_by_role("tab", name="Utifrån ålder").click()
    button(re.compile("^Källor")).click()
    expect(page.get_by_role("link").first).to_be_visible()
    toggle.click()
    expect(choices).to_have_count(0)
    print("PASS phase selection, links, motion", width, states, flush=True)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("TASSLA_UI_CHROMIUM"))
    for width, height, reduced in [(390, 844, False), (375, 667, True), (402, 874, False), (430, 932, False)]:
        page = browser.new_page(viewport={"width": width, "height": height}, locale="sv-SE",
                                timezone_id="Europe/Stockholm", reduced_motion="reduce" if reduced else "no-preference")
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.set_default_timeout(4200)
        page.goto(base + "more")
        active("Mer")
        capture("more")
        button("Hundprofil för Luna").click()
        expect(button("Visa utveckling för Luna")).to_be_visible()
        active("Mer")
        capture("profile")
        button("Välj en annan hund").click()
        expect(button("Lägg till hund")).to_be_visible()
        button("Klar").click()
        button("Redigera hundens uppgifter").click()
        expect(page.get_by_role("textbox", name="Hundens namn")).to_have_value("Luna")
        button("Tillbaka till Hundprofil").click()
        button("Visa utveckling för Luna").click()
        active("Mer")
        capture("development")
        page.get_by_test_id("development-age-pill").click()
        page.get_by_test_id("development-age-marker-toggle").click()
        expect(page.get_by_test_id("development-age-pill")).to_be_visible()
        button(re.compile("^Öppna: En trygg start hemma")).click()
        expect(button("Tillbaka till Utveckling")).to_be_visible()
        active("Mer")
        capture("reading")
        button("Tillbaka till Utveckling").click()
        active("Mer")
        button("Tillbaka till Hundprofil").click()
        button("Tillbaka till Mer").click()
        expect(button("Hundprofil för Luna")).to_be_visible()
        button("Visa utveckling för Luna").click()
        active("Mer")
        check_phase()
        button("Tillbaka till Mer").click()
        expect(button("Hundprofil för Luna")).to_be_visible()
        print("PASS More, switcher, edit, article and both returns", width, flush=True)
        page.goto(base + "more&articleFixture=true&dogName=Alexanderson&breed=long&sex=female")
        button("Hundprofil för Alexanderson").click()
        expect(page.get_by_text("Tik", exact=True)).to_be_visible()
        expect(page.get_by_text("Förväntad hemkomst", exact=True)).to_be_visible()
        expect(page.get_by_text("Nova Scotia Duck Tolling Retriever", exact=True)).to_be_visible()
        capture("details")
        page.goto(base + "more&ageExample=stage-two-years&state=empty")
        button("Visa utveckling för Luna").click()
        expect(page.get_by_test_id("development-age-label")).to_contain_text("Vuxen")
        expect(page.get_by_test_id("development-age-timeline")).to_have_count(0)
        expect(page.get_by_text("Ingen läsning rekommenderas just nu.")).to_be_visible()
        capture("adult")
        page.goto(base + "development&ageExample=missing&phaseError=true&readingError=true")
        expect(page.get_by_text("Ålder visas när ett giltigt födelsedatum finns.")).to_be_visible()
        page.get_by_test_id("development-phase-toggle").click()
        button("Hämta rekommenderad läsning igen").click()
        expect(button(re.compile("^Öppna: En trygg start hemma"))).to_be_visible()
        button("Hämta fasförslag igen").click()
        expect(page.get_by_text("Välj sammanhang för att se förslag.")).to_be_visible()
        page.get_by_role("tab", name="Första dagarna").click()
        expect(page.get_by_test_id("development-phase-item-quiet-start")).to_be_visible()
        print("PASS long name, saved details, adult, missing date, independent retries", width, flush=True)
        page.close()
    assert not errors, errors
    browser.close()
