"""Exercise the local public visual-check fixture with synthetic data."""
import os
import re
from playwright.sync_api import expect, sync_playwright

BASE = os.environ["TASSLA_UI_BASE_URL"].rstrip("/") + "/?screen="
EMPTY = "home&firstDay=true&state=empty&homeScenario=all-complete"


def button(page, name):
    return page.get_by_role("button", name=name, exact=True)


def expect_count(page, count):
    expect(page.get_by_role("progressbar", name=f"{count} av 3 dagsuppgifter klara")).to_be_visible()


def check_dog_dates(page):
    for screen in ("profile", "passport"):
        page.goto(BASE + screen)
        detail = page.get_by_text(re.compile(r"Född \d{4}-\d{2}-\d{2}"), exact=False).last
        expect(detail).to_be_visible()
        assert re.search(r"\nFödd \d{4}-\d{2}-\d{2}", detail.inner_text())
        assert detail.evaluate('''element => {
            const range = document.createRange();
            range.selectNodeContents(element);
            return new Set([...range.getClientRects()].filter(r => r.width > 0).map(r => r.top)).size === 2;
        }''')
        button(page, "Tillbaka till Mer").click()
        expect(page.get_by_role("heading", name="Mer", exact=True)).to_be_visible()


def check_development(page):
    page.goto(BASE + "home")
    progress = page.get_by_test_id("home-open-progress")
    expect(progress).to_have_accessible_name("Se dagens framsteg")
    assert min(progress.bounding_box()[key] for key in ("width", "height")) >= 44
    assert "Framsteg" not in progress.inner_text()
    entry = button(page, "Visa utveckling för Luna")
    expect(entry).to_be_visible()
    assert entry.bounding_box()["height"] >= 44
    entry.click()
    expect(page.get_by_role("heading", name="Lunas utveckling")).to_be_visible()
    button(page, "Tillbaka till Hem").click()
    button(page, "Öppna hundprofil för Luna").click()
    expect(button(page, "Redigera hundens uppgifter")).to_be_visible()
    expect(button(page, "Välj en annan hund")).to_be_visible()
    entry.click()
    button(page, "Tillbaka till Hundprofil").click()
    button(page, "Tillbaka till Hem").click()
    expect(page.get_by_test_id("home-dog-portrait")).to_be_visible()

    page.goto(BASE + "home&articleFixture=true&dogName=Alexanderson&ageExample=missing")
    expect(page.get_by_text("Alexanderson", exact=True)).to_be_visible()
    expect(page.get_by_text("Ålder saknas", exact=True)).to_be_visible()
    button(page, "Visa utveckling för Alexanderson").click()
    expect(page.get_by_text("Ålder visas när ett giltigt födelsedatum finns.")).to_be_visible()
    button(page, "Tillbaka till Hem").click()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def start_routine(page, outcome=""):
    page.goto(BASE + EMPTY + outcome)
    button(page, "Planera dagen").click()
    expect(page.get_by_test_id("daily-activity-manager")).to_be_visible()
    expect(page.get_by_test_id("center-modal-bottom-sheet")).to_have_count(0)
    expect(page.get_by_test_id("home-open-progress")).to_have_count(0)
    button(page, "Använd exemplet Morgonrutin, 3 punkter").click()
    button(page, "Lägg till idag").click()


def check_daily(page):
    start_routine(page)
    expect_count(page, 0)
    expect(page.get_by_test_id("checklist-routine-icon-water-outline")).to_be_visible()
    page.get_by_role("checkbox", name=re.compile("Gå ut och rasta")).click()
    expect_count(page, 1)
    button(page, "Visa listan med dagens uppgifter").click()
    expect_count(page, 1)
    for period in ["Denna vecka", "Alla", "Kommande", "Idag"]:
        page.get_by_role("tab", name=period, exact=True).click()
        title = "Dagens uppgifter" if period == "Idag" else "Uppgifter"
        expect(page.get_by_role("heading", name=title, exact=True)).to_be_visible()
    button(page, "Tillbaka till Hem").click()
    progress = button(page, "1 av 3 dagsuppgifter klara. Se dagens framsteg")
    expect(progress.get_by_text("1/3", exact=True)).to_be_visible()
    progress.click()
    expect_count(page, 1)
    expect(page.get_by_test_id("checklist-routine-icon-water-outline")).to_be_visible()
    button(page, "Visa dagens uppgifter").click()
    expect_count(page, 1)
    button(page, "Tillbaka till Hem").click()
    page.get_by_role("tab", name="Logg", exact=True).click()
    button(page, "Logga kiss").dblclick(delay=25)
    expect(page.get_by_text("Du har redan loggat det här. Lägga till ändå?", exact=True)).to_be_visible()
    button(page, "Avbryt").click()
    event = page.get_by_role("button", name=re.compile("^Kiss .+tryck för att ändra"))
    expect(event).to_have_count(1)
    page.get_by_role("tab", name="Hem", exact=True).click()
    expect(progress).to_contain_text("1/3")
    button(page, "Visa dagens uppgifter").click()
    expect_count(page, 1)
    page.get_by_role("tab", name="Logg", exact=True).click()
    expect(event).to_have_count(1)
    page.get_by_role("tab", name="Kunskap", exact=True).click()
    button(page, "Öppna listor för valpens fas").click()
    expect(page.get_by_role("heading", name="Listor för valpens fas")).to_be_visible()
    button(page, "Tillbaka till biblioteket").click()
    expect(button(page, "Öppna Vanliga frågor")).to_be_visible()


def check_recovery(page):
    for outcome in ("failed", "unknown"):
        start_routine(page, "&firstDayAdd=" + outcome)
        expect(page.get_by_test_id("daily-activity-manager")).to_be_visible()
        expect(page.get_by_role("dialog")).to_have_count(0)
        expect(page.get_by_role("checkbox", checked=True)).to_have_count(0)
        if outcome == "unknown":
            button(page, "Kontrollera samma ändring igen").click()
            expect_count(page, 0)
            expect(page.get_by_role("checkbox")).to_have_count(3)
        assert page.evaluate("window.__homeFirstDayMutationCounts.createCalls") == 1


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("TASSLA_UI_CHROMIUM"))
    for width, height in [(390, 844), (375, 667)]:
        page = browser.new_page(viewport={"width": width, "height": height}, locale="sv-SE", timezone_id="Europe/Stockholm")
        page.set_default_timeout(7000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        check_dog_dates(page)
        check_development(page)
        check_daily(page)
        check_recovery(page)
        assert not errors, errors
        print("PASS", width, height)
        page.close()
    browser.close()
