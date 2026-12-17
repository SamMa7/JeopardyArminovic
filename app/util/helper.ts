import type { WebSocketStatus } from "@vueuse/core";

export const wsStatusToString = (status: WebSocketStatus) => {
    switch (status) {
        case "OPEN":
            return 'verbunden';
        case "CONNECTING":
            return 'verbinden...';
        case "CLOSED":
            return 'Fehler';
    } 
}