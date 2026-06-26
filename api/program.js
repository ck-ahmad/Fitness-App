// Static reference content for the 16-week endomorph PPL program.
// Ported as-is from the original single-file app.

const WEEK_DAYS = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];
const ABS_DAYS = ["Mon", "Wed"];
const RUN_DAYS = ["Mon", "Thu", "Sat"];

const TRAIN = {
  Sat: {
    tag: "Push A", title: "Push A — Chest · Shoulders · Triceps", sub: "Compound strength · 8 exercises",
    note: "Push A is compound-dominant and bilaterally loaded. Add weight when you hit the top rep range for 2 sessions in a row.",
    muscles: ["Lower & mid chest", "Upper chest", "Lateral delt", "Long-head tricep", "Lateral/medial tricep", "Core stability"],
    exercises: [
      { n: "Barbell Flat Bench Press", sets: 4, reps: "6–8", target: "Lower & mid chest", cue: "Retract scapula, arch slightly, bar touches lower chest. Explosive push, 3-sec descent." },
      { n: "Incline Barbell Press (30°)", sets: 4, reps: "8–10", target: "Upper chest + ant delt", cue: "30° only. Control the negative, full stretch at bottom." },
      { n: "Weighted Dips", sets: 3, reps: "8–10", target: "Lower chest + long-head tri", cue: "Lean torso 20–30° forward. Lower until elbows hit 90°." },
      { n: "Dumbbell Lateral Raises", sets: 4, reps: "12–15", target: "Lateral delt (width)", cue: "Lead with elbows. Stop at shoulder height. No swinging." },
      { n: "Overhead Barbell Press (standing)", sets: 4, reps: "8–10", target: "All 3 delt heads + upper trap", cue: "Squeeze glutes & core, press to lockout." },
      { n: "Cable Tricep Rope Pushdown", sets: 3, reps: "12–15", target: "Lateral & medial tricep head", cue: "Spread rope wide, elbows pinned to ribs, 1-sec squeeze." },
      { n: "Overhead DB Tricep Extension", sets: 3, reps: "12", target: "Long-head tricep", cue: "Full stretch overhead. 3-sec eccentric." },
      { n: "Push-up Burnout", sets: 2, reps: "Max", target: "Full pec flush + tricep endurance", cue: "Track count. Go to total failure." },
    ],
  },
  Sun: {
    tag: "Pull A", title: "Pull A — Back · Rear Delt · Biceps", sub: "Compound thickness · 8 exercises",
    note: "Pull A builds width and thickness through bilateral compound lifts.",
    muscles: ["Lat width", "Mid-back thickness", "Lower lats", "Rear delt", "Bicep brachii peak", "Upper trap"],
    exercises: [
      { n: "Romanian Deadlift", sets: 4, reps: "6–8", target: "Hamstrings + glutes + lower lat pull", cue: "Hinge at hips, bar drags down shins. Squeeze glutes at lockout." },
      { n: "Wide-Grip Lat Pulldown", sets: 4, reps: "8–10", target: "Lat width (V-taper)", cue: "Pull to upper chest, lean back 10–15°." },
      { n: "Barbell Bent-Over Row (overhand)", sets: 4, reps: "8–10", target: "Mid-back thickness + rear delt", cue: "45° torso, bar to lower chest, elbows flare 45°." },
      { n: "Cable Face Pull", sets: 3, reps: "15", target: "Rear delt + external rotators", cue: "Rope at head height, pull to nose, flare elbows wide. Hold 2 sec." },
      { n: "Seated Cable Row (close grip)", sets: 3, reps: "10–12", target: "Mid/lower trap + rhomboids", cue: "Pull handle to navel, squeeze shoulder blades, hold 1 sec." },
      { n: "Barbell Curl (strict)", sets: 3, reps: "8–10", target: "Bicep brachii", cue: "Zero body English. Elbows at sides. 3-sec eccentric." },
      { n: "Incline Dumbbell Curl", sets: 3, reps: "12", target: "Long head bicep", cue: "Bench at 45–60°, arms hang behind body." },
      { n: "Single-Arm DB Shrug", sets: 2, reps: "15 ea", target: "Upper trap + levator scapulae", cue: "Shrug straight up to ear — no rolling." },
    ],
  },
  Mon: {
    tag: "Legs A", title: "Legs A + Shoulders A", sub: "Compound power · 8 exercises",
    note: "Legs A is bilateral compound dominant — squat and hip hinge.",
    muscles: ["Quad (bilateral)", "Hamstring + glute", "Glute isolation", "Gastrocnemius", "All delt heads (OHP)", "Upper trap"],
    exercises: [
      { n: "Barbell Back Squat", sets: 4, reps: "6–8", target: "Full quad + glute + core", cue: "Break parallel every rep. Knees track over toes." },
      { n: "Romanian Deadlift", sets: 3, reps: "10", target: "Hamstring + glute (hip hinge)", cue: "Lighter, strict hamstring focus." },
      { n: "Hip Thrust (barbell)", sets: 3, reps: "12", target: "Glute max isolation", cue: "Drive through heels, squeeze glutes 2 sec at top." },
      { n: "Leg Press (high foot)", sets: 3, reps: "12", target: "Hamstring + glute dominant press", cue: "Full ROM — don't lock knees." },
      { n: "Walking Lunges", sets: 3, reps: "10 ea", target: "Quad + glute + hip flexor", cue: "Keep torso upright." },
      { n: "Standing Calf Raise", sets: 4, reps: "15–20", target: "Gastrocnemius", cue: "Full stretch, 1-sec pause, hard squeeze at top." },
      { n: "Overhead Barbell Press (seated)", sets: 4, reps: "8–10", target: "All 3 delt heads + tricep tie-in", cue: "Seated locks out lower body." },
      { n: "Barbell Upright Row", sets: 3, reps: "12", target: "Lateral delt + upper trap + rear delt", cue: "Grip 1.5x shoulder width, elbows high." },
    ],
  },
  Tue: {
    tag: "Push B", title: "Push B — Chest · Shoulders · Triceps", sub: "Angle variation & isolation · 8 exercises",
    note: "Push B hits angles Push A missed — inner chest, front delt, all 3 tricep heads.",
    muscles: ["Inner chest (cable stretch)", "Upper chest (incline DB)", "Front delt", "All 3 tricep heads", "Serratus anterior", "Core anti-rotation"],
    exercises: [
      { n: "Incline Dumbbell Press (45°)", sets: 4, reps: "10–12", target: "Upper chest + front delt", cue: "45° here for more front delt involvement." },
      { n: "Low-to-High Cable Fly", sets: 3, reps: "12–15", target: "Upper inner chest (sweep)", cue: "Cable at ankle height, pull up and across to neck height." },
      { n: "Flat Dumbbell Press", sets: 3, reps: "10–12", target: "Mid chest + tricep compound", cue: "Squeeze dumbbells together at top." },
      { n: "Pec Deck Machine Fly", sets: 3, reps: "15", target: "Inner chest isolation", cue: "Pause 2 sec at peak contraction." },
      { n: "Arnold Press", sets: 3, reps: "10–12", target: "All 3 delt heads", cue: "Start palms facing you, rotate out as you press." },
      { n: "Close-Grip Bench Press", sets: 3, reps: "10", target: "All 3 tricep heads", cue: "Hands shoulder-width, elbows at sides." },
      { n: "Tricep Bench Dips", sets: 3, reps: "12–15", target: "Lateral + medial head", cue: "Add plate on lap when bodyweight gets easy." },
      { n: "Landmine Press", sets: 2, reps: "10 ea", target: "Upper chest + serratus anterior", cue: "One arm, kneeling." },
    ],
  },
  Wed: {
    tag: "Pull B", title: "Pull B — Back · Rear Delt · Biceps", sub: "Unilateral detail & depth · 8 exercises",
    note: "Pull B isolates what Pull A's compounds couldn't reach.",
    muscles: ["Lower lat sweep", "Upper-back density", "Rear delt isolation", "Brachialis (arm thickness)", "Brachioradialis", "Spinal erectors"],
    exercises: [
      { n: "Conventional Deadlift", sets: 4, reps: "5", target: "Full posterior chain + lat activation", cue: "Hip-width stance, bar over mid-foot. Heaviest lift of the week." },
      { n: "Chest-Supported DB Row", sets: 4, reps: "10–12", target: "Mid/upper-back density", cue: "Lie face-down on incline bench. Zero lumbar involvement." },
      { n: "Single-Arm Low Cable Row", sets: 3, reps: "12 ea", target: "Lower lat sweep", cue: "Pull to hip not waist." },
      { n: "Straight-Arm Cable Pulldown", sets: 3, reps: "15", target: "Lower lat isolation", cue: "Arms straight throughout, no bicep involvement." },
      { n: "Bent-Over DB Lateral Raise", sets: 3, reps: "15", target: "Rear delt isolation", cue: "Torso parallel to floor, squeeze rear delt at top." },
      { n: "Hammer Curl", sets: 3, reps: "12", target: "Brachialis", cue: "Neutral grip, no swinging." },
      { n: "Reverse EZ-Bar Curl", sets: 3, reps: "12", target: "Brachioradialis + forearm extensors", cue: "Overhand grip on EZ bar." },
      { n: "Rack Pull (from knee height)", sets: 2, reps: "6", target: "Trap + upper erector + lat lockout", cue: "Deadlift from pins at knee height." },
    ],
  },
  Thu: {
    tag: "Legs B", title: "Legs B + Shoulders B", sub: "Isolation & unilateral · 8 exercises",
    note: "Legs B isolates what Legs A couldn't.",
    muscles: ["Quad (machine isolate + unilateral)", "Hamstring isolation", "Soleus", "Rear delt isolation", "Lateral delt (cable)", "External rotator cuff"],
    exercises: [
      { n: "Hack Squat Machine", sets: 4, reps: "10", target: "Quad dominant (deep VMO)", cue: "Feet low on platform, full depth." },
      { n: "Bulgarian Split Squat", sets: 3, reps: "10 ea", target: "Quad + glute unilateral", cue: "Rear foot elevated on bench." },
      { n: "Leg Extension Machine", sets: 3, reps: "15", target: "VMO + quad isolation", cue: "Squeeze hard at top 2 sec." },
      { n: "Seated Leg Curl", sets: 3, reps: "12–15", target: "Hamstring isolation", cue: "2-sec pause at peak contraction." },
      { n: "Seated Calf Raise", sets: 4, reps: "20–25", target: "Soleus", cue: "Full stretch at bottom, heavy weight." },
      { n: "Cable Lateral Raise", sets: 4, reps: "15", target: "Lateral delt", cue: "Cable at ankle, single arm." },
      { n: "Bent-Over Cable Rear Delt Fly", sets: 3, reps: "15", target: "Rear delt", cue: "Face cable stack, bent over, single arm." },
      { n: "Face Pull + External Rotation", sets: 3, reps: "15", target: "External rotators + rear delt", cue: "Pull to face, rotate hands outward." },
    ],
  },
  Fri: {
    tag: "Rest", title: "Rest Day — Active Recovery", sub: "Fasted cardio + walk",
    note: "Rest day is programmed stimulus, not skipped recovery.",
    muscles: ["Cardiovascular base", "Aerobic recovery", "Fat oxidation", "ISSB prep"],
    exercises: [
      { n: "Fasted 2km run (base pace)", sets: 1, reps: "AM", target: "Aerobic base + fat oxidation", cue: "Before breakfast. Build to non-stop by Week 4." },
      { n: "30-min brisk walk", sets: 1, reps: "Any time", target: "Active recovery + NEAT", cue: "Minimum 6,000 steps." },
    ],
  },
};

