# Specifiche funzionali — App per coltivare le relazioni

* **Versione:** 0.2
* **Stato:** Requisiti funzionali aggiornati con le decisioni concordate
* **Obiettivo:** definire il comportamento dell'applicazione, le regole di punteggio, le azioni, le notifiche e le schermate necessarie per implementare una prima versione funzionante.

---

## 1. Obiettivo dell'applicazione

L'applicazione aiuta l'utente a coltivare e mantenere le proprie relazioni personali, ricordandogli di dedicare attenzione alle persone importanti.

L'idea centrale è rappresentare simbolicamente lo stato di una relazione attraverso un punteggio numerico e una piantina che cambia aspetto in base al punteggio.

Il punteggio:
- diminuisce nel tempo per rappresentare il progressivo deterioramento di una relazione trascurata;
- aumenta o diminuisce in seguito alle azioni compiute;
- rimane sempre compreso tra 0 e 100.

L'applicazione deve aiutare l'utente a capire immediatamente come stanno andando le proprie relazioni, quali azioni ha compiuto recentemente e quali azioni può intraprendere.

L'app deve supportare le seguenti tipologie di relazione:
- acquaintance (conoscente);
- friend;
- family;
- lover.

---

## 2. Gestione delle relazioni

### 2.1 Requisiti generali
L'utente deve poter creare e gestire più relazioni indipendenti.

Ogni relazione deve avere:
- un nome;
- una tipologia;
- un punteggio;
- una piantina che rappresenta visivamente il suo stato;
- un tasso di decadimento determinato dalla tipologia;
- un insieme di azioni associate;
- uno storico delle azioni e delle variazioni di punteggio;
- un grafico dell'andamento del punteggio.

Il decadimento dipende dalla tipologia selezionata e non è configurabile per singola relazione in questa versione.

### 2.2 Punteggio iniziale
Il punteggio iniziale predefinito di una nuova relazione è 70/100.
L'utente deve poter modificare il punteggio iniziale quando crea una relazione.

I limiti sono:
- **Minimo:** 0.
- **Massimo:** 100.
- **Valore iniziale predefinito:** 70.

Il sistema deve garantire che nessuna operazione porti il punteggio al di sotto di 0 o al di sopra di 100.

---

## 3. Sistema di punteggio

### 3.1 Regole generali
Il punteggio rappresenta simbolicamente lo stato della relazione.
Può variare per due motivi:
1. **Decadimento temporale:** il punteggio diminuisce secondo la pendenza associata alla tipologia.
2. **Azioni:** il punteggio aumenta o diminuisce in seguito al completamento di azioni o all'applicazione di eventuali malus.

Ogni variazione deve essere registrata in modo da consentire la ricostruzione dell'andamento del punteggio.
Il punteggio deve rimanere sempre nell'intervallo 0–100.

### 3.2 Regola fondamentale del decadimento
Il decadimento è costante nel tempo, indipendente dalle azioni e non può essere sospeso o azzerato da un'azione.
Il decadimento si comporta come un frutto che marcisce: il processo continua indipendentemente da ciò che fa l'utente.

Di conseguenza:
- Un'azione positiva aumenta il punteggio, ma non interrompe il decadimento.
- Un'azione negativa può diminuire il punteggio, ma non modifica il decadimento.
- Il completamento di un'azione non azzera il conteggio del tempo.
- L'apertura dell'app non deve riavviare il decadimento.
- Il decadimento continua anche quando l'applicazione non viene utilizzata.
- Il tasso di decadimento è determinato dalla tipologia della relazione.

Se il punteggio raggiunge 0, rimane a 0 finché nuove azioni non lo aumentano.
Non sono previste conseguenze aggiuntive per una relazione che rimane a 0 per molto tempo.

### 3.3 Configurazione del decadimento
Per questa versione il decadimento è lineare nel tempo e la pendenza dipende dalla tipologia:

| Tipologia | Perdita |
| :--- | ---: |
| acquaintance | 1 punto ogni 24 ore |
| friend | 2 punti ogni 24 ore |
| family | 4 punti ogni 24 ore |
| lover | 6 punti ogni 24 ore |

