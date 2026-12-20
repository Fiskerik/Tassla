# TASSLA-START-22 · Fyra sekunder med valp och boll

Plan v1, 2026-12-20 på 93ce02eea165e901e1fc44eba1aaedb6e0dd8718. Risk M. Arbetsgrenen är codex/astra-mods. Se kön för skrivvägar, beroenden och kontroller. Koordinatorn för kö, rapport, skärmkontrakt och historik. QA och separat granskning före lokal leverans.

Eriks nya tidsönskemål ersätter minimitidsdelen i START-14. Implementer skriver startvyn och dess tester. Koordinatorn skriver det avskilda syntetiska integrationsprovet. Critic gav klartecken med krav på obruten rörelse, separat välkomstläge och omedelbar återhämtning. UI-granskning av startbilden visar plats för texten.

Underlag i designreglerna §14, skärmkontraktet, MVP:s upplevelsekontrakt och berörda komponenter. Ingen ändrad autentisering, datalagring, publicering eller ny appdependency. Testa med syntetiska data. iOS-export är osignerad. Telefon, VoiceOver, riktiga konton och distribution kräver egna prov.

## Acceptans

- Visa samma animation under fyra sekunder vid snabb start och efter inloggning. Hämta data samtidigt.
- Samma scen genom laddningsstegen. Visa en välkomsthälsning utan påstådd hämtning när allt är klart.
- Fel, utloggning, återförsök och Minska rörelse får ingen extra väntan.

QA upptäckte att ProductWorkspace laddade Ionicons först efter introt. Flytta samma useFonts till DogWorkspace under hämtningen. Mät med fördröjt svar och fel. Koordinatorn tar över startfilerna efter implementerarens avslutade ändringar.

## Lokal kontroll

QA och oberoende granskning utan kvarstående lokala blockerare. Resultat, provbegränsningar och nästa steg finns i [arbetsrapporten](rapport.md) för 20 december. Se kön för ändrade kodfiler och testverktyg.
