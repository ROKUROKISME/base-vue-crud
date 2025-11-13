import { ref } from "vue";
import { defineStore } from "pinia";

export const useAlertStore = defineStore("alert", {
  state: () => ({
    isInvalid: false,
    isMessage: null,
  }),
  actions: {
    showAlert(message) {
      this.isInvalid = true;
      this.isMessage = message;

      setTimeout(() => {
        this.isInvalid = false;
        this.isMessage = null;
      }, 3000);
    },
  },
});
