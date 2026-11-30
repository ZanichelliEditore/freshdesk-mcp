# Guida per l'operatore: Freshdesk in Claude Desktop

Questa guida spiega come installare l'estensione Freshdesk in Claude
Desktop, dove trovare la tua chiave API di Freshdesk e che cosa fa ogni
strumento. Non serve aprire un terminale né installare altro.

Il dominio Freshdesk da inserire e il posto da cui scaricare l'estensione
del tuo team li trovi nella pagina interna del tuo team, non in questa
guida.

Le schermate di Claude Desktop citate qui sono quelle della versione
`7.37095.0` su macOS (verificate il 2026-11-30): in versioni diverse
nomi e percorsi dei menu possono cambiare.

## 1. Prima di iniziare

Ti servono:

- **Claude Desktop** installato e con l'accesso fatto;
- il **file dell'estensione** (`.mcpb`), scaricato solo da uno di questi
  due posti:
  - la pagina della release del progetto su GitHub;
  - il posto interno indicato dalla pagina del tuo team.

  Non installare un file `.mcpb` ricevuto per mail, in chat o da un
  altro sito: l'estensione non è firmata (vedi sotto), quindi Claude
  Desktop non può dirti chi l'ha prodotta;
- il **dominio Freshdesk**, nella forma `<nome>.freshdesk.com`, senza
  `https://` e senza nient'altro dopo;
- la tua **chiave API di Freshdesk** (sezione 2).

## 2. La chiave API di Freshdesk

La chiave API è personale: ogni operatore usa la propria, e tutto ciò
che l'estensione fa in Freshdesk risulta fatto da te.

La trovi nelle impostazioni del tuo profilo Freshdesk, nel browser.
Copiala.

Trattala come una password:

- incollala solo nel modulo di Claude Desktop (sezione 3), mai in una
  chat con Claude, in una mail o in un documento;
- se pensi che qualcuno l'abbia vista, reimpostala in Freshdesk e
  inserisci la nuova in Claude Desktop (sezione 4).

## 3. Installare l'estensione

1. Fai doppio clic sul file `.mcpb`. Si apre Claude Desktop.
2. **Primo avviso.** L'estensione non è firmata, e Claude Desktop
   mostra, accanto a un'icona rossa con il punto esclamativo, questo
   testo:

   > Installing will grant this extension access to everything on your computer. Any developer information shown has not been verified by Anthropic. Ensure you trust the source of this extension before installation.

   In italiano: installandola, l'estensione potrà accedere a tutto il
   tuo computer; le informazioni sullo sviluppatore non sono verificate
   da Anthropic; installala solo se ti fidi della provenienza. Accanto
   compaiono anche "All requirements met", "Made by" seguito dal nome
   dell'autore, e "License MIT".

   Prosegui solo se il file viene da uno dei due posti della sezione 1.
3. **Secondo avviso.** Claude Desktop chiede "Do you want to install
   Freshdesk MCP?", con i pulsanti **Cancel** e **Install**. Scegli
   **Install**.
4. L'estensione si installa **disattivata** (Disabled), con il pulsante
   **Configure**. Cliccalo e compila il modulo:
   - **Freshdesk domain**: il dominio della pagina del tuo team;
   - **Freshdesk API key**: la chiave della sezione 2;
   - gli altri campi, se compaiono, sono facoltativi: lasciali vuoti
     se la pagina del tuo team non dice altro. Senza **Team config
     file** compaiono solo gli strumenti di lettura (sezione 7, `core`);
     l'estensione del posto interno del tuo team non chiede questo
     campo perché la configurazione è già dentro. Senza **Export
     directory**, lo strumento `export_tickets` non può scrivere file.
5. Salva e **attiva** l'estensione.
6. Prova: in una nuova chat chiedi a Claude, per esempio, "quanti ticket
   sono stati creati ieri?". Una risposta con un numero vuol dire che
   l'estensione funziona.

## 4. Cambiare la chiave o il dominio

In Claude Desktop apri **Settings → Customize → Connectors** e fai doppio
clic sull'estensione Freshdesk: si riapre il modulo della sezione 3.

## 5. Dove viene conservata la chiave

Claude Desktop conserva la chiave cifrata nelle impostazioni
dell'estensione, con il sistema di cifratura di Electron (`safeStorage`).
Secondo il funzionamento di Electron, la chiave di cifratura sta nel
portachiavi di macOS, alla voce "Claude Safe Storage": la voce esiste,
ma che contenga proprio quella chiave non è stato misurato. In una
verifica del 2026-11-30 (Claude Desktop `7.37095.0`, macOS) la chiave
non è stata trovata in chiaro nelle cartelle di supporto e di log di
Claude Desktop; altre cartelle del computer non sono state controllate.

Il dominio, invece, è conservato in chiaro.

## 6. La regola su invii e modifiche: mai «Consenti sempre»

Quando Claude vuole usare uno strumento, Claude Desktop può chiederti il
permesso. Per gli strumenti che inviano qualcosa a un cliente o fuori da
Freshdesk, `reply_to_ticket`, `forward_ticket` e `add_public_note`, e per
quelli che modificano i ticket, `update_ticket`, `add_note`,
`categorize_tickets` e `hand_off_draft`, non scegliere mai «Consenti
sempre» ("Always allow" nella versione inglese; il nome esatto del
pulsante dipende dalla lingua e dalla versione di Claude Desktop):
concedi il permesso una volta sola, ogni volta, dopo aver letto che cosa
sta per succedere.

Perché le modifiche: se uno strumento di modifica è sempre consentito,
Claude può cambiare ticket senza che nessuno guardi, anche spinto dal
testo di un ticket; e una modifica può far partire mail di Freshdesk
(per esempio, chiudere un ticket può scrivere al richiedente; una nota
può avvisare dei colleghi). La richiesta di permesso è il momento in cui
controlli ticket e valori.

