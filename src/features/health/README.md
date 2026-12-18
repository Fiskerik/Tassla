# Hälsa

Öppna **Mer → Hälsa** i det inloggade arbetsflödet. **Planera** öppnar planvyn. **Registrera utfört** öppnar `HealthHistoryScreen.tsx` direkt med vald kategori. Historikformuläret hanterar utförda vaccinationer och veterinärbesök. `PlannedHealthScreen.tsx` är en separat vy för vaccinationer och veterinärbesök som ägaren planerar. Planvyn visar hjälptext i en scrollbar informationsmodal och handlingsstatus i en köad, tidsbegränsad popup; konflikt-, pending- och felstatus med exakt en prioriterad återställningsknapp ligger kvar synligt på sidan. Planer lagras i `dog_health_plans`; utförda händelser ligger kvar i `dog_events`. Ingen automatisk konvertering eller notisleverans sker. Flödena visar ägarregistrerade uppgifter, inte en verifierad journal, och ger inga medicinska råd. Utan data-props visar förhandsvisningen bara sin grund och gör inga anrop.

Hälsa använder vänsterställd rubrik och befintlig kapselvariant för sektionerna. Vaccination, veterinär och vikt använder befintliga kategorifärger; varje accent kompletteras av text och ikon. Vikt- och historikformulär behåller befintliga validerings- och återhämtningsflöden. Renderad webbevidens för R02-4B finns i `docs/design/evidence/vision-rev02/r02-4b/`; den säger inget om native hjälpmedel eller databasruntime.

Planerad hälsa använder den separata opt-in bärnstensrollen `tokens.colors.support.plannedHealth`. Texten `Planerad – inte genomförd` och statusorden på varje plan kompletterar färgen. Planering, utförd historik och lokal notifieringsbehörighet behåller skilda betydelser och befintliga datakällor. R02-4C:s renderbevis finns i `docs/design/evidence/vision-rev02/r02-4c/`.

`ProductWorkspace.tsx` äger separata rader, laddningsstatus, väntande mutationer och återförsök för vikt, utförd historik och planer. Dessa tillstånd finns kvar när vyn byts inom hundens workspace. `workspace-data.ts` läser och skriver utförd historik från `dog_events` och planer från `dog_health_plans`. Planer har stabilt UUID, typ `vaccination`/`vet_visit`, `due_on`, frivillig `description` och avstängda som standard frivilliga lokala påminnelsefält. Enheten schemalägger bara planer med framtida representerbar tid; högst 40 framtida planer visas som möjliga att schemalägga, medan fel, passerad tid och okänd sparstatus förblir skilda. En lokal avisering är inte ett leveransbevis. Varje läsning och mutation filtreras efter aktuell hund och vid behov id och typ. Rättningar och raderingar villkoras dessutom av datum och anteckning som lästes före försöket. Ingen offlinekö finns.

Datum för vikt och utförd historik måste vara ett verkligt lokalt `ÅÅÅÅ-MM-DD` till och med idag. Tid för utförd vaccination/veterinärhändelse är valfri och märks `Tid (valfri)`; ett tomt fält sparas som null. Ett valt klockslag använder lokal `HH:mm` utan JS Date- eller tidszonskonvertering. En känd tid visas förifylld vid redigering; äldre datum-only-poster förblir tomma. Kända tider visas i historikraden och Hem. Planens datum måste vara idag eller senare när planen skapas eller datumet ändras; en oförändrad passerad plan får rättas i anteckningen. Anteckningar trimmas, tom text lagras som null och gränsen är 500 Unicode-tecken. Utförd historik sorteras fallande, planer stigande efter datum och id. Båda hämtas i en läsning utan separat sidladdning; om listan når 40 poster kan äldre historik eller senare planer saknas och vyn visar en gränsnotis. Historikens och planens typ låses efter att posten skapats.

Vid osäker sparstatus kontrolleras samma stabila id och avsedda fält före ett återförsök. Vid ändrad post visas den aktuella versionen och ägaren måste uttryckligen bekräfta den innan en ny ändring kan starta. Senare ändringar skrivs inte över av ett gammalt återförsök. Resultat från tidigare hund eller konto ignoreras. Anteckningar skrivs inte till loggar.

Kör `pnpm check` för typkontroll, lint och lokala tester och `pnpm bundle:ios` för iOS-exporten. Dessa kontroller verifierar inte fysisk tangentbords-/skärmläsarupplevelse eller verklig Supabase/RLS-isolering. Tvåsyntetkontoverifiering och native UX redovisas separat när de faktiskt har körts.

