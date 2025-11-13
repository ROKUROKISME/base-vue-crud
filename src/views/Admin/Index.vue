<script setup>
import { onBeforeMount, defineAsyncComponent, inject } from "vue";
import { useRouter } from "vue-router";
import Loader from "@/views/LoaderView.vue";
import { tanggal, tanggaldua } from "@/_helpers/tanggal";
import useUsers from "@/composables/admin";
import Swal from "sweetalert2";

const TableAdmin = defineAsyncComponent(() =>
  import("@/components/Tables/Admin.vue")
);

// Inject fungsi refreshPage
const refreshPage = inject("refreshPage");

const router = useRouter();
const { key, users, getUsers, getUserByName, destroyUser } = useUsers();

onBeforeMount(() => getUsers());

const filter = async () => {
  if (key.value) {
    await getUserByName();
  } else {
    await getUsers();
  }
};

const confirmDelete = async (id) => {
  try {
    const result = await destroyUser(id);
    await getUsers();
    Swal.fire("Deleted!", "Berhasil hapus data", "success");
  } catch (error) {
    Swal.fire("Deleted!", "Gagal hapus data.", "error");
  }
};

// const confirmDelete = async (id) => {
//   const result = await Swal.fire({
//     title: "Are you sure?",
//     text: "You want to delete it?",
//     icon: "warning",
//     showCancelButton: true,
//     confirmButtonColor: "#3085d6",
//     cancelButtonColor: "#d33",
//     confirmButtonText: "Yes!",
//     cancelButtonText: "Cancel!",
//   });

//   if (result.isConfirmed) {
//     try {
//       const result = await destroyUser(id);
//       await getUsers();
//       Swal.fire("Deleted!", "Berhasil hapus data", "success");
//     } catch (error) {
//       Swal.fire("Deleted!", "Gagal hapus data.", "error");
//     }
//   }
// };
</script>

<template>
  <div class="card">
    <h5 class="card-header">Halaman Admin</h5>
    <div class="card-body">
      <div class="mb-3 demo-inline-spacing">
        <div class="row justify-content-center">
          <div class="col-lg-6 col-md-6 col-sm-6">
            <router-link
              :to="{ name: 'admin.create' }"
              class="btn btn-outline-primary me-2"
              ><i class="bx bx-plus me-1"></i> Tambah</router-link
            >
            <button
              @click="refreshPage"
              type="button"
              class="btn btn-outline-warning">
              <i class="bx bx-refresh me-1"></i> Refresh
            </button>
          </div>
          <form @submit.prevent="filter" class="col-lg-6 col-md-6 col-sm-6">
            <div class="row justify-content-end">
              <div class="col-5">
                <input
                  name="nama"
                  type="search"
                  class="form-control"
                  v-model="key"
                  v-on:keyup="filter" />
              </div>
              <div class="col-2">
                <div class="mb-3">
                  <button type="submit" class="btn btn-info">Filter</button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>

      <Suspense>
        <template #default>
          <TableAdmin :users="users" @deleteUser="confirmDelete" />
        </template>
        <template #fallback>
          <div class="d-flex align-items-center justify-content-center h-100">
            <p><Loader /></p>
          </div>
        </template>
      </Suspense>

      <!-- <div class="table-responsive text-nowrap">
        <table id="" class="table table-bordered">
          <thead>
            <tr>
              <th>No</th>
              <th>Username</th>
              <th>Dibuat Tanggal</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(user, index) in users" :key="user.id">
              <td>{{ index + 1 }}</td>
              <td>{{ user.username }}</td>
              <td>{{ tanggaldua(user.createdAt) }}</td>
              <td>
                <button
                  type="button"
                  class="p-0 btn dropdown-toggle hide-arrow"
                  data-bs-toggle="dropdown">
                  <i class="bx bx-dots-vertical-rounded"></i>
                </button>
                <div class="dropdown-menu">
                  <router-link
                    :to="{
                      name: 'admin.edit',
                      params: {
                        id: user.id,
                      },
                    }"
                    class="dropdown-item"
                    ><i class="bx bx-edit-alt me-1"></i> Edit</router-link
                  >
                  <button class="dropdown-item" @click="confirmDelete(user.id)">
                    <i class="bx bx-trash me-1"></i>Delete
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div> -->
    </div>
  </div>
  <!-- <template #default> -->
</template>
