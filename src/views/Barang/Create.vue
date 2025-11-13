<script setup>
import { RouterLink } from "vue-router";
import useVuelidate from "@vuelidate/core";
import { useCurrencyInput } from "vue-currency-input";
import {
  required,
  minLength,
  maxLength,
  numeric,
  helpers,
} from "@vuelidate/validators";
import { onMounted, onUnmounted, reactive, computed, ref, nextTick } from "vue";
import useBarangs from "@/composables/barang";
import useKategori from "@/composables/kategori";
import useSupplier from "@/composables/supplier";

const { barang, storeBarang, errors } = useBarangs();
const { kategoris, getKategoris } = useKategori();
const { suppliers, getSuppliers } = useSupplier();
const { inputRef } = useCurrencyInput({ currency: "IDR" });
let scannedData = "";

const inputFocus = ref(null);
const focusInput = () => {
  nextTick(() => {
    inputFocus.value?.focus();
  });
};

const handleKeydown = (event) => {
  if (event.key === "Enter") {
    console.log(scannedData);
    scannedData = "";
  } else {
    scannedData += event.key;
  }
};

onMounted(focusInput);
onMounted(getSuppliers(), getKategoris());
// onMounted(() => {
//   document.addEventListener("keydown", handleKeydown);
// });

onUnmounted(() => {
  document.removeEventListener("keydown", handleKeydown);
});

const form = ref({
  barcode: "",
  nama: "",
  kategori: "",
  supplier: "",
  harga_jual: "",
  stok: "",
});

const rules = computed(() => ({
  barcode: {
    required: helpers.withMessage("Barcode harus diisi!!!", required),
    numeric: helpers.withMessage("barcode hanya berupa angka!", numeric),
    minLength: helpers.withMessage("Barcode minimal 5 karakter!", minLength(5)),
    maxLength: helpers.withMessage(
      "Barcode maksimal 10 karakter!",
      maxLength(10)
    ),
    noSpaces: helpers.withMessage(
      "Barcode tidak boleh mengandung spasi!",
      helpers.regex(/^\S+$/)
    ),
  },
  nama: {
    required: helpers.withMessage("Nama produk wajib diisi!", required),
    minLength: helpers.withMessage("Nama minimal 3 karakter!", minLength(3)),
  },
  kategori: {
    required: helpers.withMessage("Kategori wajib dipilih!", required),
  },
  supplier: {
    required: helpers.withMessage("Supplier wajib dipilih!", required),
  },
  harga_jual: {
    required: helpers.withMessage("Harga jual wajib diisi!", required),
    numeric: helpers.withMessage("Harga jual harus berupa angka!", numeric),
  },
  stok: {
    required: helpers.withMessage("Stok wajib diisi!", required),
    numeric: helpers.withMessage("Stok harus berupa angka!", numeric),
  },
}));

const v$ = useVuelidate(rules, form);

const submitForm = async () => {
  const isValid = await v$.value.$validate();
  if (isValid) {
    await storeBarang(form.value);
  }
};

document.addEventListener("DOMContentLoaded", function () {
  let scannedData = "";
  document.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      console.log(scannedData);
      scannedData = "";
    } else {
      scannedData += event.key;
    }
  });
});
</script>

<template>
  <div class="row justify-content-center">
    <div class="col-md-6">
      <div class="card mb-4">
        <h5 class="card-header">Tambah Barang</h5>
        <form class="card-body" @submit.prevent="submitForm" method="post">
          <div class="mb-3">
            <div class="d-flex justify-content-between">
              <label class="form-label" for="barcode">Barcode</label>
            </div>
            <div class="input-group input-group-merge">
              <input
                ref="inputFocus"
                id="barcode"
                type="text"
                class="form-control"
                :class="v$.barcode.$error ? 'is-invalid' : ''"
                v-model="form.barcode"
                @keydown="allowOnlyNumbers"
                maxlength="20"
                placeholder="Barcode" />
              <span class="cursor-pointer input-group-text">
                <i class="bx bx-barcode"></i>
              </span>
            </div>
            <div v-if="v$.barcode.$error" class="invalid-feedback">
              {{ v$.barcode.$errors[0].$message }}
            </div>
          </div>

          <div class="mb-3">
            <label for="nama" class="form-label">Nama Barang</label>
            <input
              type="text"
              class="form-control"
              :class="v$.nama.$error ? 'is-invalid' : ''"
              v-model="form.nama"
              placeholder="Nama" />
            <div v-if="v$.nama.$error" class="invalid-feedback">
              {{ v$.nama.$errors[0].$message }}
            </div>
          </div>

          <div class="mb-3">
            <label for="kategori" class="form-label">Kategori</label>
            <select
              class="form-select"
              :class="v$.kategori.$error ? 'is-invalid' : ''"
              v-model="form.kategori">
              <option value="">Pilih</option>
              <option v-for="kat in kategoris" :key="kat" :value="kat.id">
                {{ kat.nama }}
              </option>
            </select>
            <div v-if="v$.kategori.$error" class="invalid-feedback">
              {{ v$.kategori.$errors[0].$message }}
            </div>
          </div>

          <div class="mb-3">
            <label for="supplier" class="form-label">Supplier</label>
            <select
              class="form-select"
              :class="v$.kategori.$error ? 'is-invalid' : ''"
              v-model="form.supplier">
              <option value="">Pilih</option>
              <option v-for="sup in suppliers" :key="sup" :value="sup.id">
                {{ sup.nama }}
              </option>
            </select>
            <div v-if="v$.supplier.$error" class="invalid-feedback">
              {{ v$.supplier.$errors[0].$message }}
            </div>
          </div>

          <div class="mb-3">
            <label for="harga_jual" class="form-label">Harga Jual</label>
            <input
              ref="inputRef"
              type="text"
              inputmode="numeric"
              class="form-control"
              :class="v$.harga_jual.$error ? 'is-invalid' : ''"
              pattern="[0-9]*"
              v-model="form.harga_jual"
              placeholder="Harga Jual" />
            <div v-if="v$.harga_jual.$error" class="invalid-feedback">
              {{ v$.harga_jual.$errors[0].$message }}
            </div>
          </div>

          <div class="mb-3">
            <label for="stok" class="form-label">Stok</label>
            <input
              type="number"
              class="form-control"
              :class="v$.stok.$error ? 'is-invalid' : ''"
              v-model="form.stok"
              placeholder="Stok" />
            <div v-if="v$.stok.$error" class="invalid-feedback">
              {{ v$.stok.$errors[0].$message }}
            </div>
          </div>

          <button type="submit" class="btn btn-primary me-1">
            <i class="bx bx-save me-1"></i> Simpan
          </button>
          <RouterLink :to="{ name: 'barang.index' }" class="btn btn-secondary"
            ><i class="bx bx-left-arrow-alt me-1"></i> Kembali
          </RouterLink>
        </form>
      </div>
    </div>
  </div>
</template>
