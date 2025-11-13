<script setup>
import {
  onMounted,
  onBeforeMount,
  ref,
  reactive,
  nextTick,
  computed,
  inject,
  watch,
} from "vue";
import { useRouter } from "vue-router";
import Swal from "sweetalert2";
import useBarang from "@/composables/barang";
import useTransaksi from "@/composables/transaksi";
import useTransaksiDetail from "@/composables/transaksi-detail";
import { rupiah, rupiahRp } from "@/_helpers/currency";
import { countTotal } from "@/_helpers/total";
import { useCurrencyInput } from "vue-currency-input";
const { inputRef } = useCurrencyInput({ currency: "IDR" });

// Inject fungsi refreshPage
const refreshPage = inject("refreshPage");

const spinboxValues = ref([]);

const router = useRouter();
const { key, barangs, getBarangs, getBarangByName } = useBarang();
const {
  transaksiResult,
  transaksidetail,
  getTransaksiById,
  updateTambahQty,
  updateKurangQty,
  storeTransaksi,
  simpanTransaksiDetail,
  destroyTransaksiDetail,
} = useTransaksiDetail();

const {
  transaksi,
  getTransaksiByPetugas,
  cancelTransaksi,
  createTransaksi,
  simpanTransaksi,
} = useTransaksi();
const inputKey = ref(null);
const rawValue = ref("");
const realValue = ref("");
const sisaValue = ref("");

const formattedValue = computed(() => {
  if (!rawValue.value) return "";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  })
    .format(rawValue.value)
    .replace(/\./g, ",");
});

const updateValue = (event) => {
  let value = event.target.value.replace(/[^\d]/g, "");
  rawValue.value = value ? parseInt(value, 10) : "";
  sisaValue.value = rupiahRp(value - realValue.value);
};

const focusInput = () => {
  nextTick(() => {
    inputKey.value?.focus();
  });
};

onBeforeMount(async () => {
  await cekTransaksi();
  await getBarangs();
  await getTransaksiByPetugas($cookies.get("userId"));
  // await getTransaksiByPetugas($cookies.get("user"));
  focusInput;
});

const cekTransaksi = async () => {
  try {
    const activeTransaction = await getTransaksiByPetugas(
      $cookies.get("userId")
    );
    // const activeTransaction = await getTransaksiByPetugas($cookies.get("user"));
    if (!activeTransaction) {
      await createTransaksi($cookies.get("userId"));
    }
    await getTransaksiById(transaksi.value.id);
  } catch (error) {
    return error;
  }
};

const modalSearch = async () => {
  $("#modalSearch").modal("show");
  focusInput;
  inputKey.value = "";
};

const modalBayar = () => {
  realValue.value = countTotal(transaksidetail.value);
  $("#modalPembayaran").modal("show");
};

const modalBatal = () => {
  $("#modalPembatalan").modal("show");
};

const add = async (data, index) => {
  const qty = spinboxValues.value[index];
  const result = await storeTransaksi(transaksi.value.id, data);
  if (result) {
    transaksidetail.value.push({
      id: transaksiResult.value.id,
      transaksiId: transaksi.value.id,
      barangId: data.id,
      barang: {
        barcode: data.barcode,
        nama: data.nama,
      },
      harga: data.hargaJual,
      qty: qty,
      totalHarga: data.hargaJual * qty,
    });
  }
};

const remove = (data) => {
  const result = destroyTransaksiDetail(data.id);
  if (result) {
    const i = transaksidetail.value.indexOf(data);
    if (i > -1) {
      transaksidetail.value.splice(i, 1);
    }
  }
};

const tambahQty = async (data) => {
  const i = transaksidetail.value.indexOf(data);
  if (i > -1) {
    await updateTambahQty(data);
    transaksidetail.value[i].qty = data.qty + 1;
    transaksidetail.value[i].totalHarga = data.harga * data.qty;
  }
};

const kurangQty = async (data) => {
  if (data.qty != 1) {
    const i = transaksidetail.value.indexOf(data);
    if (i > -1) {
      await updateKurangQty(data);
      transaksidetail.value[i].qty = data.qty - 1;
      transaksidetail.value[i].totalHarga = data.harga * data.qty;
    }
  }
};

const batalkanTransaksi = async () => {
  await cancelTransaksi(transaksi.value.id);
};

