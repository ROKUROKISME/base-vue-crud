import { ref, reactive } from "vue";
import { defineStore } from "pinia";

export const useBarangStore = defineStore("barang", {
  state: () => ({
    barangs: reactive(null),
  }),
  actions: {
    setBarang(dataBarangs) {
      this.barangs = dataBarangs;
    },
    clearBarang() {
      this.barangs = null;
    },
  },
  getters: {
    getBarangByName: (state) => (key) => {
      const data = state.barangs;
      let newArr = data.filter((item) => item.nama.includes(key));
      return newArr;
    },
  },
});
