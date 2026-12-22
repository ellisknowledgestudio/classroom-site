/*
 * make-moon-orbits.js  -  works out the `orbit` figures for a moon's body file.
 * Run: node tools/space/make-moon-orbits.js
 *
 * A moon's body file needs  orbit: {epochJd, angleDeg, degPerDay, poleRaDeg, poleDecDeg}  (see the top of
 * space/assets/space-engine.js). The pole comes straight from JPL's table of mean orbital elements,
 * https://ssd.jpl.nasa.gov/sats/elem/ (the R.A. and Dec. columns: the pole of the moon's Laplace plane).
 * angleDeg and degPerDay are fitted here to positions from JPL Horizons, https://ssd.jpl.nasa.gov/horizons/
 *
 * TO ADD A MOON
 * 1. Read its row in https://ssd.jpl.nasa.gov/sats/elem/ : P (period in days), R.A. and Dec.
 * 2. Fetch its position from Horizons at the eight dates below (two requests; XXX is the moon's Horizons
 *    number, YYY its planet's: 599 Jupiter, 699 Saturn, 799 Uranus, 899 Neptune, 999 Pluto):
 *      https://ssd.jpl.nasa.gov/api/horizons.api?format=text&COMMAND='XXX'&EPHEM_TYPE='VECTORS'&CENTER='500@YYY'&VEC_TABLE='1'&START_TIME='JD2461385.5'&STOP_TIME='JD2461415.5'&STEP_SIZE='10d'
 *      https://ssd.jpl.nasa.gov/api/horizons.api?format=text&COMMAND='XXX'&EPHEM_TYPE='VECTORS'&CENTER='500@YYY'&VEC_TABLE='1'&START_TIME='JD2461485.5'&STOP_TIME='JD2464185.5'&STEP_SIZE='900d'
 *    The answer must say "Reference frame: Ecliptic of J2000.0" and units KM-S.
 * 3. Add an entry to MOONS below and run this file. It prints the orbit line for the body file and how far
 *    the fit is from the two dates it did not use (JD 2461405.5 and 2463285.5). Expect under 3 degrees.
 * 4. Add those two unused rows to HELD_OUT in tools/space/tests/orbits.test.js.
 *
 * Io, Europa, Ganymede, Callisto, Titan, Enceladus, Mimas, Tethys, Dione, Rhea, Iapetus, the five big moons of Uranus, Triton and Charon are already here.
 * A moon with no R.A. and Dec. in sats/elem (Triton, the moons of Uranus) or with a tipped, swinging orbit (Miranda):
 * see the notes on their entries below.
 */
'use strict';
var path = require('path');
var E = require(path.join(__dirname, '../../space/assets/space-engine.js'));

var RAD = Math.PI / 180;
var EPOCH = 2461385.5;                      /* 11 December 2026, 00:00 TDB */
var HELD_OUT = [2461405.5, 2463285.5];      /* not used in the fit; they check it */

