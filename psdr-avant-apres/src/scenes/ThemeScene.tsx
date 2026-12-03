import React from "react";
import { ComparisonScene } from "../components/ComparisonScene";
import { Theme } from "../data/themes";

// One comparison scene (01 to 11), built from its row in themes.ts.
export const ThemeScene: React.FC<{ theme: Theme }> = ({ theme: t }) => (
  <ComparisonScene
    num={t.num}
    titre={t.titre}
    avantTexte={t.avantTexte}
    apresTexte={t.apresTexte}
    avantClip={t.avant}
    apresClip={t.apres}
    apresSwitch={t.apresSwitch}
    faitNasa={t.faitNasa}
    animationSpeciale={t.special}
  />
);
