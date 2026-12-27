import type en from "../en/enhancedScoringDisplay";
import type { Translation } from "../../utils/i18n/types";

export default {
  card: "Verbessert die Punkteleiste während Matches mit größeren Zahlen und Score-Notation.",
  intro: "Zeigt in der Punkteleiste, was jeder Dart wert war: seine Punkte in großer Schrift, darunter die Notation (S/D/T, BULL), und die Summe der Aufnahme passend dazu. Den Checkout-Vorschlag der Seite für die noch offenen Darts kann sie größer und in einer eigenen Farbe zeichnen.",
  sections: {
    options: "Optionen",
    suggestion: "Checkout-Vorschlag",
  },
  size: {
    title: "Größe",
    description: "Wie groß die Punkte, die Notation und die Summe sind, in Prozent: 100 ist die Standardgröße. Die Punkteleiste wird mit ihnen höher. Hat sie für die Größe keinen Platz, in einem kleineren Fenster oder mit den Nahaufnahmen von Darts Zoom auf dem Bildschirm, zeichnet sie die größte, für die sie Platz hat.",
  },
  suggestionSize: {
    title: "Größe des Vorschlags",
    description: "Wie groß der Checkout-Vorschlag ist, in der Punkteleiste und auf der Karte des Spielers am Oche, in Prozent: 100 ist die Größe der Seite. Größer wird er fett gezeichnet, damit du ihn vom Oche aus lesen kannst.",
  },
  suggestionColor: {
    title: "Farbe des Vorschlags",
    description: "Die Farbe des Checkout-Vorschlags, in der Punkteleiste und auf der Karte. Mit einer eigenen Farbe unterscheidest du ihn auf einen Blick von den geworfenen Darts.",
    reset: "Zurück zur Farbe der Seite",
  },
  credit: "<i>Ursprünglich von @LeSiiN</i>",
} satisfies Translation<typeof en>;