const confirmTransaksi = async () => {
  await simpanTransaksiDetail(transaksi.value.id);
  await simpanTransaksi(transaksi.value.id);
  $("#modalPembayaran").modal("hide");
  const result = await Swal.fire({
    title: "Drag me!",
    icon: "success",
    draggable: true,
  });
  if (result) {
    router.go(0);
  }
};

const filter = async () => {
  if (key.value != "") {
    await getBarangByName(key.value);
  } else {
    await getBarangs();
  }
};

// spinbox
watch(
  barangs,
  (newVal) => {
    spinboxValues.value = newVal.map(() => 1);
  },
  { immediate: true }
);

const updateValueSpinbox = (newValue, index) => {
  spinboxValues.value[index] = parseInt(newValue) || 0;
};

const increment = (index) => {
  spinboxValues.value[index]++;
};

const decrement = (index) => {
  if (spinboxValues.value[index] > 0) {
    spinboxValues.value[index]--;
  }
};
</script>

<template>
  <div class="card mb-4">
    <h5 class="card-header">Halaman Transaksi</h5>
    <div class="card-body">
      <div class="row gy-3">
        <div class="col-lg-12 col-md-12">
          <div class="mb-3 demo-inline-spacing">
            <button
              type="button"
              @click="modalSearch"
              class="btn btn-outline-primary">
              <i class="bx bx-list-plus me-1"></i> Tambah
            </button>
            <button @click="refreshPage" class="btn btn-outline-warning">
              <i class="bx bx-refresh me-1"></i> Refresh
            </button>
          </div>
          <div class="table-responsive text-nowrap">
            <table id="" class="table table-bordered">
              <thead>
                <tr>
                  <th>No</th>
                  <th>Barode</th>
                  <th>Produk</th>
                  <th>Harga</th>
                  <th>Qty</th>
                  <th>Total Harga</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(data, index) in transaksidetail" :key="data.id">
                  <td>{{ index + 1 }}</td>
                  <td>{{ data.barang.barcode }}</td>
                  <td>{{ data.barang.nama }}</td>
                  <td>Rp{{ rupiah(data.harga) }}</td>
                  <td>
                    <div class="input-group">
                      <button
                        class="btn btn-primary btn-sm"
                        @click="kurangQty(data)"
                        type="button">
                        -
                      </button>
                      <input
                        type="text"
                        class="form-control text-center"
                        :value="data.qty"
                        style="min-width: 40px; max-width: 50px" />
                      <button
                        class="btn btn-primary btn-sm"
                        @click="tambahQty(data)"
                        type="button">
                        +
                      </button>
                    </div>
                  </td>
                  <td>Rp{{ rupiah(data.totalHarga) }}</td>
                  <td class="text-center">
                    <button
                      @click="remove(data)"
                      type="button"
                      class="btn btn-sm btn-danger"
                      name="Delete">
                      <i class="bx bx-x-circle"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
    <div class="card-body">
      <div class="row gy-3">
        <div class="col-12">
          <div class="card">
            <hr class="m-0" />
            <div class="card-body">
              <div class="row">
                <div class="col-12">
                  <div class="card">
                    <div class="card-body">
                      <span class="fw-semibold d-block mb-1 text-lg">
                        <h3>Total :</h3>
                      </span>
                      <h2 class="card-title mb-2">
                        Rp
                        {{ rupiah(Number(countTotal(transaksidetail) ?? 0)) }}
                      </h2>
                    </div>
                  </div>
                </div>
                <div class="col-12 mb-xl-0 mb-3">
                  <small class="text-light fw-semibold">Aksi</small>
                  <div
                    class="btn-toolbar demo-inline-spacing"
                    role="toolbar"
                    aria-label="Toolbar with button groups">
                    <div
                      class="btn-group"
                      role="group"
                      aria-label="First group">
                      <button
                        :disabled="
                          countTotal(transaksidetail) === 0 ||
                          countTotal(transaksidetail) === null
                        "
                        @click="modalBayar()"
                        type="button"
                        class="btn btn-outline-primary">
                        <i class="tf-icons bx bx-money"></i> Bayar
                      </button>

                      <button
                        :disabled="
                          countTotal(transaksidetail) === 0 ||
                          countTotal(transaksidetail) === null
                        "
                        @click="modalBatal()"
                        type="button"
                        class="btn btn-outline-warning">
                        <i class="tf-icons bx bx-check-shield"></i> Batalkan
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <hr class="m-0" />

    <!-- {{ --MODAL CARI PRODUK-- }} -->
    <div
      class="modal fade"
      id="modalSearch"
      data-bs-backdrop="static"
      tabindex="-1"
      aria-hidden="true">
      <div class="modal-dialog modal-xl">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="modalCenterTitle">Cari Produk</h5>
            <button
              type="button"
              class="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <div class="row mb-3">
              <div class="col mb-3">
                <div class="input-group input-group-merge">
                  <span class="input-group-text"
                    ><i class="bx bx-search"></i
                  ></span>
                  <input
                    id="inputSearch"
                    ref="inpuKey"
                    type="search"
                    class="form-control"
                    placeholder="Cari barang"
                    v-model="key"
                    @keydown="filter" />
                </div>
              </div>

              <div class="col-lg-12 col-md-12">
                <div class="table-responsive text-nowrap">
                  <table id="tabelProduk" class="table table-bordered">
                    <thead>
                      <tr>
                        <th>No</th>
                        <th>Barode / Kode</th>
                        <th>Nama Produk</th>
                        <th>Harga Jual</th>
                        <th>Stok</th>
                        <th>Qty</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      <!-- <tr v-for="(brg, index) in allBarang" :key="brg"> -->
                      <tr v-for="(brg, index) in barangs" :key="brg">
                        <td>{{ index + 1 }}</td>
                        <td>{{ brg.barcode }}</td>
                        <td>{{ brg.nama }}</td>
                        <td>Rp{{ rupiah(brg.hargaJual) }}</td>
                        <td>{{ brg.stok }}</td>
                        <td>
                          <div class="input-group">
                            <button
                              @click="decrement(index)"
                              class="btn btn-primary btn-sm"
                              type="button">
                              -
                            </button>
                            <input
                              type="text"
                              class="form-control text-center"
                              v-model.number="spinboxValues[index]"
                              style="min-width: 40px; max-width: 50px" />
                            <button
                              @click="increment(index)"
                              class="btn btn-primary btn-sm"
                              type="button">
                              +
                            </button>
                          </div>
                        </td>
                        <td class="text-center">
                          <button
                            @click="add(brg, index)"
                            type="button"
                            class="btn btn-sm btn-primary">
                            <i class="bx bx-plus-circle"></i>
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button
                type="button"
                class="btn btn-outline-secondary"
                data-bs-dismiss="modal">
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL BAYAR -->
    <div
      class="modal fade"
      id="modalPembayaran"
      tabindex="-1"
      aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="modalCenterTitle">Pembayaran</h5>
            <button
              type="button"
              class="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <div class="row">
              <h3>Total : Rp {{ rupiah(countTotal(transaksidetail)) }}</h3>
              <div class="col mb-3">
                <label for="inputCash" class="form-label">Bayar</label>
                <input
                  :value="formattedValue"
                  @input="updateValue"
                  id="inputCash"
                  ref="inputCash"
                  type="text"
                  inputmode="numeric"
                  pattern="[0-9]*"
                  class="form-control"
                  placeholder="Bayar" />
              </div>
            </div>
            <div class="row">
              <div class="col mb-0">
                <label for="kembalian" class="form-label">Kembalian</label>
                <input
                  readonly
                  type="text"
                  v-model="sisaValue"
                  id="kembalian"
                  class="form-control"
                  placeholder="Rp 0" />
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-outline-secondary"
              data-bs-dismiss="modal">
              Close
            </button>
            <button
              :disabled="sisaValue <= 0"
              @click="confirmTransaksi"
              type="button"
              class="btn btn-primary">
              Simpan Transaksi
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL PEMBATALAN -->
    <div
      class="modal fade"
      id="modalPembatalan"
      tabindex="-1"
      aria-hidden="true">
      <div class="modal-dialog modal-sm modal-dialog-centered" role="document">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Konfirmasi Pembatalan</h5>
            <button
              type="button"
              class="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <div class="row">
              <div class="col mb-3">
                <span>Apakah kamu yakin akan membatalkan Transaksi?</span>
              </div>
            </div>
            <div class="row mt-3">
              <div class="d-grid gap-2 col-lg-6 mx-auto">
                <button
                  @click="batalkanTransaksi()"
                  type="button"
                  class="btn btn-warning btn-lg btn-block">
                  BATALKAN
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
