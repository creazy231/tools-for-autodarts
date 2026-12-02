import type en from "../en/enhancedScoringDisplay";
import type { Translation } from "../../utils/i18n/types";

export default {
  card: "Verbessert die Punkteleiste während Matches mit größeren Zahlen und Score-Notation.",
  intro: "Zeigt in der Punkteleiste, was jeder Dart wert war: seine Punkte in großer Schrift, darunter die Notation (S/D/T, BULL), und die Summe der Aufnahme passend dazu. Der Checkout-Vorschlag der Seite für die noch offenen Darts bleibt, wie die Seite ihn zeichnet.",
  sections: {
    options: "Optionen",
  },
  size: {
    title: "Größe",
    description: "Wie groß die Punkte, die Notation und die Summe sind, in Prozent: 100 ist die Standardgröße. Die Punkteleiste wird mit ihnen höher. Hat sie für die Größe keinen Platz, in einem kleineren Fenster oder mit den Nahaufnahmen von Darts Zoom auf dem Bildschirm, zeichnet sie die größte, für die sie Platz hat.",
  },
  credit: "<i>Ursprünglich von @LeSiiN</i>",
} satisfies Translation<typeof en>;
