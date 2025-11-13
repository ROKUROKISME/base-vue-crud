<script setup>
import { onBeforeMount, ref, watch, inject } from "vue";
import { useRouter, useRoute } from "vue-router";
import useLaporans from "@/composables/laporan-transaksi";
import { rupiah } from "@/_helpers/currency";
import { tanggal, tanggaldua } from "@/_helpers/tanggal";

const refreshPage = inject("refreshPage");
const router = useRouter();
const route = useRoute();
const { key, laporans, getLaporans, getLaporanFromTo } = useLaporans();
const today = new Date().toISOString().split("T")[0];
const dateA = ref(today);
const dateB = ref(today);

onBeforeMount(() => getLaporans());

const filterLaporan = async () => {
  router.push({ query: { from: dateA.value, to: dateB.value } });
  await getLaporanFromTo(dateA.value, dateB.value);
};

const refresh = () => {
  window.location.reload();
};
</script>
<template>
  <div class="card">
    <h5 class="card-header">Halaman Laporan</h5>
    <div class="card-body">
      <div class="mb-3 demo-inline-spacing">
        <div class="row justify-content-center">
          <div class="col-lg-6 col-md-6 col-sm-6">
            <router-link
              :to="{
                name: 'laporan.cetak',
                query: { from: dateA, to: dateB },
              }"
              target="_blank"
              class="btn btn-outline-success me-2"
              ><i class="bx bxs-file-pdf me-1"></i> Preview PDF</router-link
            >
            <button @click="refreshPage" type="button" class="btn btn-outline-warning">
              <i class="bx bx-refresh me-1"></i> Refresh
            </button>
          </div>
          <div class="col-lg-6 col-md-6 col-sm-6">
            <div class="row justify-content-end">
              <div class="col-5">
                <input name="nama" type="date" class="form-control" v-model="dateA" />
              </div>
              <div class="col-5">
                <input name="nama" type="date" class="form-control" v-model="dateB" />
              </div>
              <div class="col-2">
                <div class="mb-3">
                  <button @click="filterLaporan" class="btn btn-info">Filter</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="table-responsive text-nowrap">
        <table id="" class="table table-bordered">
          <thead>
            <tr>
              <th>No</th>
              <th>TRX-ID</th>
              <th>Nama Petugas</th>
              <th>Total Transaksi</th>
              <th>Tanggal</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(data, index) in laporans" :key="data.id">
              <td>{{ index + 1 }}</td>
              <td>TRX-{{ data.id }}</td>
              <td>{{ data.petugas.nama }}</td>
              <td>Rp{{ rupiah(data.total) }}</td>
              <td>{{ tanggaldua(data.createdAt) }}</td>
              <td>
                <router-link
                  target="_blank"
                  to="/barang"
                  class="btn btn-primary btn-block btn-sm"
                >
                  <i class="bx bx-file"></i>
                  Nota
                </router-link>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