Il punteggio memorizzato resta intero. Le frazioni di perdita maturate tra due aggiornamenti vengono conservate attraverso il riferimento temporale del decadimento e applicate quando raggiungono un punto intero; così un aggiornamento frequente non azzera le frazioni accumulate.
Il riferimento temporale non viene azzerato dal completamento di un'azione. Quando il punteggio raggiunge 0, resta a 0 senza accumulare penalità aggiuntive; il decadimento riprende a maturare dal tempo successivo quando un'azione aumenta il punteggio.

### 3.4 Tipologie
I valori canonici sono centralizzati nell'enum `RelationshipType` nel codice. Il database continua a memorizzare la tipologia come testo. Le tipologie legacy `other` e `colleague` vengono convertite in `acquaintance`.

### 3.5 Formula del punteggio
Il sistema deve calcolare il punteggio applicando le variazioni maturate dall'ultimo evento contabilizzato.

In forma generale:
$$\text{Nuovo punteggio} = \text{punteggio precedente} + \text{variazioni positive} - \text{variazioni negative} - \text{decadimento maturato}$$

Il risultato deve essere limitato all'intervallo 0–100.

Il sistema deve tenere traccia del tempo e delle frazioni di decadimento già contabilizzate per evitare perdite duplicate o frazioni perse.
Il completamento di un'azione non deve modificare il riferimento temporale del decadimento.

### 3.6 Aggiornamento del punteggio
Il punteggio deve essere ricalcolato:
1. Quando l'utente apre l'applicazione.
2. Immediatamente prima di comporre e inviare la notifica giornaliera.

Il calcolo deve applicare la perdita lineare maturata dall'ultimo aggiornamento contabilizzato.
L'apertura dell'applicazione non deve essere necessaria per mantenere matematicamente corretto il punteggio.
Non è necessario aggiornare materialmente il database ogni minuto: il riferimento temporale persistito consente di calcolare correttamente il valore in funzione del tempo trascorso e degli eventi registrati.

---

## 4. Gestione delle azioni

Le azioni rappresentano le attività che l'utente può compiere per coltivare una relazione.
Ogni azione deve essere configurabile individualmente.
Il punteggio assegnato dipende dalla singola azione e non dalla categoria di appartenenza.

### 4.1 Proprietà delle azioni
Ogni azione può avere le seguenti proprietà:
- Nome.
- Descrizione.
- Valore positivo in punti.
- Eventuale valore negativo in punti.
- Tipologia.
- Frequenza massima di esecuzione.
- Intervallo minimo tra due esecuzioni.
- Eventuale scadenza.
- Eventuale bonus per il completamento entro la scadenza.
- Eventuale malus per il mancato completamento entro la scadenza.

I valori devono essere configurabili.
Le proprietà non applicabili a una determinata azione devono poter essere omesse.

### 4.2 Azioni una tantum
Sono azioni che possono essere completate una sola volta.
Esempio: fare un regalo specifico.

Dopo il completamento:
- l'azione non deve più comparire nell'elenco delle azioni da fare;
- il completamento deve essere registrato nello storico;
- il punteggio deve essere aggiornato secondo le regole configurate.

### 4.3 Azioni ripetibili
Sono azioni che possono essere eseguite più volte.
Esempi:
- svolgere una determinata attività una volta al giorno;
- ripetere un gesto più volte al giorno;
- contattare una persona secondo una frequenza stabilita.

La frequenza è una proprietà della singola azione.
Il sistema deve verificare la disponibilità in base all'intervallo minimo o alla frequenza configurata.
Il valore in punti deve dipendere dalla configurazione dell'azione, non dal numero di volte in cui sarebbe teoricamente possibile ripeterla.

### 4.4 Azioni con scadenza
Un'azione può avere una scadenza.
L'utente deve poter configurare:
- la data o l'ora entro cui completarla;
- il bonus assegnato in caso di completamento entro la scadenza;
- il malus applicato in caso di mancato completamento entro il termine.

Un'azione può quindi assegnare un bonus quando viene completata correttamente e applicare un malus quando la scadenza viene superata.
Il sistema deve evitare che lo stesso malus venga applicato più volte per la medesima scadenza.
Se una scadenza viene modificata, il sistema deve ricalcolare gli effetti temporali interessati dalla modifica senza duplicare gli addebiti.
Le regole devono tenere conto delle azioni una tantum e di quelle ripetibili.