/* Horizons rows: [JD, X, Y, Z] in km from the planet's centre, ecliptic of J2000.0 */
var MOONS = {
  moon: { periodDays: 27.322, poleRaDeg: null, poleDecDeg: null,
    /* a stretched orbit: e, and the closest point (perigee) at J2000 = w + node = 318.15 + 125.08 degrees,
       creeping round at 360/Pw - 360/Pnode degrees a year (Pw 5.997, Pnode 18.600 years); all from sats/elem */
    e: 0.0554, periJ2000Deg: 318.15 + 125.08, periDegPerDay: (360 / 5.997 - 360 / 18.600) / 365.25,
    rows: [
      [2461385.5, 6.977804148319266E+04, -3.996295421293101E+05, -2.407426350677136E+04],
      [2461395.5, 2.545251257885644E+05, 2.624237890598374E+05, 3.250328672420261E+04],
      [2461405.5, -3.776074476100033E+05, -7.623625342419378E+04, -2.682294154924273E+04],
      [2461415.5, 2.724726223129453E+05, -2.987344993278828E+05, -5.083777135950266E+03],
      [2461485.5, -3.472500943414299E+05, 1.221505503116070E+05, -1.193002644631960E+04],
      [2462385.5, -2.426088779934241E+05, 2.844085764910727E+05, -2.068520536221500E+04],
      [2463285.5, -1.852677492264983E+05, 3.596564128395045E+05, -3.446827822889021E+04],
      [2464185.5, -4.652765894620566E+04, 3.673401771922352E+05, -3.271093138732495E+04]] },
  phobos: { periodDays: 0.3187, poleRaDeg: 317.7, poleDecDeg: 52.9, rows: [
      [2461385.5, -6.111614048948982E+03, 6.373088051721003E+03, 3.260185205269658E+03],
      [2461395.5, -1.252795445468383E+03, -9.385046821614349E+03, 1.170654552858377E+02],
      [2461405.5, 7.129852590974487E+03, 4.936484934255182E+03, -3.175157297445319E+03],
      [2461415.5, -8.061384258224769E+03, 2.828713966701534E+03, 4.017025526791837E+03],
      [2461485.5, 7.780418092265643E+03, -3.442090159665161E+03, -3.967823421940187E+03],
      [2462385.5, 7.960412582602537E+03, 3.037612692012181E+03, -3.887148210389446E+03],
      [2463285.5, 4.374159917044654E+03, 8.042758216818792E+03, -1.868780133922056E+03],
      [2464185.5, -1.225105551176093E+03, 9.166549283627717E+03, 1.175255755921929E+03]] },
  deimos: { periodDays: 1.2625, poleRaDeg: 316.6, poleDecDeg: 53.5, rows: [
      [2461385.5, -1.220118972305686E+04, -1.961011063972755E+04, 4.126454124459998E+03],
      [2461395.5, -1.912218377226252E+04, -1.116336505546647E+04, 7.738894787573903E+03],
      [2461405.5, -2.144924885912826E+04, -3.010124311381196E+01, 9.489278376890854E+03],
      [2461415.5, -1.861879129842642E+04, 1.109790637862999E+04, 8.954407100947497E+03],
      [2461485.5, 1.423355050068230E+04, -1.712803571071593E+04, -7.386650947247651E+03],
      [2462385.5, 2.777313867682325E+03, -2.316683044269241E+04, -2.486141440979943E+03],
      [2463285.5, -9.637677251294223E+03, -2.112559598306270E+04, 3.333026330560171E+03],
      [2464185.5, -1.868122182011234E+04, -1.170089375942775E+04, 8.005907208172453E+03]] },
  io: { periodDays: 1.762732, poleRaDeg: 268.1, poleDecDeg: 64.5, rows: [
      [2461385.5, -2.802408081543199E+05, 3.173356469971709E+05, 7.467363379369126E+03],
      [2461395.5, 4.177171469324252E+05, 4.741372521588179E+04, 7.729715951769973E+03],
      [2461405.5, -2.067629507514973E+05, -3.667161166100069E+05, -1.627069573778508E+04],
      [2461415.5, -1.859993993558318E+05, 3.802958932260082E+05, 1.110595267527099E+04],
      [2461485.5, 3.253201050202728E+05, -2.671710335849451E+05, -4.972478120376254E+03],
      [2462385.5, -3.241619023698391E+05, -2.694863218398626E+05, -1.451521451480880E+04],
      [2463285.5, -2.160714951715446E+05, 3.629651663421297E+05, 9.708332458026955E+03],
      [2464185.5, 3.947943883060268E+05, 1.440673448137682E+05, 1.085972411629715E+04]] },
  europa: { periodDays: 3.525463, poleRaDeg: 268.1, poleDecDeg: 64.5, rows: [
      [2461385.5, -4.146239420899528E+05, -5.258079458855991E+05, -2.401840886051967E+04],
      [2461395.5, -6.421577003488161E+05, 1.738854080458934E+05, -7.611104382407197E+03],
      [2461405.5, -8.816114342974055E+04, 6.600223502942238E+05, 1.794574798706188E+04],
      [2461415.5, 5.759228806135241E+05, 3.451249725509697E+05, 2.173398686181531E+04],
      [2461485.5, 2.057742675408016E+05, -6.441381818867051E+05, -1.504740047836525E+04],
      [2462385.5, 6.085363891347888E+04, 6.636656445433447E+05, 1.953800755229508E+04],
      [2463285.5, -2.972535353906732E+05, -5.975440962292413E+05, -2.050995887165962E+04],
      [2464185.5, 5.160975091039115E+05, 4.375966496794139E+05, 1.783395022754103E+04]] },
  ganymede: { periodDays: 7.155588, poleRaDeg: 268.2, poleDecDeg: 64.6, rows: [
      [2461385.5, 1.049816420610940E+06, 1.958401915247732E+05, 2.286399535216653E+04],
      [2461395.5, -9.611613299597776E+05, 4.771620673510704E+05, 4.160338601232244E+03],
      [2461405.5, 4.783084883632790E+05, -9.549229102128717E+05, -2.950034151221853E+04],
      [2461415.5, 1.814141706428126E+05, 1.054762540059470E+06, 4.298774056447000E+04],
      [2461485.5, 1.067672307129842E+06, 4.299993793130870E+04, 1.733688425388061E+04],
      [2462385.5, 3.269541716020141E+05, -1.016670591563398E+06, -3.383230332454288E+04],
      [2463285.5, -8.923283927792081E+05, -5.941402977020297E+05, -3.655048471582131E+04],
      [2464185.5, -8.210198565489713E+05, 6.896931437643220E+05, 1.281833811812551E+04]] },
  callisto: { periodDays: 16.690440, poleRaDeg: 268.7, poleDecDeg: 64.8, rows: [
      [2461385.5, 1.170342631664844E+06, -1.466204444034562E+06, -3.018765356177557E+04],
      [2461395.5, -1.833808581687115E+06, 4.785537693807065E+05, -9.669655044892570E+03],
      [2461405.5, 1.746175935087453E+06, 6.658510593350780E+05, 4.433611675402362E+04],
      [2461415.5, -1.061562403447009E+06, -1.564954008811317E+06, -6.329149581118475E+04],
      [2461485.5, 1.094779020838946E+06, -1.524272805403896E+06, -3.304436509014538E+04],
      [2462385.5, 3.142623198329139E+05, -1.856446458129377E+06, -5.366047586011083E+04],
      [2463285.5, -5.298994795162395E+05, -1.812674038528511E+06, -6.345801466391503E+04],
      [2464185.5, -1.269445895252185E+06, -1.404614016010014E+06, -6.048127350784437E+04]] },
  /* Saturn's moons: Horizons centre 500@699 */
  titan: { periodDays: 15.945448, poleRaDeg: 36.4, poleDecDeg: 84.0,
    /* a slightly stretched orbit: e, and the closest point at J2000 = w + node = 78.3 + 78.6 degrees, creeping
       round at 360/Papsis - 360/Pnode degrees a year (Papsis 346.680, Pnode 687.370 years); all from sats/elem */
    e: 0.029, periJ2000Deg: 78.3 + 78.6, periDegPerDay: (360 / 346.680 - 360 / 687.370) / 365.25,
    rows: [
      [2461385.5, -1.243486189320894E+06, -6.699647195561259E+04, 1.582281406223495E+05],
      [2461395.5, 6.758114482554476E+05, 8.602188512128621E+05, -5.107529751403106E+05],
      [2461405.5, 1.143171445086923E+05, -1.076065136004974E+06, 5.434513960366910E+05],
      [2461415.5, -1.031460680125964E+06, 6.704163310953064E+05, -2.430751968621264E+05],
      [2461485.5, 2.443319248900425E+05, -1.060721913264549E+06, 5.225813867839751E+05],
      [2462385.5, 5.818013977045604E+04, 1.085541722777041E+06, -5.650054119838884E+05],
      [2463285.5, -6.105596557712237E+05, -9.269970443038145E+05, 5.381865603209960E+05],
      [2464185.5, 8.429918532426314E+05, 7.219718704777210E+05, -4.562272742530512E+05]] },
  enceladus: { periodDays: 1.370218, poleRaDeg: 40.6, poleDecDeg: 83.5, rows: [
      [2461385.5, -2.143252283877252E+05, -8.404104969644376E+04, 6.475734235677290E+04],
      [2461395.5, 1.606674295570288E+05, -1.612040999672590E+05, 6.890924187485002E+04],
      [2461405.5, 1.153009802922932E+05, 1.786672249004649E+05, -1.047506729425365E+05],
      [2461415.5, -2.329174938305028E+05, 5.228142076428491E+04, -4.865066908397732E+03],
      [2461485.5, -2.243861208109620E+05, -6.160966257178272E+04, 5.397483526394362E+04],
      [2462385.5, -1.779006675766792E+05, 1.475712993554863E+05, -6.009384479039515E+04],
      [2463285.5, 5.091146969396766E+04, 2.045113472692952E+05, -1.120997386427131E+05],
      [2464185.5, 2.284094821811298E+05, 4.946681691276131E+04, -4.803656352995879E+04]] },
  /* Saturn's other round moons. Poles, tilts, e and the periods of the swings are from JPL's sats/elem table (R.A., Dec.,
     i, e, Papsis, Pnode); periods are from NASA's Saturnian satellite fact sheet.
     Mimas: tipped 1.6 degrees, swinging round once every 0.986 years, and stretched (e 0.020), its closest point going
     round the orbit every 0.493 years. Both move too fast to work forward from J2000, so the crossing point and the
     closest point on the epoch date are found by this file from the Horizons rows.
     Tethys: tipped 1.1 degrees, swinging round every 4.982 years.
     Iapetus: its steady (Laplace) plane is JPL's pole; the orbit is tipped 7.6 degrees to it, swinging round every
     3,130.302 years, and stretched (e 0.028), its closest point going round every 1,662.9 years. */
  mimas: { periodDays: 0.9424218, poleRaDeg: 40.6, poleDecDeg: 83.5,
    swing: { tiltDeg: 1.6, nodeDeg: null, nodeDegPerDay: -360 / 0.986 / 365.25 },
    e: 0.020, periEpochDeg: null, periDegPerDay: 360 / 0.493 / 365.25, rows: [
      [2461385.5, -1.573803968618485E+05, 9.247556809325954E+04, -3.698092025328567E+04],
      [2461395.5, 1.821389759804940E+05, 3.368882739093055E+03, -1.994555436663459E+04],
      [2461405.5, -1.298115750282272E+05, -1.135872940293493E+05, 7.707068086939791E+04],
      [2461415.5, 1.293943380038192E+04, 1.579630503444964E+05, -8.943266870834719E+04],
      [2461485.5, -1.803968265160378E+05, -8.655907583946153E+03, 2.764714148412280E+04],
      [2462385.5, -1.882042468175780E+05, 2.193049618573782E+03, 1.121325750350770E+04],
      [2463285.5, -1.811411349926876E+05, 2.132280469199199E+03, 2.211974760382538E+04],
      [2464185.5, -1.882656330545199E+05, 2.212841996035717E+03, 1.119359072274795E+04]] },
  tethys: { periodDays: 1.887802, poleRaDeg: 40.6, poleDecDeg: 83.5,
    swing: { tiltDeg: 1.1, nodeDeg: null, nodeDegPerDay: -360 / 4.982 / 365.25 }, rows: [
      [2461385.5, -2.684590744229913E+05, -9.712848062833685E+04, 7.284187308479124E+04],
      [2461395.5, 1.930193979155101E+05, -2.022056166890688E+05, 9.319654722596011E+04],
      [2461405.5, 1.557814642908835E+05, 2.151441982436916E+05, -1.276251277421777E+05],
      [2461415.5, -2.838720104159593E+05, 7.667500774013130E+04, -1.874662642893658E+04],
      [2461485.5, -2.853583429347999E+05, -5.214306731349057E+04, 5.177750201049844E+04],
      [2462385.5, -5.971762525974847E+04, 2.599718905965741E+05, -1.251565926423768E+05],
      [2463285.5, 2.896320358384296E+05, 3.427331198849859E+04, -4.210648435306303E+04],
      [2464185.5, 3.822061098442133E+04, -2.622228525587268E+05, 1.289699213340609E+05]] },
  dione: { periodDays: 2.736915, poleRaDeg: 40.6, poleDecDeg: 83.5, rows: [
      [2461385.5, -1.722153824993010E+05, 3.033748747893816E+05, -1.421898058453479E+05],
      [2461395.5, 3.727865335932578E+05, -5.962181939264135E+04, -4.763278916307670E+03],
      [2461405.5, -2.516367917471933E+05, -2.391890276140549E+05, 1.494934411729540E+05],
      [2461415.5, -8.631375047791959E+04, 3.281363854529585E+05, -1.634479635080052E+05],
      [2461485.5, 2.450074115975369E+05, -2.642117685295807E+05, 1.146921518757301E+05],
      [2462385.5, -1.140236874503765E+05, -3.137795696858637E+05, 1.755403345140889E+05],
      [2463285.5, -3.656297922511115E+05, -6.206811781832675E+04, 6.811432644999473E+04],
      [2464185.5, -2.666562898374862E+05, 2.474427851966550E+05, -1.036175456896387E+05]] },
  rhea: { periodDays: 4.5175, poleRaDeg: 40.6, poleDecDeg: 83.5, rows: [
      [2461385.5, 2.031392296997354E+05, -4.370645491318176E+05, 2.124684059827104E+05],
      [2461395.5, 5.171382655319856E+05, 5.926524029808584E+04, -7.995025272649332E+04],
      [2461405.5, 2.951716927756273E+04, 4.639384050711035E+05, -2.485586601501184E+05],
      [2461415.5, -5.042937789511692E+05, 1.515431387548060E+05, -3.291234198658738E+04],
      [2461485.5, 4.987086060793986E+05, -1.641963237756474E+05, 4.006133247785729E+04],
      [2462385.5, 2.381289315620695E+05, 4.052836988936456E+05, -2.381665573438387E+05],
      [2463285.5, -4.252911727525056E+05, 2.914601364823515E+05, -1.120844430287414E+05],
      [2464185.5, -3.720924301588365E+05, -3.133733991949935E+05, 2.035898671894620E+05]] },
  iapetus: { periodDays: 79.330183, poleRaDeg: 288.7, poleDecDeg: 78.9,
    swing: { tiltDeg: 7.6, nodeDeg: null, nodeDegPerDay: -360 / 3130.302 / 365.25 },
    e: 0.028, periEpochDeg: null, periDegPerDay: 360 / 1662.9 / 365.25, rows: [
      [2461385.5, -2.188935937514571E+06, -2.706072268766211E+06, 1.061447508455266E+06],
      [2461395.5, 3.922380149741746E+05, -3.473488847426252E+06, 7.194464342845113E+05],
      [2461405.5, 2.723322692050100E+06, -2.187369687258411E+06, -4.411229527347407E+04],
      [2461415.5, 3.338170154122119E+06, 4.595023468702075E+05, -7.759364880809790E+05],
      [2461485.5, 2.830582832141630E+06, -2.037991352573808E+06, -1.001647440333941E+05],
      [2462385.5, -3.341357124490697E+05, 3.453938125265371E+06, -7.208782861792390E+05],
      [2463285.5, -2.930093781611732E+06, -1.925265998512032E+06, 1.029012059598838E+06],
      [2464185.5, 3.179572988255877E+06, -1.367860976512419E+06, -3.331075967984974E+05]] },
  /* Uranus's moons: Horizons centre 500@799.
     JPL's sats/elem table leaves R.A. and Dec. blank for all five, so each pole is worked out from the Horizons rows
     themselves, as for Triton below: the direction square to the plane through the six rows used in the fit (our own
     arithmetic; the rows of Ariel, Umbriel, Titania and Oberon lie within 0.02 degrees of their planes), pointing
     the way the moon really travels. Periods are from NASA's Uranian satellite fact sheet.
     Miranda's orbit is tipped 4.4 degrees to the others and swings round every 17.787 years (both from sats/elem:
     i and Pnode), so it has a swing: its pole is that of the steady plane it swings about, Uranus's equator, taken
     as the plane worked out for Titania; the crossing point on the epoch date (nodeDeg) is the one that brings the
     six fitted rows closest to the tipped plane, found by this file. */
  miranda: { periodDays: 1.413479, poleRaDeg: 77.31, poleDecDeg: 15.14, swing: { tiltDeg: 4.4, nodeDeg: null, nodeDegPerDay: -360 / 17.787 / 365.25 }, rows: [
      [2461385.5, -4.068848582155597E+04, -5.217475435504646E+03, -1.233488705847773E+05],
      [2461395.5, -8.943637672106700E+04, 1.386817487394614E+04, -9.324020416284252E+04],
      [2461405.5, -1.188478253834089E+05, 2.989282793550783E+04, -4.295239528414955E+04],
      [2461415.5, -1.225143301899262E+05, 3.935874847275121E+04, 1.667782396694300E+04],
      [2461485.5, 1.180897061288212E+05, -4.048861613120983E+04, -3.610039164004752E+04],
      [2462385.5, 2.163431356296708E+04, 3.714731772014442E+03, 1.278281783613033E+05],
      [2463285.5, -1.275272644291237E+05, 2.526895062640283E+04, -5.189712451860069E+02],
      [2464185.5, 1.915528509334884E+04, -1.589943767232490E+04, -1.272967491167621E+05]] },
  ariel: { periodDays: 2.520379, poleRaDeg: 77.33, poleDecDeg: 15.18, rows: [
      [2461385.5, -1.676660441124683E+05, 2.446424114036101E+04, -8.791357183395201E+04],
      [2461395.5, -1.476576387738308E+05, 1.564585997016911E+04, -1.199384696972503E+05],
      [2461405.5, -1.216756392782906E+05, 6.218548658615524E+03, -1.469369364978699E+05],
      [2461415.5, -9.057744562136450E+04, -3.498102968093466E+03, -1.679574833455716E+05],
      [2461485.5, 1.480920428926593E+05, -4.771316671942305E+04, -1.104977883794226E+05],
      [2462385.5, 6.545220974236464E+04, -3.863299985900474E+04, -1.750717700597987E+05],
      [2463285.5, -3.761457413869032E+04, -1.764866575123360E+04, -1.862708149767967E+05],
      [2464185.5, -1.291125714610132E+05, 8.797960960263808E+03, -1.402254290445526E+05]] },
  umbriel: { periodDays: 4.144176, poleRaDeg: 77.39, poleDecDeg: 15.18, rows: [
      [2461385.5, -3.964579587295031E+04, 4.442498683330497E+04, 2.582129299849849E+05],
      [2461395.5, 1.683889820712364E+05, -6.394516493082276E+04, -1.969719699931311E+05],
      [2461405.5, -2.464644037659744E+05, 6.395864202645334E+04, 7.454922632085533E+04],
      [2461415.5, 2.539773952234563E+05, -4.629970945273028E+04, 6.460536706904312E+04],
      [2461485.5, 1.610116735983252E+05, -5.750169813619097E+03, 2.111617035293835E+05],
      [2462385.5, 2.560794659645930E+05, -6.123681748914484E+04, -3.984788859553344E+04],
      [2463285.5, 8.097820255572358E+04, -5.223038863895644E+04, -2.490170918504150E+05],
      [2464185.5, -1.798684323631296E+05, 1.175603271548259E+04, -1.966790255077562E+05]] },
  titania: { periodDays: 8.705867, poleRaDeg: 77.31, poleDecDeg: 15.14, rows: [
      [2461385.5, -3.418792039212199E+05, 1.096307068032517E+05, 2.489603528832621E+05],
      [2461395.5, 1.309014572349327E+03, 6.007275098975489E+04, 4.325712522471742E+05],
      [2461405.5, 3.436289801801028E+05, -3.812143116146170E+04, 2.662565880125092E+05],
      [2461415.5, 4.070114867842386E+05, -1.053452916193362E+05, -1.160109308553457E+05],
      [2461485.5, 3.620195779661241E+05, -1.094346240697306E+05, -2.159778861481348E+05],
      [2462385.5, -4.179276117062788E+05, 7.774327366565311E+04, -9.869453290393828E+04],
      [2463285.5, 2.409193524639502E+05, -1.997558291542955E+03, 3.638311860570099E+05],
      [2464185.5, 6.856873073148799E+04, -7.413579529107755E+04, -4.241548869761975E+05]] },
  oberon: { periodDays: 13.463234, poleRaDeg: 77.39, poleDecDeg: 15.0, rows: [
      [2461385.5, -4.319538019043476E+05, 3.862857426187079E+04, -3.904380564194600E+05],
      [2461395.5, 3.922180041720274E+05, -1.432397493920462E+05, -4.065432554771287E+05],
      [2461405.5, 3.940117213341932E+05, -2.480662047918056E+04, 4.295293979777652E+05],
      [2461415.5, -4.295552853944600E+05, 1.460000436069623E+05, 3.687091726282719E+05],
      [2461485.5, 2.218007859335753E+05, 2.816265575543800E+04, 5.382122906128993E+05],
      [2462385.5, -2.983743897979558E+05, 1.337683822844040E+05, 4.834763024640050E+05],
      [2463285.5, -5.694902003760515E+05, 1.278544039625058E+05, 2.572101859677714E+04],
      [2464185.5, -3.662340911268761E+05, 1.529029040001155E+04, -4.542513823520716E+05]] },
  /* Neptune's moons: Horizons centre 500@899.
     Triton goes round backwards (retrograde). JPL's sats/elem table leaves its R.A. and Dec. blank, so the pole here
     is worked out from the Horizons rows themselves: the direction square to the plane through the six rows used in
     the fit (our own arithmetic; the rows lie within 1 degree of that plane), pointing the way that makes Triton's
     real, backwards motion a positive degPerDay. The period is from NASA's Neptunian satellite fact sheet (sats/elem prints 5.8792 days). */
  triton: { periodDays: 5.876854, poleRaDeg: 125.09, poleDecDeg: -21.0, rows: [
      [2461385.5, 2.555998933070491E+05, -3.314318003492254E+04, -2.438149693681896E+05],
      [2461395.5, 7.553671276174155E+04, 2.866256389229691E+05, 1.948461945970673E+05],
      [2461405.5, -3.008006753467808E+05, -1.386982803549243E+05, 1.270103595103521E+05],
      [2461415.5, 1.046701972931085E+05, -2.036629547712049E+05, -2.710180484808751E+05],
      [2461485.5, 2.382932391939813E+05, -6.187355045817924E+04, -2.554714800821701E+05],
      [2462385.5, 4.294712537638763E+03, -2.629137039729379E+05, -2.382086081299887E+05],
      [2463285.5, -2.305115873784830E+05, -2.670893345541753E+05, -3.739181950778593E+04],
      [2464185.5, -2.897881539646169E+05, -6.929239018749374E+04, 1.925218600368494E+05]] },
  /* Pluto's moons: Horizons centre 500@999.
     Charon: JPL's sats/elem table leaves its R.A. and Dec. blank (its elements are given against Pluto's equator), so
     the pole here is worked out from the Horizons rows themselves, as for Triton: the direction square to the plane
     through the six rows used in the fit (our own arithmetic; the rows lie within 0.001 degrees of that plane). It
     comes out within 0.1 degrees of Pluto's own pole of rotation on NASA's Pluto fact sheet (R.A. 132.99, Dec. -6.16),
     as it should: Charon goes round above Pluto's equator. The period is from sats/elem. */
  charon: { periodDays: 6.387222, poleRaDeg: 133.01, poleDecDeg: -6.24, rows: [
      [2461385.5, 1.431706186547248E+04, 1.232360869760982E+04, -5.199224037850844E+03],
      [2461395.5, -1.374350074628408E+04, -7.653218285827703E+03, 1.168849061291964E+04],
      [2461405.5, 1.085621138561602E+04, 1.684888729618719E+03, -1.622524775322250E+04],
      [2461415.5, -6.162018151961696E+03, 4.548452219706081E+03, 1.803675138790677E+04],
      [2461485.5, -9.249207411460759E+03, 7.085966220691753E+02, 1.726164437283953E+04],
      [2462385.5, -1.382335111255186E+04, -7.905328419208246E+03, 1.142363177951676E+04],
      [2463285.5, -1.374707410967604E+04, -1.385988849966796E+04, 1.742360087682268E+03],
      [2464185.5, -9.046611832545601E+03, -1.515230999729256E+04, -8.525007297339547E+03]] },
};

