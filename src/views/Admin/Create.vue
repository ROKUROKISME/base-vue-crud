<script setup>
import { RouterLink } from "vue-router";
import useVuelidate from "@vuelidate/core";
import useAdmin from "@/composables/admin";
import { required, minLength, maxLength, helpers } from "@vuelidate/validators";
import { onMounted, reactive, computed, ref, nextTick } from "vue";

const { user, storeUser, errors } = useAdmin();
const passwordRegex = /^[A-Z][A-Za-z0-9]*\d+[A-Za-z0-9]*$/;

const inputFocus = ref(null);
const focusInput = () => {
  nextTick(() => {
    inputFocus.value?.focus();
  });
};

onMounted(focusInput);

const form = ref({
  username: "",
  password: "",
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
  password: {
    required: helpers.withMessage("Password wajib diisi!", required),
    minLength: helpers.withMessage(
      "Password minimal 5 karakter!",
      minLength(5)
    ),
    maxLength: helpers.withMessage(
      "Password maksimal 30 karakter!",
      maxLength(30)
    ),
    pattern: helpers.withMessage(
      "Password harus diawali huruf kapital dan mengandung angka!",
      helpers.regex(passwordRegex)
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
        <h5 class="card-header">Tambah Admin</h5>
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
            <label for="password" class="form-label">Password</label>
            <input
              type="text"
              class="form-control"
              :class="v$.password.$error ? 'is-invalid' : ''"
              v-model="form.password"
              placeholder="********" />
            <div v-if="v$.password.$error" class="invalid-feedback">
              {{ v$.password.$errors[0].$message }}
            </div>
          </div>

          <button type="submit" class="btn btn-primary me-1">
            <i class="bx bx-save me-1"></i> Simpan
          </button>
          <RouterLink :to="{ name: 'admin.index' }" class="btn btn-secondary"
            ><i class="bx bx-left-arrow-alt me-1"></i> Kembali
          </RouterLink>
        </form>
      </div>
    </div>
  </div>
</template>
