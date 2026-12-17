from datetime import datetime, timezone
from pathlib import Path
import json
import os
import re

from playwright.sync_api import expect, sync_playwright

output = Path(os.environ.get("TASSLA_UI_EVIDENCE", "docs/design/evidence/flow-log-01/render"))
output.mkdir(parents=True, exist_ok=True)
base_url = os.environ.get("TASSLA_UI_BASE_URL", "http://127.0.0.1:4173/")
review = os.environ.get("TASSLA_UI_REVIEW") == "true"
results = []
errors = []


def passed(label):
    results.append(label)
    print("PASS", label)


def open_log(page, width, height=844, scenario="markers"):
    page.set_viewport_size({"width": width, "height": height})
    empty_state = "&state=empty" if scenario == "empty" else ""
    page.goto(f"{base_url}?screen=log&today=2026-10-11&calendarScenario={scenario}&logScenario=palette{empty_state}")
    page.wait_for_timeout(450)
    banner = page.get_by_test_id("review-log-banner").bounding_box() if page.get_by_test_id("review-log-banner").count() else None
    if banner:
        page.set_viewport_size({"width": width, "height": height + round(banner["height"])})
        page.wait_for_timeout(80)


def swipe_row(page, session, row, distance):
    box = row.bounding_box()
    x, y = box["x"] + box["width"] * 0.63, box["y"] + box["height"] / 2
    session.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
    for step in range(1, 9):
        session.send("Input.dispatchTouchEvent", {
            "type": "touchMove", "touchPoints": [{"x": x + step * distance / 8, "y": y}],
        })
        page.wait_for_timeout(16)
    session.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    page.wait_for_timeout(280)


def verify_swipe_delete(browser):
    page = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
    page.on("pageerror", lambda error: errors.append(str(error)))
    session = page.context.new_cdp_session(page)
    page.goto(f"{base_url}?screen=log")
    row = page.get_by_role("button", name=re.compile(r"^Mat .*tryck för att ändra"))
    delete = page.get_by_role("button", name=re.compile(r"^Radera Mat "))
    confirmation = page.get_by_text("Radera loggpost?", exact=True)
    expect(row).to_be_visible()
    swipe_row(page, session, row, -110)
    expect(delete).to_be_enabled()
    page.screenshot(path=str(output / "log-swipe-390.png"))
    swipe_row(page, session, row, 86)
    expect(delete).to_have_count(0)
    for action in ("Avbryt", "Radera"):
        swipe_row(page, session, row, -108)
        delete.tap()
        expect(confirmation).to_be_visible()
        assert page.evaluate("window.__tasslaLogWrites ?? 0") == 0
        page.get_by_role("button", name=action, exact=True).tap()
        expect(confirmation).to_have_count(0)
        if action == "Avbryt":
            page.wait_for_timeout(360)
            expect(row).to_be_visible()
    expect(row).to_have_count(0)
    assert page.evaluate("window.__tasslaLogWrites") == 1
    expect(page.get_by_role("tab", name="Logg", exact=True)).to_have_attribute("aria-selected", "true")
    page.close()
    passed("Swipe a row, close, cancel, then confirm exactly one deletion without leaving Logg")


