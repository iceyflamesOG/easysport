// Exercise library, starter plans and foods. Plain data, loaded before the app.
// name | muscle | equipment | kind (w weight, bw bodyweight, time seconds) | cue
const LIB = `Bench Press|chest|barbell|w|Shoulder blades pinned, feet flat. Touch mid-chest, press back over the shoulders.
Incline Bench Press|chest|barbell|w|Bench around 30°. Lower to the upper chest, wrists stacked over elbows.
Decline Bench Press|chest|barbell|w|Legs locked in. Lower to the bottom of the chest.
Dumbbell Bench Press|chest|dumbbell|w|Lower until you feel a stretch, press up without clashing the weights.
Incline Dumbbell Press|chest|dumbbell|w|Bench around 30°. Elbows slightly tucked, slow on the way down.
Chest Press Machine|chest|machine|w|Handles level with mid-chest. Keep the back on the pad.
Dumbbell Fly|chest|dumbbell|w|Soft elbows. Open wide, close as if hugging a tree.
Cable Crossover|chest|cable|w|Small step forward. Bring the hands together, hold a beat.
Pec Deck|chest|machine|w|Chest up. Squeeze together, open slowly.
Push-Up|chest|bodyweight|bw|Straight line from head to heels. Chest close to the floor.
Chest Dip|chest|bodyweight|bw|Lean slightly forward. Stop when the upper arms are level.
Pull-Up|back|bodyweight|bw|Start from a full hang. Drive the elbows down.
Chin-Up|back|bodyweight|bw|Palms toward you. Chin over the bar, slow descent.
Lat Pulldown|back|cable|w|Thighs locked. Pull to the upper chest without leaning far back.
Close-Grip Lat Pulldown|back|cable|w|Elbows down and in. Let the lats stretch at the top.
Seated Cable Row|back|cable|w|Sit tall. Pull to the stomach, control the return.
Barbell Row|back|barbell|w|Hinge with a flat back. Row to the lower ribs.
One-Arm Dumbbell Row|back|dumbbell|w|Support one hand. Pull the elbow toward the hip.
T-Bar Row|back|barbell|w|Chest proud. Pull without jerking the torso.
Machine Row|back|machine|w|Chest on the pad. Lead with the elbows.
Deadlift|lower back|barbell|w|Bar over mid-foot, brace, flat back. Push the floor away.
Rack Pull|lower back|barbell|w|Bar just below the knee. Finish with the hips.
Back Extension|lower back|bodyweight|bw|Hinge at the hips, stop when the body is straight.
Shrug|back|dumbbell|w|Straight up, pause, slow down.
Overhead Press|shoulders|barbell|w|Glutes tight. Press straight up, head through at the top.
Dumbbell Shoulder Press|shoulders|dumbbell|w|Start at ear height. Do not arch the lower back.
Arnold Press|shoulders|dumbbell|w|Rotate the palms out as you press.
Shoulder Press Machine|shoulders|machine|w|Seat so the handles start at ear height.
Lateral Raise|shoulders|dumbbell|w|Lead with the elbows to shoulder height. No swing.
Cable Lateral Raise|shoulders|cable|w|Low pulley across the body. Smooth up, slower down.
Front Raise|shoulders|dumbbell|w|Raise to eye level. Keep the ribs down.
Rear Delt Fly|shoulders|dumbbell|w|Hinge forward. Open the arms wide, light weight.
Reverse Pec Deck|shoulders|machine|w|Chest on the pad. Open the arms in an arc.
Face Pull|shoulders|cable|w|Rope to the face, elbows high, hands finish back.
Upright Row|shoulders|barbell|w|Elbows lead, stop at chest height.
Barbell Curl|biceps|barbell|w|Elbows still at the sides. Full stretch at the bottom.
Dumbbell Curl|biceps|dumbbell|w|Turn the palms up as you lift.
Hammer Curl|biceps|dumbbell|w|Palms facing each other. No swing.
Incline Dumbbell Curl|biceps|dumbbell|w|Let the arms hang behind you for the stretch.
Preacher Curl|biceps|machine|w|Upper arms flat on the pad. Do not drop at the bottom.
Cable Curl|biceps|cable|w|Constant tension. Squeeze at the top.
Triceps Pushdown|triceps|cable|w|Elbows pinned. Straighten fully.
Overhead Triceps Extension|triceps|cable|w|Elbows forward. Deep stretch behind the head.
Skull Crusher|triceps|barbell|w|Lower to the forehead, upper arms still.
Close-Grip Bench Press|triceps|barbell|w|Hands shoulder width. Elbows close to the body.
Triceps Dip|triceps|bodyweight|bw|Torso upright. Press to straight arms.
Squat|quads|barbell|w|Brace. Sit between the hips, knees track over the toes.
Front Squat|quads|barbell|w|Elbows high, torso upright.
Hack Squat|quads|machine|w|Back flat on the pad. Control the depth.
Leg Press|quads|machine|w|Lower until the hips want to roll, then press.
Leg Extension|quads|machine|w|Straighten, pause, lower slowly.
Lying Leg Curl|hamstrings|machine|w|Hips down. Curl fully.
Seated Leg Curl|hamstrings|machine|w|Thigh pad tight. Slow return.
Romanian Deadlift|hamstrings|barbell|w|Push the hips back, bar close, feel the hamstrings.
Dumbbell Romanian Deadlift|hamstrings|dumbbell|w|Soft knees, flat back, hips back.
Bulgarian Split Squat|quads|dumbbell|w|Rear foot up. Drop straight down.
Walking Lunge|quads|dumbbell|w|Long steps, tall torso.
Goblet Squat|quads|dumbbell|w|Weight at the chest. Elbows inside the knees.
Standing Calf Raise|calves|machine|w|Full stretch, pause at the top.
Seated Calf Raise|calves|machine|w|Slow, full range.
Adductor Machine|adductors|machine|w|Bring the legs together, slow return.
Hip Thrust|glutes|barbell|w|Upper back on the bench. Finish with level hips.
Glute Bridge|glutes|bodyweight|bw|Feet flat. Squeeze at the top.
Cable Kickback|glutes|cable|w|Small lean. Kick back without arching.
Abductor Machine|abductors|machine|w|Press the knees out, slow return.
Hanging Leg Raise|abs|bodyweight|bw|No swing. Curl the pelvis up.
Cable Crunch|abs|cable|w|Hips still. Bring the elbows toward the knees.
Crunch|abs|bodyweight|bw|Peel the shoulders up, slow down.
Ab Wheel Rollout|abs|bodyweight|bw|Ribs down. Go only as far as the back stays flat.
Russian Twist|obliques|bodyweight|bw|Rotate from the ribs.
Plank|abs|bodyweight|time|Straight line, glutes tight, breathe.
Side Plank|obliques|bodyweight|time|Elbow under the shoulder, hips high.
Wrist Curl|forearms|dumbbell|w|Forearms supported. Full range.
Farmer Carry|forearms|dumbbell|time|Stand tall, short steps.
Sumo Deadlift|glutes|barbell|w|Wide stance, knees out, chest up. Push the floor apart.
Step-Up|quads|dumbbell|w|Whole foot on the box. Stand up without pushing off the back leg.
Bodyweight Squat|quads|bodyweight|bw|Keep your heels down.
Bodyweight Standing Calf Raise|calves|bodyweight|bw|Rise over the ball of the foot, pause, lower slowly.
Seated Knee Extension (No Machine)|quads|bodyweight|bw|Thigh stays on the seat. Straighten slowly, no kick.
Wall Tibialis Raise|shins|bodyweight|bw|Lift the front of both feet.
Seated Toe Raise|shins|bodyweight|bw|Draw toes and forefeet toward the shins.
Single-Leg Toe Raise|shins|bodyweight|bw|Raise the front of the forward foot.
Heel Walk|shins|bodyweight|time|Take short steps on your heels.
Self-Resisted Dorsiflexion|shins|bodyweight|bw|Draw the foot toward your shin.
Wall Push-Up Plus|serratus|bodyweight|bw|Push away to straight arms.
Scapular Push-Up|serratus|bodyweight|bw|Let shoulder blades draw closer slightly.
Forearm Wall Slide|serratus|bodyweight|bw|Slide forearms upward within comfort.
Dumbbell Serratus Punch|serratus|dumbbell|w|Reach the weight toward the ceiling by lifting the shoulder blade.
Cable Serratus Punch|serratus|cable|w|Reach the handle forward from the shoulder blade.
Side-Lying Hip Abduction|abductors|bodyweight|bw|Lift the top leg a short distance.
Standing Hip Abduction|abductors|bodyweight|bw|Move the other leg out to the side.
Cable Hip Abduction|abductors|cable|w|Move the cuff away from the pulley.
Clamshell|abductors|bodyweight|bw|Open the top knee without separating feet.
Side-Lying Hip Adduction|adductors|bodyweight|bw|Raise the bottom leg slightly.
Cable Hip Adduction|adductors|cable|w|Draw it inward toward the midline.
Seated Adductor Squeeze|adductors|bodyweight|time|Press knees gently inward against your hands while breathing.
Cable Pallof Press|obliques|cable|w|Extend arms without twisting.
Suitcase Carry|obliques|dumbbell|time|Walk in short even steps.
Bicycle Crunch|obliques|bodyweight|bw|Turn one shoulder toward the opposite knee as the other leg extends.
Single-Leg Calf Raise|calves|bodyweight|bw|Rise smoothly onto the ball of the foot.
Bent-Knee Calf Raise|calves|bodyweight|bw|Raise both heels.
Reverse Wrist Curl|forearms|dumbbell|w|Lift the backs of your hands.
Reverse Barbell Curl|forearms|barbell|w|Curl the bar toward the chest.
Barbell Shrug|back|barbell|w|Lift shoulders toward ears.
Cable Shrug|back|cable|w|Lift both shoulders evenly.
Bird Dog|lower back|bodyweight|bw|Reach one arm and opposite leg away.
Prone Back Extension|lower back|bodyweight|bw|Float the chest slightly off the floor.
Cable Rear Delt Fly|shoulders|cable|w|Open arms out to the sides.
Prone T Raise|shoulders|bodyweight|bw|Float the arms just off the floor.
Knee Push-Up|chest|bodyweight|bw|Lower the chest between the hands.
Dumbbell Floor Press|chest|dumbbell|w|Pause as upper arms touch the floor.
Chest-Supported Dumbbell Row|back|dumbbell|w|Pull elbows toward the hips.
Single-Arm Cable Row|back|cable|w|Pull one handle to the ribs.
Pike Push-Up|shoulders|bodyweight|bw|Bend elbows and lower the head slightly forward without touching down.
Concentration Curl|biceps|dumbbell|w|Curl one dumbbell toward the shoulder.
Dumbbell Kickback|triceps|dumbbell|w|Straighten the elbow behind you.
Close-Grip Push-Up|triceps|bodyweight|bw|Lower with elbows near the ribs.
Single-Leg Romanian Deadlift|hamstrings|dumbbell|w|Extend the free leg behind as the torso tips forward.
Hamstring Walkout|hamstrings|bodyweight|bw|Walk heels outward in small steps.
Single-Leg Glute Bridge|glutes|bodyweight|bw|Drive the planted heel down to lift the hips.
Reverse Lunge|quads|bodyweight|bw|Bend both knees within a comfortable range.
Dead Bug|abs|bodyweight|bw|Extend opposite arm and leg within control.
Reverse Crunch|abs|bodyweight|bw|Curl the pelvis a little off the floor.`.split('\n').map(l => { const [name, m, eq, kind, cue] = l.split('|'); return { k: name.toLowerCase(), name, m, eq, kind, cue }; });
const LIB_BY = new Map(LIB.map(x => [x.k, x]));
// EasySport's older names for the same exercise: they borrow the cue, and the library shows only the one you already use
const ALIAS = { 'tricep pushdown': 'triceps pushdown', 'cable row': 'seated cable row', 'dips': 'triceps dip', 'bicep curl': 'dumbbell curl',
  'lunge': 'walking lunge', 'dumbbell row': 'one-arm dumbbell row', 'calf raise': 'standing calf raise', 'leg curl': 'lying leg curl' };
