// Balance checks for the C# port, same bands as tests/balance.test.js. Run: dotnet run --project csharp-tests
using System;
using System.Collections.Generic;
using System.Linq;
using PioneerBase;

static class Program
{
    const int N = 200;
    static int failures;

    static void Check(string label, bool cond, string detail)
    {
        Console.WriteLine("  " + (cond ? "PASS" : "FAIL") + "  " + label + "  " + detail);
        if (!cond) failures++;
    }
    static string Pct(double x) { return (100.0 * x / N).ToString("0.0") + "%"; }

    static (int evac, int win, int three) Run(string site, Func<int, Func<GameState, Plan>> mk)
    {
        int evac = 0, win = 0, three = 0;
        for (int s = 1; s <= N; s++)
        {
            var st = Players.Play(site, s, mk(s));
            if (st.ending.type == "success") { win++; if (st.ending.stars == 3) three++; } else evac++;
        }
        return (evac, win, three);
    }

    static void SearchPlans(string site, string[] allowed, ExpertOpts baseOpts, string label)
    {
        var r = new Rng(2026); int wins = 0, games = 0;
        for (int i = 0; i < 40; i++)
        {
            var b = new List<string>(); int n = 3 + (int)Math.Floor(r.Next() * 5);
            for (int k = 0; k < n; k++) b.Add(allowed[(int)Math.Floor(r.Next() * allowed.Length)]);
            for (int s = 1; s <= 10; s++)
            {
                var o = new ExpertOpts { builds = b, neverClean = baseOpts.neverClean };
                var st = Players.Play(site, s, Players.Expert(o));
                games++; if (st.ending.type == "success") wins++;
            }
        }
        Check(label, wins == 0, wins + " of " + games + " games completed");
    }

    static JourneyState RunJourney(double detour, double sandShare, string[] pods, bool keepReserve = true)
    {
        var j = new JourneyState(); int pi = 0, guard = 0;
        while (!j.arrived && !j.failed && guard++ < 14)
        {
            double want = 30, saved = keepReserve ? Math.Min(j.battery, Journey.HeatCost) : 0;   // keep the heater's share for the night
            j.battery -= saved;
            double d = Journey.Drive(j, want * sandShare, true) + Journey.Drive(j, want, false);
            j.battery += saved;
            j.traveledKm += d * (1 - detour);
            if (pi < pods.Length) Journey.ApplyPod(j, pods[pi++], true);
            if (j.traveledKm >= Journey.TotalKm) { j.arrived = true; break; }
            Journey.Camp(j);
        }
        return j;
    }
    static readonly string[][] HardBuilds = {
        new[] { "reactor", "drill", "shield", "greenhouse", "solar" }, new[] { "reactor", "greenhouse", "drill", "shield" },
        new[] { "reactor", "shield", "drill", "drill" }, new[] { "greenhouse", "drill", "shield", "solar", "solar", "battery" },
        new[] { "reactor", "drill", "greenhouse" }, new[] { "reactor", "drill", "drill", "shield" } };
    static double BaseWinRate(JourneyState j)
    {
        double best = 0;
        foreach (var b in HardBuilds)
        {
            int wins = 0;
            for (int s = 1; s <= N; s++)
            {
                var st = Journey.ToGameState(j, s); var bot = Players.Expert(new ExpertOpts { builds = b.ToList() }); int guard = 0;
                while (!st.over && guard++ < 40) Sim.RunDay(st, bot(st));
                if (st.ending.type == "success") wins++;
            }
            best = Math.Max(best, wins / (double)N);
        }
        return best;
    }