### 4.5 Conferma del completamento
Il completamento di un'azione richiede sempre una conferma esplicita dell'utente.
Il semplice tocco sull'azione non deve registrarla immediatamente come completata.

Il flusso previsto è:
1. L'utente seleziona un'azione.
2. L'app mostra una richiesta di conferma.
3. L'utente conferma il completamento.
4. Il sistema registra l'evento nello storico.
5. Il sistema applica la variazione di punteggio prevista.
6. L'interfaccia aggiorna lo stato della relazione e l'elenco delle azioni.

Se l'utente annulla la conferma, l'azione non deve essere registrata come completata.
Il decadimento continua indipendentemente dall'azione.

---

## 5. Schermate dell'applicazione

La prima versione deve privilegiare semplicità e chiarezza.
La progettazione grafica dettagliata verrà affrontata successivamente, mantenendo i comportamenti funzionali definiti in questa sezione.

### 5.1 Elenco delle relazioni
L'utente deve poter visualizzare tutte le relazioni create e selezionarne una.
L'elenco può mostrare:
- Nome della relazione.
- Punteggio attuale.
- Anteprima della piantina.
- Indicazione sintetica dello stato.

Toccando una relazione, si apre la schermata di riepilogo della singola relazione.

### 5.2 Riepilogo della singola relazione
Questa è la schermata principale di ciascuna relazione.
Deve permettere all'utente di capire immediatamente come sta andando la relazione e quali azioni può intraprendere.

Deve mostrare:
1. La piantina, in una posizione visivamente prominente.
2. Il punteggio attuale, chiaramente visibile su una scala da 0 a 100.
3. L'ultima azione compiuta, con una descrizione comprensibile.
4. Il numero di azioni ancora da completare.
5. Un accesso all'elenco delle azioni.
6. Un accesso allo storico.
7. Un accesso al grafico del punteggio.
8. Un accesso alle impostazioni della relazione.

Esempio:
- **Punteggio:** 82/100.
- **Stato:** pianta felice e rigogliosa.
- **Ultima azione:** «Hai fatto un regalo».
- **Pulsante:** «Hai 3 cose che puoi fare».

Se non è ancora stata registrata alcuna azione, la schermata deve mostrare un messaggio appropriato.
La schermata deve concentrarsi sullo stato della singola relazione, senza essere sovraccaricata da informazioni secondarie.

### 5.3 Elenco delle azioni da fare
Toccando «Hai X cose che puoi fare», l'utente apre una schermata dedicata alle azioni.

L'elenco deve:
- mostrare le azioni non ancora completate;
- escludere le azioni una tantum già completate;
- non mostrare le azioni completate, che appartengono allo storico;
- ordinare automaticamente le azioni;
- indicare quali azioni sono immediatamente disponibili;
- indicare quando le azioni temporaneamente non disponibili torneranno eseguibili;
- mostrare le scadenze, quando presenti.

Le azioni immediatamente disponibili devono avere priorità visiva.
Le azioni temporaneamente non disponibili devono essere accompagnate da una spiegazione comprensibile, indicando quando possibile il momento in cui torneranno disponibili.
Le azioni completate non devono essere inserite nell'elenco: per consultarle esiste lo storico.

#### Conteggio delle azioni
Il numero visualizzato nella schermata di riepilogo deve contare tutte le azioni non ancora completate, non soltanto quelle eseguibili nell'immediato.
Per esempio, se esistono cinque azioni non completate, ma soltanto due sono disponibili in quel momento, il riepilogo deve indicare:
«Hai 5 cose che puoi fare».

Nell'elenco, l'utente deve poter distinguere le azioni disponibili subito da quelle che richiedono di attendere.
Il conteggio deve essere coerente con le regole di ripetibilità e con lo stato corrente di ciascuna azione.
Per le azioni ripetibili, il sistema deve considerare le successive esecuzioni previste dalle regole di frequenza, senza conteggiare come nuove attività le ripetizioni che non sono ancora consentite.

### 5.4 Ordinamento delle azioni
L'ordinamento deve essere automatico.

