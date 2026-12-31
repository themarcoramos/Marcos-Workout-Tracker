/* Nutrition guides you can follow on the nutrition page. Add one here and it shows up as a choice.
   Written for this app from each source's targets, not copied from it.
     big      the days that get extra food: { label, groups (muscles whose workouts turn it on), boost (0.15 = 15% more calories) }
     build    calories for the "Build muscle" goal, as a share of maintenance (1.1 when left out)
     lose     the same for "Lose fat" (0.85 when left out)
     plus     or a set number of calories above maintenance for that goal
     protein  grams per kg of body weight: [ building or maintaining, losing fat ] ([ 1.8, 2 ] when left out)
     water    ounces a day; { m, f } when it depends on sex
     around   what to eat around a workout: [ when, what, note ]
     tips     short reminders
     changed  where the app differs from the source, and why
     why      the heading over that list, when there's no book behind it
   DIET_FOR, further down, says which guide goes with which program when the choice is "Match my program". */
window.DIETS = [
    {
        id: "ultimateppl", n: "Ultimate PPL", by: "Based on Jeff Nippard's push pull legs program",
        big: null, build: 1.125, protein: [2, 2.2], water: { m: 104, f: 72 },
        around: [
            ["Before", "A normal meal 1 to 3 hours ahead", "Include some protein and carbs. These workouts run 60 to 90 minutes, so don't go in empty."],
            ["After", "20–40 g protein", "At your next meal is fine."]
        ],
        tips: [
            "Eating a little above maintenance gives you the best results and recovery on this program.",
            "To lose fat instead, start with food before adding cardio.",
            "Cardio: up to four easy or moderate 30-minute sessions a week. Keep hard intervals to one or two.",
            "Gains are slow once you're experienced: roughly a quarter to half a pound of muscle a month, and about half that for women."
        ],
        changed: [
            ["Calories", "The book suggests eating 10 to 20% above maintenance, and 10 to 15% if you're experienced. For Build muscle, this uses 12.5%."],
            ["Protein", "The book gives 0.8 to 1 gram per pound. This uses about 0.9, or 1 if you're losing fat. At higher body weights it goes by a leaner weight, so it doesn't overshoot."],
            ["Meals and water", "The book doesn't cover meal timing or water, so those parts follow general guidelines."]
        ]
    },
    {
        id: "marco", n: "Made for Marco", by: "Put together for your 12-week program",
        big: null, build: 1.1, protein: [2, 2.2], water: { m: 104, f: 72 }, why: "Where these numbers come from",
        around: [
            ["Before", "A normal meal 1 to 3 hours ahead", "Include some protein and carbs. Heavy squats, hinges and hip thrusts go badly on an empty stomach."],
            ["After", "20–40 g protein", "At your next meal is fine. On walk and jog days, have some carbs with it too."]
        ],
        tips: [
            "Glutes, biceps and forearms grow best with a little extra food. Build muscle adds 10%, which is plenty when you're not new to lifting.",
            "Want to lose some fat first? Go slowly. Your lifts will still climb, just not as fast.",
            "Eat more of your carbs around your two glute days and your walk and jogs. Your total for the day matters most.",
            "If you use steps for your activity, your jogs are already in them. If you describe your day, count your lifting days as workouts and leave the jogs out."
        ],
        changed: [
            ["Calories", "Your program says to eat a little above maintenance. For Build muscle, this adds 10%, the same as the Upper Lower guide, which is also built on heavy lifts."],
            ["Protein", "Your program says 0.7 to 1 gram per pound. This uses about 0.9, or 1 if you're losing fat. At higher body weights it goes by a leaner weight, so it doesn't overshoot."],
            ["Meals, carbs and water", "These follow general sports nutrition guidelines."]
        ]
    },
    {
        id: "fitmodel", n: "Fit Model Program", by: "Put together for the 12-week program",
        big: null, build: 1.05, lose: 1, protein: [2, 2], water: { m: 104, f: 72 }, why: "Where these numbers come from",
        around: [
            ["Before", "A normal meal 1 to 3 hours ahead", "Include carbs and some protein. Don't lift or do cardio on an empty stomach."],
            ["After", "20–40 g protein with some carbs", "At your next meal is fine."]
        ],
        tips: [
            "For a body recomp, pick Same weight: build muscle, lose fat. Your shape changes while the scale mostly stays put.",
            "Ready to grow? Build muscle adds only 5%, so it stays slow and steady.",
            "This guide never cuts your calories. Your body needs enough food to stay healthy, keep your cycle regular and fill your glutes back out.",
            "Don't cut out carbs or fat. Carbs fuel your lifting and running, and fat helps your hormones.",
            "Period missing or changing? Eat more, ease off the training and see your doctor. A sports dietitian can help a lot after a show."
        ],
        changed: [
            ["Calories", "Kept at about what you burn, or 5% more if you pick Build muscle. If you pick Lose fat slowly, the app keeps you at what you burn instead."],
            ["Protein", "About 0.9 grams per pound, in line with research on physique athletes recovering after a show."],
            ["Water", "The app's usual amount. Drink more on hot days and when you run."]
        ]
    },
    {
        id: "purebb", n: "Pure Bodybuilding", by: "Based on Jeff Nippard's Pure Bodybuilding nutrition booklet",
        big: null, build: 1.1, lose: 0.9, protein: [1.9, 2.2], water: { m: 104, f: 72 },
        around: [
            ["Before", "A normal meal 1 to 3 hours ahead", "Include some protein and carbs."],
            ["After", "20–40 g protein", "At your next meal is fine."]
        ],
        tips: [
            "Go by your average weight for the week, not one morning on the scale.",
            "Calories and protein matter most. Carbs and fat can move around, as long as neither gets very low.",
            "Eat 3 to 5 real meals instead of picking all day, and keep them about the same from day to day.",
            "Put lean protein and vegetables in each meal. They fill you up.",
            "Not gaining? Eat more calorie-dense foods, like rice, nuts and olive oil. Gaining too fast? Swap some out for lighter ones.",
            "Skip crash diets. Losing fast costs you muscle and strength, and the weight tends to come back."
        ],
        changed: [
            ["Calories", "The booklet says 5 to 15% above what you burn to build, and 5 to 15% below to lose fat. This uses 10% for both. The other guides here go 15% below."],
            ["What you burn", "The booklet multiplies your weight by 14 to 18. The app uses a formula with your age, height and activity, then lets you replace it with your real number once you've logged enough."],
            ["Protein", "The booklet gives 0.7 to 1 gram per pound, or 0.8 to 1.2 while losing fat. This uses about 0.85, or 1 while losing fat. At higher body weights it goes by a leaner weight, so it doesn't overshoot."],
            ["Meals and water", "The booklet doesn't cover food around a workout or water, so those parts follow general guidelines."],
            ["The app it recommends", "Left out. The author is a part owner of it."]
        ]
    },
    {
        id: "minmax", n: "The Min-Max Program", by: "Based on Jeff Nippard's low-volume program",
        big: null, protein: [1.8, 2.2], water: { m: 104, f: 72 },
        around: [
            ["Before", "A normal meal 1 to 3 hours ahead", "Include some protein and carbs."],
            ["After", "20–40 g protein", "At your next meal is fine."]
        ],
        tips: [
            "This program is made for eating less than you burn, but it works at any goal.",
            "While losing fat, aim to keep your strength. Holding your weights steady is a win.",
            "Cut food before you add cardio. If you do cardio, keep it to 20 to 30 easy minutes, 3 to 6 times a week.",
            "Keep hard cardio to twice a week at most, so it doesn't eat into your lifting."
        ],
        changed: [["The numbers", "The book gives cardio advice but no calorie, protein or water targets. These come from the app's own formula, with about 1 gram of protein per pound while losing fat to help you keep muscle."]]
    },
    {
        id: "men10", n: "10 Week Men's Program", by: "Based on JPG Coaching and Fit With Bren's program",
        big: null, plus: 225, protein: [1.8, 1.8], water: { m: 104, f: 72 },
        around: [
            ["1 to 2 hours before", "Protein and about 20% of your day's carbs", "Rice, potatoes and pasta are good choices."],
            ["After", "Protein and another 20% of your carbs", "No need to rush."]
        ],
        tips: [
            "New to this? Start with 3 to 6 meals a day, each with lean protein, plus 2 or 3 servings of fruit and vegetables.",
            "Next, log your food and get within 5 grams of your protein and 50 calories of your target.",
            "Once that's easy, split your protein evenly across your meals, 2 to 5 hours apart, and time your carbs around training.",
            "Not sure which goal to pick? Lose fat if you have a fair amount to lose. Stay the same if you're new and neither lean nor muscular. Build if you're already lean.",
            "Easy cardio for 1 to 2 hours a week, or 6,000 to 10,000 steps a day, is good for your heart at any goal.",
            "You don't need supplements for this program."
        ],
        changed: [
            ["Calories", "For Build muscle, the program says 150 to 300 above maintenance, so this adds 225. Its calculator uses 500 up or down instead. For Lose fat, the app takes off 15%."],
            ["Protein", "The program's calculator is set to 0.8 grams per pound for losing fat, and 1.5 for everything else. This uses about 0.8 for every goal, since 1.5 is more than most people can use."],
            ["Water", "The program doesn't give a target, so this follows general guidelines."]
        ]
    },
    {
        id: "upperlower", n: "Upper Lower", by: "Based on Jeff Nippard's upper lower programs, 4 or 6 days",
        big: null, build: 1.1, protein: [2, 2.2], water: { m: 104, f: 72 },
        around: [
            ["Before", "A normal meal 1 to 3 hours ahead", "Include some protein and carbs. Heavy squats and deadlifts go badly on an empty stomach."],
            ["After", "20–40 g protein", "At your next meal is fine."]
        ],
        tips: [
            "Eating slightly above maintenance gives you the best progress and recovery on this program.",
            "You can still make progress at maintenance or while losing fat. It's just slower.",
            "To lose fat, start with food before adding cardio.",
            "Cardio: 1 to 4 easy sessions a week, 20 to 30 minutes each. Hard intervals once or twice a week at most.",
            "Expect about a quarter to half a pound of muscle a month if you're experienced, and about half that for women."
        ],
        changed: [
            ["Calories", "The program says a slight surplus without giving a number. For Build muscle, this adds 10%."],
            ["Protein", "The program gives 0.8 to 1 gram per pound. This uses about 0.9, or 1 if you're losing fat. At higher body weights it goes by a leaner weight, so it doesn't overshoot."],
            ["Meals and water", "The program doesn't cover meal timing or water, so those parts follow general guidelines."]
        ]
    },
    {
        id: "powerbuilding", n: "Powerbuilding 3.0", by: "Based on Jeff Nippard's 10-week strength program",
        big: null, build: 1.15, protein: [2, 2.2], water: { m: 104, f: 72 },
        around: [
            ["Before", "A normal meal 1 to 3 hours ahead", "Include some protein and carbs. Heavy singles go badly on an empty stomach."],
            ["After", "20–40 g protein", "At your next meal is fine."]
        ],
        tips: [
            "Finish losing fat before you start this one if you can. Eating less than you burn holds your strength back.",
            "Staying at maintenance works too. Your lifts will still go up, just not as fast.",
            "Losing fat anyway? Do it with food first, and keep your protein high so you can hold on to muscle.",
            "Go easy on cardio: 1 to 4 easy sessions of 20 to 30 minutes a week. Hard intervals once or twice at most.",
            "In your first year or two of lifting, half a pound to a pound of muscle a month is a good pace. After that it's a quarter to half a pound. It's about half that for women.",
            "Check your progress every 4 to 6 weeks with a photo and a waist measurement. Lifts going up while your waist stays put is a good sign."
        ],
        changed: [
            ["Calories", "The program says to eat at maintenance or, ideally, 20 to 25% above it. Ultimate PPL says 10 to 20%, and a bigger surplus mostly adds fat once you're experienced. For Build muscle, this uses 15%."],
            ["Protein", "The program gives 0.8 to 1 gram per pound. This uses about 0.9, or 1 if you're losing fat. At higher body weights it goes by a leaner weight, so it doesn't overshoot."],
            ["Meals and water", "The program doesn't cover meal timing or water, so those parts follow general guidelines."]
        ]
    },
    {
        id: "cbumchest", n: "Thicc and Joocy Chest", by: "Based on Chris Bumstead's chest program",
        big: { label: "Chest day", groups: ["Chest"], boost: 0.15 }, water: 128,
        around: [
            ["60 to 90 min before", "30–40 g protein, 40–50 g carbs", "Easy-to-digest carbs like white rice, rice cakes or cereal. Keep fat and fiber low so you don't feel full."],
            ["During", "Water", "If you'll train for more than an hour, add some quick carbs, like a sports drink."],
            ["After", "30–40 g protein, 40–50 g carbs", "A normal meal with lean protein. If you're not hungry yet, have a shake first and eat later."]
        ],
        tips: ["Eat every 3 to 4 hours if that suits you.", "Plan and prep meals ahead, whichever way you track.", "Whole foods first. Protein powder is for convenience."],
        changed: [
            ["Water", "The book says 1 to 1.5 gallons a day. This uses 1 gallon, already more than most people need. Spread it out, and drink less if it feels forced."],
            ["Salt", "The book is relaxed about salt. US guidelines say to stay under 2,300 mg of sodium a day, though people who sweat a lot may need more."],
            ["Meal timing", "The book treats the hours around your workout as key. Research puts your protein for the whole day first, so use the timing as a guide, not a deadline."],
            ["Extra calories", "The 15% bump on chest day is the book's idea, not a proven number. If your weight climbs faster than you want, use Regular day."],
            ["Supplements", "Left out. Most of the book's list is from brands the author is involved with. Ask a doctor or pharmacist before adding any."]
        ]
    },
    {
        id: "everyday", n: "Everyday", by: "General guidelines, with no extra food on training days",
        big: null, water: { m: 104, f: 72 },
        around: [
            ["Before", "A normal meal 1 to 3 hours ahead", "Include some protein and carbs."],
            ["After", "20–40 g protein", "At your next meal is fine."]
        ],
        tips: ["Spread protein over 3 to 5 meals.", "Fill about half your plate with vegetables and fruit.", "Keep added sugar low, and sodium under 2,300 mg a day."],
        changed: []
    }
];
/* "Match my program": which guide goes with each program, by the program's id. Programs with no food advice of their own get the
   closest one (true): same author and goal, or heavy lifting for strength. Anything not listed gets Everyday. */
