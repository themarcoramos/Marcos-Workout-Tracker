/* Nutrition guides you can follow on the nutrition page. Add one here and it shows up as a choice.
   Written for this app from each source's targets, not copied from it.
     big      the days that get extra food: { label, groups (muscles whose workouts turn it on), boost (0.15 = 15% more calories) }
     water    ounces a day; { m, f } when it depends on sex
     around   what to eat around a workout: [ when, what, note ]
     tips     short reminders
     changed  where the app differs from the source, and why */
window.DIETS = [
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
