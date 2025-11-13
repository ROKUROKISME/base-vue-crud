import { ref } from "vue";
import { defineStore } from "pinia";

export const useLoadingStore = defineStore({
  id: "isLoading",
  state: () => ({ isLoading: ref(true) }),
  actions: {
    toggleLoading() {
      this.isLoading = false;
    },
  },
  getters: {
    progressLoading: (state) => {
      return state.isLoading;
    },
  },
});
