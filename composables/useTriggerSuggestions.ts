import { computed, onMounted, ref } from "vue";

import type { TriggerFeature } from "@/utils/trigger-catalog";
import type { IPlayer } from "@/utils/websocket-helpers";

import { useConfig } from "@/composables/useConfig";
import { AutodartsToolsGameData } from "@/utils/game-data-storage";
import { t } from "@/utils/i18n";
import { AutodartsToolsGlobalStatus } from "@/utils/storage";
import { tokenAccount } from "@/utils/team-room";
import { knownNames, triggerSuggester } from "@/utils/trigger-suggestions";

/**
 * What the trigger field suggests for a feature, as a function of what is typed
 * (utils/trigger-suggestions.ts), with the names of whoever is signed in, the
 * last match's players, the recent local players and the saved teams. It takes
 * a getter for the feature, so it follows a prop, and `t()` reads the language,
 * so the lines follow a switch of it, and typing searches the words on screen.
 *
 *   const suggest = useTriggerSuggestions(() => props.feature);
 *
 * Auto-imported, like useI18n. TriggerField.vue and UploadDialog.vue use it.
 */
export function useTriggerSuggestions(feature: () => TriggerFeature) {
  const { config } = useConfig();
  const me = ref<string>();
  const seats = ref<IPlayer[]>();

  onMounted(async () => {
    const [ status, gameData ] = await Promise.all([ AutodartsToolsGlobalStatus.getValue(), AutodartsToolsGameData.getValue() ]);
    me.value = tokenAccount(status?.auth?.token)?.name;
    seats.value = gameData?.match?.players;
  });

  return computed(() => triggerSuggester({
    feature: feature(),
    names: knownNames({ me: me.value, seats: seats.value, recent: config.value?.recentLocalPlayers?.players, teams: config.value?.teams?.saved }),
    t,
  }));
}
