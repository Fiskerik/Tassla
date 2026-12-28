"""Check the same saved feedback via both entrances with the synthetic journey catalog."""
import os
import re
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

base = os.environ["TASSLA_UI_BASE_URL"].rstrip("/") + "/?screen=training&trainingScenario=adaptive&ageExample=week20&progression=active"
out = Path(os.environ["TASSLA_UI_EVIDENCE"])
out.mkdir(parents=True, exist_ok=True)
baseline = os.environ.get("TASSLA_ADAPTIVE_BASELINE") == "1"
cases = [
    ("worked", "Gick som planerat", "Följ upp delmålet", "Tecken på framsteg"),
    ("practice", "Vi fortsätter öva", "Öva igen", "Gör det lättare"),
    ("early", "Vi avslutade tidigare", "Fortsätt i er takt", "Trygg träning"),
]
errors = []


def log_pass(page, answer):
    page.get_by_role("button", name=re.compile("^Logga ett träningspass")).click()
    page.get_by_role("radio", name=answer, exact=True).click()
    page.get_by_role("button", name="Spara träningspass").click()


def check_case(page, width, key, answer, action, heading):
    def capture(stage):
        page.evaluate("document.fonts.ready")
        page.screenshot(path=out / f"{width}-{key}-{stage}.png")

    page.goto(base)
    hero = page.get_by_test_id("training-continue-card")
    hero.click()
    exercise = page.get_by_test_id("training-exercise-page")
    title = "Ge namnet en glad klang"
    expect(exercise.get_by_role("heading", name=title)).to_be_visible()
    log_pass(page, answer)
    receipt = page.get_by_test_id("training-saved-session")
    expect(receipt).to_be_visible()
    expect(receipt.get_by_text("Bekräfta delmål", exact=True)).to_have_count(int(key == "worked"))
    if key == "worked" and not baseline:
        expect(page.get_by_role("button", name=f"Visa övning: {title}", exact=True)).to_be_visible()
    capture("saved")
    receipt.get_by_role("button", name="Stäng passbekräftelsen").click()
    if not baseline:
        expect(page.get_by_role("button", name=f"{action}: {title}", exact=True)).to_be_visible()
    page.get_by_role("button", name="Tillbaka", exact=True).click()
    expect(hero).to_contain_text("1 pass loggat")
    expect(hero).to_contain_text("0 av 3 delmål")
    if not baseline:
        expect(hero).to_have_attribute("aria-label", re.compile("^" + action + ": " + title))
    capture("training")
    hero.click()
    expect(exercise.get_by_role("heading", name=title)).to_be_visible()
    if not baseline:
        expect(exercise.get_by_test_id("training-priority-guidance")).to_contain_text(heading)
    page.get_by_role("tab", name="Hem", exact=True).click()
    home = page.get_by_test_id("home-training-journey")
    expect(home).to_contain_text(title)
    if not baseline:
        expect(home).to_contain_text(action)
    home.evaluate("el => el.scrollIntoView({block: 'center'})")
    capture("home")
    home.click()
    expect(exercise.get_by_role("heading", name=title)).to_be_visible()
    if not baseline:
        expect(exercise.get_by_test_id("training-priority-guidance")).to_contain_text(heading)
        expect(exercise.get_by_role("heading", name=heading, exact=True)).to_have_count(1)
        expect(exercise.get_by_role("heading", name="Trygg träning", exact=True)).to_have_count(1)
    expect(exercise.get_by_test_id("training-milestone-ready")).to_have_count(int(key == "worked"))
    capture("exercise")
    if key == "worked":
        log_pass(page, "Vi avslutade tidigare")
        expect(receipt).to_be_visible()
        expect(receipt.get_by_text("Bekräfta delmål", exact=True)).to_have_count(0)
        receipt.get_by_role("button", name="Stäng passbekräftelsen").click()
        next_action = "Öva igen" if baseline else "Fortsätt i er takt"
        page.get_by_role("button", name=f"{next_action}: {title}", exact=True).click()
        expect(exercise.get_by_role("heading", name=title)).to_be_visible()
        expect(exercise.get_by_test_id("training-milestone-ready")).to_have_count(0)
        if not baseline:
            expect(exercise.get_by_test_id("training-priority-guidance")).to_contain_text("Trygg träning")
    operations = page.evaluate("window.__tasslaTrainingProgressionOperations.map(item => item.action.kind)")
    assert operations == ["record_session"] * (2 if key == "worked" else 1), operations
    print(width, key, "PASS")


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.environ.get("TASSLA_UI_CHROMIUM"))
    for width, height in [(390, 844), (375, 667)]:
        page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="reduce")
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.set_default_timeout(6000)
        for case in cases:
            check_case(page, width, *case)
        if not baseline:
            page.goto(base + "&progressionWrite=unknown-before-retry")
            page.get_by_test_id("training-continue-card").click()
            log_pass(page, "Gick som planerat")
            retry = page.get_by_role("button", name="Kontrollera samma träningsändring igen")
            expect(retry).to_be_visible()
            expect(page.get_by_test_id("training-priority-guidance")).to_have_count(0)
            expect(page.get_by_test_id("training-milestone-ready")).to_have_count(0)
            page.get_by_role("tab", name="Hem", exact=True).click()
            expect(retry).to_be_visible()
            expect(page.get_by_test_id("home-training-journey")).not_to_contain_text("Följ upp delmålet")
            expect(page.get_by_role("button", name=re.compile("^Följ upp delmålet"))).to_have_count(0)
            retry.click()
            home = page.get_by_test_id("home-training-journey")
            expect(home).to_contain_text("Följ upp delmålet")
            home.click()
            expect(page.get_by_test_id("training-priority-guidance")).to_contain_text("Tecken på framsteg")
            expect(page.get_by_test_id("training-step-sessions")).to_have_text("1 pass loggat")
            print(width, "recovery PASS")
        page.close()
    browser.close()
    assert not errors, errors