function wrap(d) { d = d % 360; return d < 0 ? d + 360 : d; }
function near(d) { d = wrap(d); return d > 180 ? d - 360 : d; }   /* -180..180 */

/* The steady ("mean") angle round the orbit that a Horizons row stands for, in degrees. */
function meanAngle(m, row) {
  var pl = E.moonPlane(m, row[0] - EPOCH);
  var u = Math.atan2(row[1] * pl.e2[0] + row[2] * pl.e2[1] + row[3] * pl.e2[2],
                     row[1] * pl.e1[0] + row[2] * pl.e1[1] + row[3] * pl.e1[2]) / RAD;
  if (m.e === undefined) { return u; }
  var peri = periAt(m, row[0]);
  var v = (u - peri) * RAD;
  var Ecc = 2 * Math.atan2(Math.sqrt(1 - m.e) * Math.sin(v / 2), Math.sqrt(1 + m.e) * Math.cos(v / 2));
  return peri + (Ecc - m.e * Math.sin(Ecc)) / RAD;
}

/* Where the closest point of a stretched orbit is on a date: worked forward from J2000 (periJ2000Deg), or, where the
   closest point moves too fast for that to be safe (Mimas) or the orbit has a swing, from the epoch (periEpochDeg). */
function periAt(m, jd) {
  if (m.periEpochDeg !== undefined) { return m.periEpochDeg + m.periDegPerDay * (jd - EPOCH); }
  return m.periJ2000Deg + m.periDegPerDay * (jd - 2451545.0);
}

