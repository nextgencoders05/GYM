// Example prescriptions for the local training simulator. Time and rest are in minutes and seconds.
const mayo = 'https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/';
const nhs = 'https://www.nhs.uk/live-well/exercise/';
const refs = {
  basics: 'https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/weight-training/art-20045842',
  home: nhs + 'strength-exercises/',
  seated: nhs + 'sitting-exercises/',
  leg: mayo + 'leg-press/vid-20084684',
  chest: mayo + 'chest-press/vid-20084687',
  lat: mayo + 'lat-pull-down/vid-20084683',
  row: mayo + 'seated-row/vid-20084688',
  extension: mayo + 'knee-extension/vid-20084686',
  cable: mayo + 'biceps-curl/vid-20084690',
  curl: mayo + 'biceps-curl/vid-20084675',
  bar: mayo + 'biceps-curl/vid-20084678',
  smith: 'https://content.johnsonfit.com/inc/uploaded_media/e787c4a0e8978793f6a3a7355c612e19/owners_guide/60300df68b96257c8b516027fb3e24b3.pdf',
  bike: 'https://www.hss.edu/health-library/move-better/set-up-exercise-bike',
  walk: 'https://www.nhs.uk/live-well/exercise/walking-for-health/',
  treadmill: 'https://nihan.care/push-content/uploads/documents/NCH-Tip-sheet-Mobility_english.pdf'
};
export const sources = [{
  title: 'Strength training technique · Mayo Clinic',
  url: refs.basics
}, {
  title: 'Strength exercises at home · NHS',
  url: refs.home
}, {
  title: 'Seated mobility exercises · NHS',
  url: refs.seated
}, {
  title: 'Exercise bike fit · Hospital for Special Surgery',
  url: refs.bike
}, {
  title: 'Smith machine safety stops · Matrix owner guide',
  url: refs.smith
}, {
  title: 'Strength training video collection · Mayo Clinic',
  url: 'https://www.mayoclinic.org/health/strength-training/MY00033'
}];
const strength = {
  sets: 1,
  reps: '8',
  rest: 60,
  minutes: 3,
  difficulty: 'Beginner'
};
const cardio = {
  sets: 1,
  reps: '5 min',
  rest: 60,
  minutes: 5,
  difficulty: 'Beginner'
};
const light = 'Use a light setting that allows smooth, comfortable repetitions.';
export const exercises = [{
  ...strength,
  name: 'Seated leg press',
  machine: 'Leg press machine',
  muscle: 'Quads & glutes',
  resistance: light,
  setup: 'Adjust the seat so your whole foot meets the platform and your back stays supported.',
  posture: 'Keep heels down and knees in line with your feet.',
  steps: ['Place your feet about shoulder-width apart.', 'Press the platform away and leave a soft bend in your knees.', 'Bend slowly to your comfortable starting angle.'],
  mistake: 'Rolling the pelvis up as the knees come closer.',
  safety: 'Use a shorter range if your hips start lifting.',
  alternative: 'Assisted squat',
  source: refs.leg
}, {
  ...strength,
  name: 'Lat pulldown',
  machine: 'Lat pulldown machine',
  muscle: 'Lats & upper back',
  resistance: light,
  setup: 'Fit the thigh pad snugly and take a comfortable grip a little wider than your shoulders.',
  posture: 'Sit tall with your chest lifted and both feet steady.',
  steps: ['Start with arms extended overhead.', 'Bring elbows down beside your ribs, moving the bar toward your upper chest.', 'Let the bar rise under control.'],
  mistake: 'Swinging back to get the bar lower.',
  safety: 'Keep the bar in front of your face throughout.',
  alternative: 'Seated row',
  source: refs.lat
}, {
  ...strength,
  name: 'Machine chest press',
  machine: 'Chest press machine',
  muscle: 'Chest & triceps',
  resistance: light,
  setup: 'Set the seat height so the handles are just below your shoulders.',
  posture: 'Rest your back against the pad with wrists in line with forearms.',
  steps: ['Grip the handles with feet flat.', 'Push forward without snapping your elbows straight.', 'Bring the handles back smoothly until your upper arms reach your sides.'],
  mistake: 'Arching the lower back to push harder.',
  safety: 'Choose a starting position that leaves your shoulders comfortable.',
  alternative: 'Wall push-up',
  source: refs.chest
}, {
  ...strength,
  name: 'Cable curl',
  machine: 'Cable machine',
  muscle: 'Biceps',
  resistance: light,
  setup: 'Attach a curl handle to the low pulley and check that the clip has closed.',
  posture: 'Stand balanced with wrists straight and elbows beside your waist.',
  steps: ['Face the pulley and hold the handle palms up.', 'Bend your elbows while your upper arms stay still.', 'Lower slowly, leaving the stack under control.'],
  mistake: 'Leaning backward to pull a heavier load.',
  safety: 'Keep fingers clear of the weight stack and pulley.',
  alternative: 'Dumbbell curl',
  source: refs.cable
}, {
  ...strength,
  name: 'Smith machine squat',
  machine: 'Smith machine',
  muscle: 'Quads & glutes',
  difficulty: 'Intermediate',
  resistance: 'Try the unloaded bar with a trainer first. Its starting weight varies by machine.',
  setup: 'Ask gym staff to fit both catches at equal height and demonstrate locking this model before your first set.',
  posture: 'Support the bar on your upper back, keep feet planted and knees aligned with toes.',
  steps: ['With the catches set, stand tall and release the bar as demonstrated.', 'Bend knees and hips to the depth practised with your trainer.', 'Stand smoothly, engage both hooks and confirm the bar is secure before stepping away.'],
  mistake: 'Starting a set without testing the catch positions.',
  safety: 'Choose a supported bodyweight squat if the bar or locking mechanism is unfamiliar.',
  alternative: 'Assisted squat',
  source: refs.smith
}, {
  ...cardio,
  name: 'Treadmill walk',
  machine: 'Treadmill',
  muscle: 'Legs & cardiovascular endurance',
  resistance: 'Start level at a gentle walking pace.',
  setup: 'Find Stop, attach the safety clip to your clothing and follow the machine’s starting instructions.',
  posture: 'Face forward and walk near the centre of the belt.',
  steps: ['Start at the lowest comfortable speed.', 'Take short, even steps and settle into a pace that allows conversation.', 'Slow down gradually, stop the belt and then step off.'],
  mistake: 'Trying to step off a moving belt.',
  safety: 'Ask staff for a demonstration if you are unsure how to start or stop this model.',
  alternative: 'Easy walk',
  source: refs.treadmill
}, {
  ...strength,
  name: 'Dumbbell curl',
  machine: 'Dumbbells',
  muscle: 'Biceps',
  resistance: 'Choose a light dumbbell you can lower without swinging.',
  setup: 'Clear the area around your feet and pick up a manageable weight.',
  posture: 'Stand tall with your elbow close to your ribs and your palm forward.',
  steps: ['Begin with one arm lowered.', 'Bend your elbow to lift the dumbbell.', 'Lower slowly, then switch sides after the set.'],
  mistake: 'Flicking the wrist upward.',
  safety: 'Keep control as you set the dumbbell down.',
  alternative: 'Cable curl',
  source: refs.curl
}, {
  ...strength,
  name: 'Barbell curl',
  machine: 'Barbells',
  muscle: 'Biceps',
  difficulty: 'Intermediate',
  resistance: 'Try a light training bar first. Switch to light dumbbells if needed.',
  setup: 'Choose a clear space and a bar you can comfortably hold with both hands.',
  posture: 'Use an underhand grip with a tall torso, level shoulders and relaxed knees.',
  steps: ['Rest the bar in front of your thighs with your arms lowered.', 'Bend the elbows, keeping them beside the body.', 'Bring the bar back down without swinging.'],
  mistake: 'Thrusting the hips forward to start the lift.',
  safety: 'Keep wrists aligned with forearms.',
  alternative: 'Dumbbell curl',
  source: refs.bar
}, {
  ...strength,
  name: 'Rack-supported squat',
  machine: 'Squat rack',
  muscle: 'Quads & glutes',
  resistance: 'Bodyweight with light hand support.',
  setup: 'Use a fixed upright of an unoccupied, securely anchored rack. Leave the bar in place.',
  posture: 'Face the upright with feet about hip-width apart and heels down.',
  steps: ['Hold the fixed support for balance.', 'Bend hips and knees together to a comfortable depth.', 'Press through your feet to return to standing.'],
  mistake: 'Pulling up with the arms on every repetition.',
  safety: 'Keep fingers clear of adjustable hooks and attachments.',
  alternative: 'Assisted squat',
  source: refs.home
}, {
  ...strength,
  name: 'Seated leg extension',
  machine: 'Leg extension machine',
  muscle: 'Quadriceps',
  resistance: light,
  setup: 'Align the machine pivot with the side of your knee. Place the roller on the lower shin.',
  posture: 'Keep your back supported and the backs of the thighs on the seat.',
  steps: ['Sit with knees bent and hold the side handles.', 'Lift your shins until your knees are nearly straight.', 'Lower slowly to the starting position.'],
  mistake: 'Kicking the pad up with momentum.',
  safety: 'Stop if you feel knee pain.',
  alternative: 'Assisted squat',
  source: refs.extension
}, {
  ...strength,
  name: 'Seated row',
  machine: 'Seated rowing machine',
  muscle: 'Upper back & lats',
  resistance: light,
  setup: 'Choose a seat position where you can reach the handle with slightly bent knees.',
  posture: 'Sit upright with shoulders relaxed and wrists straight.',
  steps: ['Start with your arms forward and feet braced.', 'Draw the handle toward your waist, keeping elbows close.', 'Extend the arms slowly to start again.'],
  mistake: 'Rocking the trunk backward on each pull.',
  safety: 'Only reach forward as far as you can maintain a comfortable back position.',
  alternative: 'Lat pulldown',
  source: refs.row
}, {
  ...cardio,
  name: 'Easy bike ride',
  machine: 'Exercise bike',
  muscle: 'Legs & cardiovascular endurance',
  resistance: 'Choose low resistance and a pace that allows conversation.',
  setup: 'Adjust the seat until the knee stays slightly bent at the bottom of a pedal stroke.',
  posture: 'Keep shoulders loose, hands light and hips steady on the saddle.',
  steps: ['Place feet securely on the pedals.', 'Pedal smoothly at an easy pace.', 'Ease the pace and wait for the pedals to stop before getting off.'],
  mistake: 'Setting the seat so high that the hips rock.',
  safety: 'Ask staff how the flywheel and brake work on this bike.',
  alternative: 'Easy walk',
  source: refs.bike
}, {
  ...cardio,
  name: 'Easy walk',
  machine: 'No equipment',
  muscle: 'Legs & cardiovascular endurance',
  resistance: 'Comfortable pace on level ground.',
  setup: 'Choose a clear route and secure, comfortable footwear.',
  posture: 'Look ahead, relax your shoulders and let your arms swing naturally.',
  steps: ['Start slowly.', 'Walk with short, comfortable strides.', 'Ease back to your starting pace near the end.'],
  mistake: 'Rushing the first minute.',
  safety: 'Take a break whenever needed.',
  alternative: 'Seated march',
  source: refs.walk
}, {
  ...strength,
  name: 'Wall push-up',
  machine: 'Wall',
  muscle: 'Chest & triceps',
  reps: '5',
  resistance: 'Bodyweight. Stand closer to the wall to make it easier.',
  setup: 'Choose a clear, solid wall and a surface with good grip underfoot.',
  posture: 'Place hands at chest level and keep head, hips and heels aligned.',
  steps: ['Set hands just wider than your shoulders.', 'Bend your elbows to bring your chest toward the wall.', 'Push gently back to the starting position.'],
  mistake: 'Reaching the head forward ahead of the chest.',
  safety: 'Use a smaller range if the full movement feels uncomfortable.',
  alternative: 'Machine chest press',
  source: refs.home
}, {
  ...strength,
  name: 'Assisted squat',
  machine: 'Chair',
  muscle: 'Quads & glutes',
  reps: '5',
  resistance: 'Bodyweight with support.',
  setup: 'Use the back of a heavy, steady chair on a non-slip surface.',
  posture: 'Keep feet flat and roughly hip-width apart.',
  steps: ['Face the chair and hold its back lightly.', 'Bend your knees and hips a little as if starting to sit.', 'Stand up again at a controlled pace.'],
  mistake: 'Placing so much weight on the chair that it tips.',
  safety: 'Choose a small bend initially and keep the chair stationary.',
  alternative: 'Rack-supported squat',
  source: refs.home
}, {
  ...cardio,
  name: 'Seated march',
  machine: 'Chair',
  muscle: 'Hip flexors & thighs',
  minutes: 2,
  reps: '5 each side',
  resistance: 'Bodyweight.',
  setup: 'Use a firm chair without wheels. Place both feet flat on the floor.',
  posture: 'Sit tall and hold the sides of the chair for support.',
  steps: ['Raise one bent knee a comfortable distance.', 'Lower that foot gently.', 'Repeat with the other leg at an even pace.'],
  mistake: 'Leaning back to lift the leg higher.',
  safety: 'Start with a small lift.',
  alternative: 'Easy walk',
  source: refs.seated
}, {
  ...strength,
  name: 'Seated ankle mobility',
  machine: 'Chair',
  muscle: 'Ankles & lower legs',
  minutes: 2,
  reps: '5 each side',
  resistance: 'No added resistance.',
  setup: 'Choose a stable chair with room to extend a leg in front of you.',
  posture: 'Sit upright with shoulders relaxed and one foot on the floor.',
  steps: ['Lift the other foot, extending the leg comfortably.', 'Point your toes away, then draw them gently toward you.', 'Repeat and change sides.'],
  mistake: 'Forcing the foot farther than it moves comfortably.',
  safety: 'Use a gentle, pain-free range.',
  alternative: 'Seated march',
  source: refs.seated
}];
