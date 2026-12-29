/* Ready-made programs. Adding one copies its days into "Your program", where every part can be edited.
   Written for this app, not copied from a published program.
   Each exercise: [name in exercises.js, sets, reps, target RPE, rest seconds]. Leave the numbers off to use the library's. */
window.READY_PROGRAMS = [
    {
        id: "fullbody", n: "Full Body Basics", days: "3 days a week", need: "Gym",
        about: "The simplest place to start. Alternate the three days with a rest day between each.",
        list: [
            ["Full Body A", [["Squat", 3, "5-8", "7-8", 180], ["Bench Press", 3, "5-8", "7-8", 180], ["Cable Seated Row", 3, "8-12", "8", 120], ["DB Lateral Raise", 2, "12-15", "8-9", 60], ["Plank", 3, "30-60 sec", "", 60]]],
            ["Full Body B", [["Barbell RDL", 3, "6-10", "7-8", 180], ["Overhead Press", 3, "5-8", "7-8", 150], ["Lat Pulldown", 3, "8-12", "8", 120], ["Leg Extension", 2, "12-15", "8-9", 90], ["Hammer Curl", 2, "10-15", "8-9", 60]]],
            ["Full Body C", [["Leg Press", 3, "8-12", "8", 150], ["Incline DB Press", 3, "8-12", "8", 120], ["Single-Arm DB Row", 3, "8-12", "8", 90], ["Seated Leg Curl", 2, "10-15", "8-9", 90], ["Triceps Pressdown", 2, "10-15", "8-9", 60]]]
        ]
    },
    {
        id: "upperlower", n: "Upper / Lower", days: "4 days a week", need: "Gym",
        about: "Every muscle twice a week. Try upper, lower, rest, upper, lower.",
        list: [
            ["Upper 1", [["Bench Press", 3, "5-8", "8", 180], ["Barbell Row", 3, "6-10", "8", 150], ["Seated DB Shoulder Press", 3, "8-12", "8", 120], ["Lat Pulldown", 3, "8-12", "8-9", 120], ["Barbell Curl", 2, "10-15", "9", 60], ["Rope Pushdown", 2, "10-15", "9", 60]]],
            ["Lower 1", [["Squat", 3, "5-8", "8", 180], ["DB RDL", 3, "8-12", "8", 150], ["Leg Extension", 3, "10-15", "9", 90], ["Lying Leg Curl", 3, "10-15", "9", 90], ["Standing Calf Raise", 3, "10-15", "9", 60], ["Cable Crunch", 3, "10-15", "8-9", 60]]],
            ["Upper 2", [["Incline DB Press", 3, "8-12", "8", 150], ["Pull-Up", 3, "5-10", "8-9", 150], ["Machine Chest Press", 2, "10-15", "9", 90], ["Cable Seated Row", 3, "8-12", "8-9", 120], ["DB Lateral Raise", 3, "12-20", "9", 60], ["Face Pull", 2, "12-20", "9", 60]]],
            ["Lower 2", [["Deadlift", 2, "4-6", "8", 210], ["Leg Press", 3, "8-12", "8-9", 150], ["Walking Lunge", 2, "10-12", "8", 120], ["Seated Leg Curl", 3, "10-15", "9", 90], ["Seated Calf Raise", 3, "12-20", "9", 60], ["Hanging Knee Raise", 3, "10-15", "8-9", 60]]]
        ]
    },
    {
        id: "strength", n: "Barbell Strength", days: "3 days a week", need: "Barbell and rack",
        about: "Heavy basics and long rests. Alternate A and B, so one week is A, B, A and the next is B, A, B.",
        list: [
            ["Strength A", [["Squat", 5, "5", "8", 210], ["Bench Press", 5, "5", "8", 180], ["Barbell Row", 3, "6-8", "8", 150], ["Plank", 3, "30-60 sec", "", 60]]],
            ["Strength B", [["Deadlift", 3, "5", "8", 240], ["Overhead Press", 5, "5", "8", 180], ["Chin-Up", 3, "5-10", "8-9", 150], ["Hanging Leg Raise", 3, "8-12", "8-9", 60]]]
        ]
    },
    {
        id: "dumbbell", n: "Dumbbells Only", days: "3 days a week", need: "Dumbbells",
        about: "For a home setup or a packed gym. All you need is dumbbells and a bench.",
        list: [
            ["Dumbbell Push", [["DB Bench Press", 3, "8-12", "8-9", 120], ["Seated DB Shoulder Press", 3, "8-12", "8-9", 120], ["DB Flye", 2, "10-15", "9", 90], ["DB Lateral Raise", 3, "12-20", "9", 60], ["DB Skull Crusher", 3, "10-15", "9", 60]]],
            ["Dumbbell Pull", [["Incline Chest-Supported DB Row", 3, "8-12", "8-9", 120], ["Single-Arm DB Row", 3, "8-12", "8-9", 90], ["DB Pullover", 2, "10-15", "9", 90], ["Bent-Over Reverse DB Flye", 3, "12-20", "9", 60], ["Incline DB Curl", 3, "10-15", "9", 60]]],
            ["Dumbbell Legs", [["Goblet Squat", 3, "10-15", "8-9", 120], ["DB RDL", 3, "8-12", "8-9", 120], ["Bulgarian Split Squat", 3, "8-12", "8-9", 120], ["DB Hamstring Curl", 2, "10-15", "9", 60], ["Crunch", 3, "15-25", "8-9", 60]]]
        ]
    },
    {
        id: "noequipment", n: "No Equipment", days: "3 days a week", need: "Just you",
        about: "For hotel rooms, travel and days you can't get to the gym. Get a rep more than last time.",
        list: [
            ["Anywhere A", [["Push-Up", 4, "8-20", "8-9", 90], ["Bodyweight Squat", 4, "15-25", "8-9", 60], ["Glute Bridge", 3, "15-25", "8-9", 60], ["Alternating Superman", 3, "10-15", "", 60], ["Plank", 3, "30-60 sec", "", 60]]],
            ["Anywhere B", [["Bodyweight Reverse Lunge", 4, "10-20", "8-9", 60], ["Decline Push-Up", 3, "8-20", "8-9", 90], ["Bench Dip", 3, "8-20", "8-9", 60], ["Wall Sit", 3, "30-60 sec", "", 60], ["Side Plank", 3, "20-45 sec", "", 45]]],
            ["Anywhere C", [["Burpee", 4, "8-15", "8", 75], ["Close-Grip Push-Up", 3, "8-15", "8-9", 90], ["Squat Jump", 3, "8-15", "8", 75], ["Elbow-to-Knee Crunch", 3, "10-20", "8-9", 45], ["Bear Crawl", 3, "20-40 sec", "", 60]]]
        ]
    },
    {
        id: "express", n: "30-Minute Express", days: "2 or 3 days a week", need: "Gym",
        about: "Four lifts and short rests, for weeks when you're busy.",
        list: [
            ["Express A", [["Leg Press", 3, "8-12", "8-9", 90], ["Machine Chest Press", 3, "8-12", "8-9", 90], ["Cable Seated Row", 3, "8-12", "8-9", 90], ["DB Lateral Raise", 2, "12-20", "9", 45]]],
            ["Express B", [["DB RDL", 3, "8-12", "8-9", 90], ["Machine Shoulder Press", 3, "8-12", "8-9", 90], ["Lat Pulldown", 3, "8-12", "8-9", 90], ["Cable Crunch", 2, "10-15", "9", 45]]]
        ]
    }
];
