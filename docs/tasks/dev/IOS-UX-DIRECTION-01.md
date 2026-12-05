# IPhone-upplevelse först i MVP

| Fält | Innehåll |
|---|---|
| ID / status | IOS-UX-DIRECTION-01, dokumentstyrning och lokal verifiering |
| Bas | `1c2883723552a63812d324f6c75ff12c9267c567` på `codex/tassla-daily-ux` |
| Mål | Ge UI-arbetet ett aktuellt kontrakt för en snabb, vägledd iPhone-upplevelse med rev02 som visuell målbild. |
| Mandat | Eriks instruktion 2026-11-27 om UI/UX, träningsguidning, mindre gränssnittstext och pausad QA för förstoringslägen. Bevara de åtta panelerna, innehållskrav, sparsemantik och gällande data- och releasebeslut. |
| Ägare / granskare | Koordinatorn skriver och kör lokala kontroller. Critic granskar kontraktet och Reviewer granskar slutdiffen oberoende. |
| Risk | M. Flera blandade prov och acceptanskrav ändras. Granska att funktionskontrollerna består. |
| Utanför scope | Produktkod, publicering, migrationer, nya beroenden, nya datafält, historiska bevis och en faktisk iPhone-/TestFlight-körning. |

## Läskällor och berörda områden

Läs den nya ägarinstruktionen, aktuell kod- och leveransstatus i DAILY-UX-02, det befintliga MVP-/designkontraktet och följande berörda instruktioner:

- `AGENTS.md`, `docs/decisions/MASTER-LOG.md`, `docs/mvp.md`, `docs/MVP-EXPERIENCE-CONTRACT.md`, `docs/design-rules.md`, `docs/design/vision-rev02-screen-contracts.md`, `docs/design/vision-rev02-spec.md`, `docs/plans/HOME-REV02-visual-ux-spec.md`.
- `docs/dev/workflow.md`, `docs/dev/ui-and-code-standards.md`, `docs/prompts/build-rev02-screens.md`, `docs/prompts/build-home-rev02.md`, `docs/tasks/dev/beta-final-qa.md`, `docs/tasks/dev/rapport.md` och denna uppgift.
- `.agents/skills/tassla-consumer-ux/SKILL.md`, `.agents/skills/mobile-ios-design/SKILL.md`, `.codex/agents/qa.toml`, `.codex/agents/implementer.toml`.
- `tools/visual-check/README.md` samt nedan angivna prover med textförstoring. Alla namn i tabellen avser filer i `tools/visual-check/`.

| Provverktyg | Filer |
|---|---|
| Delad skalning och huvudvyer | `text_scale.py`, `verify.py`, `verify-compact-layout.py`, `verify-vision-r02-home-panels.py`, `verify-ui-r02-04.py`, `verify-ui-copy-cleanup.py` |
| Hem och dagens uppgifter | `verify-activity-manager-flow.py`, `verify-checklist-custom-icons.py`, `verify-checklist-filters.py`, `verify-checklist-toggle-affordance.py`, `verify-daily-ring-motion.py`, `verify-development-content.py`, `verify-home-log-source.py`, `verify-home-memory.py`, `verify-routine-saved-not-selected.py`, `verify-traction-home.py` |
| Logg och stödytor | `verify-account-local-unlock.py`, `verify-flow-log.py`, `verify-flow-modals.py`, `verify-health-edit-forms.py`, `verify-insights-events.py`, `verify-mvp-build-feedback.py`, `verify-traction-metrics.py`, `verify-traction-reminders.py` |
| Träning och läsning | `verify-drive-articles.py`, `verify-flow-training.py`, `verify-know02.py`, `verify-knowledge-read-checklist.py`, `verify-training-completion.py`, `verify-training-continue-progress.py`, `verify-training-session-flow.py`, `verify-training-step-motion.py` |

## write_paths

