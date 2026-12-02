// Pioneer Base - Leak.cs
// One habitat air leak per mission: a tiny meteoroid makes a small hole (thin Mars air and the airless
// Moon cannot stop it). The crew chooses how to seal it.
// Inspired by a real event: in August 2018 the space station crew found a 2 mm hole and sealed it
// with epoxy sealant and a patch (NASA). All amounts are Simplified game values.
using System;

namespace PioneerBase
{
    public static class Leak
    {
        public static readonly string[] Options = {
            "Epoxy sealant under a patch",
            "A strip of tape only",
            "Wait and watch the pressure gauge" };
        public static readonly double[] O2Lost = { 1, 3, 6 };   // kg of oxygen lost, by option (Simplified)
        public const int Best = 0;

        public static int Day(GameState st)
        {
            return 8 + st.seed % 4;   // days 8 to 11
        }

        public static string Why(int choice)
        {
            string s = choice == Best
                ? "Well done. The epoxy fills the hole and the patch holds it under pressure. Only a little air escaped."
                : choice == 1 ? "Tape helps for a moment, but the air pushes hard and the cold makes it peel. More air escaped before the crew added sealant."
                : "Waiting lets air escape the whole time. The crew finally sealed it with epoxy, but much more oxygen was lost.";
            return s + "\n\nThe air inside pushes out toward the hole, because the outside is almost empty. In 2018, the space station crew found a 2 mm hole and sealed it with epoxy sealant and a patch.";
        }
    }
}
