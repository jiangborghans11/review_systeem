import json, os, html
BASE='https://www.socialwave-agency.nl'
DIR='restaurant-marketing'
DATE='2026-12-13'
CASES={
 'akropolis':('Akropolis, Geleen','12 dagen','14 extra reserveringen, naar schatting ± €1.700 extra omzet, en 264 nieuwe Google-reviews (van 812 naar 1.076).'),
 'labodega':('La Bodega, Maastricht','15 dagen','9 reserveringen voor Sangria Nights en 300 nieuwe Google-reviews (van 1.300 naar 1.600).'),
 'wieetsjaf':('Dé Wieëtsjaf, Kerkrade','10 dagen','174 nieuwe Google-reviews (van 766 naar 940), goed voor 4,6 sterren op Google.'),
 'rokin':('Gastropub aan het Rokin, Amsterdam','Won Yip','Van 60 naar 211 Google-reviews voor de nieuwste zaak van Won Yip.'),
}
PAGES=[
 dict(slug='restaurant-voller-doordeweeks',
  q='Hoe krijg ik mijn restaurant voller op doordeweekse dagen?',
  title='Restaurant voller op doordeweekse dagen: zo pak je het aan',
  desc='Leeg op maandag, dinsdag en woensdag? Zo krijg je je restaurant doordeweeks voller: een reden om juist dan te komen, je eigen gasten als startpunt en een vindbaar Google-profiel.',
  short='Doordeweeks',
  answer='Geef gasten een reden om juist op een rustige avond te komen, vertel dat eerst aan de mensen die je al kennen, en zorg dat nieuwe gasten je op Google vinden. Korting is daarbij zelden nodig. Een vaste avond met een eigen naam werkt beter en kost je geen marge.',
  body=[
   ('Waarom dinsdag leeg blijft','p','Op vrijdag en zaterdag gaan mensen toch al uit eten, daar hoef je weinig voor te doen. Doordeweeks is uit eten geen gewoonte, dus iemand moet een aanleiding hebben. Zonder aanleiding kiest een gast voor het weekend, en dan zit jij vol terwijl je op dinsdag personeel betaalt voor een halve zaak.'),
   ('Maak van een rustige avond een vaste avond','p','Kies één avond en geef die een naam en een vast aanbod. Denk aan een proeverij, een gerecht dat alleen die avond op de kaart staat, of een thema dat bij je zaak past. La Bodega in Maastricht deed dat met Sangria Nights. Het aanbod hoeft niet goedkoper te zijn dan normaal, het moet alleen iets zijn dat je in het weekend niet krijgt.'),
   ('Begin bij de gasten die je al hebt','ul',['Vertel het aan tafel en zet het op de rekening of een kaartje bij de koffie.','Mail of app de gasten die eerder reserveerden en daar toestemming voor gaven.','Zet het vast in je Instagram-bio en maak er elke week één post of story over, op de dag zelf of de dag ervoor.','Laat gasten ter plekke reserveren voor de volgende keer.']),
   ('Zorg dat nieuwe gasten je vinden','p','Wie op dinsdagmiddag zoekt naar "restaurant in de buurt" ziet eerst Google Maps. Daar kiezen mensen de zaak met veel en goede reviews, recente foto\'s en een knop om te reserveren. Zet je doordeweekse avond ook als bericht op je Google-profiel, dan staat het precies waar mensen op dat moment kijken.'),
   ('Meet wat het oplevert','p','Tel per week de reserveringen op je rustige avonden en vergelijk ze met dezelfde weken ervoor. Vraag bij het reserveren hoe iemand bij je terechtkwam. Na drie tot vier weken zie je of de avond aanslaat. Zo niet, verander het aanbod en houd de avond vast.'),
  ],
  cases=['akropolis','labodega'],
  faq=[('Moet ik korting geven om doordeweeks gasten te trekken?','Nee. Korting trekt vooral gasten die anders ook waren gekomen, en ze verwachten het daarna elke keer. Een aanbod dat alleen op die avond bestaat werkt beter.'),
       ('Hoe snel merk ik verschil?','Bij een actie naar je eigen gasten vaak binnen twee weken. Akropolis in Geleen kreeg in 12 dagen 14 extra reserveringen.')]),
 dict(slug='meer-google-reviews-restaurant',
  q='Hoe krijg ik meer Google-reviews voor mijn restaurant?',
  title='Meer Google-reviews krijgen voor je restaurant: zo doe je dat',
  desc='Meer Google-reviews voor je restaurant krijg je door het elke tevreden gast te vragen, op het juiste moment en met één tik. Zo richt je dat in, en dit leverde het andere restaurants op.',
  short='Google-reviews',
  answer='Vraag het elke tevreden gast, op het moment dat de avond nog vers is, en maak het zo makkelijk dat het één tik kost. De meeste gasten willen best een review schrijven. Ze doen het alleen niet uit zichzelf, en thuis zijn ze het vergeten.',
  body=[
   ('Waarom reviews tafels vullen','p','Wie een restaurant zoekt, vergelijkt in Google Maps twee dingen: het cijfer en het aantal reviews. Een zaak met 1.000 reviews en een 4,5 wint het van een zaak met 150 reviews en een 4,7. Google laat zaken met veel recente reviews bovendien vaker bovenaan zien. Meer reviews betekent dus dat meer mensen je zien én dat meer van hen voor jou kiezen.'),
   ('Vraag het op het juiste moment','p','Het beste moment is aan tafel, vlak na het afrekenen of bij de koffie. Een gast die net een compliment gaf, zegt bijna altijd ja. Laat je bediening het hardop vragen. Een bordje bij de deur waar niemand iets over zegt, levert weinig op.'),
   ('Maak het één tik','ul',['Zet een QR-code op de rekening, een tafelkaartje of bij de kassa die direct naar het reviewscherm van Google gaat.','Stuur gasten die online reserveerden de dag erna een kort bericht met dezelfde link.','Gebruik de directe reviewlink van je Google-profiel, zodat niemand eerst je zaak hoeft te zoeken.']),
   ('Reageer op elke review','p','Bedank voor een goede review en reageer rustig en concreet op een slechte. Nieuwe gasten lezen jouw antwoorden mee. Een nette reactie op een klacht doet vaak meer voor je dan de klacht kwaad doet.'),
   ('Wat je niet moet doen','p','Geef geen korting of gratis drankje in ruil voor een review en koop geen reviews. Google staat dat niet toe en kan reviews of je hele profiel weghalen. Het is ook niet nodig: een eerlijke vraag aan echte gasten is genoeg.'),
  ],
  cases=['wieetsjaf','akropolis','rokin'],
  faq=[('Hoeveel reviews kan ik verwachten?','Dat hangt af van hoeveel gasten je per week ontvangt. Dé Wieëtsjaf in Kerkrade kreeg er 174 bij in 10 dagen, Akropolis in Geleen 264 in 12 dagen.'),
       ('Mag ik gasten vragen om een review?','Ja, vragen mag altijd. Een beloning geven voor een review mag niet volgens de regels van Google.')]),
 dict(slug='restaurant-hoger-in-google',
  q='Hoe kom ik met mijn restaurant hoger in Google?',
  title='Restaurant hoger in Google en Google Maps: wat echt werkt',
  desc='Hoger in Google en Google Maps met je restaurant? Drie dingen tellen: een compleet Google-bedrijfsprofiel, veel recente reviews en een profiel dat elke week leeft. Zo pak je het aan.',
  short='Hoger in Google',
  answer='Voor een restaurant gaat het bijna helemaal om Google Maps. Daar tellen drie dingen: een volledig ingevuld Google-bedrijfsprofiel, veel recente reviews met een goed cijfer, en een profiel waar elke week iets nieuws op staat. Je website helpt mee, maar je profiel doet het meeste werk.',
  body=[
   ('Zo kiest Google wie bovenaan staat','p','Bij een zoekopdracht als "restaurant Maastricht" of "Grieks restaurant in de buurt" toont Google eerst een kaart met drie zaken. Google kijkt daarvoor naar hoe goed je past bij de zoekopdracht, hoe dichtbij je bent en hoe bekend je bent. Aan de afstand kun je niets doen. Aan de andere twee wel.'),
   ('Vul je Google-bedrijfsprofiel volledig in','ul',['Kies de juiste hoofdcategorie, bijvoorbeeld "Grieks restaurant" in plaats van alleen "Restaurant".','Houd openingstijden bij, ook op feestdagen. Verkeerde tijden kosten je gasten en vertrouwen.','Voeg je menukaart, een reserveerlink, je telefoonnummer en je website toe.','Vul kenmerken in zoals terras, vegetarische opties en rolstoeltoegankelijk. Daar zoeken mensen op.']),
   ('Reviews wegen het zwaarst','p','Het aantal reviews, je cijfer en hoe recent ze zijn bepalen voor een groot deel hoe bekend Google je vindt. Een restaurant dat elke week nieuwe reviews krijgt, stijgt. Een restaurant waar de laatste review van drie maanden geleden is, zakt langzaam weg. In reviews gebruiken gasten bovendien woorden als "spareribs" of "terras", en ook daarop word je gevonden.'),
   ('Laat je profiel leven','p','Plaats elke week nieuwe foto\'s van gerechten en de zaak, en zet acties of een nieuwe kaart als bericht op je profiel. Reageer op elke review. Google ziet een profiel dat wordt bijgehouden als betrouwbaarder, en gasten zien meteen dat de zaak draait.'),
   ('En je website?','p','Zet op je website dezelfde naam, hetzelfde adres en telefoonnummer als op je profiel. Noem op de pagina wat voor restaurant je bent en in welke plaats, en zorg dat de site snel laadt op een telefoon. Meer is voor de meeste restaurants niet nodig.'),
  ],
  cases=['labodega','rokin','wieetsjaf'],
  faq=[('Hoe lang duurt het voordat ik hoger sta?','Reken op enkele weken tot een paar maanden. Een profiel dat je bijhoudt en dat steeds nieuwe reviews krijgt, stijgt geleidelijk. Een vaste plek bovenaan kan niemand garanderen.'),
       ('Moet ik betalen voor Google Ads om bovenaan te komen?','Nee. De kaart met drie restaurants is geen advertentie. Je plek daar verdien je met je profiel en je reviews.')]),
 dict(slug='meer-reserveringen-restaurant',
  q='Hoe krijg ik meer reserveringen voor mijn restaurant?',
  title='Meer reserveringen voor je restaurant: 5 dingen die werken',
  desc='Meer reserveringen voor je restaurant zonder kortingsacties: laat gasten terugkomen, maak reserveren makkelijk, word gevonden op Google en geef mensen een reden om nu te boeken.',
  short='Meer reserveringen',
  answer='Meer reserveringen komen uit twee groepen: gasten die al eens bij je aten en mensen die nu een restaurant zoeken. De eerste groep bereik je zelf, met een bericht en een reden om terug te komen. De tweede groep vindt je via Google, en kiest op reviews en gemak.',
  body=[
   ('1. Laat je eigen gasten terugkomen','p','Een gast die al tevreden was, is de makkelijkste reservering die er bestaat. Bewaar met toestemming een e-mailadres of telefoonnummer bij het reserveren en laat een paar keer per jaar iets van je horen: een nieuwe kaart, een speciale avond, het asperge- of wildseizoen. Eén goed bericht naar je eigen gasten levert vaak meer op dan een maand posten.'),
   ('2. Maak reserveren zo makkelijk mogelijk','ul',['Zet een reserveerknop op je Google-profiel, bovenaan je website en in je Instagram-bio.','Laat mensen online reserveren, ook als je dicht bent. Veel mensen boeken \'s avonds laat.','Neem de telefoon op of bel gemiste oproepen dezelfde dag terug.']),
   ('3. Word gevonden op het moment dat mensen zoeken','p','Wie "restaurant" plus jouw plaats intikt, wil vanavond of dit weekend eten. Die persoon ziet eerst Google Maps en kiest uit de zaken met veel reviews en een goed cijfer. Een bijgehouden Google-profiel met veel recente reviews is daarom de goedkoopste bron van nieuwe reserveringen.'),
   ('4. Geef een reden om nu te boeken','p','"Kom eens langs" werkt niet. Een avond met een datum en een beperkt aantal plaatsen wel. Denk aan een wijnavond, een menu dat twee weken loopt, of een thema-avond op een rustige dag. Mensen reserveren als ze iets kunnen missen.'),
   ('5. Laat zien hoe het bij je is','p','Korte video\'s van de keuken, de gerechten en de sfeer op Instagram en TikTok laten mensen proeven voordat ze er zijn. Het hoeft geen reclamefilm te zijn. Echte beelden van een volle avond doen meer dan een gelikte foto van een leeg restaurant.'),
  ],
  cases=['akropolis','labodega'],
  faq=[('Wat levert het meeste op als ik weinig tijd heb?','Begin met je Google-profiel en je reviews, en stuur daarna één bericht naar gasten die al eens kwamen. Dat zijn de twee dingen met het snelste resultaat.'),
       ('Heb ik een reserveringssysteem nodig?','Het helpt, omdat gasten dan op elk moment kunnen boeken en jij gegevens bewaart om ze later te bereiken. Een eenvoudig systeem is genoeg.')]),

 dict(slug='meer-gasten-restaurant',
  q='Hoe krijg ik meer gasten in mijn restaurant?',
  title='Meer gasten in je restaurant: zo pak je het aan',
  desc='Meer gasten in je restaurant komen uit drie bronnen: gasten die terugkomen, mensen die op Google zoeken en mensen die je op social media zien. Zo haal je uit alle drie meer.',
  short='Meer gasten',
  answer='Meer gasten komen uit drie bronnen: gasten die al eens kwamen, mensen die op Google een restaurant zoeken, en mensen die je voorbij zien komen op social media of via vrienden. De meeste restaurants steken al hun tijd in de derde bron, terwijl de eerste twee sneller en goedkoper tafels vullen.',
  body=[
   ('Bron 1: gasten die al eens kwamen','p','Iemand die tevreden de deur uit liep, hoef je niet meer te overtuigen. Je hoeft hem alleen te herinneren. Bewaar met toestemming een e-mailadres of telefoonnummer en laat een paar keer per jaar iets van je horen dat de moeite waard is: een nieuwe kaart, een seizoensgerecht, een speciale avond.'),
   ('Bron 2: mensen die nu zoeken','h','Wie "restaurant" en jouw plaats intikt, wil binnenkort uit eten. Die persoon kiest in Google Maps uit de zaken met veel reviews, een goed cijfer en recente foto\'s. Lees hoe je <a href="/restaurant-marketing/restaurant-hoger-in-google">je hoger komt in Google</a> en hoe je <a href="/restaurant-marketing/meer-google-reviews-restaurant">je meer Google-reviews krijgt</a>.'),
   ('Bron 3: mensen die je nog niet kennen','h','Korte video\'s op Instagram en TikTok laten zien hoe het bij je is voordat iemand binnen is geweest. Dat werkt het best met echte beelden: de keuken, een gerecht dat wordt opgemaakt, een volle zaak. Meer daarover lees je bij <a href="/restaurant-marketing/social-media-restaurant">social media voor restaurants</a>.'),
   ('Vul eerst de rustige dagen','h','Meer gasten op zaterdag heeft weinig zin als je dan al vol zit. De winst zit op maandag tot en met woensdag. Een vaste avond met een eigen aanbod trekt gasten naar de dagen waarop je ruimte hebt. Zie <a href="/restaurant-marketing/restaurant-voller-doordeweeks">hoe je doordeweeks voller raakt</a>.'),
   ('Waar begin je?','ul',['Zet je Google-profiel op orde en vraag elke tevreden gast om een review.','Stuur één bericht naar de gasten van wie je gegevens hebt.','Kies één rustige avond en geef die een eigen aanbod.','Plaats daarna pas elke week video op social media.']),
  ],
  cases=['akropolis','wieetsjaf','rokin'],
  faq=[('Wat kost het om meer gasten te krijgen?','De eerste stappen kosten vooral aandacht: je Google-profiel, reviews en een bericht naar je eigen gasten zijn gratis. Betaalde advertenties zijn pas zinvol als die basis staat.'),
       ('Hoe snel zie ik resultaat?','Een actie naar je eigen gasten merk je binnen twee weken. Hoger komen op Google duurt weken tot maanden.')]),
 dict(slug='restaurant-promoten',
  q='Hoe promoot ik mijn restaurant?',
  title='Restaurant promoten: 6 manieren die gasten opleveren',
  desc='Je restaurant promoten zonder groot budget: je Google-profiel, je eigen gastenlijst, video op social media, lokale samenwerkingen, een avond met een aanleiding en pas daarna advertenties.',
  short='Restaurant promoten',
  answer='Promoot je restaurant op de plekken waar mensen kiezen waar ze gaan eten. Dat is eerst Google Maps, dan hun telefoon met berichten van zaken die ze al kennen, en dan social media. Begin met wat niets kost en betaal pas voor advertenties als de rest staat.',
  body=[
   ('1. Je Google-profiel','h','Dit is je belangrijkste reclamebord. Zorg voor juiste openingstijden, een reserveerknop, je menukaart en elke week nieuwe foto\'s. Zie <a href="/restaurant-marketing/restaurant-hoger-in-google">je hoger komt in Google</a>.'),
   ('2. Reviews','h','Niets promoot je zaak beter dan honderden gasten die zeggen dat het goed was. Vraag het elke tevreden gast. Zie <a href="/restaurant-marketing/meer-google-reviews-restaurant">je meer Google-reviews krijgt</a>.'),
   ('3. Je eigen gasten','p','Een mailtje of bericht naar mensen die al eens kwamen levert vaak meer reserveringen op dan een maand posten. Vertel iets concreets: een nieuwe kaart, een avond met een datum, een gerecht dat er maar kort is.'),
   ('4. Video op Instagram en TikTok','h','Laat zien hoe het eruitziet, klinkt en bijna ruikt. Korte video\'s bereiken ook mensen die je nog niet volgen. Zie <a href="/restaurant-marketing/social-media-restaurant">social media voor restaurants</a>.'),
   ('5. Je buurt','ul',['Spreek met hotels, B&B\'s en campings af dat ze gasten naar je doorsturen.','Bied bedrijven in de buurt een vaste plek voor lunches en borrels.','Doe mee aan lokale evenementen, of organiseer er zelf een op een rustige avond.','Laat de lokale krant of nieuwssite weten als je iets nieuws hebt.']),
   ('6. Advertenties','p','Betaalde advertenties op Instagram of Google kunnen werken voor een avond of actie met een datum. Zet ze pas in als je profiel, je reviews en je reserveerknop op orde zijn. Anders betaal je voor bezoekers die daarna toch voor de buurman kiezen.'),
  ],
  cases=['labodega','akropolis'],
  faq=[('Wat is de goedkoopste manier om mijn restaurant te promoten?','Je Google-profiel bijhouden en gasten om reviews vragen. Het kost geen geld en het werkt op het moment dat mensen een restaurant zoeken.'),
       ('Moet ik flyeren of adverteren in de krant?','Voor de meeste restaurants levert dat weinig op in vergelijking met Google en je eigen gasten. Het kan werken voor een opening of een evenement met een datum.')]),
 dict(slug='social-media-restaurant',
  q='Wat moet een restaurant op social media posten?',
  title='Social media voor restaurants: wat je post en hoe vaak',
  desc='Social media voor je restaurant: post korte video van gerechten, keuken en sfeer, twee tot drie keer per week, met een reserveerlink in je bio. En wanneer je het beter uitbesteedt.',
  short='Social media',
  answer='Post korte video\'s waarin iets gebeurt: een gerecht dat wordt opgemaakt, vuur in de keuken, een volle zaak op een doordeweekse avond. Twee tot drie keer per week is genoeg, zolang je het volhoudt. Zet een reserveerlink in je bio, anders kijken mensen wel maar boeken ze niet.',
  body=[
   ('Wat werkt','ul',['Gerechten in beweging: snijden, flamberen, saus die wordt opgegoten.','De mensen: de chef, de bediening, de eigenaar die iets vertelt.','De avond zelf: het terras dat volloopt, een proost, muziek.','Wat er nieuw is: een seizoensgerecht, een nieuwe kaart, een speciale avond met een datum.']),
   ('Wat weinig doet','p','Stockfoto\'s, plaatjes met alleen tekst en een foto van een leeg restaurant. Ook de menukaart als afbeelding wordt nauwelijks bekeken. Mensen scrollen door alles wat op een advertentie lijkt.'),
   ('Hoe vaak','p','Twee tot drie video\'s per week en een paar stories op de dagen dat je open bent. Regelmaat is belangrijker dan aantal. Een account dat drie weken stil is, ziet eruit als een zaak die dicht is.'),
   ('Maak van kijkers gasten','h','Zet een reserveerlink in je bio en noem in je video wanneer mensen kunnen komen. Reageer op berichten en reacties, het liefst dezelfde dag. Social media brengt mensen op het idee; kiezen doen ze vaak daarna in Google Maps. Zorg dus dat je ook daar goed staat: zie <a href="/restaurant-marketing/restaurant-hoger-in-google">je hoger komt in Google</a>.'),
   ('Zelf doen of uitbesteden?','p','Zelf doen kan als iemand in je team het leuk vindt en er elke week tijd voor heeft. In de praktijk schiet het er tijdens drukke weken bij in, juist wanneer er het meest te filmen valt. Uitbesteden is zinvol als je regelmaat wilt zonder er zelf aan te denken, en als je wilt weten wat het oplevert in reserveringen.'),
  ],
  cases=['labodega','akropolis'],
  faq=[('Instagram of TikTok voor een restaurant?','Begin met Instagram, daar zitten de meeste gasten en kun je een reserveerlink kwijt. Dezelfde video\'s kun je daarna ook op TikTok plaatsen.'),
       ('Hoeveel volgers heb ik nodig?','Het aantal volgers zegt weinig. Het gaat erom of mensen uit je eigen regio je video\'s zien en of ze kunnen reserveren.')]),
 dict(slug='restaurant-acties',
  q='Welke acties werken voor een restaurant?',
  title='Restaurant acties die werken, zonder je prijzen weg te geven',
  desc='Leuke restaurant acties die tafels vullen zonder korting: een thema-avond, een proeverij, een seizoensmenu of een avond voor vaste gasten. Met de regels waardoor een actie wel werkt.',
  short='Acties',
  answer='De acties die werken hebben drie dingen: een datum, een beperkt aantal plaatsen en iets wat je op een gewone avond niet krijgt. Korting hoort daar niet bij. Een gast die voor de helft van de prijs komt, komt zelden terug voor de hele prijs.',
  body=[
   ('Acties die tafels vullen','ul',['Een thema-avond met een eigen naam, zoals de Sangria Nights van La Bodega in Maastricht.','Een proeverij met een wijnboer, brouwer of leverancier uit de buurt.','Een seizoensmenu dat twee of drie weken loopt: asperges, wild, mosselen.','Een avond waarop de chef een menu kookt dat niet op de kaart staat.','Een avond alleen voor vaste gasten, met de nieuwe kaart als eerste.']),
   ('Waarom korting zelden werkt','p','Korting trekt gasten die op prijs kiezen, en die gaan volgende week naar de zaak die dan korting geeft. Je verdient minder per tafel en je vaste gasten leren te wachten op de volgende aanbieding. Iets extra geven werkt beter dan iets van de prijs afhalen: een glas bij ontvangst, een extra gang, een gerecht dat er alleen die avond is.'),
   ('Plan de actie op een rustige dag','h','Een actie op zaterdag kost je omzet, want die tafels waren toch al bezet. Zet hem op een maandag, dinsdag of woensdag. Zie <a href="/restaurant-marketing/restaurant-voller-doordeweeks">hoe je doordeweeks voller raakt</a>.'),
   ('Zo maak je hem bekend','ul',['Vertel het twee weken vooraf aan je eigen gasten, per mail of bericht.','Zet het als bericht op je Google-profiel en in je Instagram-bio.','Laat de bediening het aan tafel noemen en gasten meteen reserveren.','Plaats in de week zelf elke dag iets, en meld het als het bijna vol is.']),
   ('Maak er een gewoonte van','p','Eén losse actie geeft één goede avond. Dezelfde avond elke maand geeft gasten die hem in hun agenda zetten. Houd bij hoeveel reserveringen elke editie oplevert en stop met wat niet aanslaat.'),
  ],
  cases=['labodega','akropolis'],
  faq=[('Hoe ver van tevoren moet ik een actie aankondigen?','Ongeveer twee weken. Korter en mensen hebben al plannen, langer en ze vergeten het.'),
       ('Werkt een actie ook voor een duurder restaurant?','Ja, juist zonder korting. Een avond met een gastchef of een wijnhuis past bij een hogere prijs en trekt gasten die daarvoor willen betalen.')]),
 dict(slug='slechte-review-restaurant',
  q='Hoe reageer ik op een slechte review van mijn restaurant?',
  title='Slechte review voor je restaurant: zo reageer je',
  desc='Een slechte Google-review voor je restaurant? Reageer binnen twee dagen, rustig en concreet, en los het buiten Google op. Zo doe je dat, en zo zorg je dat één slechte review weinig schade doet.',
  short='Slechte review',
  answer='Reageer binnen een of twee dagen, kort en rustig. Bedank voor de reactie, benoem wat er misging en nodig de gast uit om het rechtstreeks met je op te lossen. Je schrijft het antwoord niet alleen voor die ene gast, maar voor iedereen die het later leest.',
  body=[
   ('Zo bouw je het antwoord op','ul',['Bedank de gast dat hij de moeite nam.','Benoem concreet wat er misging, zonder het goed te praten.','Zeg wat je eraan doet of al hebt gedaan.','Geef een e-mailadres of telefoonnummer om het verder te bespreken.']),
   ('Wat je niet moet doen','p','Ga niet in discussie en schrijf niet in de emotie van het moment. Noem geen persoonlijke details van de gast of van de avond. Een verdedigend antwoord schrikt nieuwe gasten meer af dan de klacht zelf. Wacht een nacht als je boos bent.'),
   ('Een onterechte of neppe review','p','Is de review van iemand die nooit bij je at, of staat er iets in wat tegen de regels van Google ingaat, dan kun je hem melden via je Google-bedrijfsprofiel. Google haalt hem niet altijd weg. Reageer daarom ook hier netjes: "We herkennen dit bezoek niet, neem gerust contact op zodat we het kunnen uitzoeken."'),
   ('Zo doet één slechte review weinig schade','h','Het echte antwoord op een slechte review zijn veel goede reviews. Heb je 20 reviews met een 4,6, dan zakt je cijfer door één review met één ster naar een 4,4. Heb je er 500, dan blijft het een 4,6. Lees hoe je <a href="/restaurant-marketing/meer-google-reviews-restaurant">je meer Google-reviews krijgt</a>.'),
   ('Gebruik de klacht','p','Komt dezelfde opmerking drie keer terug, over wachttijd of een gerecht, dan is het geen pech maar informatie. Los het op en zeg dat in je antwoord. Dat lezen nieuwe gasten ook.'),
  ],
  cases=['wieetsjaf','akropolis'],
  faq=[('Kan ik een slechte Google-review laten verwijderen?','Alleen als hij tegen de regels van Google ingaat, bijvoorbeeld bij scheldwoorden, reclame of een review van iemand die er nooit was. Een eerlijke negatieve mening blijft staan.'),
       ('Moet ik op elke review reageren?','Ja, ook op de goede. Een kort bedankje laat zien dat de zaak betrokken is, en Google ziet een profiel dat wordt bijgehouden.')]),
 dict(slug='horeca-marketing-bureau',
  q='Horeca marketing bureau voor restaurants',
  title='Horeca marketing bureau voor restaurants',
  desc='Social Wave is een horeca marketing bureau dat alleen op resultaat stuurt: meer reserveringen op rustige dagen en meer Google-reviews. 25+ restaurants werken al met ons.',
  short='Horeca marketing bureau',
  answer='Social Wave is een marketingbureau voor restaurants. We zorgen voor meer reserveringen op de dagen dat je tafels leeg blijven en voor meer Google-reviews, zodat nieuwe gasten voor jou kiezen. Wij regelen alles, jij keurt goed en ziet precies wat het oplevert.',
  body=[
   ('Wat we doen','ul',['Meer gasten doordeweeks: de tafels die op maandag, dinsdag en woensdag leeg blijven, raken bezet.','Meer Google-reviews: mensen kiezen de zaak met de meeste en de beste reviews.','Social media, content en video die laten zien hoe het bij je is.','E-mail naar je eigen gasten, zodat ze terugkomen.']),
   ('Voor wie','p','Voor restaurants die goed draaien in het weekend en doordeweeks ruimte hebben. Van tapasbar tot fine dining, van Kerkrade tot de Dam in Amsterdam. Meer dan 25 restaurants werken al met ons.'),
   ('Geen extra werk voor jou','p','Je hebt een zaak te runnen. Wij regelen alles van begin tot eind. Jij keurt goed wat er de deur uit gaat en ziet precies wat het oplevert.'),
   ('Zo beginnen we','h','In een gesprek van 15 minuten laten we voorbeelden zien van restaurants zoals het jouwe en hoor je of het bij je zaak past. Vrijblijvend. <a href="/plan">Plan een intro</a>.'),
  ],
  cases=['akropolis','labodega','wieetsjaf','rokin'],
  faq=[('Werkt het voor mijn restaurant?','Van tapasbar tot fine dining, van Kerkrade tot de Dam. Het werkte tot nu toe voor 25+ restaurants.'),
       ('Ik heb geen tijd voor marketing.','Hoeft ook niet. Wij regelen alles van begin tot eind. Jij keurt alleen goed.')]),
 dict(slug='marketingbureau-restaurants-limburg',
  q='Marketingbureau voor restaurants in Limburg',
  title='Marketingbureau voor restaurants in Limburg',
  desc='Social Wave is een marketingbureau uit Limburg voor restaurants. Meer reserveringen en meer Google-reviews voor zaken in Maastricht, Geleen, Kerkrade, Heerlen en Valkenburg.',
  short='Limburg',
  answer='Social Wave is een marketingbureau uit Limburg dat voor restaurants werkt. We vullen de rustige avonden en zorgen voor meer Google-reviews. Restaurants in Maastricht, Geleen, Kerkrade, Heerlen en Valkenburg werken al met ons.',
  body=[
   ('Maastricht','p','La Bodega in Maastricht kreeg in 15 dagen 9 reserveringen voor Sangria Nights en 300 nieuwe Google-reviews, van 1.300 naar 1.600. Sinds de start kwamen er 598 reviews bij.'),
   ('Geleen en Heerlen','p','Akropolis in Geleen kreeg in 12 dagen 14 extra reserveringen, naar schatting ± €1.700 extra omzet, en 264 nieuwe Google-reviews. Eigenaar Michalis Tsiplakis: "Ik kan het iedere ondernemer aanbevelen." Ook Akropolis in Heerlen werkt met ons.'),
   ('Kerkrade','p','Dé Wieëtsjaf in Kerkrade ging in 10 dagen van 766 naar 940 Google-reviews en staat op 4,6 sterren.'),
   ('Valkenburg','p','In Valkenburg werken Brazza, El Fuego en La Rossa met ons.'),
   ('Waarom een bureau uit de regio','p','We kennen de steden en dorpen waar je gasten vandaan komen. Limburg heeft veel goede restaurants dicht bij elkaar. Wie op Google het meest opvalt, krijgt de gasten die nog niet weten waar ze gaan eten.'),
   ('Zo beginnen we','h','In 15 minuten laten we zien wat we voor restaurants in jouw buurt deden. Vrijblijvend. <a href="/plan">Plan een intro</a>.'),
  ],
  cases=['akropolis','labodega','wieetsjaf'],
  faq=[('Werken jullie alleen in Limburg?','Nee. De meeste restaurants waar we mee werken zitten in Limburg, maar we werken ook voor een gastropub aan het Rokin in Amsterdam.'),
       ('Hoe snel zie ik resultaat?','Bij de restaurants hierboven binnen tien tot vijftien dagen.')]),
]
E=html.escape
def head(title,desc,path,ld):
    url=BASE+path
    return f'''<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)} | Social Wave</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#F9E6DE">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Social Wave">
<meta property="og:locale" content="nl_NL">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}/site/restaurants-poster/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="/site/media/favicon.png">
<link rel="apple-touch-icon" href="/site/media/apple-touch-icon.png">
<link rel="preload" href="/site/restaurants-poster/fonts/archivo-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site/kennis/kennis.css">
<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script>
</head>
<body>
<nav class="nav" aria-label="Hoofdmenu">
  <a class="nav__brand" href="/"><img src="/site/restaurants-poster/img/sw-icon.png" width="44" height="44" alt="Social Wave"><span>Social Wave</span></a>
  <div class="nav__links"><a href="/#results">Resultaten</a><a href="/{DIR}">Tips voor restaurants</a></div>
  <a class="btn btn--ink" href="/plan">Plan een intro</a>
</nav>
'''
FOOT=f'''<footer class="foot">
  <div class="wrap foot__in">
    <a class="foot__brand" href="/"><img src="/site/restaurants-poster/img/sw-icon.png" width="40" height="40" alt=""><span>Social Wave</span></a>
    <nav aria-label="Footer"><a href="/#results">Resultaten</a><a href="/{DIR}">Tips voor restaurants</a><a href="https://www.instagram.com/socialwave.nl/">Instagram</a><a href="/website">Social Wave</a><a href="/privacy">Privacy</a></nav>
    <small>© 2026 Social Wave Agency, Limburg. KVK 97985260</small>
  </div>
</footer>
</body>
</html>
'''
ORG={"@type":"Organization","name":"Social Wave","url":BASE+"/","logo":BASE+"/site/media/apple-touch-icon.png"}
os.makedirs(DIR,exist_ok=True)
for p in PAGES:
    path=f'/{DIR}/{p["slug"]}'
    ld={"@context":"https://schema.org","@graph":[
      {"@type":"Article","headline":p['q'],"description":p['desc'],"inLanguage":"nl","datePublished":DATE,"dateModified":DATE,"author":ORG,"publisher":ORG,"mainEntityOfPage":BASE+path,"image":BASE+"/site/restaurants-poster/og.jpg"},
      {"@type":"BreadcrumbList","itemListElement":[
        {"@type":"ListItem","position":1,"name":"Social Wave","item":BASE+"/"},
        {"@type":"ListItem","position":2,"name":"Tips voor restaurants","item":f"{BASE}/{DIR}"},
        {"@type":"ListItem","position":3,"name":p['short'],"item":BASE+path}]},
      {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in p['faq']]}]}
    o=head(p['title'],p['desc'],path,ld)
    o+=f'''<main>
<header class="top"><div class="wrap narrow">
  <p class="crumb"><a href="/">Social Wave</a> <span aria-hidden="true">/</span> <a href="/{DIR}">Tips voor restaurants</a></p>
  <h1>{E(p['q'])}</h1>
  <p class="answer">{E(p['answer'])}</p>
</div></header>
<article class="art"><div class="wrap narrow">
'''
    for h,kind,c in p['body']:
        o+=f'<h2>{E(h)}</h2>\n'
        if kind=='p': o+=f'<p>{E(c,quote=False)}</p>\n'
        elif kind=='h': o+=f'<p>{c}</p>\n'
        else: o+='<ul>\n'+''.join(f'  <li>{E(x,quote=False)}</li>\n' for x in c)+'</ul>\n'
    o+='<h2>Wat dit andere restaurants opleverde</h2>\n<div class="cases">\n'
    for k in p['cases']:
        n,d,t=CASES[k]; o+=f'  <div class="case"><p class="case__d">{E(d)}</p><h3>{E(n)}</h3><p>{E(t)}</p></div>\n'
    o+='</div>\n<p>Dit zijn restaurants waar wij mee werken. <a href="/#results">Bekijk alle resultaten</a>.</p>\n'
    o+='<h2>Veelgestelde vragen</h2>\n'
    for q,a in p['faq']: o+=f'<h3>{E(q)}</h3>\n<p>{E(a)}</p>\n'
    o+='</div></article>\n'
    o+='''<section class="cta"><div class="wrap narrow">
  <h2>Liever dat wij het regelen?</h2>
  <p>Wij doen dit voor 25+ restaurants, van Kerkrade tot de Dam. In 15 minuten laten we zien wat het voor jouw zaak kan doen.</p>
  <a class="btn btn--milk btn--big" href="/plan">Plan een intro</a>
</div></section>
<section class="more"><div class="wrap narrow">
  <h2>Meer tips voor restaurants</h2>
  <ul class="list">
'''
    for x in PAGES:
        if x is not p: o+=f'    <li><a href="/{DIR}/{x["slug"]}">{E(x["q"])}</a></li>\n'
    o+='  </ul>\n</div></section>\n</main>\n'+FOOT
    open(f'{DIR}/{p["slug"]}.html','w').write(o)
