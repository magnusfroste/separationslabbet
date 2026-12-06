/* Separationslabbet – data och ALL text appen säger, inklusive ihopsatta meningar.
   generate.py läser filen med node och plockar ut exakt samma strängar som appen
   talar, så varje mening får en mp3-fil. Lgr22 KE.7-9.1.2. */
(function () {
  var G = (typeof window !== 'undefined') ? window : globalThis;

  var nivaer = [
    {
      namn: 'Välj metod',
      scen: 'blandning',
      intro: 'Nivå 1. Välj metod. Vilket sätt passar bäst för att dela på blandningen?',
      fel1: 'Inte riktigt. Tänk på vad som skiljer ämnena åt: storlek, att ett av dem dras till en magnet, eller att ett av dem löses upp.',
      uppgifter: [
        { q: 'Du har sand blandat med vatten. Hur får du bort sanden?', svar: ['Filtrering', 'Destillation', 'Magnet'], ratt: 0,
          bra: 'Rätt! Vid filtrering stannar sandkornen i filterpapperet medan vattnet rinner igenom.',
          fel2: 'Filtrering passar bäst. Sanden är olöst och stannar i filtret, vattnet rinner igenom.' },
        { q: 'Järnfilspån är blandat med sand. Hur skiljer du dem enklast?', svar: ['Siktning', 'Magnet', 'Filtrering'], ratt: 1,
          bra: 'Rätt! Järn dras till magneten men inte sanden, så magneten plockar upp järnet.',
          fel2: 'Använd en magnet. Järnet fastnar på magneten, sanden ligger kvar.' },
        { q: 'Du har grus och sand med olika stora korn. Vilken metod passar?', svar: ['Siktning', 'Destillation', 'Fällning'], ratt: 0,
          bra: 'Rätt! En sikt har hål som släpper igenom de små kornen men håller kvar de stora.',
          fel2: 'Siktning. Hålen släpper igenom sanden men håller kvar gruset.' },
        { q: 'Salt är löst i vatten och du vill behålla saltet. Vad gör du?', svar: ['Filtrering', 'Indunstning', 'Magnet'], ratt: 1,
          bra: 'Rätt! Vid indunstning avdunstar vattnet och saltet blir kvar som vita korn i skålen.',
          fel2: 'Indunstning. Vattnet avdunstar och saltet stannar kvar.' },
        { q: 'Olja och vatten har lagt sig i två lager. Hur skiljer du dem?', svar: ['Dekantering', 'Filtrering', 'Fällning'], ratt: 0,
          bra: 'Rätt! Vid dekantering häller du försiktigt av det översta lagret, eller använder en skiljetratt.',
          fel2: 'Dekantering. Du häller försiktigt av det översta lagret.' }
      ]
    },
    {
      namn: 'Så fungerar det',
      scen: 'verktyg',
      intro: 'Nivå 2. Så fungerar det. Vad händer egentligen i filtret, i kokkärlet och på magneten?',
      fel1: 'Inte riktigt. Tänk på vad som är löst i vätskan och vad som bara ligger blandat som små korn.',
      uppgifter: [
        { q: 'Vad händer med sanden när du filtrerar sandvatten?', svar: ['Den stannar i filtret', 'Den löses upp', 'Den blir vatten'], ratt: 0,
          bra: 'Rätt! Sanden är olöst och stannar kvar i filterpapperet. Vattnet rinner igenom som klart filtrat.',
          fel2: 'Sanden stannar i filtret. Den är olöst och kan inte rinna igenom.' },
        { q: 'Vad händer med vattnet i en destillation?', svar: ['Det blir ånga och kondenserar igen', 'Det fryser till is', 'Det blir salt'], ratt: 0,
          bra: 'Rätt! Vattnet kokar till ånga, leds bort och kondenserar till rent vatten i en annan behållare.',
          fel2: 'Vattnet blir ånga och kondenserar till vatten igen. Saltet stannar kvar i kokkärlet.' },
        { q: 'Varför fastnar järnfilspånet på magneten men inte sanden?', svar: ['Järn dras till magneten, sand gör det inte', 'Sanden är magnetisk', 'Magneten löser upp järnet'], ratt: 0,
          bra: 'Rätt! Järn påverkas av magnetfältet och dras dit. Sand består av andra ämnen och påverkas inte.',
          fel2: 'Järn dras till magneten, sand påverkas inte av den.' },
        { q: 'Vad ligger kvar i skålen när vattnet har dunstat bort?', svar: ['Vatten', 'Salt', 'Sand'], ratt: 1,
          bra: 'Rätt! Vattnet försvinner som ånga och saltet ligger kvar som vita korn.',
          fel2: 'Saltet ligger kvar. Vattnet har försvunnit som ånga.' },
        { q: 'Varför häller man försiktigt vid dekantering?', svar: ['Så att bottensatsen inte rörs upp', 'Så att vattnet fryser', 'Så att glaset blir varmt'], ratt: 0,
          bra: 'Rätt! Bottensatsen ska ligga kvar. Häller du för fort grumlas vätskan och allt blandas igen.',
          fel2: 'För att bottensatsen inte ska röras upp och följa med.' }
      ]
    },
    {
      namn: 'Analys',
      scen: 'analys',
      intro: 'Nivå 3. Analys. Hur tar man reda på vad ett ämne är?',
      fel1: 'Inte riktigt. Vid analys använder man ett medel eller ett papper som reagerar synligt på ett visst ämne.',
      uppgifter: [
        { q: 'Du droppar silvernitrat i vatten som innehåller klorid. Vad syns?', svar: ['En vit fällning', 'Ingenting alls', 'En gul låga'], ratt: 0,
          bra: 'Rätt! Silverjoner och kloridjoner bildar silverklorid, som är en vit fällning. Så identifieras klorid.',
          fel2: 'Det bildas en vit fällning av silverklorid. Det är provet för klorid.' },
        { q: 'Hur visar du att en gas är koldioxid?', svar: ['Den gör kalkvatten grumligt', 'Den brinner med låga', 'Den blir blå i lackmus'], ratt: 0,
          bra: 'Rätt! Koldioxid gör kalkvatten grumligt. Det är det säkra provet i laboratoriet.',
          fel2: 'Koldioxid gör kalkvatten grumligt. Den brinner inte.' },
        { q: 'En färgfläck på ett papper vandrar uppåt och delas i flera färger. Vad heter metoden?', svar: ['Kromatografi', 'Filtrering', 'Destillation'], ratt: 0,
          bra: 'Rätt! Vid kromatografi vandrar ämnena olika snabbt uppåt papperet, så en blandning delas i sina färger.',
          fel2: 'Det är kromatografi. Ämnena vandrar olika långt och delas.' },
        { q: 'Vad mäter ett pH-papper?', svar: ['Hur surt eller basiskt något är', 'Hur varmt något är', 'Hur tungt något är'], ratt: 0,
          bra: 'Rätt! pH-papperet byter färg och färgen visar om vätskan är sur, neutral eller basisk.',
          fel2: 'pH-papper mäter hur surt eller basiskt något är, inte temperatur eller vikt.' },
        { q: 'Varför filtrerar man dricksvatten i ett vattenverk?', svar: ['För att få bort partiklar', 'För att ta bort allt salt', 'För att göra vattnet sött'], ratt: 0,
          bra: 'Rätt! Filtret håller kvar partiklar och smuts. Lösta salter måste tas bort på andra sätt.',
          fel2: 'Filtret tar bort partiklar. Lösta ämnen som salt passerar filtret.' }
      ]
    }
  ];

  var FRASER = {
    start: 'Separationslabbet. Läs frågan och tryck på metoden som passar. Du får en ledtråd om du väljer fel.',
    klarniva: 'Snyggt! Nu går vi vidare till nästa nivå.',
    klar: 'Alla nivåer är klara! Nu kan du filtrera, destillera, indunsta och analysera ämnen.'
  };

  G.LF = { nivaer: nivaer, FRASER: FRASER, ANTAL: 15 };
})();
