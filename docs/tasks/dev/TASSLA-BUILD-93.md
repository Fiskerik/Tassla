# Rutinloggning och iOS efter bygge 93

Första steget är att rätta jämförelsen i appen och behålla databasens skydd mot samtidiga uppdateringar. Därefter ska ett nytt signerat bygge kontrolleras i TestFlight.

## Verifierat lokalt

- Supabase-klientens filter för `completed_item_ids` måste innehålla en JSON-lista. Utan JSON-kodning gav tom lista, en punkt och flera punkter fel 22P02 i ett isolerat PostgreSQL-test. PATCH-kroppen ska fortfarande innehålla en lista.
- Appens klient med en lokal HTTP-ersättning mot PostgreSQL 17.5 klarade två avbockningar och två återställningar. En gammal jämförelse träffade noll rader. Inga ändringar av schema, behörigheter eller produktionsdata.
- Expo-exporten för iOS gick igenom. Båda Codemagic-flödena använder [Xcode 27.2](IOS-XCODE27-01.md) och väljer senaste TestFlight-nummer plus ett. Kontrollera SDK-kontrollen lokalt med `python -m unittest discover -s tests -p test_ios_sdk.py`. Testerna använder syntetiska IPA-filer.

## Nästa signerade bygge

1. Välj rätt commit i Codemagic och kör `tassla-ios-public` för uppladdning till App Store Connect utan automatisk betagranskning. Kontrollera byggnummer och `iphoneos27.2` i loggen. Vänta på Apples bearbetning.
2. Installera via intern TestFlight. Kontrollera kallstart, inloggningsretur, notifieringar och PDF-delning enligt [byggguiden](../../dev/app-start.md).
3. Använd en testrutin med två punkter. Bocka av en punkt, öppna appen igen och kontrollera att den sparats. Bocka av sista punkten och ångra sedan båda. Kontrollera efter omladdning och jämför tidpunkterna med Supabase-loggen för nya 22P02.