# overview
t='Marketing voor restaurants: tips die tafels vullen'
d='Praktische tips over restaurant marketing: voller op doordeweekse dagen, meer Google-reviews, hoger in Google Maps en meer reserveringen. Van het bureau dat dit voor 25+ restaurants doet.'
ld={"@context":"https://schema.org","@graph":[{"@type":"CollectionPage","name":t,"description":d,"url":f"{BASE}/{DIR}","inLanguage":"nl","publisher":ORG},
 {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Social Wave","item":BASE+"/"},{"@type":"ListItem","position":2,"name":"Tips voor restaurants","item":f"{BASE}/{DIR}"}]}]}
o=head(t,d,f'/{DIR}',ld).replace('og:type" content="article"','og:type" content="website"')
o+=f'''<main>
<header class="top"><div class="wrap narrow">
  <p class="crumb"><a href="/">Social Wave</a> <span aria-hidden="true">/</span> Tips voor restaurants</p>
  <h1>Marketing voor restaurants</h1>
  <p class="answer">Wij helpen restaurants aan meer reserveringen en meer Google-reviews. Hier delen we wat we daarbij leren, in gewone taal en zonder vakjargon. Elke pagina beantwoordt één vraag die eigenaren ons stellen.</p>
</div></header>
<section class="more more--first"><div class="wrap narrow">
  <ul class="list list--big">
'''
for x in PAGES: o+=f'    <li><a href="/{DIR}/{x["slug"]}"><strong>{E(x["q"])}</strong><span>{E(x["answer"].split(". ")[0])}.</span></a></li>\n'
o+='''  </ul>
</div></section>
<section class="cta"><div class="wrap narrow">
  <h2>Liever dat wij het regelen?</h2>
  <p>Wij doen dit voor 25+ restaurants, van Kerkrade tot de Dam. In 15 minuten laten we zien wat het voor jouw zaak kan doen.</p>
  <a class="btn btn--milk btn--big" href="/plan">Plan een intro</a>
</div></section>
</main>
'''+FOOT
open(f'{DIR}/index.html','w').write(o)
# sitemap + robots
urls=['/', f'/{DIR}']+[f'/{DIR}/{p["slug"]}' for p in PAGES]+['/website','/plan','/privacy']
open('sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{BASE}{u}</loc><lastmod>{DATE}</lastmod></url>\n' for u in urls)+'</urlset>\n')
open('robots.txt','w').write(f'User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: {BASE}/sitemap.xml\n')
print('ok',len(PAGES))