Criteri concordati:
1. Le azioni immediatamente disponibili hanno priorità.
2. Le azioni non ancora disponibili vengono mostrate successivamente, con l'indicazione della disponibilità futura.
3. Le scadenze devono essere evidenziate quando presenti.

L'ordine esatto fra più azioni disponibili e quello fra azioni non disponibili deve essere definito durante la progettazione dell'interfaccia, mantenendo prioritari disponibilità e scadenze.

### 5.5 Storico delle azioni
Ogni relazione deve avere uno storico consultabile.

Lo storico deve registrare almeno:
- Data e ora dell'evento.
- Nome dell'azione o descrizione dell'evento.
- Punti guadagnati o persi.
- Variazione del punteggio.
- Eventuali informazioni utili a ricostruire il calcolo.

Devono essere registrati anche gli eventi di decadimento, così da poter ricostruire l'evoluzione del punteggio nel tempo.

L'utente deve poter:
- consultare gli eventi;
- modificare un evento errato;
- eliminare o annullare un evento errato.

Le azioni completate devono essere consultabili nello storico e non nell'elenco delle azioni da fare.
Per la prima versione è sufficiente una lista semplice, senza filtri avanzati.

### 5.6 Correzione dello storico e ricalcolo del punteggio
È stata concordata una soluzione semplice per la prima versione.
Quando un evento viene modificato o eliminato, il sistema ricalcola il punteggio a partire dal momento interessato dalla modifica e ricostruisce i risultati successivi.

Il ricalcolo deve:
1. Individuare l'evento modificato o eliminato.
2. Ricostruire il punteggio a partire dal punto interessato.
3. Riapplicare le variazioni successive nell'ordine temporale corretto.
4. Applicare il decadimento maturato secondo la configurazione della relazione.
5. Evitare di contabilizzare due volte lo stesso decadimento o lo stesso evento.
6. Aggiornare lo storico e i valori di punteggio conseguenti.
7. Aggiornare il grafico in base ai nuovi risultati.

Le correzioni devono essere coerenti con le regole di scadenza e con le eventuali modifiche delle azioni.
Il ricalcolo non deve azzerare o sospendere il decadimento: deve ricostruirlo correttamente nel periodo interessato.

### 5.7 Grafico del punteggio
Ogni relazione deve avere un grafico che rappresenti l'andamento del punteggio nel tempo.

Il grafico deve riflettere:
- il decadimento;
- i bonus delle azioni;
- i malus delle azioni;
- le modifiche e gli annullamenti degli eventi registrati;
- gli eventuali ricalcoli conseguenti.

Quando un evento viene modificato o eliminato, il grafico deve aggiornarsi automaticamente per rappresentare il nuovo andamento del punteggio.
I filtri temporali non sono necessari per la prima versione.

---

## 6. Piantina e rappresentazione dello stato

La piantina rappresenta visivamente lo stato della relazione.
Per la prima versione non si utilizza un avatar umano.
Sono stati concordati quattro stati, con le seguenti soglie esatte.

| Punteggio | Stato | Rappresentazione indicativa |
| :--- | :--- | :--- |
| 0–59 | Triste | Pianta secca o in cattive condizioni |
| 60–79 | Media | Pianta in condizioni intermedie |
| 80–99 | Felice | Pianta rigogliosa |
| 100 | Felicissima | Pianta rigogliosissima, con fiori |

Il punteggio 100 è l'unico che determina lo stato «Felicissima». Un punteggio di 99 corrisponde ancora allo stato «Felice».
Queste soglie devono essere applicate senza ambiguità e senza sovrapposizioni.

La logica che determina lo stato deve essere separata dalla grafica. In futuro sarà così possibile sostituire la piantina con un avatar o un'altra rappresentazione senza modificare il sistema di punteggio.

---

## 7. Notifiche

Le notifiche devono ricordare all'utente lo stato complessivo delle relazioni e aiutarlo a capire quali richiedono attenzione.

### 7.1 Frequenza e orario
I requisiti concordati sono:
- Una notifica riepilogativa al giorno.
- Orario predefinito: 18:00.
- Orario fisso alle 18:00 in questa versione; la personalizzazione è rinviata.
- Invio previsto tutti i giorni, compresi sabato e domenica.
- Utilizzo del fuso orario locale.
- Gestione corretta del passaggio tra ora solare e ora legale.

