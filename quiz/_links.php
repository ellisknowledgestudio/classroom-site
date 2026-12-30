<?php
// Short links used in the printed packs: /quiz/<name>/ -> Google Form "make a copy" page.
// If a form is ever replaced, change its ID here. The packs never need re-uploading for it.
$quizForms = [
  'eastern-europe-fr' => '1z_gZC5fyVV4Yb_6IzUNzn3A-XsZTipfzwiQfJvL_2qo',
  'eastern-europe-es' => '1OhVP10epJPuq9EHGXdDXiG8fBRizgQuqlNP4Fs8BbEg',
  'eastern-europe-el' => '1YQd9uBdrqvyjVjFzaKJyNzGg7EGE9pVfjZ6oXyd9TSA',
  'eastern-europe-de' => '1yeSs7Vg2Mot3xxmv8eGO7O-S9dfNPiKtTq7BnLf-61M',
  'solar-system-fr'   => '1goJTeHW3mvFvSbCES4WmWy4AduBOVeA0RWX7iV3B9eo',
  'solar-system-es'   => '1MCxh5HLzHDQGNapU-Junl5W70jMjtv3CYE_OU49HI9Q',
  'solar-system-el'   => '1cSunBpnp08VBnJzDV2FsB1ySr3uYLFRE_7wJtp7YuTQ',
  'solar-system-de'   => '12-RO2ob208LllWNtHlAVsMw2GB0zqYw69K38UqAlRwQ',
];

function sendToQuiz($name) {
  global $quizForms;
  // Temporary redirect, so browsers don't remember an old form.
  header('Cache-Control: no-store');
  header('X-Robots-Tag: noindex');
  header('Location: https://docs.google.com/forms/d/' . $quizForms[$name] . '/copy', true, 302);
  exit;
}