- `.agents/skills/mobile-ios-design/SKILL.md`
- `.agents/skills/tassla-consumer-ux/SKILL.md`
- `.codex/agents/implementer.toml`
- `.codex/agents/qa.toml`
- `AGENTS.md`
- `docs/MVP-EXPERIENCE-CONTRACT.md`
- `docs/decisions/MASTER-LOG.md`
- `docs/design-rules.md`
- `docs/design/vision-rev02-screen-contracts.md`
- `docs/design/vision-rev02-spec.md`
- `docs/dev/app-start.md`
- `docs/dev/ui-and-code-standards.md`
- `docs/dev/workflow.md`
- `docs/mvp.md`
- `docs/plans/FLOW-LOG-01-calendar-ux-plan.md`
- `docs/plans/FLOW-PANELS-6-7-image-diversity-v1.md`
- `docs/plans/HOME-REV02-visual-ux-spec.md`
- `docs/plans/HOME-TIME-01-time-choice-and-home-timeline.md`
- `docs/plans/LOGGA-ux-spec.md`
- `docs/plans/VISION-REV02-DOG-PROFILE-UX-SPEC-v2.md`
- `docs/prompts/build-home-rev02.md`
- `docs/prompts/build-rev02-screens.md`
- `docs/tasks/Training-progression-mvp.md`
- `docs/tasks/dev/IOS-UX-DIRECTION-01.md`
- `docs/tasks/dev/UI-ACCESSIBILITY-PHASE-2-5.md`
- `docs/tasks/dev/app-04.md`
- `docs/tasks/dev/beta-final-qa.md`
- `docs/tasks/dev/ds-code-01.md`
- `docs/tasks/dev/queue.json`
- `docs/tasks/dev/rapport.md`
- `docs/tasks/dev/vision-rev02-dog-profile-v2.md`
- `tests/README.md`
- `tests/daily-checklist-filters.test.mjs`
- `tests/knowledge-search-screen.test.mjs`
- `tests/log-screen-policy.test.mjs`
- `tests/passport.test.mjs`
- `tests/ui-r02-04-panelhelhet.test.mjs`
- `tools/visual-check/README.md`
- `tools/visual-check/text_scale.py`
- `tools/visual-check/verify-account-local-unlock.py`
- `tools/visual-check/verify-activity-manager-flow.py`
- `tools/visual-check/verify-checklist-custom-icons.py`
- `tools/visual-check/verify-checklist-filters.py`
- `tools/visual-check/verify-checklist-toggle-affordance.py`
- `tools/visual-check/verify-compact-layout.py`
- `tools/visual-check/verify-daily-ring-motion.py`
- `tools/visual-check/verify-development-content.py`
- `tools/visual-check/verify-drive-articles.py`
- `tools/visual-check/verify-flow-log.py`
- `tools/visual-check/verify-flow-modals.py`
- `tools/visual-check/verify-flow-training.py`
- `tools/visual-check/verify-health-edit-forms.py`
- `tools/visual-check/verify-home-log-source.py`
- `tools/visual-check/verify-home-memory.py`
- `tools/visual-check/verify-insights-events.py`
- `tools/visual-check/verify-know02.py`
- `tools/visual-check/verify-knowledge-read-checklist.py`
- `tools/visual-check/verify-mvp-build-feedback.py`
- `tools/visual-check/verify-routine-saved-not-selected.py`
- `tools/visual-check/verify-traction-home.py`
- `tools/visual-check/verify-traction-metrics.py`
- `tools/visual-check/verify-traction-reminders.py`
- `tools/visual-check/verify-training-completion.py`
- `tools/visual-check/verify-training-continue-progress.py`
- `tools/visual-check/verify-training-session-flow.py`
- `tools/visual-check/verify-training-step-motion.py`
- `tools/visual-check/verify-ui-copy-cleanup.py`
- `tools/visual-check/verify-ui-r02-04.py`
- `tools/visual-check/verify-vision-r02-home-panels.py`
- `tools/visual-check/verify.py`

## Acceptans och bevis