const MEAL_PLAN = [
  { time: "7:30 AM", title: "Breakfast — Hormone + Recovery Stack", macro: "74g P · ~590 kcal", items: ["5 whole eggs, keep yolk", "50g shredded chicken mixed into eggs", "2 whole wheat rotis", "1 cup plain milk", "1 bowl plain yogurt", "½ tsp ghee", "Turmeric + black pepper in eggs", "1 glass fresh lemon water"] },
  { time: "1:00 PM", title: "Lunch — Performance + Zinc Fuel", macro: "44g P · ~670 kcal", items: ["175g chicken thigh (not breast)", "¾ cup brown rice only", "1 bowl lentils (masoor/chana dal)", "Kachumber salad with extra lemon", "1 tsp ghee", "Garlic + ginger in cooking"] },
  { time: "7:30 PM", title: "Dinner — Recovery Protocol (Zero Carbs)", macro: "30g P · ~340 kcal", items: ["100g chicken thigh", "1 boiled egg", "Large bowl spinach", "Pomegranate or watermelon if available", "ZERO roti or rice — absolute rule"] },
];

const SUPPLEMENTS = [
  { name: "Zinc", dose: "30mg with food", why: "Testosterone, semen quality & sperm formation — most critical." },
  { name: "Magnesium", dose: "300–400mg before bed", why: "Reduces SHBG, raises free testosterone, improves deep sleep." },
  { name: "Vitamin D3", dose: "3,000 IU daily", why: "Stored in fat at high BF — supplement + morning sunlight." },
  { name: "Ashwagandha", dose: "300–600mg daily", why: "Reduces cortisol ~30%, raises T ~17%." },
  { name: "Folic acid", dose: "400–800mcg daily", why: "With zinc, raises sperm count up to 74% in studies." },
  { name: "Vitamin C", dose: "500mg daily", why: "Protects sperm from oxidative damage, improves semen volume." },
];