window.DIET_FOR = [
    [/^ppl$/, "ultimateppl"], [/^marco$/, "marco"], [/^fitmodel$/, "fitmodel"], [/^pure2$/, "purebb"], [/^minmax$/, "minmax"], [/^men10$/, "men10"], [/^ul\d/, "upperlower"], [/^pb35$/, "powerbuilding"], [/^cbumchest$/, "cbumchest"],
    [/^(?:bts|jefffav|fund|ml\d)/, "purebb", true], [/^ess/, "ultimateppl", true], [/^(?:dangreen|sbs)/, "powerbuilding", true]
];
// Shown on the nutrition page with every guide: [ heading, [ [ name, details ], ... ], closing note ]
window.DIET_MORE = [
    ["If you'd rather not count", [
        ["Weigh in a few times a week", "Compare this week's average with last week's. That tells you if you're eating the right amount."],
        ["Adjust by feel", "Moving the wrong way for 2 or 3 weeks? Make your portions a little bigger or smaller."],
        ["Keep it regular", "3 to 5 meals at about the same times, with lean protein and vegetables in each."],
        ["Read labels anyway", "Knowing roughly what's in your usual foods is most of the benefit."]
    ], "You can also turn on Protein and water only in Change my targets."],
    ["Supplements", [
        ["Creatine monohydrate", "5 grams a day, at any time. It has the best evidence for strength and muscle. The scale may go up a little at first, and that's water."],
        ["Protein powder", "Only if you can't reach your protein with food."],
        ["Caffeine", "Optional: 150 to 250 mg, 30 to 60 minutes before you train. Most adults should stay under 400 mg a day, counting coffee. Skip it late in the day so you can sleep."],
        ["Multivitamin", "Optional. It won't help your training if you already eat well."],
        ["Skip these", "Test boosters, fat burners and BCAAs. The evidence for them is weak."]
    ], "You don't need any of these. Doses are from the Pure Bodybuilding booklet, and the caffeine limit is from the FDA. If you have kidney disease, high blood pressure or a heart condition, take medicine, or are pregnant, ask your doctor first."]
];