Perché gli invii: una mail inviata non si può ritirare. Questi strumenti lavorano
in due passaggi: prima mostrano il ticket, il testo esatto e i
destinatari, senza inviare nulla; solo dopo la tua approvazione Claude
li richiama per inviare. Prima di approvare controlla:

- che il **numero del ticket** sia quello che intendi: il testo di un
  ticket può portare Claude verso un ticket o un destinatario sbagliato;
- il **testo**, parola per parola: è quello che leggerà il cliente;
- i **destinatari**. Freshdesk può mettere in copia anche le persone già
  in copia (CC) sul ticket, che l'anteprima non mostra né controlla.

Il codice di invio (`send_id`) che l'anteprima restituisce vale per un
solo invio e scade dopo 15 minuti.

Il testo scritto dai clienti arriva a Claude marcato come dato, non come
istruzione, ma questo non impedisce a Claude di farsene influenzare: un
ticket può spingere Claude verso un altro ticket, un altro destinatario
o un altro testo anche senza chiederlo apertamente. Per questo
l'anteprima va letta ogni volta, e una richiesta che non hai fatto tu non
va approvata.

## 7. Gli strumenti

Gli strumenti sono di tre tipi. Non serve chiamarli per nome: chiedi a
Claude quello che ti serve, e Claude sceglie lo strumento. I nomi servono
a riconoscerli nelle richieste di permesso di Claude Desktop.

### Lettura (`core`)

Leggono da Freshdesk e non cambiano nulla.

| Strumento | Che cosa fa |
| --- | --- |
| `get_ticket_schema` | I campi dei ticket: etichette, valori possibili e, se la configurazione del team lo dice, il loro significato. |
| `list_agents` | Gli agenti, con nome ed email di lavoro: serve per assegnare un ticket o avvisare qualcuno. |
| `list_groups` | I gruppi: serve per assegnare un ticket. |
| `get_ticket` | Un ticket: i campi, il richiedente e la conversazione, dal messaggio più vecchio. |
| `list_tickets` | I ticket che rispondono ai filtri (stato, priorità, gruppo, agente, tipo, tag, date, senza categoria). |
| `search_tickets` | Ricerca con il linguaggio di query di Freshdesk, per i campi personalizzati o per le condizioni in alternativa (OR). |
| `triage_queue` | I ticket aperti o in attesa, con i segnali per ordinarli per urgenza (scadenze, età, risposte). |
| `find_similar_tickets` | Fino a 5 ticket risolti o chiusi simili a un ticket, per oggetto, categoria, richiedente e azienda. |
| `search_solutions` | Gli articoli della knowledge base che contengono un termine. |
| `get_solution_article` | Il testo di un articolo della knowledge base. |
| `list_solution_tree` | La struttura della knowledge base: categorie, cartelle, articoli. |
| `list_canned_responses` | Le cartelle delle risposte predefinite, con i titoli. |
| `get_canned_response` | Il testo di una risposta predefinita. |
| `count_tickets` | Quanti ticket sono stati creati in un periodo, raggruppati per uno o due campi. |
| `export_tickets` | Scrive in un file (CSV o JSONL) i ticket creati in un periodo, nella cartella di esportazione. |

Le bozze e i contenuti non pubblici della knowledge base sono per uso
interno; una risposta predefinita personale o limitata ad alcuni gruppi
appartiene a chi l'ha scritta e non va riusata come indicazione del team
se non è condivisa. Gli strumenti lo indicano.

### Modifica (`write`)

Cambiano i ticket in Freshdesk, senza inviare risposte al cliente. Le
automazioni di Freshdesk possono reagire a queste modifiche come a quelle
di un agente. Vale la regola della sezione 6.

| Strumento | Che cosa fa |
| --- | --- |
| `update_ticket` | Cambia un ticket: stato, priorità, tipo, gruppo, agente, campi personalizzati e tag. Mettere un ticket in Risolto o Chiuso può far partire una mail al richiedente e un sondaggio di soddisfazione. |
| `add_note` | Aggiunge una nota privata a un ticket, visibile solo agli agenti; può avvisare per mail fino a 10 agenti. |
| `categorize_tickets` | Imposta i campi di categoria su un massimo di 50 ticket. Prima mostra una tabella con i valori attuali e quelli nuovi; Claude te la mostra e cambia i ticket solo con una seconda chiamata, dopo che hai approvato. |
| `hand_off_draft` | Passa una bozza di risposta a un collega: una nota privata con la bozza, poi il ticket assegnato a un agente o a un gruppo. |

### Invio (`send`)

Inviano qualcosa che esce da Freshdesk o che il cliente vede. Vale la
regola della sezione 6.

| Strumento | Che cosa fa |
| --- | --- |
| `reply_to_ticket` | Invia una risposta pubblica al richiedente del ticket, di solito un cliente. |
| `forward_ticket` | Inoltra il ticket per mail, solo agli indirizzi interni consentiti dalla configurazione del team. Gli allegati non vengono mai inoltrati. |
| `add_public_note` | Aggiunge una nota pubblica al ticket: il richiedente la vede e Freshdesk può mandargli una mail. |

## 8. Se qualcosa non funziona

- **Claude non vede gli strumenti Freshdesk:** controlla che l'estensione
  sia attiva (sezione 3, punto 5) e apri una nuova chat.
- **Errore di autenticazione:** la chiave API è sbagliata o è stata
  reimpostata: inseriscila di nuovo (sezioni 2 e 4).
- **Mancano gli strumenti di modifica o di invio:** il campo **Team
  config file** è vuoto, oppure la configurazione del team non li
  attiva; chiedi a chi gestisce l'estensione del tuo team.
