# TASSLA-UI-23 · Enhetlig navigation och utrymme för snabbval på iPhone

Plan v1, 2026-12-20 på 93ce02eea165e901e1fc44eba1aaedb6e0dd8718. Risk L. Arbetsgrenen är codex/astra-mods. Se kön för skrivvägar, beroenden och kontroller. Koordinatorn för kö, rapport, skärmkontrakt och historik. QA och separat granskning före lokal leverans.

Koordinatorn skriver. Jämförelse med åtta paneler och tjugo vyer visar olika bakåtknappar, sänkt loggrubrik, ojämn bildkant vid inloggning och skurna snabbval när startguiden erbjuds. Prioritera befintliga stödhuvudet och gemensamma mått. Bevara flikar, innehåll, mål, skärmläsartext och scrollning. Avgränsa till observerade problem.

Underlag i designreglerna §14, skärmkontraktet, MVP:s upplevelsekontrakt och berörda komponenter. Ingen ändrad autentisering, datalagring, publicering eller ny appdependency. Testa med syntetiska data. iOS-export är osignerad. Telefon, VoiceOver, riktiga konton och distribution kräver egna prov.

## Acceptans

- Ge detaljvyer gemensam bakåtknapp och rubrik. Behåll tillgängligt namn, åtgärder och återgång.
- Första besöket visar alla fyra snabbval med etiketter ovanför guidens inbjudan vid 393 × 852 med reserverade marginaler.
- Jämför huvudflikar och stödvyer vid 393, 402, 430 och 440 punkters bredd. Prova navigering och lång text.

Vid omprov låg Utvecklings bild två punkter från den nya knappen. Använd tolv punkters marginal ovanför bilden utan att flytta åldersmarkeringen i bilden.

## Lokal kontroll

QA och oberoende granskning utan kvarstående lokala blockerare. Resultat, provbegränsningar och nästa steg finns i [arbetsrapporten](rapport.md) för 20 december. Se kön för ändrade kodfiler och testverktyg.
