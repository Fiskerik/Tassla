# Bildramar i Träning

I ägarens iPhone-bild visade den stora bilden nästan bara himmel och rekommendationsbilderna visade oskarpa utsnitt. Originalfilerna innehöll rätt motiv. Träningsöversiktens gemensamma bildvy har nu samma uttryckliga bredd och höjd som varje bildram och beskär bilden med `cover`.

[Träning efter ändringen](traning-bildramar.png) · [Jämförelse med rev02 panel 6](panel-6-jamforelse.png) · [Symbol vid bildfel](bild-fallback.png)

Bilderna är tagna i React Native Web med syntetiska träningsuppgifter, normal text och en layout på 390 × 844 i dubbel pixeltäthet. Både originalmotiven och bildramarna granskades visuellt. Det tidigare felet syntes på iPhone, så efterkontrollen av den faktiska beskärningen på iOS behöver en ny iPhone-build.

Vid 375, 390 och 430 pt bredd fyllde det stora fotot och båda småbilderna sina ramar inom en pixel. Båda rekommendationerna öppnade övningar med motsvarande foto. Ett stoppat bildanrop för det stora fotot vid 390 pt visade träningssymbolen i samma yta. Webbläsaren rapporterade inga sidfel.
