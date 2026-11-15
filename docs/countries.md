# Countries: numbers and sources

The household's country (Settings → Country, or the welcome screen) sets the emergency and utility numbers, the
services named in the skills and checklists, and the currency. The data is in
`app/src/main/assets/www/countries.js`; the wording each language uses for it is in the same file (`RZ_CTEXT`).

Ireland is the reference: with Ireland chosen nothing in the texts changes. Saved data from before countries
existed is treated as Irish. A new phone guesses the country from its region setting (then its language).

Numbers were checked on **15 November 2026**. 112 works in every EU country and in the other countries listed.
A gas, power or water line is listed only where one number covers the whole country. Elsewhere the Family plan asks
for the number on the household's own bill, and the skills and checklists use it once saved (gas falls back to 112).

## National services and advice

Outside Ireland the skills, checklists and manual also name the country's own services instead of Irish ones:
the official public-information site (`gov`), the weather service for warnings (`wx`), the public broadcaster
(`radio`) and the medicines regulator with its patient-leaflet website (`med`, `medUrl`). These are the national
bodies as of November 2026. Lines that only hold for Ireland (damp weather, the Eircode card, Ordnance Survey maps,
the noon sun times, satellite dishes facing south-east, the MPRN, the Irish first aid organisations, the Irish
water minimum) are replaced by wording that holds anywhere, kept in `RZ_CTEXT` (`alt*`, `ui*`, `tx*`) for every
language. The time the sun is due south is worked out from the capital's longitude (nearest quarter hour).

## Prices

The item prices are Irish shop prices (November 2026). Elsewhere every amount is scaled by the country's food price
level against Ireland's (`pl`, EU-27 = 100) and converted to the local currency, so the monthly plan buys the same
things for the same share of a household's money. The default €100 a month in Ireland becomes, for example, about
342 zł in Poland. Typed prices, paid amounts and the budget are entered in the local currency. These are estimates:
non-food items follow the food price level too, and the household should enter real shelf prices.

## Sources

| What | Source |
|---|---|
| 112 in every EU country | European Commission, Your Europe: europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/ |
| National police, ambulance and fire numbers, EU | EENA, 112 country-by-country report, September 2024 |
| Austria (incl. gas 128, poisons) | oesterreich.gv.at, Notrufnummern |
| Switzerland (incl. poisons 145) | ch.ch, Emergencies and danger |
| Norway | UNHCR Norway, Emergency services (110 fire, 112 police, 113 medical) |
| United Kingdom: gas 0800 111 999, power cut 105 | Surrey County Council, Power, gas and water: what if they fail |
| Czechia: gas 1239 | krizport.cz (Fire Rescue Service of the Czech Republic), únik zemního plynu |
| Poland: 997, 998, 999, 991, 992, 994 | wroclaw.pl, Bezpieczny Wrocław – najważniejsze numery |
| Latvia: gas 114 (Gaso), power 8404 (Sadales tīkls) | LSM, 14 March 2021; sadalestikls.lv, Faults and reporting them |
| Turkey: 112, poisons 114, water 185, power 186, gas 187 | Turkcell, Özel servis numaraları |
| Ukraine: 101, 102, 103, 104, 112 | Ministry of Internal Affairs (mvs.gov.ua), 112 service; Gazmerezh / Chuguiv community notice (104) |
| Serbia: 192, 193, 194; 112 from mobiles | RTS, 30 January 2012; NS Reporter, October 2026 |
| Albania: 127, 128, 129, 112 | Tirana municipality (tirana.al), Kontakte dhe shërbime |
| Poisons centres | EAPCCT, Poison Centres Chart |
| Food price levels 2025 (EU-27 = 100) | Eurostat-OECD price level indices, as published in Monstat release 81/2026 "Comparative price levels in 2025". Not covered: United Kingdom (97, an estimate from IGD, 28 Oct 2025: UK food prices stay below the EU average) and Ukraine (60, a rough estimate) |
| Exchange rates | ECB reference rates of 13 Nov 2026 (via euro-rates.info); RSD and UAH cross rates from the Bank of Russia, 14 Nov 2026; ALL from the Bank of Albania, 7 Nov 2026 |

## Updating

Check each number against an official source before changing it, and update `RZ_COUNTRY_CHECKED`. Add a country
with its currency (and `fx`, units per euro, for a non-euro currency) and at least `em`. `tests/web/country.test.js`
checks the data and the wording in every language.