/* For a stretched orbit with periEpochDeg: null, the closest point on the epoch date that makes the fitted rows lie
   closest to a steady rate. */
function findPeri(m) {
  var best = null, bestRss = Infinity, p;
  for (p = 0; p < 360; p += 0.5) {
    m.periEpochDeg = p;
    var f = fitLine(m);
    if (f.rss < bestRss) { bestRss = f.rss; best = p; }
  }
  m.periEpochDeg = best;
}

/* For a swinging orbit: the crossing point on the epoch date that brings the fitted rows closest to the tipped plane. */
function findNode(m) {
  var rows = m.rows.filter(function (r) { return HELD_OUT.indexOf(r[0]) < 0; }), best = null, bestSum = Infinity, n, i;
  for (n = 0; n < 360; n += 0.1) {
    m.swing.nodeDeg = n;
    var sum = 0;
    for (i = 0; i < rows.length; i++) {
      var pl = E.moonPlane(m, rows[i][0] - EPOCH), a = pl.e1, b = pl.e2;
      var pole = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      var off = rows[i][1] * pole[0] + rows[i][2] * pole[1] + rows[i][3] * pole[2];
      sum += off * off;
    }
    if (sum < bestSum) { bestSum = sum; best = n; }
  }
  m.swing.nodeDeg = Math.round(best * 10) / 10;
  m.swing.offDeg = Math.asin(Math.sqrt(bestSum / rows.length) / Math.sqrt(rows[0][1] * rows[0][1] + rows[0][2] * rows[0][2] + rows[0][3] * rows[0][3])) / RAD;
}

