import { ref } from "vue";
import axios, * as others from "axios";
import { useRouter } from "vue-router";
import { useAlertStore } from "@/stores/alert";
import { useLoadingStore } from "@/stores/isLoading";

axios.defaults.baseURL = "http://127.0.0.1:3001/";
axios.defaults.headers.common["Authorization"] =
  "Bearer " + $cookies.get("jwt");

export default function useBarangs() {
  const router = useRouter();
  const barang = ref([]);
  const barangs = ref([]);
  const errors = ref({});
  const error = ref({});
  const key = ref([]);

  const getBarangs = async () => {
    const isLoadingStore = useLoadingStore();
    try {
      const response = await axios.get("barang");

      await new Promise((resolve) => setTimeout(resolve, 1000));

      barangs.value = await response.data.data;
    } catch (error) {
      if (error.response.status === 422) {
        errors.value = error.response.data.serverMessage;
      }
    } finally {
      isLoadingStore.toggleLoading();
    }
  };

  const getBarang = async (id) => {
    const response = await axios.get("barang/" + id);
    barang.value = await response.data.data;
  };

  const storeBarang = async (data) => {
    const alertStore = useAlertStore();
    try {
      await axios.post("barang", data);
      alertStore.isInvalid = true;
      alertStore.isMessage = "Berhasil tambah data";
      await router.push({ name: "barang.index" });
    } catch (error) {
      if (error.response.status === 422) {
        errors.value = error.response.data.serverMessage;
      }
    }
  };

  const updateBarang = async (id, data) => {
    const alertStore = useAlertStore();
    try {
      await axios.patch("barang/" + id, data);
      // alertStore.isInvalid = true;
      // alertStore.isMessage = "Berhasil ubah data";
      alertStore.showAlert("Berhasil ubah data");
      await router.push({ name: "barang.index" });
    } catch (error) {
      if (error.response.status === 500) {
        errors.value = error.response.data.serverMessage;
      }
    }
  };
  const destroyBarang = async (id) => {
    const alertStore = useAlertStore();
    try {
      await axios.delete("barang/" + id);
      alertStore.isInvalid = true;
      alertStore.isMessage = "Berhasil hapus data";
      await router.push({ name: "barang.index" });
    } catch (error) {
      if (error.response.status === 500) {
        errors.value = error.response.data.serverMessage;
      }
    }
  };

  const getBarangByName = async () => {
    const response = await axios.get("barang/byname/" + key.value);
    barangs.value = await response.data.data;
  };

  return {
    barang,
    barangs,
    getBarang,
    getBarangs,
    storeBarang,
    updateBarang,
    destroyBarang,
    getBarangByName,
    errors,
    router,
    key,
  };
}
