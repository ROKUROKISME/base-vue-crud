import { ref } from "vue";
import axios, * as others from "axios";
import VueCookies from "vue-cookies";
import { useRouter } from "vue-router";
import { useAlertStore } from "@/stores/alert";

axios.defaults.baseURL = "http://127.0.0.1:3001/";
axios.defaults.headers.common["Authorization"] =
  "Bearer " + $cookies.get("jwt");

export default function useTransaksiDetail() {
  const router = useRouter();
  const transaksi = ref([]);
  const transaksiResult = ref([]);
  const transaksidetail = ref([]);
  const errors = ref({});
  const key = ref([]);

  const getTransaksiById = async (id) => {
    const response = await axios.get("transaksi-detail/" + id);
    transaksidetail.value = await response.data.data;
  };

  const storeTransaksi = async (id, data) => {
    const alertStore = useAlertStore();
    try {
      const response = await axios.post("transaksi-detail/" + id, data);
      transaksiResult.value = await response.data.data;
      return true;
    } catch (error) {
      if (error.response.status === 422) {
        errors.value = error.response.data.serverMessage;
      }
    }
  };

  const updateTambahQty = async (data) => {
    try {
      await axios.patch("transaksi-detail/update/add", data);
    } catch (error) {
      if (error.response.status === 500) {
        errors.value = error.response.data.serverMessage;
      }
    }
  };
  const updateKurangQty = async (data) => {
    try {
      await axios.patch("transaksi-detail/update/sub", data);
    } catch (error) {
      if (error.response.status === 500) {
        errors.value = error.response.data.serverMessage;
      }
    }
  };

  const destroyTransaksiDetail = async (id) => {
    try {
      await axios.delete("transaksi-detail/" + id);
    } catch (error) {
      if (error.response.status === 500) {
        errors.value = error.response.data.serverMessage;
      }
    }
  };

  const simpanTransaksiDetail = async (id) => {
    const alertStore = useAlertStore();
    try {
      await axios.patch("transaksi-detail/simpan/" + id);
    } catch (error) {
      if (error.response.status === 422) {
        errors.value = error.response.data.serverMessage;
      }
    }
  };

  return {
    transaksidetail,
    transaksiResult,
    getTransaksiById,
    storeTransaksi,
    updateTambahQty,
    updateKurangQty,
    destroyTransaksiDetail,
    simpanTransaksiDetail,
    errors,
    router,
    key,
  };
}
