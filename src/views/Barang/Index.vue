<script setup>
import { ref, reactive, onBeforeMount, inject } from "vue";
import { useRouter } from "vue-router";
import useBarangs from "@/composables/barang";
import Swal from "sweetalert2";
import { rupiah } from "@/_helpers/currency";
import { tanggal, tanggaldua } from "@/_helpers/tanggal";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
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

const previewPDF = async () => {
  if (!pdfContent.value) return;

  // Konversi elemen HTML ke canvas
  const canvas = await html2canvas(pdfContent.value);
  const imgData = canvas.toDataURL("image/png");

  // Buat dokumen PDF
  const doc = new jsPDF("p", "mm", "a4");
  const imgWidth = 190;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  doc.addImage(imgData, "PNG", 10, 10, imgWidth, imgHeight);
  const pdfBlob = doc.output("blob");
  const pdfUrl = URL.createObjectURL(pdfBlob);

  // Buka tab baru untuk preview
  window.open(pdfUrl, "_blank");
};

const filter = async () => {
  if (key.value) {
    console.log("INI ADA ISI");
    await getBarangByName();
  } else {
    console.log("INI KOSONG");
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
            <router-link
              :to="{ name: 'barang.cetak' }"
              target="_blank"
              class="btn btn-outline-success me-2"
              ><i class="bx bxs-file-pdf me-1"></i> Preview PDF</router-link
            >
            <!-- <button
              @click="generatePDF"
              type="button"
              class="btn btn-outline-success">
              <i class="bx bxs-file-pdf me-1"></i> PDF
            </button> -->
            <!-- <button
              @click="previewPDF"
              type="button"
              class="btn btn-outline-success">
              <i class="bx bxs-file-pdf me-1"></i> Preview PDF
            </button> -->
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
      <div ref="pdfContent" class="table-responsive text-nowrap">
        <table id="" class="table table-bordered">
          <thead>
            <tr>
              <th>No</th>
              <th>Kode</th>
              <th>Nama</th>
              <th>Harga Jual</th>
              <th>Stok</th>
              <th>Tanggal</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(barang, index) in barangs" :key="barang.id">
              <td>{{ index + 1 }}</td>
              <td>{{ barang.barcode }}</td>
              <td>{{ barang.nama }}</td>
              <td>Rp{{ rupiah(barang.hargaJual) }}</td>
              <td>{{ barang.stok }}</td>
              <td>{{ tanggaldua(barang.createdAt) }}</td>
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
                      name: 'barang.edit',
                      params: {
                        id: barang.id,
                      },
                    }"
                    class="dropdown-item"
                    ><i class="bx bx-edit-alt me-1"></i> Edit</router-link
                  >
                  <button
                    class="dropdown-item"
                    @click="confirmDelete(barang.id)"
                    name="Delete">
                    <i class="bx bx-trash me-1"></i>Delete
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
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
