import { ref } from "vue";
import axios, * as others from "axios";
import VueCookies from "vue-cookies";
import { useRouter } from "vue-router";
import { useAlertStore } from "@/stores/alert";

axios.defaults.baseURL = "http://127.0.0.1:3001/";
axios.defaults.headers.common["Authorization"] =
  "Bearer " + $cookies.get("jwt");

export default function useTransaksi() {
  const router = useRouter();
  const transaksi = ref([]);
  const transaksis = ref([]);
  const errors = ref({});
  const key = ref([]);

  const getAllTransaksis = async () => {
    const response = await axios.get("transaksi");
    transaksis.value = await response.data.data;
  };

  const getTransaksi = async (id) => {
    const response = await axios.get("transaksi/" + id);
    transaksi.value = await response.data.data;
  };

  const getTransaksiByPetugas = async (id) => {
    const response = await axios.get("transaksi/petugas/" + id);
    transaksi.value = await response.data.data;
    return response.data.data;
  };

  const createTransaksi = async (id) => {
    const alertStore = useAlertStore();
    try {
      await axios.post("transaksi/" + id);
      alertStore.isInvalid = true;
      alertStore.isMessage = "Berhasil membuat Transaksi baru";
      await router.push({ name: "transaksis.index" });
    } catch (error) {
      if (error.response.status === 422) {
        errors.value = error.response.data.serverMessage;
      }
    }
  };

  const updateTransaksi = async (id) => {
    const alertStore = useAlertStore();
    try {
      await axios.patch("transaksi/" + id, transaksi.value);
      alertStore.isInvalid = true;
      alertStore.isMessage = "Berhasil ubah data";
      await router.push({ name: "transaksis.index" });
    } catch (error) {
      if (error.response.status === 500) {
        errors.value = error.response.data.serverMessage;
      }
    }
  };
  const destroyTransaksi = async (id) => {
    const alertStore = useAlertStore();
    try {
      await axios.delete("transaksi/" + id);
      // await getTransaksis();
      alertStore.isInvalid = true;
      alertStore.isMessage = "Berhasil hapus data";
      await router.push({ name: "transaksis.index" });
    } catch (error) {
      if (error.response.status === 500) {
        errors.value = error.response.data.serverMessage;
      }
    }
  };

  const getTransaksiByName = async () => {
    const response = await axios.get("transaksi/byname/" + key.value);
    transaksis.value = await response.data.data;
  };

  const cancelTransaksi = async (id) => {
    const alertStore = useAlertStore();
    try {
      await axios.patch("transaksi/cancel/" + id);
    } catch (error) {
      if (error.response.status === 500) {
        errors.value = error.response.data.serverMessage;
      }
    }
  };

  const simpanTransaksi = async (id) => {
    try {
      await axios.patch("transaksi/simpan/" + id);
    } catch (error) {
      if (error.response.status === 500) {
        errors.value = error.response.data.serverMessage;
      }
    }
  };

  return {
    transaksi,
    transaksis,
    getTransaksi,
    getAllTransaksis,
    getTransaksiByPetugas,
    createTransaksi,
    updateTransaksi,
    destroyTransaksi,
    cancelTransaksi,
    simpanTransaksi,
    getTransaksiByName,
    errors,
    router,
    key,
  };
}
