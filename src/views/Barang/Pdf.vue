<template>
  <div class="card">
    <h3 class="card-header">Laporan Stok Barang</h3>
    <h5 class="card-header">Tanggal Cetak : {{ tanggaldua(Date.now()) }}</h5>
    <div class="card-body">
      <div ref="pdfContent" class="table-responsive text-nowrap">
        <table id="" class="table table-bordered">
          <thead>
            <tr>
              <th>No</th>
              <th>Kode</th>
              <th>Nama</th>
              <th>Harga Jual</th>
              <th>Stok</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(barang, index) in barangs" :key="barang.id">
              <td>{{ index + 1 }}</td>
              <td>{{ barang.barcode }}</td>
              <td>{{ barang.nama }}</td>
              <td>Rp{{ rupiah(barang.hargaJual) }}</td>
              <td>{{ barang.stok }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onBeforeMount } from "vue";
import useBarangs from "@/composables/barang";
import { rupiah } from "@/_helpers/currency";
import { ref } from "vue";
import { tanggal, tanggaldua } from "@/_helpers/tanggal";

const pdfContent = ref(null);

const { barangs, getBarangs } = useBarangs();

onBeforeMount(async () => await getBarangs());
onBeforeMount(async () => await previewPDF());

const printPage = () => {
  window.print(); // Membuka print dialog browser
};

printPage();
</script>

<style scoped>
.pdf-content {
  padding: 20px;
  border: 1px solid #ccc;
  background: #fff;
  width: 300px;
}
</style>