    static int Main()
    {
        foreach (var site in new[] { "moon", "mars" })
        {
            Console.WriteLine("\n" + site.ToUpper() + " (" + N + " seeds)");
            var a = Run(site, s => Players.Nothing());
            Check("Does nothing: evacuated in 100%", a.evac == N, "evacuated " + Pct(a.evac));
            var b = Run(site, s => Players.Naive());
            Check("Naive: evacuated in at least 90%", b.evac >= 0.9 * N, "evacuated " + Pct(b.evac));
            var c = Run(site, s => Players.Decent(s, site));
            Check("Decent: completes in 40-90%", c.win >= 0.4 * N && c.win <= 0.9 * N, "completed " + Pct(c.win));
            var d = Run(site, s => Players.Expert());
            Check("Expert: completes in at least 95%", d.win >= 0.95 * N, "completed " + Pct(d.win));
            Check("Expert: 3 stars in at least 50%", d.three >= 0.5 * N, "3 stars " + Pct(d.three));
        }
        Console.WriteLine("\nImpossible plans");
        SearchPlans("moon", new[] { "solar", "battery", "drill", "greenhouse" }, new ExpertOpts(), "Moon, no reactor and no shielding: cannot complete");
        SearchPlans("moon", new[] { "solar", "battery", "drill", "greenhouse", "shield" }, new ExpertOpts(), "Moon, shielding but no reactor: cannot complete");
        SearchPlans("moon", new[] { "reactor", "solar", "battery", "drill", "greenhouse" }, new ExpertOpts(), "Moon, reactor but no shielding: cannot complete");
        SearchPlans("mars", new[] { "solar", "battery", "drill", "greenhouse", "shield" }, new ExpertOpts { neverClean = true }, "Mars, ignores dust: cannot complete");
        int w = 0;
        for (int s = 1; s <= N; s++) if (Players.Play("mars", s, Players.Naive()).ending.type == "success") w++;
        Check("Mars, solar only, never cleans: cannot complete", w == 0, w + " of " + N + " games completed");

        // Debrief smoke test: every ending must give a headline, 3+ chain steps, tradeoff and tip, and never say "death".
        int bad = 0;
        foreach (var site in new[] { "moon", "mars" })
            for (int s = 1; s <= 50; s++)
                foreach (var mk in new Func<Func<GameState, Plan>>[] { () => Players.Nothing(), () => Players.Naive(), () => Players.Decent(s, site), () => Players.Expert() })
                {
                    var st = Players.Play(site, s, mk());
                    var db = Debrief.Analyze(st);
                    var all = db.headline + db.tradeoff + db.tip + string.Join(" ", db.chain.Select(x => x.text));
                    if (string.IsNullOrEmpty(db.headline) || string.IsNullOrEmpty(db.tradeoff) || string.IsNullOrEmpty(db.tip) || db.chain.Count < 3 || all.ToLower().Contains("dead") || all.ToLower().Contains("death") || all.ToLower().Contains("die"))
                        bad++;
                }
        Check("Debrief: complete and never uses banned words", bad == 0, bad + " bad debriefs");

        // ---------------- Hard mode: the rover journey, then the base with what is left
        Console.WriteLine(); Console.WriteLine("Hard mode (Crash Landing)");
        var careful = RunJourney(0.0, 0.0, new string[0]);
        var good = RunJourney(0.12, 0.05, new[] { "oxygen", "water", "crates", "battery", "crates" });
        var careless = RunJourney(0.25, 0.35, new string[0], false);
        foreach (var kv in new[] { ("careful", careful), ("good", good), ("careless", careless) })
            Console.WriteLine("  journey " + kv.Item1 + ": arrived=" + kv.Item2.arrived + " sols=" + kv.Item2.sol + " o2=" + kv.Item2.o2.ToString("0.0") + " water=" + kv.Item2.water.ToString("0.0") + " food=" + kv.Item2.food.ToString("0.0") + " health=" + kv.Item2.health + " crates=" + kv.Item2.crates);
        Check("Journey: a straight, careful drive arrives with full health", careful.arrived && careful.health >= 100, "sol " + careful.sol);
        Check("Journey: collecting pods arrives with more crates", good.arrived && good.crates > careful.crates, good.crates + " crates");
        var noReserve = RunJourney(0.0, 0.0, new string[0], false);
        Check("Journey: driving the battery empty means cold nights", noReserve.cold > 0 && careful.cold == 0, noReserve.cold + " cold nights vs " + careful.cold);
        Check("Journey: a careless drive costs health", careless.failed || careless.health < 100, "health " + careless.health + (careless.failed ? " (evacuated)" : ""));
        double wCareful = BaseWinRate(careful), wGood = BaseWinRate(good);
        Check("Hard base after a careful journey: winnable (at least 20%)", wCareful >= 0.20, (100 * wCareful).ToString("0.0") + "% completed");
        Check("Hard base after a good journey: at least as winnable", wGood >= wCareful, (100 * wGood).ToString("0.0") + "% completed");
        if (!careless.failed) Console.WriteLine("  (info) base after a careless journey: " + (100 * BaseWinRate(careless)).ToString("0.0") + "% completed");
        Check("Tech questions: 13 questions, each with 3 options and a valid answer", Journey.Questions.Count == 13 && Journey.Questions.All(q => q.options.Length == 3 && q.answer >= 0 && q.answer < 3 && q.why.Length > 10), Journey.Questions.Count + " questions");

        // ---------------- Greenhouse crops and Mars soil
        Console.WriteLine(); Console.WriteLine("Crops and soil");
        Func<string, string, bool, (double food, double done)> cropRun = (site, crop, rinse) =>
        {
            double harvest = 0; int done = 0;
            for (int seed = 1; seed <= 100; seed++)
            {
                var st = Sim.NewGame(site, seed); var bot = Players.Expert();
                while (!st.over) { var p = bot(st); p.crop = crop; if (!rinse) p.rinse = false; var r = Sim.RunDay(st, p); harvest += r.harvest; }
                if (st.ending.type == "success") done++;
            }
            return (harvest / 100, done / 100.0);
        };
        foreach (var site in new[] { "moon", "mars" })
            foreach (var crop in Sim.CROPS)
            {
                var r = cropRun(site, crop, true);
                Console.WriteLine("  " + site + " " + crop + ": harvest " + r.food.ToString("0") + " kg, completed " + (100 * r.done).ToString("0") + "%");
                Check(site + " " + crop + ": a good player still completes (at least 80%)", r.done >= 0.8, (100 * r.done).ToString("0") + "%");
            }
        var rinsed = cropRun("mars", "radish", true); var raw = cropRun("mars", "radish", false);
        Check("Mars: rinsed soil gives bigger harvests than raw soil", rinsed.food > raw.food * 1.5, rinsed.food.ToString("0") + " kg vs " + raw.food.ToString("0") + " kg");

        // ---------------- Fuel to water: a balanced mix lowers the accident risk
        Func<bool, int> damages = safe =>
        {
            int n = 0;
            for (int seed = 1; seed <= 400; seed++)
            {
                var st = Sim.NewGame("mars", seed); var p = Players.Expert()(st); p.emergency = true; p.safeMix = safe;
                if (Sim.RunDay(st, p).emergencyDamage != null) n++;
            }
            return n;
        };
        int dSafe = damages(true), dRaw = damages(false);
        Check("Fuel to water: a balanced mix breaks modules less often", dSafe < dRaw && dSafe <= 40, dSafe + " vs " + dRaw + " of 400");

        // ---------------- Habitat leak: even the worst choice stays recoverable for a good player
        foreach (var site in new[] { "moon", "mars" })
        {
            int done = 0, days = 0;
            for (int seed = 1; seed <= 200; seed++)
            {
                var st = Sim.NewGame(site, seed); var bot = Players.Expert();
                while (!st.over) { if (st.day == Leak.Day(st)) { st.o2 = Math.Max(0, st.o2 - Leak.O2Lost[2]); days++; } Sim.RunDay(st, bot(st)); }
                if (st.ending.type == "success") done++;
            }
            Check("Leak (" + site + "): happens once and a good player still completes (at least 95%)", days == 200 && done >= 190, done + " of 200 completed");
        }
        Check("Leak: the epoxy patch loses the least oxygen", Leak.O2Lost.Min() == Leak.O2Lost[Leak.Best] && Leak.Options.Length == 3, string.Join("/", Leak.O2Lost));

        // ---------------- "Do the math!" questions built from live base numbers
        Console.WriteLine(); Console.WriteLine("Do the math (MathCheck)");
        int mAsked = 0, mBad = 0; var posCount = new int[3]; var topics = new HashSet<string>(); string firstBad = null;
        foreach (var site in new[] { "moon", "mars" })
            for (int seed = 1; seed <= 60; seed++)
            {
                var st = Sim.NewGame(site, seed); var bot = Players.Expert();
                while (!st.over)
                {
                    if (MathCheck.AskToday(st))
                    {
                        var q = MathCheck.For(st); mAsked++; posCount[q.answer]++; topics.Add(site + ":" + q.topic);
                        if (Environment.GetEnvironmentVariable("PB_SAMPLE") == "1" && seed == 1) Console.WriteLine("    [" + site + " d" + st.day + "] " + q.text + " => " + string.Join(" | ", q.options) + " (ok: " + q.answer + ") WHY: " + q.why);
                        string all = q.text + " " + q.why + " " + string.Join(" ", q.options);
                        bool ok = q.options.Length == 3 && q.answer >= 0 && q.answer < 3 && q.options.Distinct().Count() == 3
                            && !all.Contains("NaN") && !all.Contains("Infinity") && !all.Contains("-") && q.text.Length <= 170
                            && q.why.Contains(q.options[q.answer].Split(' ')[0]) && !all.ToLower().Contains("die") && !all.ToLower().Contains("dead");
                        if (!ok) { mBad++; firstBad = firstBad ?? (site + " day " + st.day + ": " + q.text + " | " + string.Join(" / ", q.options)); }
                    }
                    Sim.RunDay(st, bot(st));
                }
            }
        Check("Math checks: every question has 3 different options and a right answer explained", mBad == 0, mAsked + " questions, " + mBad + " bad" + (firstBad != null ? " e.g. " + firstBad : ""));
        Check("Math checks: the right answer is not always in the same place", posCount.Min() > mAsked / 5, string.Join("/", posCount));
        Check("Math checks: all question kinds appear on both sites", topics.Count >= 13, topics.Count + " site/topic pairs");

        Console.WriteLine(failures > 0 ? "\n" + failures + " check(s) FAILED" : "\nAll checks passed");
        return failures > 0 ? 1 : 0;
    }
}
