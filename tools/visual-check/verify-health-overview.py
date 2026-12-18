"""Verify the health overview against the same in-memory rows used by the passport preview."""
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


def category(name):
    return page.get_by_role("tablist", name="Hälsokategorier").get_by_role("tab", name=name, exact=True)


def capture(name):
    page.wait_for_timeout(380)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.screenshot(path=str(out / f"health-{width}-{name}.png"))


def check_categories():
    page.evaluate("""() => {
      window.states = new Set();
      function sample() {
        const node = document.querySelector('[data-testid="health-category"]');
        if (node) window.states.add(getComputedStyle(node).opacity);
        window.frame = requestAnimationFrame(sample);
      }
      sample();
    }""")
    category("Veterinär").click()
    expect(category("Veterinär")).to_have_attribute("aria-selected", "true")
    expect(page.get_by_text("Vaccination valp 2", exact=True)).to_have_count(0)
    capture("vet")
    states = page.evaluate("() => {cancelAnimationFrame(window.frame); return window.states.size}")
    assert (states > 1) == (not reduced), (reduced, states)
    print("PASS category motion", width, states, flush=True)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("TASSLA_UI_CHROMIUM"))
    for width, height, reduced in [(390, 844, False), (375, 667, True), (402, 874, False), (430, 932, False)]:
        page = browser.new_page(viewport={"width": width, "height": height}, locale="sv-SE",
                                timezone_id="Europe/Stockholm", reduced_motion="reduce" if reduced else "no-preference")
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.set_default_timeout(5000)
        page.goto(base + "more")
        button(re.compile("^Hälsa")).click()
        register = button("Registrera utförd hälsohändelse")
        expect(register).to_be_visible()
        capture("overview")
        for action in [register, button("Planera en hälsohändelse"), category("Vikt"), category("Vaccinationer")]:
            rect = action.bounding_box()
            assert rect and rect["height"] >= 44 and rect["x"] >= 0 and rect["x"] + rect["width"] <= width, rect
            assert action.evaluate("""el => {
              const label = el.querySelector('div[dir]') || el.lastElementChild;
              return label.scrollWidth <= label.clientWidth + 1 && label.scrollHeight <= parseFloat(getComputedStyle(label).lineHeight) + 1;
            }"""), action.inner_text()
        check_categories()
        register.click()
        expect(page.get_by_role("radio", name="Veterinärbesök")).to_have_attribute("aria-checked", "true")
        expect(page.get_by_test_id("center-modal-bottom-sheet")).to_have_count(1)
        page.get_by_role("textbox", name="Kort anteckning, högst 500 tecken").fill("Testbesök idag")
        capture("editor")
        button("Spara hälsohändelse").click()
        expect(button(re.compile("Testbesök idag"))).to_have_count(1)
        expect(category("Veterinär")).to_have_attribute("aria-selected", "true")
        capture("saved")
        category("Översikt").click()
        button(re.compile("^Vikt, 5,2 kg")).click()
        button(re.compile("Ändra vikt 5,2 kg")).click()
        page.get_by_role("textbox", name="Vikt i kilogram").fill("5,7")
        button("Spara vikt").click()
        expect(button(re.compile("Ändra vikt 5,7 kg"))).to_be_visible()
        button("Tillbaka").click()
        expect(button(re.compile("^Vikt, 5,7 kg"))).to_be_visible()
        capture("updated")
        button("Tillbaka till Mer").click()
        button(re.compile("^Tassla-pass")).click()
        expect(page.get_by_text(re.compile("5,7 kg"))).to_be_visible()
        expect(page.get_by_text("Testbesök idag", exact=True)).to_be_visible()
        expect(page.get_by_text(re.compile("Vaccination valp 2|Uppföljning"))).to_have_count(0)
        capture("passport")
        button("Välj avsnitt att dela").click()
        page.get_by_role("checkbox", name=re.compile("Senaste vikten")).click()
        button("Klar").click()
        expect(page.get_by_text(re.compile("5,7 kg"))).to_have_count(0)
        expect(page.get_by_text("Testbesök idag", exact=True)).to_be_visible()
        capture("without-weight")
        button("Tillbaka till Mer").click()
        expect(button(re.compile("^Hälsa"))).to_be_visible()
        print("PASS save, return and passport selection", width, flush=True)
        for state, label in [("empty", "Ingen vikt ännu"), ("loading", "Hämtar…"), ("error", "Kunde inte hämtas")]:
            page.goto(base + "health&state=" + state)
            expect(page.get_by_text(label, exact=True).first).to_be_visible()
            expect(page.get_by_text("5,2 kg", exact=True)).to_have_count(0)
            capture(state)
        button("Hämta historiken igen").click()
        expect(button(re.compile("Vaccination valp 1"))).to_be_visible()
        expect(button("Hämta planer igen")).to_be_visible()
        button("Hämta planer igen").click()
        expect(button(re.compile("Vaccination valp 2"))).to_be_visible()
        page.close()
        print("PASS independent loading states and retry", width, flush=True)
    browser.close()
    assert not errors, errors
