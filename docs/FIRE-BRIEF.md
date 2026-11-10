# The streak fire: brief (8 Nov 2026)

His words: no face; "character" means many more animations and movement, extremely polished; the range of
Duolingo's fire animations without copying them; "creating the fire is a humongous task, don't rush it".
The freeze follows the same bar.

## What Duolingo does (sources)

- Idle: a plain orange flame by the day count in the top bar. No published motion spec.
- "Streak extended": only after the day's first lesson, after the lesson's own celebration: a full-screen
  flame and a number that ticks up; a week row marks done days. The animation raised day-7 retention of new
  learners by 1.7% (blog.duolingo.com/how-duolingo-streak-builds-habit).
- Milestones (7, 30, 50, 100, 365...): their own full-screen animation, made more energetic after testing
  ("timing is everything"); ends on a share card (blog.duolingo.com/streak-milestone-design-animation).
- Freeze: slots shown as flame outlines ("0 of 2 equipped"); a melting ice block; used automatically; the missed
  day shows a blue snowflake in the calendar (duolingo.deconstructoroffun.com/mechanics/streaks). An
  "interactive streak unfreeze": the learner actively saves it.
- Perfect streak: a yellow halo; the week's day icons merge into one orange bar.
- Not done today: the widget's mood grows more desperate towards midnight (blog.duolingo.com/widget-feature).
- Built with Rive state machines (inputs, triggers, parallel layers, idle variety) and Lottie
  (rive.app/blog/creative-technologists-duolingo-s-solution-to-the-designer-to-developer-handoff).
- Principles: make people feel something; every animation has a beat; play with expectations; get to the point.

## Our flame (original): layers

Stacked shapes: red body, orange middle, yellow inner, pale core; three separate side tongues; an ink ground
shadow at 12%. Pivot at the bottom centre. Transform and opacity only. Mood comes from posture and tempo.

Idle: sway (±2.5°, 2.6 s); breath (scaleY 1→1.04 with scaleX 1→0.98, 1.9 s); tip lag (top third skews ±4°,
180 ms behind); three tongue flicks on their own clocks (1.3, 1.7, 2.3 s); a tip pinching off and rising every
4–9 s (random); core shimmer (0.9 s); inner layer parallax (±1.5 px, 3.1 s); base wobble (1.1 s); glow breathing
(3.4 s); embers in three sizes and colours, wavy drift, random spawn every 0.6–1.8 s; heat shimmer strokes
(2.4 s); an idle gesture every 6–12 s (stretch with a crouch first, double flick, or lean). Unequal durations so
the whole loop never visibly repeats. Tap: squash 0.9 (80 ms), stretch 1.12, spring back (400 ms), three embers.

Extended today: crouch (0.82 × 1.12, 180 ms) → launch with overshoot to 1.35× (260 ms) → damped settle
(1.35→0.94→1.04→1, ~600 ms) → spark burst and a fading ring → the number rolls like an odometer (old digit up
220 ms, new pops in 300 ms) → the week row: today's dot fills with a hop, earlier days pulse in turn → the whole
scene scales 1→1.06→1 (900 ms).
Milestone: a longer crouch, a double burst, a colour wipe up the body, an extra tongue per tier.
Freeze: an ice shell grows from the base (400 ms); the flame slows to a stop; a glint every 3 s. Thaw on tap
(optional): cracks, shards, the flame relights from the core.
Not played today: smaller (0.85), dim core, slow breath, rare embers; towards evening, irregular dips (at risk).
Broken: failing flickers, a curl of smoke, a grey ember left behind.
States: dozing, at risk, lit, extended (once), milestone (once), frozen, thawing, broken, relighting. Reduced
motion keeps state and colour changes and drops the loops.

## 9 Nov 2026: the fire he wants now

He chose a flat 2D fire and said of the plain option: "Plain and bold but with more weight to its body and darker shade and
slightly bolder outline. The 2 curves on left and right make it look like a campfire thing. I want it to look like it is a
fire owned by a wizard. Very active, a lot of excitement and energy to it, a lot of movement but no face. So basically
remember how flubber movie had this green goo with no face but a lot of activity and character to it."

What that means in `src/flame.js`: one heavy body with one point; no tongues at rest; fingers of fire that climb one side at
a time; blobs thrown off that fall back and are swallowed; hops, whips, stretches, splats, curls, shimmies, chosen at random
and never the same twice running. It may squash, but never into a puddle (`fire` in test/final.py holds all of this).

## 10 Nov 2026: smooth, elegant, frozen for real

His notes on the first flat fire: "On freezing there should absolutely be no border and overlay on it. Freeze should be a
proper freeze. That the fire (which we talked about is a character) has actually frozen." "The outline of the fire is made
of too much straight lines. It should have smooth curves." "The shape should always be elegant in each frame ... I need the
frames to instantly show that the fire is a part of a larger animation." "I want the animation to be completely smooth."
"The fire does not need have confetti or stars. Just what adds to the character of an actual fire entity. Same for the
frozen."

What that means in `src/flame.js` now:
- Nothing is ever kicked. Every move is a curve that starts and ends at rest, the moves add up, and the pose is a plain
  function of time. (The goo fire moved by kicking speeds: its tip jerked in 28% of frames, worst 0.77 units a frame.)
- One outline of 130-odd points drawn as one curve, a true point only at the tip. Licks are waves travelling up that edge,
  never separate shapes. The top trails a moment behind the bottom, so every frame shows where it has just been.
- Frozen is the fire itself turned to ice, caught mid-move: same shape, ice colours, light running along it. No box, no
  overlay, nothing drawn in front of it, and its shape does not change once the ice has set.
- What comes off it is what comes off a fire: a few sparks that arc up, embers, a little flame breaking off the tip, smoke
  when it goes out, pieces of ice and drips when it thaws. No confetti, no stars.

Held by `fire` in test/final.py: worst change of speed and of acceleration, outline points and sharpest bend, peaks per
frame, the kinds of things that come off it and how many sparks at once, the frozen area against the lit one, nothing in
front of the ice, and the ice holding its exact shape. Ten planted bugs, each caught.