function fit(m) {
  if (m.swing && m.swing.nodeDeg === null) { findNode(m); }
  if (m.e !== undefined && m.periEpochDeg === null) { findPeri(m); }
  return fitLine(m);
}

function fitLine(m) {
  var rows = m.rows.filter(function (r) { return HELD_OUT.indexOf(r[0]) < 0; })
    .sort(function (a, b) { return a[0] - b[0]; });
  var rate = 360 / m.periodDays, t = [], u = [], i;
  /* unwrap: each new date is predicted from the rate so far, then the rate is tightened */
  for (i = 0; i < rows.length; i++) {
    var days = rows[i][0] - EPOCH, obs = meanAngle(m, rows[i]);
    if (!i) { t.push(days); u.push(obs); continue; }
    var guess = u[0] + rate * (days - t[0]);
    u.push(guess + near(obs - guess)); t.push(days);
    rate = (u[i] - u[0]) / (t[i] - t[0]);
  }
  /* least-squares line through the unwrapped angles */
  var n = t.length, st = 0, su = 0, stt = 0, stu = 0;
  for (i = 0; i < n; i++) { st += t[i]; su += u[i]; stt += t[i] * t[i]; stu += t[i] * u[i]; }
  var slope = (n * stu - st * su) / (n * stt - st * st);
  var icpt = (su - slope * st) / n, rss = 0;
  for (i = 0; i < n; i++) { rss += Math.pow(u[i] - icpt - slope * t[i], 2); }
  return { angleDeg: wrap(icpt), degPerDay: slope, rss: rss };
}

