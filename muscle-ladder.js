/* 13 of the 20 programs in chapter 15 of Jeff Nippard's book, The Muscle Ladder: every schedule in its short version,
   plus the longer version where nothing else in the app is like it. The number in each id is the program's number in the book.
   Sets, reps, effort, rest, warm-up sets, swaps and last-set techniques follow the book. The form cues are written for this app.
   The book gives one week to repeat. The app lays it out as 8.
   See plans.js for what a finished program looks like. Never reorder a day once someone has logged with it. */
(function () {
    "use strict";
    // short name: [ exercise, cue ]. The ones without a cue are only used as swaps.
    var MOVES = {
        lp: ["Leg Press", "Feet about shoulder width, toes out a little. Go as deep as you can with your lower back flat on the pad."],
        hs: ["Hack Squat", "Set the safety stops. Go deep, and keep your back against the pad."],
        sq: ["Squat", "Brace before every rep. Sit down between your hips and keep your knees in line with your toes. Set the safeties."],
        fs: ["Front Squat"], bl: ["Barbell Lunge"],
        lu: ["DB Lunge", "Reps are for each leg. Push through your front foot and stay tall."],
        gs: ["Goblet Squat", "Dumbbell under your chin. Sit straight down and let your knees travel forward."],
        le: ["Leg Extension", "Seat back far enough to feel a stretch at the bottom. Lower it slowly."],
        tb: ["Chest-Supported T-Bar Row", "Let your shoulder blades spread at the bottom, then drive your elbows back."],
        pr: ["Pendlay Row"],
        br: ["Barbell Row", "Hinge over and hold that angle. Pull to your stomach."],
        dr: ["Single-Arm DB Row", "One hand and knee on a bench. Reach forward at the bottom, then pull up and back. Reps are for each arm."],
        cr: ["Cable Seated Row", "Reach forward for the stretch, then pull to your stomach without leaning back."],
        pd: ["Lat Pulldown", "Full stretch at the top. Drive your elbows down to your sides."],
        pu: ["Pull-Up", "Use a band or the assist machine if you need it to reach the reps. Start each rep from a full hang."],
        cu: ["Chin-Up"],
        lo: ["Cable Lat Pullover", "Lean forward a little with nearly straight arms. Sweep the bar down to your thighs."],
        dlo: ["DB Lat Pullover"],
        pi: ["1-Arm Lat Pull-In", "Go lighter here. Bring your elbow in to your side. Reps are for each arm."],
        rd: ["Barbell RDL", "Push your hips back with the bar close to your legs. Stop when your hips stop moving."],
        dd: ["DB RDL"], ht: ["Barbell Hip Thrust"],
        dl: ["Deadlift", "Pull the slack out of the bar first. Keep your back flat, and end the set if it starts to round."],
        gh: ["Glute-Ham Raise", "Hips straight, and lower yourself slowly. Too hard? Swap it for a lying leg curl."],
        bx: ["45° Hyperextension", "Bend at your hips, not your back. Hold a weight on your chest once it gets easy."],
        ll: ["Lying Leg Curl"], nc: ["Nordic Ham Curl"],
        lc: ["Seated Leg Curl", "Lean forward a little for more stretch. Don't let the weight snap back up."],
        gm: ["Good Morning", "Start light. Soft knees, flat back, and push your hips straight back."],
        mc: ["Machine Chest Press", "Handles level with the middle of your chest. Shoulder blades back and down."],
        bp: ["Bench Press", "Shoulder blades pinched, feet planted. Touch your chest on every rep. Use a spotter or safeties."],
        db: ["DB Bench Press", "Lower until you feel a stretch across your chest, then press up and slightly in."],
        ip: ["Incline DB Press", "Bench at about 30 to 45 degrees. Lower the dumbbells to the sides of your upper chest."],
        im: ["Incline Machine Press"], ib: ["Incline Barbell Bench Press"], di: ["Dip"], pp: ["Push-Up"], df: ["DB Flye"],
        pk: ["Pec Deck", "Open wide for the stretch, then squeeze your elbows toward each other."],
        cf: ["Mid Cable Fly", "Pulleys at chest height hit your mid chest. Set them low to hit your upper chest, or high for your lower chest."],
        lr: ["DB Lateral Raise", "Raise the weights out wide, up to shoulder height. No swinging."],
        cl: ["Cable Lateral Raise", "Pulley low. Raise your arm out to the side, up to shoulder height. Reps are for each arm."],
        ml: ["Machine Lateral Raise"],
        op: ["Overhead Press", "Squeeze your glutes. Press up and slightly back, so the bar ends over your head."],
        ds: ["Seated DB Shoulder Press", "Bring the dumbbells down to about ear height. Keep your back on the pad."],
        dt: ["Standing DB Shoulder Press"], bu: ["Barbell Upright Row"],
        uc: ["Cable Upright Row", "Rope on a low pulley. Lift your elbows out and up, and stop at shoulder height."],
        rp: ["Reverse Pec Deck", "Sweep your hands out wide. Don't squeeze your shoulder blades hard."],
        fp: ["Face Pull", "Pull the rope to your forehead with your elbows out wide."],
        rc: ["Reverse Cable Flye"], dh: ["DB Shrug"], th: ["Trap Bar Shrug"],
        sh: ["Barbell Shrug", "Lean forward slightly and shrug up toward your ears."],
        ez: ["EZ-Bar Curl", "Elbows by your sides. Lower it all the way."],
        bc: ["Barbell Curl"], ic: ["Incline DB Curl"],
        dc: ["DB Curl", "Turn your palms up as you curl. Lower slowly."],
        pc: ["EZ-Bar Preacher Curl", "Upper arms flat on the pad. Get a full stretch at the bottom of each rep."],
        by: ["Bayesian Curl", "Face away from a low pulley with your arm a little behind you. Reps are for each arm."],
        hc: ["Hammer Curl", "Palms facing each other the whole way."],
        cc: ["Cable Curl", "Elbows still. The cable keeps the tension on, so go smooth."],
        sk: ["Skull Crusher", "EZ-bar. Lower it just behind your head and keep your elbows in."],
        dk: ["DB Skull Crusher"],
        oe: ["Overhead Cable Triceps Extension", "Back to the cable, hands behind your head. Only your elbows move."],
        tp: ["Triceps Pressdown", "Elbows pinned to your sides. Lock out at the bottom."],
        tk: ["Single-Arm Cable Kickback", "Lean over with your upper arm still. Straighten your arm behind you and pause. Reps are for each arm."],
        st: ["Standing Calf Raise", "Pause in the stretch at the bottom, then go all the way up."],
        se: ["Seated Calf Raise", "Pause in the stretch at the bottom, then go all the way up."],
        cp: ["Leg Press Toe Press"],
        cx: ["Cable Crunch", "Curl your ribs toward your hips. Don't just bow forward."],
        ps: ["Plate-Weighted Decline Sit-Up", "Hold the plate on your chest. Lower until your back is flat on the bench, then curl up."],
        hl: ["Hanging Leg Raise"], bk: ["Hanging Knee Raise"], pl: ["Plank"],
        rl: ["Roman Chair Leg Raise", "Finish each rep by tipping your hips up. Bend your knees if straight legs are too hard."],
        ca: ["Cable Hip Abduction", "Ankle strap on a low pulley. Move your leg straight out to the side. Reps are for each leg."],
        ma: ["Machine Hip Abduction"], wa: ["Standing Plate Abduction"]
    };
    /* Each exercise: short name, warm-up sets, sets, reps, RPE on the early sets / the last set, rest, two swaps, last-set technique.
       "a:" and "b:" mark the first and second superset. Rest is in minutes unless it ends in s.
       P = partial reps, D = drop set, M = myo-reps, C = cheat reps. */
    var BOOK = {
        1: { "Full body 1": "lp 2-3 2 6-8 7/8 3-4 sq lu;tb 1-2 3 8-10 7-8/9 2-3 pr dr;rd 1-2 3 6-8 7/8 2-3 dd ht;ip 1-2 3 12-15 7-8/9 2-3 im ib;pd 1-2 3 10-12 7-8/9 2-3 pu cu;a:ez 0-1 2 6-8 7-8/10 0-1 bc dc;a:sk 0-1 2 10-12 7-8/10 0-1 dk oe",
             "Full body 2": "mc 2-3 3 6-8 7/8 2-3 bp db;lp 1-2 3 6-8 7/8 3-4 fs lu;pd 1-2 3 6-10 7-8/9 2-3 pu cu;lc 1-2 3 10-12 7-8/9 2-3 ll nc;cl 0-1 2 12-15 9/10 1-2 ml lr;a:st 0-1 3 10-12 9/10 0-1 se cp;a:cx 0-1 3 12-15 9/10 0-1 ps hl" },
        2: { "Full body 1": "a:lp 2-3 3 6-8 7/8 30-60s fs lu;a:lr 0-1 3 8-10 7-8/10 30-60s cl ml;pd 1-2 3 8-10 7-8/10 1-2 pu cu;rd 2-3 2 8-10 7/8 2-3 dd ht;b:mc 1-2 3 6-8 7-8/10 1-2 bp db;b:st 0-1 3 6-8 7-8/10 1-2 se cp",
             "Full body 2": "lc 2 3 12-15 8/9 1-2 ll nc;hs 3-4 3 6-8 7/8 3-4 lp lu;ip 1-2 3 8-10 7-8/9 2-3 im ib;tb 2-3 3 8-10 8-9/10 2-3 pr dr;a:ez 0-1 2 6-8 7-8/10 0-1 bc dc;a:sk 0-1 2 10-12 7-8/10 0-1 dk oe;cx 1 3 10-12 9/10 1-2 ps hl" },
        4: { "Full body 1": "sq 2-3 3 3-5 7/8 3-4 lp lu;tb 2-3 3 8-10 7-8/9 2-3 dr cr;gh 1-2 3 8-10 7/8 2-3 bx ll;lr 0-1 2 12-15 9/10 1-2 cl ml P;pk 0-1 2 15-20 9/10 1-2 df pp D;pc 0-1 3 12-15 9/10 1-2 ez dc",
             "Full body 2": "bp 2-3 3 3-5 7-8/9 3-4 mc db;lp 2-3 3 6-8 7/8 3-4 fs lu;pu 1-2 3 8-10 7-8/9 2-3 pd cu;sk 0-1 3 12-15 9/10 1-2 dk oe;rp 0-1 3 15-20 9/10 1-2 fp rc;se 0-1 3 10-12 9/10 1-2 st cp",
             "Full body 3": "dl 2-3 3 3-5 6/7 3-5 rd ht;ip 2-3 3 8-10 7-8/9 2-3 im ib;lc 1-2 2 10-12 9/10 1-2 ll nc P;pd 1-2 3 10-12 7-8/9 2-3 pu cu;le 1-2 2 10-12 9/10 1-2 gs lu P;ps 0-1 3 8-10 9/10 1-2 cx pl" },
        5: { "Full body 1": "hs 2-3 3 6-8 7/8 2-3 lp lu;tb 2-3 2 8-10 9/10 2-3 dr cr P;a:gh 1-2 2 8-10 7/8 30s bx ll;a:lr 0-1 2 12-15 9/10 30s cl ml;b:pk 0-1 2 15-20 9/10 30s df pp;b:pc 0-1 2 12-15 9/10 30s ez dc",
             "Full body 2": "mc 2-3 2 6-8 9/10 2-3 bp db D;lp 2-3 3 6-8 7/8 2-3 fs lu;a:pu 1-2 3 8-10 7-8/9 30s pd cu;a:se 0-1 3 10-12 9/10 30s st cp;b:rp 0-1 3 15-20 9/10 30s fp rc;b:sk 0-1 3 12-15 9/10 30s dk oe",
             "Full body 3": "rd 2-3 3 8-10 7/8 2-3 dd ht;ip 2-3 2 8-10 9/10 2-3 im ib P;a:lc 1-2 3 10-12 9/10 30s ll nc;a:pd 1-2 3 10-12 7-8/9 30s pu cu;b:le 1-2 3 10-12 9/10 30s gs lu;b:ps 0-1 3 8-10 9/10 30s cx pl" },
        8: { "Upper 1": "mc 2-3 2 6-8 7-8/10 2-3 bp db M;dr 2-3 3 8-10 7-8/9 1-2 pr br;a:lr 0-1 3 12-15 9/10 30s cl ml;a:pd 1-2 3 8-10 7-8/9 30s pu cu;pk 0-1 3 15-20 9/10 1-2 df pp;b:pc 0-1 3 12-15 9/10 30s ez dc;b:sk 0-1 3 12-15 9/10 30s dk oe",
             "Lower 1": "rd 2-3 3 8-10 7/8 2-3 dd ht;lp 2-3 2 6-8 7-8/10 2-3 lu fs D;gh 1-2 2 8-10 7/8 1-2 bx ll;a:se 0-1 3 10-12 9/10 30s st cp;a:cx 0-1 3 10-20 9/10 30s ps hl",
             "Upper 2": "pd 1-2 2 10-12 7-8/10 2-3 pu cu P;ip 2-3 3 8-10 7-8/9 3-4 dt ds;tb 1-2 2 10-12 7-8/10 2-3 dr br P;rp 0-1 3 10-12 9/10 1-2 fp rc;a:tp 0-1 3 10-12 9/10 30s tk sk;a:cc 0-1 3 10-12 9/10 30s ic pc",
             "Lower 2": "hs 2-3 3 6-8 7/8 2-3 lp lu;bx 1-2 2 8-10 7-8/9 2-3 gm gh;le 1-2 2 10-12 9/10 1-2 gs lu P;lc 1-2 2 10-12 9/10 1-2 ll nc P;a:st 0-1 3 12-15 9/10 30s se cp;a:rl 0-1 3 10-20 9/10 30s hl bk" },
        10: { "Full body 1": "bp 2-3 3 3-5 7-8/9 3-4 mc db;lp 2-3 3 6-8 7/8 3-4 fs lu;br 2-3 3 8-10 7-8/9 2-3 pr dr;lr 0-1 2 12-15 9/10 1-2 cl ml P;a:pc 0-1 3 12-15 9/10 30s ez dc;a:se 0-1 3 10-12 9/10 30s st cp",
             "Full body 2": "dl 2-3 3 3-5 6/7 3-5 rd ht;pu 1-2 3 8-10 7-8/9 2-3 pd cu;gh 1-2 3 8-10 7/8 2-3 bx ll;pk 0-1 2 15-20 9/10 1-2 df pp D;sk 0-1 3 12-15 9/10 1-2 dk oe;cx 0-1 3 10-12 9/10 1-2 ps hl",
             "Full body 3": "op 2-3 3 6-8 7-8/9 3-4 dt ds;bx 1-2 3 8-10 7-8/9 2-3 gm gh;dr 1-2 3 10-12 7-8/9 2-3 tb br;le 1-2 2 15-20 9/10 1-2 gs lu P;a:tp 0-1 3 10-12 9/10 30s sk tk;a:by 0-1 3 10-12 9/10 30s ic pc;st 0-1 3 12-15 9/10 1-2 se cp",
             "Full body 4": "sq 2-3 3 3-5 7/8 3-4 lp lu;db 1-2 3 8-10 7-8/9 2-3 di bp;pd 1-2 3 10-12 7-8/9 2-3 pu cu;lc 1-2 2 10-12 9/10 1-2 ll nc P;rp 0-1 3 10-12 9/10 1-2 fp rc;rl 0-1 3 10-20 9/10 30s hl bk" },
        11: { "Full body 1": "mc 2-3 2 6-8 9/10 2-3 bp db M;a:lp 2-3 3 6-8 7/8 30-60s fs lu;a:lr 0-1 3 12-15 9/10 30-60s cl ml;tb 2-3 2 8-10 9/10 1-2 pr br P;b:pc 0-1 2 12-15 9/10 30s ez dc;b:se 0-1 2 10-12 9/10 30s st cp",
             "Full body 2": "rd 2-3 3 8-10 7/8 2-3 dd ht;pd 1-2 3 8-10 7-8/9 2-3 pu cu;gh 1-2 2 8-10 7/8 1-2 bx ll;pk 0-1 2 15-20 9/10 1-2 df pp P;a:sk 0-1 2 12-15 9/10 30s dk oe;a:cx 0-1 2 10-12 9/10 30s ps hl",
             "Full body 3": "ip 2-3 2 8-10 9/10 3-4 im ib;bx 1-2 3 8-10 7-8/9 2-3 gm gh;dr 1-2 2 10-12 9/10 2-3 tb br P;le 1-2 2 15-20 9/10 1-2 gs lu;a:by 0-1 2 10-12 9/10 30s ic pc;a:st 0-1 2 12-15 9/10 1-2 se cp",
             "Full body 4": "hs 2-3 3 6-8 7/8 2-3 lp lu;pd 1-2 2 10-12 9/10 2-3 pu cu P;lc 1-2 2 10-12 9/10 1-2 ll nc P;rp 0-1 2 10-12 9/10 1-2 fp rc;a:tp 0-1 2 10-12 9/10 30s sk tk;a:rl 0-1 2 10-20 9/10 30s hl bk" },
        12: { "Full body 1": "bp 2-3 3 3-5 7-8/9 3-4 mc db;lp 2-3 3 6-8 7/8 3-4 fs lu;pd 1-2 3 8-10 7-8/9 2-3 pu cu;lr 0-1 2 12-15 9/10 1-2 cl ml P;pc 0-1 3 12-15 9/10 1-2 ez dc;se 0-1 3 10-12 9/10 1-2 st cp",
             "Full body 2": "dl 2-3 3 3-5 7/8 3-5 rd ht;op 1-2 3 8-10 7-8/9 2-3 ds bu;lo 0-1 2 12-15 9/10 1-2 dlo pi P;pk 0-1 2 12-15 9/10 1-2 df pp D;cx 0-1 3 10-12 9/10 1-2 ps hl;sk 0-1 3 12-15 9/10 1-2 dk oe",
             "Full body 3": "br 2-3 3 8-10 7-8/9 2-3 pr dr;gh 1-2 3 8-10 7/8 2-3 bx ll;sh 0-1 2 10-12 9/10 1-2 dh th C;rp 0-1 3 10-12 9/10 1-2 fp rc;tp 0-1 3 12-15 9/10 1-2 tk sk;dc 0-1 3 12-15 9/10 1-2 ez bc;rl 0-1 3 10-20 9/10 30s hl bk",
             "Full body 4": "sq 2-3 3 3-5 7/8 3-4 lp lu;db 1-2 3 8-10 7-8/9 2-3 di bp;pd 1-2 3 10-12 7-8/9 2-3 pu cu;cl 0-1 3 10-12 9/10 1-2 ml lr;pi 0-1 3 10-12 9/10 1-2 lo dlo;oe 0-1 3 10-12 9/10 1-2 sk dk",
             "Full body 5": "op 2-3 3 6-8 7-8/9 3-4 dt ds;dr 1-2 3 10-12 7-8/9 2-3 tb br;le 1-2 2 15-20 9/10 2-3 gs lu P;lc 1-2 2 10-12 9/10 2-3 ll nc P;cf 0-1 2 10-12 9/10 1-2 df pk M;by 0-1 3 10-12 9/10 1-2 ic pc" },
        13: { "Full body 1": "mc 1-2 2 6-8 9/10 2-3 db bp M;a:lp 2-3 3 6-8 7/8 30-60s fs lu;a:lr 0-1 2 12-15 9/10 30-60s cl ml P;pd 1-2 3 8-10 7-8/9 2-3 pu cu;b:pc 0-1 3 12-15 9/10 30s ez dc;b:se 0-1 3 10-12 9/10 30s st cp",
             "Full body 2": "rd 2-3 3 8-10 7/8 2-3 dd ht;ds 1-2 3 8-10 7-8/9 2-3 op bu;a:lo 0-1 2 12-15 9/10 30s dlo pi P;a:pk 0-1 2 12-15 9/10 30s df pp D;b:cx 0-1 3 10-12 9/10 30s ps hl;b:sk 0-1 3 12-15 9/10 30s dk oe",
             "Full body 3": "tb 1-2 3 8-10 7-8/9 2-3 pr dr;gh 1-2 3 8-10 7/8 2-3 bx ll;sh 0-1 2 10-12 9/10 1-2 dh th C;a:rp 0-1 3 10-12 9/10 30s fp rc;a:tp 0-1 3 12-15 9/10 30s tk sk;b:dc 0-1 3 12-15 9/10 30s ez bc;b:rl 0-1 3 10-20 9/10 30s hl bk",
             "Full body 4": "hs 2-3 3 6-8 7/8 2-3 lp lu;db 1-2 3 8-10 7-8/9 2-3 di bp;pd 1-2 2 10-12 9/10 2-3 pu cu P;a:cl 0-1 3 10-12 9/10 30s ml lr;a:cr 0-1 3 10-12 9/10 30s dr tb;a:oe 0-1 3 10-12 9/10 30s sk dk",
             "Full body 5": "uc 1-2 3 6-8 7-8/9 1-2 lr dt;dr 1-2 3 10-12 7-8/9 2-3 tb br;a:le 1-2 2 10-12 9/10 30s gs lu P;a:lc 1-2 2 10-12 9/10 30s ll nc P;b:cf 0-1 2 10-12 9/10 30s df pk M;b:by 0-1 2 10-12 9/10 30s ic pc" },
        14: { "Upper": "bp 2-3 3 3-5 7-8/9 3-4 mc db;br 2-3 3 6-8 7-8/9 2-3 pr dr;lr 0-1 2 8-10 9/10 1-2 cl ml P;pu 1-2 3 8-10 7-8/9 2-3 pd cu;pk 0-1 2 8-10 9/10 1-2 df pp D;a:pc 0-1 3 8-10 9/10 30s ez dc;a:sk 0-1 3 8-10 9/10 30s dk oe",
             "Lower": "dl 2-3 3 3-5 6/7 3-5 rd ht;lp 2-3 3 6-8 7/8 3-4 fs lu;gh 1-2 3 8-10 7/8 2-3 bx ll;se 0-1 3 8-10 9/10 1-2 st cp;cx 0-1 3 10-12 9/10 1-2 ps hl",
             "Push": "op 2-3 3 8-10 7-8/9 3-4 dt ds;db 1-2 3 10-12 7-8/9 2-3 di bp;cl 0-1 3 12-15 9/10 1-2 ml lr;cf 0-1 2 12-15 9/10 1-2 df pk M;tk 0-1 3 12-15 9/10 1-2 sk tp;oe 0-1 3 15-20 9/10 1-2 sk dk",
             "Pull": "pd 1-2 3 10-12 7-8/9 2-3 pu cu;dr 1-2 3 10-12 7-8/9 2-3 tb br;pi 0-1 3 12-15 9/10 1-2 lo dlo;rp 0-1 3 12-15 9/10 1-2 fp rc;sh 0-1 2 12-15 9/10 1-2 dh th C;hc 0-1 3 12-15 9/10 1-2 dc ez;by 0-1 3 15-20 9/10 1-2 ic pc",
             "Legs": "sq 2-3 3 3-5 7/8 3-4 lp lu;bx 1-2 3 10-12 7-8/9 2-3 gm gh;le 1-2 2 12-15 9/10 2-3 gs lu P;lc 1-2 2 12-15 9/10 2-3 ll nc P;st 0-1 3 15-20 9/10 1-2 se cp;rl 0-1 3 10-20 9/10 30s hl bk" },
        15: { "Upper": "mc 2-3 2 6-8 9/10 2-3 bp db M;tb 2-3 2 6-8 7-8/9 2-3 br dr;a:lr 0-1 2 8-10 9/10 30s cl ml P;a:pd 1-2 2 8-10 7-8/9 30s pu cu;pk 0-1 2 8-10 9/10 1-2 df pp D;b:pc 0-1 2 8-10 9/10 30s ez dc;b:sk 0-1 2 8-10 9/10 30s dk oe",
             "Lower": "rd 2-3 3 8-10 6/7 2-3 dd ht;lp 2-3 3 6-8 7/8 2-3 fs lu;gh 1-2 2 8-10 7/8 2-3 bx ll;a:se 0-1 3 8-10 9/10 30s st cp;a:cx 0-1 3 10-12 9/10 30s ps hl",
             "Push": "uc 2-3 3 8-10 7-8/9 1-2 lr dt;db 1-2 3 10-12 7-8/9 2-3 di bp;cl 0-1 3 12-15 9/10 1-2 ml lr;cf 0-1 2 12-15 9/10 1-2 df pk M;oe 0-1 3 15-20 9/10 1-2 sk dk",
             "Pull": "pd 1-2 3 10-12 9/10 2-3 pu cu P;dr 1-2 3 10-12 7-8/9 2-3 tb br;pi 0-1 3 12-15 9/10 1-2 lo dlo;rp 0-1 3 12-15 9/10 1-2 fp rc;by 0-1 3 15-20 9/10 1-2 ic pc",
             "Legs": "hs 2-3 3 8-10 7/8 2-3 lp lu;bx 1-2 3 10-12 7-8/9 2-3 gm gh;le 1-2 2 12-15 9/10 1-2 gs lu P;lc 1-2 2 12-15 9/10 1-2 ll nc P;a:st 0-1 2 15-20 9/10 30s se cp;a:rl 0-1 2 10-20 9/10 30s hl bk" },
        17: { "Upper 1": "mc 1-2 2 6-8 7-8/9 2-3 db bp M;pd 1-2 3 8-10 7-8/9 2-3 pu cu;a:lr 0-1 2 8-10 9/10 30s cl ml P;a:fp 0-1 2 8-10 9/10 30s rp rc;b:sk 0-1 3 8-10 9/10 30s dk oe;b:pc 0-1 3 8-10 9/10 30s ez dc",
             "Lower 1": "rd 2-3 3 8-10 7/8 2-3 dd ht;lp 2-3 3 6-8 7/8 2-3 lu fs;gh 1-2 2 8-10 7/8 1-2 bx ll;a:se 0-1 3 8-10 9/10 30s st cp;a:cx 0-1 3 10-12 9/10 30s ps hl",
             "Upper 2": "tb 2-3 2 8-10 7-8/9 2-3 pr dr P;ds 1-2 3 10-12 7-8/9 1-2 dt uc;lo 0-1 2 10-12 9/10 1-2 dlo pi P;cf 0-1 2 10-12 9/10 1-2 df pk M;a:hc 0-1 3 12-15 9/10 30s dc ez;a:tp 0-1 3 12-15 9/10 30s sk tk",
             "Lower 2": "hs 2-3 3 6-8 7/8 2-3 lp lu;bx 1-2 3 10-12 7-8/9 2-3 gm gh;le 1-2 2 10-12 9/10 1-2 gs lu P;lc 1-2 2 10-12 9/10 1-2 ll nc P;a:st 0-1 3 12-15 9/10 30s se cp;a:ps 0-1 3 10-12 9/10 30s cx pl",
             "Upper 3": "db 1-2 3 10-12 7-8/9 2-3 di bp;pd 1-2 2 10-12 7-8/9 2-3 pu cu P;cl 0-1 3 12-15 9/10 1-2 ml lr;dr 1-2 3 12-15 7-8/9 2-3 tb br;a:oe 0-1 3 15-20 9/10 30s sk dk;a:by 0-1 3 15-20 9/10 30s ic pc",
             "Lower 3": "lu 1-2 2 8-10 7/8 2-3 bl lp;gm 1-2 3 10-12 7-8/9 2-3 bx gh;gs 1-2 2 12-15 9/10 1-2 le lp;ca 0-1 2 12-15 9/10 1-2 ma wa;a:st 0-1 2 15-20 9/10 30s se cp;a:rl 0-1 2 10-20 9/10 30s hl bk" },
        20: { "Push 1": "mc 1-2 2 6-8 7-8/9 2-3 db bp M;ds 1-2 3 8-10 7-8/9 1-2 dt uc;pk 0-1 2 8-10 9/10 1-2 df pp D;a:lr 0-1 2 8-10 9/10 30s cl ml P;a:tp 0-1 2 8-10 9/10 30s tk sk",
             "Pull 1": "tb 1-2 2 8-10 7-8/9 2-3 pr dr P;pd 1-2 3 8-10 7-8/9 1-2 pu cu;fp 0-1 3 8-10 9/10 1-2 rp rc;a:lo 0-1 2 8-10 9/10 30s dlo pi P;a:pc 0-1 3 8-10 9/10 30s ez dc",
             "Legs 1": "rd 2-3 3 8-10 7/8 2-3 dd ht;lp 2-3 3 6-8 7/8 2-3 lu fs;gh 1-2 2 8-10 7/8 1-2 bx ll;a:se 0-1 3 8-10 9/10 30s st cp;a:cx 0-1 3 10-12 9/10 30s ps hl",
             "Push 2": "uc 1-2 3 10-12 7-8/9 1-2 lr dt;db 1-2 3 10-12 7-8/9 2-3 di bp;cl 0-1 3 12-15 9/10 1-2 ml lr;cf 0-1 2 15-20 9/10 1-2 df pk M;oe 0-1 3 12-15 9/10 1-2 sk dk",
             "Pull 2": "pd 1-2 2 10-12 7-8/9 2-3 pu cu P;dr 1-2 3 10-12 7-8/9 2-3 tb br;pi 0-1 3 12-15 9/10 1-2 lo dlo;rp 0-1 3 15-20 9/10 1-2 fp rc;by 0-1 3 12-15 9/10 1-2 ic pc",
             "Legs 2": "hs 2-3 3 6-8 7/8 2-3 lp lu;bx 1-2 3 10-12 7-8/9 2-3 gm gh;le 1-2 2 12-15 9/10 1-2 gs lu P;lc 1-2 2 12-15 9/10 1-2 ll nc P;a:st 0-1 2 15-20 9/10 30s se cp;a:rl 0-1 2 10-20 9/10 30s hl bk" }
    };
    var REST = { "0-1": 60, "1-2": 120, "2-3": 180, "3-4": 240, "3-5": 240, "30s": 30, "30-60s": 60 };
    var END = { P: ["partial"], D: ["drop", "", "20–30% lighter", undefined, 0.75], M: ["myo", "4 at a time", "3–4 sec rests"] };
    function dash(s) { return s.replace(/-/g, "–"); }
    function move(row) { return MOVES[row.replace(/^[ab]:/, "").split(" ")[0]][0]; }
    function exercise(row, i, all) {
        var set = /^[ab]:/.test(row) ? row.charAt(0) : "", r = row.replace(/^[ab]:/, "").split(" "), m = MOVES[r[0]], rpe = r[4].split("/"), sec = /s$/.test(r[5]), k;
        var tt = dash(r[5].replace("s", "")) + (sec ? " sec" : ""), s = [["warm", dash(r[1]) + (r[1] === "1" ? " set" : " sets")]];
        for (k = 1; k <= +r[2]; k++) { s.push(["work", dash(r[3]), "RPE " + dash(rpe[k === +r[2] ? 1 : 0])]); }
        if (END[r[8]]) { s.push(END[r[8]]); }
        var ex = { n: m[0], u: [MOVES[r[6]][0], MOVES[r[7]][0]], t: REST[r[5]], tt: tt, c: m[1] + (r[8] === "C" ? " On the last set, finish with a few looser reps, still lowering slowly." : ""), s: s };
        if (set) {   // rest a little after every exercise in the superset, then start over
            var mates = all.filter(function (x) { return x.charAt(0) === set && x.charAt(1) === ":"; }), at = mates.indexOf(row), last = at === mates.length - 1;
            ex["with"] = [last ? "second" : "first", move(mates[last ? 0 : at + 1]), tt + (sec ? "" : " min")];
        }
        return ex;
    }

    var KIND = { full: "Full body", ul: "Upper and lower", mix: "Upper, lower, push, pull, legs", ppl: "Push, pull, legs" };
    var CALL = { full: "full body", ul: "upper and lower", mix: "mixed split", ppl: "push, pull, legs" };
    var SHORT = "45 to 60 min", LONG = "60 to 90 min";
    var OFTEN = { 2: "Rest 2 or 3 days after each workout.", 3: "Rest 1 or 2 days after each workout.", 4: "Do 2 workouts, rest 1 or 2 days, then do the other 2.", 6: "Train 6 days in a row, then take a day off." };
    // [ number in the book, days, kind, time, who it's for ]. The first one is the one the tile opens to start with.
    [[8, 4, "ul", SHORT, "any level"], [1, 2, "full", LONG, "beginners"], [2, 2, "full", SHORT, "any level"], [4, 3, "full", LONG, "intermediate and advanced lifters"], [5, 3, "full", SHORT, "any level"],
     [10, 4, "full", LONG, "intermediate and advanced lifters"], [11, 4, "full", SHORT, "any level"], [12, 5, "full", LONG, "advanced lifters"], [13, 5, "full", SHORT, "advanced lifters"],
     [14, 5, "mix", LONG, "intermediate and advanced lifters"], [15, 5, "mix", SHORT, "any level"], [17, 6, "ul", SHORT, "any level"], [20, 6, "ppl", SHORT, "any level"]].forEach(function (v) {
        var id = v[0], n = v[1], long = v[3] === LONG, heavy = long && id !== 1, days = {}, keys = [], all = Object.keys(BOOK[id]).map(function (k) { return BOOK[id][k]; }).join(";") + ";";
        function uses(k) { return all.indexOf(" " + k + ";") >= 0; }
        Object.keys(BOOK[id]).forEach(function (name, d) { keys.push("d" + (d + 1)); days["d" + (d + 1)] = { n: name, ex: BOOK[id][name].split(";").map(exercise) }; });
        window.PLANS.splice(window.PLANS.length - 1, 0, {   // the once-a-week chest day stays at the end
            id: "ml" + id, n: "Muscle Ladder: " + CALL[v[2]] + ", " + n + " days" + (long ? ", long" : ""), sub: "8 weeks, " + n + " days a week", by: "Jeff Nippard", nomix: true, days: days, warmFor: "5 to 10 min",
            group: { id: "ladder", key: "ladder", n: "The Muscle Ladder", days: n, kind: KIND[v[2]], time: v[3], sub: "8 weeks, 2 to 6 days a week" },
            ramp: { 1: [[0.6, 8]], 2: [[0.5, 8], [0.7, 5]], 3: [[0.45, 8], [0.65, 5], [0.85, 3]], 4: [[0.45, 8], [0.6, 5], [0.75, 4], [0.85, 3]] },
            about: (heavy ? "Starts with heavy barbell lifts and long rests." : long ? "Mostly machines, which are easier to learn, with long rests." : "Mostly machines and dumbbells, with some exercises paired up to save time.") + " For " + v[4] + ".",
            note: "This is program " + id + " in the book. The app has 13 of its 20. The others are close to these or to Upper Lower and the Comeback Program.",
            warm: ["5 to 10 minutes of easy cardio on any machine", "Arm swings: 10 each side", "Arm circles: 10 each side", "Leg swings, front to back: 10 each side", "Leg swings, side to side: 10 each side", "Optional: cable external rotation, 15 each side"],
            phases: [{ n: "Weeks 1 to 8", from: 1, to: 8, days: keys, note: "The book gives one week to repeat, so every week has the same exercises. The 8 weeks are this app's choice." }],
            guide: [
                ["Your week", [n === 5 ? (v[2] === "mix" ? "Do upper and lower, take a day off, then do push, pull and legs. Take another day off after that." : "Do 3 workouts, take a day off, then do the other 2. Take another day off after that.") : OFTEN[n], "Pick the number of days you can keep up. You can switch any time, and each version keeps its own log."]],
                ["Getting stronger", ["Each week, try to add a rep. When every set reaches the top of the range, add a little weight and start at the bottom again.", "If the next weight up is too big a jump, stay where you are and go a few reps past the range first."]],
                ["How hard to push", ["RPE 10 is failure, RPE 9 means about 1 rep left and RPE 7 means about 3.", "The last set is the hardest. The book means these as rough targets."]],
                /[ab]:/.test(all) ? ["Supersets", ["Do a set of the first exercise, rest for the time shown, then do a set of the next one. Keep going back and forth."]] : 0,
                uses("P") || uses("D") || uses("M") || uses("C") ? ["Last-set techniques", ["These come right after your last set. Skip them if your form slips.",
                    uses("P") ? "Partial reps (P): when you can't finish a full rep, do 4 or 5 short ones in the stretched half." : "",
                    uses("D") ? "Drop set (D): take off 20 to 30% and keep going with no rest." : "",
                    uses("M") ? "Myo-reps (M): rest 3 or 4 seconds, do 4 more reps, and repeat until you can't get 4." : "",
                    uses("C") ? "Cheat reps: a few looser reps at the end of shrugs. Use a little momentum going up and stay in control on the way down." : ""].filter(Boolean)] : 0,
                ["After week 8", ["Take an easier week: 1 or 2 fewer sets of each exercise, and stop a few reps earlier than usual.", "Then run it again, or switch to another version."]]
            ].filter(Boolean)
        });
    });
})();
