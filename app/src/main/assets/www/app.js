/* Rezerva – Bunker stock: offline household emergency storage and rations. Runs in the Android WebView shell or any browser. */
(function () {
'use strict';
var D = window.PLAN_DATA;
var NB = window.AndroidBridge || null;
// The Windows app exposes its platform as an object (Electron's bridge can't set a plain string).
if (!window.RZ_PLATFORM && window.RZ_DESKTOP && window.RZ_DESKTOP.platform) window.RZ_PLATFORM = window.RZ_DESKTOP.platform;
// On a computer or a tablet held sideways the page fills the screen when it is wide enough (1000px): navigation
// on the left and cards side by side (CSS: html.desk). Phones never get that wide, so they keep the phone layout.
document.documentElement.classList.add('desk');
var STORE_KEY = 'plan180_state_v1';
var RATIONS = [500, 1000, 1500, 2000];

/* ---------- i18n ---------- */
var T = {
 en: {
  sub:'Survival management of storage and rations', rations:'Rations', home:'Home', stock:'Stock', monthly:'Monthly', guide:'Guide', settings:'Settings',
  foodDays:'Food in stock', waterDays:'Water in stock', days:'days', of:'of', target:'target', planKcal:'Full list would cover',
  itemsOk:'Fully stocked', toBuy:'To buy', out:'Out', expired:'Expired', expSoon:'Expiring soon', expiry:'Expiry',
  noAlerts:'Nothing expired or expiring in the next {n} days.', setDates:'{n} stocked items have no best-before date yet.',
  thisMonth:'This month', monthN:'Month {n}', bought:'bought', spent:'Spent', planned:'Planned', budget:'Budget',
  money:'Money', fullCost:'Full plan cost', remainCost:'Still to buy (est.)', monthlySpent:'Spent via monthly plan',
  phases:'Progress by phase', phase:'Phase', byCat:'By category', open:'Open',
  search:'Search items', all:'All', ok:'OK', buy:'Buy', soon:'Expiring', sortCat:'By category', sortPrio:'By priority', sortPhase:'By phase', sortExp:'By expiry', sortShelf:'By shelf life',
  noItems:'No items match.', add:'Add item', current:'In stock', targetQty:'Target', unitPrice:'Unit price (€)', kcalUnit:'kcal per unit',
  bestBefore:'Earliest best-before / expiry', clear:'Clear', setTarget:'Fill to target', memo:'Your notes', done:'Done',
  location:'Store in', storage:'Storage', validity:'Typical shelf life', temp:'Ideal storage', shelf:'Shelf-life class', notes:'Notes', priority:'Priority',
  pr1:'Critical', pr2:'High', pr3:'Medium', pr4:'Low', red:'Short life / cooler storage', yellow:'Medium life', green:'Long life',
  daysLeft:'{n} d left', daysAgo:'expired {n} d ago', today:'expires today', lineTotal:'Line total at target',
  name:'Name', unit:'Unit', category:'Category', del:'Delete item', delQ:'Delete this item?', cancel:'Cancel', confirm:'Delete',
  hide:'Remove from my list', restoreHidden:'Restore removed items ({n})',
  monthPlanTitle:'€{b}/month buying plan', planIntro:'A first-year starter plan within the monthly limit. Ticking a line adds it to your stock.',
  paid:'Paid €', addedStock:'Added {q} {u} to stock', removedStock:'Removed {q} {u} from stock', overBudget:'over budget',
  budgetTable:'Budget check', mth:'Month', unspent:'Unspent', cumul:'Running', planSpend:'Planned', actual:'Actual',
  phasesT:'Purchase phases', waterT:'Water plan', storeT:'Storage & safety', limitsT:'Important limitations', sourcesT:'Sources',
  spend:'Spend', check:'Check', waterNeed:'Drinking water per day', water180:'Drinking water for {d} days', waterStored:'Water you hold now', waterGap:'Still needed for {d} days',
  waterHow:'Counted from your stock: filled 20 L and 10 L containers plus sealed bottled water.',
  lang:'Language', household:'Household', people:'People', planDays:'Planning days', waterPP:'Drinking water per person (L/day)',
  monthlyPlan:'Monthly plan', monthBudget:'Monthly limit (€)', startMonth:'Plan starts in',
  reminders:'Expiry reminders', remindOn:'Notify me before items expire', first:'First warning (days before)', second:'Second warning (days before)', hour:'Check daily at (hour)',
  testNotif:'Send a test notification', testSent:'Test notification sent', notifBrowser:'Notifications work in the installed Android app.',
  data:'Your data', exportB:'Export backup', importB:'Import backup', exportCsv:'Export stock list (CSV)', reset:'Reset all data', resetQ:'Erase all stock, dates and monthly ticks?', resetDone:'All data reset',
  exported:'Backup saved', imported:'Backup restored', importBad:'That file is not a Rezerva backup or sync file.', saveFail:'Could not save: {e}',
  about:'Prices are planning estimates from the original spreadsheet. Calories are approximate. Always follow labels and official guidance.',
  sample:'', cats:{med:'Medical',nocook:'No-cook food',cook:'Cooking food',water:'Water',warm:'Warmth & shelter',power:'Power & comms',fuel:'Cooking & fuel',san:'Sanitation',tools:'Tools & safety',family:'Babies & pets'},
  newItem:'New item', custom:'Your item', remaining:'remaining',
  adults:'Adults', children:'Children', babies:'Babies (under 1)', pets:'Pets',
  helpBabiesPets:'Babies on formula and nappies, and pets you feed. When above zero, formula, nappies, baby wipes or pet food and supplies are added to the Stock list under Babies & pets, scaled by number and planning days. Count older children under Children.', rationA:'Daily ration per adult', rationC:'Daily ration per child', perDay:'per day',
  helpPeople:'Everyone who will eat from the stores. Food targets follow the total calories; per-person items (sleeping bags, headlamps, power banks…) follow the number of people.',
  helpDays:'How long the household should be able to live from its stores. Food, drinking water and daily consumables (soap, toilet paper, batteries, gas…) scale with it. Equipment such as stoves, filters and alarms does not.',
  helpRation:'Calories each person eats per day, and therefore how much food the list asks for. 2000 kcal is a normal adult day and 1500 a reduced one. 1000 and 500 kcal are short-term survival rations only: not safe for weeks, and not for children, pregnant or breastfeeding people, or anyone ill.',
  helpWater:'Drinking water per person per day. 3 L is the official minimum for planning in Ireland; add more for cooking, washing, hot weather or illness. Stored water, containers and purification supplies scale with it.',
  scaleNote:'Targets on the Stock list are recalculated from these settings. The original plan was 5 adults, 2000 kcal, 3 L, 180 days.',
  autoTarget:'Calculated for your household: {t}', ownTarget:'You set your own target.', useAuto:'Use calculated target',
  household2:'{a} adults · {c} children',
  rTitle:'Ration builder', rIntro:'Recipes made only from food you have in stock, sized to the ration you choose.',
  rKcal:'Ration size', rServ:'Servings', rNoCook:'No cooking (no power or fuel)', rRandom:'Randomise a day', rAgain:'Shuffle again',
  rDay:'A day at {k} kcal', rUse:'Take from stock', rUsed:'Taken from stock', undo:'Undo', rUndone:'Stock restored',
  rLasts:'At your rations, the food in stock feeds {p} people for about {d} days.', rLastsNone:'No food with calories is in stock yet. Add stock on the Stock tab.',
  rRecipes:'Quick recipes · {k} kcal', rNone:'None of the recipes can be made from what is in stock for this ration and number of servings.',
  rMissing:'{n} more recipes need items you are out of', rNeeds:'Needs: {x}', rNoDay:'Not enough suitable food in stock to build a full day at this ration.',
  rCook0:'No cooking', rCook1:'Hot water only', rCook2:'Stove', mins:'{n} min', perServing:'per serving', toTaste:'to taste',
  mealB:'Breakfast', mealL:'Lunch', mealD:'Dinner', mealS:'Snack', mealM:'Meal', rWarn:'Rations of 1000 kcal or less are for short emergencies only.',
  perDayShort:'day', method:'Method', photo:'Photo',
  aboutT:'About', ossT:'Open-source licences', ossIntro:'Rezerva uses these open-source components, unchanged, under the Apache License 2.0. The app itself is proprietary: © 2026 CyberCorvus Ltd, all rights reserved.', madeBy:'Created by Andrei B.A.', rights:'All rights reserved', version:'Version', aboutText:'Built from a household emergency plan for Ireland. The app does not use the internet and sends nothing to us or anyone else. Your data stays on this phone, in your own phone backups if they are on, and in any file you choose to send.',
  goodLuck:'If the day ever comes when you need this for real: stay calm, stay together, look after your neighbours, and good luck. We hope you never have to use it.',

  syncT:'Sync between phones', syncIntro:'Works without internet. Changes are combined: food taken or added on either phone counts once, and for dates, prices, targets and notes the newest edit wins.',
  syncFirst:'Setting up a second phone: on the new phone choose Replace the first time. After that, always Merge.',
  sendFile:'Send with Quick Share / Bluetooth', sendFileIos:'Send with AirDrop or share', openFile:'Open received file', showQr:'Show QR codes', scanQr:'Scan QR codes', qrOnlyApp:'QR codes and file sharing work in the installed Android app.',
  qrTitle:'Scan with the other phone', qrHelp:'On the other phone open Settings → Scan QR codes. Keep this screen bright, about 20–30 cm away. The codes repeat until all are read.',
  qrFrame:'Code {i} of {n}', close:'Close', hhCode:'Household code {c} · this phone {d}', lastSync:'Last merge: {d}',
  inTitle:'Data received', inFrom:'From {w} · last change {d}', sameHH:'a phone in your household', otherHH:'a different household',
  inOther:'This data comes from a different household. Merging would add their stock to yours. If you are setting up this phone, choose Replace.',
  merge:'Merge with this phone', replace:'Replace this phone’s data', replaceQ:'Replace everything on this phone with the received data?', merged:'Merged · {n} items updated', replaced:'Data copied from the other phone',
  backupFromV1:'an earlier version of the app',

  meds:'Medicines', medsT:'Medicines & leaflets', medsIntro:'Each person’s medicines with the dose from their own pharmacy label, how long the supply lasts, and the official leaflet saved on this phone.',
  addMed:'Add medicine', newMed:'New medicine', noMeds:'No medicines added yet. Add the ones your household takes regularly, plus the over-the-counter medicines you keep.',
  person:'Person', household:'Household', medName:'Medicine name', strength:'Strength (e.g. 500 mg)', doseLabel:'Dose, exactly as on your label',
  doseHint:'Copy it word for word from the pharmacy label or prescription. The app never suggests doses.', perDayLabel:'Used per day (for supply)', form:'Form',
  inStockNow:'In stock now', medExp:'Expiry date', rx:'Prescription medicine', notesLbl:'Notes', delMed:'Delete medicine', delMedQ:'Delete this medicine and its leaflets on this phone?',
  forms:{tablet:'tablets',capsule:'capsules',ml:'ml',dose:'doses',puff:'puffs',patch:'patches',sachet:'sachets',other:'units'},
  approxLeft:'about {n} {f} left', runsOut:'runs out {d}', noDose:'No dose entered', leaflets:'Leaflets', leafCount:'{n} leaflet(s)', leafNone:'No leaflet saved yet',
  addPdf:'Add PDF or photo from phone', takePhoto:'Photograph the paper leaflet', openLeaf:'Open', delLeaf:'Remove', leafSaved:'Leaflet saved', leafLocal:'Leaflets are stored on this phone only (they are too large to sync). Save them on each phone.',
  leafApp:'Saving leaflets works in the installed Android app.', noViewer:'No app on this phone can open this file.',
  healthT:'Allergies & contacts', allergies:'Allergies and important conditions', gp:'GP (name and phone)', pharmacy:'Pharmacy (name and phone)', edit:'Edit', notSet:'Not set',
  rulesT:'Using medicines safely', rules:['Take the dose on your own pharmacy label or the leaflet in the box. Never take more.','Keep each medicine in its original box with its leaflet.','Children’s doses depend on the product and the child’s weight: follow the product label or ask a pharmacist.','Never share prescription medicines or take someone else’s.','Antibiotics only with a prescription for that illness, taken exactly as prescribed.','Check expiry dates. Return expired medicines to a pharmacy.','Store as the label says. If a medicine needs a fridge, ask your pharmacist how to manage power cuts.','If unsure, ask a pharmacist or call your GP or out-of-hours service. In an emergency call 112 or 999.'],
  howLeafT:'How to get the official leaflet', howLeaf:['Best: photograph the paper leaflet from the box you actually have, page by page.','Or find the digital leaflet for your exact medicine (same name, strength and maker) on the HPRA website, hpra.ie, and save the PDF.','If the HPRA does not have it, the HSE suggests the European Medicines Agency: open the medicine’s EPAR on ema.europa.eu; the leaflet is in Annex III, “package leaflet”.','Then open the medicine here and tap “Add PDF or photo from phone”.'],
  runOutNote:'runs out', medExpired:'expired',
  _end:''
 },
 ro: {
  sub:'Gestionarea supraviețuirii: depozitare și rații', rations:'Rații', home:'Acasă', stock:'Stoc', monthly:'Lunar', guide:'Ghid', settings:'Setări',
  foodDays:'Hrană în stoc', waterDays:'Apă în stoc', days:'zile', of:'din', target:'țintă', planKcal:'Lista completă ar acoperi',
  itemsOk:'Stoc complet', toBuy:'De cumpărat', out:'Epuizate', expired:'Expirate', expSoon:'Expiră curând', expiry:'Expirare',
  noAlerts:'Nimic expirat sau care expiră în următoarele {n} zile.', setDates:'{n} articole din stoc nu au încă dată de expirare.',
  thisMonth:'Luna aceasta', monthN:'Luna {n}', bought:'cumpărate', spent:'Cheltuit', planned:'Planificat', budget:'Buget',
  money:'Bani', fullCost:'Cost total plan', remainCost:'Rămas de cumpărat (estimat)', monthlySpent:'Cheltuit prin planul lunar',
  phases:'Progres pe etape', phase:'Etapa', byCat:'Pe categorii', open:'Deschide',
  search:'Caută articole', all:'Toate', ok:'OK', buy:'De cumpărat', soon:'Expiră', sortCat:'Pe categorii', sortPrio:'După prioritate', sortPhase:'După etapă', sortExp:'După expirare', sortShelf:'După durabilitate',
  noItems:'Niciun articol găsit.', add:'Adaugă articol', current:'În stoc', targetQty:'Țintă', unitPrice:'Preț unitar (€)', kcalUnit:'kcal pe unitate',
  bestBefore:'Cea mai apropiată dată de expirare', clear:'Șterge', setTarget:'Completează la țintă', memo:'Notițele tale', done:'Gata',
  location:'Loc de depozitare', storage:'Depozitare', validity:'Valabilitate tipică', temp:'Depozitare optimă', shelf:'Clasă de durabilitate', notes:'Note', priority:'Prioritate',
  pr1:'Critică', pr2:'Ridicată', pr3:'Medie', pr4:'Scăzută', red:'Durată scurtă / depozitare mai rece', yellow:'Durată medie', green:'Durată lungă',
  daysLeft:'{n} z rămase', daysAgo:'expirat de {n} z', today:'expiră azi', lineTotal:'Total la țintă',
  name:'Denumire', unit:'Unitate', category:'Categorie', del:'Șterge articolul', delQ:'Ștergi acest articol?', cancel:'Anulează', confirm:'Șterge',
  hide:'Elimină din lista mea', restoreHidden:'Restabilește articolele eliminate ({n})',
  monthPlanTitle:'Plan de achiziții de {b} €/lună', planIntro:'Un plan de început pentru primul an, în limita lunară. Bifarea unei poziții o adaugă în stoc.',
  paid:'Plătit €', addedStock:'Adăugat {q} {u} în stoc', removedStock:'Scăzut {q} {u} din stoc', overBudget:'peste buget',
  budgetTable:'Verificare buget', mth:'Luna', unspent:'Necheltuit', cumul:'Cumulat', planSpend:'Planificat', actual:'Real',
  phasesT:'Etape de achiziție', waterT:'Plan pentru apă', storeT:'Depozitare și siguranță', limitsT:'Limitări importante', sourcesT:'Surse',
  spend:'Cheltuieli', check:'Punct de control', waterNeed:'Apă potabilă pe zi', water180:'Apă potabilă pentru {d} zile', waterStored:'Apă pe care o ai acum', waterGap:'Necesar rămas pentru {d} zile',
  waterHow:'Calculat din stoc: recipiente de 20 L și 10 L umplute plus apă îmbuteliată sigilată.',
  lang:'Limba', household:'Gospodărie', people:'Persoane', planDays:'Zile de planificare', waterPP:'Apă potabilă per persoană (L/zi)',
  monthlyPlan:'Plan lunar', monthBudget:'Limită lunară (€)', startMonth:'Planul începe în',
  reminders:'Mementouri de expirare', remindOn:'Anunță-mă înainte să expire articolele', first:'Primul avertisment (zile înainte)', second:'Al doilea avertisment (zile înainte)', hour:'Verificare zilnică la (ora)',
  testNotif:'Trimite o notificare de test', testSent:'Notificare de test trimisă', notifBrowser:'Notificările funcționează în aplicația Android instalată.',
  data:'Datele tale', exportB:'Exportă copia de siguranță', importB:'Importă copia de siguranță', exportCsv:'Exportă lista de stoc (CSV)', reset:'Resetează toate datele', resetQ:'Ștergi tot stocul, datele și bifele lunare?', resetDone:'Toate datele au fost resetate',
  exported:'Copia de siguranță a fost salvată', imported:'Copia de siguranță a fost restaurată', importBad:'Fișierul nu este o copie sau un fișier de sincronizare Rezerva.', saveFail:'Nu s-a putut salva: {e}',
  about:'Prețurile sunt estimări din foaia de calcul originală. Caloriile sunt aproximative. Respectați întotdeauna etichetele și recomandările oficiale.',
  sample:'', cats:{med:'Medical',nocook:'Alimente fără gătire',cook:'Alimente pentru gătit',water:'Apă',warm:'Căldură și adăpost',power:'Energie și comunicații',fuel:'Gătit și combustibil',san:'Igienă și salubritate',tools:'Unelte și siguranță',family:'Bebeluși și animale'},
  newItem:'Articol nou', custom:'Articolul tău', remaining:'rămas',
  adults:'Adulți', children:'Copii', babies:'Bebeluși (sub 1 an)', pets:'Animale de companie',
  helpBabiesPets:'Bebelușii hrăniți cu lapte praf și care folosesc scutece, și animalele pe care le hrăniți. Peste zero, laptele praf, scutecele, șervețelele pentru bebeluși sau hrana și accesoriile pentru animale apar în lista de stoc la Bebeluși și animale, în funcție de număr și de zilele de planificare. Copiii mai mari se trec la Copii.', rationA:'Rație zilnică per adult', rationC:'Rație zilnică per copil', perDay:'pe zi',
  helpPeople:'Toți cei care vor mânca din provizii. Țintele pentru alimente urmează totalul de calorii; articolele per persoană (saci de dormit, lanterne frontale, baterii externe…) urmează numărul de persoane.',
  helpDays:'Cât timp trebuie să poată trăi gospodăria din provizii. Alimentele, apa potabilă și consumabilele zilnice (săpun, hârtie igienică, baterii, gaz…) se ajustează după acest număr. Echipamentele precum aragazul, filtrele și detectoarele nu.',
  helpRation:'Câte calorii mănâncă fiecare persoană pe zi și, deci, câtă hrană cere lista. 2000 kcal este o zi normală pentru un adult, iar 1500 o zi redusă. 1000 și 500 kcal sunt rații de supraviețuire doar pe termen scurt: nu sunt sigure timp de săptămâni și nu sunt pentru copii, femei însărcinate sau care alăptează ori persoane bolnave.',
  helpWater:'Apă potabilă per persoană pe zi. 3 L este minimul oficial de planificare în Irlanda; adăugați mai mult pentru gătit, spălat, vreme caldă sau boală. Apa stocată, recipientele și produsele de purificare se ajustează după acest număr.',
  scaleNote:'Țintele din lista de stoc sunt recalculate după aceste setări. Planul original era pentru 5 adulți, 2000 kcal, 3 L, 180 de zile.',
  autoTarget:'Calculat pentru gospodăria ta: {t}', ownTarget:'Ai stabilit propria țintă.', useAuto:'Folosește ținta calculată',
  household2:'{a} adulți · {c} copii',
  rTitle:'Planificator de rații', rIntro:'Rețete făcute doar din alimentele pe care le ai în stoc, pe măsura rației alese.',
  rKcal:'Mărimea rației', rServ:'Porții', rNoCook:'Fără gătit (fără curent sau combustibil)', rRandom:'Generează o zi', rAgain:'Generează din nou',
  rDay:'O zi cu {k} kcal', rUse:'Scade din stoc', rUsed:'Scăzut din stoc', undo:'Anulează', rUndone:'Stoc refăcut',
  rLasts:'La rațiile tale, hrana din stoc ajunge pentru {p} persoane aproximativ {d} zile.', rLastsNone:'Încă nu ai alimente cu calorii în stoc. Adaugă stoc în fila Stoc.',
  rRecipes:'Rețete rapide · {k} kcal', rNone:'Niciuna dintre rețete nu se poate face din stocul actual pentru această rație și acest număr de porții.',
  rMissing:'Încă {n} rețete au nevoie de articole epuizate', rNeeds:'Necesită: {x}', rNoDay:'Nu sunt destule alimente potrivite în stoc pentru o zi întreagă la această rație.',
  rCook0:'Fără gătit', rCook1:'Doar apă fierbinte', rCook2:'Aragaz', mins:'{n} min', perServing:'per porție', toTaste:'după gust',
  mealB:'Mic dejun', mealL:'Prânz', mealD:'Cină', mealS:'Gustare', mealM:'Masă', rWarn:'Rațiile de 1000 kcal sau mai puțin sunt doar pentru urgențe scurte.',
  perDayShort:'zi', method:'Mod de preparare', photo:'Fotografie',
  aboutT:'Despre', ossT:'Licențe open-source', ossIntro:'Rezerva folosește aceste componente open-source, nemodificate, sub licența Apache 2.0. Aplicația în sine este proprietară: © 2026 CyberCorvus Ltd, toate drepturile rezervate.', madeBy:'Creată de Andrei B.A.', rights:'Toate drepturile rezervate', version:'Versiune', aboutText:'Construită pe baza unui plan de urgență pentru o gospodărie din Irlanda. Aplicația nu folosește internetul și nu trimite nimic nouă sau altcuiva. Datele tale rămân pe acest telefon, în backupurile telefonului dacă sunt pornite și în orice fișier alegi să trimiți.',
  goodLuck:'Dacă va veni vreodată ziua în care veți avea nevoie cu adevărat de ea: păstrați-vă calmul, rămâneți împreună, aveți grijă de vecini și mult noroc. Sperăm să nu fie nevoie niciodată.',

  syncT:'Sincronizare între telefoane', syncIntro:'Funcționează fără internet. Modificările se combină: alimentele luate sau adăugate pe oricare telefon se numără o singură dată, iar pentru date, prețuri, ținte și notițe câștigă cea mai recentă modificare.',
  syncFirst:'Pentru un al doilea telefon: pe telefonul nou alegeți Înlocuiește prima dată. După aceea, alegeți mereu Combină.',
  sendFile:'Trimite prin Quick Share / Bluetooth', sendFileIos:'Trimite prin AirDrop sau partajează', openFile:'Deschide fișierul primit', showQr:'Arată codurile QR', scanQr:'Scanează codurile QR', qrOnlyApp:'Codurile QR și partajarea fișierelor funcționează în aplicația Android instalată.',
  qrTitle:'Scanează cu celălalt telefon', qrHelp:'Pe celălalt telefon deschide Setări → Scanează codurile QR. Ține ecranul luminos, la circa 20–30 cm. Codurile se repetă până când sunt citite toate.',
  qrFrame:'Codul {i} din {n}', close:'Închide', hhCode:'Cod gospodărie {c} · acest telefon {d}', lastSync:'Ultima combinare: {d}',
  inTitle:'Date primite', inFrom:'De la {w} · ultima modificare {d}', sameHH:'un telefon din gospodăria ta', otherHH:'altă gospodărie',
  inOther:'Datele provin din altă gospodărie. Combinarea ar adăuga stocul lor la al tău. Dacă configurezi acest telefon, alege Înlocuiește.',
  merge:'Combină cu acest telefon', replace:'Înlocuiește datele acestui telefon', replaceQ:'Înlocuiești tot ce este pe acest telefon cu datele primite?', merged:'Combinat · {n} articole actualizate', replaced:'Datele au fost copiate de pe celălalt telefon',
  backupFromV1:'o versiune anterioară a aplicației',

  meds:'Medicamente', medsT:'Medicamente și prospecte', medsIntro:'Medicamentele fiecărei persoane, cu doza de pe propria etichetă de la farmacie, cât durează rezerva și prospectul oficial salvat pe acest telefon.',
  addMed:'Adaugă medicament', newMed:'Medicament nou', noMeds:'Nu ai adăugat încă medicamente. Adaugă-le pe cele luate regulat în gospodărie și medicamentele fără rețetă pe care le păstrezi.',
  person:'Persoana', household:'Gospodărie', medName:'Denumirea medicamentului', strength:'Concentrație (ex. 500 mg)', doseLabel:'Doza, exact ca pe etichetă',
  doseHint:'Copiați-o cuvânt cu cuvânt de pe eticheta farmaciei sau de pe rețetă. Aplicația nu sugerează niciodată doze.', perDayLabel:'Folosit pe zi (pentru rezervă)', form:'Formă',
  inStockNow:'În stoc acum', medExp:'Data expirării', rx:'Medicament cu rețetă', notesLbl:'Note', delMed:'Șterge medicamentul', delMedQ:'Ștergi acest medicament și prospectele lui de pe acest telefon?',
  forms:{tablet:'comprimate',capsule:'capsule',ml:'ml',dose:'doze',puff:'pufuri',patch:'plasturi',sachet:'plicuri',other:'unități'},
  approxLeft:'aprox. {n} {f} rămase', runsOut:'se termină {d}', noDose:'Nicio doză introdusă', leaflets:'Prospecte', leafCount:'{n} prospect(e)', leafNone:'Niciun prospect salvat',
  addPdf:'Adaugă PDF sau fotografie din telefon', takePhoto:'Fotografiază prospectul de hârtie', openLeaf:'Deschide', delLeaf:'Elimină', leafSaved:'Prospect salvat', leafLocal:'Prospectele sunt salvate doar pe acest telefon (sunt prea mari pentru sincronizare). Salvați-le pe fiecare telefon.',
  leafApp:'Salvarea prospectelor funcționează în aplicația Android instalată.', noViewer:'Nicio aplicație de pe telefon nu poate deschide acest fișier.',
  healthT:'Alergii și contacte', allergies:'Alergii și afecțiuni importante', gp:'Medic de familie (nume și telefon)', pharmacy:'Farmacie (nume și telefon)', edit:'Editează', notSet:'Necompletat',
  rulesT:'Folosirea în siguranță a medicamentelor', rules:['Luați doza de pe propria etichetă de la farmacie sau din prospectul din cutie. Niciodată mai mult.','Păstrați fiecare medicament în cutia originală, cu prospectul.','Dozele pentru copii depind de produs și de greutatea copilului: urmați eticheta produsului sau întrebați farmacistul.','Nu împărțiți medicamentele cu rețetă și nu le luați pe ale altcuiva.','Antibiotice doar cu rețetă pentru boala respectivă, luate exact cum au fost prescrise.','Verificați datele de expirare. Duceți medicamentele expirate la farmacie.','Depozitați ca pe etichetă. Dacă un medicament trebuie ținut la frigider, întrebați farmacistul cum procedați la pene de curent.','Dacă nu sunteți siguri, întrebați farmacistul sau sunați medicul de familie ori serviciul de gardă. În urgență sunați la 112 sau 999.'],
  howLeafT:'Cum obții prospectul oficial', howLeaf:['Cel mai bine: fotografiați prospectul de hârtie din cutia pe care o aveți, pagină cu pagină.','Sau găsiți prospectul digital pentru medicamentul exact (aceeași denumire, concentrație și producător) pe site-ul HPRA, hpra.ie, și salvați PDF-ul.','Dacă HPRA nu îl are, HSE recomandă Agenția Europeană a Medicamentului: deschideți EPAR-ul medicamentului pe ema.europa.eu; prospectul este în Anexa III, „prospectul”.','Apoi deschideți medicamentul aici și apăsați „Adaugă PDF sau fotografie din telefon”.'],
  runOutNote:'se termină', medExpired:'expirat',
  _end:''
 },
 pl: {"sendFileIos": "Wyślij przez AirDrop lub udostępnij", "sub": "Zarządzanie zapasami i racjami na czas kryzysu", "rations": "Racje", "home": "Start", "stock": "Zapasy", "monthly": "Miesięcznie", "guide": "Poradnik", "settings": "Ustawienia", "foodDays": "Żywność w zapasie", "waterDays": "Woda w zapasie", "days": "dni", "of": "z", "target": "cel", "planKcal": "Pełna lista wystarczy na", "itemsOk": "W pełni uzupełnione", "toBuy": "Do kupienia", "out": "Brak", "expired": "Przeterminowane", "expSoon": "Wkrótce tracą ważność", "expiry": "Ważność", "noAlerts": "Nic nie jest przeterminowane ani nie traci ważności w ciągu {n} dni.", "setDates": "{n} pozycji w zapasie nie ma jeszcze daty ważności.", "thisMonth": "Ten miesiąc", "monthN": "Miesiąc {n}", "bought": "kupione", "spent": "Wydano", "planned": "Zaplanowano", "budget": "Budżet", "money": "Pieniądze", "fullCost": "Koszt całego planu", "remainCost": "Jeszcze do kupienia (szac.)", "monthlySpent": "Wydane w planie miesięcznym", "phases": "Postęp według etapów", "phase": "Etap", "byCat": "Według kategorii", "open": "Otwórz", "search": "Szukaj pozycji", "all": "Wszystko", "ok": "OK", "buy": "Kupić", "soon": "Traci ważność", "sortCat": "Według kategorii", "sortPrio": "Według priorytetu", "sortPhase": "Według etapu", "sortExp": "Według ważności", "sortShelf": "Według trwałości", "noItems": "Brak pasujących pozycji.", "add": "Dodaj pozycję", "current": "W zapasie", "targetQty": "Cel", "unitPrice": "Cena jednostkowa (€)", "kcalUnit": "kcal na jednostkę", "bestBefore": "Najbliższa data ważności", "clear": "Wyczyść", "setTarget": "Uzupełnij do celu", "memo": "Twoje notatki", "done": "Gotowe", "location": "Gdzie trzymać", "storage": "Przechowywanie", "validity": "Typowa trwałość", "temp": "Idealne warunki", "shelf": "Klasa trwałości", "notes": "Uwagi", "priority": "Priorytet", "pr1": "Krytyczny", "pr2": "Wysoki", "pr3": "Średni", "pr4": "Niski", "red": "Krótka trwałość / chłodniej", "yellow": "Średnia trwałość", "green": "Długa trwałość", "daysLeft": "zostało {n} dni", "daysAgo": "po terminie od {n} dni", "today": "traci ważność dziś", "lineTotal": "Razem przy celu", "name": "Nazwa", "unit": "Jednostka", "category": "Kategoria", "del": "Usuń pozycję", "delQ": "Usunąć tę pozycję?", "cancel": "Anuluj", "confirm": "Usuń", "hide": "Usuń z mojej listy", "restoreHidden": "Przywróć usunięte pozycje ({n})", "monthPlanTitle": "Plan zakupów {b} €/miesiąc", "planIntro": "Plan startowy na pierwszy rok w ramach miesięcznego limitu. Zaznaczenie pozycji dodaje ją do zapasów.", "paid": "Zapłacono €", "addedStock": "Dodano {q} {u} do zapasów", "removedStock": "Usunięto {q} {u} z zapasów", "overBudget": "ponad budżet", "budgetTable": "Kontrola budżetu", "mth": "Miesiąc", "unspent": "Niewydane", "cumul": "Narastająco", "planSpend": "Planowane", "actual": "Faktyczne", "phasesT": "Etapy zakupów", "waterT": "Plan wody", "storeT": "Przechowywanie i bezpieczeństwo", "limitsT": "Ważne ograniczenia", "sourcesT": "Źródła", "spend": "Wydatki", "check": "Kontrola", "waterNeed": "Woda pitna na dzień", "water180": "Woda pitna na {d} dni", "waterStored": "Woda, którą masz teraz", "waterGap": "Brakuje na {d} dni", "waterHow": "Liczone z zapasów: napełnione pojemniki 20 L i 10 L oraz zamknięta woda butelkowana.", "lang": "Język", "household": "Gospodarstwo domowe", "people": "Osoby", "planDays": "Dni planowania", "waterPP": "Woda pitna na osobę (L/dzień)", "monthlyPlan": "Plan miesięczny", "monthBudget": "Limit miesięczny (€)", "startMonth": "Plan zaczyna się w", "reminders": "Przypomnienia o ważności", "remindOn": "Powiadamiaj przed upływem ważności", "first": "Pierwsze ostrzeżenie (dni wcześniej)", "second": "Drugie ostrzeżenie (dni wcześniej)", "hour": "Sprawdzaj codziennie o (godzina)", "testNotif": "Wyślij powiadomienie testowe", "testSent": "Wysłano powiadomienie testowe", "notifBrowser": "Powiadomienia działają w zainstalowanej aplikacji na Androida.", "data": "Twoje dane", "exportB": "Eksportuj kopię zapasową", "importB": "Importuj kopię zapasową", "exportCsv": "Eksportuj listę zapasów (CSV)", "reset": "Wyczyść wszystkie dane", "resetQ": "Usunąć wszystkie zapasy, daty i zaznaczenia miesięczne?", "resetDone": "Wszystkie dane wyczyszczone", "exported": "Kopia zapasowa zapisana", "imported": "Kopia zapasowa przywrócona", "importBad": "To nie jest plik kopii ani synchronizacji Rezerva.", "saveFail": "Nie udało się zapisać: {e}", "about": "Ceny to szacunki z oryginalnego arkusza. Kalorie są przybliżone. Zawsze przestrzegaj etykiet i oficjalnych zaleceń.", "cats": {"med": "Medyczne", "nocook": "Żywność bez gotowania", "cook": "Żywność do gotowania", "water": "Woda", "warm": "Ciepło i schronienie", "power": "Energia i łączność", "fuel": "Gotowanie i paliwo", "san": "Higiena i sanitariaty", "tools": "Narzędzia i bezpieczeństwo", "family": "Niemowlęta i zwierzęta"}, "newItem": "Nowa pozycja", "custom": "Twoja pozycja", "remaining": "pozostało", "adults": "Dorośli", "children": "Dzieci", "babies": "Niemowlęta (do 1 roku)", "pets": "Zwierzęta", "helpBabiesPets": "Niemowlęta karmione mlekiem modyfikowanym i w pieluchach oraz zwierzęta, które karmisz. Powyżej zera mleko, pieluchy, chusteczki lub karma i akcesoria dla zwierząt pojawiają się na liście w kategorii Niemowlęta i zwierzęta, przeliczone według liczby i dni planowania. Starsze dzieci wpisz w polu Dzieci.", "rationA": "Dzienna racja na dorosłego", "rationC": "Dzienna racja na dziecko", "perDay": "dziennie", "helpPeople": "Wszyscy, którzy będą jeść z zapasów. Cele dla żywności zależą od sumy kalorii; rzeczy osobiste (śpiwory, latarki czołowe, powerbanki…) od liczby osób.", "helpDays": "Jak długo gospodarstwo ma żyć z zapasów. Żywność, woda pitna i codzienne zużywalne rzeczy (mydło, papier toaletowy, baterie, gaz…) zależą od tej liczby. Sprzęt, taki jak kuchenki, filtry i czujniki, nie.", "helpRation": "Ile kalorii każda osoba je dziennie, a więc ile żywności wymaga lista. 2000 kcal to zwykły dzień dorosłego, 1500 to dzień ograniczony. 1000 i 500 kcal to racje przetrwania tylko na krótko: niebezpieczne przez tygodnie i nie dla dzieci, kobiet w ciąży lub karmiących ani osób chorych.", "helpWater": "Woda pitna na osobę dziennie. 3 L to oficjalne minimum do planowania w Irlandii; dodaj więcej na gotowanie, mycie, upał lub chorobę. Zapas wody, pojemniki i środki do uzdatniania zależą od tej liczby.", "scaleNote": "Cele na liście zapasów są przeliczane według tych ustawień. Pierwotny plan dotyczył 5 dorosłych, 2000 kcal, 3 L, 180 dni.", "autoTarget": "Obliczone dla Twojego gospodarstwa: {t}", "ownTarget": "Ustawiono własny cel.", "useAuto": "Użyj obliczonego celu", "household2": "{a} dorosłych · {c} dzieci", "rTitle": "Planer racji", "rIntro": "Przepisy wyłącznie z żywności, którą masz w zapasie, dopasowane do wybranej racji.", "rKcal": "Wielkość racji", "rServ": "Porcje", "rNoCook": "Bez gotowania (brak prądu lub paliwa)", "rRandom": "Wylosuj dzień", "rAgain": "Losuj ponownie", "rDay": "Dzień na {k} kcal", "rUse": "Zdejmij z zapasów", "rUsed": "Zdjęto z zapasów", "undo": "Cofnij", "rUndone": "Zapasy przywrócone", "rLasts": "Przy Twoich racjach żywność w zapasie wyżywi {p} osób przez około {d} dni.", "rLastsNone": "Nie ma jeszcze żywności z kaloriami w zapasie. Dodaj ją w zakładce Zapasy.", "rRecipes": "Szybkie przepisy · {k} kcal", "rNone": "Żadnego przepisu nie da się przygotować z obecnych zapasów dla tej racji i liczby porcji.", "rMissing": "Jeszcze {n} przepisów wymaga produktów, których brakuje", "rNeeds": "Potrzeba: {x}", "rNoDay": "Za mało odpowiedniej żywności w zapasie, by ułożyć cały dzień przy tej racji.", "rCook0": "Bez gotowania", "rCook1": "Tylko gorąca woda", "rCook2": "Kuchenka", "mins": "{n} min", "perServing": "na porcję", "toTaste": "do smaku", "mealB": "Śniadanie", "mealL": "Obiad", "mealD": "Kolacja", "mealS": "Przekąska", "mealM": "Posiłek", "rWarn": "Racje 1000 kcal lub mniej są tylko na krótkie sytuacje awaryjne.", "aboutT": "O aplikacji", "ossT": "Licencje open source", "ossIntro": "Rezerva korzysta z tych komponentów open source, bez zmian, na licencji Apache 2.0. Sama aplikacja jest własnościowa: © 2026 CyberCorvus Ltd, wszelkie prawa zastrzeżone.", "madeBy": "Autor: Andrei B.A.", "rights": "Wszelkie prawa zastrzeżone", "version": "Wersja", "aboutText": "Na podstawie planu awaryjnego dla gospodarstwa domowego w Irlandii. Aplikacja nie korzysta z internetu i niczego nie wysyła nam ani nikomu innemu. Twoje dane zostają na tym telefonie, w kopiach zapasowych telefonu, jeśli są włączone, i w plikach, które sam zdecydujesz się wysłać.", "goodLuck": "Jeśli kiedyś naprawdę będziesz tego potrzebować: zachowaj spokój, trzymajcie się razem, pomagajcie sąsiadom i powodzenia. Mamy nadzieję, że nigdy nie będzie to potrzebne.", "syncT": "Synchronizacja między telefonami", "syncIntro": "Działa bez internetu. Zmiany się łączą: żywność zdjęta lub dodana na którymkolwiek telefonie liczy się raz, a dla dat, cen, celów i notatek wygrywa najnowsza zmiana.", "syncFirst": "Konfiguracja drugiego telefonu: za pierwszym razem na nowym telefonie wybierz Zastąp. Potem zawsze Połącz.", "sendFile": "Wyślij przez Quick Share / Bluetooth", "openFile": "Otwórz otrzymany plik", "showQr": "Pokaż kody QR", "scanQr": "Skanuj kody QR", "qrOnlyApp": "Kody QR i udostępnianie plików działają w zainstalowanej aplikacji na Androida.", "qrTitle": "Zeskanuj drugim telefonem", "qrHelp": "Na drugim telefonie otwórz Ustawienia → Skanuj kody QR. Ekran jasny, odległość ok. 20–30 cm. Kody powtarzają się, aż wszystkie zostaną odczytane.", "qrFrame": "Kod {i} z {n}", "close": "Zamknij", "hhCode": "Kod gospodarstwa {c} · ten telefon {d}", "lastSync": "Ostatnie połączenie: {d}", "inTitle": "Otrzymano dane", "inFrom": "Od: {w} · ostatnia zmiana {d}", "sameHH": "telefon z Twojego gospodarstwa", "otherHH": "inne gospodarstwo", "inOther": "Te dane pochodzą z innego gospodarstwa. Połączenie dodałoby ich zapasy do Twoich. Jeśli konfigurujesz ten telefon, wybierz Zastąp.", "merge": "Połącz z tym telefonem", "replace": "Zastąp dane tego telefonu", "replaceQ": "Zastąpić wszystko na tym telefonie otrzymanymi danymi?", "merged": "Połączono · zaktualizowano {n} pozycji", "replaced": "Skopiowano dane z drugiego telefonu", "backupFromV1": "wcześniejsza wersja aplikacji", "meds": "Leki", "medsT": "Leki i ulotki", "medsIntro": "Leki każdej osoby z dawką z jej własnej etykiety z apteki, na jak długo starczy zapas i oficjalna ulotka zapisana na tym telefonie.", "addMed": "Dodaj lek", "newMed": "Nowy lek", "noMeds": "Nie dodano jeszcze leków. Dodaj te, które domownicy przyjmują regularnie, oraz leki bez recepty, które trzymasz.", "person": "Osoba", "medName": "Nazwa leku", "strength": "Moc (np. 500 mg)", "doseLabel": "Dawka, dokładnie jak na etykiecie", "doseHint": "Przepisz słowo w słowo z etykiety z apteki lub recepty. Aplikacja nigdy nie podpowiada dawek.", "perDayLabel": "Zużycie dziennie (do zapasu)", "form": "Postać", "inStockNow": "Obecnie w zapasie", "medExp": "Data ważności", "rx": "Lek na receptę", "notesLbl": "Uwagi", "delMed": "Usuń lek", "delMedQ": "Usunąć ten lek i jego ulotki z tego telefonu?", "forms": {"tablet": "tabletek", "capsule": "kapsułek", "ml": "ml", "dose": "dawek", "puff": "wdechów", "patch": "plastrów", "sachet": "saszetek", "other": "jednostek"}, "approxLeft": "zostało ok. {n} {f}", "runsOut": "skończy się {d}", "noDose": "Nie wpisano dawki", "leaflets": "Ulotki", "leafCount": "ulotki: {n}", "leafNone": "Brak zapisanej ulotki", "addPdf": "Dodaj PDF lub zdjęcie z telefonu", "takePhoto": "Sfotografuj papierową ulotkę", "openLeaf": "Otwórz", "delLeaf": "Usuń", "leafSaved": "Ulotka zapisana", "leafLocal": "Ulotki są zapisane tylko na tym telefonie (są za duże do synchronizacji). Zapisz je na każdym telefonie.", "leafApp": "Zapisywanie ulotek działa w zainstalowanej aplikacji na Androida.", "noViewer": "Żadna aplikacja na tym telefonie nie otworzy tego pliku.", "healthT": "Alergie i kontakty", "allergies": "Alergie i ważne schorzenia", "gp": "Lekarz rodzinny (nazwisko i telefon)", "pharmacy": "Apteka (nazwa i telefon)", "edit": "Edytuj", "notSet": "Nie ustawiono", "rulesT": "Bezpieczne stosowanie leków", "rules": ["Przyjmuj dawkę z własnej etykiety z apteki lub z ulotki w opakowaniu. Nigdy więcej.", "Trzymaj każdy lek w oryginalnym opakowaniu z ulotką.", "Dawki dla dzieci zależą od produktu i wagi dziecka: postępuj zgodnie z etykietą produktu lub zapytaj farmaceutę.", "Nigdy nie dziel się lekami na receptę i nie bierz cudzych.", "Antybiotyki tylko na receptę na daną chorobę, przyjmowane dokładnie zgodnie z zaleceniem.", "Sprawdzaj daty ważności. Przeterminowane leki oddaj do apteki.", "Przechowuj zgodnie z etykietą. Jeśli lek wymaga lodówki, zapytaj farmaceutę, co robić przy przerwach w dostawie prądu.", "W razie wątpliwości zapytaj farmaceutę lub zadzwoń do lekarza rodzinnego albo dyżuru. W nagłym wypadku dzwoń pod 112 lub 999."], "howLeafT": "Jak zdobyć oficjalną ulotkę", "howLeaf": ["Najlepiej: sfotografuj papierową ulotkę z opakowania, które faktycznie masz, strona po stronie.", "Albo znajdź cyfrową ulotkę dokładnie Twojego leku (ta sama nazwa, moc i producent) na stronie HPRA, hpra.ie, i zapisz PDF.", "Jeśli HPRA jej nie ma, HSE poleca Europejską Agencję Leków: otwórz EPAR leku na ema.europa.eu; ulotka jest w Aneksie III, „ulotka dla pacjenta”.", "Następnie otwórz tutaj lek i stuknij „Dodaj PDF lub zdjęcie z telefonu”."], "runOutNote": "skończy się", "medExpired": "przeterminowany", "perDayShort": "dzień", "method": "Sposób przygotowania", "photo": "Zdjęcie"},
 uk: {"sendFileIos": "Надіслати через AirDrop або поділитися", "sub": "Керування запасами й раціонами на випадок кризи", "rations": "Раціони", "home": "Головна", "stock": "Запаси", "monthly": "Щомісяця", "guide": "Довідник", "settings": "Налаштування", "foodDays": "Їжа в запасі", "waterDays": "Вода в запасі", "days": "днів", "of": "з", "target": "ціль", "planKcal": "Повного списку вистачить на", "itemsOk": "Повністю є", "toBuy": "Докупити", "out": "Немає", "expired": "Прострочено", "expSoon": "Скоро спливає термін", "expiry": "Термін придатності", "noAlerts": "Нічого не прострочено і нічого не спливає протягом {n} днів.", "setDates": "{n} позицій у запасі ще не мають дати придатності.", "thisMonth": "Цей місяць", "monthN": "Місяць {n}", "bought": "куплено", "spent": "Витрачено", "planned": "Заплановано", "budget": "Бюджет", "money": "Гроші", "fullCost": "Вартість усього плану", "remainCost": "Ще докупити (оцінка)", "monthlySpent": "Витрачено за місячним планом", "phases": "Прогрес за етапами", "phase": "Етап", "byCat": "За категоріями", "open": "Відкрити", "search": "Пошук позицій", "all": "Усі", "ok": "OK", "buy": "Купити", "soon": "Спливає", "sortCat": "За категоріями", "sortPrio": "За пріоритетом", "sortPhase": "За етапом", "sortExp": "За терміном", "sortShelf": "За тривалістю зберігання", "noItems": "Нічого не знайдено.", "add": "Додати позицію", "current": "У запасі", "targetQty": "Ціль", "unitPrice": "Ціна за одиницю (€)", "kcalUnit": "ккал на одиницю", "bestBefore": "Найближчий термін придатності", "clear": "Очистити", "setTarget": "Доповнити до цілі", "memo": "Ваші нотатки", "done": "Готово", "location": "Де зберігати", "storage": "Зберігання", "validity": "Типовий термін зберігання", "temp": "Ідеальні умови", "shelf": "Клас тривалості зберігання", "notes": "Примітки", "priority": "Пріоритет", "pr1": "Критичний", "pr2": "Високий", "pr3": "Середній", "pr4": "Низький", "red": "Короткий термін / прохолодніше", "yellow": "Середній термін", "green": "Довгий термін", "daysLeft": "лишилось {n} дн.", "daysAgo": "прострочено {n} дн. тому", "today": "спливає сьогодні", "lineTotal": "Разом за ціллю", "name": "Назва", "unit": "Одиниця", "category": "Категорія", "del": "Видалити позицію", "delQ": "Видалити цю позицію?", "cancel": "Скасувати", "confirm": "Видалити", "hide": "Прибрати з мого списку", "restoreHidden": "Повернути прибрані позиції ({n})", "monthPlanTitle": "План покупок {b} €/місяць", "planIntro": "Стартовий план на перший рік у межах місячного ліміту. Позначена позиція додається до запасів.", "paid": "Сплачено €", "addedStock": "Додано {q} {u} до запасів", "removedStock": "Знято {q} {u} із запасів", "overBudget": "понад бюджет", "budgetTable": "Контроль бюджету", "mth": "Місяць", "unspent": "Невитрачено", "cumul": "Наростаючим підсумком", "planSpend": "Заплановано", "actual": "Фактично", "phasesT": "Етапи покупок", "waterT": "План води", "storeT": "Зберігання й безпека", "limitsT": "Важливі обмеження", "sourcesT": "Джерела", "spend": "Витрати", "check": "Перевірка", "waterNeed": "Питна вода на день", "water180": "Питна вода на {d} днів", "waterStored": "Вода, яка є зараз", "waterGap": "Ще потрібно на {d} днів", "waterHow": "Рахується із запасів: наповнені ємності 20 л і 10 л плюс закрита бутильована вода.", "lang": "Мова", "household": "Домогосподарство", "people": "Люди", "planDays": "Днів планування", "waterPP": "Питна вода на особу (л/день)", "monthlyPlan": "Місячний план", "monthBudget": "Місячний ліміт (€)", "startMonth": "План починається з", "reminders": "Нагадування про терміни", "remindOn": "Сповіщати, перш ніж мине термін", "first": "Перше попередження (за днів)", "second": "Друге попередження (за днів)", "hour": "Перевіряти щодня о (година)", "testNotif": "Надіслати тестове сповіщення", "testSent": "Тестове сповіщення надіслано", "notifBrowser": "Сповіщення працюють у встановленому застосунку для Android.", "data": "Ваші дані", "exportB": "Експортувати резервну копію", "importB": "Імпортувати резервну копію", "exportCsv": "Експортувати список запасів (CSV)", "reset": "Скинути всі дані", "resetQ": "Стерти всі запаси, дати й місячні позначки?", "resetDone": "Усі дані скинуто", "exported": "Резервну копію збережено", "imported": "Резервну копію відновлено", "importBad": "Це не файл резервної копії чи синхронізації Rezerva.", "saveFail": "Не вдалося зберегти: {e}", "about": "Ціни – орієнтовні оцінки з початкової таблиці. Калорії приблизні. Завжди дотримуйтеся етикеток і офіційних рекомендацій.", "cats": {"med": "Медичне", "nocook": "Їжа без готування", "cook": "Їжа для готування", "water": "Вода", "warm": "Тепло й укриття", "power": "Енергія та зв’язок", "fuel": "Готування й паливо", "san": "Гігієна й санітарія", "tools": "Інструменти й безпека", "family": "Немовлята й тварини"}, "newItem": "Нова позиція", "custom": "Ваша позиція", "remaining": "залишилось", "adults": "Дорослі", "children": "Діти", "babies": "Немовлята (до 1 року)", "pets": "Тварини", "helpBabiesPets": "Немовлята на суміші й у підгузках, а також тварини, яких ви годуєте. Якщо більше нуля, суміш, підгузки, серветки або корм і приладдя для тварин з’являються у списку в категорії «Немовлята й тварини» з урахуванням кількості та днів планування. Старших дітей вказуйте в полі «Діти».", "rationA": "Денний раціон на дорослого", "rationC": "Денний раціон на дитину", "perDay": "на день", "helpPeople": "Усі, хто харчуватиметься із запасів. Цілі для їжі залежать від загальної калорійності; особисті речі (спальники, налобні ліхтарики, павербанки…) – від кількості людей.", "helpDays": "Скільки часу домогосподарство має прожити із запасів. Їжа, питна вода й щоденні витратні матеріали (мило, туалетний папір, батарейки, газ…) залежать від цього числа. Обладнання, як-от плитки, фільтри й датчики, – ні.", "helpRation": "Скільки калорій кожна людина з’їдає за день, а отже скільки їжі потребує список. 2000 ккал – звичайний день дорослого, 1500 – скорочений. 1000 і 500 ккал – раціони виживання лише на короткий час: небезпечні протягом тижнів і не для дітей, вагітних чи жінок, що годують груддю, або хворих.", "helpWater": "Питна вода на особу на день. 3 л – офіційний мінімум для планування в Ірландії; додайте більше на готування, миття, спеку чи хворобу. Запас води, ємності й засоби для очищення залежать від цього числа.", "scaleNote": "Цілі у списку запасів перераховуються за цими налаштуваннями. Початковий план – 5 дорослих, 2000 ккал, 3 л, 180 днів.", "autoTarget": "Розраховано для вашого домогосподарства: {t}", "ownTarget": "Ви встановили власну ціль.", "useAuto": "Використати розраховану ціль", "household2": "{a} дорослих · {c} дітей", "rTitle": "Планувальник раціонів", "rIntro": "Рецепти лише з їжі, яка є у вас у запасі, під вибраний раціон.", "rKcal": "Розмір раціону", "rServ": "Порції", "rNoCook": "Без готування (немає світла чи палива)", "rRandom": "Скласти день навмання", "rAgain": "Ще раз", "rDay": "День на {k} ккал", "rUse": "Списати із запасів", "rUsed": "Списано із запасів", "undo": "Скасувати", "rUndone": "Запаси відновлено", "rLasts": "За вашими раціонами їжі в запасі вистачить {p} особам приблизно на {d} днів.", "rLastsNone": "У запасі ще немає їжі з калоріями. Додайте її на вкладці «Запаси».", "rRecipes": "Швидкі рецепти · {k} ккал", "rNone": "Жоден рецепт не можна приготувати з наявних запасів для цього раціону й кількості порцій.", "rMissing": "Ще {n} рецептів потребують продуктів, яких немає", "rNeeds": "Потрібно: {x}", "rNoDay": "Недостатньо відповідної їжі в запасі, щоб скласти цілий день на цьому раціоні.", "rCook0": "Без готування", "rCook1": "Лише гаряча вода", "rCook2": "Плитка", "mins": "{n} хв", "perServing": "на порцію", "toTaste": "за смаком", "mealB": "Сніданок", "mealL": "Обід", "mealD": "Вечеря", "mealS": "Перекус", "mealM": "Прийом їжі", "rWarn": "Раціони 1000 ккал і менше – лише для коротких надзвичайних ситуацій.", "aboutT": "Про застосунок", "ossT": "Ліцензії з відкритим кодом", "ossIntro": "Rezerva використовує ці компоненти з відкритим кодом без змін за ліцензією Apache 2.0. Сам застосунок є пропрієтарним: © 2026 CyberCorvus Ltd, усі права захищено.", "madeBy": "Автор: Andrei B.A.", "rights": "Усі права захищено", "version": "Версія", "aboutText": "Створено на основі аварійного плану для домогосподарства в Ірландії. Застосунок не використовує інтернет і нічого не надсилає ні нам, ні комусь іншому. Ваші дані зберігаються на цьому телефоні, у резервних копіях телефона, якщо їх увімкнено, і в будь-якому файлі, який ви вирішите надіслати.", "goodLuck": "Якщо колись цей день справді настане: зберігайте спокій, тримайтеся разом, допомагайте сусідам – і хай щастить. Сподіваємося, вам ніколи не доведеться цим скористатися.", "syncT": "Синхронізація між телефонами", "syncIntro": "Працює без інтернету. Зміни об’єднуються: їжа, списана чи додана на будь-якому телефоні, рахується один раз, а для дат, цін, цілей і нотаток перемагає найновіша зміна.", "syncFirst": "Налаштування другого телефона: на новому телефоні першого разу виберіть «Замінити». Далі – завжди «Об’єднати».", "sendFile": "Надіслати через Quick Share / Bluetooth", "openFile": "Відкрити отриманий файл", "showQr": "Показати QR-коди", "scanQr": "Сканувати QR-коди", "qrOnlyApp": "QR-коди й обмін файлами працюють у встановленому застосунку для Android.", "qrTitle": "Відскануйте іншим телефоном", "qrHelp": "На іншому телефоні відкрийте «Налаштування → Сканувати QR-коди». Екран яскравий, відстань близько 20–30 см. Коди повторюються, доки всі не буде зчитано.", "qrFrame": "Код {i} з {n}", "close": "Закрити", "hhCode": "Код домогосподарства {c} · цей телефон {d}", "lastSync": "Останнє об’єднання: {d}", "inTitle": "Отримано дані", "inFrom": "Від: {w} · остання зміна {d}", "sameHH": "телефон вашого домогосподарства", "otherHH": "інше домогосподарство", "inOther": "Ці дані з іншого домогосподарства. Об’єднання додасть їхні запаси до ваших. Якщо ви налаштовуєте цей телефон, виберіть «Замінити».", "merge": "Об’єднати з цим телефоном", "replace": "Замінити дані цього телефона", "replaceQ": "Замінити все на цьому телефоні отриманими даними?", "merged": "Об’єднано · оновлено позицій: {n}", "replaced": "Дані скопійовано з іншого телефона", "backupFromV1": "попередня версія застосунку", "meds": "Ліки", "medsT": "Ліки та інструкції", "medsIntro": "Ліки кожної людини з дозою з її власної аптечної етикетки, на скільки вистачить запасу, та офіційна інструкція, збережена на цьому телефоні.", "addMed": "Додати ліки", "newMed": "Нові ліки", "noMeds": "Ліків ще не додано. Додайте ті, що домашні приймають регулярно, а також безрецептурні ліки, які ви тримаєте.", "person": "Особа", "medName": "Назва ліків", "strength": "Дозування препарату (напр. 500 мг)", "doseLabel": "Доза, точно як на етикетці", "doseHint": "Перепишіть слово в слово з аптечної етикетки чи рецепта. Застосунок ніколи не підказує доз.", "perDayLabel": "Витрата на день (для запасу)", "form": "Форма", "inStockNow": "Зараз у запасі", "medExp": "Термін придатності", "rx": "Рецептурні ліки", "notesLbl": "Примітки", "delMed": "Видалити ліки", "delMedQ": "Видалити ці ліки та їхні інструкції з цього телефона?", "forms": {"tablet": "таблеток", "capsule": "капсул", "ml": "мл", "dose": "доз", "puff": "вдихів", "patch": "пластирів", "sachet": "саше", "other": "одиниць"}, "approxLeft": "лишилось близько {n} {f}", "runsOut": "закінчиться {d}", "noDose": "Дозу не введено", "leaflets": "Інструкції", "leafCount": "інструкцій: {n}", "leafNone": "Інструкцію ще не збережено", "addPdf": "Додати PDF або фото з телефона", "takePhoto": "Сфотографувати паперову інструкцію", "openLeaf": "Відкрити", "delLeaf": "Прибрати", "leafSaved": "Інструкцію збережено", "leafLocal": "Інструкції зберігаються лише на цьому телефоні (вони завеликі для синхронізації). Збережіть їх на кожному телефоні.", "leafApp": "Збереження інструкцій працює у встановленому застосунку для Android.", "noViewer": "Жоден застосунок на цьому телефоні не може відкрити цей файл.", "healthT": "Алергії й контакти", "allergies": "Алергії та важливі захворювання", "gp": "Сімейний лікар (ім’я й телефон)", "pharmacy": "Аптека (назва й телефон)", "edit": "Змінити", "notSet": "Не вказано", "rulesT": "Безпечне використання ліків", "rules": ["Приймайте дозу з власної аптечної етикетки або з інструкції в упаковці. Ніколи не більше.", "Тримайте кожні ліки в оригінальній упаковці з інструкцією.", "Дози для дітей залежать від препарату й ваги дитини: дотримуйтеся етикетки препарату або запитайте фармацевта.", "Ніколи не діліться рецептурними ліками й не приймайте чужих.", "Антибіотики – лише за рецептом на цю хворобу й точно як призначено.", "Перевіряйте терміни придатності. Прострочені ліки здавайте в аптеку.", "Зберігайте, як указано на етикетці. Якщо ліки потребують холодильника, запитайте фармацевта, що робити під час відключень світла.", "Якщо не впевнені, запитайте фармацевта або зателефонуйте сімейному лікареві чи до чергової служби. У надзвичайній ситуації телефонуйте 112 або 999."], "howLeafT": "Як отримати офіційну інструкцію", "howLeaf": ["Найкраще: сфотографуйте паперову інструкцію з упаковки, яка у вас є, сторінку за сторінкою.", "Або знайдіть цифрову інструкцію саме ваших ліків (та сама назва, дозування й виробник) на сайті HPRA, hpra.ie, і збережіть PDF.", "Якщо в HPRA її немає, HSE радить Європейське агентство з лікарських засобів: відкрийте EPAR препарату на ema.europa.eu; інструкція – у Додатку III, «листок-вкладиш».", "Потім відкрийте ліки тут і натисніть «Додати PDF або фото з телефона»."], "runOutNote": "закінчиться", "medExpired": "прострочено", "perDayShort": "день", "method": "Спосіб приготування", "photo": "Фото"},
 ga: {"sendFileIos": "Seol le AirDrop nó roinn", "sub": "Bainistíocht marthanais ar stóráil agus ar chiondálacha", "rations": "Ciondáil", "home": "Baile", "stock": "Stoc", "monthly": "Míosúil", "guide": "Treoir", "settings": "Socruithe", "foodDays": "Bia sa stoc", "waterDays": "Uisce sa stoc", "days": "lá", "of": "as", "target": "sprioc", "planKcal": "Mhairfeadh an liosta iomlán", "itemsOk": "Lánstoctha", "toBuy": "Le ceannach", "out": "Ídithe", "expired": "As dáta", "expSoon": "Ag dul as dáta go luath", "expiry": "Dáta éaga", "noAlerts": "Níl aon rud as dáta ná ag dul as dáta sna {n} lá atá romhainn.", "setDates": "Níl dáta éaga fós ag {n} mír atá sa stoc.", "thisMonth": "An mhí seo", "monthN": "Mí {n}", "bought": "ceannaithe", "spent": "Caite", "planned": "Pleanáilte", "budget": "Buiséad", "money": "Airgead", "fullCost": "Costas an phlean iomláin", "remainCost": "Fós le ceannach (meastachán)", "monthlySpent": "Caite tríd an bplean míosúil", "phases": "Dul chun cinn de réir céime", "phase": "Céim", "byCat": "De réir catagóire", "open": "Oscail", "search": "Cuardaigh míreanna", "all": "Gach rud", "ok": "OK", "buy": "Ceannaigh", "soon": "Ag dul as dáta", "sortCat": "De réir catagóire", "sortPrio": "De réir tosaíochta", "sortPhase": "De réir céime", "sortExp": "De réir dáta éaga", "sortShelf": "De réir seilfré", "noItems": "Níl aon mhír ag teacht leis sin.", "add": "Cuir mír leis", "current": "Sa stoc", "targetQty": "Sprioc", "unitPrice": "Praghas aonaid (€)", "kcalUnit": "kcal in aghaidh an aonaid", "bestBefore": "An dáta éaga is luaithe", "clear": "Glan", "setTarget": "Líon go dtí an sprioc", "memo": "Do nótaí", "done": "Déanta", "location": "Áit stórála", "storage": "Stóráil", "validity": "Seilfré ghnáth", "temp": "Stóráil idéalach", "shelf": "Aicme seilfré", "notes": "Nótaí", "priority": "Tosaíocht", "pr1": "Criticiúil", "pr2": "Ard", "pr3": "Meánach", "pr4": "Íseal", "red": "Saol gearr / stóráil níos fuaire", "yellow": "Saol meánach", "green": "Saol fada", "daysLeft": "{n} lá fágtha", "daysAgo": "as dáta le {n} lá", "today": "ag dul as dáta inniu", "lineTotal": "Iomlán ag an sprioc", "name": "Ainm", "unit": "Aonad", "category": "Catagóir", "del": "Scrios an mhír", "delQ": "An mhír seo a scriosadh?", "cancel": "Cealaigh", "confirm": "Scrios", "hide": "Bain de mo liosta", "restoreHidden": "Athchóirigh míreanna a baineadh ({n})", "monthPlanTitle": "Plean ceannaigh €{b} in aghaidh na míosa", "planIntro": "Plean tosaigh don chéad bhliain laistigh den teorainn mhíosúil. Nuair a chuireann tú tic le líne, cuirtear leis an stoc í.", "paid": "Íoctha €", "addedStock": "Cuireadh {q} {u} leis an stoc", "removedStock": "Baineadh {q} {u} den stoc", "overBudget": "os cionn an bhuiséid", "budgetTable": "Seiceáil buiséid", "mth": "Mí", "unspent": "Gan caitheamh", "cumul": "Carnach", "planSpend": "Pleanáilte", "actual": "Iarbhír", "phasesT": "Céimeanna ceannaigh", "waterT": "Plean uisce", "storeT": "Stóráil agus sábháilteacht", "limitsT": "Teorainneacha tábhachtacha", "sourcesT": "Foinsí", "spend": "Caiteachas", "check": "Seiceáil", "waterNeed": "Uisce óil in aghaidh an lae", "water180": "Uisce óil do {d} lá", "waterStored": "An t-uisce atá agat anois", "waterGap": "Fós ag teastáil do {d} lá", "waterHow": "Comhairthe ó do stoc: coimeádáin 20 L agus 10 L líonta móide uisce buidéil séalaithe.", "lang": "Teanga", "household": "Teaghlach", "people": "Daoine", "planDays": "Laethanta pleanála", "waterPP": "Uisce óil in aghaidh an duine (L/lá)", "monthlyPlan": "Plean míosúil", "monthBudget": "Teorainn mhíosúil (€)", "startMonth": "Tosaíonn an plean i", "reminders": "Meabhrúcháin dáta éaga", "remindOn": "Cuir in iúl dom sula dtéann míreanna as dáta", "first": "An chéad rabhadh (lá roimh ré)", "second": "An dara rabhadh (lá roimh ré)", "hour": "Seiceáil gach lá ag (uair)", "testNotif": "Seol fógra tástála", "testSent": "Seoladh fógra tástála", "notifBrowser": "Oibríonn fógraí san aip Android suiteáilte.", "data": "Do shonraí", "exportB": "Easpórtáil cúltaca", "importB": "Iompórtáil cúltaca", "exportCsv": "Easpórtáil liosta stoic (CSV)", "reset": "Athshocraigh na sonraí go léir", "resetQ": "An stoc, na dátaí agus na ticeanna míosúla go léir a scriosadh?", "resetDone": "Athshocraíodh na sonraí go léir", "exported": "Sábháladh an cúltaca", "imported": "Athchóiríodh an cúltaca", "importBad": "Ní comhad cúltaca ná sioncronaithe Rezerva é sin.", "saveFail": "Níorbh fhéidir sábháil: {e}", "about": "Is meastacháin phleanála ón scarbhileog bhunaidh iad na praghsanna. Is garbh iad na calraí. Lean lipéid agus treoir oifigiúil i gcónaí.", "cats": {"med": "Leigheas", "nocook": "Bia gan chócaráil", "cook": "Bia le cócaráil", "water": "Uisce", "warm": "Teas agus foscadh", "power": "Cumhacht agus cumarsáid", "fuel": "Cócaireacht agus breosla", "san": "Sláintíocht", "tools": "Uirlisí agus sábháilteacht", "family": "Naíonáin agus peataí"}, "newItem": "Mír nua", "custom": "Do mhír féin", "remaining": "fágtha", "adults": "Daoine fásta", "children": "Leanaí", "babies": "Naíonáin (faoi 1)", "pets": "Peataí", "helpBabiesPets": "Naíonáin ar bhainne foirmle agus ar chlúidíní, agus peataí a chothaíonn tú. Os cionn nialas, cuirtear bainne foirmle, clúidíní, ciarsúir fhliucha nó bia agus soláthairtí peataí le liosta an stoic faoi Naíonáin agus peataí, de réir líon agus laethanta pleanála. Cuir leanaí níos sine faoi Leanaí.", "rationA": "Ciondáil laethúil do dhuine fásta", "rationC": "Ciondáil laethúil do leanbh", "perDay": "in aghaidh an lae", "helpPeople": "Gach duine a bheidh ag ithe ón stóras. Leanann spriocanna bia na calraí iomlána; leanann míreanna in aghaidh an duine (málaí codlata, lampaí cinn, bainc chumhachta…) líon na ndaoine.", "helpDays": "Cé chomh fada is ba cheart don teaghlach maireachtáil ar a stóras. Athraíonn bia, uisce óil agus earraí inchaite laethúla (gallúnach, páipéar leithris, cadhnraí, gás…) dá réir. Ní athraíonn trealamh ar nós sornóg, scagairí agus aláram.", "helpRation": "Na calraí a itheann gach duine in aghaidh an lae, agus mar sin an méid bia a iarrann an liosta. Is gnáthlá duine fhásta é 2000 kcal agus lá laghdaithe é 1500. Is ciondálacha marthanais gearrthéarmacha amháin iad 1000 agus 500 kcal: níl siad sábháilte ar feadh seachtainí, ná do leanaí, do mhná atá ag iompar clainne nó ag beathú cíche, ná d’aon duine tinn.", "helpWater": "Uisce óil in aghaidh an duine in aghaidh an lae. Is é 3 L an t-íosmhéid oifigiúil pleanála in Éirinn; cuir tuilleadh leis do chócaireacht, níochán, aimsir the nó tinneas. Athraíonn uisce stóráilte, coimeádáin agus soláthairtí íonúcháin dá réir.", "scaleNote": "Athríomhtar na spriocanna ar liosta an stoic ó na socruithe seo. Bhí an plean bunaidh do 5 dhuine fhásta, 2000 kcal, 3 L, 180 lá.", "autoTarget": "Ríofa do do theaghlach: {t}", "ownTarget": "Shocraigh tú do sprioc féin.", "useAuto": "Úsáid an sprioc ríofa", "household2": "{a} duine fásta · {c} leanbh", "rTitle": "Tógálaí ciondálacha", "rIntro": "Oidis a dhéantar ón mbia atá agat sa stoc amháin, de réir na ciondála a roghnaíonn tú.", "rKcal": "Méid na ciondála", "rServ": "Riar", "rNoCook": "Gan chócaráil (gan chumhacht ná breosla)", "rRandom": "Cruthaigh lá go randamach", "rAgain": "Arís", "rDay": "Lá ag {k} kcal", "rUse": "Bain den stoc", "rUsed": "Bainte den stoc", "undo": "Cealaigh", "rUndone": "Stoc athchóirithe", "rLasts": "Ag do chiondálacha, beathóidh an bia sa stoc {p} duine ar feadh thart ar {d} lá.", "rLastsNone": "Níl aon bhia le calraí sa stoc fós. Cuir stoc leis ar an táb Stoc.", "rRecipes": "Oidis thapa · {k} kcal", "rNone": "Ní féidir aon oideas a dhéanamh ón stoc atá agat don chiondáil seo agus don líon riar seo.", "rMissing": "Teastaíonn míreanna atá ídithe ó {n} oideas eile", "rNeeds": "Teastaíonn: {x}", "rNoDay": "Níl dóthain bia oiriúnach sa stoc chun lá iomlán a chur le chéile ag an gciondáil seo.", "rCook0": "Gan chócaráil", "rCook1": "Uisce te amháin", "rCook2": "Sornóg", "mins": "{n} nóim", "perServing": "in aghaidh an riair", "toTaste": "de réir blais", "mealB": "Bricfeasta", "mealL": "Lón", "mealD": "Dinnéar", "mealS": "Sneaic", "mealM": "Béile", "rWarn": "Is d’éigeandálaí gearra amháin ciondálacha 1000 kcal nó níos lú.", "aboutT": "Faoi", "ossT": "Ceadúnais foinse oscailte", "ossIntro": "Úsáideann Rezerva na comhpháirteanna foinse oscailte seo, gan athrú, faoin gCeadúnas Apache 2.0. Is aip dílseánaigh í an aip féin: © 2026 CyberCorvus Ltd, gach ceart ar cosaint.", "madeBy": "Cruthaithe ag Andrei B.A.", "rights": "Gach ceart ar cosaint", "version": "Leagan", "aboutText": "Tógtha ó phlean éigeandála do theaghlach in Éirinn. Ní úsáideann an aip an t-idirlíon agus ní sheolann sí aon rud chugainne ná chuig aon duine eile. Fanann do shonraí ar an bhfón seo, i gcúltacaí an fhóin má tá siad ar siúl, agus in aon chomhad a roghnaíonn tú a sheoladh.", "goodLuck": "Má thagann an lá riamh go mbeidh sé seo ag teastáil uait i ndáiríre: fan socair, fanaigí le chéile, tabhair aire do do chomharsana, agus go n-éirí leat. Tá súil againn nach mbeidh gá leis riamh.", "syncT": "Sioncronú idir fóin", "syncIntro": "Oibríonn sé gan idirlíon. Cuirtear athruithe le chéile: áirítear bia a baineadh nó a cuireadh leis ar cheachtar fón uair amháin, agus maidir le dátaí, praghsanna, spriocanna agus nótaí, is é an t-athrú is déanaí a bhuann.", "syncFirst": "Dara fón a shocrú: ar an bhfón nua roghnaigh Ionadaigh an chéad uair. Ina dhiaidh sin, roghnaigh Cumaisc i gcónaí.", "sendFile": "Seol le Quick Share / Bluetooth", "openFile": "Oscail comhad a fuarthas", "showQr": "Taispeáin cóid QR", "scanQr": "Scan cóid QR", "qrOnlyApp": "Oibríonn cóid QR agus comhroinnt comhad san aip Android suiteáilte.", "qrTitle": "Scan leis an bhfón eile", "qrHelp": "Ar an bhfón eile oscail Socruithe → Scan cóid QR. Coinnigh an scáileán seo geal, thart ar 20–30 cm uaidh. Athdhéantar na cóid go dtí go léitear iad go léir.", "qrFrame": "Cód {i} as {n}", "close": "Dún", "hhCode": "Cód teaghlaigh {c} · an fón seo {d}", "lastSync": "Cumasc deireanach: {d}", "inTitle": "Sonraí faighte", "inFrom": "Ó {w} · athrú deireanach {d}", "sameHH": "fón i do theaghlach", "otherHH": "teaghlach eile", "inOther": "Is ó theaghlach eile na sonraí seo. Chuirfeadh cumasc a stoc siúd le do stoc féin. Má tá an fón seo á shocrú agat, roghnaigh Ionadaigh.", "merge": "Cumaisc leis an bhfón seo", "replace": "Ionadaigh sonraí an fhóin seo", "replaceQ": "Gach rud ar an bhfón seo a ionadú leis na sonraí a fuarthas?", "merged": "Cumascaithe · nuashonraíodh {n} mír", "replaced": "Cóipeáladh sonraí ón bhfón eile", "backupFromV1": "leagan níos luaithe den aip", "meds": "Cógais", "medsT": "Cógais agus bileoga", "medsIntro": "Cógais gach duine leis an dáileog óna lipéad cógaslainne féin, cé chomh fada a mhairfidh an soláthar, agus an bhileog oifigiúil sábháilte ar an bhfón seo.", "addMed": "Cuir cógas leis", "newMed": "Cógas nua", "noMeds": "Níl aon chógas curtha leis fós. Cuir leis na cinn a ghlacann do theaghlach go rialta, móide na cógais thar an gcuntar a choinníonn tú.", "person": "Duine", "medName": "Ainm an chógais", "strength": "Neart (m.sh. 500 mg)", "doseLabel": "Dáileog, díreach mar atá ar do lipéad", "doseHint": "Cóipeáil focal ar fhocal é ón lipéad cógaslainne nó ón oideas. Ní mholann an aip dáileoga riamh.", "perDayLabel": "Úsáidte in aghaidh an lae (don soláthar)", "form": "Foirm", "inStockNow": "Sa stoc anois", "medExp": "Dáta éaga", "rx": "Cógas ar oideas", "notesLbl": "Nótaí", "delMed": "Scrios an cógas", "delMedQ": "An cógas seo agus a bhileoga ar an bhfón seo a scriosadh?", "forms": {"tablet": "táibléad", "capsule": "capsúl", "ml": "ml", "dose": "dáileog", "puff": "análú", "patch": "paiste", "sachet": "sicín", "other": "aonad"}, "approxLeft": "thart ar {n} {f} fágtha", "runsOut": "rithfidh sé amach {d}", "noDose": "Níor cuireadh dáileog isteach", "leaflets": "Bileoga", "leafCount": "{n} bhileog", "leafNone": "Níl aon bhileog sábháilte fós", "addPdf": "Cuir PDF nó grianghraf ón bhfón leis", "takePhoto": "Tóg grianghraf den bhileog pháipéir", "openLeaf": "Oscail", "delLeaf": "Bain", "leafSaved": "Sábháladh an bhileog", "leafLocal": "Stóráiltear bileoga ar an bhfón seo amháin (tá siad rómhór le sioncronú). Sábháil iad ar gach fón.", "leafApp": "Oibríonn sábháil bileog san aip Android suiteáilte.", "noViewer": "Níl aon aip ar an bhfón seo atá in ann an comhad seo a oscailt.", "healthT": "Ailléirgí agus teagmhálaithe", "allergies": "Ailléirgí agus riochtaí tábhachtacha", "gp": "Dochtúir teaghlaigh (ainm agus fón)", "pharmacy": "Cógaslann (ainm agus fón)", "edit": "Cuir in eagar", "notSet": "Gan socrú", "rulesT": "Cógais a úsáid go sábháilte", "rules": ["Glac an dáileog atá ar do lipéad cógaslainne féin nó sa bhileog sa bhosca. Ná glac níos mó riamh.", "Coinnigh gach cógas ina bhosca bunaidh lena bhileog.", "Braitheann dáileoga leanaí ar an táirge agus ar mheáchan an linbh: lean lipéad an táirge nó fiafraigh den chógaiseoir.", "Ná roinn cógais oidis riamh agus ná glac cógais duine eile.", "Antaibheathaigh ar oideas don tinneas sin amháin, glactha díreach mar a ordaíodh.", "Seiceáil dátaí éaga. Tabhair cógais as dáta ar ais chuig cógaslann.", "Stóráil mar a deir an lipéad. Má theastaíonn cuisneoir ó chógas, fiafraigh den chógaiseoir conas déileáil le briseadh cumhachta.", "Mura bhfuil tú cinnte, fiafraigh den chógaiseoir nó cuir glao ar do dhochtúir teaghlaigh nó ar an tseirbhís lasmuigh d’uaireanta. In éigeandáil glaoigh ar 112 nó 999."], "howLeafT": "Conas an bhileog oifigiúil a fháil", "howLeaf": ["Is fearr: tóg grianghraf den bhileog pháipéir ón mbosca atá agat i ndáiríre, leathanach ar leathanach.", "Nó aimsigh an bhileog dhigiteach do do chógas beacht (an t-ainm, an neart agus an déantóir céanna) ar shuíomh an HPRA, hpra.ie, agus sábháil an PDF.", "Mura bhfuil sé ag an HPRA, molann FSS an Ghníomhaireacht Leigheasra Eorpach: oscail EPAR an chógais ar ema.europa.eu; tá an bhileog in Iarscríbhinn III, “bileog phacáiste”.", "Ansin oscail an cógas anseo agus tapáil “Cuir PDF nó grianghraf ón bhfón leis”."], "runOutNote": "ag rith amach", "medExpired": "as dáta", "perDayShort": "lá", "method": "Modh", "photo": "Grianghraf"}
};
var HELP_STR = {
  en: { help: 'Help', manualT: 'User manual', contents: 'Contents', back: 'Back', manualIntro: 'Everything Rezerva does, step by step. Works offline. Tap a topic to jump to it.', toTop: 'Back to contents', openManual: 'Open the user manual' },
  ga: { help: 'Cabhair', manualT: 'Lámhleabhar úsáideora', contents: 'Clár ábhair', back: 'Siar', manualIntro: 'Gach rud a dhéanann Rezerva, céim ar chéim. Oibríonn sé as líne. Tapáil ábhar chun léim chuige.', toTop: 'Ar ais chuig an gclár ábhair', openManual: 'Oscail an lámhleabhar úsáideora' },
  ro: { help: 'Ajutor', manualT: 'Manual de utilizare', contents: 'Cuprins', back: 'Înapoi', manualIntro: 'Tot ce face Rezerva, pas cu pas. Funcționează offline. Atinge un subiect pentru a sări la el.', toTop: 'Înapoi la cuprins', openManual: 'Deschide manualul de utilizare' },
  pl: { help: 'Pomoc', manualT: 'Instrukcja obsługi', contents: 'Spis treści', back: 'Wstecz', manualIntro: 'Wszystko, co robi Rezerva, krok po kroku. Działa offline. Dotknij tematu, aby do niego przejść.', toTop: 'Powrót do spisu treści', openManual: 'Otwórz instrukcję obsługi' },
  uk: { help: 'Довідка', manualT: 'Посібник користувача', contents: 'Зміст', back: 'Назад', manualIntro: 'Усе, що вміє Rezerva, крок за кроком. Працює офлайн. Торкніться теми, щоб перейти до неї.', toTop: 'Назад до змісту', openManual: 'Відкрити посібник користувача' }
};
Object.keys(HELP_STR).forEach(function (lg) { Object.keys(HELP_STR[lg]).forEach(function (k) { T[lg][k] = HELP_STR[lg][k]; }); });
var FIX_STR = {
  en: { qrOld: 'These QR codes need iOS 16.4 or newer on this iPhone. Update iOS, or use Send file instead.', readFailT: 'Your saved data couldn\'t be read',
    readFailBody: 'Nothing has been changed or deleted. You can import a backup, or start with an empty plan. Starting fresh replaces the data that couldn\'t be read.', startFresh: 'Start fresh',
    saveFailX: 'Couldn\'t save your changes. The phone may be out of storage.' },
  ro: { qrOld: 'Aceste coduri QR au nevoie de iOS 16.4 sau mai nou pe acest iPhone. Actualizează iOS sau folosește trimiterea prin fișier.', readFailT: 'Datele salvate nu au putut fi citite',
    readFailBody: 'Nu s-a schimbat și nu s-a șters nimic. Poți importa o copie de siguranță sau poți începe cu un plan gol. Începutul de la zero înlocuiește datele care nu au putut fi citite.', startFresh: 'Începe de la zero',
    saveFailX: 'Modificările nu au putut fi salvate. Poate telefonul nu mai are spațiu de stocare.' },
  pl: { qrOld: 'Te kody QR wymagają na tym iPhonie iOS 16.4 lub nowszego. Zaktualizuj iOS albo wyślij plik.', readFailT: 'Nie udało się odczytać zapisanych danych',
    readFailBody: 'Nic nie zostało zmienione ani usunięte. Możesz zaimportować kopię zapasową albo zacząć od pustego planu. Rozpoczęcie od nowa zastąpi dane, których nie udało się odczytać.', startFresh: 'Zacznij od nowa',
    saveFailX: 'Nie udało się zapisać zmian. Być może w telefonie brakuje miejsca.' },
  uk: { qrOld: 'Для цих QR-кодів на цьому iPhone потрібна iOS 16.4 або новіша. Оновіть iOS або надішліть файл.', readFailT: 'Не вдалося прочитати збережені дані',
    readFailBody: 'Нічого не змінено й не видалено. Можна імпортувати резервну копію або почати з порожнього плану. Початок з нуля замінить дані, які не вдалося прочитати.', startFresh: 'Почати з нуля',
    saveFailX: 'Не вдалося зберегти зміни. Можливо, на телефоні закінчилося місце.' },
  ga: { qrOld: 'Teastaíonn iOS 16.4 nó níos nuaí ar an iPhone seo do na cóid QR seo. Nuashonraigh iOS, nó úsáid Seol comhad ina áit.', readFailT: 'Níorbh fhéidir do shonraí sábháilte a léamh',
    readFailBody: 'Níor athraíodh ná níor scriosadh aon rud. Is féidir leat cúltaca a iompórtáil, nó tosú le plean folamh. Cuirfidh tosú as an nua plean folamh in áit na sonraí nárbh fhéidir a léamh.', startFresh: 'Tosaigh as an nua',
    saveFailX: 'Níorbh fhéidir d\'athruithe a shábháil. B\'fhéidir go bhfuil stóráil an fhóin lán.' }
};
Object.keys(FIX_STR).forEach(function (lg) { Object.keys(FIX_STR[lg]).forEach(function (k) { T[lg][k] = FIX_STR[lg][k]; }); });
var PHASE_STR = { en: 'Show in Stock', ro: 'Arată în Stoc', pl: 'Pokaż w Zapasach', uk: 'Показати в Запасах', ga: 'Taispeáin i Stoc' };
Object.keys(PHASE_STR).forEach(function (lg) { T[lg].phaseInStock = PHASE_STR[lg]; });

/* Category groups, the storage-colour legend and the "why this amount" notes.
   The colours come from the plan's storage-resistance column: red = shorter life / store cooler,
   yellow = medium (check the label), green = longer life / copes with warmer storage. */
var WHY_STR = {
  en: { allItems: 'All items', notNeeded: 'Not for your household', hiddenL: 'Hidden', figPrev: 'Previous picture', figNext: 'Next picture', planIntroX: ' Amounts follow your household and never ask for more than you still need.', alreadyStocked: 'Already in stock', catFood: 'Food', catWater: 'Water & hydration', legendT: 'What the colours mean',
    legendIntro: 'The coloured square on each item shows how long it keeps in storage. It is not the priority.',
    redD: 'Keep cool and rotate. Mostly food and sealed water. Note the best-before date, use the oldest first and replace what you use.',
    yellowD: 'Check the label. Medicines, batteries, hygiene supplies, filters, baby and pet items. Check their dates every few months.',
    greenD: 'Copes with warmer storage. Tools and durable equipment. Check they still work once or twice a year.',
    colourK: 'Storage colour', whyT: 'Why this amount',
    whyFood: 'At your rations, {q} gives about {kcal} {ku}: {pd} person-days, or {d} days for your household.',
    phaseFoodDays: 'Food in this phase lasts your household about {d} days at your rations.',
    noCookWhy: 'This is food you can eat without cooking, for the first two weeks when power or gas may be off. Phase 1 aims for 7–14 days; the longer-term food reserve is in phase 2.', helpDaysNc: ' No-cook food for the first weeks stays at 14 days.',
    sealedVsT: 'Sealed water and containers',
    whySealed: 'Sealed bottled water is the reserve you can use straight away: on day one, in grab bags, and as a back-up if your stored water or filter has a problem. It is not meant to cover the whole plan. {s} lasts your household about {sd} days at {w} per person per day.',
    whySealed2: 'For {days} days your household needs {need} of drinking water. That is far too much to buy sealed, so the plan keeps most of it in refillable 20 L and 10 L containers ({cap}, about {cd} days, refilled and rotated) and, after that, treats tap or collected water with filters and tablets, used as their instructions say.',
    whyStore: 'The containers hold most of your stored water: {cap} together, about {cd} days for your household at {w} per person per day. Sealed water covers the first days; filters and tablets treat tap or collected water once the stored water is used.' },
  ro: { allItems: 'Toate articolele', notNeeded: 'Nu e pentru gospodăria dvs.', hiddenL: 'Ascuns', figPrev: 'Imaginea anterioară', figNext: 'Imaginea următoare', planIntroX: ' Cantitățile se potrivesc gospodăriei tale și nu cer niciodată mai mult decât îți mai trebuie.', alreadyStocked: 'Deja în stoc', catFood: 'Alimente', catWater: 'Apă și hidratare', legendT: 'Ce înseamnă culorile',
    legendIntro: 'Pătratul colorat de lângă fiecare articol arată cât timp se păstrează în depozit. Nu arată prioritatea.',
    redD: 'Păstrează la rece și rotește. Mai ales alimente și apă sigilată. Notează data de expirare, folosește întâi ce e mai vechi și înlocuiește ce consumi.',
    yellowD: 'Verifică eticheta. Medicamente, baterii, produse de igienă, filtre, articole pentru bebeluși și animale. Verifică datele la câteva luni.',
    greenD: 'Suportă și depozitarea la temperaturi mai ridicate. Unelte și echipamente durabile. Verifică o dată sau de două ori pe an că funcționează.',
    colourK: 'Culoare depozitare', whyT: 'De ce această cantitate',
    whyFood: 'La rațiile tale, {q} dau aproximativ {kcal} {ku}: {pd} zile-persoană, adică {d} zile pentru gospodăria ta.',
    phaseFoodDays: 'Alimentele din această fază ajung gospodăriei tale pentru aproximativ {d} zile, la rațiile tale.',
    noCookWhy: 'Sunt alimente care se mănâncă fără gătit, pentru primele două săptămâni, când curentul sau gazul pot lipsi. Etapa 1 țintește 7–14 zile; rezerva de alimente pe termen lung este în etapa 2.', helpDaysNc: ' Alimentele fără gătire pentru primele săptămâni rămân la 14 zile.',
    sealedVsT: 'Apă sigilată și recipiente',
    whySealed: 'Apa îmbuteliată sigilată este rezerva pe care o poți folosi imediat: în prima zi, în rucsacurile de urgență și ca rezervă dacă apa depozitată sau filtrul au o problemă. Nu e menită să acopere tot planul. {s} ajung gospodăriei tale pentru aproximativ {sd} zile, la {w} de persoană pe zi.',
    whySealed2: 'Pentru {days} zile, gospodăria ta are nevoie de {need} de apă potabilă. E mult prea mult ca să fie cumpărată sigilată, așa că planul păstrează cea mai mare parte în recipiente reutilizabile de 20 L și 10 L ({cap}, aproximativ {cd} zile, reumplute și rotite), iar după aceea tratează apa de la robinet sau colectată cu filtre și tablete, folosite conform instrucțiunilor.',
    whyStore: 'Recipientele păstrează cea mai mare parte a apei depozitate: {cap} în total, aproximativ {cd} zile pentru gospodăria ta, la {w} de persoană pe zi. Apa sigilată acoperă primele zile; filtrele și tabletele tratează apa de la robinet sau colectată după ce se termină apa depozitată.' },
  pl: { allItems: 'Wszystkie pozycje', notNeeded: 'Nie dla twojego gospodarstwa', hiddenL: 'Ukryte', figPrev: 'Poprzedni obrazek', figNext: 'Następny obrazek', planIntroX: ' Ilości są dopasowane do twojego gospodarstwa i nigdy nie przekraczają tego, czego jeszcze potrzebujesz.', alreadyStocked: 'Już w zapasach', catFood: 'Żywność', catWater: 'Woda i nawodnienie', legendT: 'Co oznaczają kolory',
    legendIntro: 'Kolorowy kwadrat przy każdej pozycji pokazuje, jak długo da się ją przechowywać. Nie oznacza priorytetu.',
    redD: 'Przechowuj w chłodzie i rotuj. Głównie żywność i zamknięta woda. Zapisz datę ważności, zużywaj najpierw najstarsze i uzupełniaj to, co zużyjesz.',
    yellowD: 'Sprawdź etykietę. Leki, baterie, środki higieny, filtry, rzeczy dla niemowląt i zwierząt. Sprawdzaj daty co kilka miesięcy.',
    greenD: 'Znosi cieplejsze przechowywanie. Narzędzia i trwały sprzęt. Raz lub dwa razy w roku sprawdź, czy działają.',
    colourK: 'Kolor przechowywania', whyT: 'Dlaczego tyle',
    whyFood: 'Przy twoich racjach {q} daje ok. {kcal} {ku}: {pd} osobodni, czyli {d} dni dla twojego gospodarstwa.',
    phaseFoodDays: 'Żywność z tej fazy wystarczy twojemu gospodarstwu na ok. {d} dni przy twoich racjach.',
    noCookWhy: 'To żywność do jedzenia bez gotowania, na pierwsze dwa tygodnie, gdy może nie być prądu lub gazu. Etap 1 zakłada 7–14 dni; długoterminowy zapas żywności jest w etapie 2.', helpDaysNc: ' Żywność bez gotowania na pierwsze tygodnie zostaje na 14 dni.',
    sealedVsT: 'Woda zamknięta i pojemniki',
    whySealed: 'Zamknięta woda butelkowana to zapas do użycia od razu: pierwszego dnia, w plecakach ewakuacyjnych i awaryjnie, gdy z przechowywaną wodą lub filtrem jest problem. Nie ma pokryć całego planu. {s} wystarczy twojemu gospodarstwu na ok. {sd} dni przy {w} na osobę dziennie.',
    whySealed2: 'Na {days} dni twoje gospodarstwo potrzebuje {need} wody pitnej. To zdecydowanie za dużo, by kupić ją w butelkach, więc plan przechowuje większość w pojemnikach wielokrotnego użytku 20 L i 10 L ({cap}, ok. {cd} dni, napełnianych i rotowanych), a potem uzdatnia wodę z kranu lub zebraną filtrami i tabletkami, zgodnie z ich instrukcją.',
    whyStore: 'Pojemniki mieszczą większość przechowywanej wody: razem {cap}, ok. {cd} dni dla twojego gospodarstwa przy {w} na osobę dziennie. Woda zamknięta pokrywa pierwsze dni; filtry i tabletki uzdatniają wodę z kranu lub zebraną, gdy przechowywana woda się skończy.' },
  uk: { allItems: 'Усі позиції', notNeeded: 'Не для вашого домогосподарства', hiddenL: 'Приховано', figPrev: 'Попереднє зображення', figNext: 'Наступне зображення', planIntroX: ' Кількості відповідають вашому домогосподарству й ніколи не перевищують того, чого ще бракує.', alreadyStocked: 'Уже в запасах', catFood: 'Їжа', catWater: 'Вода й пиття', legendT: 'Що означають кольори',
    legendIntro: 'Кольоровий квадратик біля кожної позиції показує, як довго її можна зберігати. Це не пріоритет.',
    redD: 'Зберігайте в прохолоді й чергуйте. Переважно їжа та запечатана вода. Записуйте термін придатності, використовуйте спершу найстаріше й поповнюйте використане.',
    yellowD: 'Перевіряйте етикетку. Ліки, батарейки, засоби гігієни, фільтри, речі для немовлят і тварин. Перевіряйте дати кожні кілька місяців.',
    greenD: 'Витримує тепліше зберігання. Інструменти та довговічне спорядження. Раз-двічі на рік перевіряйте, чи вони працюють.',
    colourK: 'Колір зберігання', whyT: 'Чому стільки',
    whyFood: 'За вашими раціонами {q} дає близько {kcal} {ku}: {pd} людино-днів, тобто {d} дн. для вашого домогосподарства.',
    phaseFoodDays: 'Їжі з цієї фази вашому домогосподарству вистачить приблизно на {d} дн. за вашими раціонами.',
    noCookWhy: 'Це їжа, яку можна їсти без приготування, на перші два тижні, коли може не бути світла чи газу. Етап 1 розрахований на 7–14 днів; довгостроковий запас їжі — в етапі 2.', helpDaysNc: ' Їжа без приготування на перші тижні лишається на 14 днів.',
    sealedVsT: 'Запечатана вода й ємності',
    whySealed: 'Запечатана бутильована вода — це запас, який можна використати одразу: у перший день, у тривожних валізках і на випадок, якщо з запасеною водою чи фільтром щось не так. Вона не має покривати весь план. {s} вистачить вашому домогосподарству приблизно на {sd} дн. при {w} на людину на день.',
    whySealed2: 'На {days} днів вашому домогосподарству потрібно {need} питної води. Це забагато, щоб купувати все запечатаним, тож план зберігає більшу частину в багаторазових ємностях на 20 л і 10 л ({cap}, приблизно {cd} дн., їх наповнюють і оновлюють), а після цього очищує водопровідну чи зібрану воду фільтрами й таблетками згідно з інструкцією.',
    whyStore: 'Ємності вміщують більшу частину запасеної води: разом {cap}, приблизно {cd} дн. для вашого домогосподарства при {w} на людину на день. Запечатана вода покриває перші дні; фільтри й таблетки очищують водопровідну чи зібрану воду, коли запас закінчиться.' },
  ga: { allItems: 'Gach mír', notNeeded: 'Ní do do theaghlach', hiddenL: 'I bhfolach', figPrev: 'An pictiúr roimhe seo', figNext: 'An chéad phictiúr eile', planIntroX: ' Oireann na méideanna do do theaghlach agus ní iarrann siad riamh níos mó ná mar atá fós de dhíth ort.', alreadyStocked: 'I stoc cheana', catFood: 'Bia', catWater: 'Uisce agus hiodráitiú', legendT: 'Brí na dathanna',
    legendIntro: 'Taispeánann an chearnóg daite ar gach earra cé chomh fada a choinníonn sé i stóras. Ní hé an tosaíocht é.',
    redD: 'Coinnigh fionnuar agus rothlaigh. Bia agus uisce séalaithe den chuid is mó. Breac síos an dáta "is fearr roimh", úsáid an stoc is sine ar dtús agus cuir rud nua in áit a n-úsáideann tú.',
    yellowD: 'Seiceáil an lipéad. Cógais, cadhnraí, earraí sláinteachais, scagairí, earraí do leanaí agus do pheataí. Seiceáil na dátaí gach cúpla mí.',
    greenD: 'Seasann sé stóráil níos teo. Uirlisí agus trealamh buan. Seiceáil uair nó dhó sa bhliain go n-oibríonn siad fós.',
    colourK: 'Dath stórála', whyT: 'Cén fáth an méid seo',
    whyFood: 'Ag do chiondálacha, tugann {q} thart ar {kcal} {ku}: {pd} lá duine, nó {d} lá do do theaghlach.',
    phaseFoodDays: 'Mairfidh an bia sa chéim seo thart ar {d} lá do do theaghlach ag do chiondálacha.',
    noCookWhy: 'Is bia é seo is féidir a ithe gan cócaráil, don chéad dá sheachtain nuair a d\'fhéadfadh an leictreachas nó an gás a bheith imithe. Tá Céim 1 dírithe ar 7–14 lá; tá an cúltaca bia fadtéarmach i gCéim 2.', helpDaysNc: ' Fanann an bia gan chócaráil do na chéad seachtainí ag 14 lá.',
    sealedVsT: 'Uisce séalaithe agus coimeádáin',
    whySealed: 'Is é an t-uisce buidéil séalaithe an cúltaca is féidir a úsáid láithreach: ar an gcéad lá, sna málaí éigeandála, agus mar chúltaca má bhíonn fadhb leis an uisce stóráilte nó leis an scagaire. Níl sé i gceist go gclúdódh sé an plean ar fad. Mairfidh {s} thart ar {sd} lá do do theaghlach ag {w} an duine sa lá.',
    whySealed2: 'Ar feadh {days} lá, teastaíonn {need} d\'uisce óil ó do theaghlach. Tá sé sin i bhfad rómhór le ceannach séalaithe, mar sin stórálann an plean an chuid is mó de i gcoimeádáin athlíonta 20 L agus 10 L ({cap}, thart ar {cd} lá, á n-athlíonadh agus á rothlú), agus ina dhiaidh sin cóireálann sé uisce sconna nó uisce bailithe le scagairí agus táibléid, de réir a dtreoracha.',
    whyStore: 'Coinníonn na coimeádáin an chuid is mó d\'uisce stóráilte: {cap} le chéile, thart ar {cd} lá do do theaghlach ag {w} an duine sa lá. Clúdaíonn an t-uisce séalaithe na chéad laethanta; cóireálann scagairí agus táibléid uisce sconna nó uisce bailithe nuair a bhíonn an t-uisce stóráilte ídithe.' }
};
Object.keys(WHY_STR).forEach(function (lg) { Object.keys(WHY_STR[lg]).forEach(function (k) { T[lg][k] = WHY_STR[lg][k]; });
  T[lg].cats = Object.assign({}, T[lg].cats, { water: WHY_STR[lg].catWater, bag: { en: 'Grab bags', ro: 'Rucsacuri de urgență', pl: 'Plecaki ewakuacyjne', uk: 'Тривожні валізки', ga: 'Málaí éigeandála' }[lg] }); T[lg].helpDays += WHY_STR[lg].helpDaysNc; T[lg].planIntro += WHY_STR[lg].planIntroX; });
/* Item-specific reasons, keyed by item id. The numbers next to them are worked out from the household settings. */
var WHY_ITEM = {
  i02: { en: 'Nuts are the most energy-dense no-cook food here, with protein and fat, so they add a lot of food in little space. Mind allergies; nuts go rancid, so rotate them.',
    ro: 'Nucile sunt cel mai energetic aliment fără gătire din listă, cu proteine și grăsimi, deci aduc multă hrană în spațiu mic. Atenție la alergii; nucile se râncezesc, așa că rotește-le.',
    pl: 'Orzechy to najbardziej kaloryczna żywność bez gotowania na liście, z białkiem i tłuszczem, więc dają dużo jedzenia w małej przestrzeni. Uważaj na alergie; orzechy jełczeją, więc je rotuj.',
    uk: 'Горіхи — найкалорійніша їжа без приготування в списку, з білком і жирами, тож дають багато їжі в малому об\'ємі. Зважайте на алергії; горіхи гіркнуть, тому чергуйте їх.',
    ga: 'Is iad na cnónna an bia gan chócaráil is mó fuinnimh anseo, le próitéin agus saill, mar sin tugann siad go leor bia i spás beag. Bí cúramach faoi ailléirgí; éiríonn cnónna bréan, mar sin rothlaigh iad.' },
  i03: { en: 'Long-life milk keeps without a fridge until opened and gives protein, calcium and a familiar drink, especially for children. Without a fridge, finish it the day you open it.',
    ro: 'Laptele UHT se păstrează fără frigider până la deschidere și aduce proteine, calciu și o băutură obișnuită, mai ales pentru copii. Fără frigider, consumă-l în ziua în care l-ai deschis.',
    pl: 'Mleko UHT nie wymaga lodówki do otwarcia i daje białko, wapń oraz znajomy napój, zwłaszcza dla dzieci. Bez lodówki wypij je w dniu otwarcia.',
    uk: 'Ультрапастеризоване молоко зберігається без холодильника до відкриття і дає білок, кальцій і звичний напій, особливо для дітей. Без холодильника випийте його в день відкриття.',
    ga: 'Coinníonn bainne UHT gan chuisneoir go dtí go n-osclaítear é, agus tugann sé próitéin, cailciam agus deoch aithnidiúil, go háirithe do pháistí. Gan chuisneoir, críochnaigh é an lá a osclaíonn tú é.' },
  i04: { en: 'Crackers stand in for bread when you can\'t bake or buy it: a dry, light base for peanut butter, tinned fish or meat.',
    ro: 'Biscuiții sărați și pâinea crocantă țin locul pâinii când nu poți coace sau cumpăra: o bază uscată și ușoară pentru unt de arahide, pește sau carne din conservă.',
    pl: 'Krakersy i pieczywo chrupkie zastępują chleb, gdy nie da się go upiec ani kupić: sucha, lekka baza do masła orzechowego, ryb lub mięsa z puszki.',
    uk: 'Крекери й хлібці замінюють хліб, коли його не спекти й не купити: суха легка основа для арахісової пасти, консервованої риби чи м\'яса.',
    ga: 'Seasann craicéir in áit aráin nuair nach féidir é a bhácáil nó a cheannach: bonn tirim éadrom d\'im piseanna talún, d\'iasc nó d\'fheoil stánaithe.' },
  i05: { en: 'Bars are ready energy for grab bags, outdoor work or when there is no time to prepare food. They are a supplement, not a full diet.',
    ro: 'Batoanele sunt energie gata de mâncat pentru rucsacurile de urgență, munca afară sau când nu e timp de pregătit mâncare. Sunt un supliment, nu o dietă completă.',
    pl: 'Batony to gotowa energia do plecaków ewakuacyjnych, pracy na zewnątrz albo gdy nie ma czasu na przygotowanie jedzenia. To dodatek, nie pełna dieta.',
    uk: 'Батончики — готова енергія для тривожних валізок, роботи надворі чи коли немає часу готувати. Це доповнення, а не повноцінне харчування.',
    ga: 'Is fuinneamh réidh iad na barraí do na málaí éigeandála, d\'obair amuigh nó nuair nach bhfuil am bia a ullmhú. Is forlíonadh iad, ní aiste bia iomlán.' },
  i06: { en: 'Dried fruit adds quick energy, fibre and some vitamins and minerals once fresh fruit runs out, and keeps well in a small space.',
    ro: 'Fructele uscate aduc energie rapidă, fibre și unele vitamine și minerale când fructele proaspete se termină și se păstrează bine în spațiu mic.',
    pl: 'Suszone owoce dają szybką energię, błonnik oraz trochę witamin i minerałów, gdy skończą się świeże owoce, i dobrze się przechowują w małej przestrzeni.',
    uk: 'Сухофрукти дають швидку енергію, клітковину та деякі вітаміни й мінерали, коли свіжі фрукти закінчаться, і добре зберігаються в малому об\'ємі.',
    ga: 'Tugann torthaí triomaithe fuinneamh tapa, snáithín agus roinnt vitimíní agus mianraí nuair a ritheann na torthaí úra amach, agus coinníonn siad go maith i spás beag.' },
  i07: { en: 'A milk alternative for anyone who doesn\'t drink cow\'s milk. Optional: hide it if nobody needs it.',
    ro: 'O alternativă la lapte pentru cine nu bea lapte de vacă. Opțional: ascunde-l dacă nu are nevoie nimeni.',
    pl: 'Zamiennik mleka dla osób, które nie piją mleka krowiego. Opcjonalnie: ukryj go, jeśli nikt go nie potrzebuje.',
    uk: 'Замінник молока для тих, хто не п\'є коров\'ячого. Необов\'язково: сховайте, якщо нікому не потрібно.',
    ga: 'Rogha eile seachas bainne do dhuine ar bith nach n-ólann bainne bó. Roghnach: folaigh é mura dteastaíonn sé ó aon duine.' },
  i10: { en: 'The biggest single source of calories in the no-cook food: rich in fat and protein, keeps about a year and needs no preparation. Keep it away from anyone with a peanut allergy.',
    ro: 'Cea mai mare sursă de calorii dintre alimentele fără gătire: bogat în grăsimi și proteine, se păstrează cam un an și nu cere pregătire. Ține-l departe de oricine e alergic la arahide.',
    pl: 'Największe pojedyncze źródło kalorii wśród żywności bez gotowania: dużo tłuszczu i białka, trzyma się około roku i nie wymaga przygotowania. Trzymaj z dala od osób uczulonych na orzeszki ziemne.',
    uk: 'Найбільше окреме джерело калорій серед їжі без приготування: багато жирів і білка, зберігається близько року й не потребує приготування. Тримайте подалі від тих, хто має алергію на арахіс.',
    ga: 'An fhoinse calraí aonair is mó sa bhia gan chócaráil: saibhir i saill agus i bpróitéin, coinníonn sé thart ar bhliain agus ní gá é a ullmhú. Coinnigh ó dhuine ar bith a bhfuil ailléirge piseanna talún air.' },
  i22: { en: 'Canned fruit brings variety, some vitamins and extra fluid. Choose fruit in juice rather than syrup.',
    ro: 'Fructele din conservă aduc varietate, unele vitamine și lichid în plus. Alege fructe în suc, nu în sirop.',
    pl: 'Owoce z puszki dają urozmaicenie, trochę witamin i dodatkowy płyn. Wybieraj owoce w soku, a nie w syropie.',
    uk: 'Консервовані фрукти дають різноманіття, деякі вітаміни й додаткову рідину. Обирайте фрукти у власному соку, а не в сиропі.',
    ga: 'Tugann torthaí stánaithe éagsúlacht, roinnt vitimíní agus leacht breise. Roghnaigh torthaí i sú seachas i síoróip.' },
  i40: { en: 'Full meals you can eat cold straight from the can or pouch: the closest thing to a normal dinner without cooking. Only count products that are safe to eat cold.',
    ro: 'Mâncăruri complete care se pot mânca reci, direct din conservă sau pungă: cel mai aproape de o cină obișnuită fără gătit. Numără doar produsele sigure de mâncat reci.',
    pl: 'Pełne dania, które można jeść na zimno prosto z puszki lub saszetki: najbliżej normalnego obiadu bez gotowania. Licz tylko produkty bezpieczne do jedzenia na zimno.',
    uk: 'Повноцінні страви, які можна їсти холодними просто з банки чи пакета: найближче до звичайної вечері без приготування. Враховуйте лише продукти, які безпечно їсти холодними.',
    ga: 'Béilí iomlána is féidir a ithe fuar díreach as an stán nó as an mála: an rud is gaire do ghnáthdhinnéar gan chócaráil. Ná háirigh ach táirgí atá sábháilte le hithe fuar.' },
  i47: { en: 'Cheap, filling and ready to eat cold, with protein and fibre. A familiar food that children usually accept.',
    ro: 'Ieftină, sățioasă și gata de mâncat rece, cu proteine și fibre. Un aliment cunoscut, pe care copiii îl acceptă de obicei.',
    pl: 'Tania, sycąca i gotowa do jedzenia na zimno, z białkiem i błonnikiem. Znane jedzenie, które dzieci zwykle akceptują.',
    uk: 'Дешево, ситно й готово до їжі холодним, з білком і клітковиною. Знайома їжа, яку діти зазвичай їдять.',
    ga: 'Saor, sásúil agus réidh le hithe fuar, le próitéin agus snáithín. Bia aithnidiúil a ghlacann páistí leis de ghnáth.' },
  i48: { en: 'Plant protein and fibre ready to eat from the can: drain and eat with crackers, or mix with tinned fish or vegetables.',
    ro: 'Proteine vegetale și fibre gata de mâncat din conservă: scurge-le și mănâncă-le cu biscuiți sau amestecă-le cu pește ori legume din conservă.',
    pl: 'Białko roślinne i błonnik gotowe do jedzenia z puszki: odcedź i jedz z krakersami albo wymieszaj z rybą lub warzywami z puszki.',
    uk: 'Рослинний білок і клітковина, готові до їжі з банки: злийте рідину й їжте з крекерами або змішайте з консервованою рибою чи овочами.',
    ga: 'Próitéin phlandaí agus snáithín réidh le hithe as an stán: draenáil iad agus ith le craicéir iad, nó measc le hiasc nó glasraí stánaithe iad.' },
  i49: { en: 'Protein and healthy oils with no cooking. Small tins mean nothing is left over once opened, which matters without a fridge.',
    ro: 'Proteine și grăsimi sănătoase fără gătit. Conservele mici nu lasă resturi după deschidere, important fără frigider.',
    pl: 'Białko i zdrowe tłuszcze bez gotowania. Małe puszki nie zostawiają resztek po otwarciu, co ma znaczenie bez lodówki.',
    uk: 'Білок і корисні жири без приготування. Маленькі банки не лишають залишків після відкриття, що важливо без холодильника.',
    ga: 'Próitéin agus olaí sláintiúla gan chócaráil. Ní fhágann stáin bheaga aon fhuílleach tar éis iad a oscailt, rud atá tábhachtach gan chuisneoir.' },
  i50: { en: 'Ready-to-eat protein and fat that turns crackers or beans into a proper meal. Choose products labelled ready to eat.',
    ro: 'Proteine și grăsimi gata de mâncat, care transformă biscuiții sau fasolea într-o masă adevărată. Alege produse etichetate ca gata de consum.',
    pl: 'Gotowe do jedzenia białko i tłuszcz, które z krakersów lub fasoli robią porządny posiłek. Wybieraj produkty oznaczone jako gotowe do spożycia.',
    uk: 'Готові до їжі білок і жири, що перетворюють крекери чи квасолю на повноцінну страву. Обирайте продукти з позначкою «готово до вживання».',
    ga: 'Próitéin agus saill réidh le hithe a dhéanann béile ceart de chraicéir nó de phónairí. Roghnaigh táirgí a deir "réidh le hithe" ar an lipéad.' },
  i51: { en: 'Vegetables and fibre once fresh ones run out. Low in calories, so they are here for balance rather than energy.',
    ro: 'Legume și fibre când cele proaspete se termină. Au puține calorii, deci sunt aici pentru echilibru, nu pentru energie.',
    pl: 'Warzywa i błonnik, gdy skończą się świeże. Mają mało kalorii, więc są tu dla równowagi, a nie dla energii.',
    uk: 'Овочі й клітковина, коли закінчаться свіжі. Мало калорій, тож вони тут для збалансованості, а не для енергії.',
    ga: 'Glasraí agus snáithín nuair a ritheann na glasraí úra amach. Is beag calraí atá iontu, mar sin tá siad anseo ar mhaithe le cothromaíocht seachas fuinneamh.' }
};
/* Grab bag weight */
var BAGW_STR = {
  en: { bagWeightFull: 'About {full} kg when complete', bagWho: 'Who carries it', whoA: 'Adult', whoO: 'Older adult or health condition', whoC: 'Child', bodyKg: 'Their body weight (kg, optional)',
    bagWeight: 'About {full} kg when complete · {now} kg packed so far',
    bagLimit: 'A comfortable limit for this person is about {lim} kg ({pc}% of {bw} kg body weight).',
    bagHeavy: 'That is about {over} kg too heavy. Move water or food to an adult\'s bag, or carry less water and add a filter bottle.',
    bagOk: 'This person should manage it.',
    bagWNote: 'Weights are rough estimates for typical items, including about 1 kg for the bag itself. Weigh the packed bag on a bathroom scale to check.' },
  ro: { bagWeightFull: 'Cam {full} kg când e complet', bagWho: 'Cine îl poartă', whoA: 'Adult', whoO: 'Vârstnic sau cu probleme de sănătate', whoC: 'Copil', bodyKg: 'Greutatea persoanei (kg, opțional)',
    bagWeight: 'Cam {full} kg când e complet · {now} kg puse până acum',
    bagLimit: 'O limită confortabilă pentru această persoană e de aproximativ {lim} kg ({pc}% din {bw} kg greutate corporală).',
    bagHeavy: 'Asta înseamnă cam {over} kg în plus. Mutați apa sau mâncarea în rucsacul unui adult ori luați mai puțină apă și adăugați o sticlă cu filtru.',
    bagOk: 'Această persoană ar trebui să-l poată duce.',
    bagWNote: 'Greutățile sunt estimări aproximative pentru articole obișnuite, inclusiv cam 1 kg pentru rucsacul gol. Cântăriți rucsacul plin pe un cântar de baie ca să verificați.' },
  pl: { bagWeightFull: 'Ok. {full} kg po spakowaniu wszystkiego', bagWho: 'Kto go niesie', whoA: 'Dorosły', whoO: 'Starsza osoba lub problemy zdrowotne', whoC: 'Dziecko', bodyKg: 'Masa ciała (kg, opcjonalnie)',
    bagWeight: 'Ok. {full} kg po spakowaniu wszystkiego · {now} kg spakowane do tej pory',
    bagLimit: 'Wygodny limit dla tej osoby to ok. {lim} kg ({pc}% z {bw} kg masy ciała).',
    bagHeavy: 'To ok. {over} kg za dużo. Przenieś wodę lub jedzenie do plecaka dorosłego albo weź mniej wody i dodaj butelkę z filtrem.',
    bagOk: 'Ta osoba powinna dać radę.',
    bagWNote: 'Wagi to przybliżone szacunki dla typowych rzeczy, łącznie z ok. 1 kg na sam plecak. Zważ spakowany plecak na wadze łazienkowej, aby sprawdzić.' },
  uk: { bagWeightFull: 'Близько {full} кг, коли все зібрано', bagWho: 'Хто її несе', whoA: 'Дорослий', whoO: 'Літня людина або проблеми зі здоров\'ям', whoC: 'Дитина', bodyKg: 'Вага тіла (кг, необов\'язково)',
    bagWeight: 'Близько {full} кг, коли все зібрано · {now} кг зібрано зараз',
    bagLimit: 'Комфортна межа для цієї людини — близько {lim} кг ({pc}% від {bw} кг ваги тіла).',
    bagHeavy: 'Це приблизно на {over} кг забагато. Перекладіть воду чи їжу в наплічник дорослого або візьміть менше води й додайте пляшку з фільтром.',
    bagOk: 'Ця людина має впоратися.',
    bagWNote: 'Вага — приблизна оцінка для типових речей, разом із близько 1 кг на саму сумку. Зважте зібрану сумку на побутових вагах, щоб перевірити.' },
  ga: { bagWeightFull: 'Thart ar {full} kg nuair atá sé críochnaithe', bagWho: 'Cé a iompraíonn é', whoA: 'Duine fásta', whoO: 'Duine níos sine nó riocht sláinte', whoC: 'Páiste', bodyKg: 'A meáchan coirp (kg, roghnach)',
    bagWeight: 'Thart ar {full} kg nuair atá sé críochnaithe · {now} kg pacáilte go dtí seo',
    bagLimit: 'Is é thart ar {lim} kg teorainn chompordach don duine seo ({pc}% de {bw} kg meáchan coirp).',
    bagHeavy: 'Tá sé sin thart ar {over} kg róthrom. Bog uisce nó bia go mála duine fhásta, nó iompair níos lú uisce agus cuir buidéal scagaire leis.',
    bagOk: 'Ba cheart go n-éireodh leis an duine seo é a iompar.',
    bagWNote: 'Is meastacháin gharbha iad na meáchain d\'earraí coitianta, lena n-áirítear thart ar 1 kg don mhála féin. Meáigh an mála pacáilte ar mheá seomra folctha chun é a sheiceáil.' }
};
Object.keys(BAGW_STR).forEach(function (lg) { Object.keys(BAGW_STR[lg]).forEach(function (k) { T[lg][k] = BAGW_STR[lg][k]; }); });
/* Password-protected backup */
var BK_STR = {
  en: { saveFileWin: 'Save data file', bkWinNote: 'On Windows, choose a folder inside OneDrive, Google Drive for desktop or iCloud for Windows, so each backup is copied off this PC automatically.', addPhoto: 'Add photo', winQrNote: 'On a PC you can show the QR code for a phone to scan. To receive data here, use Open received file.', bkT: 'Automatic backup', bkIntro: 'A password-protected copy of everything – stock, medicines and prescriptions, family plan, leaflets and photos – saved automatically once a week to a folder you choose. The newest four are kept.',
    bkAndroidNote: 'On Android, Google Drive can\'t be chosen for automatic backups. Choose a folder on the phone (it stays even if the app is uninstalled), and now and then use Save a copy to put one in Google Drive.',
    bkIosNote: 'Choose a folder in iCloud Drive so the backups are safe even if the phone is lost.',
    bkSteps: 'To start, choose a folder, then set a password. The first backup is made straight away.',
    bkFolder: 'Folder: {f}', bkLast: 'Last backup: {d} ({s})', bkNever: 'No backup yet.', bkErr: 'The last backup didn\'t work ({e}). Check the folder is still there, or choose it again.',
    bkChoose: 'Choose folder', bkChange: 'Change folder', bkSetPw: 'Set password', bkChangePw: 'Change password', bkNow: 'Back up now', bkCopy: 'Save a copy…', bkShow: 'Show password', bkOffB: 'Turn off',
    bkOffQ: 'Turn off automatic backup? Backups already made stay in the folder. The app forgets the folder and the password.',
    bkPwT: 'Backup password', bkPwIntro: 'At least 8 characters. A short sentence is easy to remember and hard to guess.', bkPw1: 'Password', bkPw2: 'Type it again', bkPwShowChk: 'Show what I type',
    bkPwWarn: 'If this password is forgotten, the backup can\'t be opened – nobody can recover it. The app keeps it for you (shown after your fingerprint, face or PIN) and prints it on the family plan. Keep a copy somewhere else too, in case the phone is lost.',
    bkPwOld: 'Backups made before still need the old password.', bkPwShort: 'The password needs at least 8 characters.', bkPwDiff: 'The two passwords are different.', bkPwSave: 'Save password', bkPwFail: 'The password couldn\'t be saved on this phone.',
    bkSaved: 'Backup saved ({s})', bkCopySaved: 'Copy saved ({s})', bkFail: 'Backup didn\'t work: {e}', bkWorking: 'Backing up…',
    bkRevealReason: 'Show the backup password', bkRevealPrint: 'Print the backup password on the family plan', bkRevealNo: 'The password stays hidden: it wasn\'t confirmed on the phone.',
    bkShowNote: 'Write it down or keep it in a password manager. Anyone with this password and a backup file can read all your data.',
    bkLockedT: 'Password-protected backup', bkLockedIntro: 'Type the backup password to open it. Leaflets and photos are put back too.', bkOpen: 'Open backup', bkOpening: 'Opening…',
    bkWrongPw: 'Wrong password, or the file is damaged.', bkBadFile: 'This backup can\'t be read. It may be damaged, or from a newer version of the app.',
    bkPrintT: 'Backup', bkPrintPw: 'Backup password', bkPrintWhere: 'Backup folder', bkPrintNone: 'Not printed (it wasn\'t confirmed on the phone)',
    bkPrintPrivate: 'Keep this page private. With this password, anyone who has a backup file can read all of this data.' },
  ro: { saveFileWin: 'Salvează fișierul de date', bkWinNote: 'Pe Windows, alegeți un dosar din OneDrive, Google Drive pentru desktop sau iCloud pentru Windows, ca fiecare copie să fie trimisă automat și în afara acestui PC.', addPhoto: 'Adaugă fotografie', winQrNote: 'Pe PC puteți afișa codul QR ca să-l scaneze un telefon. Pentru a primi date aici, folosiți Deschide fișierul primit.', bkT: 'Copie de siguranță automată', bkIntro: 'O copie protejată cu parolă a tuturor datelor – stoc, medicamente și rețete, planul familiei, prospecte și fotografii – salvată automat o dată pe săptămână într-un dosar ales de dumneavoastră. Se păstrează ultimele patru.',
    bkAndroidNote: 'Pe Android, Google Drive nu poate fi ales pentru copiile automate. Alegeți un dosar pe telefon (rămâne chiar dacă aplicația e dezinstalată) și, din când în când, folosiți Salvează o copie ca să puneți una în Google Drive.',
    bkIosNote: 'Alegeți un dosar din iCloud Drive, ca să fie copiile în siguranță chiar dacă pierdeți telefonul.',
    bkSteps: 'Pentru început, alegeți un dosar, apoi setați o parolă. Prima copie se face imediat.',
    bkFolder: 'Dosar: {f}', bkLast: 'Ultima copie: {d} ({s})', bkNever: 'Încă nicio copie.', bkErr: 'Ultima copie nu a reușit ({e}). Verificați dacă dosarul mai există sau alegeți-l din nou.',
    bkChoose: 'Alege dosarul', bkChange: 'Schimbă dosarul', bkSetPw: 'Setează parola', bkChangePw: 'Schimbă parola', bkNow: 'Fă o copie acum', bkCopy: 'Salvează o copie…', bkShow: 'Arată parola', bkOffB: 'Oprește',
    bkOffQ: 'Opriți copia automată? Copiile deja făcute rămân în dosar. Aplicația uită dosarul și parola.',
    bkPwT: 'Parola copiei', bkPwIntro: 'Cel puțin 8 caractere. O propoziție scurtă e ușor de ținut minte și greu de ghicit.', bkPw1: 'Parola', bkPw2: 'Scrieți-o din nou', bkPwShowChk: 'Arată ce scriu',
    bkPwWarn: 'Dacă parola e uitată, copia nu mai poate fi deschisă – nimeni nu o poate recupera. Aplicația o păstrează (o arată după amprentă, față sau PIN) și o tipărește pe planul familiei. Păstrați o copie și în alt loc, în caz că pierdeți telefonul.',
    bkPwOld: 'Copiile făcute înainte au nevoie în continuare de parola veche.', bkPwShort: 'Parola trebuie să aibă cel puțin 8 caractere.', bkPwDiff: 'Cele două parole diferă.', bkPwSave: 'Salvează parola', bkPwFail: 'Parola nu a putut fi salvată pe acest telefon.',
    bkSaved: 'Copie salvată ({s})', bkCopySaved: 'Copie salvată ({s})', bkFail: 'Copia nu a reușit: {e}', bkWorking: 'Se face copia…',
    bkRevealReason: 'Arată parola copiei', bkRevealPrint: 'Tipărește parola copiei pe planul familiei', bkRevealNo: 'Parola rămâne ascunsă: nu a fost confirmată pe telefon.',
    bkShowNote: 'Notați-o sau păstrați-o într-un manager de parole. Oricine are parola și un fișier de copie vă poate citi toate datele.',
    bkLockedT: 'Copie protejată cu parolă', bkLockedIntro: 'Scrieți parola copiei ca s-o deschideți. Se pun la loc și prospectele și fotografiile.', bkOpen: 'Deschide copia', bkOpening: 'Se deschide…',
    bkWrongPw: 'Parolă greșită sau fișier deteriorat.', bkBadFile: 'Copia nu poate fi citită. Poate e deteriorată sau dintr-o versiune mai nouă a aplicației.',
    bkPrintT: 'Copie de rezervă', bkPrintPw: 'Parola copiei', bkPrintWhere: 'Dosarul copiilor', bkPrintNone: 'Netipărită (nu a fost confirmată pe telefon)',
    bkPrintPrivate: 'Păstrați această pagină în siguranță. Cu această parolă, oricine are un fișier de copie poate citi toate aceste date.' },
  pl: { saveFileWin: 'Zapisz plik danych', bkWinNote: 'Na Windows wybierz folder w OneDrive, Dysku Google na komputer lub iCloud dla Windows, aby każda kopia trafiała automatycznie także poza ten komputer.', addPhoto: 'Dodaj zdjęcie', winQrNote: 'Na komputerze możesz pokazać kod QR do zeskanowania telefonem. Aby odebrać dane tutaj, użyj Otwórz otrzymany plik.', bkT: 'Automatyczna kopia zapasowa', bkIntro: 'Chroniona hasłem kopia wszystkiego – zapasów, leków i recept, planu rodziny, ulotek i zdjęć – zapisywana automatycznie raz w tygodniu w wybranym folderze. Przechowywane są cztery najnowsze.',
    bkAndroidNote: 'Na Androidzie nie można wybrać Dysku Google do automatycznych kopii. Wybierz folder w telefonie (zostaje nawet po odinstalowaniu aplikacji) i od czasu do czasu użyj Zapisz kopię, aby umieścić ją na Dysku Google.',
    bkIosNote: 'Wybierz folder na iCloud Drive, aby kopie były bezpieczne nawet po zgubieniu telefonu.',
    bkSteps: 'Na początek wybierz folder, a potem ustaw hasło. Pierwsza kopia powstanie od razu.',
    bkFolder: 'Folder: {f}', bkLast: 'Ostatnia kopia: {d} ({s})', bkNever: 'Jeszcze nie ma kopii.', bkErr: 'Ostatnia kopia się nie udała ({e}). Sprawdź, czy folder nadal istnieje, albo wybierz go ponownie.',
    bkChoose: 'Wybierz folder', bkChange: 'Zmień folder', bkSetPw: 'Ustaw hasło', bkChangePw: 'Zmień hasło', bkNow: 'Zrób kopię teraz', bkCopy: 'Zapisz kopię…', bkShow: 'Pokaż hasło', bkOffB: 'Wyłącz',
    bkOffQ: 'Wyłączyć automatyczną kopię? Zrobione kopie zostają w folderze. Aplikacja zapomni folder i hasło.',
    bkPwT: 'Hasło kopii', bkPwIntro: 'Co najmniej 8 znaków. Krótkie zdanie łatwo zapamiętać, a trudno odgadnąć.', bkPw1: 'Hasło', bkPw2: 'Wpisz je ponownie', bkPwShowChk: 'Pokaż, co wpisuję',
    bkPwWarn: 'Jeśli zapomnisz hasła, kopii nie da się otworzyć – nikt go nie odzyska. Aplikacja je przechowuje (pokazuje po odcisku palca, twarzy lub PIN-ie) i drukuje na planie rodziny. Zapisz je też w innym miejscu, na wypadek zgubienia telefonu.',
    bkPwOld: 'Wcześniejsze kopie nadal wymagają starego hasła.', bkPwShort: 'Hasło musi mieć co najmniej 8 znaków.', bkPwDiff: 'Hasła się różnią.', bkPwSave: 'Zapisz hasło', bkPwFail: 'Nie udało się zapisać hasła w tym telefonie.',
    bkSaved: 'Kopia zapisana ({s})', bkCopySaved: 'Kopia zapisana ({s})', bkFail: 'Kopia się nie udała: {e}', bkWorking: 'Tworzenie kopii…',
    bkRevealReason: 'Pokaż hasło kopii', bkRevealPrint: 'Wydrukuj hasło kopii na planie rodziny', bkRevealNo: 'Hasło pozostaje ukryte: nie zostało potwierdzone w telefonie.',
    bkShowNote: 'Zapisz je albo przechowuj w menedżerze haseł. Każdy, kto ma to hasło i plik kopii, może odczytać wszystkie twoje dane.',
    bkLockedT: 'Kopia chroniona hasłem', bkLockedIntro: 'Wpisz hasło kopii, aby ją otworzyć. Ulotki i zdjęcia też wrócą na miejsce.', bkOpen: 'Otwórz kopię', bkOpening: 'Otwieranie…',
    bkWrongPw: 'Złe hasło albo uszkodzony plik.', bkBadFile: 'Nie można odczytać tej kopii. Może jest uszkodzona albo pochodzi z nowszej wersji aplikacji.',
    bkPrintT: 'Kopia zapasowa', bkPrintPw: 'Hasło kopii', bkPrintWhere: 'Folder kopii', bkPrintNone: 'Nie wydrukowano (nie potwierdzono w telefonie)',
    bkPrintPrivate: 'Trzymaj tę stronę w bezpiecznym miejscu. Z tym hasłem każdy, kto ma plik kopii, może odczytać wszystkie te dane.' },
  uk: { saveFileWin: 'Зберегти файл даних', bkWinNote: 'У Windows виберіть папку в OneDrive, Google Диску для комп\'ютера або iCloud для Windows, щоб кожна копія автоматично потрапляла й за межі цього ПК.', addPhoto: 'Додати фото', winQrNote: 'На ПК можна показати QR-код, щоб його відсканував телефон. Щоб отримати дані тут, використайте «Відкрити отриманий файл».', bkT: 'Автоматична резервна копія', bkIntro: 'Захищена паролем копія всього – запасів, ліків і рецептів, сімейного плану, інструкцій і фото – автоматично зберігається раз на тиждень у вибрану вами папку. Зберігаються чотири найновіші.',
    bkAndroidNote: 'На Android не можна вибрати Google Диск для автоматичних копій. Виберіть папку на телефоні (вона лишається навіть після видалення застосунку) і час від часу використовуйте «Зберегти копію», щоб покласти її на Google Диск.',
    bkIosNote: 'Виберіть папку в iCloud Drive, щоб копії були в безпеці навіть у разі втрати телефона.',
    bkSteps: 'Для початку виберіть папку, а потім задайте пароль. Перша копія буде зроблена одразу.',
    bkFolder: 'Папка: {f}', bkLast: 'Остання копія: {d} ({s})', bkNever: 'Копій ще немає.', bkErr: 'Остання копія не вдалася ({e}). Перевірте, чи папка ще існує, або виберіть її знову.',
    bkChoose: 'Вибрати папку', bkChange: 'Змінити папку', bkSetPw: 'Задати пароль', bkChangePw: 'Змінити пароль', bkNow: 'Зробити копію зараз', bkCopy: 'Зберегти копію…', bkShow: 'Показати пароль', bkOffB: 'Вимкнути',
    bkOffQ: 'Вимкнути автоматичну копію? Уже зроблені копії лишаться в папці. Застосунок забуде папку й пароль.',
    bkPwT: 'Пароль копії', bkPwIntro: 'Щонайменше 8 символів. Коротке речення легко запам\'ятати й важко вгадати.', bkPw1: 'Пароль', bkPw2: 'Введіть його ще раз', bkPwShowChk: 'Показувати те, що я вводжу',
    bkPwWarn: 'Якщо пароль забути, копію не вдасться відкрити – ніхто не зможе його відновити. Застосунок зберігає його (показує після відбитка, обличчя чи PIN-коду) і друкує на сімейному плані. Збережіть його й деінде, на випадок втрати телефона.',
    bkPwOld: 'Попереднім копіям і далі потрібен старий пароль.', bkPwShort: 'Пароль має містити щонайменше 8 символів.', bkPwDiff: 'Паролі не збігаються.', bkPwSave: 'Зберегти пароль', bkPwFail: 'Не вдалося зберегти пароль на цьому телефоні.',
    bkSaved: 'Копію збережено ({s})', bkCopySaved: 'Копію збережено ({s})', bkFail: 'Копія не вдалася: {e}', bkWorking: 'Створення копії…',
    bkRevealReason: 'Показати пароль копії', bkRevealPrint: 'Надрукувати пароль копії на сімейному плані', bkRevealNo: 'Пароль лишається прихованим: його не підтверджено на телефоні.',
    bkShowNote: 'Запишіть його або збережіть у менеджері паролів. Будь-хто з цим паролем і файлом копії може прочитати всі ваші дані.',
    bkLockedT: 'Копія, захищена паролем', bkLockedIntro: 'Введіть пароль копії, щоб відкрити її. Інструкції й фото теж повернуться на місце.', bkOpen: 'Відкрити копію', bkOpening: 'Відкриття…',
    bkWrongPw: 'Неправильний пароль або пошкоджений файл.', bkBadFile: 'Цю копію не вдається прочитати. Можливо, вона пошкоджена або з новішої версії застосунку.',
    bkPrintT: 'Резервна копія', bkPrintPw: 'Пароль копії', bkPrintWhere: 'Папка копій', bkPrintNone: 'Не надруковано (не підтверджено на телефоні)',
    bkPrintPrivate: 'Зберігайте цю сторінку в надійному місці. З цим паролем будь-хто, хто має файл копії, може прочитати всі ці дані.' },
  ga: { saveFileWin: 'Sábháil comhad sonraí', bkWinNote: 'Ar Windows, roghnaigh fillteán in OneDrive, Google Drive don ríomhaire nó iCloud do Windows, ionas go gcóipeáiltear gach cúltaca den ríomhaire seo go huathoibríoch.', addPhoto: 'Cuir grianghraf leis', winQrNote: 'Ar ríomhaire is féidir leat an cód QR a thaispeáint chun é a scanadh le fón. Chun sonraí a fháil anseo, úsáid Oscail comhad a fuarthas.', bkT: 'Cúltaca uathoibríoch', bkIntro: 'Cóip de gach rud atá cosanta le pasfhocal – stoc, cógais agus oidis, plean teaghlaigh, bileoga agus grianghraif – sábháilte go huathoibríoch uair sa tseachtain i bhfillteán a roghnaíonn tú. Coinnítear na ceithre cinn is nuaí.',
    bkAndroidNote: 'Ar Android, ní féidir Google Drive a roghnú do chúltacaí uathoibríocha. Roghnaigh fillteán ar an bhfón (fanann sé fiú má dhíshuiteáiltear an aip), agus anois is arís úsáid Sábháil cóip chun ceann a chur i Google Drive.',
    bkIosNote: 'Roghnaigh fillteán in iCloud Drive ionas go mbeidh na cúltacaí slán fiú má chailltear an fón.',
    bkSteps: 'Chun tosú, roghnaigh fillteán, ansin socraigh pasfhocal. Déantar an chéad chúltaca láithreach.',
    bkFolder: 'Fillteán: {f}', bkLast: 'An cúltaca deireanach: {d} ({s})', bkNever: 'Níl aon chúltaca fós.', bkErr: 'Níor oibrigh an cúltaca deireanach ({e}). Seiceáil go bhfuil an fillteán ann fós, nó roghnaigh arís é.',
    bkChoose: 'Roghnaigh fillteán', bkChange: 'Athraigh an fillteán', bkSetPw: 'Socraigh pasfhocal', bkChangePw: 'Athraigh an pasfhocal', bkNow: 'Déan cúltaca anois', bkCopy: 'Sábháil cóip…', bkShow: 'Taispeáin an pasfhocal', bkOffB: 'Múch',
    bkOffQ: 'An gcasfar as an cúltaca uathoibríoch? Fanann na cúltacaí atá déanta san fhillteán. Déanann an aip dearmad ar an bhfillteán agus ar an bpasfhocal.',
    bkPwT: 'Pasfhocal an chúltaca', bkPwIntro: 'Ar a laghad 8 gcarachtar. Is furasta abairt ghearr a mheabhrú agus is deacair í a thomhas.', bkPw1: 'Pasfhocal', bkPw2: 'Clóscríobh arís é', bkPwShowChk: 'Taispeáin an méid a chlóscríobhaim',
    bkPwWarn: 'Má dhéantar dearmad ar an bpasfhocal seo, ní féidir an cúltaca a oscailt – ní féidir le duine ar bith é a aisghabháil. Coinníonn an aip duit é (taispeántar é tar éis do mhéarlorg, d\'aghaidh nó d\'UAP) agus priontálann sí ar an bplean teaghlaigh é. Coinnigh cóip in áit eile freisin, ar eagla go gcaillfí an fón.',
    bkPwOld: 'Teastaíonn an seanphasfhocal fós ó chúltacaí a rinneadh roimhe seo.', bkPwShort: 'Caithfidh 8 gcarachtar ar a laghad a bheith sa phasfhocal.', bkPwDiff: 'Tá an dá phasfhocal difriúil.', bkPwSave: 'Sábháil an pasfhocal', bkPwFail: 'Níorbh fhéidir an pasfhocal a shábháil ar an bhfón seo.',
    bkSaved: 'Cúltaca sábháilte ({s})', bkCopySaved: 'Cóip sábháilte ({s})', bkFail: 'Níor oibrigh an cúltaca: {e}', bkWorking: 'Cúltaca á dhéanamh…',
    bkRevealReason: 'Taispeáin pasfhocal an chúltaca', bkRevealPrint: 'Priontáil pasfhocal an chúltaca ar an bplean teaghlaigh', bkRevealNo: 'Fanann an pasfhocal i bhfolach: níor deimhníodh é ar an bhfón.',
    bkShowNote: 'Scríobh síos é nó coinnigh i mbainisteoir pasfhocal é. Is féidir le duine ar bith a bhfuil an pasfhocal seo agus comhad cúltaca aige do chuid sonraí go léir a léamh.',
    bkLockedT: 'Cúltaca atá cosanta le pasfhocal', bkLockedIntro: 'Clóscríobh pasfhocal an chúltaca chun é a oscailt. Cuirtear na bileoga agus na grianghraif ar ais freisin.', bkOpen: 'Oscail an cúltaca', bkOpening: 'Á oscailt…',
    bkWrongPw: 'Pasfhocal mícheart, nó tá an comhad damáistithe.', bkBadFile: 'Ní féidir an cúltaca seo a léamh. B\'fhéidir go bhfuil sé damáistithe, nó ó leagan níos nuaí den aip.',
    bkPrintT: 'Cúltaca', bkPrintPw: 'Pasfhocal an chúltaca', bkPrintWhere: 'Fillteán na gcúltacaí', bkPrintNone: 'Níor priontáladh é (níor deimhníodh ar an bhfón é)',
    bkPrintPrivate: 'Coinnigh an leathanach seo príobháideach. Leis an bpasfhocal seo, is féidir le duine ar bith a bhfuil comhad cúltaca aige na sonraí seo go léir a léamh.' }
};
Object.keys(BK_STR).forEach(function (lg) { Object.keys(BK_STR[lg]).forEach(function (k) { T[lg][k] = BK_STR[lg][k]; }); });
/* First start: welcome and household setup */
var WL_STR = {
  en: { setupHh: 'Set up household', wlT: 'Welcome to Rezerva', wlP1: 'We hope the day you need this never comes.',
    wlP2: 'Rezerva helps you build up a calm, well-organised reserve of food, water, medicines and supplies for your household, at your own pace and within a monthly budget. Everything stays on this phone.',
    wlStart: 'Set up my household', wlHhT: 'Your household', wlHhIntro: 'Every target in the app is worked out from these numbers. You can start with a short plan and make it longer later.',
    wlSave: 'Save and continue', wlChangeT: 'Change it any time', wlChange: 'Tap the settings button at the top of the screen, then Household. A new number recalculates every target straight away.',
    wlPeople: 'People: food, water and everything bought per person.', wlPets: 'Pets: pet food, water and pet supplies.', wlDays: 'Planning days: how long the reserve should last.',
    wlKcal: 'Daily ration: food calories per person per day.', wlWater: 'Water per person: litres per person per day.', wlGo: 'Start', wlStep: 'Step {n} of 3' },
  ro: { setupHh: 'Configurează gospodăria', wlT: 'Bun venit în Rezerva', wlP1: 'Sperăm că ziua în care veți avea nevoie de ea nu va veni niciodată.',
    wlP2: 'Rezerva vă ajută să adunați, în ritmul dumneavoastră și cu un buget lunar, o rezervă bine organizată de alimente, apă, medicamente și provizii pentru gospodărie. Totul rămâne pe acest telefon.',
    wlStart: 'Configurează gospodăria', wlHhT: 'Gospodăria dumneavoastră', wlHhIntro: 'Toate țintele din aplicație se calculează din aceste cifre. Puteți începe cu un plan scurt și îl puteți prelungi mai târziu.',
    wlSave: 'Salvează și continuă', wlChangeT: 'Le puteți schimba oricând', wlChange: 'Atingeți butonul de setări din partea de sus a ecranului, apoi Gospodărie. O cifră nouă recalculează imediat toate țintele.',
    wlPeople: 'Persoane: alimente, apă și tot ce se cumpără pe persoană.', wlPets: 'Animale: hrană, apă și articole pentru animale.', wlDays: 'Zile de planificare: cât timp trebuie să ajungă rezerva.',
    wlKcal: 'Rația zilnică: calorii pe persoană pe zi.', wlWater: 'Apă de persoană: litri pe persoană pe zi.', wlGo: 'Începe', wlStep: 'Pasul {n} din 3' },
  pl: { setupHh: 'Ustaw gospodarstwo', wlT: 'Witaj w Rezerva', wlP1: 'Mamy nadzieję, że dzień, w którym będzie potrzebna, nigdy nie nadejdzie.',
    wlP2: 'Rezerva pomaga spokojnie zgromadzić dobrze zorganizowany zapas żywności, wody, leków i innych rzeczy dla gospodarstwa domowego, we własnym tempie i w ramach miesięcznego budżetu. Wszystko zostaje w tym telefonie.',
    wlStart: 'Ustaw moje gospodarstwo', wlHhT: 'Twoje gospodarstwo domowe', wlHhIntro: 'Wszystkie cele w aplikacji są liczone z tych liczb. Możesz zacząć od krótkiego planu i wydłużyć go później.',
    wlSave: 'Zapisz i dalej', wlChangeT: 'Możesz to zmienić w każdej chwili', wlChange: 'Dotknij przycisku ustawień u góry ekranu, a potem Gospodarstwo domowe. Nowa liczba od razu przelicza wszystkie cele.',
    wlPeople: 'Osoby: żywność, woda i wszystko, co kupuje się na osobę.', wlPets: 'Zwierzęta: karma, woda i rzeczy dla zwierząt.', wlDays: 'Dni planu: na jak długo ma wystarczyć zapas.',
    wlKcal: 'Dzienna racja: kalorie na osobę dziennie.', wlWater: 'Woda na osobę: litry na osobę dziennie.', wlGo: 'Zaczynamy', wlStep: 'Krok {n} z 3' },
  uk: { setupHh: 'Налаштувати домогосподарство', wlT: 'Ласкаво просимо до Rezerva', wlP1: 'Сподіваємося, що день, коли вона знадобиться, ніколи не настане.',
    wlP2: 'Rezerva допомагає спокійно зібрати добре впорядкований запас їжі, води, ліків і речей для вашого домогосподарства, у власному темпі та в межах місячного бюджету. Усе лишається на цьому телефоні.',
    wlStart: 'Налаштувати домогосподарство', wlHhT: 'Ваше домогосподарство', wlHhIntro: 'Усі цілі в застосунку розраховуються з цих чисел. Можна почати з короткого плану й подовжити його пізніше.',
    wlSave: 'Зберегти й продовжити', wlChangeT: 'Змінити можна будь-коли', wlChange: 'Торкніться кнопки налаштувань угорі екрана, потім «Домогосподарство». Нове число одразу перераховує всі цілі.',
    wlPeople: 'Люди: їжа, вода й усе, що купують на людину.', wlPets: 'Тварини: корм, вода й речі для тварин.', wlDays: 'Дні плану: на скільки має вистачити запасу.',
    wlKcal: 'Денний раціон: калорії на людину на день.', wlWater: 'Вода на людину: літри на людину на день.', wlGo: 'Почати', wlStep: 'Крок {n} з 3' },
  ga: { setupHh: 'Socraigh an teaghlach', wlT: 'Fáilte go Rezerva', wlP1: 'Tá súil againn nach dtiocfaidh an lá a mbeidh sé de dhíth ort choíche.',
    wlP2: 'Cabhraíonn Rezerva leat cúltaca socair eagraithe de bhia, uisce, cógais agus soláthairtí a bhailiú do do theaghlach, ar do luas féin agus laistigh de bhuiséad míosúil. Fanann gach rud ar an bhfón seo.',
    wlStart: 'Socraigh mo theaghlach', wlHhT: 'Do theaghlach', wlHhIntro: 'Oibrítear amach gach sprioc san aip ó na huimhreacha seo. Is féidir leat tosú le plean gearr agus é a fhadú níos déanaí.',
    wlSave: 'Sábháil agus lean ar aghaidh', wlChangeT: 'Athraigh am ar bith é', wlChange: 'Tapáil an cnaipe socruithe ag barr an scáileáin, ansin Teaghlach. Athríomhann uimhir nua gach sprioc láithreach.',
    wlPeople: 'Daoine: bia, uisce agus gach rud a cheannaítear in aghaidh an duine.', wlPets: 'Peataí: bia peataí, uisce agus soláthairtí peataí.', wlDays: 'Laethanta pleanála: cé chomh fada is ba cheart don chúltaca maireachtáil.',
    wlKcal: 'Ciondáil laethúil: calraí in aghaidh an duine sa lá.', wlWater: 'Uisce in aghaidh an duine: lítear in aghaidh an duine sa lá.', wlGo: 'Tosaigh', wlStep: 'Céim {n} de 3' }
};
Object.keys(WL_STR).forEach(function (lg) { Object.keys(WL_STR[lg]).forEach(function (k) { T[lg][k] = WL_STR[lg][k]; }); });
/* Windows wording: the same keys as the phone texts, used by tr() instead of them on a computer. */
var WIN_ON = window.RZ_PLATFORM === 'windows';
var WIN_STR = {
  en: { aboutText: 'Built from a household emergency plan for Ireland. The app does not use the internet and sends nothing to us or anyone else. Your data stays on this computer, in its backups if you set them up, and in any file you choose to send.',
    syncT: 'Sync with your phones', syncIntro: 'Works without internet. Changes are combined: food taken or added on either device counts once, and for dates, prices, targets and notes the newest edit wins.',
    syncFirst: 'Setting up this computer from a phone: choose Replace the first time. After that, always Merge.',
    qrTitle: 'Scan with your phone', qrHelp: 'On the phone open Settings → Scan QR codes. Keep this screen bright, about 20–30 cm away. The codes repeat until all are read.',
    hhCode: 'Household code {c} · this computer {d}', inOther: 'This data comes from a different household. Merging would add their stock to yours. If you are setting up this computer, choose Replace.',
    merge: 'Merge with this computer', replace: 'Replace this computer’s data', replaceQ: 'Replace everything on this computer with the received data?', replaced: 'Data copied from the other device',
    medsIntro: 'Each person’s medicines with the dose from their own pharmacy label, how long the supply lasts, and the official leaflet saved on this computer.',
    delMedQ: 'Delete this medicine and its leaflets on this computer?', addPdf: 'Add PDF or picture file', leafLocal: 'Leaflets are stored on this computer only (they are too large to sync). Save them on each device.',
    noViewer: 'No app on this computer can open this file.',
    wlP2: 'Rezerva helps you build up a calm, well-organised reserve of food, water, medicines and supplies for your household, at your own pace and within a monthly budget. Everything stays on this computer.',
    wlChange: 'Click the settings button at the top of the window, then Household. A new number recalculates every target straight away.',
    famIntro: 'Fill this in together so everyone knows the plan. It stays on this computer, syncs like the rest, and you can print it.',
    toolsNote: 'Signal sound gives six blasts a minute, the distress signal. Turn the volume up. Screen light turns the whole screen into a white lamp.' },
  ro: { aboutText: 'Construită pe baza unui plan de urgență pentru o gospodărie din Irlanda. Aplicația nu folosește internetul și nu trimite nimic nouă sau altcuiva. Datele tale rămân pe acest computer, în copiile de siguranță dacă le-ai configurat și în orice fișier alegi să trimiți.',
    syncT: 'Sincronizare cu telefoanele', syncIntro: 'Funcționează fără internet. Modificările se combină: alimentele luate sau adăugate pe oricare dispozitiv se numără o singură dată, iar pentru date, prețuri, ținte și notițe câștigă cea mai recentă modificare.',
    syncFirst: 'Pentru a configura acest computer de pe un telefon: alegeți Înlocuiește prima dată. După aceea, alegeți mereu Combină.',
    qrTitle: 'Scanează cu telefonul', qrHelp: 'Pe telefon deschide Setări → Scanează codurile QR. Ține ecranul luminos, la circa 20–30 cm. Codurile se repetă până când sunt citite toate.',
    hhCode: 'Cod gospodărie {c} · acest computer {d}', inOther: 'Datele provin din altă gospodărie. Combinarea ar adăuga stocul lor la al tău. Dacă configurezi acest computer, alege Înlocuiește.',
    merge: 'Combină cu acest computer', replace: 'Înlocuiește datele acestui computer', replaceQ: 'Înlocuiești tot ce este pe acest computer cu datele primite?', replaced: 'Datele au fost copiate de pe celălalt dispozitiv',
    medsIntro: 'Medicamentele fiecărei persoane, cu doza de pe propria etichetă de la farmacie, cât durează rezerva și prospectul oficial salvat pe acest computer.',
    delMedQ: 'Ștergi acest medicament și prospectele lui de pe acest computer?', addPdf: 'Adaugă fișier PDF sau imagine', leafLocal: 'Prospectele sunt salvate doar pe acest computer (sunt prea mari pentru sincronizare). Salvați-le pe fiecare dispozitiv.',
    noViewer: 'Nicio aplicație de pe acest computer nu poate deschide acest fișier.',
    wlP2: 'Rezerva vă ajută să adunați, în ritmul dumneavoastră și cu un buget lunar, o rezervă bine organizată de alimente, apă, medicamente și provizii pentru gospodărie. Totul rămâne pe acest computer.',
    wlChange: 'Apăsați butonul de setări din partea de sus a ferestrei, apoi Gospodărie. O cifră nouă recalculează imediat toate țintele.',
    famIntro: 'Completați-l împreună, ca toată lumea să știe planul. Rămâne pe acest computer, se sincronizează ca restul datelor și îl poți tipări.',
    toolsNote: 'Semnalul sonor dă șase sunete pe minut, semnalul de primejdie. Dă volumul tare. Lumina de ecran transformă tot ecranul într-o lampă albă.' },
  pl: { aboutText: 'Na podstawie planu awaryjnego dla gospodarstwa domowego w Irlandii. Aplikacja nie korzysta z internetu i niczego nie wysyła nam ani nikomu innemu. Twoje dane zostają na tym komputerze, w jego kopiach zapasowych, jeśli je ustawisz, i w plikach, które sam zdecydujesz się wysłać.',
    syncT: 'Synchronizacja z telefonami', syncIntro: 'Działa bez internetu. Zmiany się łączą: żywność zdjęta lub dodana na którymkolwiek urządzeniu liczy się raz, a dla dat, cen, celów i notatek wygrywa najnowsza zmiana.',
    syncFirst: 'Konfiguracja tego komputera z telefonu: za pierwszym razem wybierz Zastąp. Potem zawsze Połącz.',
    qrTitle: 'Zeskanuj telefonem', qrHelp: 'Na telefonie otwórz Ustawienia → Skanuj kody QR. Ekran jasny, odległość ok. 20–30 cm. Kody powtarzają się, aż wszystkie zostaną odczytane.',
    hhCode: 'Kod gospodarstwa {c} · ten komputer {d}', inOther: 'Te dane pochodzą z innego gospodarstwa. Połączenie dodałoby ich zapasy do Twoich. Jeśli konfigurujesz ten komputer, wybierz Zastąp.',
    merge: 'Połącz z tym komputerem', replace: 'Zastąp dane tego komputera', replaceQ: 'Zastąpić wszystko na tym komputerze otrzymanymi danymi?', replaced: 'Skopiowano dane z drugiego urządzenia',
    medsIntro: 'Leki każdej osoby z dawką z jej własnej etykiety z apteki, na jak długo starczy zapas i oficjalna ulotka zapisana na tym komputerze.',
    delMedQ: 'Usunąć ten lek i jego ulotki z tego komputera?', addPdf: 'Dodaj plik PDF lub obraz', leafLocal: 'Ulotki są zapisane tylko na tym komputerze (są za duże do synchronizacji). Zapisz je na każdym urządzeniu.',
    noViewer: 'Żadna aplikacja na tym komputerze nie otworzy tego pliku.',
    wlP2: 'Rezerva pomaga spokojnie zgromadzić dobrze zorganizowany zapas żywności, wody, leków i innych rzeczy dla gospodarstwa domowego, we własnym tempie i w ramach miesięcznego budżetu. Wszystko zostaje na tym komputerze.',
    wlChange: 'Kliknij przycisk ustawień u góry okna, a potem Gospodarstwo domowe. Nowa liczba od razu przelicza wszystkie cele.',
    famIntro: 'Wypełnijcie go razem, żeby wszyscy znali plan. Zostaje na tym komputerze, synchronizuje się jak reszta i można go wydrukować.',
    toolsNote: 'Sygnał dźwiękowy to sześć sygnałów na minutę, sygnał alarmowy. Podgłośnij dźwięk. Światło ekranu zamienia cały ekran w białą lampę.' },
  uk: { aboutText: 'Створено на основі аварійного плану для домогосподарства в Ірландії. Застосунок не використовує інтернет і нічого не надсилає ні нам, ні комусь іншому. Ваші дані зберігаються на цьому комп’ютері, у його резервних копіях, якщо ви їх налаштували, і в будь-якому файлі, який ви вирішите надіслати.',
    syncT: 'Синхронізація з телефонами', syncIntro: 'Працює без інтернету. Зміни об’єднуються: їжа, списана чи додана на будь-якому пристрої, рахується один раз, а для дат, цін, цілей і нотаток перемагає найновіша зміна.',
    syncFirst: 'Налаштування цього комп’ютера з телефона: першого разу виберіть «Замінити». Далі – завжди «Об’єднати».',
    qrTitle: 'Відскануйте телефоном', qrHelp: 'На телефоні відкрийте «Налаштування → Сканувати QR-коди». Екран яскравий, відстань близько 20–30 см. Коди повторюються, доки всі не буде зчитано.',
    hhCode: 'Код домогосподарства {c} · цей комп’ютер {d}', inOther: 'Ці дані з іншого домогосподарства. Об’єднання додасть їхні запаси до ваших. Якщо ви налаштовуєте цей комп’ютер, виберіть «Замінити».',
    merge: 'Об’єднати з цим комп’ютером', replace: 'Замінити дані цього комп’ютера', replaceQ: 'Замінити все на цьому комп’ютері отриманими даними?', replaced: 'Дані скопійовано з іншого пристрою',
    medsIntro: 'Ліки кожної людини з дозою з її власної аптечної етикетки, на скільки вистачить запасу, та офіційна інструкція, збережена на цьому комп’ютері.',
    delMedQ: 'Видалити ці ліки та їхні інструкції з цього комп’ютера?', addPdf: 'Додати файл PDF або зображення', leafLocal: 'Інструкції зберігаються лише на цьому комп’ютері (вони завеликі для синхронізації). Збережіть їх на кожному пристрої.',
    noViewer: 'Жоден застосунок на цьому комп’ютері не може відкрити цей файл.',
    wlP2: 'Rezerva допомагає спокійно зібрати добре впорядкований запас їжі, води, ліків і речей для вашого домогосподарства, у власному темпі та в межах місячного бюджету. Усе лишається на цьому комп’ютері.',
    wlChange: 'Натисніть кнопку налаштувань угорі вікна, потім «Домогосподарство». Нове число одразу перераховує всі цілі.',
    famIntro: 'Заповніть разом, щоб усі знали план. Він зберігається на цьому комп’ютері, синхронізується як усе інше, і його можна надрукувати.',
    toolsNote: 'Звуковий сигнал дає шість гудків на хвилину — сигнал лиха. Збільште гучність. Світло екрана перетворює весь екран на білу лампу.' },
  ga: { aboutText: 'Tógtha ó phlean éigeandála do theaghlach in Éirinn. Ní úsáideann an aip an t-idirlíon agus ní sheolann sí aon rud chugainne ná chuig aon duine eile. Fanann do shonraí ar an ríomhaire seo, ina chúltacaí má shocraíonn tú iad, agus in aon chomhad a roghnaíonn tú a sheoladh.',
    syncT: 'Sioncronú le do chuid fón', syncIntro: 'Oibríonn sé gan idirlíon. Cuirtear athruithe le chéile: áirítear bia a baineadh nó a cuireadh leis ar cheachtar gléas uair amháin, agus maidir le dátaí, praghsanna, spriocanna agus nótaí, is é an t-athrú is déanaí a bhuann.',
    syncFirst: 'An ríomhaire seo a shocrú ó fhón: roghnaigh Ionadaigh an chéad uair. Ina dhiaidh sin, roghnaigh Cumaisc i gcónaí.',
    qrTitle: 'Scan le do fhón', qrHelp: 'Ar an bhfón oscail Socruithe → Scan cóid QR. Coinnigh an scáileán seo geal, thart ar 20–30 cm uaidh. Athdhéantar na cóid go dtí go léitear iad go léir.',
    hhCode: 'Cód teaghlaigh {c} · an ríomhaire seo {d}', inOther: 'Is ó theaghlach eile na sonraí seo. Chuirfeadh cumasc a stoc siúd le do stoc féin. Má tá an ríomhaire seo á shocrú agat, roghnaigh Ionadaigh.',
    merge: 'Cumaisc leis an ríomhaire seo', replace: 'Ionadaigh sonraí an ríomhaire seo', replaceQ: 'Gach rud ar an ríomhaire seo a ionadú leis na sonraí a fuarthas?', replaced: 'Cóipeáladh sonraí ón ngléas eile',
    medsIntro: 'Cógais gach duine leis an dáileog óna lipéad cógaslainne féin, cé chomh fada a mhairfidh an soláthar, agus an bhileog oifigiúil sábháilte ar an ríomhaire seo.',
    delMedQ: 'An cógas seo agus a bhileoga ar an ríomhaire seo a scriosadh?', addPdf: 'Cuir comhad PDF nó pictiúr leis', leafLocal: 'Stóráiltear bileoga ar an ríomhaire seo amháin (tá siad rómhór le sioncronú). Sábháil iad ar gach gléas.',
    noViewer: 'Níl aon aip ar an ríomhaire seo atá in ann an comhad seo a oscailt.',
    wlP2: 'Cabhraíonn Rezerva leat cúltaca socair eagraithe de bhia, uisce, cógais agus soláthairtí a bhailiú do do theaghlach, ar do luas féin agus laistigh de bhuiséad míosúil. Fanann gach rud ar an ríomhaire seo.',
    wlChange: 'Cliceáil an cnaipe socruithe ag barr na fuinneoige, ansin Teaghlach. Athríomhann uimhir nua gach sprioc láithreach.',
    famIntro: 'Líonaigí é seo le chéile ionas go mbeidh an plean ar eolas ag cách. Fanann sé ar an ríomhaire seo, sioncronaíonn sé cosúil leis an gcuid eile, agus is féidir é a phriontáil.',
    toolsNote: 'Tugann an fhuaim chomhartha sé shéideadh sa nóiméad, an comhartha anacra. Ardaigh an airde fuaime. Déanann solas scáileáin lampa bán den scáileán ar fad.' }
};
/* Texts the phone and computer apps show outside this page (expiry notifications, the QR scanner). The page saves
   them for the chosen language in the state ("nt"), so the native code needs no translations of its own. */
var NT_STR = {
  en: { nt_chan: 'Supply expiry', nt_chanD: 'Reminders before stored supplies expire', nt_test: 'This is how expiry reminders will look.',
    nt_check: 'check due', nt_expired: 'expired', nt_today: 'expires today', nt_inDays: 'expires in {n} days',
    nt_one: '1 item needs attention', nt_many: '{n} items need attention', nt_expN: ' · {n} expired',
    nt_scanPoint: 'Point the camera at the QR codes on the other phone', nt_scanNot: 'That is not a Rezerva code', nt_scanRead: 'Codes read: {n} / {t}', nt_close: 'Close' },
  ro: { nt_chan: 'Expirarea proviziilor', nt_chanD: 'Mementouri înainte să expire proviziile', nt_test: 'Așa vor arăta mementourile de expirare.',
    nt_check: 'verificare scadentă', nt_expired: 'expirat', nt_today: 'expiră azi', nt_inDays: 'expiră în {n} zile',
    nt_one: '1 articol necesită atenție', nt_many: '{n} articole necesită atenție', nt_expN: ' · {n} expirate',
    nt_scanPoint: 'Îndreptați camera spre codurile QR de pe celălalt telefon', nt_scanNot: 'Acesta nu este un cod Rezerva', nt_scanRead: 'Coduri citite: {n} / {t}', nt_close: 'Închide' },
  pl: { nt_chan: 'Ważność zapasów', nt_chanD: 'Przypomnienia, zanim zapasy stracą ważność', nt_test: 'Tak będą wyglądać przypomnienia o ważności.',
    nt_check: 'czas na kontrolę', nt_expired: 'po terminie', nt_today: 'traci ważność dziś', nt_inDays: 'za {n} dni',
    nt_one: 'Wymaga uwagi: 1', nt_many: 'Wymaga uwagi: {n}', nt_expN: ' · po terminie: {n}',
    nt_scanPoint: 'Skieruj aparat na kody QR na drugim telefonie', nt_scanNot: 'To nie jest kod Rezerva', nt_scanRead: 'Odczytane kody: {n} / {t}', nt_close: 'Zamknij' },
  uk: { nt_chan: 'Терміни придатності запасів', nt_chanD: 'Нагадування, перш ніж мине термін придатності запасів', nt_test: 'Так виглядатимуть нагадування про терміни.',
    nt_check: 'час перевірити', nt_expired: 'прострочено', nt_today: 'спливає сьогодні', nt_inDays: 'через {n} дн.',
    nt_one: 'Потребує уваги: 1', nt_many: 'Потребують уваги: {n}', nt_expN: ' · прострочено: {n}',
    nt_scanPoint: 'Наведіть камеру на QR-коди на іншому телефоні', nt_scanNot: 'Це не код Rezerva', nt_scanRead: 'Зчитано кодів: {n} / {t}', nt_close: 'Закрити' },
  ga: { nt_chan: 'Dátaí éaga soláthairtí', nt_chanD: 'Meabhrúcháin sula dtéann soláthairtí stóráilte as dáta', nt_test: 'Seo mar a bheidh meabhrúcháin dáta éaga.',
    nt_check: 'seiceáil le déanamh', nt_expired: 'as dáta', nt_today: 'ag dul as dáta inniu', nt_inDays: 'as dáta i gceann {n} lá',
    nt_one: 'Tá aird ag teastáil ó 1 mhír', nt_many: 'Tá aird ag teastáil ó {n} mhír', nt_expN: ' · as dáta: {n}',
    nt_scanPoint: 'Dírigh an ceamara ar na cóid QR ar an bhfón eile', nt_scanNot: 'Ní cód Rezerva é sin', nt_scanRead: 'Cóid léite: {n} / {t}', nt_close: 'Dún' }
};
Object.keys(NT_STR).forEach(function (lg) { Object.keys(NT_STR[lg]).forEach(function (k) { T[lg][k] = NT_STR[lg][k]; }); });
var NT_KEYS = Object.keys(NT_STR.en);
/* Adding your own items: suggestions from the grocery catalogue (catalog.js), containers and measuring units. */
var SUG_STR = {
  en: { sugHelp: 'Start typing a name, for example tomato paste, and pick a suggestion to fill in the details.', sugOnList: 'Already on your list', sugNew: 'Suggestions', sugFilled: 'Filled in from the suggestion. Check the phase, container and size.', container: 'Container', sizeL: 'Size', measure: 'Measuring unit', ctOther: 'Other (type your own)', ct_jar: 'jar', ct_bottle: 'bottle', ct_can: 'can', ct_carton: 'carton', ct_pouch: 'pouch', ct_packet: 'packet', ct_bag: 'bag', ct_box: 'box', ct_tub: 'tub', ct_tube: 'tube', ct_sachet: 'sachet', ct_bar: 'bar', ct_roll: 'roll', ct_canister: 'canister', ct_piece: 'piece', mu_g: 'g', mu_kg: 'kg', mu_ml: 'ml', mu_L: 'L', mu_pcs: 'pcs', mu_m: 'm' },
  ro: { sugHelp: 'Începe să scrii un nume, de exemplu pastă de tomate, și alege o sugestie ca să completezi detaliile.', sugOnList: 'Deja pe lista ta', sugNew: 'Sugestii', sugFilled: 'Completat din sugestie. Verifică etapa, ambalajul și mărimea.', container: 'Ambalaj', sizeL: 'Mărime', measure: 'Unitate de măsură', ctOther: 'Altceva (scrie tu)', ct_jar: 'borcan', ct_bottle: 'sticlă', ct_can: 'conservă', ct_carton: 'cutie de carton', ct_pouch: 'plic', ct_packet: 'pachet', ct_bag: 'pungă', ct_box: 'cutie', ct_tub: 'cutie de plastic', ct_tube: 'tub', ct_sachet: 'plicuț', ct_bar: 'baton', ct_roll: 'rolă', ct_canister: 'canistră', ct_piece: 'bucată', mu_g: 'g', mu_kg: 'kg', mu_ml: 'ml', mu_L: 'l', mu_pcs: 'buc.', mu_m: 'm' },
  pl: { sugHelp: 'Zacznij wpisywać nazwę, na przykład koncentrat pomidorowy, i wybierz podpowiedź, aby uzupełnić szczegóły.', sugOnList: 'Już na twojej liście', sugNew: 'Podpowiedzi', sugFilled: 'Uzupełniono z podpowiedzi. Sprawdź etap, opakowanie i rozmiar.', container: 'Opakowanie', sizeL: 'Rozmiar', measure: 'Jednostka miary', ctOther: 'Inne (wpisz własne)', ct_jar: 'słoik', ct_bottle: 'butelka', ct_can: 'puszka', ct_carton: 'karton', ct_pouch: 'saszetka', ct_packet: 'opakowanie', ct_bag: 'torba', ct_box: 'pudełko', ct_tub: 'pojemnik', ct_tube: 'tubka', ct_sachet: 'saszetka (mała)', ct_bar: 'tabliczka', ct_roll: 'rolka', ct_canister: 'kanister', ct_piece: 'sztuka', mu_g: 'g', mu_kg: 'kg', mu_ml: 'ml', mu_L: 'l', mu_pcs: 'szt.', mu_m: 'm' },
  uk: { sugHelp: 'Почніть вводити назву, наприклад томатна паста, і виберіть підказку, щоб заповнити подробиці.', sugOnList: 'Уже у вашому списку', sugNew: 'Підказки', sugFilled: 'Заповнено з підказки. Перевірте етап, упаковку й розмір.', container: 'Упаковка', sizeL: 'Розмір', measure: 'Одиниця виміру', ctOther: 'Інше (введіть своє)', ct_jar: 'банка', ct_bottle: 'пляшка', ct_can: 'бляшанка', ct_carton: 'пакет (картон)', ct_pouch: 'пакетик', ct_packet: 'упаковка', ct_bag: 'мішок', ct_box: 'коробка', ct_tub: 'контейнер', ct_tube: 'тюбик', ct_sachet: 'саше', ct_bar: 'плитка', ct_roll: 'рулон', ct_canister: 'каністра', ct_piece: 'штука', mu_g: 'г', mu_kg: 'кг', mu_ml: 'мл', mu_L: 'л', mu_pcs: 'шт.', mu_m: 'м' },
  ga: { sugHelp: 'Tosaigh ag clóscríobh ainm, mar shampla taos trátaí, agus roghnaigh moladh chun na sonraí a líonadh.', sugOnList: 'Ar do liosta cheana', sugNew: 'Moltaí', sugFilled: 'Líonta ón moladh. Seiceáil an chéim, an coimeádán agus an méid.', container: 'Coimeádán', sizeL: 'Méid', measure: 'Aonad tomhais', ctOther: 'Eile (clóscríobh do cheann féin)', ct_jar: 'próca', ct_bottle: 'buidéal', ct_can: 'stán', ct_carton: 'cartán', ct_pouch: 'póca', ct_packet: 'paicéad', ct_bag: 'mála', ct_box: 'bosca', ct_tub: 'tobán', ct_tube: 'feadán', ct_sachet: 'saicín', ct_bar: 'barra', ct_roll: 'rolla', ct_canister: 'ceanastar', ct_piece: 'píosa', mu_g: 'g', mu_kg: 'kg', mu_ml: 'ml', mu_L: 'L', mu_pcs: 'píosaí', mu_m: 'm' }
};
Object.keys(SUG_STR).forEach(function (lg) { Object.keys(SUG_STR[lg]).forEach(function (k) { T[lg][k] = SUG_STR[lg][k]; }); });
var CT_LIST = ['jar', 'bottle', 'can', 'carton', 'pouch', 'packet', 'bag', 'box', 'tub', 'tube', 'sachet', 'bar', 'roll', 'canister', 'piece'];
var MU_LIST = ['g', 'kg', 'ml', 'L', 'pcs', 'm'];
/* The measuring unit usually printed on each kind of container, suggested when no catalogue item was picked. */
var CT_MU = { jar: 'g', bottle: 'ml', can: 'g', carton: 'ml', pouch: 'g', packet: 'g', bag: 'kg', box: 'g', tub: 'g', tube: 'ml', sachet: 'g', bar: 'g', roll: 'm', canister: 'g', piece: 'pcs' };
var CAT_ORDER = ['water','med','nocook','cook','fuel','san','power','warm','tools','bag','family'];

/* ---------- checking saved and imported data ----------
   Sync files, backups and QR codes can come from anywhere, so every field is checked and rebuilt
   before use: ids must be simple, numbers finite, dates real dates and text plain strings.
   Anything else is dropped. Local-only parts (leaflets, emergency mode, screen state) are kept as-is
   when loading this phone's own data and never taken from imports. */
var ID_RE = /^[A-Za-z0-9_-]{1,40}$/, DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
function vObj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
function vNum(x, d, lo, hi) { x = typeof x === 'number' ? x : typeof x === 'string' && x.trim() !== '' ? +x : NaN; if (!isFinite(x)) return d; if (lo != null && x < lo) x = lo; if (hi != null && x > hi) x = hi; return x; }
function vTs(x) { return vNum(x, 0, 0, 9e15); }
function vTxt(x, max) { return typeof x === 'string' ? x.slice(0, max || 2000) : typeof x === 'number' && isFinite(x) ? String(x) : ''; }
function vDay(x) { return typeof x === 'string' && DAY_RE.test(x) ? x : ''; }
function vMl(x) { if (typeof x === 'string') return x.slice(0, 500); var o = {}; if (vObj(x)) Object.keys(x).forEach(function (k) { if (/^[a-z]{2}$/.test(k) && typeof x[k] === 'string') o[k] = x[k].slice(0, 500); }); return o; }
function vMap(o, keyRe, fn) { var r = {}; if (vObj(o)) Object.keys(o).forEach(function (k) { if (keyRe.test(k)) { var v = fn(o[k], k); if (v !== undefined) r[k] = v; } }); return r; }
function vPair(x, fn) { return Array.isArray(x) && x.length >= 2 ? [fn(x[0]), vTs(x[1])] : undefined; }
var FIELD_V = { exp: vDay, memo: function (v) { return vTxt(v); }, t: function (v) { return v == null ? null : vNum(v, 0, 0, 1e7); }, p: function (v) { return v == null ? null : vNum(v, 0, 0, 1e6); }, k: function (v) { return v == null ? null : vNum(v, 0, 0, 1e6); } };
function vItems(o) {
  return vMap(o, ID_RE, function (x) {
    if (!vObj(x)) return undefined;
    var cnt = function (m) { return vMap(m, ID_RE, function (n) { return vNum(n, undefined, 0, 1e7); }); };
    var f = {}; if (vObj(x.f)) Object.keys(FIELD_V).forEach(function (k) { var p = vPair(x.f[k], FIELD_V[k]); if (p) f[k] = p; });
    return { inc: cnt(x.inc), dec: cnt(x.dec), f: f };
  });
}
function vCustom(a) {
  return (Array.isArray(a) ? a : []).filter(function (c) { return vObj(c) && ID_RE.test(c.id); }).slice(0, 500).map(function (c) {
    var r = { ts: vTs(c.ts), id: c.id, cat: CAT_ORDER.indexOf(c.cat) >= 0 ? c.cat : 'tools', n: vMl(c.n), t: vNum(c.t, 1, 0, 1e7), u: vMl(c.u), p: vNum(c.p, 0, 0, 1e6), k: vNum(c.k, 0, 0, 1e6),
      ph: Math.round(vNum(c.ph, 1, 1, 6)), pr: Math.round(vNum(c.pr, 3, 1, 4)), sh: ['red', 'yellow', 'green'].indexOf(c.sh) >= 0 ? c.sh : 'yellow' };
    ['loc', 'st', 'no', 'va', 'tm'].forEach(function (k) { r[k] = vMl(c[k]); });
    if (CT_LIST.indexOf(c.ct) >= 0) r.ct = c.ct; if (MU_LIST.indexOf(c.mu) >= 0) r.mu = c.mu; if (c.sz != null) r.sz = vNum(c.sz, 0, 0, 1e6);
    if (typeof c.cg === 'string' && /^g\d{2,3}$/.test(c.cg)) r.cg = c.cg;
    if (c.del) r.del = true;
    return r;
  });
}
var MED_FORMS = ['tablet', 'capsule', 'ml', 'dose', 'puff', 'patch', 'sachet', 'other'];
function vMeds(o) {
  return vMap(o, ID_RE, function (m, k) {
    if (!vObj(m)) return undefined;
    var r = { id: k, ts: vTs(m.ts), form: MED_FORMS.indexOf(m.form) >= 0 ? m.form : 'other' };
    ['name', 'strength', 'person', 'dose', 'notes'].forEach(function (f) { r[f] = vTxt(m[f], 1000); });
    if (m.qty != null && m.qty !== '') r.qty = vNum(m.qty, 0, 0, 1e6);
    if (m.perDay != null && m.perDay !== '') r.perDay = vNum(m.perDay, 0, 0, 1e4);
    r.exp = vDay(m.exp); r.qtyAt = vDay(m.qtyAt); r.rx = !!m.rx; if (m.del) r.del = true;
    return r;
  });
}
var FAM_KEYS = ['meetNear', 'meetFar', 'kids', 'eircode', 'mprn', 'gprn', 'gasNo', 'powerNo', 'waterNo', 'stopcock', 'gasvalve', 'fuse', 'others', 'pets', 'notes'];
function vFam(f) {
  var r = { ts: 0 }; if (!vObj(f)) return r;
  r.ts = vTs(f.ts); FAM_KEYS.forEach(function (k) { if (f[k] != null) r[k] = vTxt(f[k], 2000); });
  if (Array.isArray(f.contacts)) r.contacts = f.contacts.filter(vObj).slice(0, 50).map(function (c) { return { n: vTxt(c.n, 200), p: vTxt(c.p, 60), r: vTxt(c.r, 200) }; });
  return r;
}
function vHealth(h) { var r = { ts: 0 }; if (!vObj(h)) return r; r.ts = vTs(h.ts); ['allergies', 'gp', 'pharmacy'].forEach(function (k) { if (h[k] != null) r[k] = vTxt(h[k], 2000); }); return r; }
function vBags(o) {
  return vMap(o, ID_RE, function (b, k) {
    if (!vObj(b)) return undefined;
    var r = { id: k, name: vTxt(b.name, 100), o: vNum(b.o, 0, -1e6, 1e15), ts: vTs(b.ts), have: vMap(b.have, ID_RE, function (v) { return Array.isArray(v) ? [v[0] ? 1 : 0, vTs(v[1])] : v ? [1, vTs(b.ts) || 1] : undefined; }) };
    if (b.nts) r.nts = vTs(b.nts); if (b.del) r.del = true;
    if (b.who === 'a' || b.who === 'o' || b.who === 'c') r.who = b.who;
    if (b.bw != null && isFinite(+b.bw) && +b.bw >= 5 && +b.bw <= 250) r.bw = Math.round(+b.bw);
    if (b.wts) r.wts = vTs(b.wts);
    return r;
  });
}
function vMaint(o) { return vMap(o, ID_RE, function (m) { if (!vObj(m)) return undefined; var r = { ts: vTs(m.ts) }; var d = vDay(m.last); if (d) r.last = d; if (m.off) r.off = true; return r; }); }
function vPlan(o) {
  return vMap(o, /^\d{1,2}:\d{1,3}$/, function (p) {
    if (!vObj(p)) return undefined;
    var r = { done: !!p.done, ts: vTs(p.ts) }; if (p.cost != null) r.cost = vNum(p.cost, 0, 0, 1e6); if (p.added != null) r.added = vNum(p.added, 0, 0, 1e7); var d = vDay(p.at); if (d) r.at = d;
    return r;
  });
}
function vSettings(s, base) {
  var d = base || defaults().settings, r = JSON.parse(JSON.stringify(d)); if (!vObj(s)) return r;
  var int = function (v, def, lo, hi) { return Math.round(vNum(v, def, lo, hi)); };
  r.adults = int(s.adults != null ? s.adults : s.people, d.adults, 1, 100); r.children = int(s.children, d.children, 0, 100); r.babies = int(s.babies, d.babies, 0, 50); r.pets = int(s.pets, d.pets, 0, 50);
  r.days = int(s.days, d.days, 1, 3650); r.rA = snapRation(s.rA != null ? s.rA : s.kcal); r.rC = snapRation(s.rC); r.waterL = vNum(s.waterL, d.waterL, 0.5, 20); r.budget = vNum(s.budget, d.budget, 1, 1e6);
  r.country = typeof s.country === 'string' && COUNTRIES[s.country] ? s.country : 'IE';
  r.planStart = typeof s.planStart === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(s.planStart) ? s.planStart : d.planStart;
  if (vObj(s.remind)) r.remind = { on: s.remind.on !== false, d1: int(s.remind.d1, d.remind.d1, 0, 365), d2: int(s.remind.d2, d.remind.d2, 0, 365), hour: int(s.remind.hour, d.remind.hour, 0, 23) };
  return r;
}
/** Rebuilds a state object from untrusted input. local=true keeps this phone's local-only parts. */
function sanitizeState(o, local) {
  var d = defaults(), r = {};
  r.v = 2; r.dev = typeof o.dev === 'string' && ID_RE.test(o.dev) ? o.dev : d.dev; r.hh = typeof o.hh === 'string' && ID_RE.test(o.hh) ? o.hh : (o.hh === '' ? '' : d.hh);
  r.items = vItems(o.items); r.custom = vCustom(o.custom); r.hid = vMap(o.hid, ID_RE, function (x) { return vPair(x, function (v) { return !!v; }); });
  r.plan = vPlan(o.plan); r.meds = vMeds(o.meds); r.health = vHealth(o.health); r.fam = vFam(o.fam); r.bags = vBags(o.bags); r.maint = vMaint(o.maint);
  r.settings = vSettings(o.settings); r.setTs = vTs(o.setTs); r.lastSync = vTs(o.lastSync); r.at = vTs(o.at);
  if (o.v1) r.v1 = true; if (o.kind === 'sync') r.kind = 'sync';
  r.lang = langOk(o.lang) ? o.lang : d.lang;
  if (local) {
    r.leaf = vMap(o.leaf, ID_RE, function (a) { return Array.isArray(a) ? a.filter(function (x) { return vObj(x) && /^[A-Za-z0-9._-]{1,120}$/.test(x.f || '') && !/\.\./.test(x.f); }).map(function (x) { return { f: x.f, m: /^[a-z]+\/[a-z0-9.+-]+$/.test(x.m || '') ? x.m : 'application/octet-stream', n: vTxt(x.n, 200) }; }) : undefined; });
    var scenIds = ((window.PREP && window.PREP.en && window.PREP.en.scen) || []).map(function (s) { return s.id; });
    r.scen = vMap(o.scen, ID_RE, function (m) { return vMap(m, /^\d{1,2}\.\d{1,3}$/, function (v) { return v ? 1 : undefined; }); });
    if (vObj(o.em)) r.em = { on: !!o.em.on, type: scenIds.indexOf(o.em.type) >= 0 ? o.em.type : 'power', start: vTs(o.em.start), out: vTs(o.em.out), dim: o.em.dim !== false };
    r.ui = vObj(o.ui) ? o.ui : d.ui; r.inst = typeof o.inst === 'string' ? o.inst.slice(0, 80) : undefined;
    if (o.settings && vObj(o.settings.remind)) r.settings.remind = vSettings({ remind: o.settings.remind }).remind;
  } else { r.leaf = {}; r.ui = d.ui; }
  return r;
}
/* ---------- state ---------- */
function ym(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
function defaults() {
  return { v: 2, dev: rid(), hh: rid() + rid(), hid: {}, setTs: 0, lastSync: 0, lang: (function () { var l = (navigator.language || 'en').toLowerCase().slice(0, 2); l = { no: 'nb', nn: 'nb' }[l] || l; return langOk(l) ? l : 'en'; })(),
    settings: { adults: 2, children: 2, babies: 0, pets: 1, rA: 1500, rC: 1500, days: 60, waterL: 2, budget: 100, country: guessCountry(), planStart: ym(new Date()), remind: { on: true, d1: 30, d2: 7, hour: 9 } },
    items: {}, custom: [], plan: {}, meds: {}, health: {}, leaf: {}, fam: {}, bags: {}, maint: {}, scen: {}, ui: { tab: 'home', filter: 'all', sort: 'cat', month: 0, rk: 0, serv: 1, nocook: false } };
}
var FIRST_RUN = false;
/* Languages. English, Irish, Romanian, Polish and Ukrainian are built in; every other language is a pack in
   lang/<code>.js (built by tools/build_lang.py from docs/i18n, docs/content and docs/manual) that loads only when it
   is chosen. boot.js loads the saved language's pack before this file runs. */
var LANGS = [['en', 'English'], ['ga', 'Gaeilge'], ['cs', 'Čeština'], ['cy', 'Cymraeg'], ['da', 'Dansk'], ['de', 'Deutsch'], ['et', 'Eesti'], ['es', 'Español'], ['fr', 'Français'], ['gd', 'Gàidhlig'], ['hr', 'Hrvatski'], ['it', 'Italiano'], ['lv', 'Latviešu'], ['lt', 'Lietuvių'], ['hu', 'Magyar'], ['nl', 'Nederlands'], ['nb', 'Norsk bokmål'], ['pl', 'Polski'], ['pt', 'Português (Brasil)'], ['ro', 'Română'], ['sq', 'Shqip'], ['sk', 'Slovenčina'], ['sl', 'Slovenščina'], ['fi', 'Suomi'], ['sv', 'Svenska'], ['tr', 'Türkçe'], ['el', 'Ελληνικά'], ['bg', 'Български'], ['ru', 'Русский'], ['sr', 'Српски'], ['uk', 'Українська']];
var BUILTIN = { en: 1, ga: 1, ro: 1, pl: 1, uk: 1 };
var LANG_CODES = LANGS.map(function (l) { return l[0]; });
var LOCALES = { en: 'en-IE', ga: 'ga-IE', ro: 'ro-RO', pl: 'pl-PL', uk: 'uk-UA' };
/* Per-language extras: the short code on the language button, units, and month names where a phone's date library
   may not have them (Irish, and every pack, so dates read the same on every phone). */
var META = { en: { short: 'EN' }, ga: { short: 'GA' }, ro: { short: 'RO' }, pl: { short: 'PL' }, uk: { short: 'УКР', L: ' л', kcal: 'ккал' } };
function loc() { return LOCALES[S.lang] || 'en-IE'; }
function meta() { return META[S.lang] || META.en; }
function uL() { return meta().L || ' L'; }
function uK() { return meta().kcal || 'kcal'; }
function langOk(c) { return LANG_CODES.indexOf(c) >= 0; }
function hasLang(c) { return !!(BUILTIN[c] || (T[c] && META[c])); }
/** Adds a language pack (window.RZ_PACKS[code]) to the texts, items, recipes, skills and manual. */
function applyPack(p) {
  if (!p || !p.code || !langOk(p.code) || BUILTIN[p.code] || hasLang(p.code)) return;
  var c = p.code;
  T[c] = p.ui || {}; WIN_STR[c] = p.win || {}; LOCALES[c] = p.meta.locale; META[c] = p.meta;
  Object.keys(p.why || {}).forEach(function (id) { if (WHY_ITEM[id]) WHY_ITEM[id][c] = p.why[id]; });
  var tx = p.text || {};
  (function walk(o) {
    if (Array.isArray(o)) { o.forEach(walk); return; }
    if (!o || typeof o !== 'object') return;
    if (typeof o.en === 'string' && typeof o.ro === 'string') { if (tx[o.en] != null) o[c] = tx[o.en]; return; }
    Object.keys(o).forEach(function (k) { walk(o[k]); });
  })([D, window.PLAN_RECIPES || [], window.PLAN_CATALOG || []]);
  if (p.prep) { window.PREP = window.PREP || {}; window.PREP[c] = p.prep; }
  if (p.manual) { window.MANUAL = window.MANUAL || {}; window.MANUAL[c] = p.manual; }
}
Object.keys(window.RZ_PACKS || {}).forEach(function (c) { applyPack(window.RZ_PACKS[c]); });
/** Makes sure a language is ready, loading its pack first if needed; calls back with the language to use. */
function loadLang(c, cb) {
  if (!langOk(c)) return cb('en');
  if (hasLang(c)) return cb(c);
  var sc = document.createElement('script');
  sc.src = 'lang/' + c + '.js';
  sc.onload = function () { applyPack((window.RZ_PACKS || {})[c]); cb(hasLang(c) ? c : 'en'); };
  sc.onerror = function () { cb('en'); };
  document.head.appendChild(sc);
}
/** Switches the language (loading its pack if needed) and redraws, keeping an open item sheet open. */
function setLang(c) {
  loadLang(c, function (l) {
    S.lang = l; save(); rememberLang();
    if ($layer.innerHTML && openId) { var id = openId; render(); itemSheet(id); } else render();
  });
}
// boot.js reads this copy to load the right pack before the page starts (reading it from the saved data is slower).
function rememberLang() { try { localStorage.setItem('rz_lang', S.lang); } catch (e) {} }

/* ---------- country ----------
   countries.js holds each country's emergency and utility numbers, currency and the generic wording that stands in
   for an Irish service where a country has no single national line. Ireland is the reference: with IE nothing in
   the texts changes. Money is kept in euro and shown in the household's currency. */
var COUNTRIES = window.RZ_COUNTRIES || { IE: { cur: 'EUR', em: '112 / 999' } };
var CTEXT = window.RZ_CTEXT || { en: {} };
var LANG_COUNTRY = { ga: 'IE', cy: 'GB', gd: 'GB', cs: 'CZ', da: 'DK', de: 'DE', et: 'EE', es: 'ES', fr: 'FR', hr: 'HR', it: 'IT', lv: 'LV', lt: 'LT', hu: 'HU', nl: 'NL', nb: 'NO', pl: 'PL', pt: 'PT', ro: 'RO', sq: 'AL', sk: 'SK', sl: 'SI', fi: 'FI', sv: 'SE', tr: 'TR', el: 'GR', bg: 'BG', sr: 'RS', uk: 'UA' };
/** First guess for a new household: the phone's region, else the country of its language, else Ireland. */
function guessCountry() {
  var m = String(navigator.language || '').match(/[-_]([A-Za-z]{2})\b/), c = m ? m[1].toUpperCase() : '';
  if (c === 'UK') c = 'GB';
  if (COUNTRIES[c]) return c;
  var l = String(navigator.language || '').toLowerCase().slice(0, 2);
  return LANG_COUNTRY[{ no: 'nb', nn: 'nb' }[l] || l] || 'IE';
}
function ctyCode() { var c = typeof S !== 'undefined' && S && S.settings ? S.settings.country : 'IE'; return COUNTRIES[c] ? c : 'IE'; }
function cty() { return COUNTRIES[ctyCode()]; }
/** Country wording in the current language (English if missing). */
function ctx(k, vars) {
  var l = typeof S !== 'undefined' && S ? S.lang : 'en', s = (CTEXT[l] || {})[k];
  if (s == null) s = (CTEXT.en || {})[k] || k;
  if (vars) Object.keys(vars).forEach(function (v) { s = s.split('{' + v + '}').join(vars[v]); });
  return s;
}
/** The country's name in the current language. */
function ctyName(c) {
  try { var n = new Intl.DisplayNames([loc(), 'en'], { type: 'region' }).of(c); if (n && n !== c) return n; } catch (e) {}
  return { IE: 'Ireland', GB: 'United Kingdom' }[c] || c;
}
/** Price level here against Ireland, where the app's prices come from (food price levels, EU-27 = 100). */
function plRatio() { var c = cty(), ie = COUNTRIES.IE.pl || 116; return c.pl ? c.pl / ie : 1; }
/** Units of the household's currency for one euro of Irish prices: the exchange rate times the price level. */
function fx() { var c = cty(); return (c.cur === 'EUR' ? 1 : c.fx || 1) * plRatio(); }
/** An amount kept in euro, in the household's currency, rounded to cents (as typed into a field). */
function toCur(v) { v = Number(v || 0); return fx() === 1 ? v : Math.round(v * fx() * 100) / 100; }
/** A typed amount in the household's currency, back to euro. */
function fromCur(v) { return fx() === 1 ? v : v / fx(); }
var SYM_CACHE = {};
function curSym() {
  var c = cty().cur, k = c + loc(); if (c === 'EUR') return '€';
  if (SYM_CACHE[k]) return SYM_CACHE[k];
  var sym = c;
  try { (new Intl.NumberFormat(loc(), { style: 'currency', currency: c, currencyDisplay: 'narrowSymbol' })).formatToParts(1).forEach(function (p) { if (p.type === 'currency') sym = p.value; }); } catch (e) {}
  return (SYM_CACHE[k] = sym);
}
/* Short codes the texts insert are marked with an invisible separator so linkTel() makes them tappable, without
   turning every "100" or "113" in a text into a phone link. */
var TEL_MARK = '⁣';
function famNo(k) { var f = typeof S !== 'undefined' && S && S.fam || {}; return String(f[k] || '').trim().slice(0, 30); }
/* Irish names and numbers, each with any case ending a language attached to it (Hungarian -nek, Turkish 'e,
   Finnish -ille, Estonian -ile, -d). An ending stays on a real name and goes with a generic phrase, which is written
   in the case these sentences need. */
var IE_TOK = function (t) { return new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + "((?:[-'’]|(?=[a-zäöüõıiı]))[a-zäöüõıçğşéáíóúőű]+)?", 'g'); };
var CTY_SFX = { hu: { 'powerG-nek': 'áramhálózat üzemeltetőjének' }, tr: { "powerG'ü": 'elektrik dağıtım şirketinizi' } };
/* "on 1800 372 999" when the country has no national power line and none is saved: the words that carry a number. */
var NUM_PREP = '(?:\\s(?:on|на|na|ar|på|unter|στο|al|en el|numbril|numeroon|au|air|op|pod|no|la|по номеру|за номером|në))?:?\\s\\**';
/* [verb that takes the phrase as written, the phrase after any other word] */
var POW_DAT = { hr: [/^nazovite$/i, 'vašem distributeru struje'], sr: [/^позовите$/i, 'дистрибутеру струје'], sl: [/^pokličite$/i, 'distributerju elektrike'],
  sq: [/^telefononi$/i, 'operatori i rrjetit elektrik'], ga: [/^ar$/i, 'd’oibreoir do líonra leictreachais'], gd: [/^fònaibh$/i, 'ghnìomhaiche an lìonra dealain agaibh'] };
/** Swaps the Irish numbers and services in a text for the household's country. Ireland: unchanged. */
function ctyText(s, prep) {
  if (typeof s !== 'string' || ctyCode() === 'IE' || !/112|1800 |Gas Networks Ireland|ESB Networks|Uisce Éireann|powercheck\.ie|water\.ie|Gard|Met Éireann|RTÉ|gov\.ie/.test(s)) return s;
  var c = cty(), m = TEL_MARK, l = S.lang, nums = [c.em, c.police, c.amb, c.fire].join(' ');
  var gas = c.gas || famNo('gasNo'), power = c.power || famNo('powerNo'), water = c.water || famNo('waterNo');
  var name = function (co, key) { return function (x, sfx) { return co ? co + (sfx || '') : (CTY_SFX[l] || {})[key + (sfx || '')] || ctx(key); }; };
  var gasName = name(c.gasCo, gas ? 'gasG' : 'em'), powName = name(c.powerCo, 'powerG');
  // 112 or 999: only where 999 is a number there (UK, Ireland, the Polish ambulance)
  if (!/\b999\b/.test(nums)) s = s.replace(/112(-[^\s*]+)?((?: [^\s\d*]+){1,2}) 999(-[^\s.,;:)*]+)?/g, '112$1').replace(/112 \/ 999/g, '112');
  if (ctyCode() === 'GB') s = s.replace(/112 \/ 999/g, '999 / 112');
  // Greek, Italian and Portuguese put an article before the company; a generic phrase brings its own.
  if (!c.gasCo) s = s.replace(/(την|para a) Gas Networks Ireland/g, function (x, a) { return (a === 'para a' ? 'para ' : '') + gasName(); });
  if (!c.powerCo) s = s.replace(/(στην|την|para a|avise a|à|\ba) ESB Networks/g, function (x, a) {
    var g = powName();
    if (l === 'el') return a === 'στην' ? 'σ' + g : a === 'την' ? g : x.replace('ESB Networks', g);
    if (l === 'pt') return a === 'à' ? 'a' + g : a === 'para a' ? 'para ' + g : a === 'avise a' ? 'avise ' + g : 'a ' + g;
    if (l === 'it' && a === 'a') return 'al ' + g.replace(/^il /, '');
    return x.replace('ESB Networks', g);
  });
  // Where the verb before the operator takes another case ("report to" vs "call").
  if (!c.powerCo && POW_DAT[l]) s = s.replace(/(\S+) ESB Networks/g, function (x, w) { return (l === 'ga' && w === 'do' ? '' : w + ' ') + (POW_DAT[l][0].test(w) ? ctx('powerG') : POW_DAT[l][1]); });
  // gas: the national line, the household's saved number, or 112
  s = s.replace(IE_TOK('1800 20 50 50'), function (x, sfx) { return (gas ? m + gas : '112') + (sfx || ''); }).replace(IE_TOK('Gas Networks Ireland'), gasName);
  // power: without a number the "on <number>" goes and the sentence ends at the operator
  if (power) s = s.replace(IE_TOK('1800 372 999'), function (x, sfx) { return m + power + (sfx || ''); });
  else s = s.replace(new RegExp(NUM_PREP + '1800 372 999\\**(?:\\s+numaras\\S+)?', 'g'), '');
  s = s.replace(IE_TOK('ESB Networks'), powName);
  // water: the line naming the Irish utility, then any other mention of its number
  s = s.replace(/Uisce Éireann ?: \**1800 278 278\**\.?/g, function () { return water ? ctx('waterSup') + ': **' + m + water + '**.' : ctx('waterLine'); });
  if (!water && l === 'hu') s = s.split('az 1800 278 278-at').join(ctx('onBill'));
  s = s.replace(IE_TOK('1800 278 278'), function (x, sfx) { return water ? m + water + (sfx || '') : ctx('onBill'); }).replace(IE_TOK('Uisce Éireann'), function (x, sfx) { return c.waterCo ? c.waterCo + (sfx || '') : ctx('waterG'); });
  // websites
  if (!c.powerWeb && l === 'hu') s = s.split('a powercheck.ie oldalt').join(ctx('webP'));
  if (!c.waterWeb) {
    if (l === 'hu') s = s.split('a water.ie oldalon').join(ctx('webW'));
    if (l === 'fi') s = s.split('osoitteesta water.ie').join(ctx('webW'));
    if (l === 'et') s = s.split('aadressilt water.ie').join(ctx('webW'));
    if (l === 'it') s = s.split('su water.ie').join('sul ' + ctx('webW').replace(/^il /, ''));
  }
  s = s.replace(IE_TOK('powercheck.ie'), name(c.powerWeb, 'webP')).replace(IE_TOK('water.ie'), name(c.waterWeb, 'webW'));
  if (prep) s = s.replace(/Garda-s\b|Gardaí|Garda|Gardy|Garde\b/g, ctx('policeW'));
  s = s.replace(IE_TOK('Met Éireann'), name(c.wx, 'webW')).replace(IE_TOK('RTÉ'), name(c.radio, 'webW')).replace(IE_TOK('gov.ie'), name(c.gov, 'webW'));
  // A generic phrase that now starts a sentence or list item starts with a capital.
  ['em', 'gasG', 'powerG', 'waterG', 'onBill', 'webP', 'webW'].forEach(function (k) {
    var g = ctx(k); if (!g) return;
    s = s.split('\n').map(function (ln) { return ln.replace(/^(\s*(?:[-•]\s+|\d+\.\s+)?)/, function (pre) { return ln.slice(pre.length, pre.length + g.length) === g ? pre + '\u0000' : pre; }); })
      .join('\n').split('\u0000' + g).join(g.charAt(0).toUpperCase() + g.slice(1));
    s = s.split('. ' + g).join('. ' + g.charAt(0).toUpperCase() + g.slice(1));
  });
  return s;
}
/** A deep copy of skills/manual content with every text passed through ctyText. The source list (PREP_SRC) is left as it is. */
function ctyDeep(o, prep) {
  if (typeof o === 'string') return ctyText(o, prep);
  if (Array.isArray(o)) return o.map(function (x) { return ctyDeep(x, prep); });
  if (o && typeof o === 'object') { var r = {}; Object.keys(o).forEach(function (k) { r[k] = ctyDeep(o[k], prep); }); return r; }
  return o;
}
/* Lines of the skills and manual that only hold for Ireland: [card or section id, words in the English line, country
   wording]. The line with the same position in the current language is swapped (its list marker kept). */
var ALT_PREP = [['fire-tinder', 'Ireland is damp', 'altTinder'], ['fire-lens', 'not reliable in Ireland', 'altLens'], ['aid-first', 'Irish Red Cross', 'altCourse'],
  ['aid-first', 'Give your Eircode', 'altAddr'], ['home-power', 'Your MPRN', 'altFuse'], ['home-eircode', 'Eircode', 'altAddrB'], ['nav-map', 'Ordnance Survey', 'altMap'],
  ['nav-natural', 'due south at about', 'altSun'], ['nav-natural', 'Satellite dishes in Ireland', 'altDish']];
var ALT_MAN = [['settings', 'official planning minimum in Ireland', 'altManWater'], ['meds', 'Getting the official leaflet', 'altManLeaf'], ['faq', 'planning estimates from Irish shops', 'altManPrices']];
var LINE_PRE = /^(\s*(?:[-•]|\d+\.)\s+)?(\*\*[^*]+\*\*:?\s*)?/;
function altLine(enB, b, words, text, keepLabel) {
  var en = enB.split('\n'), ls = b.split('\n'), i = -1;
  en.forEach(function (l, j) { if (i < 0 && l.indexOf(words) >= 0) i = j; });
  if (i < 0 || i >= ls.length) return b;
  var m = ls[i].match(LINE_PRE) || [];
  ls[i] = (m[1] || '') + (keepLabel && m[2] ? m[2] : '') + text;
  return ls.join('\n');
}
/** The skills, checklists and manual for the household's country: Irish numbers, services and Ireland-only lines swapped. */
function ctyContent(kind, base) {
  var c = cty(), r = ctyDeep(base, kind === 'prep');
  if (kind === 'prep') {
    var en = (window.PREP || {}).en || { skills: [] }, enCard = {};
    en.skills.forEach(function (sk) { sk.cards.forEach(function (cd) { enCard[cd.id] = cd; }); });
    r.skills.forEach(function (sk) { sk.cards.forEach(function (cd) {
      ALT_PREP.forEach(function (a) {
        if (a[0] !== cd.id || !enCard[cd.id]) return;
        var t = a[2] === 'altSun' ? ctx(c.noon && c.noon[1] ? 'altSun' : 'altSun1', { w: c.noon[0], s: c.noon[1], city: c.city }) : ctx(a[2]);
        cd.b = altLine(enCard[cd.id].b, cd.b, a[1], t);
        if (a[2] === 'altAddrB') cd.t = ctx('altAddrT');
      });
    }); });
  } else {
    var enM = {}; (((window.MANUAL || {}).en) || []).forEach(function (x) { enM[x.id] = x; });
    r.forEach(function (sec) {
      ALT_MAN.forEach(function (a) { if (a[0] === sec.id && enM[sec.id]) sec.b = altLine(enM[sec.id].b, sec.b, a[1], ctx(a[2], { reg: c.med + ' (' + c.medUrl + ')' }), true); });
      sec.b = sec.b.replace(/Eircode.{1,14}?MPRN.{1,14}?GPRN/g, ctx('altManIds'));
    });
  }
  return r;
}
var CTY_CACHE = {};
function ctyCached(kind, base, prep) {
  if (ctyCode() === 'IE') return base;
  var key = kind + '|' + S.lang + '|' + ctyCode() + '|' + famNo('gasNo') + '|' + famNo('powerNo') + '|' + famNo('waterNo');
  if (!CTY_CACHE[key]) { if (Object.keys(CTY_CACHE).length > 8) CTY_CACHE = {}; CTY_CACHE[key] = ctyContent(kind, base); }
  return CTY_CACHE[key];
}
var S = load();
// Each installation has its own id that is never backed up. If the saved data came from another
// installation (restored from a phone backup), this phone gets a new sync id so counters stay separate.
(function () {
  var inst = null; try { inst = NB && NB.installId ? NB.installId() : null; } catch (e) {}
  if (inst && S.inst !== inst) { if (S.inst) S.dev = rid(); S.inst = inst; }
})();
function load() {
  var raw = null, failed = false;
  try { raw = NB ? NB.load() : localStorage.getItem(STORE_KEY); } catch (e) { raw = null; failed = true; }
  if (raw === '\u0000READ_ERROR') { raw = null; failed = true; }
  var s = defaults();
  FIRST_RUN = !raw && !failed;
  if (raw) {
    try { var o = JSON.parse(raw); if (!vObj(o)) throw new Error('bad'); if (vObj(o.settings) && o.settings.country == null) o.settings.country = 'IE'; s = merge(s, o); if (o.v !== 2) migrateV1(s, o); s = sanitizeState(s, true); }
    catch (e) { failed = true; s = defaults(); }
  }
  // Saved data exists but couldn't be read: don't save over it until the user decides.
  if (failed) s._readFail = true;
  return s;
}
function merge(base, o) {
  if (!o || typeof o !== 'object') return base;
  ['lang', 'items', 'custom', 'plan', 'meds', 'health', 'leaf', 'fam', 'bags', 'maint', 'scen', 'em', 'inst', 'dev', 'hh', 'hid', 'setTs', 'lastSync'].forEach(function (k) { if (o[k] !== undefined) base[k] = o[k]; });
  if (o.settings) { Object.keys(o.settings).forEach(function (k) { if (k !== 'remind') base.settings[k] = o.settings[k]; });
    if (o.settings.remind) Object.keys(o.settings.remind).forEach(function (k) { base.settings.remind[k] = o.settings.remind[k]; }); }
  if (o.ui) Object.keys(o.ui).forEach(function (k) { base.ui[k] = o.ui[k]; });
  var st = base.settings;   // migrate settings from the first version
  if (st.people != null) { st.adults = st.people; delete st.people; }
  if (st.kcal != null) { st.rA = snapRation(st.kcal); delete st.kcal; }
  st.rA = snapRation(st.rA); st.rC = snapRation(st.rC);
  return base;
}
function snapRation(k) { k = +k || 2000; return RATIONS.reduce(function (a, b) { return Math.abs(b - k) < Math.abs(a - k) ? b : a; }); }
function rid() { return Math.random().toString(36).slice(2, 8); }
function now() { return Date.now(); }
/* Version 1 stored absolute quantities. Version 2 stores, per item, additions and removals per phone
   (so two phones can merge without losing either one's changes) and timestamped edits for other fields. */
function migrateV1(s, o) {
  var old = o.items || {}, items = {};
  Object.keys(old).forEach(function (id) {
    var x = old[id] || {}, r = { inc: {}, dec: {}, f: {} };
    if (x.cur > 0) r.inc[s.dev] = x.cur;
    ['exp', 't', 'p', 'k', 'memo'].forEach(function (k) { if (x[k] != null && x[k] !== '') r.f[k] = [x[k], 1]; });
    items[id] = r;
  });
  s.items = items; s.hid = {};
  (o.hidden || []).forEach(function (id) { s.hid[id] = [true, 1]; });
  s.custom = (s.custom || []).map(function (c) { c.ts = c.ts || 1; return c; });
  Object.keys(s.plan || {}).forEach(function (k) { s.plan[k].ts = s.plan[k].ts || 1; });
  s.setTs = 1; s.v = 2;
}
var saveTimer = null;
function save(now) {
  clearTimeout(saveTimer);
  var go = function () {
    if (S._readFail) return;
    try {
    S.remindList = allItems().filter(function (it) { return it.exp && it.cur > 0; })
      .map(function (it) { return { id: it.id, name: L(it.n), exp: it.exp }; });
    medList().forEach(function (m) {
      var nm = m.name + (m.strength ? ' ' + m.strength : '') + (m.person ? ' (' + m.person + ')' : '');
      if (m.exp && num(m.qty) > 0) S.remindList.push({ id: 'm' + m.id, name: nm, exp: m.exp });
      var ro = medRunOut(m); if (ro) S.remindList.push({ id: 'r' + m.id, name: nm + ' · ' + tr('runOutNote'), exp: ro });
    });
    P().maint.forEach(function (x) { var r = maintRec(x.id), nx = maintNext(x); if (nx && !r.off) S.remindList.push({ id: 't' + x.id, name: x.t, exp: nx, kind: 'task' }); });
    if (S.em && S.em.on) S.remindList = [];
    } catch (e) { S.remindList = []; }
    S.nt = {}; NT_KEYS.forEach(function (k) { S.nt[k.slice(3)] = tr(k); });
    var json = JSON.stringify(S);
    try { if (NB) NB.save(json); else localStorage.setItem(STORE_KEY, json); }
    catch (e) { toast(tr('saveFailX')); }
  };
  if (now) go(); else saveTimer = setTimeout(go, 250);
}
window.addEventListener('pagehide', function () { save(true); });
document.addEventListener('visibilitychange', function () { if (document.hidden) save(true); });

/* ---------- helpers ---------- */
function L(o) {
  if (o == null) return ''; if (typeof o === 'string') return o;
  if (TX_ALT[o.en] && ctyCode() !== 'IE') return ctx(TX_ALT[o.en]);
  return o[S.lang] || o.en || '';
}
/* Item notes that only hold for Ireland, and the country wording used elsewhere. */
var TX_ALT = { 'Irish winter output can be low': 'txSolar1', 'Size around actual loads; winter solar output in Ireland may be low.': 'txSolar2' };
function tr(k, vars) { if (k.slice(0, 2) === 'c.') return ctx(k.slice(2), vars); if (k === 'helpWater' && ctyCode() !== 'IE') return ctx('uiHelpWater'); var s = trRaw(k, vars); if (s.indexOf('€') >= 0 && cty().cur !== 'EUR') s = s.split('€').join(curSym()); return ctyText(s); }
function trRaw(k, vars) { var s = WIN_ON ? (WIN_STR[S.lang] || {})[k] : null; if (s == null) s = (T[S.lang] || {})[k]; if (s == null) s = T.en[k] || k; if (vars) Object.keys(vars).forEach(function (v) { s = s.split('{' + v + '}').join(vars[v]); }); return s; }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function nfmt(n, d) { return Number(n || 0).toLocaleString(loc(), { maximumFractionDigits: d == null ? 1 : d }); }
function eur(n, d) {
  var c = cty(), v = Number(n || 0) * fx(), o = { minimumFractionDigits: d == null ? 0 : d, maximumFractionDigits: d == null ? 0 : d };
  if (c.cur === 'EUR') return '€' + v.toLocaleString(loc(), o);
  try { o.style = 'currency'; o.currency = c.cur; o.currencyDisplay = 'narrowSymbol'; return v.toLocaleString(loc(), o); } catch (e) { return v.toLocaleString(loc(), { minimumFractionDigits: o.minimumFractionDigits, maximumFractionDigits: o.maximumFractionDigits }) + ' ' + c.cur; }
}
function num(v, f) { var n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : (f == null ? 0 : f); }
function round(n) { return Math.round(n * 1000) / 1000; }
function today0() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
function daysTo(iso) { if (!iso) return null; var p = iso.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2]); return Math.round((d - today0()) / 86400000); }
var GA_M = ['Eanáir', 'Feabhra', 'Márta', 'Aibreán', 'Bealtaine', 'Meitheamh', 'Iúil', 'Lúnasa', 'Meán Fómhair', 'Deireadh Fómhair', 'Samhain', 'Nollaig'];
var GA_S = ['Ean', 'Feabh', 'Márta', 'Aib', 'Beal', 'Meith', 'Iúil', 'Lún', 'MFómh', 'DFómh', 'Samh', 'Noll'];
/* Irish month names are written out here because some phones' date libraries have no Irish names. */
META.ga.months = GA_M; META.ga.monthsShort = GA_S;
function mNames() { var m = meta(); return m.months && m.monthsShort ? m : null; }
function dShort(d, time) {
  var mn = mNames();
  if (mn) return d.getDate() + ' ' + mn.monthsShort[d.getMonth()] + (time ? ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') : '');
  return d.toLocaleString(loc(), time ? { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' } : { day: 'numeric', month: 'short' });
}
function fmtDate(iso) { if (!iso) return ''; var p = iso.split('-'), mn = mNames(); if (mn) return (+p[2]) + ' ' + mn.monthsShort[+p[1] - 1] + ' ' + p[0]; return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString(loc(), { day: 'numeric', month: 'short', year: 'numeric' }); }
function monthLabel(i, long) { var p = S.settings.planStart.split('-'); var d = new Date(+p[0], +p[1] - 1 + i, 1), mn = mNames(); if (mn) return long ? mn.months[d.getMonth()] + ' ' + d.getFullYear() : mn.monthsShort[d.getMonth()]; return d.toLocaleDateString(loc(), long ? { month: 'long', year: 'numeric' } : { month: 'short' }); }
function currentMonthIndex() { var p = S.settings.planStart.split('-'); var n = new Date(); return (n.getFullYear() - +p[0]) * 12 + (n.getMonth() - (+p[1] - 1)); }
var BASE = {}; D.items.forEach(function (it) { BASE[it.id] = it; });
function nPeople() { return S.settings.adults + S.settings.children; }
function kcalPerDay() { var s = S.settings; return s.adults * s.rA + s.children * s.rC; }
/* Base list = 5 adults × 2000 kcal × 3 L × 180 days. The phase 1 no-cook food ('nc') is sized for
   14 days (5 adults × 2000 kcal), so it follows the people and rations but not a longer plan.
   Sealed bottled water ('sealed') is a 4-day reserve: it follows people and litres a day, not plan length. */
function factors() {
  var s = S.settings, P = nPeople();
  return { food: kcalPerDay() * s.days / (10000 * 180), nc: kcalPerDay() * Math.min(s.days, 14) / (10000 * 14), sealed: P * s.waterL * Math.min(s.days, 4) / (15 * 4), water: P * s.waterL * s.days / (15 * 180), pd: P * s.days / 900, pp: P / 5, store: P * s.waterL / 15, fix: 1,
    baby: (s.babies || 0) * s.days / 180, pet: (s.pets || 0) * s.days / 180, pb: s.babies || 0, pt: s.pets || 0 };
}
var FAC = null;
function scaledTarget(b) { return scaleQty(b, b.t); }
/* A base-list quantity (5 adults, 180 days) scaled to this household, rounded the way targets are. */
function scaleQty(b, q) {
  var f = (FAC || factors())[b.sc || 'fix']; if (f == null) f = 1;
  var x = q * f;
  if (b.u && (b.u.en === 'kg' || b.u.en === 'litre')) return Math.ceil(x * 10 - 1e-6) / 10;
  if (x <= 0) return 0;
  return Math.max(1, Math.ceil(x - 1e-6));
}
function getItem(id) {
  var b = BASE[id] || customs().filter(function (c) { return c.id === id; })[0]; if (!b) return null;
  var o = S.items[id], ft = fval(o, 't'), fp = fval(o, 'p'), fk = fval(o, 'k');
  return { id: id, base: b, custom: !BASE[id], cat: b.cat, n: b.n, u: !BASE[id] && b.ct ? unitLabel(b) : b.u, ph: b.ph, pr: b.pr, sh: b.sh, loc: b.loc, st: b.st, no: b.no, va: b.va, tm: b.tm,
    auto: scaledTarget(b), own: ft != null, t: ft != null ? ft : scaledTarget(b), p: fp != null ? fp : b.p, k: fk != null ? fk : b.k,
    cur: Math.max(0, rawCur(id)), exp: fval(o, 'exp') || '', memo: fval(o, 'memo') || '' };
}
function allItems() {
  FAC = factors();
  var ids = D.items.filter(function (i) { return !i.need || (S.settings[i.need] || 0) > 0; }).map(function (i) { return i.id; }).filter(function (id) { return !isHidden(id); }).concat(customs().map(function (c) { return c.id; }));
  return ids.map(getItem).filter(Boolean);
}
/* Every item in the plan: also those not needed for this household (no baby or pet) and those hidden. */
function everyItems() { FAC = factors(); return D.items.map(function (i) { return i.id; }).concat(customs().map(function (c) { return c.id; })).map(getItem).filter(Boolean); }
function notNeeded(it) { var b = BASE[it.id]; return !!(b && b.need && !((S.settings[b.need] || 0) > 0)); }
function customs() { return S.custom.filter(function (c) { return !c.del; }); }
function customRec(id) { return S.custom.filter(function (c) { return c.id === id; })[0]; }
function isHidden(id) { var h = S.hid[id]; return !!(h && h[0]); }
function hiddenIds() { return Object.keys(S.hid).filter(isHidden); }
function itemRec(id) { var r = S.items[id] || (S.items[id] = {}); r.inc = r.inc || {}; r.dec = r.dec || {}; r.f = r.f || {}; return r; }
function rawCur(id) { var o = S.items[id], a = 0, k; if (!o) return 0; for (k in o.inc) a += o.inc[k]; for (k in o.dec) a -= o.dec[k]; return round(a); }
function fval(o, k) { return o && o.f && o.f[k] ? o.f[k][0] : null; }
function setField(id, k, v) {
  var o = itemRec(id);
  if (k === 'cur') {
    var d = round(v - rawCur(id));
    if (d > 0) o.inc[S.dev] = round((o.inc[S.dev] || 0) + d); else if (d < 0) o.dec[S.dev] = round((o.dec[S.dev] || 0) - d);
  } else o.f[k] = [v, now()];
  save();
}
function status(it) { return it.cur >= it.t ? 'ok' : it.cur <= 0 ? 'out' : 'buy'; }
function expState(it) { var d = daysTo(it.exp); if (d == null || it.cur <= 0) return null; if (d < 0) return 'exp'; if (d <= Math.max(S.settings.remind.d1, S.settings.remind.d2)) return 'soon'; return 'date'; }
function idByName(en) { var f = D.items.filter(function (i) { return i.n.en === en; })[0]; return f ? f.id : null; }
var WATER = [[idByName('Food-grade 20 L water containers'), 20], [idByName('Food-grade 10 L water containers'), 10], [idByName('Commercial sealed drinking water'), 1]];

function totals() {
  var s = S.settings, items = allItems(), r = { ok: 0, buy: 0, out: 0, exp: 0, soon: 0, nodate: 0, kcal: 0, kcalPlan: 0, cost: 0, remain: 0, n: items.length };
  items.forEach(function (it) {
    r[status(it)]++;
    var e = expState(it); if (e === 'exp') r.exp++; else if (e === 'soon') r.soon++;
    if (it.cur > 0 && !it.exp && (it.cat === 'nocook' || it.cat === 'cook' || it.cat === 'med' || it.cat === 'water')) r.nodate++;
    r.kcal += it.cur * it.k; r.kcalPlan += it.t * it.k; r.cost += it.t * it.p; r.remain += Math.max(0, it.t - it.cur) * it.p;
  });
  var perDay = kcalPerDay(); r.foodDays = perDay ? r.kcal / perDay : 0; r.planDays = perDay ? r.kcalPlan / perDay : 0;
  r.waterL = WATER.reduce(function (a, w) { if (!w[0] || isHidden(w[0])) return a; return a + getItem(w[0]).cur * w[1]; }, 0);
  r.waterDays = nPeople() * s.waterL ? r.waterL / (nPeople() * s.waterL) : 0;
  r.spent = 0; Object.keys(S.plan).forEach(function (k) { var p = S.plan[k]; if (p.done) r.spent += num(p.cost); });
  return r;
}

/* ---------- UI shell ---------- */
var ICONS = {
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
  stock: '<path d="M4 7.5 12 3.5l8 4v9l-8 4-8-4z"/><path d="M4 7.5l8 4 8-4M12 11.5v9"/>',
  monthly: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="m8.5 14.5 2.2 2.2 4.6-4.6"/>',
  meds: '<rect x="2.6" y="8.6" width="18.8" height="6.8" rx="3.4" transform="rotate(-45 12 12)"/><path d="m9.6 9.6 4.8 4.8"/>',
  rations: '<path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0z"/><path d="M8 8c0-1.5 1-1.5 1-3M12 8c0-1.5 1-1.5 1-3M16 8c0-1.5 1-1.5 1-3"/>',
  guide: '<path d="M4 5.5c2.5-1 5-1 8 1 3-2 5.5-2 8-1v13c-2.5-1-5-1-8 1-3-2-5.5-2-8-1z"/><path d="M12 6.5v13"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
};
var TABS = ['home', 'stock', 'meds', 'rations', 'monthly', 'guide'];
var $main = document.getElementById('main'), $layer = document.getElementById('layer');
/** Long tab names (Médicaments, Medikamente, Gyógyszerek…) shrink a little to fit the bottom bar instead of being cut. */
function fitTabs() {
  [].forEach.call(document.querySelectorAll('#tabs button span'), function (sp) {
    sp.style.fontSize = '';
    if (document.documentElement.classList.contains('desk') && innerWidth >= 1000) return;
    for (var f = 11; sp.scrollWidth > sp.clientWidth && f > 8; f -= 0.5) sp.style.fontSize = f - 0.5 + 'px';
  });
}
window.addEventListener('resize', function () { fitTabs(); });
function renderTabs() {
  setTimeout(fitTabs, 0);
  document.getElementById('tabs').innerHTML = curTabs().map(function (t) {
    return '<button data-tab="' + t + '"' + (S.ui.tab === t || SUB_PARENT[S.ui.tab] === t ? ' aria-current="page"' : '') + '><svg viewBox="0 0 24 24">' + ICONS[t] + '</svg><span>' + tr(t) + '</span></button>';
  }).join('');
}
function render() {
  document.documentElement.lang = S.lang;
  document.getElementById('appSub').textContent = tr('sub');
  var ls = document.getElementById('langsel');
  if (ls) {
    if (ls.options.length !== LANGS.length) ls.innerHTML = LANGS.map(function (l) { return '<option value="' + l[0] + '" lang="' + l[0] + '">' + esc(l[1]) + '</option>'; }).join('');
    ls.value = S.lang; ls.setAttribute('aria-label', tr('lang'));
  }
  var lc = document.getElementById('lcode'); if (lc) lc.textContent = meta().short || S.lang.toUpperCase();
  if (emOn() && (S.ui.tab === 'home' || S.ui.tab === 'monthly')) S.ui.tab = 'em';
  if (!emOn() && S.ui.tab === 'em') S.ui.tab = 'home';
  renderTabs(); updateShortcuts();
  var g = document.getElementById('gear'); if (g) { g.setAttribute('aria-current', S.ui.tab === 'settings' ? 'page' : 'false'); g.setAttribute('aria-label', tr('settings')); }
  var hb = document.getElementById('helpbtn'); if (hb) { hb.setAttribute('aria-current', S.ui.tab === 'help' ? 'page' : 'false'); hb.setAttribute('aria-label', tr('help')); }
  if (!VIEWS[S.ui.tab]) S.ui.tab = 'home';
  var y = window.scrollY;
  $main.innerHTML = '<div class="view v-' + S.ui.tab + '">' + VIEWS[S.ui.tab]() + '</div>';
  if (S.ui.tab === 'stock') { var q = document.getElementById('q'); if (q && stockQuery) { q.value = stockQuery; } }
  return y;
}
function go(tab) { S.ui.tab = tab; save(); render(); window.scrollTo(0, 0); }
function rerender() { var y = window.scrollY; render(); window.scrollTo(0, y); }

/* ---------- Home ---------- */
var VIEWS = {};
VIEWS.home = function () {
  var t = totals(), s = S.settings;
  var fd = Math.floor(t.foodDays), wd = Math.floor(t.waterDays);
  var h = '<section class="card hhcard"><div><div class="eyebrow">' + esc(tr('household')) + '</div>' +
    '<p>' + esc(tr('householdLine', { a: s.adults, c: s.children, b: s.babies || 0, p: s.pets || 0, d: s.days })) + '</p>' +
    '<p class="muted small">' + esc(nfmt(s.rA, 0) + ' ' + uK() + ' · ' + nfmt(s.waterL) + uL() + '/' + tr('perDayShort')) + '</p></div>' +
    '<button class="hhgear" data-wl-open><span class="wlgear" aria-hidden="true">' + gearIcon() + '</span><span>' + esc(tr('setupHh')) + '</span></button></section>';
  h += '<div class="gauges">' +
    gauge(tr('foodDays'), fd, Math.min(1, t.foodDays / s.days), 'acc', tr('planKcal') + ' ' + nfmt(Math.floor(t.planDays), 0) + ' ' + tr('days')) +
    gauge(tr('waterDays'), wd, Math.min(1, t.waterDays / s.days), '', nfmt(t.waterL, 0) + uL() + ' · ' + nPeople() + ' × ' + nfmt(s.waterL) + uL() + '/' + tr('perDayShort')) +
    '</div>';
  h += homeNowCard();
  h += '<section class="card"><div class="statrow">' +
    stat('ok', t.ok + '<small class="muted small"> / ' + t.n + '</small>', tr('itemsOk')) + stat('warn', t.buy, tr('toBuy')) + stat('bad', t.out, tr('out')) +
    '</div><div class="bar ok" style="margin-top:12px"><i style="width:' + (t.n ? (t.ok / t.n * 100) : 0) + '%"></i></div></section>';
  // alerts
  var al = allItems().filter(function (it) { var e = expState(it); return e === 'exp' || e === 'soon'; })
    .sort(function (a, b) { return a.exp < b.exp ? -1 : 1; });
  h += '<section class="card"><div class="sec-title"><h2>' + tr('expiry') + '</h2>' + (al.length ? '<button class="link" data-go-filter="soon">' + tr('open') + '</button>' : '') + '</div>';
  if (!al.length) h += '<p class="muted small" style="margin:8px 0 0">' + tr('noAlerts', { n: s.remind.d1 }) + '</p>';
  else h += '<div class="alist" style="margin-top:6px">' + al.slice(0, 6).map(function (it) {
    return '<button class="arow" data-item="' + esc(it.id) + '"><span class="shelf ' + esc(it.sh) + '"></span><span class="nm">' + esc(L(it.n)) + '<span>' + nfmt(it.cur) + ' ' + esc(L(it.u)) + ' · ' + fmtDate(it.exp) + '</span></span>' + expPill(it) + '</button>';
  }).join('') + '</div>';
  if (t.nodate) h += '<p class="muted small" style="margin:8px 0 0">' + tr('setDates', { n: t.nodate }) + '</p>';
  h += '</section>';
  // this month
  var mi = Math.max(0, Math.min(11, currentMonthIndex())), m = D.months[mi], ms = monthStats(mi);
  h += '<section class="card"><div class="sec-title"><div><div class="eyebrow">' + tr('thisMonth') + ' · ' + tr('monthN', { n: mi + 1 }) + ' · ' + monthLabel(mi, true) + '</div><h2 style="margin-top:4px">' + esc(L(m.title)) + '</h2></div>' +
    '<button class="link" data-go-month="' + mi + '">' + tr('open') + '</button></div>' +
    '<dl class="kv" style="margin:12px 0 8px"><dt>' + ms.done + ' / ' + m.lines.length + ' ' + tr('bought') + '</dt><dd>' + eur(ms.spent, 2) + ' / ' + eur(s.budget) + '</dd></dl>' +
    '<div class="bar acc"><i style="width:' + Math.min(100, ms.spent / s.budget * 100) + '%"></i></div></section>';
  // money
  h += '<section class="card"><h2>' + tr('money') + '</h2><dl class="kv" style="margin:10px 0 0">' +
    '<dt>' + tr('fullCost') + '</dt><dd>' + eur(t.cost) + '</dd><dt>' + tr('remainCost') + '</dt><dd>' + eur(t.remain) + '</dd><dt>' + tr('monthlySpent') + '</dt><dd>' + eur(t.spent, 2) + '</dd></dl></section>';
  // phases (tap one to see its items)
  var ph = {}; allItems().forEach(function (it) { var p = ph[it.ph] || (ph[it.ph] = { n: 0, ok: 0 }); p.n++; if (status(it) === 'ok') p.ok++; });
  h += '<section class="card"><h2>' + tr('phases') + '</h2><div class="phaselist">' +
    Object.keys(ph).sort().map(function (k) { var p = ph[k], info = D.phases[+k - 1];
      return '<button class="phaserow" data-phase="' + esc(k) + '"><span class="pt"><b>' + tr('phase') + ' ' + esc(k) + (info ? ' · ' + esc(L(info.goal)) : '') + '</b>' +
        (info ? '<small>' + esc(L(info.name).replace(/^\d\s*•\s*/, '')) + '</small>' : '') + '</span><span class="num pc">' + p.ok + ' / ' + p.n + ' ›</span>' +
        '<span class="bar ok"><i style="width:' + (p.ok / p.n * 100) + '%"></i></span></button>'; }).join('') +
    '</div></section>';
  h += '<p class="muted small" style="margin:0">' + esc(tr('about')) + '</p>';
  return h;
};
function gauge(label, big, frac, cls, foot) {
  return '<div class="gauge"><div class="eyebrow">' + label + '</div><div class="big num">' + nfmt(big, 0) + '<small>/ ' + S.settings.days + ' ' + tr('days') + '</small></div>' +
    '<div class="bar ' + cls + '"><i style="width:' + (frac * 100) + '%"></i></div><div class="muted small">' + foot + '</div></div>';
}
function stat(cls, v, l) { return '<div class="stat ' + cls + '"><b class="num">' + v + '</b><span class="muted small">' + l + '</span></div>'; }
function expPill(it) {
  var e = expState(it); if (!e) return ''; var d = daysTo(it.exp);
  if (e === 'exp') return '<span class="pill exp">' + tr('daysAgo', { n: -d }) + '</span>';
  if (e === 'soon') return '<span class="pill soon">' + (d === 0 ? tr('today') : tr('daysLeft', { n: d })) + '</span>';
  return '';
}

/* ---------- Stock ---------- */
var stockQuery = '', stockSearchOpen = false;
VIEWS.stock = function () {
  var items = allItems(), counts = { every: everyItems().length, all: items.length, buy: 0, out: 0, ok: 0, soon: 0, exp: 0 };
  items.forEach(function (it) { counts[status(it)]++; var e = expState(it); if (e === 'soon') counts.soon++; if (e === 'exp') counts.exp++; });
  var F = [['every', tr('allItems')], ['all', tr('household')], ['buy', tr('buy')], ['out', tr('out')], ['ok', tr('ok')], ['soon', tr('soon')], ['exp', tr('expired')]];
  var MAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/></svg>';
  var open = stockSearchOpen || !!stockQuery;
  var h = '<div class="tools"><div class="search">' + (open
    ? '<label class="qwrap">' + MAG + '<input id="q" type="search" placeholder="' + tr('search') + '" aria-label="' + tr('search') + '" autocomplete="off" enterkeyhint="search"></label>' +
      '<button class="iconbtn" data-search-close aria-label="' + esc(tr('cancel')) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>'
    : '<select id="sort" aria-label="Sort">' + [['cat', 'sortCat'], ['prio', 'sortPrio'], ['phase', 'sortPhase'], ['exp', 'sortExp'], ['shelf', 'sortShelf']].map(function (o) {
      return '<option value="' + o[0] + '"' + (S.ui.sort === o[0] ? ' selected' : '') + '>' + tr(o[1]) + '</option>'; }).join('') + '</select>' +
      '<button class="iconbtn" data-search-open aria-label="' + tr('search') + '">' + MAG + '</button></div>') +
    '<div class="chips">' + F.map(function (f) { return '<button class="chip" data-filter="' + f[0] + '" aria-pressed="' + (S.ui.filter === f[0]) + '">' + f[1] + '<b>' + counts[f[0]] + '</b></button>'; }).join('') + '</div></div>';
  h += shelfLegend() + '<div id="stocklist">' + stockList() + '</div>';
  if (hiddenIds().length) h += '<button class="btn" data-restore-hidden>' + tr('restoreHidden', { n: hiddenIds().length }) + '</button>';
  h += '<button class="fab" data-add-item><svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>' + tr('add') + '</button>';
  return h;
};
/* Each grab bag checklist item and the Stock items that cover it, so searching Stock for a bag item finds it. */
var BAG_STOCK = { water: ['i19'], food: ['i05', 'i02', 'i40'], meds: ['i01'], warm: ['i75', 'i76'], hat: ['i107'], shoes: ['i108'], torch: ['i65', 'i66', 'i67'],
  whistle: ['i88'], foil: ['i106'], hyg: ['i94', 'i95', 'i35', 'i46'], sanit: ['i36', 'i20'], eyes: ['i70'], cable: ['i68'], cash: ['i92'], list: ['i97'], pass: ['i109'],
  radio: ['i63'], aid: ['i42'], pbank: ['i33'], docs: ['i78'], keys: ['i110'], map: ['i97'], tool: ['i87'], purif: ['i31', 'i111'], bags: ['i71'], tape: ['i39'],
  tp: ['i91'], pen: ['i105'], fire: ['i93'], nappy: ['i100', 'i101'], formula: ['i113', 'i112'], bclothes: ['i114'], petfood: ['i102'], lead: ['i115'], petrec: ['i78', 'i103'] };
function bagMatches(q) {
  var out = {}; if (!q) return out;
  P().bag.forEach(function (b) { if (b.t.toLowerCase().indexOf(q) >= 0) (BAG_STOCK[b.id] || []).forEach(function (id) { out[id] = 1; }); });
  return out;
}
function stockList() {
  var q = stockQuery.trim().toLowerCase(), f = S.ui.filter, viaBag = bagMatches(q);
  var items = (f === 'every' ? everyItems() : allItems()).filter(function (it) {
    if (q && !viaBag[it.id] && (L(it.n) + ' ' + it.n.en + ' ' + it.n.ro + ' ' + L(it.loc)).toLowerCase().indexOf(q) < 0) return false;
    if (f === 'all' || f === 'every') return true; if (f === 'soon' || f === 'exp') return expState(it) === f; return status(it) === f;
  });
  if (!items.length) return '<div class="list"><div class="empty">' + tr('noItems') + '</div></div>';
  var sort = S.ui.sort, groups = [];
  var shelfRank = { red: 0, yellow: 1, green: 2 };
  if (sort === 'cat') {
    var cats = CAT_ORDER.concat(items.map(function (i) { return i.cat; }).filter(function (c, i, a) { return CAT_ORDER.indexOf(c) < 0 && a.indexOf(c) === i; }));
    cats.forEach(function (c) { var g = items.filter(function (i) { return i.cat === c; }); if (g.length) groups.push([catName(c), g.sort(function (a, b) { return a.pr - b.pr || L(a.n).localeCompare(L(b.n)); })]); });
  } else if (sort === 'prio') {
    [1, 2, 3, 4].forEach(function (p) { var g = items.filter(function (i) { return i.pr === p; }); if (g.length) groups.push([tr('pr' + p), g]); });
  } else if (sort === 'phase') {
    [1, 2, 3, 4, 5, 6].forEach(function (p) { var g = items.filter(function (i) { return i.ph === p; }); if (g.length) groups.push([tr('phase') + ' ' + p, g]); });
  } else if (sort === 'shelf') {
    ['red', 'yellow', 'green'].forEach(function (p) { var g = items.filter(function (i) { return i.sh === p; }); if (g.length) groups.push([tr(p), g]); });
  } else {
    groups.push(['', items.slice().sort(function (a, b) { var ea = a.exp && a.cur > 0 ? a.exp : '9999', eb = b.exp && b.cur > 0 ? b.exp : '9999'; return ea < eb ? -1 : ea > eb ? 1 : a.pr - b.pr; })]);
  }
  return groups.map(function (g) {
    return '<div class="group">' + (g[0] ? '<h3><span>' + esc(g[0]) + '</span><span class="num">' + g[1].length + '</span></h3>' : '') + '<div class="list">' + g[1].map(rowHtml).join('') + '</div></div>';
  }).join('');
}
function catName(c) { return T[S.lang].cats[c] || T.en.cats[c] || c; }
function rowHtml(it) {
  var st = status(it), frac = it.t ? Math.min(1, it.cur / it.t) : 0;
  var datePill = it.exp && it.cur > 0 ? (expPill(it) || '<span class="pill date">' + fmtDate(it.exp) + '</span>') : '';
  return '<button class="row" data-item="' + esc(it.id) + '"><span class="shelf ' + esc(it.sh) + '" title="' + esc(tr(it.sh)) + '"></span><span class="nm">' + esc(L(it.n)) + '</span>' +
    '<span class="right">' + (notNeeded(it) ? '<span class="pill date">' + esc(tr('notNeeded')) + '</span>' : isHidden(it.id) ? '<span class="pill date">' + esc(tr('hiddenL')) + '</span>' :
      datePill + '<span class="pill ' + st + '">' + tr(st === 'buy' ? 'buy' : st) + '</span>') + '</span>' +
    '<span class="sub"><span class="bar ' + (st === 'ok' ? 'ok' : 'acc') + '"><i style="width:' + (frac * 100) + '%"></i></span><span class="t num">' + nfmt(it.cur) + ' / ' + nfmt(it.t) + ' ' + esc(L(it.u)) + (L(it.loc) ? ' · ' + esc(L(it.loc)) : '') + '</span></span></button>';
}

/* ---------- Colour legend and "why this amount" ---------- */
var legendOpen = false;
function shelfLegend() {
  return '<details class="legend" data-legend' + (legendOpen ? ' open' : '') + '><summary><span class="ldots"><i class="shelf red"></i><i class="shelf yellow"></i><i class="shelf green"></i></span>' + esc(tr('legendT')) + '</summary>' +
    '<p class="muted small">' + esc(tr('legendIntro')) + '</p><dl>' + ['red', 'yellow', 'green'].map(function (c) {
      return '<dt><span class="shelf ' + c + '"></span>' + esc(tr(c)) + '</dt><dd>' + esc(tr(c + 'D')) + '</dd>'; }).join('') + '</dl></details>';
}
document.addEventListener('toggle', function (e) { if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-legend')) legendOpen = e.target.open; }, true);
function dfmt(x) { return nfmt(x, x < 10 ? 1 : 0); }
/* Water in litres: sealed bottles, refillable containers, and the household's daily and full-plan need. */
function waterNumbers() {
  var s = S.settings, perDay = nPeople() * s.waterL, sealed = 0, cap = 0;
  WATER.forEach(function (w) { var it = w[0] && getItem(w[0]); if (!it) return; if (w[1] === 1) sealed += it.t; else cap += it.t * w[1]; });
  return { perDay: perDay, sealed: sealed, cap: cap, need: perDay * s.days, sd: perDay ? sealed / perDay : 0, cd: perDay ? cap / perDay : 0 };
}
function whyWater(store) {
  var w = waterNumbers(), s = S.settings, v = { s: nfmt(w.sealed, 0) + uL(), sd: dfmt(w.sd), w: nfmt(s.waterL) + uL(), days: s.days, need: nfmt(w.need, 0) + uL(), cap: nfmt(w.cap, 0) + uL(), cd: dfmt(w.cd) };
  return store ? [tr('whyStore', v)] : [tr('whySealed', v), tr('whySealed2', v)];
}
function whyLines(it) {
  if (it.custom) return [];
  var out = [], r = WHY_ITEM[it.id], sealedId = WATER[2][0];
  if (it.id === sealedId) return whyWater(false);
  if (it.id === WATER[0][0] || it.id === WATER[1][0]) return whyWater(true);
  if (r) out.push(r[S.lang] || r.en);
  var perDay = kcalPerDay(), kc = it.t * it.k;
  if (kc > 0 && perDay) out.push(tr('whyFood', { q: nfmt(it.t) + ' ' + L(it.u), kcal: nfmt(kc, 0), ku: uK(), pd: dfmt(kc / (perDay / nPeople())), d: dfmt(kc / perDay) }));
  return out;
}

/* ---------- Phase sheet (from Home) ---------- */
var phaseBack = null;
/* Categories shown together in the phase panel; no-cook and cooking food are one "Food" group. */
var CAT_GROUPS = [['water', ['water'], 'catWater'], ['food', ['nocook', 'cook'], 'catFood'], ['med', ['med']], ['fuel', ['fuel']], ['san', ['san']],
  ['power', ['power']], ['warm', ['warm']], ['tools', ['tools']], ['bag', ['bag']], ['family', ['family']]];
function catGroups(items) {
  var gs = CAT_GROUPS.map(function (g) { return { key: g[0], name: g[2] ? tr(g[2]) : catName(g[0]), items: items.filter(function (it) { return g[1].indexOf(it.cat) >= 0; }) }; });
  var known = [].concat.apply([], CAT_GROUPS.map(function (g) { return g[1]; }));
  var rest = items.filter(function (it) { return known.indexOf(it.cat) < 0; });
  if (rest.length) gs.push({ key: 'other', name: tr('custom'), items: rest });
  return gs.filter(function (g) { return g.items.length; });
}
function phaseSheet(k) {
  k = +k; var info = D.phases[k - 1], items = allItems().filter(function (it) { return it.ph === k; });
  var nDone = items.filter(function (it) { return status(it) === 'ok'; }).length;
  var h = '<div data-phase-sheet="' + k + '"><div class="eyebrow">' + tr('phase') + ' ' + k + (info ? ' · ' + esc(L(info.name).replace(/^\d\s*•\s*/, '')) : '') + '</div>' +
    '<h2 style="margin-top:4px">' + esc(info ? L(info.goal) : tr('phase') + ' ' + k) + '</h2>' +
    (info ? '<p class="muted small" style="margin:6px 0 0">' + esc(L(info.buy)) + '</p>' : '') +
    '<dl class="kv" style="margin:12px 0 6px"><dt>' + tr('itemsOk') + '</dt><dd>' + nDone + ' / ' + items.length + '</dd><dt>' + tr('toBuy') + '</dt><dd>' + (items.length - nDone) + '</dd></dl>' +
    '<div class="bar ok"><i style="width:' + (items.length ? nDone / items.length * 100 : 0) + '%"></i></div>' +
    '<div style="margin-top:12px">' + shelfLegend() + '</div>';
  catGroups(items).forEach(function (g) {
    var gi = g.items.slice().sort(function (a, b) { var sa = status(a) === 'ok', sb = status(b) === 'ok'; return sa - sb || a.pr - b.pr || L(a.n).localeCompare(L(b.n)); });
    var ok = gi.filter(function (it) { return status(it) === 'ok'; }).length, note = '';
    if (g.key === 'food') {
      var kc = gi.reduce(function (a, it) { return a + it.t * it.k; }, 0), perDay = kcalPerDay();
      if (kc > 0 && perDay) note = tr('phaseFoodDays', { d: dfmt(kc / perDay) }) + (k === 1 ? ' ' + tr('noCookWhy') : '');
    }
    h += '<div class="group" data-group="' + esc(g.key) + '" style="margin-top:14px"><h3><span>' + esc(g.name) + '</span><span class="num">' + ok + ' / ' + gi.length + '</span></h3>' +
      (note ? '<p class="muted small" style="margin:0 0 8px">' + esc(note) + '</p>' : '') + '<div class="list">' + gi.map(rowHtml).join('') + '</div></div>';
  });
  h += '<div class="btns" style="justify-content:space-between;margin-top:14px"><button class="btn" data-phase-stock>' + tr('phaseInStock') + '</button><button class="btn primary" data-close>' + tr('done') + '</button></div></div>';
  openSheet(h);
}

/* ---------- Item sheet ---------- */
var openId = null;
function openSheet(html) { $layer.innerHTML = '<div class="scrim" data-close-scrim><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>' + html + '</div></div>'; document.body.style.overflow = 'hidden'; }
function closeSheet() { freshId = null; stopQr(); $layer.innerHTML = ''; openId = null; openMed = null; document.body.style.overflow = ''; rerender(); if (phaseBack) { var pk = phaseBack; phaseBack = null; phaseSheet(pk); } }
function itemSheet(id) {
  var it = getItem(id); if (!it) return; openId = id;
  var b = it.base, info = [];
  function add(k, v) { if (v) info.push('<dt>' + tr(k) + '</dt><dd>' + esc(v) + '</dd>'); }
  add('location', L(it.loc)); add('storage', L(it.st)); add('validity', L(it.va)); add('temp', L(it.tm)); add('notes', L(it.no));
  if (it.sh && T.en[it.sh + 'D']) add('colourK', tr(it.sh) + ' – ' + tr(it.sh + 'D'));
  var why = whyLines(it);
  var h = '<div><div class="eyebrow">' + esc(catName(it.cat)) + (it.custom ? ' · ' + tr('custom') : '') + '</div>' +
    (it.custom ? '<input class="input" id="f-name" value="' + esc(L(it.n)) + '" aria-label="' + tr('name') + '" style="margin-top:6px;font:600 20px/1.2 var(--f-display)">' : '<h2 style="margin-top:4px">' + esc(L(it.n)) + '</h2>') + '</div>' +
    (it.custom ? (freshId === id ? '<p class="help" style="margin-top:6px">' + esc(tr('sugHelp')) + '</p>' : '') + '<div id="f-sugg" class="sugg">' + sugHtml(id) + '</div>' : '') +
    '<div class="tags"><span class="pill ' + status(it) + '" id="f-status">' + tr(status(it)) + '</span><span class="pill date">' + tr('priority') + ': ' + esc(tr('pr' + it.pr)) + '</span><span class="pill date">' + tr('phase') + ' ' + esc(it.ph) + '</span>' +
    '<span class="pill date"><span class="shelf ' + esc(it.sh) + '"></span>' + esc(tr(it.sh)) + '</span></div>' +
    (why.length ? '<details class="why" data-why><summary>' + esc(tr('whyT')) + '</summary>' + why.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '</details>' : '') +
    '<div class="field"><span class="flabel">' + tr('current') + ' (' + esc(L(it.u)) + ')</span>' +
    '<div class="stepper"><button data-step="-1" aria-label="−1">−</button><input id="f-cur" inputmode="decimal" class="num" value="' + it.cur + '" aria-label="' + tr('current') + '"><button data-step="1" aria-label="+1">+</button></div>' +
    '<div class="btns" style="margin-top:4px"><button class="btn" data-fill-target>' + tr('setTarget') + '</button></div></div>' +
    '<div class="field"><label for="f-exp">' + tr('bestBefore') + '</label><div style="display:flex;gap:8px"><input class="input" type="date" id="f-exp" value="' + esc(it.exp) + '"><button class="btn" data-clear-exp>' + tr('clear') + '</button></div></div>' +
    '<div class="field"><div class="grid2"><div class="field"><label for="f-t">' + tr('targetQty') + '</label><input class="input num" id="f-t" inputmode="decimal" value="' + esc(it.t) + '"></div>' +
    '<div class="field"><span class="flabel">&nbsp;</span><div id="f-tnote" class="help" style="margin:0">' + targetNote(it) + '</div></div></div></div>' +
    '<div class="grid2">' +
    '<div class="field"><label for="f-p">' + tr('unitPrice') + '</label><input class="input num" id="f-p" inputmode="decimal" value="' + esc(toCur(it.p)) + '"></div>' +
    '<div class="field"><label for="f-k">' + tr('kcalUnit') + '</label><input class="input num" id="f-k" inputmode="decimal" value="' + esc(it.k) + '"></div>' +
    '<div class="field"><span class="flabel">' + tr('lineTotal') + '</span><div class="input num" id="f-line" style="background:transparent">' + eur(it.t * it.p, 2) + '</div></div></div>';
  if (it.custom) h += customFields(customRec(id));
  h += '<div class="field"><label for="f-memo">' + tr('memo') + '</label><textarea class="input" id="f-memo" rows="2">' + esc(it.memo) + '</textarea></div>';
  if (info.length) h += '<dl class="info">' + info.join('') + '</dl>';
  h += '<div class="btns" style="justify-content:space-between"><button class="btn danger" data-del-item>' + (it.custom ? tr('del') : tr('hide')) + '</button><button class="btn primary" data-close>' + tr('done') + '</button></div>';
  openSheet(h);
}
/* ---------- Your own items: suggestions, phase, container, size and measuring unit ---------- */
var freshId = null;
function unitLabel(c) {
  if (!c || !c.ct) return '';
  return tr('ct_' + c.ct) + (c.sz > 0 && c.mu ? ' · ' + nfmt(c.sz, 2) + ' ' + tr('mu_' + c.mu) : '');
}
function catKcal(kc, sz, mu) { var g = mu === 'kg' || mu === 'L' ? sz * 1000 : mu === 'g' || mu === 'ml' ? sz : 0; return Math.round((kc || 0) * g / 100); }
function catEntry(id) { return CATALOG().filter(function (e) { return e.id === id; })[0]; }
function CATALOG() { return window.PLAN_CATALOG || []; }
/* Lower case, no accents, words only, so "Pastă de tomate" matches "pasta tom". */
function fold(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); }
function sugScore(q, texts) {
  var best = 0;
  texts.forEach(function (t) {
    t = fold(t); if (!t) return; var w = t.split(' ');
    if (!q.every(function (x) { return w.some(function (y) { return y.indexOf(x) === 0; }); })) return;
    var sc = t.indexOf(q.join(' ')) === 0 ? 3 : 2; if (sc > best) best = sc;
  });
  return best;
}
/* Items already in the plan (so nothing is added twice) and catalogue items whose names start like the typed words. */
function suggestions(text, selfId) {
  var f = fold(text), q = f.split(' ').filter(Boolean);
  if (f.length < 2 || f === fold(tr('newItem'))) return { have: [], cat: [] };
  function top(a, n) { return a.filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s || a.t.length - b.t.length || a.t.localeCompare(b.t); }).slice(0, n); }
  var have = top(everyItems().filter(function (it) { return it.id !== selfId; }).map(function (it) { return { it: it, t: L(it.n), s: sugScore(q, [L(it.n), it.n.en || '']) }; }), 3);
  var names = have.map(function (x) { return fold(x.t); });
  var cat = top(CATALOG().map(function (e) { return { e: e, t: L(e.n), s: sugScore(q, [L(e.n), e.n.en, e.a || '']) }; }), 6).filter(function (x) { return names.indexOf(fold(x.t)) < 0; });
  return { have: have, cat: cat };
}
function sugHtml(id) {
  var c = customRec(id); if (!c) return '';
  var pick = c.cg && catEntry(c.cg); if (pick && fold(L(pick.n)) === fold(L(c.n))) return '';
  var r = suggestions(L(c.n), id), h = '';
  if (r.have.length) h += '<span class="flabel">' + esc(tr('sugOnList')) + '</span>' + r.have.map(function (x) {
    return '<button class="sug" data-sug-item="' + esc(x.it.id) + '"><span class="shelf ' + esc(x.it.sh) + '"></span><span class="sn">' + esc(x.t) + '</span><small>' + esc(tr('phase') + ' ' + x.it.ph) + '</small></button>'; }).join('');
  if (r.cat.length) h += '<span class="flabel">' + esc(tr('sugNew')) + '</span>' + r.cat.map(function (x) {
    return '<button class="sug" data-sug="' + esc(x.e.id) + '"><span class="shelf ' + esc(x.e.sh) + '"></span><span class="sn">' + esc(x.t) + '</span><small>' + esc(tr('phase') + ' ' + x.e.ph + ' · ' + unitLabel(x.e)) + '</small></button>'; }).join('');
  return h;
}
function customFields(c) {
  if (!c) return '';
  function opts(list, cur, label) { return list.map(function (v) { return '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(label(v)) + '</option>'; }).join(''); }
  var h = '<div class="grid2"><div class="field"><label for="f-cat">' + tr('category') + '</label><select class="input" id="f-cat">' + opts(CAT_ORDER, c.cat, catName) + '</select></div>' +
    '<div class="field"><label for="f-ph">' + tr('phase') + '</label><select class="input" id="f-ph">' +
    opts(D.phases.map(function (p, i) { return String(i + 1); }), String(c.ph), function (v) { return v + ' · ' + L(D.phases[+v - 1].goal); }) + '</select></div></div>';
  h += '<div class="grid2"><div class="field"><label for="f-ct">' + tr('container') + '</label><select class="input" id="f-ct"><option value="">' + esc(tr('ctOther')) + '</option>' +
    opts(CT_LIST, c.ct, function (v) { return tr('ct_' + v); }) + '</select></div>';
  if (!c.ct) h += '<div class="field"><label for="f-unit">' + tr('unit') + '</label><input class="input" id="f-unit" value="' + esc(L(c.u)) + '"></div></div>';
  else h += '<div class="field"><span class="flabel">&nbsp;</span></div></div><div class="grid2"><div class="field"><label for="f-sz">' + tr('sizeL') + '</label><input class="input num" id="f-sz" inputmode="decimal" value="' + esc(c.sz > 0 ? c.sz : '') + '"></div>' +
    '<div class="field"><label for="f-mu">' + tr('measure') + '</label><select class="input" id="f-mu">' + opts(MU_LIST, c.mu, function (v) { return tr('mu_' + v); }) + '</select></div></div>';
  return h;
}
/* After a container, size or unit change: the unit label older app versions read, and the kcal of a catalogue food. */
function customDerived(c) {
  if (c.ct) c.u = { en: unitLabel(c) };
  var e = c.cg && catEntry(c.cg);
  if (e && e.kc) { var k = catKcal(e.kc, c.sz, c.mu); setField(c.id, 'k', k); var fk = document.getElementById('f-k'); if (fk) fk.value = k; }
  c.ts = now(); save();
}
function applySug(id, e) {
  var c = customRec(id); if (!c || !e) return;
  var n = {}; Object.keys(e.n).forEach(function (k) { if (/^[a-z]{2}$/.test(k)) n[k] = e.n[k]; }); n[S.lang] = L(e.n);
  c.n = n; c.cat = e.cat; c.ph = e.ph; c.ct = e.ct; c.sz = e.sz; c.mu = e.mu; c.sh = e.sh; c.cg = e.id;
  if (!e.kc) setField(id, 'k', 0);
  customDerived(c); itemSheet(id); toast(tr('sugFilled'));
}
/* Picked an item that is already in the plan: open that one, and drop the blank item just started. */
function openExisting(fromId, id) {
  var c = customRec(fromId);
  if (c && freshId === fromId && rawCur(fromId) === 0) { c.del = true; c.ts = now(); }
  freshId = null;
  if (isHidden(id)) S.hid[id] = [false, now()];
  save(); itemSheet(id);
}
function targetNote(it) {
  if (it.custom) return '';
  if (it.own) return esc(tr('ownTarget')) + ' <button class="link" data-reset-target>' + tr('useAuto') + ' (' + nfmt(it.auto) + ')</button>';
  return esc(tr('autoTarget', { t: nfmt(it.auto) + ' ' + L(it.u) }));
}
function sheetUpdateDerived() {
  var it = getItem(openId); if (!it) return;
  var s = document.getElementById('f-status'); if (s) { s.className = 'pill ' + status(it); s.textContent = tr(status(it)); }
  var l = document.getElementById('f-line'); if (l) l.textContent = eur(it.t * it.p, 2);
  var tn = document.getElementById('f-tnote'); if (tn) tn.innerHTML = targetNote(it);
}
function addItem() {
  var id = 'c' + Date.now().toString(36);
  S.custom.push({ ts: now(), id: id, cat: 'tools', n: { en: tr('newItem'), ro: tr('newItem') }, t: 1, u: { en: 'unit', ro: 'bucată' }, p: 0, k: 0, ph: 1, pr: 3, sh: 'yellow', loc: '', st: '', no: '', va: '', tm: '' });
  freshId = id; save(); itemSheet(id);
  var fn = document.getElementById('f-name'); if (fn) { fn.focus(); fn.select(); }
}

/* ---------- Monthly ---------- */
/* Monthly plan amounts. The spreadsheet's lines are for 5 adults over 180 days, so each one is scaled to
   the household like the targets, and never asks for more than is still to buy: lines not yet ticked share
   what is left (target − in stock) in month order. A ticked line keeps what it added. */
function planQty() {
  FAC = factors(); var pool = {}, out = {};
  D.months.forEach(function (m, i) { m.lines.forEach(function (ln, j) {
    var key = i + ':' + j, p = S.plan[key], b = BASE[ln.id];
    if (p && p.done) { out[key] = num(p.added); return; }
    if (!b) { out[key] = ln.q; return; }
    if (pool[ln.id] == null) { var it = getItem(ln.id); pool[ln.id] = it ? unitQty(b, Math.max(0, it.t - it.cur)) : 0; }
    var q = Math.min(scaleQty(b, ln.q), pool[ln.id]); q = round(q); pool[ln.id] = round(pool[ln.id] - q); out[key] = q;
  }); });
  return out;
}
/* What is left to buy, in amounts a shop sells: kg and litres to 0.1, everything else whole. */
function unitQty(b, x) { return b.u && (b.u.en === 'kg' || b.u.en === 'litre') ? Math.round(x * 10 + 1e-9) / 10 : Math.max(0, Math.ceil(x - 1e-6)); }
function monthStats(i, Q) {
  var m = D.months[i], r = { planned: 0, spent: 0, done: 0 }; Q = Q || planQty();
  m.lines.forEach(function (ln, j) { var p = S.plan[i + ':' + j]; if (p && p.done) { r.done++; r.spent += num(p.cost); r.planned += num(p.added) * priceFor(ln); } else r.planned += Q[i + ':' + j] * priceFor(ln); });
  return r;
}
function priceFor(ln) { return ln.p; }
VIEWS.monthly = function () {
  var s = S.settings, cur = currentMonthIndex(), sel = S.ui.month;
  var h = '<div><div class="eyebrow">' + tr('monthPlanTitle', { b: fx() === 1 ? s.budget : nfmt(Math.round(toCur(s.budget)), 0) }) + '</div><p class="muted small" style="margin:4px 0 0">' + tr('planIntro') + '</p>' + (ctyCode() !== 'IE' ? '<p class="muted small" style="margin:4px 0 0">' + esc(ctx('priceNote', { n: Math.round(plRatio() * 100) })) + '</p>' : '') + '</div>';
  var Q = planQty();
  h += '<div class="months">' + D.months.map(function (m, i) { var st = monthStats(i, Q);
    return '<button class="mbtn' + (i === cur ? ' now' : '') + (st.done === m.lines.length ? ' done' : '') + '" data-month="' + i + '" aria-pressed="' + (i === sel) + '"><b>' + (i + 1) + '</b><span>' + monthLabel(i) + '</span></button>'; }).join('') + '</div>';
  var m = D.months[sel], st = monthStats(sel, Q);
  h += '<section class="card"><div class="mhead"><div style="min-width:0"><div class="eyebrow">' + tr('monthN', { n: sel + 1 }) + ' · ' + monthLabel(sel, true) + '</div><h2 style="margin-top:4px">' + esc(L(m.title)) + '</h2></div>' +
    '<div class="budget num' + (st.spent > s.budget ? ' neg' : '') + '">' + eur(st.spent, 2) + '<small>' + tr('planned') + ' ' + eur(st.planned, 2) + ' · ' + tr('budget') + ' ' + eur(s.budget) + '</small></div></div>' +
    '<div style="margin-top:10px">' + m.lines.map(function (ln, j) {
      var it = getItem(ln.id), key = sel + ':' + j, p = S.plan[key] || {}, done = !!p.done, q = Q[key], cost = q * ln.p;
      var name = it ? L(it.n) : ln.id, unit = it ? L(it.u) : '';
      return '<div class="line' + (done ? ' done' : '') + '"><button class="chk" data-tick="' + key + '" aria-pressed="' + done + '" aria-label="' + esc(name) + '"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></button>' +
        '<span class="lname">' + esc(name) + '</span><span class="cost">' + eur(done ? num(p.cost) : cost, 2) + '</span>' +
        '<span class="lsub"><span class="num">' + (!done && !q ? esc(tr('alreadyStocked')) : nfmt(q) + ' ' + esc(unit) + ' × ' + eur(ln.p, 2)) + '</span>' +
        (done ? '<span class="paid"><label for="paid-' + key.replace(':', '-') + '">' + tr('paid') + '</label><input id="paid-' + key.replace(':', '-') + '" class="num" inputmode="decimal" data-paid="' + key + '" value="' + toCur(num(p.cost)) + '"></span>' : '') + '</span></div>';
    }).join('') + '</div>' +
    (m.note ? '<div class="note" style="margin-top:6px">' + esc(L(m.note)) + '</div>' : '') + '</section>';
  // budget table
  var run = 0, rows = D.months.map(function (mm, i) { var x = monthStats(i, Q), used = x.done ? x.spent : 0, left = s.budget - (x.done ? x.spent : x.planned); run += left;
    return '<tr' + (i === cur ? ' class="cur"' : '') + '><td>' + (i + 1) + ' · ' + monthLabel(i) + '</td><td>' + eur(x.planned, 2) + '</td><td>' + (x.done ? eur(x.spent, 2) : '—') + '</td><td class="' + (run < 0 ? 'neg' : '') + '">' + eur(run, 2) + '</td></tr>'; }).join('');
  h += '<section class="card"><h2>' + tr('budgetTable') + '</h2><div class="scrollx" style="margin-top:8px"><table class="tb"><thead><tr><th>' + tr('mth') + '</th><th>' + tr('planSpend') + '</th><th>' + tr('actual') + '</th><th>' + tr('cumul') + ' ' + tr('unspent').toLowerCase() + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<div class="note info" style="margin-top:12px">' + esc(L(D.text.budgetRule)) + '</div><div class="note" style="margin-top:8px">' + esc(L(D.text.gaps)) + '</div></section>';
  return h;
};
function tick(key) {
  var parts = key.split(':'), i = +parts[0], j = +parts[1], ln = D.months[i].lines[j], p = S.plan[key] || (S.plan[key] = {});
  var it = getItem(ln.id);
  if (!p.done) {
    var q = planQty()[key];
    p.done = true; p.ts = now(); p.cost = round(q * ln.p); p.at = new Date().toISOString().slice(0, 10);
    if (it) { setField(it.id, 'cur', round(it.cur + q)); p.added = q; if (q) toast(tr('addedStock', { q: nfmt(q), u: L(it.u) })); }
  } else {
    p.done = false; p.ts = now();
    if (it && p.added) { setField(it.id, 'cur', round(Math.max(0, it.cur - p.added))); toast(tr('removedStock', { q: nfmt(p.added), u: L(it.u) })); }
    p.added = 0;
  }
  save(); rerender();
}

/* ---------- Rations ---------- */
var RECIPES = window.PLAN_RECIPES || [];
function qtyRound(it, q) {
  var u = it.u.en;
  if (u === 'kg') return Math.max(5, Math.round(q * 1000 / 5) * 5) / 1000;
  if (u === 'litre') return Math.max(10, Math.round(q * 1000 / 10) * 10) / 1000;
  return Math.max(0.25, Math.round(q * 4) / 4);
}
function frac(q) { var w = Math.floor(q + 1e-9), r = Math.round((q - w) * 4); if (r === 4) { w++; r = 0; } return (w ? String(w) : '') + ['', '¼', '½', '¾'][r]; }
function qtyText(it, q) {
  var u = it.u.en;
  if (u === 'kg') return nfmt(Math.round(q * 1000), 0) + ' g';
  if (u === 'litre') return nfmt(Math.round(q * 1000), 0) + ' ml';
  return frac(q) + ' × ' + L(it.u);
}
function recipeKcal(r) { return r.ing.reduce(function (a, g) { var it = getItem(g[0]); return a + (it ? g[1] * it.k : 0); }, 0); }
/* Scale a recipe to `target` kcal per serving for `serv` servings and check it against `rem` (remaining stock by id). */
function sizeRecipe(r, target, serv, rem) {
  var base = recipeKcal(r); if (!base) return null;
  var f = target / base, kcal = 0, ok = true, missing = [];
  var lines = r.ing.map(function (g) {
    var it = getItem(g[0]); if (!it) { ok = false; return null; }
    var q = qtyRound(it, g[1] * f), tot = round(q * serv), have = rem ? (rem[it.id] != null ? rem[it.id] : it.cur) : it.cur;
    kcal += q * it.k;
    var enough = have + 1e-9 >= tot && !isHidden(it.id);
    if (!enough) { ok = false; missing.push(L(it.n)); }
    return { it: it, q: q, tot: tot, ok: enough };
  }).filter(Boolean);
  var taste = (r.taste || []).map(getItem).filter(function (it) { return it && it.cur > 0; });
  return { r: r, lines: lines, taste: taste, kcal: kcal, ok: ok, missing: missing };
}
function rationK() { var k = S.ui.rk || S.settings.rA; return RATIONS.indexOf(k) >= 0 ? k : 2000; }
function recipePool() { return RECIPES.filter(function (r) { return !S.ui.nocook || r.cook === 0; }); }
var SLOTS = { 1: [['m', 'mealM']], 2: [['b', 'mealB'], ['m', 'mealD']], 3: [['b', 'mealB'], ['m', 'mealL'], ['m', 'mealD']], 4: [['b', 'mealB'], ['m', 'mealL'], ['m', 'mealD'], ['s', 'mealS']] };
function randomDay() {
  var k = rationK(), n = k / 500, serv = S.ui.serv || 1, rem = {}, used = {}, out = [];
  allItems().forEach(function (it) { rem[it.id] = it.cur; });
  var pool = recipePool();
  for (var i = 0; i < SLOTS[n].length; i++) {
    var slot = SLOTS[n][i], per = k / n;
    var cands = shuffle(pool.filter(function (r) { return r.meal === slot[0] && !used[r.id]; }))
      .concat(shuffle(pool.filter(function (r) { return r.meal !== slot[0] && !used[r.id]; })));
    var pick = null;
    for (var j = 0; j < cands.length && !pick; j++) { var sz = sizeRecipe(cands[j], per, serv, rem); if (sz && sz.ok) pick = sz; }
    if (!pick) return { k: k, serv: serv, meals: out, short: true };
    used[pick.r.id] = 1; pick.lines.forEach(function (l) { rem[l.it.id] = round(rem[l.it.id] - l.tot); });
    out.push({ rid: pick.r.id, slot: slot[1], kcal: per });
  }
  return { k: k, serv: serv, meals: out, short: false };
}
function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function cookTag(r) { return '<span class="tag' + (r.cook ? '' : ' nocook') + '">' + tr('rCook' + r.cook) + ' · ' + tr('mins', { n: r.min }) + '</span>'; }
function ingList(sz, serv) {
  return '<ul class="ing">' + sz.lines.map(function (l) {
    return '<li' + (l.ok ? '' : ' class="miss"') + '><span>' + esc(L(l.it.n)) + '</span><b class="num">' + esc(qtyText(l.it, l.tot)) + '</b></li>'; }).join('') +
    (sz.taste.length ? '<li class="taste"><span>' + esc(sz.taste.map(function (t) { return L(t.n); }).join(', ')) + '</span><b>' + tr('toTaste') + '</b></li>' : '') + '</ul>';
}
function recipeCard(sz, serv, label) {
  var r = sz.r;
  return '<article class="recipe">' + (label ? '<div class="eyebrow">' + label + '</div>' : '') +
    '<div class="rhead"><h3>' + esc(L(r.n)) + '</h3><span class="rk num">' + nfmt(Math.round(sz.kcal / 10) * 10, 0) + ' ' + uK() + '<small>' + tr('perServing') + '</small></span></div>' +
    '<div class="tags">' + cookTag(r) + (serv > 1 ? '<span class="tag">× ' + serv + '</span>' : '') + '</div>' + ingList(sz, serv) +
    '<details class="how"><summary>' + tr('method') + '</summary><p>' + esc(L(r.how)) + '</p></details>' +
    (sz.ok ? '<div class="btns"><button class="btn" data-use-recipe="' + r.id + '" data-kcal="' + Math.round(sz.kcal) + '">' + tr('rUse') + '</button></div>' : '') + '</article>';
}
VIEWS.rations = function () {
  var s = S.settings, k = rationK(), serv = S.ui.serv || 1, t = totals();
  var h = '<section class="card rintro"><div class="eyebrow">' + tr('rTitle') + '</div><p style="margin:4px 0 0">' + tr('rIntro') + '</p>' +
    '<p class="small" style="margin:8px 0 0">' + (t.kcal > 0 ? tr('rLasts', { p: nPeople(), d: '<b class="num">' + nfmt(Math.floor(t.foodDays), 0) + '</b>' }) : tr('rLastsNone')) + '</p></section>';
  h += '<section class="card rctl"><div class="flabel">' + tr('rKcal') + '</div><div class="seg" role="group" aria-label="' + tr('rKcal') + '">' +
    RATIONS.map(function (x) { return '<button data-rk="' + x + '" aria-pressed="' + (x === k) + '">' + nfmt(x, 0) + '<small>' + uK() + '</small></button>'; }).join('') + '</div>' +
    '<div class="rrow"><div class="field"><span class="flabel">' + tr('rServ') + '</span><div class="mini-step"><button data-serv="-1" aria-label="−1">−</button><b class="num">' + serv + '</b><button data-serv="1" aria-label="+1">+</button></div></div>' +
    '<label class="switch" for="r-nocook" style="flex:1"><span class="small">' + tr('rNoCook') + '</span><input type="checkbox" id="r-nocook"' + (S.ui.nocook ? ' checked' : '') + '></label></div>' +
    (k <= 1000 ? '<div class="note">' + tr('rWarn') + '</div>' : '') + '</section>';
  // random day
  var day = S.ui.day;
  h += '<section class="card"><div class="sec-title"><h2>' + tr('rDay', { k: nfmt(k, 0) }) + '</h2><button class="btn primary" data-randomise>' + (day && day.k === k ? tr('rAgain') : tr('rRandom')) + '</button></div>';
  if (day && day.k === k && day.serv === serv) {
    var sizes = day.meals.map(function (m) { var r = RECIPES.filter(function (x) { return x.id === m.rid; })[0]; return r ? { sz: sizeRecipe(r, m.kcal, serv), slot: m.slot } : null; }).filter(Boolean);
    h += '<div class="daylist">' + sizes.map(function (x) { return recipeCard(x.sz, serv, tr(x.slot)); }).join('') + '</div>';
    if (day.short) h += '<p class="muted small" style="margin:8px 0 0">' + tr('rNoDay') + '</p>';
    if (sizes.length > 1 && sizes.every(function (x) { return x.sz.ok; })) h += '<div class="btns" style="margin-top:10px"><button class="btn primary" data-use-day>' + tr('rUse') + ' · ' + nfmt(k, 0) + ' ' + uK() + ' × ' + serv + '</button></div>';
  }
  h += '</section>';
  // recipes in the category
  var all = recipePool().map(function (r) { return sizeRecipe(r, k, serv); }).filter(Boolean);
  var ok = all.filter(function (x) { return x.ok; }), miss = all.filter(function (x) { return !x.ok; });
  h += '<div class="sec-title" style="padding:4px 2px 0"><h2>' + tr('rRecipes', { k: nfmt(k, 0) }) + '</h2><span class="muted small num">' + ok.length + ' / ' + all.length + '</span></div>';
  h += ok.length ? '<div class="rlist">' + ok.map(function (x) { return recipeCard(x, serv); }).join('') + '</div>' : '<div class="card empty">' + tr('rNone') + '</div>';
  if (miss.length) h += '<details class="acc"><summary><h2 style="font-size:16px">' + tr('rMissing', { n: miss.length }) + '</h2></summary><div class="accbody">' +
    miss.map(function (x) { return '<div class="ginfo"><h3>' + esc(L(x.r.n)) + '</h3><p class="muted small">' + esc(tr('rNeeds', { x: x.missing.join(', ') })) + '</p></div>'; }).join('') + '</div></details>';
  return h;
};
function takeFromStock(list) {   // list of {it, tot}
  var before = {}, sum = {};
  list.forEach(function (l) { sum[l.it.id] = (sum[l.it.id] || 0) + l.tot; });
  Object.keys(sum).forEach(function (id) { var it = getItem(id); before[id] = it.cur; setField(id, 'cur', round(Math.max(0, it.cur - sum[id]))); });
  save(true); rerender();
  toast(tr('rUsed'), tr('undo'), function () { Object.keys(before).forEach(function (id) { setField(id, 'cur', before[id]); }); save(true); rerender(); toast(tr('rUndone')); });
}

/* ---------- Medicines & leaflets ---------- */
var FORMS = ['tablet', 'capsule', 'ml', 'dose', 'puff', 'patch', 'sachet', 'other'];
function medList() { return Object.keys(S.meds || {}).map(function (k) { return S.meds[k]; }).filter(function (m) { return m && !m.del; }); }
function medEst(m) {
  var q = num(m.qty), pd = num(m.perDay); if (!(pd > 0) || !m.qtyAt) return q;
  var d = -daysTo(m.qtyAt); return Math.max(0, round(q - pd * Math.max(0, d)));
}
function medRunOut(m) {
  var q = num(m.qty), pd = num(m.perDay); if (!(pd > 0) || !(q > 0) || !m.qtyAt) return '';
  var p = m.qtyAt.split('-'), dt = new Date(+p[0], +p[1] - 1, +p[2]); dt.setDate(dt.getDate() + Math.floor(q / pd));
  return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
}
function todayIso() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function formName(f) { return (T[S.lang].forms || T.en.forms)[f] || T.en.forms[f] || f; }
function medPill(m) {
  var out = [];
  var ro = medRunOut(m), dr = ro ? daysTo(ro) : null, de = m.exp && num(m.qty) > 0 ? daysTo(m.exp) : null;
  if (de != null && de < 0) out.push('<span class="pill exp">' + tr('medExpired') + '</span>');
  else if (de != null && de <= S.settings.remind.d1) out.push('<span class="pill soon">' + tr('expiry') + ' ' + tr('daysLeft', { n: de }) + '</span>');
  if (dr != null && dr <= S.settings.remind.d1) out.push('<span class="pill ' + (dr <= S.settings.remind.d2 ? 'out' : 'buy') + '">' + tr('runsOut', { d: fmtDate(ro) }) + '</span>');
  return out.join('');
}
VIEWS.meds = function () {
  var list = medList(), hl = S.health || {};
  var h = '<section class="card"><div class="eyebrow">' + tr('medsT') + '</div><p style="margin:4px 0 0">' + tr('medsIntro') + '</p></section>';
  h += '<section class="card"><div class="sec-title"><h2>' + tr('healthT') + '</h2><button class="link" data-edit-health>' + tr('edit') + '</button></div><dl class="info" style="margin-top:10px">' +
    '<dt>' + tr('allergies') + '</dt><dd>' + (hl.allergies ? esc(hl.allergies) : '<span class="muted">' + tr('notSet') + '</span>') + '</dd>' +
    '<dt>' + tr('gp') + '</dt><dd>' + (hl.gp ? esc(hl.gp) : '<span class="muted">' + tr('notSet') + '</span>') + '</dd>' +
    '<dt>' + tr('pharmacy') + '</dt><dd>' + (hl.pharmacy ? esc(hl.pharmacy) : '<span class="muted">' + tr('notSet') + '</span>') + '</dd></dl></section>';
  if (!list.length) h += '<div class="card empty">' + tr('noMeds') + '</div>';
  var people = {}; list.forEach(function (m) { var p = m.person || tr('household'); (people[p] = people[p] || []).push(m); });
  Object.keys(people).sort().forEach(function (p) {
    h += '<div class="group"><h3><span>' + esc(p) + '</span><span class="num">' + people[p].length + '</span></h3><div class="list">' +
      people[p].sort(function (a, b) { return a.name.localeCompare(b.name); }).map(function (m) {
        var est = medEst(m), nl = (S.leaf[m.id] || []).length, ro = medRunOut(m);
        return '<button class="row" data-med="' + esc(m.id) + '"><span class="shelf ' + (m.rx ? 'red' : 'green') + '"></span><span class="nm">' + esc(m.name) + (m.strength ? ' <span class="muted">' + esc(m.strength) + '</span>' : '') + '</span>' +
          '<span class="right">' + medPill(m) + '</span><span class="sub"><span class="t">' + (m.dose ? esc(m.dose) : tr('noDose')) + '</span></span>' +
          '<span class="sub"><span class="t num">' + tr('approxLeft', { n: nfmt(est), f: esc(formName(m.form || 'tablet')) }) + (ro ? ' · ' + tr('runsOut', { d: fmtDate(ro) }) : '') + ' · ' + (nl ? tr('leafCount', { n: nl }) : tr('leafNone')) + '</span></span></button>';
      }).join('') + '</div></div>';
  });
  h += '<div class="btns"><button class="btn primary" data-add-med>' + tr('addMed') + '</button></div>';
  h += acc('rulesT', '<ul class="rules">' + T[S.lang].rules.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>', true);
  var hl = (T[S.lang] || T.en).howLeaf, cm = cty();
  if (ctyCode() !== 'IE') hl = hl.map(function (r, i) { return i === 1 ? ctx('uiLeaf1', { reg: cm.med + ' (' + cm.medUrl + ')' }) : i === 2 ? ctx('uiLeaf2') : r; });
  h += acc('howLeafT', '<ol class="rules">' + hl.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ol>' +
    (ctyCode() === 'IE' ? '<p class="small" style="margin:0"><a href="https://www.hpra.ie/" target="_blank" rel="noopener" data-ext>hpra.ie</a> · <a href="https://www.ema.europa.eu/" target="_blank" rel="noopener" data-ext>ema.europa.eu</a> · ' +
    '<a href="https://www2.hse.ie/medicines/how-to-find-your-patient-information-leaflet-online" target="_blank" rel="noopener" data-ext>HSE</a></p>' :
    '<p class="small" style="margin:0"><a href="https://' + esc(cm.medUrl) + '/" target="_blank" rel="noopener" data-ext>' + esc(cm.medUrl) + '</a> · <a href="https://www.ema.europa.eu/" target="_blank" rel="noopener" data-ext>ema.europa.eu</a></p>') +
    '<p class="help" style="margin:0">' + esc(tr('leafLocal')) + '</p>');
  return h;
};
var openMed = null;
function medSheet(id) {
  var m = S.meds[id]; if (!m) return; openMed = id;
  var people = medList().map(function (x) { return x.person; }).filter(function (p, i, a) { return p && a.indexOf(p) === i; });
  var files = S.leaf[id] || [];
  function f(idk, label, val, extra) { return '<div class="field"><label for="' + idk + '">' + label + '</label><input class="input" id="' + idk + '" value="' + esc(val == null ? '' : val) + '"' + (extra || '') + '></div>'; }
  var h = '<div class="eyebrow">' + tr('medsT') + '</div>' +
    f('m-name', tr('medName'), m.name, ' style="font:600 19px/1.2 var(--f-display)"') +
    '<div class="grid2">' + f('m-strength', tr('strength'), m.strength) + f('m-person', tr('person'), m.person, ' list="m-people" placeholder="' + esc(tr('household')) + '"') + '</div>' +
    '<datalist id="m-people">' + people.map(function (p) { return '<option value="' + esc(p) + '">'; }).join('') + '</datalist>' +
    '<div class="field"><label for="m-dose">' + tr('doseLabel') + '</label><textarea class="input" id="m-dose" rows="2">' + esc(m.dose || '') + '</textarea><p class="help">' + esc(tr('doseHint')) + '</p></div>' +
    '<div class="grid2">' + f('m-qty', tr('inStockNow'), m.qty, ' inputmode="decimal"') +
    '<div class="field"><label for="m-form">' + tr('form') + '</label><select class="input" id="m-form">' + FORMS.map(function (x) { return '<option value="' + x + '"' + ((m.form || 'tablet') === x ? ' selected' : '') + '>' + esc(formName(x)) + '</option>'; }).join('') + '</select></div>' +
    f('m-perday', tr('perDayLabel'), m.perDay, ' inputmode="decimal"') +
    '<div class="field"><label for="m-exp">' + tr('medExp') + '</label><input class="input" type="date" id="m-exp" value="' + esc(m.exp || '') + '"></div></div>' +
    '<label class="switch" for="m-rx"><span>' + tr('rx') + '</span><input type="checkbox" id="m-rx"' + (m.rx ? ' checked' : '') + '></label>' +
    '<div class="field"><label for="m-notes">' + tr('notesLbl') + '</label><textarea class="input" id="m-notes" rows="2">' + esc(m.notes || '') + '</textarea></div>' +
    '<div class="field"><span class="flabel">' + tr('leaflets') + '</span>' +
    (files.length ? '<ul class="ing">' + files.map(function (x, i) { return '<li><span>' + esc(x.n) + '</span><span class="btns" style="gap:12px"><button class="link" data-leaf-open="' + i + '">' + tr('openLeaf') + '</button><button class="link" style="color:var(--bad)" data-leaf-del="' + i + '">' + tr('delLeaf') + '</button></span></li>'; }).join('') + '</ul>' : '<p class="muted small" style="margin:0">' + tr('leafNone') + '</p>') +
    (NB && NB.pickLeaflet ? '<div class="btns" style="margin-top:6px"><button class="btn" data-leaf-add="file">' + tr('addPdf') + '</button><button class="btn" data-leaf-add="photo">' + tr(isWin() ? 'addPhoto' : 'takePhoto') + '</button></div>' : '<p class="help">' + tr('leafApp') + '</p>') + '</div>' +
    '<div class="btns" style="justify-content:space-between"><button class="btn danger" data-del-med>' + tr('delMed') + '</button><button class="btn primary" data-close>' + tr('done') + '</button></div>';
  openSheet(h);
}
function medField(k, v) {
  var m = S.meds[openMed]; if (!m) return;
  if (k === 'qty') { m.qty = v; m.qtyAt = todayIso(); } else m[k] = v;
  m.ts = now(); save();
}
function healthSheet() {
  var hl = S.health || {};
  openSheet('<div class="eyebrow">' + tr('medsT') + '</div><h2>' + tr('healthT') + '</h2>' +
    '<div class="field"><label for="h-allergies">' + tr('allergies') + '</label><textarea class="input" id="h-allergies" rows="3">' + esc(hl.allergies || '') + '</textarea></div>' +
    '<div class="field"><label for="h-gp">' + tr('gp') + '</label><input class="input" id="h-gp" value="' + esc(hl.gp || '') + '"></div>' +
    '<div class="field"><label for="h-pharmacy">' + tr('pharmacy') + '</label><input class="input" id="h-pharmacy" value="' + esc(hl.pharmacy || '') + '"></div>' +
    '<div class="btns" style="justify-content:flex-end"><button class="btn primary" data-close>' + tr('done') + '</button></div>');
}
window.onLeafletAdded = function (medId, file, mime) {
  if (!file) return;
  var list = S.leaf[medId] || (S.leaf[medId] = []);
  var n = (mime === 'application/pdf' ? 'PDF' : tr('photo')) + ' ' + (list.length + 1) + ' · ' + fmtDate(todayIso());
  list.push({ f: file, m: mime, n: n }); save(true); toast(tr('leafSaved'));
  if (openMed === medId) medSheet(medId);
};
window.onLeafletError = function () { toast(tr('noViewer')); };

/* ---------- Guide ---------- */
VIEWS.guide = function () {
  var s = S.settings, t = totals(), need = nPeople() * s.waterL, need180 = need * s.days;
  var h = prepHub() + acc('phasesT', D.phases.map(function (p, i) {
    return '<div class="phase"><span class="pn">' + (i + 1) + '</span><h3>' + esc(L(p.goal)) + ' <span class="muted small">· ' + esc(L(p.name).replace(/^\d\s*•\s*/, '')) + '</span></h3>' +
      '<p>' + esc(L(p.buy)) + '</p><p class="muted small">' + tr('spend') + ': ' + esc(p.spend) + '</p><p class="small"><b>' + tr('check') + ':</b> ' + esc(L(p.check)) + '</p></div>'; }).join(''), true);
  h += acc('waterT', '<dl class="kv"><dt>' + tr('waterNeed') + '</dt><dd>' + nfmt(need) + uL() + '</dd><dt>' + tr('water180', { d: s.days }) + '</dt><dd>' + nfmt(need180, 0) + uL() + '</dd>' +
    '<dt>' + tr('waterStored') + '</dt><dd>' + nfmt(t.waterL, 0) + uL() + ' · ' + nfmt(Math.floor(t.waterDays), 0) + ' ' + tr('days') + '</dd><dt>' + tr('waterGap', { d: s.days }) + '</dt><dd>' + nfmt(Math.max(0, need180 - t.waterL), 0) + uL() + '</dd></dl>' +
    '<p class="muted small" style="margin:0">' + tr('waterHow') + '</p>' +
    '<div class="ginfo" data-water-why><h3>' + esc(tr('sealedVsT')) + '</h3>' + whyWater(false).map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '</div>' + D.water.map(info).join(''));
  h += acc('storeT', D.instr.map(info).join(''));
  h += acc('limitsT', '<div class="note">' + esc(L(D.text.limits)) + '</div>');
  h += acc('aboutT', aboutCard().replace('<section class="card about" id="about">', '<div class="about">').replace(/<\/section>$/, '</div>'));
  h += acc('ossT', '<p class="small" style="margin:0">' + esc(tr('ossIntro')) + '</p>' + (window.OSS_LICENSES || []).map(function (x) {
      return '<div class="ginfo"><h3>' + esc(x.n) + ' <span class="muted small">' + esc(x.v) + '</span></h3><p class="muted small">' + esc(x.c) + ' · Apache License 2.0 · ' +
        '<a href="' + esc(x.u) + '" target="_blank" rel="noopener" data-ext>' + esc(x.u.replace(/^https:\/\//, '')) + '</a></p></div>'; }).join('') +
    '<details class="how"><summary>Apache License 2.0</summary><pre class="lic">' + esc(window.APACHE_2_TEXT || '') + '</pre></details>');
  h += acc('sourcesT', D.sources.map(function (x) { return '<div class="ginfo"><h3>' + (x.url ? '<a href="' + esc(x.url) + '" target="_blank" rel="noopener" data-ext>' + esc(L(x.t)) + '</a>' : esc(L(x.t))) + '</h3><p class="muted small">' + esc(L(x.d)) + '</p></div>'; }).join(''));
  return h;
};
function acc(k, body, open) { return '<details class="acc"' + (open ? ' open' : '') + '><summary><h2>' + tr(k) + '</h2></summary><div class="accbody">' + body + '</div></details>'; }
function info(x) { return '<div class="ginfo"><h3>' + esc(L(x.t)) + '</h3><p>' + esc(L(x.d)) + '</p></div>'; }

/* ---------- Settings ---------- */
VIEWS.settings = function () {
  var s = S.settings, r = s.remind;
  function nf(id, k, v, step) { return '<div class="field"><label for="' + id + '">' + tr(k) + '</label><input class="input num" id="' + id + '" inputmode="decimal" data-set="' + id + '" value="' + esc(v) + '"></div>'; }
  function sel(id, k, v) { return '<div class="field"><label for="' + id + '">' + tr(k) + '</label><select class="input" id="' + id + '" data-set="' + id + '">' +
    RATIONS.map(function (x) { return '<option value="' + x + '"' + (x === v ? ' selected' : '') + '>' + nfmt(x, 0) + ' ' + uK() + '</option>'; }).join('') + '</select></div>'; }
  function help(k) { return '<p class="help">' + esc(tr(k)) + '</p>'; }
  var h = '<section class="card" style="display:flex;flex-direction:column;gap:12px"><h2>' + esc(ctx('country')) + '</h2>' + countrySelect('s-country', 'data-set="s-country"') + help('c.countryHelp') + (ctyCode() !== 'IE' ? '<div class="note info small">' + esc(ctx('priceNote', { n: Math.round(plRatio() * 100) })) + '</div>' : '') + '</section>';
  h += '<section class="card" style="display:flex;flex-direction:column;gap:14px"><h2>' + tr('household') + '</h2>' +
    '<div class="hgroup"><div class="grid2">' + nf('s-adults', 'adults', s.adults) + nf('s-children', 'children', s.children) + '</div>' + help('helpPeople') + '</div>' +
    '<div class="hgroup"><div class="grid2">' + nf('s-babies', 'babies', s.babies || 0) + nf('s-pets', 'pets', s.pets || 0) + '</div>' + help('helpBabiesPets') + '</div>' +
    '<div class="hgroup">' + nf('s-days', 'planDays', s.days) + help('helpDays') + '</div>' +
    '<div class="hgroup"><div class="grid2">' + sel('s-ra', 'rationA', s.rA) + sel('s-rc', 'rationC', s.rC) + '</div>' + help('helpRation') + '</div>' +
    '<div class="hgroup">' + nf('s-water', 'waterPP', s.waterL) + help('helpWater') + '</div>' +
    '<div class="note info">' + esc(tr('scaleNote')) + '</div></section>';
  h += '<section class="card" id="sync" style="display:flex;flex-direction:column;gap:12px"><h2>' + tr('syncT') + '</h2><p class="help" style="margin:0">' + esc(tr('syncIntro')) + '</p>' +
    '<div class="syncgrid"><button class="btn primary" data-send-file>' + tr(window.RZ_PLATFORM === 'ios' ? 'sendFileIos' : isWin() ? 'saveFileWin' : 'sendFile') + '</button><button class="btn" data-import>' + tr('openFile') + '</button>' +
    '<button class="btn" data-show-qr>' + tr('showQr') + '</button>' + (isWin() ? '' : '<button class="btn" data-scan-qr>' + tr('scanQr') + '</button>') + '</div>' +
    (isWin() ? '<p class="help" style="margin:0">' + esc(tr('winQrNote')) + '</p>' : '') +
    (NB ? '' : '<p class="help" style="margin:0">' + tr('qrOnlyApp') + '</p>') +
    '<div class="note info small">' + esc(tr('syncFirst')) + '</div>' +
    '<p class="help num" style="margin:0">' + tr('hhCode', { c: esc(S.hh.slice(0, 6).toUpperCase()), d: esc(S.dev.toUpperCase()) }) +
    (S.lastSync ? ' · ' + tr('lastSync', { d: dShort(new Date(S.lastSync), true) }) : '') + '</p></section>';
  h += '<section class="card" style="display:flex;flex-direction:column;gap:12px"><h2>' + tr('monthlyPlan') + '</h2><div class="grid2">' + nf('s-budget', 'monthBudget', toCur(s.budget)) +
    '<div class="field"><label for="s-start">' + tr('startMonth') + '</label><input class="input" type="month" id="s-start" data-set="s-start" value="' + esc(s.planStart) + '"></div></div></section>';
  h += '<section class="card" style="display:flex;flex-direction:column;gap:12px"><h2>' + tr('reminders') + '</h2>' +
    '<label class="switch" for="s-ron"><span>' + tr('remindOn') + '</span><input type="checkbox" id="s-ron" data-set="s-ron"' + (r.on ? ' checked' : '') + '></label>' +
    '<div class="grid2">' + nf('s-d1', 'first', r.d1) + nf('s-d2', 'second', r.d2) + nf('s-hour', 'hour', r.hour) + '</div>' +
    (NB ? '<div class="btns"><button class="btn" data-test-notif>' + tr('testNotif') + '</button></div>' : '<p class="muted small" style="margin:0">' + tr('notifBrowser') + '</p>') + '</section>';
  h += bkCard();
  h += '<section class="card" style="display:flex;flex-direction:column;gap:12px"><h2>' + tr('data') + '</h2><div class="btns">' +
    '<button class="btn primary" data-export>' + tr('exportB') + '</button><button class="btn" data-import>' + tr('importB') + '</button><button class="btn" data-csv>' + tr('exportCsv') + '</button></div>' +
    '<div class="btns"><button class="btn danger" data-reset>' + tr('reset') + '</button></div><input type="file" id="filein" accept=".json,application/json" aria-label="' + esc(tr('openFile')) + '" hidden></section>';
  h += '<section class="card" style="display:flex;flex-direction:column;gap:12px"><h2>' + tr('manualT') + '</h2><div class="btns"><button class="btn" data-open-manual>' + tr('openManual') + '</button></div></section>';
  h += aboutCard();
  return h;
};
/* ---------- Help / user manual (offline, from manual.js) ---------- */
var HELP_FOR = { stock: 'stock', meds: 'meds', rations: 'rations', monthly: 'monthly', guide: 'guide', settings: 'settings', skills: 'prep', scen: 'prep', bags: 'prep', fam: 'prep', maint: 'prep', print: 'prep', em: 'emergency' };
function mdInline(t) { return esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
function mdBlock(src) {
  var out = [], list = null;
  function flush() { if (list) { out.push('</' + list + '>'); list = null; } }
  src.split('\n').forEach(function (ln) {
    var m;
    if (!ln.trim()) { flush(); return; }
    if (ln.indexOf('### ') === 0) { flush(); out.push('<h3>' + mdInline(ln.slice(4)) + '</h3>'); return; }
    if (ln.indexOf('! ') === 0) { flush(); out.push('<div class="note">' + mdInline(ln.slice(2)) + '</div>'); return; }
    if (ln.indexOf('- ') === 0) { if (list !== 'ul') { flush(); out.push('<ul>'); list = 'ul'; } out.push('<li>' + mdInline(ln.slice(2)) + '</li>'); return; }
    if ((m = ln.match(/^\d+\. (.*)$/))) { if (list !== 'ol') { flush(); out.push('<ol>'); list = 'ol'; } out.push('<li>' + mdInline(m[1]) + '</li>'); return; }
    flush(); out.push('<p>' + mdInline(ln) + '</p>');
  });
  flush();
  return out.join('');
}
function manualSecs() { var M = window.MANUAL || {}; return ctyCached('man', M[S.lang] || M.en || [], false); }
VIEWS.help = function () {
  var secs = manualSecs();
  var h = '<div class="helphead"><button class="btn sm" data-help-back>‹ ' + esc(tr('back')) + '</button><h2>' + esc(tr('manualT')) + '</h2></div>';
  h += '<section class="card manual-toc" id="m-toc"><h3>' + esc(tr('contents')) + '</h3><p class="help" style="margin:0 0 6px">' + esc(tr('manualIntro')) + '</p><ol>' +
    secs.map(function (x) { return '<li><button class="linkish" data-help-sec="' + esc(x.id) + '">' + esc(x.t.replace(/^\d+\.\s*/, '')) + '</button></li>'; }).join('') + '</ol></section>';
  h += secs.map(function (x) {
    return '<section class="card manual" id="m-' + esc(x.id) + '"><h2>' + esc(x.t) + '</h2>' + mdBlock(x.b) +
      '<p class="totop"><button class="linkish small" data-help-sec="toc">↑ ' + esc(tr('toTop')) + '</button></p></section>';
  }).join('');
  return h;
};
function helpScroll(id) { var el = document.getElementById('m-' + id), top = document.querySelector('.top'); if (!el) return;
  window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - (top ? top.offsetHeight : 0) - 10)); }
function openHelp(sec) {
  if (S.ui.tab !== 'help') S.ui.helpFrom = S.ui.tab;
  go('help');
  if (sec) helpScroll(sec);
}
function closeHelp() { var f = S.ui.helpFrom; go(f && f !== 'help' && VIEWS[f] ? f : 'home'); }
/* ---------- Preparedness: skills, emergency checklists, grab bags, family plan, maintenance, print ---------- */
var PREP_STR = {
  en: { prepT: 'Be ready', refT: 'Reference', skillsT: 'Skills', skillsSub: 'How-to cards: fire, water, first aid, warmth and more', scenT: 'Emergency checklists', scenSub: 'What to do now: power cut, storm, flood and more',
    bagsT: 'Grab bags', bagsSub: 'A 72-hour bag for each person', famT: 'Family plan', famSub: 'Contacts, meeting places, shut-offs', maintT: 'Maintenance', maintSub: 'Regular checks, with reminders',
    printT: 'Print or save as PDF', printSub: 'A paper copy for when phones are dead', searchSkills: 'Search skills', noResults: 'Nothing found', cardsN: '{n} cards',
    skillNote: 'Short reminders based on official Irish and international guidance. They are not training: in an emergency call 112 or 999.', srcT: 'Sources for skills and checklists',
    tickedN: '{a} of {b} done', clearTicks: 'Clear ticks', numbersT: 'Emergency numbers', num112: 'Emergency services', numEsb: 'ESB Networks: power faults, fallen wires', numGas: 'Gas Networks Ireland: gas leaks', numWater: 'Uisce Éireann: water supply',
    bagsIntro: 'Keep one bag per person near the door, ready to take if you have to leave. Items the household shares are listed in the first bag.', bagsSetup: 'Create one bag per person ({n})',
    addBag: 'Add a bag', removeBag: 'Remove this bag', removeBagQ: 'Remove this bag and its ticks?', bagName: 'Bag name', bagN: 'Bag {n}', bagPersonal: 'Personal', bagShared: 'Shared (household)', bagBaby: 'Baby', bagPet: 'Pets', bagsReady: '{a} of {b} bags complete',
    famIntro: 'Fill this in together so everyone knows the plan. It stays on this phone, syncs like the rest, and you can print it.', famContacts: 'Contacts', addContact: 'Add contact', cName: 'Name', cPhone: 'Phone', cRole: 'Who they are (e.g. contact outside the area)', removeContact: 'Remove contact',
    famMeet: 'Meeting places', meetNear: 'Near home (e.g. a neighbour\'s gate)', meetFar: 'Outside the area, if you can\'t get home', famKids: 'Children: who collects them, and from where', famHome: 'Your home', eircode: 'Eircode', mprn: 'MPRN (on the electricity bill)', gprn: 'GPRN (on the gas bill)',
    stopcockAt: 'Water stopcock is at', gasAt: 'Gas meter and valve are at', fuseAt: 'Fuse board is at', famOthers: 'Neighbours and relatives to check on', famPets: 'Plan for pets', famNotes: 'Other notes',
    maintIntro: 'Tap Done after each check. A reminder comes when the next one is due, at your reminder hour (Settings).', maintDone: 'Done today', maintNever: 'Not started', maintLast: 'Last done {d}', maintNext: 'Next {d}', maintOverdue: 'Due now', everyN: 'Every {n} days', maintRemind: 'Remind me', maintDueN: '{n} due',
    printIntro: 'Choose what to include, then print it or save it as a PDF. Keep the paper copy with your documents, and print a new one after big changes.', printGo: 'Print / save as PDF',
    pFam: 'Family plan and emergency numbers', pMeds: 'Medicines and allergies', pStock: 'Stock list', pBags: 'Grab bag checklists', pScen: 'Emergency checklists', pSkills: 'Skill cards (many pages)',
    printedOn: 'Printed {d}', colItem: 'Item', colHave: 'Have', colTarget: 'Target', colWhere: 'Stored', colExp: 'Expiry', colFor: 'For', colDose: 'Dose (from label)', colRx: 'Prescription', yes: 'Yes',
    householdLine: '{a} adults, {c} children, {b} babies, {p} pets · {d} planning days', homeNow: 'Emergency now?', homeNowSub: 'Open a checklist:', maintHome: 'Maintenance due: {n}', openList: 'Open' },
  ro: { prepT: 'Fii pregătit', refT: 'Referințe', skillsT: 'Abilități', skillsSub: 'Fișe practice: foc, apă, prim ajutor, căldură și altele', scenT: 'Liste pentru urgențe', scenSub: 'Ce faci acum: pană de curent, furtună, inundație și altele',
    bagsT: 'Rucsacuri de urgență', bagsSub: 'Un rucsac pentru 72 de ore pentru fiecare persoană', famT: 'Planul familiei', famSub: 'Contacte, locuri de întâlnire, robinete principale', maintT: 'Întreținere', maintSub: 'Verificări regulate, cu mementouri',
    printT: 'Tipărește sau salvează PDF', printSub: 'O copie pe hârtie pentru când telefoanele sunt descărcate', searchSkills: 'Caută în abilități', noResults: 'Nu s-a găsit nimic', cardsN: '{n} fișe',
    skillNote: 'Mementouri scurte bazate pe ghiduri oficiale irlandeze și internaționale. Nu înlocuiesc instruirea: în caz de urgență sună la 112 sau 999.', srcT: 'Surse pentru abilități și liste',
    tickedN: '{a} din {b} bifate', clearTicks: 'Șterge bifele', numbersT: 'Numere de urgență', num112: 'Servicii de urgență', numEsb: 'ESB Networks: defecțiuni, cabluri căzute', numGas: 'Gas Networks Ireland: scurgeri de gaz', numWater: 'Uisce Éireann: alimentarea cu apă',
    bagsIntro: 'Ține câte un rucsac pentru fiecare persoană lângă ușă, gata de luat dacă trebuie să pleci. Obiectele comune ale casei sunt în primul rucsac.', bagsSetup: 'Creează câte un rucsac pentru fiecare persoană ({n})',
    addBag: 'Adaugă un rucsac', removeBag: 'Șterge acest rucsac', removeBagQ: 'Ștergi acest rucsac și bifele lui?', bagName: 'Numele rucsacului', bagN: 'Rucsacul {n}', bagPersonal: 'Personale', bagShared: 'Comune (casa)', bagBaby: 'Bebeluș', bagPet: 'Animale', bagsReady: '{a} din {b} rucsacuri complete',
    famIntro: 'Completați-l împreună, ca toată lumea să știe planul. Rămâne pe telefon, se sincronizează ca restul datelor și îl poți tipări.', famContacts: 'Contacte', addContact: 'Adaugă contact', cName: 'Nume', cPhone: 'Telefon', cRole: 'Cine este (ex. contactul din afara zonei)', removeContact: 'Șterge contactul',
    famMeet: 'Locuri de întâlnire', meetNear: 'Lângă casă (ex. poarta unui vecin)', meetFar: 'În afara zonei, dacă nu poți ajunge acasă', famKids: 'Copiii: cine îi ia și de unde', famHome: 'Casa ta', eircode: 'Eircode', mprn: 'MPRN (pe factura de curent)', gprn: 'GPRN (pe factura de gaz)',
    stopcockAt: 'Robinetul principal de apă e la', gasAt: 'Contorul și robinetul de gaz sunt la', fuseAt: 'Tabloul electric e la', famOthers: 'Vecini și rude de verificat', famPets: 'Planul pentru animale', famNotes: 'Alte note',
    maintIntro: 'Atinge Făcut după fiecare verificare. Mementoul vine când e scadentă următoarea, la ora mementourilor (Setări).', maintDone: 'Făcut azi', maintNever: 'Neînceput', maintLast: 'Ultima dată {d}', maintNext: 'Următoarea {d}', maintOverdue: 'De făcut acum', everyN: 'La fiecare {n} zile', maintRemind: 'Amintește-mi', maintDueN: '{n} de făcut',
    printIntro: 'Alege ce să includă, apoi tipărește sau salvează ca PDF. Ține copia pe hârtie cu documentele și tipărește una nouă după schimbări mari.', printGo: 'Tipărește / salvează PDF',
    pFam: 'Planul familiei și numere de urgență', pMeds: 'Medicamente și alergii', pStock: 'Lista stocului', pBags: 'Listele rucsacurilor', pScen: 'Liste pentru urgențe', pSkills: 'Fișele de abilități (multe pagini)',
    printedOn: 'Tipărit {d}', colItem: 'Articol', colHave: 'Ai', colTarget: 'Țintă', colWhere: 'Depozitat', colExp: 'Expiră', colFor: 'Pentru', colDose: 'Doză (de pe etichetă)', colRx: 'Cu rețetă', yes: 'Da',
    householdLine: '{a} adulți, {c} copii, {b} bebeluși, {p} animale · {d} zile de plan', homeNow: 'Urgență acum?', homeNowSub: 'Deschide o listă:', maintHome: 'Întreținere de făcut: {n}', openList: 'Deschide' },
  pl: { prepT: 'Bądź gotowy', refT: 'Informacje', skillsT: 'Umiejętności', skillsSub: 'Karty „jak to zrobić”: ogień, woda, pierwsza pomoc, ciepło i więcej', scenT: 'Listy na sytuacje kryzysowe', scenSub: 'Co robić teraz: awaria prądu, burza, powódź i więcej',
    bagsT: 'Plecaki ewakuacyjne', bagsSub: 'Plecak na 72 godziny dla każdej osoby', famT: 'Plan rodziny', famSub: 'Kontakty, miejsca spotkań, zawory', maintT: 'Konserwacja', maintSub: 'Regularne kontrole z przypomnieniami',
    printT: 'Drukuj lub zapisz PDF', printSub: 'Papierowa kopia na wypadek rozładowanych telefonów', searchSkills: 'Szukaj w umiejętnościach', noResults: 'Nic nie znaleziono', cardsN: 'Karty: {n}',
    skillNote: 'Krótkie przypomnienia oparte na oficjalnych wytycznych irlandzkich i międzynarodowych. To nie szkolenie: w nagłym wypadku dzwoń pod 112 lub 999.', srcT: 'Źródła umiejętności i list',
    tickedN: 'Zrobione: {a} z {b}', clearTicks: 'Wyczyść zaznaczenia', numbersT: 'Numery alarmowe', num112: 'Służby ratunkowe', numEsb: 'ESB Networks: awarie, zerwane przewody', numGas: 'Gas Networks Ireland: wycieki gazu', numWater: 'Uisce Éireann: dostawy wody',
    bagsIntro: 'Trzymaj plecak dla każdej osoby przy drzwiach, gotowy do zabrania, gdy trzeba wyjść. Rzeczy wspólne są w pierwszym plecaku.', bagsSetup: 'Utwórz plecak dla każdej osoby ({n})',
    addBag: 'Dodaj plecak', removeBag: 'Usuń ten plecak', removeBagQ: 'Usunąć ten plecak i jego zaznaczenia?', bagName: 'Nazwa plecaka', bagN: 'Plecak {n}', bagPersonal: 'Osobiste', bagShared: 'Wspólne (dom)', bagBaby: 'Niemowlę', bagPet: 'Zwierzęta', bagsReady: 'Kompletne plecaki: {a} z {b}',
    famIntro: 'Wypełnijcie go razem, żeby wszyscy znali plan. Zostaje w telefonie, synchronizuje się jak reszta i można go wydrukować.', famContacts: 'Kontakty', addContact: 'Dodaj kontakt', cName: 'Imię', cPhone: 'Telefon', cRole: 'Kto to (np. kontakt spoza okolicy)', removeContact: 'Usuń kontakt',
    famMeet: 'Miejsca spotkań', meetNear: 'Blisko domu (np. brama sąsiada)', meetFar: 'Poza okolicą, jeśli nie da się wrócić do domu', famKids: 'Dzieci: kto je odbiera i skąd', famHome: 'Twój dom', eircode: 'Eircode', mprn: 'MPRN (na rachunku za prąd)', gprn: 'GPRN (na rachunku za gaz)',
    stopcockAt: 'Główny zawór wody jest', gasAt: 'Licznik i zawór gazu są', fuseAt: 'Skrzynka z bezpiecznikami jest', famOthers: 'Sąsiedzi i krewni do sprawdzenia', famPets: 'Plan dla zwierząt', famNotes: 'Inne uwagi',
    maintIntro: 'Po każdej kontroli dotknij Zrobione. Przypomnienie przyjdzie, gdy nadejdzie termin następnej, o godzinie przypomnień (Ustawienia).', maintDone: 'Zrobione dziś', maintNever: 'Nierozpoczęte', maintLast: 'Ostatnio {d}', maintNext: 'Następna {d}', maintOverdue: 'Do zrobienia', everyN: 'Co {n} dni', maintRemind: 'Przypominaj', maintDueN: 'Do zrobienia: {n}',
    printIntro: 'Wybierz, co dołączyć, a potem wydrukuj lub zapisz jako PDF. Trzymaj papierową kopię z dokumentami i drukuj nową po dużych zmianach.', printGo: 'Drukuj / zapisz PDF',
    pFam: 'Plan rodziny i numery alarmowe', pMeds: 'Leki i alergie', pStock: 'Lista zapasów', pBags: 'Listy plecaków ewakuacyjnych', pScen: 'Listy na sytuacje kryzysowe', pSkills: 'Karty umiejętności (wiele stron)',
    printedOn: 'Wydrukowano {d}', colItem: 'Pozycja', colHave: 'Masz', colTarget: 'Cel', colWhere: 'Miejsce', colExp: 'Ważność', colFor: 'Dla', colDose: 'Dawka (z etykiety)', colRx: 'Na receptę', yes: 'Tak',
    householdLine: 'Dorośli: {a}, dzieci: {c}, niemowlęta: {b}, zwierzęta: {p} · dni planu: {d}', homeNow: 'Sytuacja kryzysowa?', homeNowSub: 'Otwórz listę:', maintHome: 'Konserwacja do zrobienia: {n}', openList: 'Otwórz' },
  uk: { prepT: 'Будьте готові', refT: 'Довідка', skillsT: 'Навички', skillsSub: 'Картки «як зробити»: вогонь, вода, перша допомога, тепло й інше', scenT: 'Списки на випадок НС', scenSub: 'Що робити зараз: відключення світла, шторм, повінь та інше',
    bagsT: 'Тривожні валізки', bagsSub: 'Наплічник на 72 години для кожного', famT: 'Сімейний план', famSub: 'Контакти, місця зустрічі, крани й вимикачі', maintT: 'Обслуговування', maintSub: 'Регулярні перевірки з нагадуваннями',
    printT: 'Друк або PDF', printSub: 'Паперова копія на випадок, коли телефони розряджені', searchSkills: 'Пошук у навичках', noResults: 'Нічого не знайдено', cardsN: 'Карток: {n}',
    skillNote: 'Короткі нагадування на основі офіційних ірландських і міжнародних рекомендацій. Це не навчання: у надзвичайній ситуації телефонуйте 112 або 999.', srcT: 'Джерела для навичок і списків',
    tickedN: 'Виконано {a} з {b}', clearTicks: 'Зняти позначки', numbersT: 'Екстрені номери', num112: 'Екстрені служби', numEsb: 'ESB Networks: аварії, обірвані проводи', numGas: 'Gas Networks Ireland: витоки газу', numWater: 'Uisce Éireann: водопостачання',
    bagsIntro: 'Тримайте по наплічнику для кожного біля дверей, щоб узяти, якщо доведеться піти. Спільні речі родини — у першому наплічнику.', bagsSetup: 'Створити наплічник для кожного ({n})',
    addBag: 'Додати наплічник', removeBag: 'Видалити цей наплічник', removeBagQ: 'Видалити цей наплічник і його позначки?', bagName: 'Назва наплічника', bagN: 'Наплічник {n}', bagPersonal: 'Особисте', bagShared: 'Спільне (родина)', bagBaby: 'Немовля', bagPet: 'Тварини', bagsReady: 'Повних наплічників: {a} з {b}',
    famIntro: 'Заповніть разом, щоб усі знали план. Він зберігається на телефоні, синхронізується як усе інше, і його можна надрукувати.', famContacts: 'Контакти', addContact: 'Додати контакт', cName: "Ім'я", cPhone: 'Телефон', cRole: 'Хто це (напр. контакт поза місцевістю)', removeContact: 'Видалити контакт',
    famMeet: 'Місця зустрічі', meetNear: 'Біля дому (напр. хвіртка сусіда)', meetFar: 'Поза місцевістю, якщо не можна дістатися додому', famKids: 'Діти: хто їх забирає і звідки', famHome: 'Ваш дім', eircode: 'Eircode', mprn: 'MPRN (на рахунку за електрику)', gprn: 'GPRN (на рахунку за газ)',
    stopcockAt: 'Головний кран води:', gasAt: 'Лічильник і кран газу:', fuseAt: 'Електрощиток:', famOthers: 'Сусіди й родичі, яких треба навідати', famPets: 'План для тварин', famNotes: 'Інші нотатки',
    maintIntro: 'Після кожної перевірки торкніться «Зроблено». Нагадування прийде, коли настане час наступної, о годині нагадувань (Налаштування).', maintDone: 'Зроблено сьогодні', maintNever: 'Не розпочато', maintLast: 'Востаннє {d}', maintNext: 'Наступна {d}', maintOverdue: 'Час зробити', everyN: 'Кожні {n} дн.', maintRemind: 'Нагадувати', maintDueN: 'Треба зробити: {n}',
    printIntro: 'Оберіть, що включити, потім надрукуйте або збережіть як PDF. Тримайте паперову копію з документами й друкуйте нову після великих змін.', printGo: 'Друк / зберегти PDF',
    pFam: 'Сімейний план і екстрені номери', pMeds: 'Ліки й алергії', pStock: 'Список запасів', pBags: 'Списки тривожних валізок', pScen: 'Списки на випадок НС', pSkills: 'Картки навичок (багато сторінок)',
    printedOn: 'Надруковано {d}', colItem: 'Позиція', colHave: 'Є', colTarget: 'Мета', colWhere: 'Де', colExp: 'Термін', colFor: 'Для кого', colDose: 'Доза (з етикетки)', colRx: 'За рецептом', yes: 'Так',
    householdLine: 'Дорослих: {a}, дітей: {c}, немовлят: {b}, тварин: {p} · днів плану: {d}', homeNow: 'Надзвичайна ситуація?', homeNowSub: 'Відкрийте список:', maintHome: 'Треба обслужити: {n}', openList: 'Відкрити' },
  ga: { prepT: 'Bí réidh', refT: 'Tagairt', skillsT: 'Scileanna', skillsSub: 'Cártaí conas: tine, uisce, céadchabhair, teas agus tuilleadh', scenT: 'Seicliostaí éigeandála', scenSub: 'Cad atá le déanamh anois: briseadh cumhachta, stoirm, tuile agus tuilleadh',
    bagsT: 'Málaí éigeandála', bagsSub: 'Mála 72 uair do gach duine', famT: 'Plean teaghlaigh', famSub: 'Teagmhálacha, áiteanna cruinnithe, comhlaí múchta', maintT: 'Cothabháil', maintSub: 'Seiceálacha rialta, le meabhrúcháin',
    printT: 'Priontáil nó sábháil mar PDF', printSub: 'Cóip pháipéir do nuair a bhíonn fóin marbh', searchSkills: 'Cuardaigh scileanna', noResults: 'Níor aimsíodh aon rud', cardsN: '{n} cárta',
    skillNote: 'Meabhrúcháin ghearra bunaithe ar threoir oifigiúil Éireannach agus idirnáisiúnta. Ní oiliúint iad: in éigeandáil glaoigh ar 112 nó 999.', srcT: 'Foinsí do scileanna agus seicliostaí',
    tickedN: '{a} as {b} déanta', clearTicks: 'Glan na ticeanna', numbersT: 'Uimhreacha éigeandála', num112: 'Seirbhísí éigeandála', numEsb: 'ESB Networks: lochtanna cumhachta, sreanga tite', numGas: 'Gas Networks Ireland: sceitheadh gáis', numWater: 'Uisce Éireann: soláthar uisce',
    bagsIntro: 'Coinnigh mála amháin do gach duine in aice leis an doras, réidh le tógáil má chaithfidh tú imeacht. Tá earraí a roinneann an teaghlach liostaithe sa chéad mhála.', bagsSetup: 'Cruthaigh mála amháin do gach duine ({n})',
    addBag: 'Cuir mála leis', removeBag: 'Bain an mála seo', removeBagQ: 'An mála seo agus a thiceanna a bhaint?', bagName: 'Ainm an mhála', bagN: 'Mála {n}', bagPersonal: 'Pearsanta', bagShared: 'Comhroinnte (teaghlach)', bagBaby: 'Naíonán', bagPet: 'Peataí', bagsReady: '{a} as {b} mála iomlán',
    famIntro: 'Líonaigí é seo le chéile ionas go mbeidh an plean ar eolas ag cách. Fanann sé ar an bhfón seo, sioncronaíonn sé cosúil leis an gcuid eile, agus is féidir é a phriontáil.', famContacts: 'Teagmhálacha', addContact: 'Cuir teagmhálaí leis', cName: 'Ainm', cPhone: 'Fón', cRole: 'Cé hiad (m.sh. teagmhálaí lasmuigh den cheantar)', removeContact: 'Bain teagmhálaí',
    famMeet: 'Áiteanna cruinnithe', meetNear: 'In aice le baile (m.sh. geata comharsan)', meetFar: 'Lasmuigh den cheantar, mura féidir leat teacht abhaile', famKids: 'Leanaí: cé a bhailíonn iad, agus cén áit', famHome: 'Do theach', eircode: 'Eircode', mprn: 'MPRN (ar an mbille leictreachais)', gprn: 'GPRN (ar an mbille gáis)',
    stopcockAt: 'Tá an stopchoc uisce', gasAt: 'Tá an méadar agus comhla an gháis', fuseAt: 'Tá an clár fiúsanna', famOthers: 'Comharsana agus gaolta le seiceáil orthu', famPets: 'Plean do pheataí', famNotes: 'Nótaí eile',
    maintIntro: 'Tapáil Déanta tar éis gach seiceála. Tagann meabhrúchán nuair atá an chéad cheann eile le déanamh, ag uair do mheabhrúchán (Socruithe).', maintDone: 'Déanta inniu', maintNever: 'Gan tosú', maintLast: 'Déanta go deireanach {d}', maintNext: 'An chéad cheann eile {d}', maintOverdue: 'Le déanamh anois', everyN: 'Gach {n} lá', maintRemind: 'Cuir i gcuimhne dom', maintDueN: '{n} le déanamh',
    printIntro: 'Roghnaigh cad atá le cur isteach, ansin priontáil é nó sábháil mar PDF é. Coinnigh an chóip pháipéir le do dhoiciméid, agus priontáil ceann nua tar éis athruithe móra.', printGo: 'Priontáil / sábháil PDF',
    pFam: 'Plean teaghlaigh agus uimhreacha éigeandála', pMeds: 'Cógais agus ailléirgí', pStock: 'Liosta stoic', pBags: 'Seicliostaí málaí éigeandála', pScen: 'Seicliostaí éigeandála', pSkills: 'Cártaí scileanna (go leor leathanach)',
    printedOn: 'Priontáilte {d}', colItem: 'Mír', colHave: 'Agat', colTarget: 'Sprioc', colWhere: 'Stóráilte', colExp: 'Dáta éaga', colFor: 'Do', colDose: 'Dáileog (ón lipéad)', colRx: 'Ar oideas', yes: 'Tá',
    householdLine: '{a} duine fásta, {c} leanbh, {b} naíonán, {p} peata · {d} lá pleanála', homeNow: 'Éigeandáil anois?', homeNowSub: 'Oscail seicliosta:', maintHome: 'Cothabháil le déanamh: {n}', openList: 'Oscail' }
};
Object.keys(PREP_STR).forEach(function (lg) { if (T[lg]) Object.keys(PREP_STR[lg]).forEach(function (k) { T[lg][k] = PREP_STR[lg][k]; }); });

var SUB_PARENT = { skills: 'guide', scen: 'guide', bags: 'guide', fam: 'guide', maint: 'guide', print: 'guide' };
var PREP_ICONS = {
  skills: '<path d="M14.5 4.5c2 1.5 3 3.6 3 6a5.5 5.5 0 0 1-11 0c0-2 1-3.4 2-4.5.3 1.6 1.2 2.5 2.2 2.8-.4-2.2.6-4 3.8-4.3z"/><path d="M12 20.5v-4"/>',
  scen: '<path d="M9 4h6l1 2h3v14H5V6h3z"/><path d="M8.5 11.5l1.5 1.5 3-3M8.5 16.5h7"/>',
  bags: '<path d="M8 8V6a4 4 0 0 1 8 0v2"/><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M4 13h16M11 13v2h2v-2"/>',
  fam: '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9.5" r="2.5"/><path d="M3 19c0-3 2.2-5 5-5s5 2 5 5M13.5 19c.3-2.4 1.7-4 3.5-4 2.2 0 4 1.8 4 4"/>',
  maint: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L4 16.8 7.2 20l5.3-5.3a4 4 0 0 0 5.2-5.4l-2.4 2.4-2.4-.6-.6-2.4z"/>',
  print: '<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="7" rx="2"/><path d="M7 14h10v6H7z"/>'
};
function P() { var x = window.PREP || {}; return ctyCached('prep', x[S.lang] || x.en || { skills: [], scen: [], bag: [], maint: [] }, true); }
function linkTel(h) {
  return h.replace(/\u2063(\d(?:[\d ]*\d)?)|(1800 \d{2,3} \d{2,3}(?: \d{2,3})?|\b112\b|\b999\b)/g, function (m, a, b) { var n = a || b; return '<a class="tel" href="tel:' + n.replace(/ /g, '') + '" data-ext>' + n + '</a>'; });
}
function subHead(title) { return '<div class="helphead"><button class="btn sm" data-sub-back>‹ ' + esc(tr('back')) + '</button><h2>' + esc(title) + '</h2></div>'; }
function subBack() {
  if (S.ui.subFrom === 'em' && emOn()) { S.ui.subFrom = null; S.ui.skill = null; S.ui.scen = null; return go('em'); }
  if (S.ui.tab === 'skills' && S.ui.skill) { S.ui.skill = null; save(); render(); window.scrollTo(0, 0); return; }
  if (S.ui.tab === 'scen' && S.ui.scen) { S.ui.scen = null; save(); render(); window.scrollTo(0, 0); return; }
  go(S.ui.subFrom === 'em' && emOn() ? 'em' : 'guide');
}
/** The numbers to show for the household's country: [label, number]. Ireland keeps its named services. Elsewhere a
    utility line shows only where one number covers the country, or where the household saved one (Family plan). */
function numRows() {
  var c = cty(), ie = ctyCode() === 'IE', r = { e: [tr('num112'), c.em] };
  var u = function (lbl, co, n, saved) { var v = n || famNo(saved); return v ? [ctx(lbl) + (co && n ? ' · ' + co : ''), v] : null; };
  if (ie) { r.esb = [tr('numEsb'), c.power]; r.gas = [tr('numGas'), c.gas]; r.water = [tr('numWater'), c.water]; }
  else { r.esb = u('powerFault', c.powerCo, c.power, 'powerNo'); r.gas = u('gasLeak', c.gasCo, c.gas, 'gasNo'); r.water = u('waterSup', c.waterCo, c.water, 'waterNo'); }
  if (c.police) r.police = [ctx('police'), c.police];
  if (c.amb) r.amb = [ctx('amb'), c.amb];
  if (c.fire) r.fire = [ctx('fire'), c.fire];
  if (c.poison) r.poison = [ctx('poison'), c.poison];
  return r;
}
var NUM_ALL = ['e', 'police', 'amb', 'fire', 'poison', 'esb', 'gas', 'water'];
function numbersBox(keys) {
  var r = numRows(), full = !keys;
  return '<div class="numbox">' + (keys || NUM_ALL).filter(function (k) { return r[k]; }).map(function (k) {
    var x = r[k]; return '<div><span>' + esc(x[0]) + '</span><b>' + linkTel(String(x[1]).split(' / ').map(function (n) { return TEL_MARK + esc(n); }).join(' / ')) + '</b></div>'; }).join('') + '</div>' +
    (full && ctyCode() !== 'IE' && !(r.esb && r.gas && r.water) ? '<p class="muted small" style="margin:6px 2px 0">' + esc(ctx('saveHint')) + '</p>' : '') +
    (full ? '<p class="muted small" style="margin:4px 2px 0">' + esc(ctx('checked', { d: fmtDate(window.RZ_COUNTRY_CHECKED || '2026-11-15') })) + '</p>' : '');
}

/* hub at the top of the Guide tab */
function prepHub() {
  var due = maintDue().length, bs = bagStats(), sc = P().scen.length, sk = P().skills.reduce(function (a, s) { return a + s.cards.length; }, 0);
  var tiles = [['skills', 'skillsT', 'skillsSub', tr('cardsN', { n: sk })], ['scen', 'scenT', 'scenSub', String(sc)], ['bags', 'bagsT', 'bagsSub', bs.n ? tr('bagsReady', { a: bs.done, b: bs.n }) : ''],
    ['fam', 'famT', 'famSub', ''], ['maint', 'maintT', 'maintSub', due ? tr('maintDueN', { n: due }) : ''], ['print', 'printT', 'printSub', '']];
  return '<h2 class="hubtitle">' + esc(tr('prepT')) + '</h2><div class="tiles">' + tiles.map(function (t) {
    return '<button class="tile" data-open-sub="' + t[0] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + PREP_ICONS[t[0]] + '</svg><b>' + esc(tr(t[1])) + '</b><span>' + esc(tr(t[2])) + '</span>' +
      (t[3] ? '<em class="' + (t[0] === 'maint' ? 'due' : '') + '">' + esc(t[3]) + '</em>' : '') + '</button>'; }).join('') + '</div><h2 class="hubtitle">' + esc(tr('refT')) + '</h2>';
}

/* skills */
var skillQuery = '';
function cardHtml(c, open) { return '<details class="acc skill"' + (open ? ' open' : '') + ' id="sk-' + esc(c.id) + '"><summary><h2>' + esc(c.t) + '</h2></summary><div class="accbody manual">' + figHtml(c, 0) + linkTel(mdBlock(c.b)) + '</div></details>'; }
/* Step pictures (figs.js): one frame at a time, with the step it shows as the caption. */
function cardItems(c) { return c.b.split('\n').filter(function (l) { return /^(\d+\. |- )/.test(l); }); }
function findCard(id) { var r = null; P().skills.forEach(function (s) { s.cards.forEach(function (c) { if (c.id === id) r = c; }); }); return r; }
function figCaption(c, f) {
  var items = cardItems(c);
  return f.s.map(function (n) { var t = items[n - 1] || '', m = t.match(/^(\d+)\. /); return m ? '<b class="sn">' + m[1] + '.</b> ' + mdInline(t.slice(m[0].length)) : mdInline(t.slice(2)); }).join(' ');
}
function figHtml(c, i) {
  var fr = (window.FIGS || {})[c.id]; if (!fr || !fr.length) return '';
  i = Math.max(0, Math.min(fr.length - 1, i || 0));
  var cap = figCaption(c, fr[i]), plain = cap.replace(/<[^>]*>/g, '');
  var ch = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  return '<figure class="figs" data-fig="' + esc(c.id) + '" data-i="' + i + '"><div role="img" aria-label="' + esc(plain) + '">' + fr[i].v + '</div><figcaption>' + cap + '</figcaption>' +
    (fr.length > 1 ? '<div class="fignav"><button data-fig-step="-1" aria-label="' + esc(tr('figPrev')) + '"' + (i === 0 ? ' disabled' : '') + '>' + ch('M15 5l-7 7 7 7') + '</button>' +
      '<span class="figdots" aria-hidden="true">' + fr.map(function (x, j) { return '<i' + (j === i ? ' class="on"' : '') + '></i>'; }).join('') + '</span>' +
      '<button data-fig-step="1" aria-label="' + esc(tr('figNext')) + '"' + (i === fr.length - 1 ? ' disabled' : '') + '>' + ch('M9 5l7 7-7 7') + '</button></div>' : '') + '</figure>';
}
function figGo(fig, step) {
  var c = findCard(fig.dataset.fig), fr = (window.FIGS || {})[fig.dataset.fig]; if (!c || !fr) return;
  var i = +fig.dataset.i + step; if (i < 0 || i >= fr.length) return;
  var w = document.createElement('div'); w.innerHTML = figHtml(c, i); var n = w.firstChild; fig.parentNode.replaceChild(n, fig);
  var b = n.querySelector('[data-fig-step="' + step + '"]'); if (b && !b.disabled) b.focus(); else { b = n.querySelector('[data-fig-step]:not([disabled])'); if (b) b.focus(); }
}
var figTouch = null;
document.addEventListener('touchstart', function (e) { var f = e.target.closest && e.target.closest('.figs'); figTouch = f && e.touches.length === 1 ? { f: f, x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
document.addEventListener('touchend', function (e) {
  if (!figTouch || !e.changedTouches.length) return; var dx = e.changedTouches[0].clientX - figTouch.x, dy = e.changedTouches[0].clientY - figTouch.y, f = figTouch.f; figTouch = null;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) figGo(f, dx < 0 ? 1 : -1);
}, { passive: true });
function skillList() {
  var q = skillQuery.trim().toLowerCase(), skills = P().skills;
  if (q) {
    var hits = [];
    skills.forEach(function (s) { s.cards.forEach(function (c) { if ((s.t + ' ' + c.t + ' ' + c.b).toLowerCase().indexOf(q) >= 0) hits.push(c); }); });
    return hits.length ? hits.map(function (c) { return cardHtml(c, hits.length <= 3); }).join('') : '<p class="muted">' + esc(tr('noResults')) + '</p>';
  }
  return '<div class="list">' + skills.map(function (s) {
    return '<button class="row plain" data-skill="' + esc(s.id) + '"><span class="nm">' + esc(s.t) + '</span><span class="right muted small">' + esc(tr('cardsN', { n: s.cards.length })) + ' ›</span>' +
      '<span class="sub"><span class="t">' + esc(s.cards.map(function (c) { return c.t; }).join(' · ')) + '</span></span></button>'; }).join('') + '</div>';
}
VIEWS.skills = function () {
  var skills = P().skills, cur = S.ui.skill && skills.filter(function (s) { return s.id === S.ui.skill; })[0];
  if (cur) return subHead(cur.t) + '<div class="stack">' + cur.cards.map(function (c, i) { return cardHtml(c, i === 0); }).join('') + '</div>';
  return subHead(tr('skillsT')) + '<p class="help" style="margin:0 0 12px">' + esc(tr('skillNote')) + '</p>' +
    '<input class="input" id="sq" type="search" placeholder="' + esc(tr('searchSkills')) + '" aria-label="' + esc(tr('searchSkills')) + '" value="' + esc(skillQuery) + '" style="margin-bottom:12px">' +
    '<div class="stack" id="sklist">' + skillList() + '</div>' +
    '<div style="margin-top:14px">' + acc('srcT', (window.PREP_SRC || []).map(function (x) { return '<div class="ginfo"><h3><a href="' + esc(x.u) + '" target="_blank" rel="noopener" data-ext>' + esc(x.t) + '</a></h3></div>'; }).join('')) + '</div>';
};

/* emergency checklists */
var SCEN_NUM = { power: ['esb', 'e'], storm: ['esb', 'e'], flood: ['e', 'esb', 'gas'], boil: ['water'], evac: ['e'], gas: ['gas', 'e'] };
function scenTicks(id) { S.scen = S.scen || {}; return S.scen[id] || {}; }
function scenCount(s) { var n = 0; s.g.forEach(function (g) { n += g.i.length; }); return n; }
function scenDone(s) { var t = scenTicks(s.id); return Object.keys(t).filter(function (k) { return t[k]; }).length; }
VIEWS.scen = function () {
  var list = P().scen, cur = S.ui.scen && list.filter(function (s) { return s.id === S.ui.scen; })[0];
  if (!cur) return subHead(tr('scenT')) + '<div class="list">' + list.map(function (s) {
    var n = scenCount(s), dn = scenDone(s);
    return '<button class="row plain" data-scen="' + s.id + '"><span class="nm">' + esc(s.t) + '</span><span class="right muted small num">' + (dn ? esc(tr('tickedN', { a: dn, b: n })) : n) + ' ›</span></button>'; }).join('') + '</div>' +
    '<div style="margin-top:14px">' + numbersBox() + '</div>';
  return subHead(cur.t) + numbersBox(SCEN_NUM[cur.id]) + scenGroups(cur);
};
function scenGroups(cur) {
  var t = scenTicks(cur.id), n = scenCount(cur), dn = scenDone(cur), h = '';
  cur.g.forEach(function (g, gi) {
    h += '<section class="card ticks">' + (g.h ? '<h3>' + esc(g.h) + '</h3>' : '') + g.i.map(function (it, ii) {
      var k = gi + '.' + ii; return '<label class="tick"><input type="checkbox" data-scen-tick="' + cur.id + '|' + k + '"' + (t[k] ? ' checked' : '') + '><span>' + linkTel(mdInline(it)) + '</span></label>'; }).join('') + '</section>';
  });
  h += '<div class="btns" style="justify-content:space-between;align-items:center"><span class="muted small num" id="scencount">' + esc(tr('tickedN', { a: dn, b: n })) + '</span>' + (dn ? '<button class="btn" data-scen-reset="' + cur.id + '">' + esc(tr('clearTicks')) + '</button>' : '') + '</div>';
  return h;
}

/* grab bags */
function bagList() { S.bags = S.bags || {}; return Object.keys(S.bags).map(function (k) { return S.bags[k]; }).filter(function (b) { return b && !b.del; }).sort(function (a, b) { return (a.o || 0) - (b.o || 0); }); }
function bagItems(first) {
  var s = S.settings;
  return P().bag.filter(function (x) { return x.s === 'p' || (first && (x.s === 'h' || (x.s === 'b' && s.babies > 0) || (x.s === 't' && s.pets > 0))); });
}
function bagStats() { var bl = bagList(), done = 0; bl.forEach(function (b, i) { var it = bagItems(i === 0); if (it.every(function (x) { return bagHas(b, x.id); })) done++; }); return { n: bl.length, done: done }; }
/* Each tick is stored as [0|1, time] so two phones ticking different items in the same bag both keep their ticks when merged. */
function bagHas(b, id) { var v = (b.have || {})[id]; return Array.isArray(v) ? !!v[0] : !!v; }
function tickTs(b, id) { var v = (b.have || {})[id]; return Array.isArray(v) ? (v[1] || 0) : (v ? (b.ts || 1) : 0); }
function mergeBag(m, x) {
  var r = JSON.parse(JSON.stringify(m)), ch = false; r.have = r.have || {};
  Object.keys(x.have || {}).forEach(function (id) { var xv = x.have[id], xa = Array.isArray(xv) ? xv : [xv ? 1 : 0, x.ts || 1];
    if (xa[1] > tickTs(m, id)) { r.have[id] = xa; ch = true; } });
  if ((x.nts || 0) > (m.nts || 0)) { r.name = x.name; r.nts = x.nts; ch = true; }
  if (x.del && !m.del) { r.del = true; ch = true; }
  if ((x.wts || 0) > (m.wts || 0)) { r.who = x.who; r.bw = x.bw; r.wts = x.wts; if (r.who == null) delete r.who; if (r.bw == null) delete r.bw; ch = true; }
  if (ch) r.ts = Math.max(m.ts || 0, x.ts || 0);
  return ch ? r : null;
}
function newBag(name, o, who) { var id = 'b' + now().toString(36) + rid().slice(0, 3); S.bags[id] = { id: id, name: name, o: o, ts: now(), have: {} }; if (who) { S.bags[id].who = who; S.bags[id].wts = now(); } return id; }
/* Rough weights in grams for typical items, and about 1 kg for the bag itself. */
var BAG_W = { water: 2500, food: 1800, meds: 200, warm: 1000, hat: 400, shoes: 0, torch: 200, whistle: 20, foil: 60, hyg: 300, sanit: 200, eyes: 50, cable: 50, cash: 20, list: 20, pass: 250,
  radio: 400, aid: 500, pbank: 300, docs: 300, keys: 100, map: 150, tool: 200, purif: 150, bags: 200, tape: 200, tp: 150, pen: 100, fire: 100,
  nappy: 1200, formula: 1500, bclothes: 500, petfood: 2500, lead: 300, petrec: 50 };
var BAG_EMPTY = 1000;
/* Comfortable carrying limit, as a share of body weight: about a fifth for a fit adult, a tenth for a child,
   an older person or someone with a health condition. Default body weights are used when none is given. */
var BAG_WHO = { a: [0.2, 75], o: [0.1, 70], c: [0.1, 30] };
function bagWeight(b, items) {
  var full = BAG_EMPTY, now_ = BAG_EMPTY;
  items.forEach(function (x) { var w = BAG_W[x.id] || 0; full += w; if (bagHas(b, x.id)) now_ += w; });
  var who = BAG_WHO[b.who || 'a'], bw = b.bw || who[1], lim = bw * who[0] * 1000;
  return { full: full, now: now_, lim: lim, bw: bw, pc: Math.round(who[0] * 100), over: full - lim };
}
function kgf(g) { return nfmt(Math.round(g / 100) / 10, 1); }
VIEWS.bags = function () {
  var bl = bagList(), h = subHead(tr('bagsT')) + '<p class="help" style="margin:0 0 12px">' + esc(tr('bagsIntro')) + ' ' + esc(tr('bagWNote')) + '</p>';
  if (!bl.length) return h + '<button class="btn primary" data-bags-setup>' + esc(tr('bagsSetup', { n: Math.max(1, nPeople()) })) + '</button>';
  var groups = [['p', 'bagPersonal'], ['h', 'bagShared'], ['b', 'bagBaby'], ['t', 'bagPet']];
  h += '<div class="stack">' + bl.map(function (b, i) {
    var items = bagItems(i === 0), dn = items.filter(function (x) { return bagHas(b, x.id); }).length;
    return '<details class="acc"' + (bl.length === 1 || S.ui.bagOpen === b.id ? ' open' : '') + ' data-bag-acc="' + esc(b.id) + '"><summary><h2>' + esc(b.name || tr('bagN', { n: i + 1 })) + '</h2><span class="muted small num" style="margin-left:auto">' + dn + ' / ' + items.length + '</span></summary><div class="accbody">' +
      '<div class="bar ok" style="margin-bottom:10px"><i style="width:' + (items.length ? dn / items.length * 100 : 0) + '%"></i></div>' +
      '<div class="field"><label for="bagname-' + esc(b.id) + '">' + esc(tr('bagName')) + '</label><input class="input" id="bagname-' + esc(b.id) + '" data-bag-name="' + esc(b.id) + '" value="' + esc(b.name || '') + '" placeholder="' + esc(tr('bagN', { n: i + 1 })) + '"></div>' +
      bagWeightHtml(b, items) +
      groups.map(function (g) { var gi = items.filter(function (x) { return x.s === g[0]; }); if (!gi.length) return '';
        return '<div class="ticks"><h3>' + esc(tr(g[1])) + '</h3>' + gi.map(function (x) { var w = BAG_W[x.id] || 0;
          return '<label class="tick"><input type="checkbox" data-bag-tick="' + esc(b.id) + '|' + esc(x.id) + '"' + (bagHas(b, x.id) ? ' checked' : '') + '><span>' + esc(x.t) + (w >= 500 ? ' <span class="muted small num">≈ ' + kgf(w) + ' kg</span>' : '') + '</span></label>'; }).join('') + '</div>'; }).join('') +
      '<div class="btns" style="justify-content:flex-end"><button class="btn danger" data-bag-remove="' + esc(b.id) + '">' + esc(tr('removeBag')) + '</button></div></div></details>';
  }).join('') + '</div><div class="btns" style="margin-top:12px"><button class="btn" data-bag-add>' + esc(tr('addBag')) + '</button></div>';
  return h;
};

function bagWeightHtml(b, items) {
  var w = bagWeight(b, items), id = esc(b.id);
  return '<div class="grid2"><div class="field"><label for="bagwho-' + id + '">' + esc(tr('bagWho')) + '</label><select class="input" id="bagwho-' + id + '" data-bag-who="' + id + '">' +
    ['a', 'o', 'c'].map(function (k) { return '<option value="' + k + '"' + ((b.who || 'a') === k ? ' selected' : '') + '>' + esc(tr('who' + k.toUpperCase())) + '</option>'; }).join('') + '</select></div>' +
    '<div class="field"><label for="bagbw-' + id + '">' + esc(tr('bodyKg')) + '</label><input class="input num" id="bagbw-' + id + '" inputmode="numeric" data-bag-bw="' + id + '" value="' + (b.bw || '') + '" placeholder="' + BAG_WHO[b.who || 'a'][1] + '"></div></div>' +
    '<div class="note ' + (w.over > 0 ? 'warn' : 'info') + ' small" data-bag-weight="' + id + '"><b class="num">' + esc(tr(w.now > BAG_EMPTY ? 'bagWeight' : 'bagWeightFull', { full: kgf(w.full), now: kgf(w.now) })) + '</b><br>' +
    esc(tr('bagLimit', { lim: kgf(w.lim), pc: w.pc, bw: nfmt(w.bw, 0) })) + ' ' + esc(w.over > 0 ? tr('bagHeavy', { over: kgf(w.over) }) : tr('bagOk')) + '</div>';
}

/* Updates the weight note in place (no full redraw, so typing and focus aren't disturbed). */
function bagWeightRefresh(b) {
  var bl = bagList(), i = bl.indexOf(b), w = document.querySelector('[data-bag-weight="' + b.id + '"]'), bw = document.getElementById('bagbw-' + b.id);
  if (i < 0 || !w) return;
  var tmp = document.createElement('div'); tmp.innerHTML = bagWeightHtml(b, bagItems(i === 0));
  var nw = tmp.querySelector('[data-bag-weight]'); if (nw) w.parentNode.replaceChild(nw, w);
  if (bw) bw.placeholder = BAG_WHO[b.who || 'a'][1];
}

/** A country picker, names in the current language, sorted. */
function countrySelect(id, attrs) {
  var cur = ctyCode(), list = Object.keys(COUNTRIES).map(function (c) { return [c, ctyName(c)]; });
  try { var col = new Intl.Collator(loc()); list.sort(function (a, b) { return col.compare(a[1], b[1]); }); } catch (e) { list.sort(function (a, b) { return a[1] < b[1] ? -1 : 1; }); }
  return '<div class="field"><label class="sr" for="' + id + '">' + esc(ctx('country')) + '</label><select class="input" id="' + id + '" ' + (attrs || '') + '>' +
    list.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === cur ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></div>';
}

/* family plan */
var FAM_FIELDS = [['famMeet', [['meetNear', 'meetNear'], ['meetFar', 'meetFar']]], ['famKids', [['kids', null, true]]],
  ['famHome', [['eircode', 'eircode'], ['mprn', 'mprn'], ['gprn', 'gprn'], ['gasNo', 'c.gasNo'], ['powerNo', 'c.powerNo'], ['waterNo', 'c.waterNo'], ['stopcock', 'stopcockAt'], ['gasvalve', 'gasAt'], ['fuse', 'fuseAt']]],
  ['famOthers', [['others', null, true]]], ['famPets', [['pets', null, true]]], ['famNotes', [['notes', null, true]]]];
/** Family plan fields for the household's country: utility numbers only where the country has no national line,
    and the Irish meter and postcode names replaced by generic ones elsewhere. */
function famFields() {
  var c = cty(), ie = ctyCode() === 'IE', ren = { eircode: 'c.postcode', mprn: 'c.mprn', gprn: 'c.gprn' };
  return FAM_FIELDS.map(function (sec) {
    return [sec[0], sec[1].filter(function (x) { return !({ gasNo: c.gas, powerNo: c.power, waterNo: c.water })[x[0]] || !/No$/.test(x[0]); })
      .map(function (x) { return !ie && ren[x[0]] ? [x[0], ren[x[0]], x[2]] : x; })];
  });
}
function famContacts() { S.fam = S.fam || {}; var c = S.fam.contacts; return c && c.length ? c : [{ n: '', p: '', r: '' }]; }
VIEWS.fam = function () {
  var f = S.fam || {}, h = subHead(tr('famT')) + '<p class="help" style="margin:0 0 12px">' + esc(tr('famIntro')) + '</p>' + numbersBox();
  h += '<section class="card" style="display:flex;flex-direction:column;gap:12px;margin-top:12px"><h2>' + esc(tr('famContacts')) + '</h2>' + famContacts().map(function (c, i) {
    return '<div class="contact"><div class="grid2"><div class="field"><label for="fc-n-' + i + '">' + esc(tr('cName')) + '</label><input class="input" id="fc-n-' + i + '" value="' + esc(c.n) + '"></div>' +
      '<div class="field"><label for="fc-p-' + i + '">' + esc(tr('cPhone')) + '</label><input class="input num" id="fc-p-' + i + '" inputmode="tel" value="' + esc(c.p) + '"></div></div>' +
      '<div class="field"><label for="fc-r-' + i + '">' + esc(tr('cRole')) + '</label><input class="input" id="fc-r-' + i + '" value="' + esc(c.r) + '"></div>' +
      (i > 0 || c.n || c.p ? '<button class="link small" data-contact-remove="' + i + '">' + esc(tr('removeContact')) + '</button>' : '') + '</div>'; }).join('') +
    '<div class="btns"><button class="btn" data-contact-add>' + esc(tr('addContact')) + '</button></div></section>';
  famFields().forEach(function (sec) {
    h += '<section class="card" style="display:flex;flex-direction:column;gap:12px;margin-top:12px"><h2>' + esc(tr(sec[0])) + '</h2>' + sec[1].map(function (x) {
      var id = 'ff-' + x[0], v = esc(f[x[0]] || '');
      return '<div class="field">' + (x[1] ? '<label for="' + id + '">' + esc(tr(x[1])) + '</label>' : '<label class="sr" for="' + id + '">' + esc(tr(sec[0])) + '</label>') +
        (x[2] ? '<textarea class="input" rows="3" id="' + id + '">' + v + '</textarea>' : '<input class="input' + (/No$/.test(x[0]) ? ' num" inputmode="tel' : '') + '" id="' + id + '" value="' + v + '">') + '</div>'; }).join('') + '</section>';
  });
  return h;
};
function famSet(k, v) { S.fam = S.fam || {}; S.fam[k] = v; S.fam.ts = now(); save(); }
function famContact(i, k, v) { var c = famContacts().map(function (x) { return { n: x.n, p: x.p, r: x.r }; }); c[i][k] = v; famSet('contacts', c); }

/* maintenance */
function addDays(iso, n) { var p = iso.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2] + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function maintRec(id) { S.maint = S.maint || {}; return S.maint[id] || {}; }
function maintNext(x) { var r = maintRec(x.id); return r.last ? addDays(r.last, x.d) : null; }
function maintDue() { return P().maint.filter(function (x) { var r = maintRec(x.id), nx = maintNext(x); return nx && !r.off && daysTo(nx) <= 0; }); }
VIEWS.maint = function () {
  return subHead(tr('maintT')) + '<p class="help" style="margin:0 0 12px">' + esc(tr('maintIntro')) + '</p><div class="stack">' + P().maint.map(function (x) {
    var r = maintRec(x.id), nx = maintNext(x), due = nx && daysTo(nx) <= 0;
    var st = !r.last ? '<span class="pill">' + esc(tr('maintNever')) + '</span>' : due ? '<span class="pill exp">' + esc(tr('maintOverdue')) + '</span>' : '<span class="pill ok">' + esc(tr('maintNext', { d: fmtDate(nx) })) + '</span>';
    return '<section class="card maint"><div class="sec-title"><h3>' + esc(x.t) + '</h3>' + st + '</div>' +
      '<p class="muted small" style="margin:4px 0 10px">' + esc(tr('everyN', { n: x.d })) + (r.last ? ' · ' + esc(tr('maintLast', { d: fmtDate(r.last) })) : '') + '</p>' +
      '<div class="btns" style="justify-content:space-between;align-items:center"><label class="switch small" for="mt-' + x.id + '"><span>' + esc(tr('maintRemind')) + '</span><input type="checkbox" id="mt-' + x.id + '" data-maint-on="' + x.id + '"' + (r.off ? '' : ' checked') + '></label>' +
      '<button class="btn' + (due || !r.last ? ' primary' : '') + '" data-maint-done="' + x.id + '">' + esc(tr('maintDone')) + '</button></div></section>'; }).join('') + '</div>';
};
function maintSet(id, k, v) { S.maint = S.maint || {}; var r = S.maint[id] || {}; r[k] = v; r.ts = now(); S.maint[id] = r; save(); }

/* print / PDF */
var PRINT_KEYS = [['fam', 'pFam', true], ['meds', 'pMeds', true], ['stock', 'pStock', true], ['bags', 'pBags', true], ['scen', 'pScen', true], ['skills', 'pSkills', false]];
function printSel() { var p = S.ui.print || {}; var o = {}; PRINT_KEYS.forEach(function (k) { o[k[0]] = p[k[0]] == null ? k[2] : p[k[0]]; }); return o; }
VIEWS.print = function () {
  var sel = printSel();
  return subHead(tr('printT')) + '<p class="help" style="margin:0 0 12px">' + esc(tr('printIntro')) + '</p><section class="card ticks">' + PRINT_KEYS.map(function (k) {
    return '<label class="tick"><input type="checkbox" data-print-sel="' + k[0] + '"' + (sel[k[0]] ? ' checked' : '') + '><span>' + esc(tr(k[1])) + '</span></label>'; }).join('') + '</section>' +
    '<div class="btns" style="margin-top:12px"><button class="btn primary" data-print>' + esc(tr('printGo')) + '</button></div>';
};
function printHtml(bkPw) {
  var sel = printSel(), s = S.settings, e = esc, box = '<span class="bx"></span>', boxOn = '<span class="bx on">✓</span>';
  var h = '<!doctype html><html lang="' + S.lang + '"><head><meta charset="utf-8"><title>Rezerva</title><style>' +
    '@page{margin:14mm}body{font:10.5pt/1.4 -apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#111;margin:0}h1{font-size:18pt;margin:0}h2{font-size:14pt;margin:18px 0 6px;border-bottom:1.5px solid #111;padding-bottom:3px}' +
    'h3{font-size:11pt;margin:10px 0 4px}.sec{break-before:page}.sec:first-of-type{break-before:auto}table{border-collapse:collapse;width:100%;margin:4px 0 8px}th,td{border:1px solid #999;padding:3px 5px;text-align:left;vertical-align:top}' +
    'th{background:#eee;font-size:9pt}td.n{text-align:right;white-space:nowrap}.meta{color:#444;font-size:9pt;margin:2px 0 8px}.it{display:flex;gap:6px;margin:2px 0;break-inside:avoid}.bx{flex:none;width:11px;height:11px;border:1.2px solid #111;display:inline-block;margin-top:3px;font-size:9px;line-height:10px;text-align:center}' +
    '.card{break-inside:avoid;margin:0 0 8px}.card p{margin:2px 0}.card ul,.card ol{margin:2px 0 2px 18px;padding:0}.note{border-left:3px solid #111;padding:2px 6px;margin:4px 0;font-weight:600}dl{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;margin:4px 0}dt{font-weight:600}dd{margin:0}' +
    '.cols{columns:2;column-gap:18px}' + figPrintCss() + '</style></head><body>';
  h += '<h1>Rezerva – Bunker stock</h1><div class="meta">' + e(tr('printedOn', { d: fmtDate(todayIso()) })) + ' · ' + e(tr('householdLine', { a: s.adults, c: s.children, b: s.babies || 0, p: s.pets || 0, d: s.days })) + '</div>';
  if (sel.fam) {
    var f = S.fam || {};
    h += '<div class="sec"><h2>' + e(tr('famT')) + '</h2><h3>' + e(tr('numbersT')) + '</h3><table>' + (function () { var r = numRows(); return NUM_ALL.filter(function (k) { return r[k]; }).map(function (k) { return '<tr><td>' + e(r[k][0]) + '</td><td class="n">' + e(r[k][1]) + '</td></tr>'; }).join(''); })() + '</table>';
    var cs = (f.contacts || []).filter(function (c) { return c.n || c.p; });
    h += '<h3>' + e(tr('famContacts')) + '</h3><table><tr><th>' + e(tr('cName')) + '</th><th>' + e(tr('cPhone')) + '</th><th>' + e(tr('cRole')) + '</th></tr>' +
      (cs.length ? cs : [{ n: '', p: '', r: '' }, { n: '', p: '', r: '' }, { n: '', p: '', r: '' }]).map(function (c) { return '<tr><td>' + (e(c.n) || '&nbsp;') + '</td><td class="n">' + e(c.p) + '</td><td>' + e(c.r) + '</td></tr>'; }).join('') + '</table>';
    var hl = S.health || {};
    famFields().forEach(function (sec) {
      h += '<h3>' + e(tr(sec[0])) + '</h3><dl>' + sec[1].map(function (x) { return '<dt>' + (x[1] ? e(tr(x[1])) : '') + '</dt><dd>' + (e(f[x[0]] || '').replace(/\n/g, '<br>') || '______________________') + '</dd>'; }).join('') + '</dl>';
    });
    var bst = hasBk() ? bkStatus() : {};
    if (bst.pw) {
      h += '<h3>' + e(tr('bkPrintT')) + '</h3><dl><dt>' + e(tr('bkPrintPw')) + '</dt><dd>' + (bkPw ? '<b style="font:700 12pt ui-monospace,Menlo,Consolas,monospace;word-break:break-all">' + e(bkPw) + '</b>' : e(tr('bkPrintNone'))) + '</dd>' +
        (bst.folder ? '<dt>' + e(tr('bkPrintWhere')) + '</dt><dd>' + e(bst.folder) + '</dd>' : '') + '</dl>' + (bkPw ? '<div class="note">' + e(tr('bkPrintPrivate')) + '</div>' : '');
    }
    h += '</div>';
  }
  if (sel.meds) {
    var hl2 = S.health || {};
    h += '<div class="sec"><h2>' + e(tr('meds')) + '</h2><dl><dt>' + e(tr('allergies')) + '</dt><dd>' + e(hl2.allergies || '—') + '</dd><dt>' + e(tr('gp')) + '</dt><dd>' + e(hl2.gp || '—') + '</dd><dt>' + e(tr('pharmacy')) + '</dt><dd>' + e(hl2.pharmacy || '—') + '</dd></dl>' +
      '<table><tr><th>' + e(tr('colFor')) + '</th><th>' + e(tr('colItem')) + '</th><th>' + e(tr('colDose')) + '</th><th>' + e(tr('colHave')) + '</th><th>' + e(tr('colExp')) + '</th><th>' + e(tr('colRx')) + '</th></tr>' +
      medList().map(function (m) { return '<tr><td>' + e(m.person || '') + '</td><td>' + e(m.name) + ' ' + e(m.strength || '') + '</td><td>' + e(m.dose || '') + '</td><td class="n">' + e(m.qty == null ? '' : nfmt(m.qty) + ' ' + formName(m.form || 'tablet')) + '</td><td class="n">' + e(m.exp ? fmtDate(m.exp) : '') + '</td><td>' + (m.rx ? e(tr('yes')) : '') + '</td></tr>'; }).join('') + '</table></div>';
  }
  if (sel.stock) {
    var byCat = {}; allItems().forEach(function (it) { (byCat[it.cat] = byCat[it.cat] || []).push(it); });
    h += '<div class="sec"><h2>' + e(tr('stock')) + '</h2>' + CAT_ORDER.concat(Object.keys(byCat).filter(function (c) { return CAT_ORDER.indexOf(c) < 0; })).filter(function (c) { return byCat[c]; }).map(function (c) {
      return '<h3>' + e(catName(c)) + '</h3><table><tr><th>' + e(tr('colItem')) + '</th><th>' + e(tr('colHave')) + '</th><th>' + e(tr('colTarget')) + '</th><th>' + e(tr('colWhere')) + '</th><th>' + e(tr('colExp')) + '</th></tr>' +
        byCat[c].map(function (it) { return '<tr><td>' + e(L(it.n)) + '</td><td class="n">' + nfmt(it.cur) + '</td><td class="n">' + nfmt(it.t) + ' ' + e(L(it.u)) + '</td><td>' + e(it.memo || L(it.loc)) + '</td><td class="n">' + e(it.exp ? fmtDate(it.exp) : '') + '</td></tr>'; }).join('') + '</table>'; }).join('') + '</div>';
  }
  if (sel.bags) {
    var bl = bagList(); if (!bl.length) bl = [{ name: tr('bagN', { n: 1 }), have: {} }];
    h += '<div class="sec"><h2>' + e(tr('bagsT')) + '</h2>' + bl.map(function (b, i) {
      var bwt = bagWeight(b, bagItems(i === 0));
      return '<div class="card"><h3>' + e(b.name || tr('bagN', { n: i + 1 })) + '</h3><div class="meta">' + e(tr(bwt.now > BAG_EMPTY ? 'bagWeight' : 'bagWeightFull', { full: kgf(bwt.full), now: kgf(bwt.now) })) + ' · ' + e(tr('bagLimit', { lim: kgf(bwt.lim), pc: bwt.pc, bw: nfmt(bwt.bw, 0) })) + '</div><div class="cols">' + bagItems(i === 0).map(function (x) { return '<div class="it">' + (bagHas(b, x.id) ? boxOn : box) + '<span>' + e(x.t) + '</span></div>'; }).join('') + '</div></div>'; }).join('') + '</div>';
  }
  if (sel.scen) {
    h += '<div class="sec"><h2>' + e(tr('scenT')) + '</h2>' + P().scen.map(function (sc) {
      return '<div class="card"><h3>' + e(sc.t) + '</h3>' + sc.g.map(function (g) { return (g.h ? '<p><b>' + e(g.h) + '</b></p>' : '') + g.i.map(function (it) { return '<div class="it">' + box + '<span>' + mdInline(it) + '</span></div>'; }).join(''); }).join('') + '</div>'; }).join('') + '</div>';
  }
  if (sel.skills) {
    h += '<div class="sec"><h2>' + e(tr('skillsT')) + '</h2><p class="meta">' + e(tr('skillNote')) + '</p>' + P().skills.map(function (sk) {
      return '<h3 style="font-size:13pt;margin-top:14px">' + e(sk.t) + '</h3>' + sk.cards.map(function (c) { return '<div class="card"><h3>' + e(c.t) + '</h3>' + figPrint(c) + mdBlock(c.b) + '</div>'; }).join(''); }).join('') + '</div>';
  }
  return h + '</body></html>';
}
/* Pictures on paper: the screen styles with the light colours written in. */
var FIG_LIGHT = { ink: '#17201C', muted: '#5A6762', line: '#D3DBD6', accent: '#C4480F', 'accent-soft': '#FBE7DC', surface: '#FFFFFF', 'surface-2': '#F6F8F5', bad: '#B42318', ok: '#2B7A4B',
  'fig-wood': '#B98552', 'fig-water': '#2F7FB5', 'fig-skin': '#F1D3BC', 'fig-blanket': '#E9DCC4', 'f-body': 'Arial,sans-serif' };
function figPrintCss() {
  var css = Array.prototype.map.call(document.querySelectorAll('style'), function (x) { return x.textContent; }).join('\n').split('\n').filter(function (l) { return l.indexOf('svg.fg') === 0; }).join('');
  return '.pf{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 6px}.pf div{width:23%;font-size:8pt;text-align:center}.pf svg{display:block;width:100%;height:auto;border:1px solid #ccc;border-radius:5px}' +
    css.replace(/var\(--([\w-]+)\)/g, function (m, k) { return FIG_LIGHT[k] || '#000'; });
}
function figPrint(c) {
  var fr = (window.FIGS || {})[c.id]; if (!fr) return '';
  var num = /^\d+\. /.test(cardItems(c)[0] || '');
  return '<div class="pf">' + fr.map(function (f) { return '<div>' + f.v + (num ? f.s.join('–').replace(/^(\d+)–.*–(\d+)$/, '$1–$2') : '') + '</div>'; }).join('') + '</div>';
}
function doPrint(bkPw) {
  var html = printHtml(bkPw);
  if (NB && NB.printHtml) { try { NB.printHtml(html, 'Rezerva'); return; } catch (e) {} }
  var fr = document.createElement('iframe'); fr.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'; document.body.appendChild(fr);
  var w = fr.contentWindow; w.document.open(); w.document.write(html); w.document.close();
  setTimeout(function () { try { w.focus(); w.print(); } catch (e) { toast(String(e)); } setTimeout(function () { fr.remove(); }, 2000); }, 300);
}

/* Home: quick access in an emergency */
function ICON_SVG(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[k] + '</svg>'; }
function homeNowCard() {
  var due = maintDue().length;
  return '<section class="card"><div class="sec-title"><h2>' + esc(tr('homeNow')) + '</h2></div><button class="btn primary embig" data-em-pick>' + ICON_SVG('em') + esc(tr('emStart')) + '</button><p class="muted small" style="margin:12px 0 8px">' + esc(tr('orChecklist')) + '</p><div class="chips wrap">' +
    P().scen.map(function (s) { return '<button class="chip" data-open-scen="' + s.id + '">' + esc(s.t) + '</button>'; }).join('') + '</div>' +
    (due ? '<button class="arow" data-open-sub="maint" style="margin-top:10px"><span class="nm">' + esc(tr('maintHome', { n: due })) + '</span><span class="pill exp">' + esc(tr('openList')) + '</span></button>' : '') + '</section>';
}

/* ---------- Emergency mode ---------- */
var EM_STR = {
  en: { emBackHint: 'Emergency mode stays on. Press back again to minimise the app. To stop it, tap End emergency mode.', em: 'Emergency', emStart: 'Start emergency mode', emPick: 'What is happening?', emPickSub: 'The app switches to a focused, battery-saving screen for that situation. You can end it at any time.',
    emModeOn: 'Emergency mode', emSince: 'Started {d}', emChange: 'Change', emEnd: 'End emergency mode', emEndQ: 'End emergency mode and go back to the normal app?', orChecklist: 'Or just open a checklist:',
    batT: 'Battery', batCharging: 'charging', batSaverOn: 'Battery saver is on', batSaverOff: 'Battery saver is off', batUnknown: 'Battery level not available here', batTurnOn: 'Turn on battery saver',
    batSuggest: 'Turn on battery saver now? It makes the phone last much longer.', notNow: 'Not now',
    iosLpT: 'Turn on Low Power Mode', iosLp1: 'Open Settings, then Battery, and turn on Low Power Mode.', iosLp2: 'Or open Control Centre and tap the battery icon (add it in Settings, then Control Centre).',
    iosShT: 'One tap next time: make a Shortcut', iosSh1: 'Open the Shortcuts app and tap +.', iosSh2: 'Add the action "Set Low Power Mode" and leave it On.', iosSh3: 'Add the action "Start emergency mode" from Rezerva.', iosSh4: 'Name the shortcut "Rezerva Emergency" and tap Done.',
    iosShOpen: 'Open Shortcuts', iosShDone: 'I have made the Shortcut', iosShRun: 'Run my Shortcut', iosShForget: 'I don\'t have the Shortcut',
    dimT: 'Dim the screen', remPaused: 'Expiry and maintenance reminders are paused while emergency mode is on.',
    toolsT: 'Light and signals', torch: 'Torch', sosLight: 'SOS light', signalSound: 'Signal sound', screenLight: 'Screen light', screenClose: 'Tap anywhere to close',
    toolsNote: 'SOS light flashes ··· – – – ···. Signal sound gives six blasts a minute, the distress signal. Turn the volume up.', noTorch: 'The app can\'t use a torch on this device. Use Screen light instead.',
    outT: 'Power cut timer', outSince: 'Power went off {d} ({h} ago)', outSet: 'Power went off at', outNow: 'Set to now', hm: '{h} h {m} min',
    fridgeOk: 'Fridge: keep it closed. Chilled food stays cold until about {t}.', fridgeOver: 'Fridge: more than 4 hours. Throw out chilled meat, fish and ready-to-eat food that is above 8°C.',
    freezerOk: 'Freezer: a full freezer stays frozen until about {t}, a half-full one until about {u}.', freezerHalf: 'Freezer: a half-full freezer may be thawing now. A full one stays frozen until about {t}.',
    freezerOver: 'Freezer: more than 48 hours. Food may have thawed: check it, and when in doubt, throw it out.',
    suppliesT: 'Your supplies', foodLeft: 'Food: about {n} days', waterLeft: 'Drinking water: about {n} days ({l} L)', meetT: 'Meeting places and contacts', shutT: 'Shut-offs', notFilled: 'Not filled in yet.',
    openFam: 'Open family plan', openBags: 'Open grab bags', skillsFor: 'Useful skill cards', emNotif: 'Tap to open Rezerva' },
  ro: { emBackHint: 'Modul de urgență rămâne pornit. Apasă din nou Înapoi ca să minimizezi aplicația. Ca să-l oprești, atinge Oprește modul de urgență.', em: 'Urgență', emStart: 'Pornește modul de urgență', emPick: 'Ce se întâmplă?', emPickSub: 'Aplicația trece la un ecran concentrat, care economisește bateria, pentru acea situație. Îl poți opri oricând.',
    emModeOn: 'Mod de urgență', emSince: 'Pornit {d}', emChange: 'Schimbă', emEnd: 'Oprește modul de urgență', emEndQ: 'Oprești modul de urgență și revii la aplicația obișnuită?', orChecklist: 'Sau doar deschide o listă:',
    batT: 'Baterie', batCharging: 'se încarcă', batSaverOn: 'Economisirea bateriei e pornită', batSaverOff: 'Economisirea bateriei e oprită', batUnknown: 'Nivelul bateriei nu e disponibil aici', batTurnOn: 'Pornește economisirea bateriei',
    batSuggest: 'Pornești acum economisirea bateriei? Telefonul va ține mult mai mult.', notNow: 'Nu acum',
    iosLpT: 'Pornește modul Consum redus', iosLp1: 'Deschide Configurări, apoi Baterie, și pornește Consum redus.', iosLp2: 'Sau deschide Centrul de control și atinge pictograma bateriei (o adaugi din Configurări, apoi Centrul de control).',
    iosShT: 'Data viitoare dintr-o atingere: fă o Scurtătură', iosSh1: 'Deschide aplicația Scurtături și atinge +.', iosSh2: 'Adaugă acțiunea „Setează modul Consum redus” și las-o pe Activat.', iosSh3: 'Adaugă acțiunea „Start emergency mode” de la Rezerva.', iosSh4: 'Numește scurtătura „Rezerva Emergency” și atinge OK.',
    iosShOpen: 'Deschide Scurtături', iosShDone: 'Am făcut Scurtătura', iosShRun: 'Rulează Scurtătura mea', iosShForget: 'Nu am Scurtătura',
    dimT: 'Micșorează luminozitatea', remPaused: 'Mementourile de expirare și de întreținere sunt oprite cât timp modul de urgență e pornit.',
    toolsT: 'Lumină și semnale', torch: 'Lanternă', sosLight: 'Lumină SOS', signalSound: 'Semnal sonor', screenLight: 'Ecran luminos', screenClose: 'Atinge oriunde ca să închizi',
    toolsNote: 'Lumina SOS clipește ··· – – – ···. Semnalul sonor dă șase sunete pe minut, semnalul de primejdie. Dă volumul tare.', noTorch: 'Aplicația nu poate folosi o lanternă pe acest dispozitiv. Folosește Ecran luminos.',
    outT: 'Cronometru pană de curent', outSince: 'Curentul s-a oprit {d} (acum {h})', outSet: 'Curentul s-a oprit la', outNow: 'Setează acum', hm: '{h} h {m} min',
    fridgeOk: 'Frigider: ține-l închis. Alimentele refrigerate rămân reci până pe la {t}.', fridgeOver: 'Frigider: peste 4 ore. Aruncă carnea, peștele și mâncarea gata de consum refrigerate care au peste 8°C.',
    freezerOk: 'Congelator: unul plin ține alimentele congelate până pe la {t}, unul pe jumătate plin până pe la {u}.', freezerHalf: 'Congelator: unul pe jumătate plin s-ar putea să se dezghețe acum. Unul plin ține până pe la {t}.',
    freezerOver: 'Congelator: peste 48 de ore. Alimentele s-ar putea să se fi dezghețat: verifică-le și, dacă ai dubii, aruncă-le.',
    suppliesT: 'Proviziile tale', foodLeft: 'Mâncare: cam {n} zile', waterLeft: 'Apă de băut: cam {n} zile ({l} L)', meetT: 'Locuri de întâlnire și contacte', shutT: 'Robinete și întrerupătoare', notFilled: 'Necompletat încă.',
    openFam: 'Deschide planul familiei', openBags: 'Deschide rucsacurile', skillsFor: 'Fișe utile', emNotif: 'Atinge ca să deschizi Rezerva' },
  pl: { emBackHint: 'Tryb kryzysowy pozostaje włączony. Naciśnij Wstecz jeszcze raz, aby zminimalizować aplikację. Aby go wyłączyć, dotknij Wyłącz tryb kryzysowy.', em: 'Kryzys', emStart: 'Włącz tryb kryzysowy', emPick: 'Co się dzieje?', emPickSub: 'Aplikacja przełączy się na skupiony, oszczędzający baterię ekran dla tej sytuacji. Możesz go wyłączyć w każdej chwili.',
    emModeOn: 'Tryb kryzysowy', emSince: 'Włączony {d}', emChange: 'Zmień', emEnd: 'Wyłącz tryb kryzysowy', emEndQ: 'Wyłączyć tryb kryzysowy i wrócić do zwykłej aplikacji?', orChecklist: 'Albo tylko otwórz listę:',
    batT: 'Bateria', batCharging: 'ładuje się', batSaverOn: 'Oszczędzanie baterii jest włączone', batSaverOff: 'Oszczędzanie baterii jest wyłączone', batUnknown: 'Poziom baterii jest tu niedostępny', batTurnOn: 'Włącz oszczędzanie baterii',
    batSuggest: 'Włączyć teraz oszczędzanie baterii? Telefon wytrzyma dużo dłużej.', notNow: 'Nie teraz',
    iosLpT: 'Włącz tryb niskiego zużycia energii', iosLp1: 'Otwórz Ustawienia, potem Bateria, i włącz Tryb niskiego zużycia energii.', iosLp2: 'Albo otwórz Centrum sterowania i dotknij ikony baterii (dodasz ją w Ustawienia, potem Centrum sterowania).',
    iosShT: 'Następnym razem jednym dotknięciem: zrób Skrót', iosSh1: 'Otwórz aplikację Skróty i dotknij +.', iosSh2: 'Dodaj czynność „Ustaw tryb niskiego zużycia energii” i zostaw Włącz.', iosSh3: 'Dodaj czynność „Start emergency mode” z Rezerva.', iosSh4: 'Nazwij skrót „Rezerva Emergency” i dotknij Gotowe.',
    iosShOpen: 'Otwórz Skróty', iosShDone: 'Zrobiłem Skrót', iosShRun: 'Uruchom mój Skrót', iosShForget: 'Nie mam Skrótu',
    dimT: 'Przyciemnij ekran', remPaused: 'Przypomnienia o ważności i konserwacji są wstrzymane, gdy tryb kryzysowy jest włączony.',
    toolsT: 'Światło i sygnały', torch: 'Latarka', sosLight: 'Światło SOS', signalSound: 'Sygnał dźwiękowy', screenLight: 'Jasny ekran', screenClose: 'Dotknij, aby zamknąć',
    toolsNote: 'Światło SOS miga ··· – – – ···. Sygnał dźwiękowy to sześć sygnałów na minutę, sygnał alarmowy. Podgłośnij telefon.', noTorch: 'Aplikacja nie może użyć latarki na tym urządzeniu. Użyj Jasnego ekranu.',
    outT: 'Licznik awarii prądu', outSince: 'Prąd zniknął {d} ({h} temu)', outSet: 'Prąd zniknął o', outNow: 'Ustaw na teraz', hm: '{h} godz. {m} min',
    fridgeOk: 'Lodówka: nie otwieraj jej. Chłodzone jedzenie pozostanie zimne do około {t}.', fridgeOver: 'Lodówka: ponad 4 godziny. Wyrzuć chłodzone mięso, ryby i gotowe jedzenie, które mają ponad 8°C.',
    freezerOk: 'Zamrażarka: pełna utrzyma mrożonki do około {t}, w połowie pełna do około {u}.', freezerHalf: 'Zamrażarka: w połowie pełna może się teraz rozmrażać. Pełna wytrzyma do około {t}.',
    freezerOver: 'Zamrażarka: ponad 48 godzin. Jedzenie mogło się rozmrozić: sprawdź je, a w razie wątpliwości wyrzuć.',
    suppliesT: 'Twoje zapasy', foodLeft: 'Jedzenie: około {n} dni', waterLeft: 'Woda pitna: około {n} dni ({l} L)', meetT: 'Miejsca spotkań i kontakty', shutT: 'Zawory i wyłączniki', notFilled: 'Jeszcze nie wypełniono.',
    openFam: 'Otwórz plan rodziny', openBags: 'Otwórz plecaki', skillsFor: 'Przydatne karty', emNotif: 'Dotknij, aby otworzyć Rezerva' },
  uk: { emBackHint: 'Режим НС лишається ввімкненим. Натисніть Назад ще раз, щоб згорнути застосунок. Щоб вимкнути його, торкніться «Вимкнути режим НС».', em: 'НС', emStart: 'Увімкнути режим НС', emPick: 'Що сталося?', emPickSub: 'Застосунок перейде на зосереджений екран, що заощаджує заряд, для цієї ситуації. Вимкнути його можна будь-коли.',
    emModeOn: 'Режим НС', emSince: 'Увімкнено {d}', emChange: 'Змінити', emEnd: 'Вимкнути режим НС', emEndQ: 'Вимкнути режим НС і повернутися до звичайного застосунку?', orChecklist: 'Або просто відкрийте список:',
    batT: 'Батарея', batCharging: 'заряджається', batSaverOn: 'Енергозбереження ввімкнено', batSaverOff: 'Енергозбереження вимкнено', batUnknown: 'Рівень заряду тут недоступний', batTurnOn: 'Увімкнути енергозбереження',
    batSuggest: 'Увімкнути енергозбереження зараз? Телефон працюватиме набагато довше.', notNow: 'Не зараз',
    iosLpT: 'Увімкнути режим енергозбереження', iosLp1: 'Відкрийте Параметри, потім Акумулятор, і ввімкніть Режим енергозбереження.', iosLp2: 'Або відкрийте Центр керування й торкніться значка батареї (його можна додати в Параметри, потім Центр керування).',
    iosShT: 'Наступного разу одним дотиком: створіть Швидку команду', iosSh1: 'Відкрийте застосунок Швидкі команди й торкніться +.', iosSh2: 'Додайте дію «Задати режим енергозбереження» й залиште Увімкнути.', iosSh3: 'Додайте дію «Start emergency mode» від Rezerva.', iosSh4: 'Назвіть команду «Rezerva Emergency» і торкніться Готово.',
    iosShOpen: 'Відкрити Швидкі команди', iosShDone: 'Я створив команду', iosShRun: 'Запустити мою команду', iosShForget: 'У мене немає команди',
    dimT: 'Притлумити екран', remPaused: 'Нагадування про терміни й обслуговування призупинено, поки ввімкнено режим НС.',
    toolsT: 'Світло й сигнали', torch: 'Ліхтарик', sosLight: 'Світло SOS', signalSound: 'Звуковий сигнал', screenLight: 'Яскравий екран', screenClose: 'Торкніться будь-де, щоб закрити',
    toolsNote: 'Світло SOS блимає ··· – – – ···. Звуковий сигнал дає шість гудків на хвилину — сигнал лиха. Збільште гучність.', noTorch: 'Застосунок не може скористатися ліхтариком на цьому пристрої. Скористайтеся Яскравим екраном.',
    outT: 'Таймер відключення світла', outSince: 'Світло зникло {d} ({h} тому)', outSet: 'Світло зникло о', outNow: 'Встановити зараз', hm: '{h} год {m} хв',
    fridgeOk: 'Холодильник: не відчиняйте. Охолоджені продукти лишаться холодними приблизно до {t}.', fridgeOver: 'Холодильник: понад 4 години. Викиньте охолоджене м\'ясо, рибу й готову їжу, які тепліші за 8°C.',
    freezerOk: 'Морозилка: повна тримає продукти замороженими приблизно до {t}, наполовину заповнена — приблизно до {u}.', freezerHalf: 'Морозилка: наполовину заповнена може вже розморожуватися. Повна протримається приблизно до {t}.',
    freezerOver: 'Морозилка: понад 48 годин. Продукти могли розморозитися: перевірте їх, а якщо сумніваєтеся, викиньте.',
    suppliesT: 'Ваші запаси', foodLeft: 'Їжа: приблизно {n} дн.', waterLeft: 'Питна вода: приблизно {n} дн. ({l} L)', meetT: 'Місця зустрічі й контакти', shutT: 'Крани й вимикачі', notFilled: 'Ще не заповнено.',
    openFam: 'Відкрити сімейний план', openBags: 'Відкрити наплічники', skillsFor: 'Корисні картки', emNotif: 'Торкніться, щоб відкрити Rezerva' },
  ga: { emBackHint: 'Fanann mód éigeandála ar siúl. Brúigh Siar arís chun an aip a íoslaghdú. Chun é a stopadh, tapáil Stop mód éigeandála.', em: 'Éigeandáil', emStart: 'Tosaigh mód éigeandála', emPick: 'Cad atá ag tarlú?', emPickSub: 'Athraíonn an aip go scáileán dírithe a shábhálann ceallra don chás sin. Is féidir leat é a stopadh am ar bith.',
    emModeOn: 'Mód éigeandála', emSince: 'Tosaithe {d}', emChange: 'Athraigh', emEnd: 'Stop mód éigeandála', emEndQ: 'Mód éigeandála a stopadh agus dul ar ais chuig an ngnáth-aip?', orChecklist: 'Nó oscail seicliosta amháin:',
    batT: 'Ceallra', batCharging: 'á luchtú', batSaverOn: 'Tá spárálaí ceallra ar siúl', batSaverOff: 'Tá spárálaí ceallra múchta', batUnknown: 'Níl leibhéal an cheallra ar fáil anseo', batTurnOn: 'Cas air spárálaí ceallra',
    batSuggest: 'Spárálaí ceallra a chasadh air anois? Mairfidh an fón i bhfad níos faide.', notNow: 'Ní anois',
    iosLpT: 'Cas air Low Power Mode', iosLp1: 'Oscail Settings, ansin Battery, agus cas air Low Power Mode.', iosLp2: 'Nó oscail Control Centre agus tapáil deilbhín an cheallra (cuir leis é i Settings, ansin Control Centre).',
    iosShT: 'Tapáil amháin an chéad uair eile: déan Shortcut', iosSh1: 'Oscail an aip Shortcuts agus tapáil +.', iosSh2: 'Cuir an gníomh "Set Low Power Mode" leis agus fág ar On é.', iosSh3: 'Cuir an gníomh "Start emergency mode" ó Rezerva leis.', iosSh4: 'Tabhair "Rezerva Emergency" mar ainm ar an shortcut agus tapáil Done.',
    iosShOpen: 'Oscail Shortcuts', iosShDone: 'Rinne mé an Shortcut', iosShRun: 'Rith mo Shortcut', iosShForget: 'Níl an Shortcut agam',
    dimT: 'Laghdaigh gile an scáileáin', remPaused: 'Tá meabhrúcháin dáta éaga agus cothabhála ar sos fad atá mód éigeandála ar siúl.',
    toolsT: 'Solas agus comharthaí', torch: 'Tóirse', sosLight: 'Solas SOS', signalSound: 'Fuaim chomhartha', screenLight: 'Scáileán geal', screenClose: 'Tapáil áit ar bith chun dúnadh',
    toolsNote: 'Lasann solas SOS ··· – – – ···. Tugann an fhuaim chomhartha sé shéideadh sa nóiméad, an comhartha anacra. Ardaigh an airde fuaime.', noTorch: 'Ní féidir leis an aip tóirse a úsáid ar an ngléas seo. Úsáid Scáileán geal ina áit.',
    outT: 'Lasc ama an bhriste cumhachta', outSince: 'Chuaigh an chumhacht {d} ({h} ó shin)', outSet: 'Chuaigh an chumhacht ag', outNow: 'Socraigh go dtí anois', hm: '{h} u {m} nóim',
    fridgeOk: 'Cuisneoir: coinnigh dúnta é. Fanann bia fuaraithe fuar go dtí thart ar {t}.', fridgeOver: 'Cuisneoir: níos mó ná 4 uair. Caith amach feoil, iasc agus bia réidh le hithe fuaraithe atá os cionn 8°C.',
    freezerOk: 'Reoiteoir: fanann reoiteoir lán reoite go dtí thart ar {t}, ceann leathlán go dtí thart ar {u}.', freezerHalf: 'Reoiteoir: d\'fhéadfadh reoiteoir leathlán a bheith ag leá anois. Fanann ceann lán reoite go dtí thart ar {t}.',
    freezerOver: 'Reoiteoir: níos mó ná 48 uair. D\'fhéadfadh an bia a bheith leáite: seiceáil é, agus má tá amhras ort, caith amach é.',
    suppliesT: 'Do sholáthairtí', foodLeft: 'Bia: thart ar {n} lá', waterLeft: 'Uisce óil: thart ar {n} lá ({l} L)', meetT: 'Áiteanna cruinnithe agus teagmhálacha', shutT: 'Comhlaí múchta', notFilled: 'Níl sé líonta fós.',
    openFam: 'Oscail an plean teaghlaigh', openBags: 'Oscail na málaí', skillsFor: 'Cártaí scileanna úsáideacha', emNotif: 'Tapáil chun Rezerva a oscailt' }
};
var EM_SKILLS = { power: [['fire', 'fire-light'], ['cook', 'cook-fridge'], ['warm', 'warm-room'], ['comms', 'comms-phone'], ['cook', 'cook-stove']],
  storm: [['comms', 'comms-radio'], ['home', 'home-power'], ['comms', 'comms-signal'], ['aid', 'aid-first']],
  flood: [['home', 'home-power'], ['home', 'home-gas'], ['water', 'water-boil'], ['san', 'san-toilet']],
  boil: [['water', 'water-boil'], ['water', 'water-bleach'], ['water', 'water-filter'], ['water', 'water-store']],
  evac: [['comms', 'comms-plan'], ['nav', 'nav-map'], ['comms', 'comms-signal'], ['warm', 'warm-body']],
  gas: [['home', 'home-gas'], ['aid', 'aid-co'], ['aid', 'aid-cpr'], ['aid', 'aid-recovery']] };
Object.keys(EM_STR).forEach(function (lg) { if (T[lg]) Object.keys(EM_STR[lg]).forEach(function (k) { T[lg][k] = EM_STR[lg][k]; }); });
ICONS.em = '<path d="M12 3.5 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17.2h.01"/>';
function emOn() { return !!(S.em && S.em.on); }
function emScen() { var t = (S.em || {}).type; return P().scen.filter(function (s) { return s.id === t; })[0] || P().scen[0]; }
function curTabs() { return emOn() ? ['em', 'stock', 'meds', 'rations', 'guide'] : TABS; }
function isIos() { return window.RZ_PLATFORM === 'ios'; }
function isWin() { return window.RZ_PLATFORM === 'windows'; }
var webBattery = null;
if (!NB && navigator.getBattery) { try { navigator.getBattery().then(function (b) { webBattery = b; }); } catch (e) {} }
function battery() {
  if (NB && NB.battery) { try { var o = JSON.parse(NB.battery() || '{}'); if (o && o.level >= 0) return o; } catch (e) {} return null; }
  if (webBattery) return { level: Math.round(webBattery.level * 100), charging: webBattery.charging, saver: null };
  return null;
}
function emApply() {
  var on = emOn(), root = document.documentElement;
  if (on) { root.setAttribute('data-theme', 'dark'); root.classList.add('em-on'); } else { root.removeAttribute('data-theme'); root.classList.remove('em-on'); }
  if (NB && NB.setBrightness) try { NB.setBrightness(on && S.em.dim !== false ? 0.25 : -1); } catch (e) {}
  if (NB && NB.setDark) try { NB.setDark(on); } catch (e) {}
  if (NB && NB.emNotify) try { if (on) NB.emNotify(tr('emModeOn') + ': ' + emScen().t, tr('emNotif')); else NB.emNotify('', ''); } catch (e) {}
}
function emStart(type) {
  var was = emOn();
  S.em = { on: true, type: type, start: was ? S.em.start : now(), out: was && S.em.out ? S.em.out : now(), dim: S.em && S.em.dim === false ? false : true };
  emApply(); save(true); closeSheet(); go('em');
  var b = battery();
  if (!was && b && b.saver === false && !b.charging) setTimeout(saverSuggest, 400);
}
function emEnd() { toolsOff(); S.em.on = false; emApply(); save(true); closeSheet(); go('home'); }
function emPickSheet() {
  openSheet('<div class="eyebrow">' + esc(tr('emModeOn')) + '</div><h2>' + esc(tr('emPick')) + '</h2><p class="help" style="margin:0">' + esc(tr('emPickSub')) + '</p><div class="empick">' +
    P().scen.map(function (s) { return '<button class="btn' + (emOn() && S.em.type === s.id ? ' primary' : '') + '" data-em-go="' + s.id + '">' + esc(s.t) + '</button>'; }).join('') +
    '</div><div class="btns" style="justify-content:flex-end"><button class="btn" data-close>' + esc(tr('cancel')) + '</button></div>');
}
function saverSuggest() {
  if (isIos()) return iosSaverSheet();
  openSheet('<h2>' + esc(tr('batSaverOff')) + '</h2><p style="margin:0">' + esc(tr('batSuggest')) + '</p><div class="btns" style="justify-content:flex-end"><button class="btn" data-close>' + esc(tr('notNow')) + '</button><button class="btn primary" data-saver>' + esc(tr('batTurnOn')) + '</button></div>');
}
function iosSaverSheet() {
  var has = S.ui.iosShortcut;
  openSheet('<h2>' + esc(tr('iosLpT')) + '</h2>' + (has ? '<div class="btns"><button class="btn primary" data-run-shortcut>' + esc(tr('iosShRun')) + '</button></div>' : '') +
    '<ol class="rules"><li>' + esc(tr('iosLp1')) + '</li><li>' + esc(tr('iosLp2')) + '</li></ol>' +
    '<h3 style="margin:8px 0 0">' + esc(tr('iosShT')) + '</h3><ol class="rules"><li>' + esc(tr('iosSh1')) + '</li><li>' + esc(tr('iosSh2')) + '</li><li>' + esc(tr('iosSh3')) + '</li><li>' + esc(tr('iosSh4')) + '</li></ol>' +
    '<div class="btns"><button class="btn" data-open-shortcuts>' + esc(tr('iosShOpen')) + '</button>' + (has ? '<button class="btn" data-shortcut-flag="0">' + esc(tr('iosShForget')) + '</button>' : '<button class="btn" data-shortcut-flag="1">' + esc(tr('iosShDone')) + '</button>') + '</div>' +
    '<div class="btns" style="justify-content:flex-end"><button class="btn" data-close>' + esc(tr('notNow')) + '</button></div>');
}
function openSaver() {
  if (isIos()) return iosSaverSheet();
  if (NB && NB.openBatterySaver) { try { NB.openBatterySaver(); return; } catch (e) {} }
  toast(tr('batUnknown'));
}

/* light and signal tools */
var tool = { torch: false, sos: false, sound: false }, sosTimer = null, soundTimer = null, audio = null;
function hasTorch() { try { return !!(NB && NB.hasTorch && NB.hasTorch()); } catch (e) { return false; } }
function torchSet(on) { try { if (NB && NB.torch) NB.torch(!!on); } catch (e) {} }
function sosStop() { clearTimeout(sosTimer); sosTimer = null; tool.sos = false; if (!tool.torch) torchSet(false); }
function sosStart() {
  var u = 250, seq = [];
  [1, 1, 1, 3, 3, 3, 1, 1, 1].forEach(function (d, i) { seq.push([1, d * u]); seq.push([0, (i === 2 || i === 5 ? 3 : i === 8 ? 7 : 1) * u]); });
  var i = 0; tool.sos = true; tool.torch = false;
  (function step() { if (!tool.sos) return; var s = seq[i % seq.length]; torchSet(s[0]); i++; sosTimer = setTimeout(step, s[1]); })();
}
function soundStop() { clearTimeout(soundTimer); soundTimer = null; tool.sound = false; if (audio) { try { audio.close(); } catch (e) {} audio = null; } }
function soundStart() {
  var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  audio = new AC(); tool.sound = true;
  var n = 0;
  (function blast() {
    if (!tool.sound || !audio) return;
    if (n < 6) {
      var o = audio.createOscillator(), g = audio.createGain(), t0 = audio.currentTime;
      o.type = 'square'; o.frequency.value = 3150; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.8, t0 + 0.03);
      g.gain.setValueAtTime(0.8, t0 + 1.4); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.5); o.connect(g); g.connect(audio.destination); o.start(t0); o.stop(t0 + 1.55);
      n++; soundTimer = setTimeout(blast, 10000);
    } else { n = 0; soundTimer = setTimeout(blast, 60000); }
  })();
}
function toolsOff() { sosStop(); soundStop(); tool.torch = false; torchSet(false); var sl = document.getElementById('screenlight'); if (sl) sl.remove(); }
function screenLight() {
  var d = document.createElement('div'); d.id = 'screenlight'; d.innerHTML = '<span>' + esc(tr('screenClose')) + '</span>';
  d.onclick = function () { d.remove(); if (NB && NB.setBrightness) try { NB.setBrightness(emOn() && S.em.dim !== false ? 0.25 : -1); } catch (e) {} };
  document.body.appendChild(d); if (NB && NB.setBrightness) try { NB.setBrightness(1); } catch (e) {}
}
document.addEventListener('visibilitychange', function () { if (document.hidden) { if (tool.sos) sosStop(); if (tool.sound) soundStop(); } });

function hmText(ms) { var m = Math.max(0, Math.round(ms / 60000)); return tr('hm', { h: Math.floor(m / 60), m: m % 60 }); }
function timeText(ts) {
  var d = new Date(ts), t = d.toLocaleTimeString(loc(), { hour: '2-digit', minute: '2-digit' });
  return (new Date().toDateString() === d.toDateString()) ? t : dShort(d) + ' ' + t;
}
function localInput(ts) { var d = new Date(ts); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + 'T' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
function powerCard() {
  var out = S.em.out || S.em.start, el = now() - out, H = 3600000, f = S.fam || {};
  var fr = el < 4 * H ? '<div class="note info">' + esc(tr('fridgeOk', { t: timeText(out + 4 * H) })) + '</div>' : '<div class="note">' + esc(tr('fridgeOver')) + '</div>';
  var fz = el < 24 * H ? '<div class="note info">' + esc(tr('freezerOk', { t: timeText(out + 48 * H), u: timeText(out + 24 * H) })) + '</div>' :
    el < 48 * H ? '<div class="note">' + esc(tr('freezerHalf', { t: timeText(out + 48 * H) })) + '</div>' : '<div class="note">' + esc(tr('freezerOver')) + '</div>';
  return '<section class="card stack"><h2>' + esc(tr('outT')) + '</h2><p style="margin:0" class="num">' + esc(tr('outSince', { d: timeText(out), h: hmText(el) })) + '</p>' + fr + fz +
    '<div class="field"><label for="em-out">' + esc(tr('outSet')) + '</label><input class="input" type="datetime-local" id="em-out" value="' + localInput(out) + '"></div>' +
    '<div class="btns"><button class="btn" data-em-outnow>' + esc(tr('outNow')) + '</button></div>' + (f.fuse ? '<p class="muted small" style="margin:0">' + esc(tr('fuseAt')) + ': ' + esc(f.fuse) + '</p>' : '') + '</section>';
}
function famLines(keys) {
  var f = S.fam || {}, lab = { meetNear: 'meetNear', meetFar: 'meetFar', stopcock: 'stopcockAt', gasvalve: 'gasAt', fuse: 'fuseAt', kids: 'famKids' };
  var rows = keys.filter(function (k) { return f[k]; }).map(function (k) { return '<dt>' + esc(tr(lab[k])) + '</dt><dd>' + esc(f[k]) + '</dd>'; }).join('');
  return rows ? '<dl class="info">' + rows + '</dl>' : '<p class="muted small" style="margin:0">' + esc(tr('notFilled')) + '</p>';
}
function meetCard() {
  var cs = ((S.fam || {}).contacts || []).filter(function (c) { return c.n || c.p; });
  return '<section class="card stack"><h2>' + esc(tr('meetT')) + '</h2>' + famLines(['meetNear', 'meetFar', 'kids']) +
    (cs.length ? '<div class="numbox" style="margin:0">' + cs.map(function (c) { return '<div><span>' + esc(c.n) + (c.r ? ' · ' + esc(c.r) : '') + '</span><b>' + (c.p ? '<a class="tel" href="tel:' + esc(c.p.replace(/[^\d+]/g, '')) + '" data-ext>' + esc(c.p) + '</a>' : '') + '</b></div>'; }).join('') + '</div>' : '') +
    '<div class="btns"><button class="btn" data-em-sub="fam">' + esc(tr('openFam')) + '</button><button class="btn" data-em-sub="bags">' + esc(tr('openBags')) + '</button></div></section>';
}
function shutCard() { return '<section class="card stack"><h2>' + esc(tr('shutT')) + '</h2>' + famLines(['stopcock', 'gasvalve', 'fuse']) + '<div class="btns"><button class="btn" data-em-sub="fam">' + esc(tr('openFam')) + '</button></div></section>'; }
VIEWS.em = function () {
  if (!emOn()) return VIEWS.home();
  var sc = emScen(), b = battery(), t = totals(), dim = S.em.dim !== false, th = hasTorch();
  var h = '<section class="card emhead"><div class="eyebrow">' + esc(tr('emModeOn')) + '</div><h2>' + esc(sc.t) + '</h2><p class="muted small" style="margin:2px 0 10px">' + esc(tr('emSince', { d: timeText(S.em.start) })) + '</p>' +
    '<div class="btns"><button class="btn" data-em-pick>' + esc(tr('emChange')) + '</button><button class="btn danger" data-em-end>' + esc(tr('emEnd')) + '</button></div></section>';
  if (!isWin()) h += '<section class="card stack"><div class="sec-title"><h2>' + esc(tr('batT')) + '</h2>' + (b ? '<b class="num">' + b.level + '%' + (b.charging ? ' · ' + esc(tr('batCharging')) : '') + '</b>' : '') + '</div>' +
    (b ? '<div class="bar ' + (b.level <= 20 ? 'bad' : b.level <= 50 ? 'acc' : 'ok') + '"><i style="width:' + b.level + '%"></i></div>' : '<p class="muted small" style="margin:0">' + esc(tr('batUnknown')) + '</p>') +
    (b && b.saver === true ? '<p class="small" style="margin:0;color:var(--ok)">✓ ' + esc(tr('batSaverOn')) + '</p>' :
      '<div class="btns" style="align-items:center;justify-content:space-between"><span class="small">' + esc(b && b.saver === false ? tr('batSaverOff') : '') + '</span><button class="btn primary" data-saver>' + esc(isIos() ? tr('iosLpT') : tr('batTurnOn')) + '</button></div>') +
    '<label class="switch" for="em-dim"><span>' + esc(tr('dimT')) + '</span><input type="checkbox" id="em-dim"' + (dim ? ' checked' : '') + '></label><p class="muted small" style="margin:0">' + esc(tr('remPaused')) + '</p></section>';
  h += '<section class="card stack"><h2>' + esc(tr('toolsT')) + '</h2><div class="emtools">' +
    (isWin() ? '' : '<button class="tool" data-tool="torch" aria-pressed="' + tool.torch + '"' + (th ? '' : ' disabled') + '><svg viewBox="0 0 24 24"><path d="M8 3h8l-1 6H9z"/><path d="M9 9l1 12h4l1-12"/></svg>' + esc(tr('torch')) + '</button>' +
    '<button class="tool" data-tool="sos" aria-pressed="' + tool.sos + '"' + (th ? '' : ' disabled') + '><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.5"/><path d="M9.5 12h5"/><circle cx="19" cy="12" r="1.5"/></svg>' + esc(tr('sosLight')) + '</button>') +
    '<button class="tool" data-tool="sound" aria-pressed="' + tool.sound + '"><svg viewBox="0 0 24 24"><path d="M4 9.5h4l5-4v13l-5-4H4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/></svg>' + esc(tr('signalSound')) + '</button>' +
    '<button class="tool" data-tool="screen"><svg viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="18" rx="2"/><path d="M12 7.5v1M9 12h6M12 15.5v1"/></svg>' + esc(tr('screenLight')) + '</button></div>' +
    '<p class="muted small" style="margin:0">' + esc(th || isWin() ? tr('toolsNote') : tr('noTorch')) + '</p></section>';
  if (sc.id === 'power') h += powerCard();
  if (sc.id === 'evac') h += meetCard();
  if (sc.id === 'flood' || sc.id === 'storm' || sc.id === 'gas') h += shutCard();
  h += '<section class="card"><h2>' + esc(tr('suppliesT')) + '</h2><dl class="kv" style="margin:10px 0 0"><dt>' + esc(tr('foodLeft', { n: nfmt(Math.floor(t.foodDays), 0) })) + '</dt><dd></dd><dt>' +
    esc(tr('waterLeft', { n: nfmt(Math.floor(t.waterDays), 0), l: nfmt(t.waterL, 0) })) + '</dt><dd></dd></dl><div class="btns" style="margin-top:10px"><button class="btn" data-tab="rations">' + esc(tr('rations')) + '</button></div></section>';
  h += '<h2 class="hubtitle" style="margin-top:6px">' + esc(sc.t) + '</h2>' + numbersBox(SCEN_NUM[sc.id]) + scenGroups(sc);
  var cards = (EM_SKILLS[sc.id] || []).map(function (x) { var sk = P().skills.filter(function (s) { return s.id === x[0]; })[0], c = sk && sk.cards.filter(function (c) { return c.id === x[1]; })[0]; return c ? '<button class="chip" data-open-card="' + x[0] + '|' + x[1] + '">' + esc(c.t) + '</button>' : ''; }).join('');
  if (cards) h += '<section class="card"><h2>' + esc(tr('skillsFor')) + '</h2><div class="chips wrap" style="margin-top:10px">' + cards + '</div></section>';
  return h;
};
setInterval(function () { if (emOn() && S.ui.tab === 'em' && !document.hidden && !$layer.innerHTML && !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) rerender(); }, 30000);
window.onEmShortcut = function (type) { if (P().scen.some(function (s) { return s.id === type; })) emStart(type); };
var shortcutLang = null;
function updateShortcuts() {
  if (shortcutLang === S.lang || !NB || !NB.setShortcuts) return; shortcutLang = S.lang;
  try { NB.setShortcuts(JSON.stringify(P().scen.filter(function (s) { return ['power', 'flood', 'evac', 'gas'].indexOf(s.id) >= 0; }).map(function (s) { return { id: s.id, label: s.t }; }))); } catch (e) {}
}

var APP_NAME = 'Rezerva – Bunker stock';
var APP_VERSION = '';
try { if (NB && NB.version) APP_VERSION = NB.version(); } catch (e) {}
function aboutCard() {
  return '<section class="card about" id="about"><div class="eyebrow">' + tr('aboutT') + '</div><h2>' + APP_NAME + '</h2>' +
    '<p class="muted small" style="margin:0">' + tr('sub') + (APP_VERSION ? ' · ' + tr('version') + ' ' + esc(APP_VERSION) : '') + '</p>' +
    '<p style="margin:0;font-weight:600">' + tr('madeBy') + '</p><p class="muted small" style="margin:0">© 2026 CyberCorvus Ltd · ' + tr('rights') + '</p>' +
    '<p class="small" style="margin:0">' + esc(tr('aboutText')) + ' ' + esc(tr('about')) + '</p>' +
    '<blockquote class="luck">' + esc(tr('goodLuck')) + '</blockquote></section>';
}
function applySetting(id, el) {
  var s = S.settings, r = s.remind, v = el.type === 'checkbox' ? el.checked : el.value, reschedule = false, recountry = false;
  switch (id) {
    case 's-adults': s.adults = Math.max(1, Math.round(num(v, 2))); el.value = s.adults; break;
    case 's-children': s.children = Math.max(0, Math.round(num(v, 0))); el.value = s.children; break;
    case 's-babies': s.babies = Math.max(0, Math.round(num(v, 0))); el.value = s.babies; break;
    case 's-pets': s.pets = Math.max(0, Math.round(num(v, 0))); el.value = s.pets; break;
    case 's-days': s.days = Math.max(1, Math.round(num(v, 60))); el.value = s.days; break;
    case 's-ra': s.rA = snapRation(v); break;
    case 's-rc': s.rC = snapRation(v); break;
    case 's-water': s.waterL = Math.max(0.5, num(v, 2)); el.value = s.waterL; break;
    case 's-budget': s.budget = Math.max(1, fromCur(num(v, toCur(100)))); break;
    case 's-country': if (COUNTRIES[v]) { s.country = v; recountry = true; } break;
    case 's-start': if (/^\d{4}-\d{2}$/.test(v)) s.planStart = v; break;
    case 's-ron': r.on = !!v; reschedule = true; break;
    case 's-d1': r.d1 = Math.max(0, Math.round(num(v, 30))); break;
    case 's-d2': r.d2 = Math.max(0, Math.round(num(v, 7))); break;
    case 's-hour': r.hour = Math.min(23, Math.max(0, Math.round(num(v, 9)))); reschedule = true; break;
  }
  if (['s-ron', 's-d1', 's-d2', 's-hour'].indexOf(id) < 0) S.setTs = now();
  save(true);
  if (reschedule && NB) try { NB.schedule(r.hour, r.on); } catch (e) {}
  if (recountry) rerender();
}

/* ---------- backup / csv ---------- */
function stamp() { return new Date().toISOString().slice(0, 10); }
function exportFile(name, mime, text, okMsg) {
  if (NB) { pendingExportMsg = okMsg; NB.exportFile(name, mime, text); return; }
  try { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: mime })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); if (okMsg) toast(okMsg); }
  catch (e) { toast(String(e)); }
}
var pendingExportMsg = null;
window.onExportDone = function (ok, err) { if (ok) toast(pendingExportMsg || 'OK'); else if (err) toast(err); pendingExportMsg = null; };
/* ---------- password-protected backup (native) ---------- */
var BK_WEEK = 7 * 86400000, bkBusy = false, bkQuiet = false, bkAfterPw = false, incomingLeaf = null;
function hasBk() { return !!(NB && typeof NB.backupStatus === 'function'); }
function bkStatus() { try { var o = JSON.parse(NB.backupStatus() || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
function mb(n) { return n >= 1048576 ? nfmt(n / 1048576, 1) + ' MB' : nfmt(Math.max(1, Math.round(n / 1024)), 0) + ' KB'; }
function bkLeafNames() { var out = []; Object.keys(S.leaf || {}).forEach(function (k) { (S.leaf[k] || []).forEach(function (x) { if (x && x.f) out.push(x.f); }); }); return JSON.stringify(out); }
function bkPayload() { save(true); return JSON.stringify(S); }
function bkRun(quiet) {
  if (!hasBk() || bkBusy) return; var st = bkStatus(); if (!st.folder || !st.pw) return;
  bkBusy = true; bkQuiet = !!quiet; bkRefresh();
  try { NB.backupRun(bkPayload(), bkLeafNames()); } catch (e) { bkBusy = false; bkRefresh(); }
}
/* Once a week, when the app is opened or comes back to the front. Data only changes while the app is open. */
function bkAuto() { if (!hasBk()) return; var st = bkStatus(); if (st.folder && st.pw && now() - (st.last || 0) >= BK_WEEK) bkRun(true); }
window.onBackupDone = function (ok, err, copy, size) {
  if (!copy) bkBusy = false;
  if (ok) { if (!bkQuiet || copy) toast(tr(copy ? 'bkCopySaved' : 'bkSaved', { s: mb(size || 0) })); }
  else if (!copy || err) toast(tr('bkFail', { e: err || '—' }));
  bkQuiet = false; bkRefresh();
};
window.onBackupFolder = function (name) {
  if (!name) return bkRefresh();
  var st = bkStatus(); if (!st.pw) { bkAfterPw = true; return bkPwSheet(false); }
  bkRefresh(); bkRun(false);
};
function bkRefresh() { var el = document.getElementById('backup'); if (el) { var w = document.createElement('div'); w.innerHTML = bkCard(); el.parentNode.replaceChild(w.firstChild, el); } }
function bkCard() {
  if (!hasBk()) return '';
  var st = bkStatus(), on = st.folder && st.pw, ios = window.RZ_PLATFORM === 'ios', win = isWin(), b = function (attr, k, cls) { return '<button class="btn' + (cls ? ' ' + cls : '') + '" ' + attr + '>' + esc(tr(k)) + '</button>'; };
  var h = '<section class="card" id="backup" style="display:flex;flex-direction:column;gap:12px"><h2>' + esc(tr('bkT')) + '</h2><p class="help" style="margin:0">' + esc(tr('bkIntro')) + '</p>' +
    '<div class="note info small">' + esc(tr(win ? 'bkWinNote' : ios ? 'bkIosNote' : 'bkAndroidNote')) + '</div>';
  if (!on) h += '<p class="help" style="margin:0">' + esc(tr('bkSteps')) + '</p>';
  h += '<dl class="kv" style="margin:0">' + (st.folder ? '<dt>' + esc(tr('bkFolder', { f: '' }).replace(/[:：]\s*$/, '')) + '</dt><dd>' + esc(st.folder) + '</dd>' : '') +
    (st.last ? '<dt>' + esc(tr('bkLast', { d: '', s: '' }).replace(/[:：].*$/, '')) + '</dt><dd class="num">' + esc(dShort(new Date(st.last), true)) + ' · ' + mb(st.size || 0) + '</dd>' : '') + '</dl>' +
    (on && !st.last ? '<p class="help" style="margin:0">' + esc(tr('bkNever')) + '</p>' : '') +
    (st.err ? '<div class="note small">' + esc(tr('bkErr', { e: st.err })) + '</div>' : '') +
    '<div class="btns">' + b('data-bk-folder', st.folder ? 'bkChange' : 'bkChoose', st.folder ? '' : 'primary') + b('data-bk-pw', st.pw ? 'bkChangePw' : 'bkSetPw', st.folder && !st.pw ? 'primary' : '') +
    (on ? (bkBusy ? '<button class="btn" disabled>' + esc(tr('bkWorking')) + '</button>' : b('data-bk-now', 'bkNow', 'primary')) : '') + '</div>' +
    '<div class="btns">' + (st.pw ? b('data-bk-copy', 'bkCopy') + b('data-bk-show', 'bkShow') : '') + (st.folder || st.pw ? b('data-bk-off', 'bkOffB', 'danger') : '') + '</div></section>';
  return h;
}
function bkPwSheet(change) {
  openSheet('<div class="eyebrow">' + esc(tr('bkT')) + '</div><h2>' + esc(tr('bkPwT')) + '</h2><p class="help" style="margin:4px 0 10px">' + esc(tr('bkPwIntro')) + '</p>' +
    '<div class="field"><label for="bk-p1">' + esc(tr('bkPw1')) + '</label><input class="input" type="password" id="bk-p1" autocomplete="new-password" maxlength="200"></div>' +
    '<div class="field" style="margin-top:10px"><label for="bk-p2">' + esc(tr('bkPw2')) + '</label><input class="input" type="password" id="bk-p2" autocomplete="new-password" maxlength="200"></div>' +
    '<label class="tick" style="margin-top:6px"><input type="checkbox" id="bk-vis"><span>' + esc(tr('bkPwShowChk')) + '</span></label>' +
    '<div class="note small" style="margin-top:10px">' + esc(tr('bkPwWarn')) + (change ? ' ' + esc(tr('bkPwOld')) : '') + '</div><p class="small" id="bk-err" role="alert" style="color:var(--bad);margin:8px 0 0"></p>' +
    '<div class="btns"><button class="btn primary" data-bk-pwsave>' + esc(tr('bkPwSave')) + '</button><button class="btn" data-close>' + esc(tr('cancel')) + '</button></div>');
  setTimeout(function () { var i = document.getElementById('bk-p1'); if (i) i.focus(); }, 50);
}
function bkPwSave() {
  var p1 = document.getElementById('bk-p1').value, p2 = document.getElementById('bk-p2').value, er = document.getElementById('bk-err');
  if (p1.length < 8) { er.textContent = tr('bkPwShort'); return; }
  if (p1 !== p2) { er.textContent = tr('bkPwDiff'); return; }
  var ok = false; try { ok = NB.backupSetPassword(p1); } catch (e) {}
  if (!ok) { er.textContent = tr('bkPwFail'); return; }
  closeSheet(); bkRefresh();
  if (bkAfterPw) { bkAfterPw = false; bkRun(false); }
}
var bkPrintWanted = false;
window.onBackupReveal = function (pw, purpose) {
  if (purpose === 'print') { doPrint(pw); return; }
  if (!pw) { toast(tr('bkRevealNo')); return; }
  openSheet('<div class="eyebrow">' + esc(tr('bkT')) + '</div><h2>' + esc(tr('bkPwT')) + '</h2><p class="bkpw num" style="font:600 20px/1.4 ui-monospace,Menlo,Consolas,monospace;word-break:break-all;margin:10px 0;user-select:all">' + esc(pw) + '</p>' +
    '<div class="note info small">' + esc(tr('bkShowNote')) + '</div><div class="btns"><button class="btn primary" data-close>' + esc(tr('close')) + '</button></div>');
};
window.onBackupLocked = function () {
  openSheet('<div class="eyebrow">' + esc(tr('syncT')) + '</div><h2>' + esc(tr('bkLockedT')) + '</h2><p class="help" style="margin:4px 0 10px">' + esc(tr('bkLockedIntro')) + '</p>' +
    '<div class="field"><label for="bk-rp">' + esc(tr('bkPw1')) + '</label><input class="input" type="password" id="bk-rp" autocomplete="current-password" maxlength="200"></div>' +
    '<p class="small" id="bk-rerr" role="alert" style="color:var(--bad);margin:8px 0 0"></p>' +
    '<div class="btns"><button class="btn primary" data-bk-restore>' + esc(tr('bkOpen')) + '</button><button class="btn" data-bk-restore-cancel>' + esc(tr('cancel')) + '</button></div>');
  setTimeout(function () { var i = document.getElementById('bk-rp'); if (i) i.focus(); }, 50);
};
function bkRestore() {
  var i = document.getElementById('bk-rp'), btn = document.querySelector('[data-bk-restore]'); if (!i || !i.value) return;
  if (btn) { btn.disabled = true; btn.textContent = tr('bkOpening'); }
  try { NB.backupRestore(i.value); } catch (e) { window.onBackupRestoreFail('format'); }
}
window.onBackupRestoreFail = function (kind) {
  var er = document.getElementById('bk-rerr'), btn = document.querySelector('[data-bk-restore]');
  if (btn) { btn.disabled = false; btn.textContent = tr('bkOpen'); }
  if (er) er.textContent = tr(kind === 'pw' ? 'bkWrongPw' : 'bkBadFile'); else toast(tr(kind === 'pw' ? 'bkWrongPw' : 'bkBadFile'));
};
/* The backup holds the whole app data; its leaflets are already back in the leaflets folder. */
window.onBackupRestored = function (stateJson, namesJson) {
  var raw = null, names = [];
  try { raw = JSON.parse(stateJson); names = JSON.parse(namesJson || '[]'); } catch (e) {}
  if (!raw) return window.onBackupRestoreFail('format');
  try { var lf = sanitizeState(raw, true).leaf || {}; incomingLeaf = {}; Object.keys(lf).forEach(function (k) { var a = lf[k].filter(function (x) { return names.indexOf(x.f) >= 0; }); if (a.length) incomingLeaf[k] = a; }); } catch (e) { incomingLeaf = null; }
  closeSheet(); window.onImportData(stateJson);
};
function addIncomingLeaf() {
  if (!incomingLeaf) return; S.leaf = S.leaf || {};
  Object.keys(incomingLeaf).forEach(function (k) { var have = S.leaf[k] || (S.leaf[k] = []); incomingLeaf[k].forEach(function (x) { if (!have.some(function (y) { return y.f === x.f; })) have.push(x); }); });
  incomingLeaf = null;
}
/* ---------- first start: welcome, household, where to change it ---------- */
function gearIcon() { var g = document.getElementById('gear'); return g ? g.innerHTML : ''; }
function welcomeSheet(step) {
  var st = '<div class="eyebrow">' + esc(tr('wlStep', { n: step })) + '</div>', s = S.settings, h;
  if (step === 1) {
    h = st + '<h2>' + esc(tr('wlT')) + '</h2><p style="font-size:17px;font-weight:600;margin:10px 0 6px">' + esc(tr('wlP1')) + '</p><p class="help" style="margin:0">' + esc(tr('wlP2')) + '</p>' +
      '<div class="btns"><button class="btn primary" data-wl="2">' + esc(tr('wlStart')) + '</button></div>';
  } else if (step === 2) {
    var nf = function (id, k, v) { return '<div class="field"><label for="' + id + '">' + esc(tr(k)) + '</label><input class="input num" id="' + id + '" inputmode="decimal" value="' + esc(v) + '"></div>'; };
    var sl = function (id, k, v) { return '<div class="field"><label for="' + id + '">' + esc(tr(k)) + '</label><select class="input" id="' + id + '">' + RATIONS.map(function (x) { return '<option value="' + x + '"' + (x === v ? ' selected' : '') + '>' + nfmt(x, 0) + ' ' + uK() + '</option>'; }).join('') + '</select></div>'; };
    h = st + '<h2>' + esc(tr('wlHhT')) + '</h2><p class="help" style="margin:4px 0 12px">' + esc(tr('wlHhIntro')) + '</p>' +
      '<div class="field"><label for="w-country">' + esc(ctx('country')) + '</label>' + countrySelect('w-country').replace(/^<div class="field"><label[^>]*>[^<]*<\/label>/, '') +
      '<div class="grid2">' + nf('w-adults', 'adults', s.adults) + nf('w-children', 'children', s.children) + nf('w-babies', 'babies', s.babies) + nf('w-pets', 'pets', s.pets) + '</div>' +
      '<div class="grid2" style="margin-top:10px">' + nf('w-days', 'planDays', s.days) + nf('w-water', 'waterPP', s.waterL) + '</div>' +
      '<div class="grid2" style="margin-top:10px">' + sl('w-ra', 'rationA', s.rA) + sl('w-rc', 'rationC', s.rC) + '</div>' +
      '<div class="btns"><button class="btn primary" data-wl-save>' + esc(tr('wlSave')) + '</button></div>';
  } else {
    h = st + '<h2>' + esc(tr('wlChangeT')) + '</h2><p style="display:flex;gap:10px;align-items:flex-start;margin:8px 0 10px"><span class="wlgear" aria-hidden="true">' + gearIcon() + '</span><span>' + esc(tr('wlChange')) + '</span></p>' +
      '<ul class="wl">' + ['wlPeople', 'wlPets', 'wlDays', 'wlKcal', 'wlWater'].map(function (k) { var t = tr(k), i = t.indexOf(':'); return '<li><b>' + esc(t.slice(0, i + 1)) + '</b>' + esc(t.slice(i + 1)) + '</li>'; }).join('') + '</ul>' +
      '<div class="btns"><button class="btn primary" data-close>' + esc(tr('wlGo')) + '</button><button class="btn" data-wl-settings>' + esc(tr('settings')) + '</button></div>';
  }
  openSheet('<div data-welcome="' + step + '">' + h + '</div>');
}
function welcomeSave() {
  var s = S.settings, v = function (id) { var e = document.getElementById(id); return e ? e.value : ''; }, int = function (id, d, lo) { return Math.max(lo, Math.round(num(v(id), d))); };
  s.adults = int('w-adults', s.adults, 1); s.children = int('w-children', s.children, 0); s.babies = int('w-babies', s.babies, 0); s.pets = int('w-pets', s.pets, 0);
  s.days = Math.min(3650, int('w-days', s.days, 1)); s.waterL = Math.min(20, Math.max(0.5, num(v('w-water'), s.waterL)));
  s.rA = snapRation(v('w-ra')); s.rC = snapRation(v('w-rc')); if (COUNTRIES[v('w-country')]) s.country = v('w-country');
  S.setTs = now(); save(); rerender(); welcomeSheet(3);
}
/* ---------- sync: incoming data ---------- */
function syncPayload() {
  var st = JSON.parse(JSON.stringify(S.settings)); delete st.remind;
  return { v: 2, kind: 'sync', hh: S.hh, dev: S.dev, at: now(), items: S.items, custom: S.custom, hid: S.hid, plan: S.plan, meds: S.meds, health: S.health, fam: S.fam, bags: S.bags, maint: S.maint, settings: st, setTs: S.setTs };
}
function lastChange(o) {
  var t = 0;
  Object.keys(o.items || {}).forEach(function (id) { var f = (o.items[id] || {}).f || {}; Object.keys(f).forEach(function (k) { if (f[k][1] > t) t = f[k][1]; }); });
  Object.keys(o.plan || {}).forEach(function (k) { if ((o.plan[k].ts || 0) > t) t = o.plan[k].ts; });
  return Math.max(t, o.setTs || 0, o.at || 0);
}
var incoming = null;
window.onImportData = function (text) {
  var o = null;
  try { o = JSON.parse(text); } catch (e) {}
  if (!o || (o.v !== 1 && o.v !== 2) || !o.items) { toast(tr('importBad')); return; }
  if (o.v === 1) { var t = defaults(); t.dev = 'old'; t = merge(t, o); migrateV1(t, o); t.hh = ''; o = t; o.v1 = true; }
  try { o = sanitizeState(o, false); } catch (e) { toast(tr('importBad')); return; }
  incoming = o;
  var same = o.hh && o.hh === S.hh, lc = lastChange(o);
  var when = lc > 1 ? dShort(new Date(lc), true) : '—';
  openSheet('<div class="eyebrow">' + tr('syncT') + '</div><h2>' + tr('inTitle') + '</h2>' +
    '<p class="small" style="margin:0">' + tr('inFrom', { w: o.v1 ? tr('backupFromV1') : same ? tr('sameHH') : tr('otherHH'), d: esc(when) }) + '</p>' +
    (!same ? '<div class="note">' + esc(tr('inOther')) + '</div>' : '') +
    '<div class="btns" style="flex-direction:column;align-items:stretch">' +
    '<button class="btn' + (same ? ' primary' : '') + '" data-in-merge>' + tr('merge') + '</button>' +
    '<button class="btn' + (same ? '' : ' primary') + '" data-in-replace>' + tr('replace') + '</button>' +
    '<button class="btn" data-close>' + tr('cancel') + '</button></div>');
};
window.onSyncData = function (payload) { decodePayload(payload).then(window.onImportData, function (e) { toast(tr(e && e.message === 'old' ? 'qrOld' : 'importBad')); }); };
function mergeState(o) {
  var changed = 0;
  Object.keys(o.items || {}).forEach(function (id) {
    var a = itemRec(id), b = o.items[id] || {}, before = JSON.stringify(a);
    ['inc', 'dec'].forEach(function (c) { var m = b[c] || {}; Object.keys(m).forEach(function (d) { if (!(a[c][d] >= m[d])) a[c][d] = m[d]; }); });
    var bf = b.f || {}; Object.keys(bf).forEach(function (k) { if (!a.f[k] || bf[k][1] > a.f[k][1]) a.f[k] = bf[k]; });
    if (JSON.stringify(a) !== before) changed++;
  });
  (o.custom || []).forEach(function (c) { var m = customRec(c.id); if (!m) { S.custom.push(c); changed++; } else if ((c.ts || 0) > (m.ts || 0)) { S.custom[S.custom.indexOf(m)] = c; changed++; } });
  Object.keys(o.hid || {}).forEach(function (id) { var x = o.hid[id], m = S.hid[id]; if (!m || x[1] > m[1]) S.hid[id] = x; });
  Object.keys(o.plan || {}).forEach(function (k) { var x = o.plan[k], m = S.plan[k]; if (!m || (x.ts || 0) > (m.ts || 0)) S.plan[k] = x; });
  Object.keys(o.meds || {}).forEach(function (k) { var x = o.meds[k], m = S.meds[k]; if (!m || (x.ts || 0) > (m.ts || 0)) { S.meds[k] = x; changed++; } });
  if (o.health && (o.health.ts || 0) > ((S.health || {}).ts || 0)) S.health = o.health;
  if (o.fam && (o.fam.ts || 0) > ((S.fam || {}).ts || 0)) { S.fam = o.fam; changed++; }
  S.bags = S.bags || {}; Object.keys(o.bags || {}).forEach(function (k) { var x = o.bags[k], m = S.bags[k]; if (!x) return; if (!m) { S.bags[k] = x; changed++; return; } var r = mergeBag(m, x); if (r) { S.bags[k] = r; changed++; } });
  S.maint = S.maint || {}; Object.keys(o.maint || {}).forEach(function (k) { var x = o.maint[k], m = S.maint[k]; if (x && (!m || (x.ts || 0) > (m.ts || 0))) { S.maint[k] = x; changed++; } });
  if ((o.setTs || 0) > (S.setTs || 0) && o.settings) {
    var r = S.settings.remind; S.settings = merge(defaults(), { settings: o.settings }).settings; S.settings.remind = r; S.setTs = o.setTs;
  }
  return changed;
}
function doMerge() {
  var o = incoming; incoming = null; if (!o) return;
  delete S._readFail; var before = JSON.stringify(S), n;
  try { n = mergeState(o); addIncomingLeaf(); } catch (e) { S = JSON.parse(before); closeSheet(); toast(tr('importBad')); return; }
  S.lastSync = now(); save(true); closeSheet(); emApply(); rerender(); toast(tr('merged', { n: n }));
}
function doReplace() {
  var o = incoming; incoming = null; if (!o) return;
  var keep = { dev: S.dev, lang: S.lang, ui: S.ui, remind: S.settings.remind, leaf: S.leaf, scen: S.scen, em: S.em, inst: S.inst };
  var fresh = merge(defaults(), { items: o.items, custom: o.custom, plan: o.plan, meds: o.meds || {}, health: o.health || {}, fam: o.fam || {}, bags: o.bags || {}, maint: o.maint || {}, hid: o.hid, settings: o.settings, setTs: o.setTs });
  fresh.leaf = keep.leaf || {}; fresh.scen = keep.scen || {}; fresh.em = keep.em; fresh.inst = keep.inst;
  // A new phone id after Replace, so counters copied from the other phone can't be confused with this one's.
  fresh.hh = o.hh || fresh.hh; fresh.dev = rid(); fresh.lang = keep.lang; fresh.ui = keep.ui; fresh.settings.remind = keep.remind; fresh.lastSync = now();
  S = fresh; addIncomingLeaf(); save(true); closeSheet(); emApply(); rerender(); toast(tr('replaced'));
}

/* ---------- sync: sending ---------- */
function b64FromBytes(u8) { var s = ''; for (var i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }
function encodePayload(json) {
  if (window.CompressionStream) {
    try { return new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer().then(function (b) { return 'Z' + b64FromBytes(new Uint8Array(b)); }); } catch (e) {}
  }
  return Promise.resolve('J' + btoa(unescape(encodeURIComponent(json))));
}
function decodePayload(p) {
  try {
  var b = atob(p.slice(1)), u8 = new Uint8Array(b.length);
  for (var i = 0; i < b.length; i++) u8[i] = b.charCodeAt(i);
  if (p[0] === 'Z') {
    if (!window.DecompressionStream) return Promise.reject(new Error('old'));
    return new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate'))).text();
  }
  return Promise.resolve(decodeURIComponent(escape(b)));
  } catch (e) { return Promise.reject(e); }
}
var qrTimer = null;
function stopQr() { clearInterval(qrTimer); qrTimer = null; if (NB && NB.keepScreenOn) try { NB.keepScreenOn(false); } catch (e) {} }
function showQr() {
  if (!NB || !NB.qrMatrix) { toast(tr('qrOnlyApp')); return; }
  save(true);
  encodePayload(JSON.stringify(syncPayload())).then(function (data) {
    var size = 280, sid = rid().slice(0, 4), parts = [];
    for (var i = 0; i < data.length; i += size) parts.push(data.slice(i, i + size));
    var frames = parts.map(function (c, i) { return 'RZV|' + sid + '|' + (i + 1) + '|' + parts.length + '|' + c; });
    var mats = frames.map(function (f) { return NB.qrMatrix(f); });
    openSheet('<div class="eyebrow">' + tr('syncT') + '</div><h2>' + tr('qrTitle') + '</h2>' +
      '<div class="qrbox"><canvas id="qrc" width="600" height="600" aria-label="QR"></canvas></div>' +
      '<p class="center num" id="qrn" style="margin:0;font-weight:600"></p><p class="help" style="margin:0">' + esc(tr('qrHelp')) + '</p>' +
      '<div class="btns" style="justify-content:flex-end"><button class="btn primary" data-close>' + tr('close') + '</button></div>');
    if (NB.keepScreenOn) try { NB.keepScreenOn(true); } catch (e) {}
    var k = 0;
    var draw = function () {
      var c = document.getElementById('qrc'); if (!c) { stopQr(); return; }
      var m = mats[k], parts2 = m.split(':'), n = +parts2[0], bits = parts2[1], quiet = 4, cell = Math.floor(c.width / (n + quiet * 2));
      var ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.fillStyle = '#000';
      var off = Math.floor((c.width - cell * n) / 2);
      for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (bits.charCodeAt(y * n + x) === 49) ctx.fillRect(off + x * cell, off + y * cell, cell, cell);
      document.getElementById('qrn').textContent = tr('qrFrame', { i: k + 1, n: mats.length });
      k = (k + 1) % mats.length;
    };
    draw(); qrTimer = setInterval(draw, mats.length > 1 ? 450 : 2000);
  });
}
function sendFile() {
  save(true);
  var name = 'rezerva-sync-' + stamp() + '.json', text = JSON.stringify(syncPayload());
  if (NB && NB.shareFile) NB.shareFile(name, 'application/json', text, tr('syncT'));
  else exportFile(name, 'application/json', text, tr('exported'));
}
function csv() {
  var head = ['Category', 'Item', 'Current', 'Target', 'Unit', 'Status', 'Best before', 'Unit price ' + cty().cur, 'To buy', 'Cost to buy ' + cty().cur, 'kcal/unit', 'Location', 'Notes'];
  var rows = allItems().map(function (it) { var tb = Math.max(0, it.t - it.cur);
    return [catName(it.cat), L(it.n), it.cur, it.t, L(it.u), status(it).toUpperCase(), it.exp, toCur(it.p), tb, round(toCur(tb * it.p)), it.k, L(it.loc), it.memo]; });
  return '﻿' + [head].concat(rows).map(function (r) { return r.map(function (c) { var isText = typeof c === 'string'; c = String(c == null ? '' : c); if (isText && /^[=+\-@\t\r]/.test(c)) c = "'" + c; return /[",\n;]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\r\n');
}

/* ---------- confirm + toast ---------- */
function confirmSheet(q, label, fn) {
  openSheet('<h2>' + esc(q) + '</h2><div class="btns" style="justify-content:flex-end"><button class="btn" data-close>' + tr('cancel') + '</button><button class="btn danger" id="yes">' + esc(label) + '</button></div>');
  document.getElementById('yes').onclick = function () { fn(); };
}
var toastT;
var toastAction = null;
function toast(msg, actLabel, act) {
  var el = document.getElementById('toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.innerHTML = '<span>' + esc(msg) + '</span>' + (actLabel ? '<button class="toast-act" data-toast-act>' + esc(actLabel) + '</button>' : '');
  toastAction = act || null; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; toastAction = null; }, act ? 6000 : String(msg).length > 80 ? 4500 : 2600);
}

/* ---------- events ---------- */
document.addEventListener('click', function (e) {
  var el = e.target.closest('button,a,[data-close-scrim]'); if (!el) return;
  var d = el.dataset;
  if (d.closeScrim !== undefined) { if (e.target === el) closeSheet(); return; }
  if (d.ext !== undefined && NB) { e.preventDefault(); NB.openUrl(el.href); return; }
  if (d.tab) return go(d.tab);
  if (d.figStep) return figGo(el.closest('.figs'), +d.figStep);
  if (d.wl) return welcomeSheet(+d.wl);
  if (d.wlSave !== undefined) return welcomeSave();
  if (d.wlSettings !== undefined) { closeSheet(); return go('settings'); }
  if (d.wlOpen !== undefined) return welcomeSheet(1);
  if (d.bkFolder !== undefined) { NB.backupChooseFolder(); return; }
  if (d.bkPw !== undefined) { bkAfterPw = false; return bkPwSheet(bkStatus().pw); }
  if (d.bkPwsave !== undefined) return bkPwSave();
  if (d.bkNow !== undefined) return bkRun(false);
  if (d.bkCopy !== undefined) { NB.backupSaveCopy(bkPayload(), bkLeafNames()); return; }
  if (d.bkShow !== undefined) { NB.backupReveal(tr('bkRevealReason'), 'show'); return; }
  if (d.bkOff !== undefined) return confirmSheet(tr('bkOffQ'), tr('bkOffB'), function () { try { NB.backupForget(); } catch (e) {} closeSheet(); bkRefresh(); });
  if (d.bkRestore !== undefined) return bkRestore();
  if (d.bkRestoreCancel !== undefined) { try { NB.backupRestoreCancel(); } catch (e) {} return closeSheet(); }
  if (d.inMerge !== undefined) return doMerge();
  if (d.med) return medSheet(d.med);
  if (d.addMed !== undefined) { var mid = 'm' + now().toString(36) + rid().slice(0, 3); S.meds[mid] = { id: mid, ts: now(), name: tr('newMed'), form: 'tablet', person: '' }; save(); medSheet(mid); var mn = document.getElementById('m-name'); if (mn) { mn.focus(); mn.select(); } return; }
  if (d.editHealth !== undefined) return healthSheet();
  if (d.delMed !== undefined) { var dm2 = openMed; return confirmSheet(tr('delMedQ'), tr('confirm'), function () {
      (S.leaf[dm2] || []).forEach(function (x) { try { NB && NB.deleteLeaflet && NB.deleteLeaflet(x.f); } catch (e) {} });
      delete S.leaf[dm2]; S.meds[dm2].del = true; S.meds[dm2].ts = now(); save(true); openMed = null; closeSheet(); }); }
  if (d.leafAdd) { if (NB && NB.pickLeaflet) NB.pickLeaflet(openMed, d.leafAdd); return; }
  if (d.leafOpen) { var lf = (S.leaf[openMed] || [])[+d.leafOpen]; if (lf && NB && NB.openLeaflet) NB.openLeaflet(lf.f, lf.m); return; }
  if (d.leafDel) { var arr = S.leaf[openMed] || [], gone = arr.splice(+d.leafDel, 1)[0]; if (gone) try { NB && NB.deleteLeaflet && NB.deleteLeaflet(gone.f); } catch (e) {} save(true); return medSheet(openMed); }
  if (d.inReplace !== undefined) { var inc = incoming; return confirmSheet(tr('replaceQ'), tr('replace'), function () { incoming = inc; doReplace(); }); }
  if (d.sendFile !== undefined) return sendFile();
  if (d.showQr !== undefined) return showQr();
  if (d.scanQr !== undefined) { if (NB && NB.scanQr) NB.scanQr(S.lang); else toast(tr('qrOnlyApp')); return; }
  if (d.toastAct !== undefined) { var fa = toastAction; toastAction = null; var te = document.getElementById('toast'); if (te) te.hidden = true; if (fa) fa(); return; }
  if (d.rk) { S.ui.rk = +d.rk; save(); return rerender(); }
  if (d.serv) { S.ui.serv = Math.min(20, Math.max(1, (S.ui.serv || 1) + (+d.serv))); save(); return rerender(); }
  if (d.randomise !== undefined) { S.ui.day = randomDay(); save(); return rerender(); }
  if (d.useRecipe) { var rr = RECIPES.filter(function (x) { return x.id === d.useRecipe; })[0], sv = S.ui.serv || 1, sz = sizeRecipe(rr, rationK(), sv);
    if (el.closest('.daylist')) { var dm = (S.ui.day.meals || []).filter(function (m) { return m.rid === rr.id; })[0]; if (dm) sz = sizeRecipe(rr, dm.kcal, sv); }
    if (sz && sz.ok) takeFromStock(sz.lines); return; }
  if (d.useDay !== undefined) { var dd = S.ui.day, lines = []; dd.meals.forEach(function (m) { var r2 = RECIPES.filter(function (x) { return x.id === m.rid; })[0]; var z = r2 && sizeRecipe(r2, m.kcal, dd.serv); if (z) lines = lines.concat(z.lines); }); takeFromStock(lines); return; }
  if (d.resetTarget !== undefined) { setField(openId, 't', null); var ti = getItem(openId); document.getElementById('f-t').value = ti.t; sheetUpdateDerived(); return; }
  if (d.gear !== undefined) return go(S.ui.tab === 'settings' ? 'home' : 'settings');
  if (d.help !== undefined) { if (S.ui.tab === 'help') return closeHelp(); return openHelp(HELP_FOR[S.ui.tab]); }
  if (d.helpBack !== undefined) return closeHelp();
  if (d.openSub) { S.ui.subFrom = S.ui.tab === 'em' ? 'em' : 'guide'; if (d.openSub === 'skills') { S.ui.skill = null; skillQuery = ''; } if (d.openSub === 'scen') S.ui.scen = null; return go(d.openSub); }
  if (d.subBack !== undefined) return subBack();
  if (d.skill) { S.ui.skill = d.skill; save(); render(); window.scrollTo(0, 0); return; }
  if (d.scen) { S.ui.scen = d.scen; save(); render(); window.scrollTo(0, 0); return; }
  if (d.openScen) { S.ui.scen = d.openScen; return go('scen'); }
  if (d.scenReset) { S.scen = S.scen || {}; S.scen[d.scenReset] = {}; save(); return rerender(); }
  if (d.bagsSetup !== undefined) { S.bags = S.bags || {}; var nb = Math.max(1, nPeople()); for (var bi = 1; bi <= nb; bi++) newBag('', bi, bi > S.settings.adults ? 'c' : 'a'); save(); return rerender(); }
  if (d.bagAdd !== undefined) { var bl0 = bagList(); S.ui.bagOpen = newBag('', (bl0.length ? (bl0[bl0.length - 1].o || 0) : 0) + 1); save(); return rerender(); }
  if (d.bagRemove) { var rb = d.bagRemove; return confirmSheet(tr('removeBagQ'), tr('removeBag'), function () { var b = S.bags[rb]; if (b) { b.del = true; b.ts = now(); } save(); closeSheet(); rerender(); }); }
  if (d.contactAdd !== undefined) { var cc = famContacts().slice(); cc.push({ n: '', p: '', r: '' }); famSet('contacts', cc); return rerender(); }
  if (d.contactRemove) { var cr = famContacts().slice(); cr.splice(+d.contactRemove, 1); famSet('contacts', cr); return rerender(); }
  if (d.maintDone) { maintSet(d.maintDone, 'last', todayIso()); toast(tr('maintNext', { d: fmtDate(maintNext(P().maint.filter(function (x) { return x.id === d.maintDone; })[0])) })); return rerender(); }
  if (d.print !== undefined) {
    var psel = printSel();
    if (psel.fam && hasBk() && bkStatus().pw) { NB.backupReveal(tr('bkRevealPrint'), 'print'); return; }
    return doPrint();
  }
  if (d.startFresh !== undefined) { delete S._readFail; save(true); closeSheet(); return rerender(); }
  if (d.searchOpen !== undefined) { stockSearchOpen = true; rerender(); var qi = document.getElementById('q'); if (qi) qi.focus(); return; }
  if (d.searchClose !== undefined) { stockSearchOpen = false; stockQuery = ''; return rerender(); }
  if (d.emPick !== undefined) return emPickSheet();
  if (d.emGo) return emStart(d.emGo);
  if (d.emEnd !== undefined) return confirmSheet(tr('emEndQ'), tr('emEnd'), emEnd);
  if (d.saver !== undefined) { closeSheet(); return openSaver(); }
  if (d.runShortcut !== undefined) { closeSheet(); if (NB && NB.openUrl) NB.openUrl('shortcuts://run-shortcut?name=' + encodeURIComponent('Rezerva Emergency')); return; }
  if (d.openShortcuts !== undefined) { if (NB && NB.openUrl) NB.openUrl('shortcuts://'); return; }
  if (d.shortcutFlag) { S.ui.iosShortcut = d.shortcutFlag === '1'; save(); return iosSaverSheet(); }
  if (d.emOutnow !== undefined) { S.em.out = now(); save(); return rerender(); }
  if (d.emSub) { S.ui.subFrom = 'em'; return go(d.emSub); }
  if (d.openCard) { var oc = d.openCard.split('|'); S.ui.subFrom = S.ui.tab === 'em' ? 'em' : 'guide'; S.ui.skill = oc[0]; go('skills');
    var dc = document.getElementById('sk-' + oc[1]); if (dc) { dc.open = true; var tb = document.querySelector('.top'); window.scrollTo(0, Math.max(0, dc.getBoundingClientRect().top + window.scrollY - (tb ? tb.offsetHeight : 0) - 10)); } return; }
  if (d.tool) {
    var tk = d.tool;
    if (tk === 'screen') return screenLight();
    if ((tk === 'torch' || tk === 'sos') && !hasTorch()) return toast(tr('noTorch'));
    if (tk === 'torch') { sosStop(); tool.torch = !tool.torch; torchSet(tool.torch); }
    else if (tk === 'sos') { if (tool.sos) sosStop(); else sosStart(); }
    else if (tk === 'sound') { if (tool.sound) soundStop(); else soundStart(); }
    document.querySelectorAll('[data-tool]').forEach(function (b) { if (b.dataset.tool in tool) b.setAttribute('aria-pressed', String(!!tool[b.dataset.tool])); });
    return;
  }
  if (d.helpSec) return helpScroll(d.helpSec);
  if (d.openManual !== undefined) return openHelp(null);
  if (d.lang) return setLang(d.lang);
  if (d.phase) return phaseSheet(d.phase);
  if (d.phaseStock !== undefined) { phaseBack = null; S.ui.sort = 'phase'; S.ui.filter = 'all'; save(); closeSheet(); return go('stock'); }
  if (d.item) { var ps = el.closest('[data-phase-sheet]'); phaseBack = ps ? +ps.dataset.phaseSheet : null; return itemSheet(d.item); }
  if (d.filter) { S.ui.filter = d.filter; save(); document.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.filter === d.filter); }); document.getElementById('stocklist').innerHTML = stockList(); return; }
  if (d.goFilter) { S.ui.filter = d.goFilter; S.ui.sort = 'exp'; return go('stock'); }
  if (d.goMonth) { S.ui.month = +d.goMonth; return go('monthly'); }
  if (d.month) { S.ui.month = +d.month; save(); return rerender(); }
  if (d.tick) return tick(d.tick);
  if (d.addItem !== undefined) return addItem();
  if (d.sug) return applySug(openId, catEntry(d.sug));
  if (d.sugItem) return openExisting(openId, d.sugItem);
  if (d.restoreHidden !== undefined) { hiddenIds().forEach(function (id) { S.hid[id] = [false, now()]; }); save(); return rerender(); }
  if (d.close !== undefined) return closeSheet();
  if (d.step) { var inp = document.getElementById('f-cur'), it = getItem(openId); var v = round(Math.max(0, num(inp.value) + (+d.step))); inp.value = v; setField(openId, 'cur', v); sheetUpdateDerived(); return; }
  if (d.fillTarget !== undefined) { var it2 = getItem(openId); document.getElementById('f-cur').value = it2.t; setField(openId, 'cur', it2.t); sheetUpdateDerived(); return; }
  if (d.clearExp !== undefined) { document.getElementById('f-exp').value = ''; setField(openId, 'exp', ''); return; }
  if (d.delItem !== undefined) { var it3 = getItem(openId), id3 = openId;
    return confirmSheet(it3.custom ? tr('delQ') : tr('hide') + '?', it3.custom ? tr('confirm') : tr('hide'), function () {
      if (it3.custom) { var cr = customRec(id3); cr.del = true; cr.ts = now(); } else S.hid[id3] = [true, now()];
      save(); closeSheet(); }); }
  if (d.testNotif !== undefined) { try { NB.testNotification(S.lang); toast(tr('testSent')); } catch (x) { toast(String(x)); } return; }
  if (d.export !== undefined) { save(true); return exportFile('rezerva-backup-' + stamp() + '.json', 'application/json', JSON.stringify(S, null, 1), tr('exported')); }
  if (d.csv !== undefined) return exportFile('rezerva-stock-' + stamp() + '.csv', 'text/csv', csv(), 'CSV ✓');
  if (d.import !== undefined) { if (NB) NB.importFile(); else document.getElementById('filein').click(); return; }
  if (d.reset !== undefined) return confirmSheet(tr('resetQ'), tr('reset'), function () { toolsOff(); var l = S.lang; S = defaults(); S.lang = l; S.setTs = now(); S.ui.tab = 'home'; save(true); closeSheet(); emApply(); rerender(); toast(tr('resetDone')); welcomeSheet(1); if (NB) try { NB.schedule(S.settings.remind.hour, S.settings.remind.on); } catch (x) {} });
});
document.addEventListener('input', function (e) {
  var el = e.target;
  if (el.id === 'sq') { skillQuery = el.value; document.getElementById('sklist').innerHTML = skillList(); return; }
  if (el.id && el.id.indexOf('ff-') === 0) { famSet(el.id.slice(3), el.value); return; }
  if (el.id && el.id.indexOf('fc-') === 0) { var fp = el.id.split('-'); famContact(+fp[2], fp[1], el.value); return; }
  if (el.dataset && el.dataset.bagName) { var nbg = S.bags[el.dataset.bagName]; if (nbg) { nbg.name = el.value; nbg.nts = nbg.ts = now(); save(); } return; }
  if (el.id === 'q') { stockQuery = el.value; document.getElementById('stocklist').innerHTML = stockList(); return; }
  if (openMed && el.id && el.id.indexOf('m-') === 0) {
    var mk = { 'm-name': 'name', 'm-strength': 'strength', 'm-person': 'person', 'm-dose': 'dose', 'm-qty': 'qty', 'm-perday': 'perDay', 'm-notes': 'notes' }[el.id];
    if (mk) medField(mk, (mk === 'qty' || mk === 'perDay') ? Math.max(0, num(el.value)) : el.value.trim() === '' && mk === 'name' ? tr('newMed') : el.value);
    return;
  }
  if (el.id && el.id.indexOf('h-') === 0) { S.health = S.health || {}; S.health[el.id.slice(2)] = el.value; S.health.ts = now(); save(); return; }
  if (!openId) return;
  if (el.id === 'f-cur') { setField(openId, 'cur', Math.max(0, num(el.value))); sheetUpdateDerived(); }
  else if (el.id === 'f-t') { setField(openId, 't', Math.max(0, num(el.value))); sheetUpdateDerived(); }
  else if (el.id === 'f-p') { setField(openId, 'p', Math.max(0, fromCur(num(el.value)))); sheetUpdateDerived(); }
  else if (el.id === 'f-k') { setField(openId, 'k', Math.max(0, num(el.value))); }
  else if (el.id === 'f-memo') { setField(openId, 'memo', el.value); }
  else if (el.id === 'f-name' || el.id === 'f-unit') { var c = customRec(openId); if (c) { var k = el.id === 'f-name' ? 'n' : 'u'; c[k] = { en: el.value, ro: el.value }; c.ts = now(); save();
    if (k === 'n') { var sg = document.getElementById('f-sugg'); if (sg) sg.innerHTML = sugHtml(openId); } } }
  else if (el.id === 'f-sz') { var cz = customRec(openId); if (cz) { cz.sz = Math.max(0, num(el.value)); customDerived(cz); } }
});
document.addEventListener('change', function (e) {
  var el = e.target;
  if (openMed && el.id === 'm-form') { medField('form', el.value); return; }
  if (openMed && el.id === 'm-exp') { medField('exp', el.value || ''); return; }
  if (openMed && el.id === 'm-rx') { medField('rx', el.checked); return; }
  if (el.id === 'langsel') return setLang(el.value);
  if (el.dataset && el.dataset.scenTick) { var sp = el.dataset.scenTick.split('|'); S.scen = S.scen || {}; var st0 = S.scen[sp[0]] = S.scen[sp[0]] || {}; if (el.checked) st0[sp[1]] = 1; else delete st0[sp[1]]; save();
    var cs = P().scen.filter(function (x) { return x.id === sp[0]; })[0], ce = document.getElementById('scencount'); if (cs && ce) ce.textContent = tr('tickedN', { a: scenDone(cs), b: scenCount(cs) }); return; }
  if (el.dataset && el.dataset.bagTick) { var bp = el.dataset.bagTick.split('|'), bg = S.bags[bp[0]]; if (bg) { bg.have = bg.have || {}; bg.have[bp[1]] = [el.checked ? 1 : 0, now()]; bg.ts = now(); S.ui.bagOpen = bp[0]; save(); var y0 = window.scrollY; render(); window.scrollTo(0, y0); } return; }
  if (el.dataset && (el.dataset.bagWho || el.dataset.bagBw)) { var wb = S.bags[el.dataset.bagWho || el.dataset.bagBw]; if (wb) {
      if (el.dataset.bagWho) wb.who = el.value; else { var bwv = parseFloat(String(el.value).replace(',', '.')); if (bwv >= 5 && bwv <= 250) wb.bw = Math.round(bwv); else delete wb.bw; }
      wb.wts = wb.ts = now(); S.ui.bagOpen = wb.id; save(); bagWeightRefresh(wb); } return; }
  if (el.dataset && el.dataset.maintOn) { maintSet(el.dataset.maintOn, 'off', !el.checked); return; }
  if (el.dataset && el.dataset.printSel) { S.ui.print = printSel(); S.ui.print[el.dataset.printSel] = el.checked; save(); return; }
  if (el.id === 'bk-vis') { ['bk-p1', 'bk-p2'].forEach(function (id) { var x = document.getElementById(id); if (x) x.type = el.checked ? 'text' : 'password'; }); return; }
  if (el.id === 'em-dim') { S.em.dim = el.checked; emApply(); save(); return; }
  if (el.id === 'em-out' && el.value) { var ov = new Date(el.value).getTime(); if (isFinite(ov)) { S.em.out = Math.min(ov, now()); save(); rerender(); } return; }
  if (el.id === 'r-nocook') { S.ui.nocook = el.checked; save(); return rerender(); }
  if (el.id === 'sort') { S.ui.sort = el.value; save(); document.getElementById('stocklist').innerHTML = stockList(); return; }
  if (el.id === 'f-exp') { setField(openId, 'exp', el.value || ''); return; }
  if (el.id === 'f-cat') { var c = customRec(openId); if (c) { c.cat = el.value; c.ts = now(); save(); } return; }
  if (el.id === 'f-ph') { var cp = customRec(openId); if (cp) { cp.ph = Math.max(1, Math.min(D.phases.length, +el.value || 1)); cp.ts = now(); save(); itemSheet(openId); } return; }
  if (el.id === 'f-ct') { var cc = customRec(openId); if (cc) { cc.ct = CT_LIST.indexOf(el.value) >= 0 ? el.value : undefined; if (cc.ct && (!cc.mu || !(cc.sz > 0))) cc.mu = CT_MU[cc.ct];
      if (!cc.ct) delete cc.ct; customDerived(cc); itemSheet(openId); } return; }
  if (el.id === 'f-mu') { var cm = customRec(openId); if (cm && MU_LIST.indexOf(el.value) >= 0) { cm.mu = el.value; customDerived(cm); } return; }
  if (el.dataset.set) { applySetting(el.dataset.set, el); return; }
  if (el.dataset.paid) { var p = S.plan[el.dataset.paid]; if (p) { p.cost = Math.max(0, fromCur(num(el.value))); p.ts = now(); save(); rerender(); } return; }
  if (el.id === 'filein' && el.files[0]) { var fr = new FileReader(); fr.onload = function () { window.onImportData(fr.result); }; fr.readAsText(el.files[0]); el.value = ''; }
});
/* Android back button: returns true if handled */
window.appBack = function () {
  if ($layer.innerHTML) { closeSheet(); return true; }
  if (S.ui.tab === 'help') { closeHelp(); return true; }
  if (SUB_PARENT[S.ui.tab]) { subBack(); return true; }
  if (S.ui.tab === 'em') {
    // Back never ends emergency mode: first press explains, a second press minimises the app (it keeps running).
    if (now() - (window.__emBack || 0) < 3000) { window.__emBack = 0; return 'bg'; }
    window.__emBack = now(); toast(tr('emBackHint')); return true;
  }
  if (S.ui.tab !== 'home') { go('home'); return true; }
  return false;
};
window.appResume = function () { rerender(); setTimeout(bkAuto, 1500); };
window.appFlush = function () { save(true); };

/* ---------- boot ---------- */
if (S.ui.month == null || S.ui.month < 0 || S.ui.month > 11) S.ui.month = 0;
if (!S._booted) { var cm = currentMonthIndex(); if (cm >= 0 && cm < 12) S.ui.month = cm; }
(function () { /* keep sticky toolbars just below the header, whatever its height */
  var top = document.querySelector('.top'); if (!top) return;
  function setH() { document.documentElement.style.setProperty('--toph', top.offsetHeight + 'px'); }
  setH(); if (window.ResizeObserver) new ResizeObserver(setH).observe(top); else window.addEventListener('resize', setH);
})();
if (emOn()) emApply();
render();
rememberLang();
// The saved language's pack normally comes in through boot.js; if it didn't, load it now and redraw.
if (!hasLang(S.lang)) loadLang(S.lang, function (l) { S.lang = l; save(); rememberLang(); render(); });
setTimeout(bkAuto, 4000);
if (FIRST_RUN && !(S.em && S.em.on)) { save(); welcomeSheet(1); }
save(true);
window.onSaveFail = function () { toast(tr('saveFailX')); };
if (S._readFail) openSheet('<h2>' + esc(tr('readFailT')) + '</h2><p style="margin:0">' + esc(tr('readFailBody')) + '</p><div class="btns" style="flex-direction:column;align-items:stretch">' +
  '<button class="btn primary" data-import>' + esc(tr('importB')) + '</button><button class="btn" data-start-fresh>' + esc(tr('startFresh')) + '</button></div><input type="file" id="filein" accept=".json,application/json" aria-label="' + esc(tr('openFile')) + '" hidden>');
if (NB) try { NB.schedule(S.settings.remind.hour, S.settings.remind.on); } catch (e) {}
})();
