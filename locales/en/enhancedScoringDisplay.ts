/**
 * Enhanced Scoring Display — components/Settings/EnhancedScoringDisplay.vue.
 * Its name is features.enhancedScoringDisplay.
 */
export default {
  card: "Enhances dart throw displays with larger numbers and scoring notation during matches.",
  /** "S/D/T" and "BULL" are the notation the score bar shows, so they stay as they are. */
  intro: "Shows in the score bar what each dart was worth: its points in large type, with the notation (S/D/T, BULL) underneath, and the visit's total to match. The site's checkout suggestion for the darts still to come stays as the site draws it.",
  sections: {
    options: "Options",
  },
  size: {
    title: "Size",
    /** "Darts Zoom" is the feature's name, features.zoom. */
    description: "How large the points, the notation and the total are, in percent: 100 is the standard size. The score bar grows taller with them. Where it has no room for the size, in a smaller window or with Darts Zoom's close-ups on the screen, it draws the largest size it has room for.",
  },
  /** The credit beside the toggle, in italics. The handle is the author's, so it stays. */
  credit: "<i>Originally by @LeSiiN</i>",
};