- Aktiva styrdokument och båda skills leder till samma val av bildreferens, interaktion, copy och iPhone-verifiering. Äldre beslut, renderhistorik och evidens för tidigare versioner går att följa.
- Automatiska layoutprov använder standardskrift. Bevara funktionsprov, relevanta standardlayouter och kontroll av reducerad rörelse. Kontrollera Python-syntax, aktiva testanrop, `pnpm check` och `git diff --check`.

## Nuläge

Branchens två senaste ändringar är den redaktionella UI-omläggningen och DAILY-UX-02, som flyttar dagens uppgifter och snabbloggning till framträdande platser. Produktionsvyn för Träning finns i `src/features/training/PublishedTrainingScreen.tsx`. Den har redan en publicerad programöversikt, övningssheet, tryckrespons, kort stegrörelse och en separat passlogg. Nästa förändring bör göra stegen begripligare och sänka mängden UI-text i den befintliga resan. Native iPhone-upplevelse och verklig datakoppling behöver sina egna bevis.

## Förslag till nästa produktcheckpoint

Öppna exakt publicerat övningssteg från den befintliga ingången i Träning. På standard-iPhone visar varje läge en tydlig huvudhandling och svarar direkt på tryck. Ge en kort väg från övning via befintligt val av hur passet gick till Spara pass. Den fullständiga instruktionen, dess säkerhetsvillkor och källor nås från samma övning.

Bedöm hela resan. Backa eller stäng före sparning utan skrivning. Ett fel eller osäkert svar behåller valet och ger försök igen eller kontroll när det passar. Efter bekräftat sparande syns passet vid återbesök för samma hund och steg. Delmål och nästa steg använder de befintliga reglerna. Visa före/efter, antal nödvändiga tryck och en skärmbildssekvens vid standardinställningar. Specificera exakt produktplan före kodändring. Följ upp med Hem → Checklista → Logga i den dagliga resan, sedan upptäckt → läsning i Kunskap.

## Checkpoint

Lokalt dokument- och verktygscheckpoint på basen ovan. Exakta ändrade vägar anges i `write_paths`. Critic gav PROCEED WITH CHANGES. Kontraktet uppdaterades med aktuell Hem-ordning, §14 för dokumenterade ägaravvikelser, M-risk och observerbara kriterier för träningsresan. Reviewer gav PASS efter korrigeringarna. Oberoende QA gav PASS för samstämmig policy, frånvaro av aktiva förstoringsprov och kvarvarande kontroll av standardlayout och rörelse. QA:s kontroll av körbarhet var avgränsad till de bevis som fanns då. Efter QA körde koordinatorn ytterligare webbläsarprov.

- `pnpm check` gav 933 av 933 godkända tester. Kövalidering med UTF-8, Python-syntax, YAML-frontmatter för båda skills och `git diff --check` passerade.
- Syntetiskt Chromium-prov vid 390×844 med normal text kontrollerade navigation och horisontell layout i Hem, Logga, Träning och Kunskap. På Träning verifierades sparat pass och separat delmålsbekräftelse med fixturens sparoperationer. Vid sparfel gick det att försöka igen, och vid osäkert svar användes samma operations-ID i återkontrollen.
- Riktade Python Playwright-prov passerade för Logga, modalflöden och reducerad rörelse, hälsoformulär, träningspass, träningssteg och tidslinje, Hemmets loggkälla samt Kunskaps läsning och checklista. De kördes mot lokala syntetiska byggen med standardskrift.
- Den fulla webbmatrisen är öppen. Äldre prov för kompakt layout, filter och ikonväljare i checklistan stannade på tidigare förväntade ingångar eller etiketter. Läsprovet gav 11/15 PASS. Det hade kvar en gammal förväntan om numrerade källor och gav inget verifierbart scrollvärde vid återgång till biblioteket. Den omställda kompakta läsvyn passerade. Native iPhone- och TestFlight-prov samt live databasverifiering återstår.

Nästa steg är att specificera och granska den avgränsade träningsresan ovan före ändring av produktkoden.