La notifica deve mantenere l'orario programmato indipendentemente dagli aggiornamenti del punteggio.
L'apertura dell'applicazione non deve spostare l'orario della notifica.

### 7.2 Aggiornamento prima dell'invio
Prima di comporre la notifica, il sistema aggiorna i punteggi di tutte le relazioni. Se il task viene eseguito prima delle 18:00, programma una notifica locale per le 18:00 e ne calcola i punteggi previsti per quell'orario. Se il task viene eseguito dopo le 18:00, invia la notifica immediatamente. Quando l'app è aperta o i dati cambiano, la notifica ancora in attesa viene aggiornata.
L'esecuzione del task in background è gestita dal sistema operativo e può essere ritardata; l'app non accumula notifiche dei giorni precedenti.

### 7.3 Contenuto della notifica
La notifica deve riportare il nome e il punteggio delle relazioni selezionate. In questa versione non elenca le singole azioni. Se non esistono relazioni, invita l'utente ad aprire l'app e aggiungerne una. Deve essere sintetica, leggibile e utile.

### 7.4 Quando tutte le relazioni possono essere mostrate
Se tutte le relazioni possono entrare nella notifica, devono essere mostrate tutte.
L'ordinamento preferito è dal punteggio più alto al più basso.

### 7.5 Quando ci sono troppe relazioni
Se ci sono più di quattro relazioni, mostrare le quattro con il punteggio più basso, dalla peggiore alla migliore.
Indicare quante relazioni sono state omesse, per esempio «E altre 3 relazioni».

Toccando la notifica, l'utente deve poter aprire l'applicazione e consultare il riepilogo completo.

### 7.6 Punteggi uguali nella notifica
Quando due o più relazioni hanno lo stesso punteggio, si applicano questi criteri secondari:
1. **Scadenza più vicina:** ha la priorità la relazione con un'azione in scadenza prima delle altre.
2. **Ordine alfabetico:** se non esistono scadenze che determinano una priorità, le relazioni vengono ordinate alfabeticamente.

L'ordinamento alfabetico costituisce quindi il criterio alternativo quando non ci sono scadenze da considerare.
Il criterio deve essere deterministico, in modo da prodruire risultati coerenti a parità di condizioni.

### 7.7 Dispositivo spento o non raggiungibile
L'obiettivo è mantenere stabile l'orario programmato ed evitare l'accumulo di notifiche arretrate.
Se il dispositivo è spento all'orario previsto, non è possibile mostrare la notifica in quel momento.
Se il task viene eseguito dopo le 18 nello stesso giorno, la notifica viene inviata immediatamente; i giorni precedenti non vengono recuperati.
Alla riaccensione, il sistema non deve inviare in massa tutte le notifiche perse.
Il comportamento effettivo deve rispettare le possibilità e i limiti del sistema operativo scelto.

*Nota tecnica: non è possibile garantire che una notifica venga effettivamente visualizzata esattamente alle 18 se il dispositivo è spento, il sistema operativo limita l'esecuzione o le notifiche sono disabilitate. L'app deve programmare l'orario richiesto e gestire questi limiti senza generare arretrati.*

### 7.8 Flessibilità futura
Il sistema deve essere progettato in modo da supportare, in futuro, intervalli di notifica più brevi.
La prima versione mantiene comunque una sola notifica riepilogativa giornaliera.
L'interazione fra eventuali preferenze di notifica per singola relazione e notifica cumulativa deve essere definita nella progettazione successiva.

---

## 8. Aggiornamento automatico e persistenza

Il punteggio deve essere corretto anche quando l'utente non apre l'applicazione per diversi giorni.
Il sistema non deve dipendere dall'esecuzione continua dell'app in background per mantenere corretto il valore del punteggio: il decadimento si ricava dal tempo trascorso e dal riferimento persistito.

Gli aggiornamenti obbligatori sono:
- all'apertura dell'app;
- immediatamente prima della notifica giornaliera.

Il calcolo deve recuperare tutte le perdite maturate dall'ultimo intervallo contabilizzato.

Il sistema deve evitare:
- doppi conteggi;
- perdite di punti non contabilizzate;
- riavvii accidentali del decadimento;
- incongruenze tra punteggio, storico e grafico.

