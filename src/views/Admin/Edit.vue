<script setup>
import useVuelidate from "@vuelidate/core";
import { onMounted, reactive, computed, ref, nextTick } from "vue";
import { required, minLength, maxLength, helpers } from "@vuelidate/validators";
import useUsers from "@/composables/admin";

const { user, getUser, updateUser, errors } = useUsers();
const passwordRegex = /^[A-Z][A-Za-z0-9]*\d+[A-Za-z0-9]*$/;

onMounted(() => getUser(props.id));

const props = defineProps({
  id: {
    required: true,
    type: String,
  },
});

const rules = computed(() => ({
  username: {
    required: helpers.withMessage("Username harus diisi!!!", required),
    minLength: helpers.withMessage(
      "Username minimal 3 karakter!",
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
    // required: helpers.withMessage("Password wajib diisi!", required),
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

const v$ = useVuelidate(rules, user);

const submitForm = async () => {
  console.log(user);

  const result = await v$.value.$validate();
  if (result) {
    await updateUser(props.id, user);
  }
};
</script>

<template>
  <div class="row justify-content-center">
    <div class="col-md-6">
      <div class="card mb-4">
        <h5 class="card-header">Ubah Admin</h5>
        <!-- <form class="card-body" @submit.prevent="updateUser($route.params.id)" method="post"> -->
        <form class="card-body" @submit.prevent="submitForm" method="post">
          <div class="mb-3">
            <label for="username" class="form-label">Username</label>
            <input
              type="text"
              class="form-control"
              :class="v$.username.$error ? 'is-invalid' : ''"
              name="username"
              id="username"
              placeholder="Username"
              v-model="user.username" />
            <div v-if="v$.username.$error" class="invalid-feedback">
              {{ v$.username.$errors[0].$message }}
            </div>
          </div>

          <div class="mb-3">
            <label for="password" class="form-label"
              >Password
              <sup>*<i>Kosongkan jika tidak ingin mengubah</i></sup></label
            >
            <input
              type="text"
              class="form-control"
              :class="v$.password.$error ? 'is-invalid' : ''"
              name="password"
              id="password"
              v-model="user.password"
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
