# Pioneer Base 3D: post-hackathon improvements (branch `gagner-3d`)

The web version (index.html + js/) is the version submitted and judged. It stays frozen.
All changes below are in the Unity 3D version only.

## 1. Science fix
- Mars surface dose corrected from 0.67 to **0.64 mSv/day** (dose equivalent measured by
  Curiosity RAD, Hassler et al. 2014, Science 343). Updated in GameData.cs, the radiation
  tech question and the loading tip. The frozen web version still shows 0.67.

## 2. "Do the math!" (PIP asks)
- Every 3 days (days 2, 5, 8 ... 29) PIP asks one short question built from the base's own
  numbers: food days, crew oxygen (Real 0.84 kg), water lost after recycling, harvest per day,
  solar output, radiation ahead, and energy for the Moon night.
- One step of arithmetic, round numbers, 3 choices. Right answer: +2 science points.
  Wrong answer: no penalty, PIP explains the calculation.
- The success debrief shows "Math checks: X of Y solved".
- Engine in Core/MathCheck.cs (no Unity dependency). Tests: 1,200 generated questions checked
  (3 different options, right answer explained, varied answer position, no banned words).

## 3. Greenhouse crops and Mars soil
- Click the greenhouse to choose a crop. All three were grown by NASA:
  lettuce (Veggie, ISS), radish and dwarf wheat (Advanced Plant Habitat, ISS).
  Lettuce: 10 kg every 6 days, 1.5 L/day (fast, light). Radish: 20 kg every 10 days, 2 L/day.
  Dwarf wheat: 40 kg every 14 days, 3 L/day (big, slow, thirsty). Changing crop replants from seed.
- Mars soil holds perchlorate salts (found by NASA's Phoenix lander, 2008). Until the crew rinses
  it once (10 L of water), every harvest is halved. Moon soil and the Hard-mode outpost start ready.
- All crop numbers are Simplified (real growing takes about a month). Tests: every crop stays
  winnable on both sites; rinsed Mars soil gives about twice the food of raw soil.

## 4. Fuel to water: balance the reaction
- Arming the one-time emergency at the lander now opens a chemistry puzzle:
  2 H2 + O2 -> 2 H2O. The tank gives 2, 4, 6 or 8 units of hydrogen; the player picks the oxygen.
- Balanced mix: accident risk 5%. Unbalanced: 20% (as before). The water is made either way.
- The answer screen adds a NASA fact: MOXIE on Perseverance made oxygen from Martian air (2021-2023).
- Test: over 400 games, a balanced mix breaks a module 18 times vs 80 unbalanced.

## 5. Finishing touches
- The way home: after a Mars success, a banner explains that Earth and Mars line up about every
  26 months (launch windows). On the Moon: Earth is about 3 days away.
- Myth or reality: on the first Mars dust-storm day, PIP explains kindly that thin Mars air cannot
  knock a rocket over; the real problem is dust on the panels. No film is named.
- Settings (title menu and pause menu): Calm mode (no camera shake, soft flashes), Large text,
  Sound on/off. Saved on the device. Every alarm sound already comes with an on-screen banner.

## Verification (2 Dec 2026)
- C# engine tests: all pass (balance, crops, soil, fuel mix, 1,200 math questions, hard mode).
- Web tests (npm test): all pass; the web version is untouched.
- Unity automatic run (-pbshots): Mars success 3 stars, Moon success 2 stars, naive player
  evacuated as designed, Hard-mode journey arrived with 10/10 challenges solved. 55 screenshots, 0 errors.
- WebGL build: succeeded (Builds/WebGL, not published). play3d/ on main is unchanged.
- Known minor point: in a very narrow 4:3 window, the 5th title button touches the footer text.

## 6. Cold Mars nights (Hard mode journey)
- Mars nights fall to about -70 C. At camp, the cabin heater needs 10% of the battery that is LEFT.
  Drive the battery empty and the night is cold: the crew loses 6 health.
- The HUD range now shows the distance before the 10% night reserve; PIP warns at 18%.
- First warm night: PIP explains that Curiosity and Perseverance stay warm with heat from their
  MMRTG nuclear power source.
- Range on a full battery raised from 10.5 to 11.5 km so a careful driver keeps the same journey
  length (5 sols). Tests: same balance as before; driving empty gives 4 cold nights, careful gives 0.

## 7. Call Mission Control (radio delay)
- New button in the daily plan: "Call Mission Control". The advice is built from the base's own
  forecast (what runs out first, the next storm, a broken module, the coming Moon night).
- Moon: the answer comes back at once (1.3 s each way, Derived).
- Mars: the report goes through a relay orbiter (like MRO, Odyssey or MAVEN). The signal takes
  4 to 22 minutes each way, so the answer arrives the next morning, and it describes yesterday's base.

## 8. Habitat air leak (once per mission, days 8 to 11)
- A tiny meteoroid makes a small hole (thin Mars air and the airless Moon cannot stop it).
  The crew chooses: epoxy sealant under a patch (1 kg O2 lost), tape only (3 kg) or wait (6 kg).
- Inspired by the real 2018 space station leak, sealed with epoxy sealant and a patch (NASA).
- Test: even the worst choice keeps a good player at 200/200 completed missions on both sites.

## Verification after items 6 to 8
- C# tests: all pass. Unity automatic run: Mars 3 stars, Moon 3 stars, Hard journey arrived
  (10/10 challenges), naive player evacuated as designed. 61 screenshots, 0 errors.
- The scripted Hard-mode base run ended in an evacuation on day 29, as in the earlier run
  (the tests give that base about a 55% win rate after a careful journey).