I dati devono persistere tra chiusure e riavvii dell'applicazione.
La scelta del database, dell'eventuale sincronizzazione cloud e della tecnologia di pianificazione delle notifiche è rimandata alla progettazione tecnica.

---

## 9. Principi architetturali

L'implementazione deve rispettare i seguenti principi:
1. La logica del punteggio deve essere separata dall'interfaccia grafica.
2. Il decadimento deve essere indipendente dalle azioni e dall'apertura dell'app.
3. I dati e lo storico di ogni relazione devono restare indipendenti; la pendenza del decadimento è determinata dalla tipologia.
4. Ogni azione deve avere regole indipendenti.
5. Il decadimento lineare deve basarsi sul tempo trascorso e sulla tipologia.
6. Le pendenze di decadimento devono essere centralizzate insieme alle tipologie.
7. La piantina deve essere sostituibile senza modificare la logica funzionale.
8. Lo storico deve permettere di ricostruire l'andamento del punteggio.
9. Le modifiche allo storico devono produrre ricalcoli coerenti.
10. Il sistema deve evitare la duplicazione degli eventi e delle variazioni di punteggio.
11. Il sistema deve gestire correttamente le scadenze e i relativi malus.
12. La pianificazione delle notifiche deve rispettare i vincoli del sistema operativo.
13. Le regole funzionali devono poter essere verificate tramite test automatici.

---

## 10. Decisioni già concordate

Questa sezione raccoglie le decisioni prese durante la definizione dei requisiti.

| Argomento | Decisione |
| :--- | :--- |
| Punteggio iniziale | 70, modificabile |
| Limiti del punteggio | Da 0 a 100 |
| Decadimento | Lineare nel tempo, indipendente dalle azioni e determinato dal tipo |
| Interruzione del decadimento | Non consentita |
| Pendenze decadimento | acquaintance 1, friend 2, family 4, lover 6 punti al giorno |
| Tipi relazione | acquaintance, friend, family, lover; enum centrale e colonna DB testuale |
| Decadimento dati esistenti | Inizia dalla migrazione, senza perdite retroattive |
| Punteggio memorizzato | Intero; conserva il tempo frazionario maturato |
| Aggiornamento punteggio | All'apertura dell'app e prima della notifica |
| Punteggio a zero | Rimane a zero senza penalità aggiuntive |
| Stato triste | Da 0 a 59 |
| Stato medio | Da 60 a 79 |
| Stato felice | Da 80 a 99 |
| Stato felicissimo | Esclusivamente a 100 |
| Correzione dello storico | Ricalcolo dal punto interessato in avanti |
| Grafico | Si aggiorna dopo le correzioni |
| Malus per scadenza | Applicato durante il ricalcolo, senza doppi addebiti |
| Modifica della scadenza | Ricalcolo degli effetti interessati, senza duplicazioni |
| Notifica giornaliera | Tutti i giorni alle 18, fissa in questa versione |
| Aggiornamento prima della notifica | Obbligatorio |
| Troppe relazioni nella notifica | Le quattro relazioni con punteggio più basso, dalla peggiore alla migliore |
| Parità di punteggio nelle notifiche | Scadenza più vicina, altrimenti ordine alfabetico |
| Contenuto notifica | Nome e punteggio; nessuna azione elencata |
| Piattaforme | Android e iOS |
| Persistenza e notifiche | SQLite locale, `expo-background-task` e `expo-notifications`; nessun backend |
| Azioni completate | Visibili nello storico, non nell'elenco delle azioni da fare |
| Conferma delle azioni | Sempre richiesta |
| Ordinamento azioni | Automatico, con priorità alle azioni disponibili |
| Conteggio azioni | Tutte le azioni non ancora completate |
| Schermata principale della relazione | Piantina, punteggio, ultima azione e accesso alle azioni |
| Conseguenze aggiuntive a zero | Nessuna |

---

## 11. Punti ancora da definire

Le decisioni precedenti risolvono le ambiguità discusse nelle ultime conversazioni, ma non tutti i dettagli dell'applicazione sono ancora definiti.
Restano da decidere i seguenti punti.

### 11.1 Gestione delle relazioni
- L'utente deve poter eliminare definitivamente una relazione?
- È preferibile prevedere anche l'archiviazione?
- Che cosa succede allo storico se una relazione viene eliminata?

