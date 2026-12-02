import type en from "../en/enhancedScoringDisplay";
import type { Translation } from "../../utils/i18n/types";

export default {
  card: "Verbetert de scorebalk tijdens wedstrijden met grotere cijfers en scorenotatie.",
  intro: "Toont in de scorebalk wat elke dart waard was: de punten in grote cijfers, met de notatie (S/D/T, BULL) eronder, en het totaal van de beurt in dezelfde stijl. De checkout-suggestie van de site voor de darts die nog komen, blijft zoals de site die tekent.",
  sections: {
    options: "Opties",
  },
  size: {
    title: "Grootte",
    description: "Hoe groot de punten, de notatie en het totaal zijn, in procenten: 100 is de standaardgrootte. De scorebalk wordt er hoger door. Heeft hij geen ruimte voor die grootte, in een kleiner venster of met de close-ups van Darts Zoom op het scherm, dan tekent hij de grootste waarvoor hij wel ruimte heeft.",
  },
  credit: "<i>Oorspronkelijk van @LeSiiN</i>",
} satisfies Translation<typeof en>;
