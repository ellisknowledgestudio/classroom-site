/* Space Explorer region file: the heliopause. Schema: see "ADDING A REGION" in /space/assets/space-engine.js */
(function () {
  var E = (typeof module !== 'undefined' && module.exports) ? require('../space-engine.js') : SpaceEngine;
  E.register({
    id: 'heliopause',
    name: 'the heliopause',
    type: 'region',
    /* The heliopause is a boundary, not a belt. Only two spacecraft have crossed it, at two different distances,
       and those two crossings are its "edges" here, so the map draws it as a thin ring.
       Outer: Voyager 1, 25 August 2012. NASA (Questions and Answers with Dr. Ed Stone): "Voyager 1 was 11.3 billion
       miles (18.3 billion kilometers, or 122 astronomical units) away from the sun at that time."
       Inner: Voyager 2, 5 November 2018. No NASA page read gives its distance from the Sun on the day. NASA's
       photojournal page PIA22921, dated 10 December 2018 (five weeks later), says "Voyager 2 ... is around 119 AU
       from the Sun". 119 AU at 149,597,870.7 km is 17.8 billion km (our own arithmetic). */
    innerKm: 17800000000,
    outerKm: 18300000000,
    facts: [
      { label: 'What it is', text: 'The outer edge of the heliosphere, a giant bubble that the Sun blows around itself and all the planets. The Sun sends out a stream of particles called the solar wind. The heliopause is where the thin, hot solar wind meets the cold, denser gas and dust that drifts between the stars. Beyond it lies interstellar space: the space between the stars.' },
      { label: 'How far away', text: 'Only two spacecraft have ever crossed it. Voyager 1 crossed on 25 August 2012, about 122 times as far from the Sun as Earth is: 18.3 billion km. Voyager 2 crossed on 5 November 2018. NASA said it was around 119 times as far from the Sun as Earth is the month after, which is about 17.8 billion km.' },
      { label: 'Why two distances', text: 'The heliopause is a boundary, not a belt, so it is not really 500 million km wide: that is just the gap between the two crossings. The two Voyagers left the bubble in different places and at different times. Voyager 1 went out near the front of the bubble and Voyager 2 nearer its side. Scientists also think the edge moves in and out as the Sun gets more and less active, a bit like a lung breathing in and out.' },
      { label: 'What it looks like', text: 'Nothing at all! There is no wall and nothing to see: just the stars, and the Sun as a tiny point of light. The Voyagers knew they had crossed because of what their instruments felt. The particles from the Sun dropped away sharply, and cosmic rays from deep space went up and stayed up. The gas outside turned out to be denser and colder than the gas inside the bubble.' },
      { label: 'On the way out', text: 'Before the heliopause comes the termination shock, where the solar wind suddenly slows down. Voyager 1 passed it in December 2004, 94 times as far from the Sun as Earth is. Voyager 2 passed it in August 2007, at 84 times. The stretch between the termination shock and the heliopause is called the heliosheath.' },
      { label: 'Why it matters', text: 'The Sun\'s bubble is a shield. It protects Earth and the other planets from more than 70 per cent of the cosmic rays that come from the rest of the galaxy.' },
      { label: 'Is it the edge of the Solar System?', text: 'No. NASA says the Voyagers have not left the Solar System yet, and will not for a very long time. The Sun\'s gravity reaches much further than its bubble, out to the far edge of the Oort Cloud, the next stop.' },
      { label: 'Solid surface', text: 'None. The heliopause is an invisible boundary in open space. There is nothing to land on and nothing to dive into.' },
      { label: 'Visitors', text: 'Just two, both from NASA: Voyager 1 and Voyager 2. They were launched in 1977, Voyager 2 in August and Voyager 1 sixteen days later, in September. Voyager 1 was the first thing made by people to reach interstellar space.' }
    ],
    /* amount 0: nothing drifts here. Only the stars, the far-off Sun and the ship's hull are drawn. */
    look: { colour: '#8FA3B8', amount: 0 },
    sources: [
      'https://science.nasa.gov/mission/voyager/interstellar-mission/',
      'https://science.nasa.gov/mission/voyager/questions-and-answers-with-dr-ed-stone/',
      'https://science.nasa.gov/photojournal/voyager-2-and-the-scale-of-the-solar-system-artists-concept/',
      'https://www.nasa.gov/news-release/nasas-voyager-2-probe-enters-interstellar-space/',
      'https://www.nasa.gov/solar-system/voyager-2-illuminates-boundary-of-interstellar-space/'
    ]
  });
}());
