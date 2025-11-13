<script setup>
import { RouterLink } from "vue-router";
import useVuelidate from "@vuelidate/core";
import usePetugas from "@/composables/petugas";
import {
  required,
  minLength,
  maxLength,
  numeric,
  helpers,
} from "@vuelidate/validators";
import { onMounted, reactive, computed, ref, nextTick } from "vue";

const { user, storeUser, errors } = usePetugas();

const inputFocus = ref(null);
const focusInput = () => {
  nextTick(() => {
    inputFocus.value?.focus();
  });
};

onMounted(focusInput);

const form = ref({
  username: "",
  nama: "",
  jk: "",
  telp: "",
});

const rules = computed(() => ({
  username: {
    required: helpers.withMessage("Username harus diisi!!!", required),
    minLength: helpers.withMessage(
      "Username minimal 5 karakter!",
      minLength(3)
    ),
    maxLength: helpers.withMessage(
      "Username maksimal 30 karakter!",
      maxLength(30)
    ),
    noSpaces: helpers.withMessage(
      "Username tidak boleh mengandung spasi!",
      helpers.regex(/^\S+$/)
    ),
  },
  nama: {
    required: helpers.withMessage("Nama wajib diisi!", required),
    minLength: helpers.withMessage("Nama minimal 3 karakter!", minLength(3)),
    maxLength: helpers.withMessage("Nama maksimal 10 karakter!", maxLength(10)),
  },
  jk: {
    required: helpers.withMessage("Jenis Kelamin wajib dipilih!", required),
  },
  telp: {
    required: helpers.withMessage("Nomor Telepon wajib diisi!", required),
    numeric: helpers.withMessage("Nomor Telepon harus berupa angka!", numeric),
    minLength: helpers.withMessage(
      "Nomor Telepon minimal 11 karakter!",
      minLength(11)
    ),
    maxLength: helpers.withMessage(
      "Nomor Telepon maksimal 14 karakter!",
      maxLength(14)
    ),
  },
}));

const v$ = useVuelidate(rules, form);

const submitForm = async () => {
  const isValid = await v$.value.$validate();
  if (isValid) {
    await storeUser(form.value);
  }
};
</script>

<template>
  <div class="row justify-content-center">
    <div class="col-md-6">
      <div class="card mb-4">
        <h5 class="card-header">Tambah Petugas</h5>
        <form class="card-body" @submit.prevent="submitForm" method="post">
          <div class="mb-3">
            <label for="username" class="form-label">Username</label>
            <input
              ref="inputFocus"
              type="text"
              class="form-control"
              :class="v$.username.$error ? 'is-invalid' : ''"
              v-model="form.username"
              @keydown="allowOnlyNumbers"
              maxlength="30"
              placeholder="Username" />
            <div v-if="v$.username.$error" class="invalid-feedback">
              {{ v$.username.$errors[0].$message }}
            </div>
          </div>
          <div class="mb-3">
            <label for="nama" class="form-label">Nama Petugas</label>
            <input
              type="text"
              class="form-control"
              :class="v$.nama.$error ? 'is-invalid' : ''"
              v-model="form.nama"
              placeholder="Nama Petugas" />
            <div v-if="v$.nama.$error" class="invalid-feedback">
              {{ v$.nama.$errors[0].$message }}
            </div>
          </div>

          <div class="mb-3">
            <label for="jk" class="form-label">Jenis Kelamin</label>
            <select
              class="form-select"
              :class="v$.jk.$error ? 'is-invalid' : ''"
              v-model="form.jk">
              <option value="">Pilih</option>
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </select>
            <div v-if="v$.jk.$error" class="invalid-feedback">
              {{ v$.jk.$errors[0].$message }}
            </div>
          </div>

          <div class="mb-3">
            <label for="telp" class="form-label">Nomor Telepon</label>
            <input
              type="text"
              inputmode="numeric"
              class="form-control"
              :class="v$.telp.$error ? 'is-invalid' : ''"
              pattern="[0-9]*"
              v-model="form.telp"
              placeholder="Nomor Telepon" />
            <div v-if="v$.telp.$error" class="invalid-feedback">
              {{ v$.telp.$errors[0].$message }}
            </div>
          </div>

          <button type="submit" class="btn btn-primary me-1">
            <i class="bx bx-save me-1"></i> Simpan
          </button>
          <RouterLink :to="{ name: 'petugas.index' }" class="btn btn-secondary"
            ><i class="bx bx-left-arrow-alt me-1"></i> Kembali
          </RouterLink>
        </form>
      </div>
    </div>
  </div>
</template>