### 11.2 Regole dettagliate delle azioni
- Come devono essere rappresentate le diverse tipologie di azione nell'interfaccia?
- Come devono essere gestite le azioni ripetibili quando una precedente esecuzione è ancora in sospeso?
- Come deve comportarsi un'azione con scadenza se viene modificata dopo che il termine è già passato?
- Come devono essere trattati i bonus e i malus quando un evento viene corretto retroattivamente?

### 11.3 Conteggio delle azioni ripetibili
Il numero mostrato nel riepilogo deve rappresentare tutte le azioni non completate, ma occorre definire nel dettaglio come contare le azioni ripetibili.
In particolare, bisogna stabilire se un'azione ripetibile venga considerata una sola attività configurata oppure se le sue successive esecuzioni previste possano essere conteggiate separatamente.
La regola scelta dovrà essere coerente con l'elenco delle azioni e con le rispettive frequenze.

### 11.4 Ordinamento dettagliato delle azioni
Sono già stati stabiliti la priorità per le azioni disponibili e l'utilizzo delle scadenze come informazione importante.
Resta da definire l'ordine preciso fra:
- azioni disponibili senza scadenza;
- azioni disponibili con scadenza imminente;
- azioni non ancora disponibili;
- azioni non disponibili ma prossime alla scadenza.

### 11.5 Notifiche per singola relazione
Occorre stabilire se le relazioni possano avere preferenze di notifica individuali e, in caso affermativo, come conciliarle con la notifica riepilogativa giornaliera.

### 11.6 Piattaforma e tecnologia
Per questa versione sono stati scelti:
- Android e iOS;
- Expo/React Native e TypeScript;
- SQLite locale, senza sincronizzazione cloud;
- `expo-background-task` per il task differibile e `expo-notifications` per notifiche locali;
- orario fisso alle 18:00; la preferenza modificabile è rinviata.

### 11.7 Interfaccia grafica
La GUI deve essere progettata dopo aver consolidato i requisiti funzionali.
Dovranno essere definiti:
- layout delle schermate;
- stile visivo delle piantine;
- animazioni e transizioni;
- rappresentazione del punteggio;
- comportamento dei pulsanti;
- gestione degli errori e degli stati vuoti.

---

## 12. Flusso principale della prima versione

Il flusso funzionale essenziale sarà il seguente.

1. L'utente crea una relazione.
2. L'app propone il punteggio iniziale 70/100, modificabile.
3. L'utente configura la tipologia della relazione.
4. Il tipo della relazione determina la pendenza del decadimento.
5. L'utente crea le azioni associate alla relazione e ne configura punti, frequenze e scadenze.
6. L'app mostra l'elenco delle relazioni.
7. L'utente seleziona una relazione.
8. L'app aggiorna il punteggio e mostra la schermata di riepilogo con piantina, punteggio, ultima azione e numero di azioni non completate.
9. L'utente apre l'elenco delle azioni.
10. L'app mostra le azioni non completate, ordinandole automaticamente e indicando la disponibilità.
11. L'utente seleziona un'azione.
12. L'app richiede una conferma esplicita.
13. Dopo la conferma, l'app registra l'evento e aggiorna il punteggio.
14. Il decadimento continua senza essere azzerato dall'azione.
15. L'utente può consultare lo storico e il grafico.
16. Se un evento viene modificato o eliminato, il sistema ricalcola i valori successivi e aggiorna il grafico.
17. Se una scadenza viene superata, il sistema applica l'eventuale malus senza duplicazioni.
18. Ogni giorno, all'orario programmato, il sistema aggiorna i punteggi e compone la notifica riepilogativa.
19. La notifica mostra le relazioni secondo i criteri di ordinamento concordati.

---

## 13. Criteri minimi di verifica

Prima di considerare completata la prima versione, dovranno essere verificati almeno i seguenti casi.

