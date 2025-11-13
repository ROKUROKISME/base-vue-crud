import { ref } from "vue";
import { defineStore } from "pinia";

export const sidebarActive = defineStore({
  id: "active",
  state: () => ({ active: ref("Dashboard"), isShow: ref(true) }),
  actions: {
    isActive(val) {
      this.active = val;
    },
    toggleSidebar() {
      this.isShow = !this.isShow;
    },
    condSidebar(val) {
      this.isShow = val;
    },
  },
  getters: {
    activeNow: (state) => {
      return state.active;
    },
    isSidebarNow: (state) => {
      return state.isShow;
    },
  },
});