// rep-range plans: 3 sets of 8-12, the weight goes up once every set reaches 12
const PLANS = {
  "push / pull / legs": { Push: ["Bench Press", "Incline Dumbbell Press", "Dumbbell Shoulder Press", "Lateral Raise", "Triceps Pushdown"], Pull: ["Lat Pulldown", "Barbell Row", "Seated Cable Row", "Face Pull", "Dumbbell Curl"], Legs: ["Squat", "Romanian Deadlift", "Leg Press", "Seated Leg Curl", "Standing Calf Raise"] },
  "upper / lower": { Upper: ["Bench Press", "Lat Pulldown", "Dumbbell Shoulder Press", "Seated Cable Row", "Triceps Pushdown", "Dumbbell Curl"], Lower: ["Squat", "Romanian Deadlift", "Leg Extension", "Seated Leg Curl", "Standing Calf Raise", "Plank"] },
  "full body": { "Full body": ["Squat", "Bench Press", "Barbell Row", "Dumbbell Shoulder Press", "Lying Leg Curl", "Plank"] }
};
// approximate values per 100 g: name | kcal | protein | carbs | fat
const FOODS = `Chicken breast, cooked|165|31|0|3.6
Chicken thigh, cooked|209|26|0|11
Turkey breast, cooked|135|30|0|1
Minced beef 5%, raw|137|21|0|5
Beef steak, cooked|217|26|0|12
Pork loin, cooked|210|27|0|11
Ham|115|20|1.5|3
Salmon, cooked|206|22|0|12
Tuna in water|116|26|0|1
Cod, cooked|105|23|0|1
Shrimp, cooked|99|24|0|0.3
Egg|143|12.6|0.7|9.5
Egg white|52|11|0.7|0.2
Rice, cooked|130|2.7|28|0.3
Rice, dry|360|7|79|0.6
Pasta, cooked|158|5.8|31|0.9
Pasta, dry|371|13|75|1.5
Potatoes, boiled|87|1.9|20|0.1
Sweet potato, baked|90|2|21|0.2
French fries|312|3.4|41|15
Oats|389|17|66|7
Granola|470|10|64|19
Wholemeal bread|247|13|41|3.4
Baguette|270|9|55|1.5
Croissant|406|8|46|21
Wrap|312|8|52|8
Quinoa, cooked|120|4.4|21|1.9
Couscous, cooked|112|3.8|23|0.2
Lentils, cooked|116|9|20|0.4
Chickpeas, cooked|164|8.9|27|2.6
Kidney beans, cooked|127|8.7|23|0.5
Tofu|120|13|2|7
Broccoli|34|2.8|7|0.4
Green beans|31|1.8|7|0.2
Carrots|41|0.9|10|0.2
Courgette|17|1.2|3.1|0.3
Spinach|23|2.9|3.6|0.4
Bell pepper|31|1|6|0.3
Tomato|18|0.9|3.9|0.2
Cucumber|15|0.7|3.6|0.1
Mixed salad|17|1.3|3|0.2
Mushrooms|22|3.1|3.3|0.3
Avocado|160|2|8.5|15
Banana|89|1.1|23|0.3
Apple|52|0.3|14|0.2
Orange|47|0.9|12|0.1
Berries|50|0.7|12|0.3
Grapes|69|0.7|18|0.2
Skyr|63|11|4|0.2
Greek yogurt 0%|59|10|3.6|0.4
Cottage cheese|98|11|3.4|4.3
Milk, semi-skimmed|46|3.4|4.8|1.6
Mozzarella|280|20|2|21
Gouda|356|25|2|27
Parmesan|400|36|3|28
Whey protein|400|80|8|6
Protein bar|360|32|35|11
Peanut butter|588|25|20|50
Almonds|579|21|22|50
Hummus|240|7|14|17
Olive oil|884|0|0|100
Butter|717|0.9|0.1|81
Honey|304|0.3|82|0
Jam|250|0.4|60|0.1
Dark chocolate|546|5|61|31
Pizza|266|11|33|10
Burger|250|13|24|12
Kebab, with bread|215|12|20|10
Cola|42|0|10.6|0
Orange juice|45|0.7|10|0.2
Beer|43|0.5|3.6|0`.split('\n').map(l => { const [n, k, p, c, f] = l.split('|'); return { n, k: +k, p: +p, c: +c, f: +f }; });
