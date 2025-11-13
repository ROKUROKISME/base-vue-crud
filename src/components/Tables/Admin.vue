<script setup lang="ts">
import { defineProps, defineEmits } from "vue";
import { tanggal, tanggaldua } from "@/_helpers/tanggal";
import Swal from "sweetalert2";

const props = defineProps({
  users: Array,
});

const emit = defineEmits(["deleteUser"]);

const confirmDelete = async (id) => {
  const result = await Swal.fire({
    title: "Are you sure?",
    text: "You want to delete it?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes!",
    cancelButtonText: "Cancel!",
  });

  if (result.isConfirmed) {
    emit("deleteUser", id);
  }
};
</script>
<template>
  <div>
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
        <tr v-for="(user, index) in users" :key="user">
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
  </div>
</template>
