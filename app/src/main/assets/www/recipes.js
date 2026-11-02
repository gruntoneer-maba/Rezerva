/* Quick recipes built only from items on the stock list.
   Quantities are in each item's own unit (kg, litre, can, bar...) for a ~500 kcal portion; the app scales them.
   meal: b = breakfast, m = main meal, s = snack.  cook: 0 = no cooking, 1 = hot water only, 2 = stove cooking.
   taste: optional seasonings shown only when in stock (not counted, not deducted). */
window.PLAN_RECIPES = [
{
"id": "r01",
"meal": "b",
"cook": 2,
"min": 10,
"ing": [
[
"i12",
0.06
],
[
"i09",
0.02
],
[
"i06",
0.03
],
[
"i89",
0.01
]
],
"taste": [
"i90"
],
"n": {
"en": "Porridge with milk and dried fruit",
"ro": "Terci de ovăz cu lapte și fructe uscate",
"pl": "Owsianka z mlekiem i suszonymi owocami",
"uk": "Вівсянка з молоком і сухофруктами",
"ga": "Leite le bainne agus torthaí triomaithe"
},
"how": {
"en": "Mix the milk powder into about 300 ml water, add the oats and simmer 5 minutes, stirring. Stir in dried fruit and sugar.",
"ro": "Dizolvați laptele praf în circa 300 ml apă, adăugați ovăzul și fierbeți 5 minute, amestecând. Adăugați fructele uscate și zahărul.",
"pl": "Rozpuść mleko w proszku w ok. 300 ml wody, dodaj płatki i gotuj 5 minut, mieszając. Dodaj suszone owoce i cukier.",
"uk": "Розчиніть сухе молоко приблизно в 300 мл води, додайте пластівці й варіть 5 хвилин, помішуючи. Додайте сухофрукти й цукор.",
"ga": "Measc an bainne púdair isteach i thart ar 300 ml uisce, cuir an coirce leis agus suanbhruith 5 nóiméad, á chorraí. Cuir na torthaí triomaithe agus an siúcra isteach."
}
},
{
"id": "r02",
"meal": "b",
"cook": 0,
"min": 5,
"ing": [
[
"i12",
0.06
],
[
"i03",
0.25
],
[
"i06",
0.03
],
[
"i02",
0.015
]
],
"n": {
"en": "Overnight oats",
"ro": "Ovăz înmuiat peste noapte",
"pl": "Owsianka na noc",
"uk": "Лінива вівсянка на ніч",
"ga": "Coirce thar oíche"
},
"how": {
"en": "Pour the UHT milk over the oats, cover and leave at least 2 hours or overnight. Top with dried fruit and nuts.",
"ro": "Turnați laptele UHT peste ovăz, acoperiți și lăsați cel puțin 2 ore sau peste noapte. Adăugați fructele uscate și nucile.",
"pl": "Zalej płatki mlekiem UHT, przykryj i odstaw na co najmniej 2 godziny lub na noc. Posyp suszonymi owocami i orzechami.",
"uk": "Залийте пластівці молоком UHT, накрийте й залиште щонайменше на 2 години або на ніч. Додайте сухофрукти й горіхи.",
"ga": "Doirt an bainne UHT ar an gcoirce, clúdaigh agus fág ar feadh 2 uair an chloig ar a laghad nó thar oíche. Cuir torthaí triomaithe agus cnónna ar a bharr."
}
},
{
"id": "r03",
"meal": "b",
"cook": 2,
"min": 20,
"ing": [
[
"i08",
0.06
],
[
"i09",
0.02
],
[
"i89",
0.01
],
[
"i16",
0.01
],
[
"i22",
0.3
]
],
"taste": [
"i90"
],
"n": {
"en": "Pancakes with fruit",
"ro": "Clătite cu fructe",
"pl": "Placki z owocami",
"uk": "Оладки з фруктами",
"ga": "Pancóga le torthaí"
},
"how": {
"en": "Whisk flour, milk powder, sugar and a pinch of salt with about 120 ml water to a thick batter. Fry small pancakes in the oil. Serve with the canned fruit.",
"ro": "Amestecați făina, laptele praf, zahărul și un praf de sare cu circa 120 ml apă până obțineți un aluat gros. Prăjiți clătite mici în ulei. Serviți cu fructele la conservă.",
"pl": "Wymieszaj mąkę, mleko w proszku, cukier i szczyptę soli z ok. 120 ml wody na gęste ciasto. Smaż małe placki na oleju. Podawaj z owocami z puszki.",
"uk": "Змішайте борошно, сухе молоко, цукор і дрібку солі приблизно зі 120 мл води до густого тіста. Смажте невеликі оладки на олії. Подавайте з консервованими фруктами.",
"ga": "Buail an plúr, an bainne púdair, an siúcra agus beagáinín salainn le thart ar 120 ml uisce go dtí go bhfuil fuidreamh tiubh agat. Friochaigh pancóga beaga san ola. Riar leis na torthaí stánaithe."
}
},
{
"id": "r04",
"meal": "b",
"cook": 0,
"min": 2,
"ing": [
[
"i05",
1
],
[
"i03",
0.3
],
[
"i22",
0.4
]
],
"n": {
"en": "Cereal bar, milk and fruit",
"ro": "Baton de cereale, lapte și fructe",
"pl": "Baton zbożowy, mleko i owoce",
"uk": "Злаковий батончик, молоко й фрукти",
"ga": "Barra gránach, bainne agus torthaí"
},
"how": {
"en": "No preparation. Drink the milk, eat the bar and the fruit. Refrigerate or finish opened milk and fruit the same day.",
"ro": "Fără preparare. Beți laptele, mâncați batonul și fructele. Păstrați la rece sau terminați în aceeași zi laptele și fructele deschise.",
"pl": "Bez przygotowania. Wypij mleko, zjedz baton i owoce. Otwarte mleko i owoce trzymaj w chłodzie lub zjedz tego samego dnia.",
"uk": "Без приготування. Випийте молоко, з’їжте батончик і фрукти. Відкриті молоко й фрукти тримайте в холоді або доїжте того ж дня.",
"ga": "Gan ullmhúchán. Ól an bainne, ith an barra agus na torthaí. Coinnigh bainne agus torthaí oscailte fuar nó críochnaigh iad an lá céanna."
}
},
{
"id": "r05",
"meal": "m",
"cook": 2,
"min": 15,
"ing": [
[
"i23",
0.09
],
[
"i49",
0.5
],
[
"i27",
0.5
],
[
"i16",
0.005
]
],
"taste": [
"i28",
"i90"
],
"n": {
"en": "Tuna and tomato pasta",
"ro": "Paste cu ton și roșii",
"pl": "Makaron z tuńczykiem i pomidorami",
"uk": "Макарони з тунцем і томатами",
"ga": "Pasta le tuinnín agus trátaí"
},
"how": {
"en": "Boil the pasta in salted water until tender, drain. Warm the tomatoes with the oil and herbs, stir in the flaked fish and the pasta.",
"ro": "Fierbeți pastele în apă cu sare până se înmoaie și scurgeți-le. Încălziți roșiile cu uleiul și condimentele, adăugați peștele mărunțit și pastele.",
"pl": "Ugotuj makaron w osolonej wodzie do miękkości i odcedź. Podgrzej pomidory z olejem i ziołami, dodaj rozdrobnioną rybę i makaron.",
"uk": "Зваріть макарони в підсоленій воді до м’якості й відцідіть. Розігрійте томати з олією й травами, додайте розібрану рибу й макарони.",
"ga": "Bruith an pasta in uisce goirt go dtí go bhfuil sé bog, agus sil é. Téigh na trátaí leis an ola agus na luibheanna, measc an t-iasc briste agus an pasta isteach."
}
},
{
"id": "r06",
"meal": "m",
"cook": 2,
"min": 25,
"ing": [
[
"i24",
0.06
],
[
"i41",
0.06
],
[
"i27",
0.5
],
[
"i16",
0.005
],
[
"i17",
0.5
]
],
"taste": [
"i28",
"i90"
],
"n": {
"en": "Lentil dal with rice",
"ro": "Linte (dal) cu orez",
"pl": "Dal z soczewicy z ryżem",
"uk": "Дал із сочевиці з рисом",
"ga": "Dal lintilí le rís"
},
"how": {
"en": "Rinse the lentils and simmer with the tomatoes, stock cube, spices and about 300 ml water for 20 minutes. Cook the rice separately (1 part rice to 2 parts water, lid on).",
"ro": "Clătiți lintea și fierbeți-o cu roșiile, cubul de supă, condimentele și circa 300 ml apă timp de 20 de minute. Fierbeți orezul separat (1 parte orez la 2 părți apă, cu capac).",
"pl": "Opłucz soczewicę i gotuj z pomidorami, kostką rosołową, przyprawami i ok. 300 ml wody przez 20 minut. Ryż ugotuj osobno (1 część ryżu na 2 części wody, pod przykryciem).",
"uk": "Промийте сочевицю й варіть із томатами, бульйонним кубиком, спеціями й приблизно 300 мл води 20 хвилин. Рис зваріть окремо (1 частина рису на 2 частини води, під кришкою).",
"ga": "Sruthlaigh na lintilí agus suanbhruith iad leis na trátaí, an ciúb stoic, na spíosraí agus thart ar 300 ml uisce ar feadh 20 nóiméad. Cócaráil an rís ar leithligh (cuid amháin ríse le 2 chuid uisce, clúdach air)."
}
},
{
"id": "r07",
"meal": "m",
"cook": 2,
"min": 20,
"ing": [
[
"i48",
0.5
],
[
"i41",
0.07
],
[
"i27",
0.5
],
[
"i16",
0.005
]
],
"taste": [
"i28",
"i90"
],
"n": {
"en": "Chickpea and tomato rice",
"ro": "Orez cu năut și roșii",
"pl": "Ryż z ciecierzycą i pomidorami",
"uk": "Рис із нутом і томатами",
"ga": "Rís le piseanna talún agus trátaí"
},
"how": {
"en": "Cook the rice. Warm the chickpeas and tomatoes with the oil and spices for 5 minutes and spoon over the rice.",
"ro": "Fierbeți orezul. Încălziți năutul și roșiile cu uleiul și condimentele 5 minute și puneți peste orez.",
"pl": "Ugotuj ryż. Podgrzej ciecierzycę i pomidory z olejem i przyprawami przez 5 minut i nałóż na ryż.",
"uk": "Зваріть рис. Прогрійте нут і томати з олією й спеціями 5 хвилин і викладіть на рис.",
"ga": "Cócaráil an rís. Téigh na piseanna talún agus na trátaí leis an ola agus na spíosraí ar feadh 5 nóiméad agus cuir ar an rís iad."
}
},
{
"id": "r08",
"meal": "m",
"cook": 1,
"min": 10,
"ing": [
[
"i13",
0.07
],
[
"i48",
0.5
],
[
"i15",
0.015
],
[
"i16",
0.005
],
[
"i17",
0.5
]
],
"taste": [
"i28"
],
"n": {
"en": "Couscous with chickpeas and vegetables",
"ro": "Cușcuș cu năut și legume",
"pl": "Kuskus z ciecierzycą i warzywami",
"uk": "Кускус із нутом і овочами",
"ga": "Cúscús le piseanna talún agus glasraí"
},
"how": {
"en": "Dissolve the stock cube in about 150 ml boiling water, pour over the couscous and dried vegetables, cover 5 minutes. Fork through with the oil and drained chickpeas.",
"ro": "Dizolvați cubul în circa 150 ml apă clocotită, turnați peste cușcuș și legumele uscate, acoperiți 5 minute. Amestecați cu furculița, uleiul și năutul scurs.",
"pl": "Rozpuść kostkę w ok. 150 ml wrzącej wody, zalej kuskus i suszone warzywa, przykryj na 5 minut. Spulchnij widelcem z olejem i odsączoną ciecierzycą.",
"uk": "Розчиніть кубик приблизно в 150 мл окропу, залийте кускус і сушені овочі, накрийте на 5 хвилин. Розпушіть виделкою з олією й відцідженим нутом.",
"ga": "Tuaslaig an ciúb stoic i thart ar 150 ml uisce fiuchta, doirt ar an gcúscús agus na glasraí triomaithe é, clúdaigh ar feadh 5 nóiméad. Scaoil le forc in éineacht leis an ola agus na piseanna talún silte."
}
},
{
"id": "r09",
"meal": "m",
"cook": 1,
"min": 10,
"ing": [
[
"i14",
0.06
],
[
"i50",
0.5
],
[
"i51",
0.5
],
[
"i09",
0.01
]
],
"taste": [
"i90"
],
"n": {
"en": "Mash with canned meat and sweetcorn",
"ro": "Piure cu carne la conservă și porumb",
"pl": "Puree z mięsem z puszki i kukurydzą",
"uk": "Пюре з консервованим м’ясом і кукурудзою",
"ga": "Prátaí brúite le feoil stánaithe agus arbhar milis"
},
"how": {
"en": "Mix the milk powder with about 250 ml hot water, stir in the potato flakes. Serve with the meat and drained sweetcorn, warmed if you can.",
"ro": "Amestecați laptele praf cu circa 250 ml apă fierbinte și adăugați fulgii de cartofi. Serviți cu carnea și porumbul scurs, încălzite dacă se poate.",
"pl": "Wymieszaj mleko w proszku z ok. 250 ml gorącej wody i dodaj płatki ziemniaczane. Podawaj z mięsem i odsączoną kukurydzą, podgrzanymi, jeśli się da.",
"uk": "Змішайте сухе молоко приблизно з 250 мл гарячої води й додайте картопляні пластівці. Подавайте з м’ясом і відцідженою кукурудзою, підігрітими, якщо можливо.",
"ga": "Measc an bainne púdair le thart ar 250 ml uisce te, cuir na calóga prátaí isteach. Riar leis an bhfeoil agus an t-arbhar milis silte, téite más féidir."
}
},
{
"id": "r10",
"meal": "m",
"cook": 2,
"min": 20,
"ing": [
[
"i41",
0.08
],
[
"i53",
0.5
],
[
"i52",
0.5
],
[
"i16",
0.005
]
],
"taste": [
"i28",
"i90"
],
"n": {
"en": "Rice with fish and vegetables",
"ro": "Orez cu pește și legume",
"pl": "Ryż z rybą i warzywami",
"uk": "Рис із рибою й овочами",
"ga": "Rís le hiasc agus glasraí"
},
"how": {
"en": "Cook the rice. Stir the fish or meat and drained vegetables through the hot rice with the oil and seasoning.",
"ro": "Fierbeți orezul. Amestecați peștele sau carnea și legumele scurse în orezul fierbinte, cu ulei și condimente.",
"pl": "Ugotuj ryż. Wmieszaj rybę lub mięso i odsączone warzywa do gorącego ryżu z olejem i przyprawami.",
"uk": "Зваріть рис. Вмішайте рибу чи м’ясо й відціджені овочі в гарячий рис з олією та приправами.",
"ga": "Cócaráil an rís. Measc an t-iasc nó an fheoil agus na glasraí silte tríd an rís te leis an ola agus an blastán."
}
},
{
"id": "r11",
"meal": "m",
"cook": 2,
"min": 60,
"ing": [
[
"i26",
0.08
],
[
"i15",
0.02
],
[
"i17",
1
],
[
"i16",
0.01
],
[
"i04",
0.02
]
],
"taste": [
"i90"
],
"n": {
"en": "Split pea soup with crackers",
"ro": "Supă de mazăre cu biscuiți sărați",
"pl": "Zupa grochowa z krakersami",
"uk": "Горохова юшка з крекерами",
"ga": "Anraith piseanna scoilte le brioscaí"
},
"how": {
"en": "Rinse the split peas and simmer in about 600 ml water with the stock cube, vegetables and oil for 45–60 minutes until soft. Long cooking time, so plan your fuel.",
"ro": "Clătiți mazărea și fierbeți-o în circa 600 ml apă cu cubul, legumele și uleiul 45–60 de minute, până se înmoaie. Timp lung de gătire: planificați combustibilul.",
"pl": "Opłucz groch i gotuj w ok. 600 ml wody z kostką, warzywami i olejem 45–60 minut do miękkości. Długie gotowanie, więc zaplanuj paliwo.",
"uk": "Промийте горох і варіть приблизно в 600 мл води з кубиком, овочами й олією 45–60 хвилин до м’якості. Довге варіння, тож сплануйте паливо.",
"ga": "Sruthlaigh na piseanna scoilte agus suanbhruith i thart ar 600 ml uisce leis an gciúb stoic, na glasraí agus an ola ar feadh 45–60 nóiméad go dtí go bhfuil siad bog. Am fada cócaireachta, mar sin pleanáil do bhreosla."
}
},
{
"id": "r12",
"meal": "m",
"cook": 2,
"min": 20,
"ing": [
[
"i18",
1
],
[
"i08",
0.06
],
[
"i16",
0.01
]
],
"taste": [
"i90"
],
"n": {
"en": "Soup with pan flatbread",
"ro": "Supă cu lipie la tigaie",
"pl": "Zupa z plackiem z patelni",
"uk": "Суп із коржиком на сковороді",
"ga": "Anraith le harán friochta"
},
"how": {
"en": "Mix the flour with a pinch of salt and about 40 ml water into a dough, flatten and dry-fry or fry in the oil 2 minutes per side. Make up the soup sachet as directed.",
"ro": "Frământați făina cu un praf de sare și circa 40 ml apă, aplatizați și coaceți în tigaie (sau cu ulei) 2 minute pe fiecare parte. Preparați plicul de supă conform instrucțiunilor.",
"pl": "Wymieszaj mąkę ze szczyptą soli i ok. 40 ml wody na ciasto, rozpłaszcz i piecz na suchej patelni lub na oleju po 2 minuty z każdej strony. Zupę z saszetki przygotuj zgodnie z instrukcją.",
"uk": "Замісіть борошно з дрібкою солі й приблизно 40 мл води, розплющте й печіть на сухій сковороді або на олії по 2 хвилини з кожного боку. Суп із пакетика приготуйте за інструкцією.",
"ga": "Measc an plúr le beagáinín salainn agus thart ar 40 ml uisce chun taos a dhéanamh, leacaigh é agus bácáil i bhfriochtán tirim nó san ola 2 nóiméad ar gach taobh. Ullmhaigh an sicín anraith de réir na dtreoracha."
}
},
{
"id": "r13",
"meal": "m",
"cook": 0,
"min": 2,
"ing": [
[
"i40",
1
],
[
"i04",
0.025
]
],
"n": {
"en": "Ready stew with crackers",
"ro": "Tocăniță gata preparată cu biscuiți",
"pl": "Gotowy gulasz z krakersami",
"uk": "Готове рагу з крекерами",
"ga": "Stobhach réidh le brioscaí"
},
"how": {
"en": "Ready to eat cold; warm it if fuel allows. Serve with the crackers.",
"ro": "Se poate mânca rece; încălziți-o dacă aveți combustibil. Serviți cu biscuiții.",
"pl": "Można jeść na zimno; podgrzej, jeśli masz paliwo. Podawaj z krakersami.",
"uk": "Можна їсти холодним; підігрійте, якщо є паливо. Подавайте з крекерами.",
"ga": "Réidh le hithe fuar; téigh é má tá breosla agat. Riar leis na brioscaí."
}
},
{
"id": "r14",
"meal": "m",
"cook": 0,
"min": 3,
"ing": [
[
"i47",
1
],
[
"i29",
0.5
],
[
"i52",
0.5
]
],
"n": {
"en": "Beans with potatoes and vegetables",
"ro": "Fasole cu cartofi și legume",
"pl": "Fasolka z ziemniakami i warzywami",
"uk": "Квасоля з картоплею й овочами",
"ga": "Pónairí le prátaí agus glasraí"
},
"how": {
"en": "All three are cooked in the can: drain the potatoes and vegetables and combine with the beans. Warm if possible.",
"ro": "Toate sunt gătite în conservă: scurgeți cartofii și legumele și amestecați-le cu fasolea. Încălziți dacă se poate.",
"pl": "Wszystko jest ugotowane w puszce: odsącz ziemniaki i warzywa i wymieszaj z fasolką. Podgrzej, jeśli możesz.",
"uk": "Усе вже приготовано в банці: відцідіть картоплю й овочі та змішайте з квасолею. Підігрійте, якщо можливо.",
"ga": "Tá an triúr cócaráilte sa stán: sil na prátaí agus na glasraí agus measc leis na pónairí. Téigh más féidir."
}
},
{
"id": "r15",
"meal": "m",
"cook": 0,
"min": 5,
"ing": [
[
"i48",
1
],
[
"i51",
0.5
],
[
"i16",
0.01
],
[
"i04",
0.01
]
],
"taste": [
"i28",
"i90"
],
"n": {
"en": "Chickpea and sweetcorn salad",
"ro": "Salată de năut cu porumb",
"pl": "Sałatka z ciecierzycy i kukurydzy",
"uk": "Салат із нуту й кукурудзи",
"ga": "Sailéad piseanna talún agus arbhair mhilis"
},
"how": {
"en": "Drain and rinse the chickpeas and sweetcorn, dress with the oil, salt and herbs. Eat with the crackers.",
"ro": "Scurgeți și clătiți năutul și porumbul, asezonați cu ulei, sare și condimente. Serviți cu biscuiții.",
"pl": "Odsącz i przepłucz ciecierzycę i kukurydzę, polej olejem, dopraw solą i ziołami. Jedz z krakersami.",
"uk": "Відцідіть і промийте нут і кукурудзу, заправте олією, сіллю й травами. Їжте з крекерами.",
"ga": "Sil agus sruthlaigh na piseanna talún agus an t-arbhar milis, cuir an ola, salann agus luibheanna orthu. Ith leis na brioscaí."
}
},
{
"id": "r16",
"meal": "m",
"cook": 0,
"min": 3,
"ing": [
[
"i49",
1
],
[
"i04",
0.05
],
[
"i51",
0.5
]
],
"n": {
"en": "Fish, crackers and sweetcorn plate",
"ro": "Platou cu pește, biscuiți și porumb",
"pl": "Talerz: ryba, krakersy i kukurydza",
"uk": "Тарілка: риба, крекери й кукурудза",
"ga": "Pláta éisc, brioscaí agus arbhair mhilis"
},
"how": {
"en": "Open, drain and serve. Use any oil from the fish can for extra calories.",
"ro": "Deschideți, scurgeți și serviți. Folosiți și uleiul din conserva de pește pentru calorii în plus.",
"pl": "Otwórz, odsącz i podawaj. Olej z puszki rybnej to dodatkowe kalorie.",
"uk": "Відкрийте, відцідіть і подавайте. Олія з рибної консерви – це додаткові калорії.",
"ga": "Oscail, sil agus riar. Úsáid aon ola as an stán éisc le haghaidh calraí breise."
}
},
{
"id": "r17",
"meal": "m",
"cook": 2,
"min": 100,
"ing": [
[
"i25",
0.08
],
[
"i27",
0.5
],
[
"i41",
0.04
],
[
"i16",
0.005
]
],
"taste": [
"i28",
"i90"
],
"n": {
"en": "Bean and tomato stew (dried beans)",
"ro": "Tocăniță de fasole cu roșii (fasole uscată)",
"pl": "Gulasz z fasoli i pomidorów (fasola suszona)",
"uk": "Рагу з квасолі й томатів (сушена квасоля)",
"ga": "Stobhach pónairí agus trátaí (pónairí triomaithe)"
},
"how": {
"en": "Soak the beans overnight, drain, then boil hard in fresh water for at least 10 minutes and simmer until fully soft (about 1 hour). Kidney beans are unsafe if undercooked. Add tomatoes and spices, serve with rice.",
"ro": "Înmuiați fasolea peste noapte, scurgeți, apoi fierbeți-o în clocot în apă proaspătă cel puțin 10 minute și continuați până se înmoaie complet (circa 1 oră). Fasolea roșie insuficient fiartă nu este sigură. Adăugați roșiile și condimentele, serviți cu orez.",
"pl": "Namocz fasolę na noc, odcedź, a następnie gotuj intensywnie w świeżej wodzie co najmniej 10 minut i dalej do pełnej miękkości (ok. 1 godziny). Niedogotowana czerwona fasola nie jest bezpieczna. Dodaj pomidory i przyprawy, podawaj z ryżem.",
"uk": "Замочіть квасолю на ніч, відцідіть, потім інтенсивно кип’ятіть у свіжій воді щонайменше 10 хвилин і варіть до повної м’якості (близько 1 години). Недоварена червона квасоля небезпечна. Додайте томати й спеції, подавайте з рисом.",
"ga": "Maothaigh na pónairí thar oíche, sil iad, ansin bruith go tréan in uisce úr ar feadh 10 nóiméad ar a laghad agus suanbhruith go dtí go bhfuil siad go hiomlán bog (thart ar uair an chloig). Ní bhíonn pónairí duánacha sábháilte mura gcócaráiltear go maith iad. Cuir trátaí agus spíosraí leo, riar le rís."
}
},
{
"id": "r18",
"meal": "s",
"cook": 0,
"min": 2,
"ing": [
[
"i04",
0.05
],
[
"i10",
0.03
],
[
"i22",
0.4
]
],
"n": {
"en": "Crackers with peanut butter and fruit",
"ro": "Biscuiți cu unt de arahide și fructe",
"pl": "Krakersy z masłem orzechowym i owocami",
"uk": "Крекери з арахісовою пастою й фруктами",
"ga": "Brioscaí le him piseanna talún agus torthaí"
},
"how": {
"en": "Spread the peanut butter on the crackers; eat the fruit on the side.",
"ro": "Ungeți biscuiții cu unt de arahide; serviți fructele alături.",
"pl": "Posmaruj krakersy masłem orzechowym; owoce podaj osobno.",
"uk": "Намажте крекери арахісовою пастою; фрукти подайте окремо.",
"ga": "Leath an t-im piseanna talún ar na brioscaí; ith na torthaí ar an taobh."
}
},
{
"id": "r19",
"meal": "s",
"cook": 0,
"min": 1,
"ing": [
[
"i05",
1
],
[
"i02",
0.03
],
[
"i06",
0.03
]
],
"n": {
"en": "Trail ration",
"ro": "Rație de drum",
"pl": "Racja na drogę",
"uk": "Похідний раціон",
"ga": "Ciondáil an bhóthair"
},
"how": {
"en": "Cereal bar with a handful of nuts and dried fruit. Good for grab bags and work outside.",
"ro": "Un baton de cereale cu o mână de nuci și fructe uscate. Bun pentru rucsacul de urgență și munca afară.",
"pl": "Baton zbożowy z garścią orzechów i suszonych owoców. Dobre do plecaka ewakuacyjnego i pracy na zewnątrz.",
"uk": "Злаковий батончик із жменею горіхів і сухофруктів. Добре для тривожного рюкзака й роботи надворі.",
"ga": "Barra gránach le dornán cnónna agus torthaí triomaithe. Go maith do mhálaí éigeandála agus d’obair lasmuigh."
}
},
{
"id": "r20",
"meal": "s",
"cook": 0,
"min": 1,
"ing": [
[
"i07",
0.3
],
[
"i02",
0.03
],
[
"i06",
0.05
]
],
"n": {
"en": "Oat drink with nuts and fruit",
"ro": "Băutură din ovăz cu nuci și fructe",
"pl": "Napój owsiany z orzechami i owocami",
"uk": "Вівсяний напій із горіхами й фруктами",
"ga": "Deoch choirce le cnónna agus torthaí"
},
"how": {
"en": "A glass of oat or soy drink with nuts and dried fruit.",
"ro": "Un pahar de băutură din ovăz sau soia, cu nuci și fructe uscate.",
"pl": "Szklanka napoju owsianego lub sojowego z orzechami i suszonymi owocami.",
"uk": "Склянка вівсяного чи соєвого напою з горіхами й сухофруктами.",
"ga": "Gloine dí coirce nó soighe le cnónna agus torthaí triomaithe."
}
}
];