function check(m, f, jd) {
  var row = m.rows.filter(function (r) { return r[0] === jd; })[0];
  var seen = Math.atan2(row[2], row[1]) / RAD;
  var id = 'fit';
  E.reset();
  E.register(planet());
  var o = { epochJd: EPOCH, angleDeg: f.angleDeg, degPerDay: f.degPerDay, poleRaDeg: m.poleRaDeg, poleDecDeg: m.poleDecDeg };
  if (m.swing) { o.swing = { tiltDeg: m.swing.tiltDeg, nodeDeg: m.swing.nodeDeg, nodeDegPerDay: m.swing.nodeDegPerDay }; }
  if (m.e !== undefined) { o.e = m.e; o.periDeg = wrap(periAt(m, EPOCH)); o.periDegPerDay = m.periDegPerDay; }
  var b = planet(); b.id = id; b.type = 'moon'; b.parent = 'p'; b.sunDistanceKm = null; b.orbitKm = 1000; b.orbit = o;
  if (!E.register(b)) { throw new Error('fit rejected'); }
  var p = E.offsetKm(id, jd);
  return near(Math.atan2(p.y, p.x) / RAD - seen);
}

function planet() {
  var f = { value: null, unit: null, text: 'x' };
  return { id: 'p', name: 'P', type: 'planet', parent: null, sunDistanceKm: 1, orbitKm: null, solidSurface: true,
    facts: { diameter: f, gravity: f, day: f, year: f, temperature: f, moons: f, looksLike: f, missions: f },
    look: { base: '#000000', shade: '#000000', features: [] }, atmosphere: { summary: 'x', layers: [] },
    descent: { startKm: 1, endKm: 0, endLabel: 'x' }, sources: ['https://ssd.jpl.nasa.gov/horizons/'] };
}

