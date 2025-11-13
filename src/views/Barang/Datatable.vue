<script setup>
import { onBeforeMount, ref, reactive, computed } from "vue";
import Vue3Datatable from "@bhplugin/vue3-datatable";
import "@bhplugin/vue3-datatable/dist/style.css";
import { useRouter } from "vue-router";
import useBarangs from "@/composables/barang";
import Swal from "sweetalert2";
import { rupiah } from "@/_helpers/currency";
import { tanggal, tanggaldua } from "@/_helpers/tanggal";
import { inject } from "vue";
import { useLoadingStore } from "@/stores/isLoading";
import Loader from "@/components/Loading.vue";

const isLoadingStore = useLoadingStore();

// Inject fungsi refreshPage
const refreshPage = inject("refreshPage");

const pdfContent = ref(null);
const pdfUrl = ref("");

const router = useRouter();
const { key, barangs, getBarangs, getBarangByName, destroyBarang } =
  useBarangs();

onBeforeMount(async () => await getBarangs());

const filter = async () => {
  if (key.value) {
    await getBarangByName();
    console.log(barangs);
  } else {
    await getBarangs();
  }
};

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
    try {
      const result = await destroyBarang(id);
      console.log(result);
      await getBarangs();
      Swal.fire("Deleted!", "Berhasil hapus data", "success");
    } catch (error) {
      Swal.fire("Deleted!", "Gagal hapus data.", "error");
    }
  }
};

const cols =
  ref([
    { field: "no", title: "No", width: "10px" },
    { field: "id", title: "ID", filter: false },
    {
      field: "barcode",
      title: "Barcode",
      headerClass: "justify-center",
      cellClass: "justify-center",
    },
    {
      field: "nama",
      title: "Nama",
    },
    { field: "hargaJual", title: "Harga Jual" },
    { field: "stok", title: "Stok", sort: false },
    { field: "createdAt", title: "Tanggal", type: "date" },
    { field: "actions", title: "Aksi", sort: false },
  ]) || [];

const barangsWithNo = computed(() => {
  return barangs.value.map((item, index) => ({
    no: index + 1,
    ...item,
  }));
});
</script>

<template>
  <div
    v-if="isLoadingStore.progressLoading"
    class="d-flex align-items-center justify-content-center h-100">
    <p><Loader /></p>
  </div>
  <div v-else class="card">
    <h5 class="card-header">Halaman Barang</h5>
    <div class="card-body">
      <div class="mb-3 demo-inline-spacing">
        <div class="row justify-content-center">
          <div class="col-lg-6 col-md-6 col-sm-6">
            <router-link
              :to="{ name: 'barang.create' }"
              class="btn btn-outline-primary me-2"
              ><i class="bx bx-plus me-1"></i> Tambah</router-link
            >
            <button
              @click="refreshPage"
              type="button"
              class="btn btn-outline-warning me-2">
              <i class="bx bx-refresh me-"></i> Refresh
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
                  v-on:keyup="filter"
                  placeholder="Search" />
              </div>
            </div>
          </form>
        </div>
      </div>
      <div id="" class="table-responsive text-nowrap">
        <vue3-datatable
          class="table table-bordered"
          skin="bh-table-bordered bh-table-hover bh-table-compact"
          :rows="barangsWithNo"
          :columns="cols"
          :stickyHeader="true"
          :stickyFirstColumn="true"
          :sortable="true"
          :pageSizeOptions="[5, 10, 15, 30, 50, 100]"
          paginationInfo="Tampil {0} dari {1} hingga {2}">
          <template #barcode="data">
            {{ data.value.barcode }}
          </template>
          <template #hargaJual="data">
            Rp{{ rupiah(data.value.hargaJual) }}
          </template>
          <template #createdAt="data">
            {{ tanggaldua(data.value.createdAt) }}
          </template>
          <template #actions="data">
            <!-- <button type="button" class="btn btn-sm btn-warning me-2">
              <i class="bx bx-pencil me-"></i> View
            </button> -->
            <router-link
              :to="{
                name: 'barang.edit',
                params: {
                  id: data.value.id,
                },
              }"
              class="btn btn-sm btn-warning me-2"
              ><i class="bx bx-pencil me-1"></i> Edit</router-link
            >
            <button
              type="button"
              class="btn btn-sm btn-danger me-2"
              @click="confirmDelete(data.value.id)">
              <i class="bx bx-trash me-"></i> Delete
            </button>
            <!-- <button
              type="button"
              class="p-0 btn dropdown-toggle hide-arrow"
              data-bs-toggle="dropdown">
              <i class="bx bx-dots-vertical-rounded">
                <div class="dropdown-menu">
                  <router-link class="dropdown-item"
                    ><i class="bx bx-edit-alt me-1"></i> Edit</router-link
                  >
                  <button
                    class="dropdown-item"
                    @click="confirmDelete(data.value.id)">
                    <i class="bx bx-trash me-1"></i>Delete
                  </button>
                </div>
              </i>
            </button> -->
          </template>
        </vue3-datatable>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pdf-content {
  padding: 20px;
  border: 1px solid #ccc;
  background: #fff;
  width: 300px;
}
</style>
