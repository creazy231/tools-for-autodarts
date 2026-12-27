import type en from "../en/enhancedScoringDisplay";
import type { Translation } from "../../utils/i18n/types";

export default {
  card: "Verbetert de scorebalk tijdens wedstrijden met grotere cijfers en scorenotatie.",
  intro: "Toont in de scorebalk wat elke dart waard was: de punten in grote cijfers, met de notatie (S/D/T, BULL) eronder, en het totaal van de beurt in dezelfde stijl. De checkout-suggestie van de site voor de darts die nog komen kan groter en in een eigen kleur worden getekend.",
  sections: {
    options: "Opties",
    suggestion: "Checkout-suggestie",
  },
  size: {
    title: "Grootte",
    description: "Hoe groot de punten, de notatie en het totaal zijn, in procenten: 100 is de standaardgrootte. De scorebalk wordt er hoger door. Heeft hij geen ruimte voor die grootte, in een kleiner venster of met de close-ups van Darts Zoom op het scherm, dan tekent hij de grootste waarvoor hij wel ruimte heeft.",
  },
  suggestionSize: {
    title: "Grootte van de suggestie",
    description: "Hoe groot de checkout-suggestie is, in de scorebalk en op de kaart van de speler aan de werplijn, in procent: 100 is de grootte van de site. Groter wordt ze vet getekend, zodat je ze vanaf de werplijn kunt lezen.",
  },
  suggestionColor: {
    title: "Kleur van de suggestie",
    description: "De kleur van de checkout-suggestie, in de scorebalk en op de kaart. Met een eigen kleur onderscheid je ze in één oogopslag van de gegooide darts.",
    reset: "Terug naar de kleur van de site",
  },
  credit: "<i>Oorspronkelijk van @LeSiiN</i>",
} satisfies Translation<typeof en>;