const ISSB = [
  { wk: "1–4", target: "2km without stopping", pace: "7:00 min/km" },
  { wk: "5–8", target: "2km under 14 min", pace: "~7:00 min/km steady" },
  { wk: "9–12", target: "1.6km under 9 min", pace: "5:45 min/km" },
  { wk: "13–16", target: "1.6km under 8 min", pace: "sub-5:00 min/km" },
];

// Fixed per-unit macro tables used to compute log entry macros server-side
const ROTI = { small: { kcal: 71, protein: 2, fat: 1.2, fiber: 1.1 }, medium: { kcal: 104, protein: 3, fat: 1.7, fiber: 1.6 }, large: { kcal: 140, protein: 4, fat: 2.3, fiber: 2.1 } };
const YOGURT = { desi: { kcal: 60, protein: 3.5, fat: 3.3, fiber: 0 }, greek: { kcal: 97, protein: 10, fat: 5, fiber: 0 } };
const MEAT = { chicken: { kcal: 165, protein: 27, fat: 7, fiber: 0 }, beef: { kcal: 217, protein: 26, fat: 12, fiber: 0 } };
const EGG = { kcal: 78, protein: 6, fat: 5.3, fiber: 0 };
const MILK = { kcal: 64 / 250, protein: 8 / 250, fat: 3.5 / 250, fiber: 0 };
const OIL = { pakistani: 1.18, western: 1.0 };

module.exports = { WEEK_DAYS, ABS_DAYS, RUN_DAYS, TRAIN, MEAL_PLAN, SUPPLEMENTS, ISSB, ROTI, YOGURT, MEAT, EGG, MILK, OIL };
