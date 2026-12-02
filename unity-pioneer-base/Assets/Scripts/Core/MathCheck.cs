// Pioneer Base - MathCheck.cs
// "Do the math!": PIP asks a short question built from the live base numbers (food in the store,
// the crew's oxygen, the dose so far...). Round numbers, one step of arithmetic, for ages 7 to 12.
// A right answer gives a small science bonus; a wrong answer costs nothing.
// Pure logic, no UnityEngine dependency, so the tests can check every question.
using System;
using System.Collections.Generic;
using static PioneerBase.GameData;

namespace PioneerBase
{
    public static class MathCheck
    {
        public const double Bonus = 2;   // science points for a right answer (Simplified game value)

        // PIP asks on days 2, 5, 8, ... 29: ten questions in a full mission.
        public static bool AskToday(GameState st) => st != null && !st.over && st.day % 3 == 2;

        public static TechQuestion For(GameState st)
        {
            var makers = new List<Func<GameState, TechQuestion>> { FoodDays, CrewOxygen, WaterLoss, Harvest, Solar, DoseAhead, NightEnergy };
            if (st.site != "moon") makers.Remove(NightEnergy);
            int k = (st.day / 3 + st.seed) % makers.Count;
            return makers[k](st);
        }

        static string N(double v) => Math.Abs(v - Math.Round(v)) < 1e-9 ? Math.Round(v).ToString("0") : v.ToString("0.0#", System.Globalization.CultureInfo.InvariantCulture);

        // right answer + two wrong ones, all different, the right one at a position that depends on the day
        static TechQuestion Make(GameState st, string topic, string text, string unit, double right, double w1, double w2, string why)
        {
            var vals = new List<double> { right };
            foreach (var w in new[] { w1, w2, right * 2, right + 3, right / 2 + 1 })
                if (vals.Count < 3 && w > 0 && vals.TrueForAll(v => Math.Abs(v - w) > 1e-6)) vals.Add(w);
            int pos = ((st.day / 3) * 7 + st.seed * 13 + text.Length) % 3;   // varies with day, seed and question
            var opts = new string[3]; var others = vals.GetRange(1, 2); int o = 0;
            for (int i = 0; i < 3; i++) opts[i] = (i == pos ? N(right) : N(others[o++])) + " " + unit;
            return new TechQuestion { topic = "DO THE MATH: " + topic, text = text, options = opts, answer = pos, why = why };
        }

        static TechQuestion FoodDays(GameState st)
        {
            double perDay = 4 * V("food_person");                        // 7.2 kg, Real
            int days = Math.Max(2, (int)Math.Floor(st.food / perDay));
            double kg = Math.Round(days * perDay, 1);
            return Make(st, "FOOD", "Four astronauts eat " + N(perDay) + " kg of food a day. Imagine the store holds " + N(kg) + " kg. How many days of food is that?",
                "days", days, days + 2, Math.Max(1, days - 2),
                N(kg) + " / " + N(perDay) + " = " + days + " days. Dividing the stock by what you use each day tells you how long it lasts.");
        }

        static TechQuestion CrewOxygen(GameState st)
        {
            double one = V("o2_person");                                 // 0.84 kg, Real
            return Make(st, "AIR", "One astronaut breathes " + N(one) + " kg of oxygen a day. How much do all 4 astronauts breathe in one day?",
                "kg", 4 * one, one + 4, 2 * one,
                "4 x " + N(one) + " = " + N(4 * one) + " kg a day. This is a real NASA value: the oxygen plant must make at least this much.");
        }

        static TechQuestion WaterLoss(GameState st)
        {
            double use = V("crew_water"), keep = V("hab_recycle");       // 12 L, 90%
            double lost = Math.Round(use * (1 - keep), 1);
            return Make(st, "WATER", "The crew uses " + N(use) + " litres of water a day. The habitat recycles " + N(keep * 100) + "% of it. How many litres are lost each day?",
                "L", lost, use * keep, 2 * lost + 1,
                N(keep * 100) + "% comes back, so " + N((1 - keep) * 100) + "% is lost: " + N((1 - keep) * 100) + "% of " + N(use) + " = " + N(lost) + " L. The space station recovers about 98%.");
        }

        static TechQuestion Harvest(GameState st)
        {
            double kg = V("gh_yield"), days = V("gh_cycle");             // 20 kg every 10 days
            return Make(st, "PLANTS", "A greenhouse gives a " + N(kg) + " kg harvest every " + N(days) + " days. On average, how much food is that per day?",
                "kg", kg / days, kg / days + 3, kg + days,
                N(kg) + " / " + N(days) + " = " + N(kg / days) + " kg a day. The crew eats 7.2 kg a day, so plants help, but cannot feed everyone alone.");
        }

        static TechQuestion Solar(GameState st)
        {
            int n = Math.Max(2, st.mod["solar"]);
            double each = st.site == "moon" ? V("solar_moon") : V("solar_mars");
            return Make(st, "POWER", "Imagine the base has " + n + " solar arrays. On a clear, clean day each makes " + N(each) + " energy. How much do they make together?",
                "energy", n * each, n + each, (n + 1) * each,
                n + " x " + N(each) + " = " + N(n * each) + " energy." + (st.site == "moon" ? " At night they make nothing." : " Dust and storms lower this on Mars."));
        }

        static TechQuestion DoseAhead(GameState st)
        {
            double per = st.site == "moon" ? V("dose_moon") : V("dose_mars");
            double now = Math.Round(st.dose);
            double daily = Math.Round(per * 10) / 10 >= 1 ? Math.Round(per) : 0.5;   // round numbers: 1 mSv on the Moon, 0.5 on Mars
            double ahead = now + 10 * daily;
            return Make(st, "RADIATION", "Your crew has about " + N(now) + " mSv of radiation so far. Each day adds about " + N(daily) + " mSv. How much after 10 more days?",
                "mSv", ahead, now + daily, now + 100 * daily,
                N(now) + " + 10 x " + N(daily) + " = " + N(ahead) + " mSv. Shield layers and Shelter days keep this number low.");
        }

        static TechQuestion NightEnergy(GameState st)
        {
            double need = V("hab_power") + V("o2p_power_moon");           // 4 + 4 energy a day
            int nights = 5;
            return Make(st, "NIGHT", "At night the habitat core and the oxygen plant need " + N(need) + " energy a day. Without sunlight, how much for " + nights + " days?",
                "energy", need * nights, need + nights, need * nights * 2,
                N(need) + " x " + nights + " = " + N(need * nights) + " energy. The Moon night lasts 15 days, so the base needs a reactor, not just batteries.");
        }
    }
}