def scroll_to_bottom(page):
    page.evaluate("""() => {
      const candidates = [...document.querySelectorAll('*')].filter((node) => {
        const style = getComputedStyle(node);
        return ['auto', 'scroll'].includes(style.overflowY) && node.scrollHeight > node.clientHeight + 2;
      });
      const target = candidates.sort((a, b) => b.clientHeight - a.clientHeight)[0];
      if (target) target.scrollTop = target.scrollHeight;
    }""")
    page.wait_for_timeout(120)


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        headless=True,
        executable_path=os.environ.get("TASSLA_UI_CHROMIUM", "/usr/bin/chromium"),
        args=["--no-sandbox", "--disable-crash-reporter", "--disable-breakpad"],
    )
    page = browser.new_page(viewport={"width": 375, "height": 844}, device_scale_factor=1)
    page.clock.install(time=datetime(2026, 10, 11, 15, 0, tzinfo=timezone.utc))
    page.on("pageerror", lambda error: errors.append(str(error)))

    for width in (360, 375, 430):
        open_log(page, width)
        expect(page.get_by_text("Snabblogga idag", exact=True)).to_be_visible()
        expect(page.get_by_text("Händelser", exact=True)).to_be_visible()
        page.get_by_role("button", name="Öppna insikter", exact=True).click()
        expect(page.get_by_role("heading", name="Insikter", exact=True)).to_be_visible()
        page.get_by_role("button", name="Tillbaka till Logga", exact=True).click()
        expect(page.get_by_text("Snabblogga idag", exact=True)).to_be_visible()
        expect(page.get_by_role("button", name="Logga kiss", exact=True)).to_be_visible()
        expect(page.get_by_role("button", name="Logga vatten", exact=True)).to_have_count(0)
        expect(page.get_by_role("button", name=re.compile(r"^Vatten 13:00"))).to_be_visible()
        expect(page.get_by_role("button", name=re.compile(r"^Olycka 14:00"))).to_be_visible()
        date_button = page.get_by_role("button", name=re.compile(r"^Valt datum .*Öppna kalender$"))
        box = date_button.bounding_box()
        assert box and box["width"] >= 44 and box["height"] >= 44, f"Date button below 44 pt at {width}: {box}"
        date_text = page.get_by_test_id("log-selected-date").bounding_box()
        calendar_icon = page.get_by_test_id("log-calendar-date-glyph").bounding_box()
        assert date_text and calendar_icon
        gap = calendar_icon["x"] - (date_text["x"] + date_text["width"])
        group_center = (date_text["x"] + calendar_icon["x"] + calendar_icon["width"]) / 2
        control_center = box["x"] + box["width"] / 2
        assert gap >= 12 and abs(group_center - control_center) <= 3, f"Calendar icon is crowded or date group is off-center at {width}px: gap={gap:.2f}, text={date_text}, icon={calendar_icon}, control={box}"
        page.screenshot(path=str(output / f"log-main-{width}.png"))
        page.get_by_role("button", name="Visa fler loggtyper", exact=True).click()
        expect(page.get_by_role("button", name="Logga promenad", exact=True)).to_be_visible()
        page.screenshot(path=str(output / f"log-more-{width}.png"))
        passed(f"Logga quick actions and Fler at {width}px; calendar gap {gap:.1f}px and centered date")

    # Historical quick actions prefill a draft and require an explicit save.
    open_log(page, 375, scenario="empty")
    page.evaluate("window.__tasslaLogWrites = 0")
    page.get_by_role("button", name="Visa föregående dag", exact=True).click()
    expect(page.get_by_role("heading", name="Logga i efterhand", exact=True)).to_be_visible()
    expect(page.get_by_role("button", name="Logga kiss i efterhand", exact=True)).to_be_visible()
    expect(page.get_by_role("button", name=re.compile(r"^Lägg till händelse(?: |$)"))).to_be_visible()
    expect(page.get_by_text("Välj en händelse och ange tiden.", exact=True)).to_be_visible()
    page.get_by_role("button", name="Visa fler loggtyper", exact=True).click()
    expect(page.get_by_role("button", name="Logga promenad i efterhand", exact=True)).to_be_visible()
    page.get_by_role("button", name="Dölj fler loggtyper", exact=True).click()
    page.get_by_role("button", name=re.compile(r"^Lägg till händelse(?: |$)")).click()
    add_sheet = page.get_by_test_id("center-modal-bottom-sheet")
    expect(add_sheet.get_by_role("heading", name="Lägg till händelse", exact=True)).to_be_visible()
    expect(add_sheet.get_by_role("button", name="Välj kiss", exact=True)).to_be_visible()
    add_sheet.get_by_role("button", name="Stäng", exact=True).click()
    expect(add_sheet).to_have_count(0)
    assert page.evaluate("window.__tasslaLogWrites ?? 0") == 0, "Opening and closing historical-day controls must not write"
    passed("Historical controls open and close without writes")

    page.get_by_role("button", name=re.compile(r"^Lägg till händelse(?: |$)")).click()
    page.get_by_role("button", name="Välj kiss", exact=True).click()
    manual_sheet = page.get_by_test_id("center-modal-bottom-sheet")
    manual_date = manual_sheet.get_by_role("textbox", name="Datum, år-månad-dag")
    manual_date.fill("2026-10-12")
    manual_sheet.get_by_role("textbox", name="Tid, timmar och minuter").fill("08:30")
    manual_save = manual_sheet.get_by_role("button", name="Spara händelse", exact=True)
    manual_save.click()
    expect(manual_sheet.get_by_text("Välj ett giltigt datum och en tid som inte ligger framåt.", exact=True)).to_be_visible()
    assert page.evaluate("window.__tasslaLogWrites ?? 0") == 0, "A future date must not create a write"
    manual_date.fill("2026-10-10")
    manual_save.evaluate("button => { button.click(); button.click(); }")
    expect(page.get_by_role("button", name=re.compile(r"^Valt datum Igår · .*Öppna kalender$"))).to_be_visible()
    expect(page.get_by_role("button", name=re.compile(r"^Kiss 08:30"))).to_be_visible()
    assert page.evaluate("window.__tasslaLogWrites ?? 0") == 1, "Manual backdated entry should start one write"
    page.get_by_role("button", name="Ångra: Kiss loggat", exact=True).click()
    passed("Manual entry rejects the future, saves the chosen local day and time once on rapid taps, and supports undo")

    open_log(page, 375)
    page.evaluate("window.__tasslaLogWrites = 0")
    page.get_by_role("button", name="Visa föregående dag", exact=True).click()
    expect(page.get_by_role("heading", name="Logga i efterhand", exact=True)).to_be_visible()
    expect(page.get_by_role("button", name="Logga kiss i efterhand", exact=True)).to_be_visible()
    expect(page.get_by_text("Öppna en händelse för att ändra datum.", exact=True)).to_be_visible()
    expected_local_time = page.evaluate("new Intl.DateTimeFormat('sv-SE', {hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).format(new Date())")
    page.get_by_role("button", name="Logga kiss i efterhand", exact=True).click()
    expect(manual_date).to_have_value("2026-10-10")
    assert page.evaluate("window.__tasslaLogWrites ?? 0") == 0
    manual_sheet.get_by_role("button", name="Stäng", exact=True).click()
    page.get_by_role("button", name="Tillbaka till idag", exact=True).click()
    page.get_by_role("button", name="Logga kiss", exact=True).click()
    expect(page.get_by_role("button", name=re.compile(r"^Valt datum Idag · .*Öppna kalender$"))).to_be_visible()
    kiss_row = page.get_by_role("button", name=re.compile(rf"^Kiss {re.escape(expected_local_time)}"))
    expect(kiss_row).to_be_visible()
    assert page.evaluate("window.__tasslaLogWrites ?? 0") == 1, "Quick logging today should start exactly one write"
    page.screenshot(path=str(output / "log-historical-quick-kiss-today-375.png"))
    page.get_by_role("button", name="Ångra: Kiss loggat", exact=True).click()
    expect(kiss_row).to_have_count(0)
    assert page.evaluate("window.__tasslaLogWrites ?? 0") == 1, "Undo removes the confirmed fixture row without a second add write"
    passed("Historical quick log uses the selected date, Today restores one-tap logging and undo")

    # The retrospective pattern card handles both categories at supported widths and sparse data.
    for width, height in ((375, 844), (430, 844), (375, 667)):
        page.set_viewport_size({"width": width, "height": height})
        page.goto(f"{base_url}?screen=log&today=2026-10-11&calendarScenario=markers&logScenario=potty-patterns-both")
        page.wait_for_timeout(350)
        scroll_to_bottom(page)
        card = page.get_by_role("region", name=re.compile("Dina senaste mönster:"))
        expect(card).to_be_visible()
        for label in ("Kiss", "Bajs"):
            expect(card.get_by_text(label, exact=True)).to_be_visible()
        expect(card.get_by_text(re.compile(r"\d+ gånger")).first).to_be_visible()
        expect(card.get_by_text(re.compile(r"Ungefär var")).first).to_be_visible()
        page.screenshot(path=str(output / f"log-patterns-both-{width}x{height}.png"))
        passed(f"Pattern summary renders both categories at {width}x{height}")

    # Check that the summary wraps without page overflow in a short viewport.
    page.set_viewport_size({"width": 375, "height": 667})
    page.goto(f"{base_url}?screen=log&today=2026-10-11&calendarScenario=markers&logScenario=potty-patterns-both")
    page.wait_for_timeout(350)
    scroll_to_bottom(page)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), "Pattern summary overflows"
    expect(page.get_by_role("region", name=re.compile("Dina senaste mönster:"))).to_be_visible()
    page.screenshot(path=str(output / "log-patterns-both-375x667.png"))
    passed("Pattern summary wraps without horizontal overflow")

    # Each sparse fixture retains only the category with sufficient history; below-threshold data hides the card.
    for scenario, labels in (("potty-patterns-pee", ("Kiss",)), ("potty-patterns-poop", ("Bajs",))):
        page.set_viewport_size({"width": 375, "height": 844})
        page.goto(f"{base_url}?screen=log&today=2026-10-11&calendarScenario=markers&logScenario={scenario}")
        page.wait_for_timeout(350)
        scroll_to_bottom(page)
        card = page.get_by_role("region", name=re.compile("Dina senaste mönster:"))
        expect(card).to_be_visible()
        for label in labels:
            expect(card.get_by_text(label, exact=True)).to_be_visible()
        expect(card.get_by_text(re.compile(r"\d+ gånger")).first).to_be_visible()
        expect(card.get_by_text(re.compile(r"Ungefär var")).first).to_be_visible()
        page.screenshot(path=str(output / f"log-patterns-{scenario}-375.png"))
        passed(f"Pattern summary renders {scenario} at 375px")

    page.set_viewport_size({"width": 375, "height": 667})
    page.goto(f"{base_url}?screen=log&today=2026-10-11&calendarScenario=markers&logScenario=potty-patterns-sparse")
    page.wait_for_timeout(350)
    scroll_to_bottom(page)
    expect(page.get_by_role("heading", name="Dina senaste mönster", exact=True)).to_have_count(0)
    page.screenshot(path=str(output / "log-patterns-sparse-375x667.png"))
    passed("Sparse pattern data keeps the full section hidden")

    # Long-press layout editing uses the same category-colored icon variant as the quick tile.
    page.set_viewport_size({"width": 375, "height": 844})
    page.goto(f"{base_url}?screen=log&today=2026-10-11&calendarScenario=markers&logScenario=potty-patterns-both")
    page.wait_for_timeout(350)
    quick_kiss = page.get_by_role("button", name="Logga kiss", exact=True)
    history_kiss = page.get_by_role("button", name=re.compile(r"^Kiss 07:30"))
    expect(quick_kiss.get_by_role("img", name="Kiss-ikon")).to_have_count(0)
    expect(history_kiss.get_by_role("img", name="Kiss-ikon")).to_have_count(0)

    def assert_tassla_icon(container, location):
        svg = container.locator('svg[data-testid^="tassla-icon-"]').first
        expect(svg).to_be_visible()
        image = svg.locator("image").first
        result = image.evaluate(r"""async element => {
          const href = element.href?.baseVal || element.getAttribute('href') || element.getAttribute('xlink:href');
          const decoded = new window.Image();
          decoded.src = href;
          await decoded.decode();
          const clip = element.getAttribute('clip-path') || '';
          const clipId = clip.match(/^url\(#(.+)\)$/)?.[1];
          const clipPath = Array.from(element.ownerSVGElement.querySelectorAll('clipPath')).find(node => node.id === clipId);
          const ids = Array.from(document.querySelectorAll('svg clipPath[id^="tassla-icon-"]')).map(node => node.id);
          return {src: decoded.currentSrc || decoded.src, width: decoded.naturalWidth, height: decoded.naturalHeight,
            clip, path: clipPath?.querySelector('path')?.getAttribute('d') || '', viewBox: element.ownerSVGElement.getAttribute('viewBox'),
            uniqueClipId: ids.filter(id => id === clipId).length === 1};
        }""")
        assert result["src"] and result["width"] > 0 and result["height"] > 0, f"Tassla icon image did not load in {location}: {result}"
        assert result["clip"].startswith("url(#") and result["path"], f"Tassla icon motif is not clipped in {location}: {result}"
        assert result["uniqueClipId"], f"Tassla icon clip id is not unique in {location}: {result}"
        return result["src"]

    pee_src = assert_tassla_icon(quick_kiss, "quick tile")
    assert assert_tassla_icon(history_kiss, "history") == pee_src, "Kiss must use the same local icon asset in quick tile and history"
    quick_mat = page.get_by_role("button", name="Logga mat", exact=True)
    history_mat = page.get_by_role("button", name=re.compile(r"^Mat 12:05"))
    assert_tassla_icon(quick_mat, "quick tile")
    assert_tassla_icon(history_mat, "history")
    water_row = page.get_by_role("button", name=re.compile(r"^Vatten 13:00"))
    water_src = assert_tassla_icon(water_row, "water history")
    assert water_src != pee_src, "Water and Kiss must use separate family assets"
    quick_bounds = quick_kiss.bounding_box()
    assert quick_bounds is not None
    page.mouse.move(quick_bounds["x"] + quick_bounds["width"] / 2, quick_bounds["y"] + quick_bounds["height"] / 2)
    page.mouse.down()
    page.wait_for_timeout(700)
    page.mouse.up()
    expect(page.get_by_role("heading", name="Ändra snabbval", exact=True)).to_be_visible()
    layout_kiss = page.get_by_role("button", name="Kiss, Till Fler typer", exact=True)
    layout_mat = page.get_by_role("button", name="Mat, Till Fler typer", exact=True)
    expect(layout_kiss).to_be_visible()
    expect(layout_mat).to_be_visible()
    expect(layout_kiss.get_by_role("img", name="Kiss-ikon")).to_have_count(0)
    assert assert_tassla_icon(layout_kiss, "long-press layout editor") == pee_src
    assert_tassla_icon(layout_mat, "long-press layout editor")
    accident_with_pee = page.get_by_role("button", name=re.compile(r"^Olycka 11:00"))
    expect(accident_with_pee).to_be_visible()
    assert_tassla_icon(accident_with_pee, "classified accident")
    page.screenshot(path=str(output / "log-layout-editor-kiss-375.png"))
    passed("Kiss uses the same amber surface in quick tile, history, and long-press layout editor")

    # The event-type picker inside the edit sheet must use that same category icon too.
    page.get_by_role("button", name="Klar med snabbval", exact=True).click()
    history_kiss.click()
    page.wait_for_timeout(350)
    expect(page.get_by_role("heading", name="Ändra händelse", exact=True)).to_be_visible()
    type_trigger = page.get_by_role("button", name="Händelsetyp: Kiss", exact=True)
    assert assert_tassla_icon(type_trigger, "event type trigger") == pee_src
    type_trigger.click()
    page.wait_for_timeout(120)
    kiss_option = page.get_by_role("radio", name="Kiss", exact=True)
    expect(kiss_option).to_be_visible()
    expect(kiss_option.get_by_role("img", name="Kiss-ikon")).to_have_count(0)
    assert assert_tassla_icon(kiss_option, "event type selector") == pee_src
    food_option = page.get_by_role("radio", name="Mat", exact=True)
    assert_tassla_icon(food_option, "event type selector")
    page.screenshot(path=str(output / "log-event-type-selector-kiss-375.png"))
    passed("Kiss keeps the same Tassla illustration in the event type trigger and selector")

    # Check actual scroll-bottom clearance with the final action and expanded quick actions.
    open_log(page, 360)
    page.get_by_role("button", name="Visa fler loggtyper", exact=True).click()
    scroll_to_bottom(page)
    footer = page.get_by_role("tablist", name="Huvudmeny").bounding_box()
    action = page.get_by_role("button", name="Lägg till händelse", exact=True).bounding_box()
    assert footer and action
    clearance = footer["y"] - (action["y"] + action["height"])
    assert clearance >= 8, f"Logga primary action clearance is {clearance:.2f}px at 360x844 with Fler open"
    page.screenshot(path=str(output / "log-bottom-gap-360-more-open.png"))
    passed(f"AppScreen scroll-bottom clearance with Fler open: {clearance:.2f}px")

    # Check layout and non-color cues at the planned viewports.
    for width, height in ((360, 844), (375, 844), (430, 844), (375, 667)):
        open_log(page, width, height)
        page.get_by_role("button", name="Visa fler loggtyper", exact=True).click()
        scroll_to_bottom(page)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), f"Horizontal overflow at {width}x{height}, standard text"
        page.screenshot(path=str(output / f"log-expanded-{width}x{height}.png"))
        page.add_style_tag(content="html { filter: grayscale(1); }")
        page.screenshot(path=str(output / f"log-gray-{width}x{height}.png"))
        passed(f"Standard layout, grayscale and no horizontal overflow at {width}x{height}")

    # The date picker includes an asynchronous marker read, empty month, and a retryable error.
    for scenario, expected in (("markers", "Prick visar dagar med loggar"), ("empty", "Inga loggar den här månaden"), ("loading", "Hämtar loggdagar…"), ("error", "Loggdagar kunde inte hämtas.")):
        open_log(page, 375, scenario=scenario)
        page.get_by_role("button", name=re.compile(r"^Valt datum .*Öppna kalender$")).click()
        page.wait_for_timeout(350)
        expect(page.get_by_text("oktober 2026", exact=False)).to_be_visible()
        expect(page.get_by_text(expected, exact=True)).to_be_visible()
        if scenario == "empty":
            expect(page.get_by_text("Inga händelser den här dagen", exact=True)).to_be_visible()
        page.screenshot(path=str(output / f"log-calendar-{scenario}-375.png"))
        if scenario == "error":
            expect(page.get_by_role("button", name="Försök hämta loggdagar igen", exact=True)).to_be_visible()
        if scenario == "markers":
            marker_day = page.get_by_role("button", name="lördag, 10 oktober 2026, har loggar", exact=True)
            marker_box = marker_day.bounding_box()
            assert marker_box and marker_box["width"] >= 44 and marker_box["height"] >= 44, f"Marked date target too small: {marker_box}"
            future_day = page.get_by_role("button", name="måndag, 12 oktober 2026, avstängd", exact=True)
            assert future_day.is_disabled(), "Future calendar date must be disabled"
            page.get_by_role("button", name="Visa nästa månad", exact=True).wait_for(state="visible")
            assert page.get_by_role("button", name="Visa nästa månad", exact=True).is_disabled()
            page.get_by_role("button", name="Visa föregående månad", exact=True).click()
            expect(page.get_by_text("september 2026", exact=False)).to_be_visible()
            page.screenshot(path=str(output / "log-calendar-previous-month-375.png"))
            page.get_by_role("button", name="Visa nästa månad", exact=True).click()
            page.get_by_role("button", name="lördag, 10 oktober 2026, har loggar", exact=True).click()
            expect(page.get_by_text("Händelser", exact=True)).to_be_visible()
            expect(page.get_by_role("button", name="Valt datum Igår · 10 oktober. Öppna kalender", exact=True)).to_be_visible()
            expect(page.get_by_role("button", name=re.compile(r"^Vaken 07:30"))).to_be_visible()
            expect(page.get_by_role("heading", name="Välj datum", exact=True)).to_have_count(0)
            page.screenshot(path=str(output / "log-calendar-selected-date-375.png"))
        passed(f"Calendar {scenario} state at 375px")

    open_log(page, 360, scenario="markers")
    page.get_by_role("button", name=re.compile(r"^Valt datum .*Öppna kalender$")).click()
    page.wait_for_timeout(350)
    narrow_target = page.get_by_role("button", name="lördag, 10 oktober 2026, har loggar", exact=True).bounding_box()
    assert narrow_target and narrow_target["width"] >= 44 and narrow_target["height"] >= 44, f"Calendar target below 44 pt at 360px: {narrow_target}"
    page.screenshot(path=str(output / "log-calendar-markers-360.png"))
    passed(f"Rendered calendar day target at 360px: {narrow_target['width']:.2f}×{narrow_target['height']:.2f}px")

    verify_swipe_delete(browser)
    assert not errors, errors
    browser.close()

(output / "browser-results.json").write_text(
    json.dumps({"passes": results, "pageErrors": errors, "reviewFixture": review, "scope": "Production LogScreen in RN Web with synthetic data; not native, backend or RLS certification"}, ensure_ascii=False, indent=2) + "\n",
    encoding="utf-8",
)
