"""Exercise the compact layout in the RN Web product fixture with enlarged text."""

import os
import re

from playwright.sync_api import expect, sync_playwright
from text_scale import set_text_scale

BASE = os.environ.get("TASSLA_UI_BASE_URL", "http://127.0.0.1:4173/").rstrip("/")


def route(page, query):
    suffix = "" if BASE.endswith(".html") else "/"
    page.goto(f"{BASE}{suffix}?{query}", wait_until="networkidle")


def fit_on_screen(page, control, *, touch=True):
    expect(control).to_be_visible()
    box = control.bounding_box()
    nav = page.get_by_role("tablist", name="Huvudmeny").bounding_box()
    assert box and nav and box["x"] >= 0 and box["x"] + box["width"] <= 321, box
    assert box["y"] >= 0 and box["y"] + box["height"] <= nav["y"] + 1, (box, nav)
    if touch:
        assert box["width"] >= 44 and box["height"] >= 44, box


def check_compact_tabs(page, query, name, item, prepare=None, destination=None):
    route(page, query)
    if prepare:
        prepare()
    set_text_scale(page)
    group = page.get_by_role("tablist", name=name, exact=True)
    group_box = group.bounding_box()
    assert group_box, group
    tabs = group.get_by_role("tab").all()
    assert len(tabs) >= 3
    for tab in tabs:
        box = tab.bounding_box()
        assert box and box["width"] >= 44 and box["height"] >= 44, box
        assert box["x"] >= group_box["x"] - 1 and box["x"] + box["width"] <= group_box["x"] + group_box["width"] + 1, box
    selected = group.get_by_role("tab", name=item, exact=True)
    selected.click()
    if destination:
        expect(page.get_by_role("heading", name=destination, exact=True)).to_be_visible()
    else:
        expect(selected).to_have_attribute("aria-selected", "true")


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=os.environ.get("TASSLA_UI_CHROMIUM", "/usr/bin/chromium"),
        args=["--no-sandbox", "--allow-file-access-from-files"],
    )
    page = browser.new_page(viewport={"width": 320, "height": 667}, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    route(page, "screen=home&homeScenario=product-daily")
    set_text_scale(page)
    fit_on_screen(page, page.get_by_text("Fyll på vatten", exact=True), touch=False)
    nav_items = page.get_by_role("tablist", name="Huvudmeny").get_by_role("tab").all()
    assert len(nav_items) == 5
    for tab in nav_items:
        assert tab.evaluate("""element => {
            const label = element.querySelector('[data-testid^="main-nav-label-"]');
            return label && label.scrollWidth <= label.clientWidth + 1;
        }"""), tab.get_attribute("aria-label")

    route(page, "screen=training&trainingScenario=feedback&progression=confirmed")
    set_text_scale(page)
    for name in ("Alla övningar", "Min träning"):
        fit_on_screen(page, page.get_by_role("button", name=name, exact=True))
    fit_on_screen(page, page.get_by_test_id("training-hero-action"))
    expect(page.get_by_test_id("training-continue-card")).to_have_attribute(
        "aria-label", re.compile(r"^Fortsätt träna.*1 av 3 delmål bekräftade")
    )
    indicator = page.get_by_test_id("training-hero-progress-track").bounding_box()
    status = page.get_by_text("1 av 3 delmål", exact=True).bounding_box()
    assert indicator and status and indicator["width"] >= 30 and indicator["y"] < status["y"]
    assert page.get_by_test_id("training-hero-progress-track").evaluate("""row =>
        row.children.length === 3 &&
        [...row.children].map(s => s.firstElementChild ?? s)
            .filter(fill => fill.getBoundingClientRect().width > 0 &&
                getComputedStyle(fill).backgroundColor === 'rgb(255, 221, 137)').length === 1
    """)

    check_compact_tabs(page, "screen=checklist", "Filtrera checklistor", "Kommande")
    check_compact_tabs(page, "screen=health", "Avsnitt", "Vikt", destination="Vikt")
    check_compact_tabs(
        page, "screen=log&logScenario=insights-many", "Period för insikter", "Sedan första loggen",
        lambda: page.get_by_role("tab", name="Översikt", exact=True).click(),
    )
    check_compact_tabs(
        page, "screen=knowledge&articleFixture=true", "Sammanhang för vanliga frågor", "Första dagarna",
        lambda: page.get_by_role("button", name="Öppna Vanliga frågor", exact=True).click(),
    )

    route(page, "screen=planned")
    set_text_scale(page)
    first_record = page.get_by_text("Planerat veterinärbesök", exact=True).first
    title_fits = first_record.evaluate("""element => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const bounds = element.parentElement.parentElement.getBoundingClientRect();
        return range.getBoundingClientRect().right <= bounds.right + 1 && bounds.right <= innerWidth;
    }""")
    assert title_fits, "Planned health title should form lines within its card"
    assert not errors, errors
    browser.close()
    print("Compact Home and Training actions, primary navigation, four filter groups and planned health title passed.")
