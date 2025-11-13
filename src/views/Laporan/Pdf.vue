<template>
  <div class="card">
    <h3 class="card-header">Laporan Transaksi</h3>
    <h5 class="card-header">Tanggal Cetak : {{ tanggaldua(Date.now()) }}</h5>
    <div class="card-body">
      <div ref="pdfContent" class="table-responsive text-nowrap">
        <table id="" class="table table-bordered">
          <thead>
            <tr>
              <th>No</th>
              <th>TRX-ID</th>
              <th>Nama Petugas</th>
              <th>Total Transaksi</th>
              <th>Tanggal</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(data, index) in laporans" :key="data.id">
              <td>{{ index + 1 }}</td>
              <td>TRX-{{ data.id }}</td>
              <td>{{ data.petugas.nama }}</td>
              <td>Rp{{ rupiah(data.total) }}</td>
              <td>{{ tanggaldua(data.createdAt) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onBeforeMount, ref } from "vue";
import useLaporans from "@/composables/laporan-transaksi";
import { rupiah } from "@/_helpers/currency";
import { tanggal, tanggaldua } from "@/_helpers/tanggal";
import { useRoute } from "vue-router";
const route = useRoute();
const dateA = route.query.from;
const dateB = route.query.to;

const pdfContent = ref(null);

const { laporans, getLaporanFromTo } = useLaporans();

onBeforeMount(async () => await getLaporanFromTo(dateA, dateB));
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
