# TASSLA-START-14 · Egen laddningsskärm för appstart och hunduppgifter

Bas `63e254709a9c0b58ac4c1f4a6c905d78cf545aa2`. Efter TASSLA-PROFILE-13. Codex skriver och granskar själv enligt Eriks uppdrag. Befintliga laddningsgrenar styr när motivet visas. Behåll native-start, kontogränser, fel, återförsök, dataflöden och lokala skelett efter öppning. Inga nya beroenden eller nätanrop.

## Godkännande

- Tasslas valp och boll visar verklig väntan på konto och hund. Fel, nytt försök och färdig vy tar över direkt.
- Statiskt vid Minska rörelse, uppläsbar status, ingen konstgjord väntan.

## Omfattning och prov

Skrivvägar i kön samt plan, kö, rapport och skärmkontrakt. Kontrollera verklig komponent på kort och lång skärm, avbrott och stilla läge, test för inkoppling samt ordinarie kontroller. Ingen separat startpanel i rev02. Telefon och distribution prövas separat.

## TASSLA-START-14 · 2026-12-18

Laddningsvy, kopplingar, guide, test och provyta enligt kön. Historiken registrerar pushen av paket 12–13. Egen kontroll av diff, importvägar, inbyggd avbrottshantering och bildkälla. Inga nya beroenden eller väntetider. pnpm check 973/973. RN Web 12 kontroller vid 375/390/402/430, inklusive stilla start, rörelse, avbrott och utbyte till färdig vy. Lokalt före/efter i daily3/start.html. Ingen fysisk iPhone, verkligt konto eller TestFlight verifierad. Nästa steg är att rätta träningsstatus och stegnavigering enligt Eriks bilder.
