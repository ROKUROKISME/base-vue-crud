<script setup>
import { useRouter } from "vue-router";
import useVuelidate from "@vuelidate/core";
import { onMounted, ref, reactive, computed, nextTick } from "vue";
import { useCurrencyInput } from "vue-currency-input";
import {
  required,
  minLength,
  maxLength,
  numeric,
  helpers,
} from "@vuelidate/validators";
import useBarangs from "@/composables/barang";
import useKategori from "@/composables/kategori";
import useSupplier from "@/composables/supplier";

const router = useRouter();
const { barang, getBarang, updateBarang, errors } = useBarangs();
const { kategoris, getKategoris } = useKategori();
const { suppliers, getSuppliers } = useSupplier();

const inputFocus = ref(null);
const number = ref("");
const { inputRef } = useCurrencyInput({ currency: "IDR" });
const focusInput = () => {
  nextTick(() => {
    inputFocus.value?.focus();
  });
};

const props = defineProps({
  id: {
    required: true,
    type: String,
  },
});

onMounted(getBarang(props.id), getKategoris(), getSuppliers(), focusInput());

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
  kategoriId: {
    required: helpers.withMessage("Kategori wajib dipilih!", required),
  },
  supplierId: {
    required: helpers.withMessage("Supplier wajib dipilih!", required),
  },
  hargaJual: {
    required: helpers.withMessage("Harga jual wajib diisi!", required),
    numeric: helpers.withMessage("Harga jual harus berupa angka!", numeric),
  },
  stok: {
    required: helpers.withMessage("Stok wajib diisi!", required),
    numeric: helpers.withMessage("Stok harus berupa angka!", numeric),
  },
}));

const v$ = useVuelidate(rules, barang);

const submitForm = async () => {
  console.log(barang);
  const result = await v$.value.$validate();
  if (result) {
    await updateBarang(props.id, barang.value);
  }
};
</script>

<template>
  <div class="row justify-content-center">
    <div class="col-md-6">
      <div class="card mb-4">
        <h5 class="card-header">Ubah barang</h5>
        <form class="card-body" @submit.prevent="submitForm()" method="post">
          <div class="mb-3">
            <label for="barcode" class="form-label">Barcode</label>
            <input
              type="text"
              class="form-control"
              :class="v$.barcode.$error ? 'is-invalid' : ''"
              v-model="barang.barcode"
              @keydown="allowOnlyNumbers"
              maxlength="8"
              placeholder="Barcode" />
            <div v-if="v$.barcode.$error" class="invalid-feedback">
              {{ v$.barcode.$errors[0].$message }}
            </div>
          </div>
          <div class="mb-3">
            <label for="nama" class="form-label">Nama Barang</label>
            <input
              ref="inputFocus"
              type="text"
              class="form-control"
              :class="v$.nama.$error ? 'is-invalid' : ''"
              v-model="barang.nama"
              placeholder="Nama"
              autofocus />
            <div v-if="v$.nama.$error" class="invalid-feedback">
              {{ v$.nama.$errors[0].$message }}
            </div>
          </div>

          <div class="mb-3">
            <label for="kategoriId" class="form-label">Kategori</label>
            <select
              class="form-select"
              :class="v$.kategoriId.$error ? 'is-invalid' : ''"
              v-model="barang.kategoriId">
              <option disabled value="">Pilih</option>
              <option v-for="kat in kategoris" :key="kat" :value="kat.id">
                {{ kat.nama }}
              </option>
            </select>
            <div v-if="v$.kategoriId.$error" class="invalid-feedback">
              {{ v$.kategoriId.$errors[0].$message }}
            </div>
          </div>

          <div class="mb-3">
            <label for="supplierId" class="form-label">Supplier</label>
            <select
              class="form-select"
              :class="v$.supplierId.$error ? 'is-invalid' : ''"
              v-model="barang.supplierId">
              <option value="">Pilih</option>
              <option v-for="sup in suppliers" :key="sup" :value="sup.id">
                {{ sup.nama }}
              </option>
            </select>
            <div v-if="v$.supplierId.$error" class="invalid-feedback">
              {{ v$.supplierId.$errors[0].$message }}
            </div>
          </div>

          <div class="mb-3">
            <label for="hargaJual" class="form-label">Harga Jual</label>
            <input
              ref="inputRef"
              type="text"
              inputmode="numeric"
              class="form-control"
              :class="v$.hargaJual.$error ? 'is-invalid' : ''"
              v-model="barang.hargaJual"
              placeholder="Harga Jual" />
            <div v-if="v$.hargaJual.$error" class="invalid-feedback">
              {{ v$.hargaJual.$errors[0].$message }}
            </div>
          </div>

          <div class="mb-3">
            <label for="stok" class="form-label">Stok</label>
            <input
              type="number"
              class="form-control"
              :class="v$.stok.$error ? 'is-invalid' : ''"
              v-model="barang.stok"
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