Object.keys(MOONS).forEach(function (id) {
  var m = MOONS[id], f = fit(m);
  var line = 'orbit: { epochJd: ' + EPOCH + ', angleDeg: ' + f.angleDeg.toFixed(2) + ', degPerDay: ' + f.degPerDay.toFixed(6) +
    ', poleRaDeg: ' + m.poleRaDeg + ', poleDecDeg: ' + m.poleDecDeg;
  if (m.e !== undefined) {
    line += ', e: ' + m.e + ', periDeg: ' + wrap(periAt(m, EPOCH)).toFixed(2) +
      ', periDegPerDay: ' + m.periDegPerDay.toFixed(6);
  }
  if (m.swing) {
    line += ', swing: { tiltDeg: ' + m.swing.tiltDeg + ', nodeDeg: ' + m.swing.nodeDeg + ', nodeDegPerDay: ' + m.swing.nodeDegPerDay.toFixed(6) + ' }';
  }
  console.log(id + ':  ' + line + ' }' + (m.swing ? '   (fitted rows ' + m.swing.offDeg.toFixed(2) + ' deg from the tipped plane)' : ''));
  console.log('    period ' + (360 / f.degPerDay).toFixed(6) + ' days (JPL: ' + m.periodDays + '); off by ' +
    HELD_OUT.map(function (jd) { return check(m, f, jd).toFixed(2) + ' deg at JD ' + jd; }).join(', '));
});
