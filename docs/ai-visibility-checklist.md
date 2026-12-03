# Checklist visibilità per AI e motori di ricerca

Cosa fanno già i siti (automatico a ogni build, dai contenuti del CMS):
`robots.txt` che accoglie i crawler AI, `llms.txt`, `sitemap.xml` con data di ultima modifica,
canonical e meta description su ogni pagina, titoli descrittivi della home, JSON-LD schema.org
(Laura come `Person`, Sistematica come `Organization`/`ProfessionalService`, articoli, podcast, eventi),
alt text con nome e cognome. I siti però diventano leggibili dagli assistenti AI solo quando sono online
sui domini veri: le anteprime Netlify sono protette da login.

## 1. Contenuti da rivedere sul sito

Priorità alta (oggi sono nel testo pubblico, e un assistente AI li leggerebbe come fatti):

- [ ] **Didascalia "Caption to come"** sotto la foto di About (sezione apparizioni).
- [ ] **Contatto esplicito**: oggi c'è solo il modulo. Quando esiste l'indirizzo email dedicato
      (vedi launch checklist), pubblicarlo; va aggiunto anche al JSON-LD (`contactPoint`).

Bio e fatti (servono informazioni da Laura, il sito oggi non le contiene):

- [ ] **Bio breve in terza persona sul sito di Laura.** C'è solo su Sistematica; la pagina About è in prima persona.
      Due o tre frasi fattuali in terza persona in About aiutano molto gli assistenti AI.
- [x] **Dettagli verificabili**: formazione e carriera, presi da LinkedIn, sono nelle impostazioni del sito
      (CMS: Settings (Laura) > Education e Career). Vanno aggiornati lì quando cambiano.
- [ ] **Ruoli attuali**: su LinkedIn Laura è Chief Growth Officer di NatureAlpha (dal 2024) e Strategic Advisor di
      Bountiful Financial (dal 2025). Sul sito compaiono solo come collaborazioni di Sistematica. Decidere se aggiungerli ai ruoli.
- [ ] **Princeton Theological Seminary**: su LinkedIn c'è un Master in Theology and Ecology (2025–2026). Il sito cita solo la Farminary. Sono i fatti che un LLM cerca per una risposta del tipo "chi è".
- [ ] **Nome di Tony Annett**: nelle pagine Moral Revolution è "Tony Annett", nelle voci di Speaking
      (lettera FT sull'AI, podcast Humanistic Management) "Anthony Annett". Per un LLM possono sembrare due persone:
      scegliere una forma, o scrivere "Anthony (Tony) Annett" almeno una volta.

Speaking & Press:

- [ ] **Date**: solo l'intervento in Vaticano ha una data. Aggiungere il mese a ogni voce
      (campo Date nel CMS): le voci datate diventano `Event` o `Article` con data nel JSON-LD.
      Basta il mese: il sito mostra e dichiara solo mese e anno.
- [ ] **NABE**: manca il link.

Immagini:

- [ ] **Alt text**: ho aggiunto il cognome. Controllare che ogni descrizione sia esatta e,
      dove si sa, nominare l'evento o il luogo (es. "Laura Segafredo greeting a guest at a conference dinner": quale?).
- [ ] **Logo e favicon** definitivi, e immagini di condivisione (già in launch checklist).

Facoltativo:

- [ ] Una riga visibile "Last updated" in fondo alle pagine (oggi la data è solo nel JSON-LD e nella sitemap).

## 2. Azioni fuori dal sito

Gli assistenti AI confrontano più fonti: più sono coerenti tra loro, più la risposta è sicura.

LinkedIn
- [ ] Headline e sezione About di Laura coerenti con la bio del sito (stessi ruoli, stesse parole chiave).
- [ ] Link a laurasegafredo.com e sistematica.biz nelle informazioni di contatto e in "In primo piano".
- [ ] Pagina aziendale **Sistematica Research & Advisory** su LinkedIn. Poi va aggiunta al JSON-LD di Sistematica
      (`sameAs`): oggi l'organizzazione non ha nessun profilo esterno da citare.
- [ ] Esperienze su LinkedIn con le stesse denominazioni del sito (Universe Partners, Arketa, All About Water, Columbia SIPA).

Wikidata (e Wikipedia)
- [ ] Valutare un elemento Wikidata per Laura Segafredo (occupazione, datore di lavoro, sito ufficiale,
      ID LinkedIn, Columbia). Wikidata chiede fonti indipendenti: la lettera sul Financial Times e le interviste
      pubblicate possono bastare. Una volta creato, l'ID va aggiunto al `sameAs` del JSON-LD.
- [ ] Non scrivere una voce Wikipedia su sé stessi (conflitto di interessi): eventualmente la scriverà qualcun altro.

Profili accademici e professionali
- [ ] Chiedere a Columbia SIPA di aggiungere il link a laurasegafredo.com nel profilo docente.
- [ ] ORCID e Google Scholar, se Laura ha pubblicazioni: danno identificativi stabili da aggiungere al `sameAs`.

Moral Revolution
- [ ] Nella descrizione del Substack e dello show su Apple Podcasts e Spotify, un link a laurasegafredo.com/moral-revolution/.

Partner e citazioni
- [ ] Chiedere a Universe Partners, Arketa, All About Water, Bountiful Financial e NatureAlpha una bio coerente
      con link al sito (pagine team, board, comunicati).
- [ ] Per le apparizioni (SRI360, Humanistic Management, AS/COA, MSCI): chiedere che la bio linki il sito.

Motori di ricerca (gli assistenti AI li usano per cercare)
- [ ] Google Search Console: inviare le due sitemap (già in launch checklist).
- [ ] **Bing Webmaster Tools**: inviare le due sitemap. Bing alimenta la ricerca di ChatGPT e Copilot.
- [ ] Verificare che Netlify non abbia regole firewall o di protezione bot che blocchino i crawler AI.

Verifica
- [ ] Dopo il lancio, provare `https://laurasegafredo.com/llms.txt`, `/robots.txt`, `/sitemap.xml` (e lo stesso su sistematica.biz).
- [ ] Controllare il JSON-LD con il [Schema Markup Validator](https://validator.schema.org/) e il
      [Rich Results Test](https://search.google.com/test/rich-results) di Google.
- [ ] Chiedere a ChatGPT, Claude, Perplexity e Gemini "Chi è Laura Segafredo?" e "Cos'è Sistematica Research & Advisory?"
      prima del lancio e poi dopo uno o due mesi, per vedere cosa cambia.
