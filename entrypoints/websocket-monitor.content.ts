/**
 * Content script that injects the WebSocket capture script
 */
import { processWebSocketMessage } from "@/utils/websocket-helpers";
import { AUTODARTS_MATCHES } from "@/utils/content-script-matches";
import { FOLLOW_ATTR } from "@/utils/board-pictures";

export default defineContentScript({
  matches: AUTODARTS_MATCHES,
  runAt: "document_start",
  async main(ctx) {
    console.log("Injecting WebSocket capture script...");

    // Set up event listeners BEFORE injecting the script to avoid race conditions
    // This is critical for WXT 0.20.13+ where injectScript waits for script to load
    ctx.addEventListener(window, "websocket-incoming", (event: CustomEvent) => {
      const { data } = event.detail;

      // Only process string data that can be parsed as JSON
      if (typeof data === "string") {
        try {
          // Try to parse JSON data
          const jsonData = JSON.parse(data);
          console.log("[Content Script] Parsed JSON data:", jsonData);
          processWebSocketMessage(jsonData.channel, jsonData.data, jsonData.topic).catch(e => console.error(e));
        } catch (e) {
          // Not JSON data, don't log
        }
      }
    });

    // Listen for outgoing WebSocket messages
    ctx.addEventListener(window, "websocket-outgoing", (event: CustomEvent) => {
      const { data } = event.detail;

      // Only process string data that can be parsed as JSON
      if (typeof data === "string") {
        try {
          // Try to parse JSON data
          const jsonData = JSON.parse(data);
          // Commented out logging for outgoing messages
          // console.log("[Content Script] Sent Parsed JSON:", jsonData);
        } catch (e) {
          // Not JSON data, don't log
        }
      }
    });

    // Darts Zoom's own camera pictures are fetched from the injected script,
    // which outlives Tools being updated or switched off under an open page.
    // Nothing would then take the board it follows away, and it would go on
    // fetching that board's pictures until the page is left. See
    // utils/board-pictures.ts.
    ctx.onInvalidated(() => document.documentElement.removeAttribute(FOLLOW_ATTR));

    try {
      // Inject the script into the page after event listeners are ready
      await injectScript("/websocket-capture.js", {
        keepInDom: true,
      });

      console.log("WebSocket capture script injected successfully");
    } catch (error) {
      console.error("Failed to inject WebSocket capture script:", error);
    }
  },
});