### Punteggio e decadimento
- Una relazione nuova parte da 70, salvo diversa scelta dell'utente.
- Il punteggio non supera 100 e non scende sotto 0.
- Il decadimento continua anche dopo un'azione positiva.
- Aprire l'app non azzera il tempo trascorso.
- Il sistema applica tutte le perdite maturate senza duplicarle.
- Una relazione a zero non subisce ulteriori penalità automatiche.
- Le pendenze sono 1, 2, 4 e 6 punti al giorno per acquaintance, friend, family e lover.
- Aggiornamenti frequenti conservano la frazione di decadimento finché matura un punto intero.
- Le relazioni già esistenti iniziano a decadere dalla migrazione, senza perdite retroattive.

### Piantina
- Un punteggio di 59 produce lo stato triste.
- Un punteggio di 60 produce lo stato medio.
- Un punteggio di 79 produce lo stato medio.
- Un punteggio di 80 produce lo stato felice.
- Un punteggio di 99 produce lo stato felice.
- Soltanto un punteggio di 100 produce lo stato felicissimo.

### Azioni
- Il completamento richiede una conferma.
- Un'azione una tantum completata scompare dall'elenco delle azioni da fare.
- L'azione completata resta nello storico.
- Le azioni temporaneamente non disponibili mostrano informazioni sulla disponibilità futura.
- Il conteggio comprende le azioni non completate secondo le regole concordate.

### Storico e grafico
- Modificare un evento aggiorna il punteggio.
- Eliminare un evento aggiorna il punteggio.
- Le variazioni successive vengono ricalcolate correttamente.
- Il grafico riflette le correzioni.
- Il decadimento non viene conteggiato due volte durante il ricalcolo.

### Scadenze
- Un malus viene applicato quando matura la condizione prevista.
- Lo stesso malus non viene applicato più volte.
- Modificare una scadenza aggiorna gli effetti interessati senza duplicazioni.

### Notifiche
- L'orario è fisso alle 18:00 in questa versione.
- La notifica è prevista tutti i giorni.
- I punteggi vengono aggiornati prima della composizione della notifica.
- A parità di punteggio, viene considerata la scadenza più vicina; in assenza di scadenze rilevanti, si usa l'ordine alfabetico.
- Se ci sono più di quattro relazioni, la notifica mostra le quattro con punteggio più basso, dalla peggiore alla migliore.
- Le notifiche perse non vengono accumulate e inviate in massa alla riaccensione del dispositivo.
- Se il task parte prima delle 18:00, programma la notifica alle 18; se parte dopo le 18 nello stesso giorno, la invia subito.
- I tipi legacy `other` e `colleague` vengono migrati ad acquaintance; `friend` e `family` restano invariati.

---

## 14. Indicazioni per l'implementazione

Questo documento costituisce la base funzionale per iniziare lo sviluppo.
Non è necessario risolvere ogni dettaglio grafico prima di implementare la logica fondamentale. È però importante mantenere separate le regole già concordate dalle decisioni ancora aperte.

Si consiglia di procedere per fasi.

### Fase 1 — Modello dei dati e logica
- Relazioni.
- Azioni.
- Punteggi.
- Decadimento.
- Scadenze.
- Storico.
- Ricalcolo degli eventi.

### Fase 2 — Schermate essenziali
- Elenco delle relazioni.
- Riepilogo della singola relazione.
- Elenco delle azioni.
- Conferma del completamento.

### Fase 3 — Storico e grafico
- Consultazione degli eventi.
- Modifica ed eliminazione degli eventi.
- Ricalcolo dei punteggi.
- Aggiornamento del grafico.

### Fase 4 — Notifiche
- Programmazione giornaliera.
- Aggiornamento dei punteggi prima dell'invio.
- Composizione del riepilogo.
- Gestione dell'ordinamento e dei limiti del sistema operativo.

### Fase 5 — Verifica
- Test delle regole di punteggio.
- Test dei limiti 0–100.
- Test delle scadenze.
- Test dei ricalcoli.
- Test delle notifiche.
- Verifica della coerenza fra interfaccia, storico e grafico.

*Nota finale: le soglie della piantina, il comportamento del decadimento, l'aggiornamento del punteggio, la correzione dello storico, l'aggiornamento del grafico, la gestione dei malus, l'ordinamento delle notifiche e il conteggio generale delle azioni sono stati definiti sulla base delle decisioni prese nella conversazione. Gli elementi elencati nella sezione 11 rimangono invece da precisare prima o durante l'implementazione, senza modificare implicitamente le regole già concordate.*