## UI-RESET, 2026-10-09

`HealthScreen` är nu översikt med filter för vaccination/veterinär, förfallna/kommande planer och genomförda händelser. `WeightScreen` innehåller det tidigare viktflödet med oförändrade callbacks. `HealthHistoryScreen` används som editor i en sheet, initierad med vald post/typ; historiklistan ligger enbart i översikten. En ändrad sparad snapshot nycklar om editorn, och lyckad spara/radera stänger sheeten. Fel, osäker sparstatus och konfliktåterhämtning finns inne i editorn. Inga datakontrakt eller vårdråd har ändrats.

Planerade planer visar `due_time` som händelsetid, oberoende av notifieringsvalet. `reminder_minutes` visas som `Påminnelse HH:mm` när en tid finns; en avstängd sparad tid märks `· av`, medan en osatt tid inte visas. Sparade planer har en 44 pt åtgärdsknapp med alternativen `Ändra`, `Ta bort` och `Avbryt`; borttagning använder fortsatt bekräftelsen `Ta bort plan?`. Genomförd tid kommer från `occurred_time`. Den gemensamma tidsmodalen bekräftar ett formulärvärde innan slutlig sparaåtgärd.


## Responsiv tillgänglighet — 2b.2, 2026-10-19

Viktens Spara rättning/Avbryt staplas vid smal vy eller större text. Informationsraden för utförda hälsohändelser staplas vid samma brytpunkt, och dess befintliga BottomSheet använder keyboard-aware-läget. Datumfältets text får krympa intill den fasta kalenderknappen; tidsfältets layout är oförändrad. Mutationer, fältvärden, validering, hundscope och återhämtning ändras inte. Verifiera lokalt med node --experimental-strip-types --test tests/health-weight.test.mjs tests/health-history.test.mjs tests/planned-health.test.mjs tests/planned-health-feedback.test.mjs; kör pnpm check och pnpm bundle:ios för repoets fulla lokala kontroller. Syntetisk stor-text-render ersätter inte native Dynamic Type, VoiceOver/TalkBack eller OS-tangentbord.

## UI-R02-03 — kompakta hälsoredigerare och exakt planretur

Utförda händelser, vikt och plan redigeras i ett BottomSheet med en rubrik och fast Spara-footer; bakomliggande listor/statusar ligger kvar på sidan. Radera öppnar först en objektnamngiven dialog. Dirty-utkast skyddas vid stängning och workspace återställer samma formulär efter minimering inom oförändrat konto-/hund-/lifetime-scope. Hälsa skickar valt plan-ID plus returflik/scroll; det separata A03-flödet från Checklistor behåller sin egen planhämtning och retur.

Syntetisk public/review RN Web-verifiering och captures finns i `docs/design/evidence/vision-rev02/ui-r02-03-logg-halsa/health/`. De visar inte live Supabase/RLS, migrationer, native tangentbord/hjälpmedel eller full Panel 5 §14. Dessa grindar rapporteras separat.

Efter bekräftad viktmutation rensar workspace endast rätt scope- och objektsbundna recovery, även när editorn minimerats. Det gör att en lyckad statuskontroll åter öppnar vägen till Lägg till vikt. Planvyn visar normalt den exakt valda Hälsa-planen före allmän notisstatus och håller förklaringen i informationsmodalen.

## Översikt och återgång

Översikten använder den första posten i den datum- och id-sorterade viktlistan från ProductWorkspace. Vid pågående kontroll, sparning, läsfel eller laddning visas status på viktraden. Både raden och fliken Vikt leder till WeightScreen. Filterbyte animerar innehållet med ScreenTransition och följer Minska rörelse. En olöst historikändring har en egen väg tillbaka till utkastet. Planerade datum räknas aldrig in i Genomfört.

Kör `pnpm check` och de tre proven `verify-health-overview.py`, `verify-health-edit-forms.py` och `verify-flow-modals.py` enligt [lokal UI-verifiering](../../../tools/visual-check/README.md). Ange TASSLA_UI_BASE_URL och TASSLA_UI_EVIDENCE. Webbprovet delar syntetiska rader mellan översikten och passets förhandsvisning. Serveråterläsning, iOS-hjälpmedel och PDF-delning provas separat.
