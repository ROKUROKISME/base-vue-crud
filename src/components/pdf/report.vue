<template>
  <div>
    <button @click="generatePDF">Download PDF</button>

    <div id="pdf-content" class="pdf-content">
      <h1>Hello Vue.js & jsPDF</h1>
      <p>Ini adalah contoh PDF dengan gambar di Vue.</p>
      <img src="https://via.placeholder.com/150" alt="Sample Image" />
    </div>
  </div>
</template>

<script>
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

export default {
  methods: {
    async generatePDF() {
      const doc = new jsPDF();

      // Tambahkan teks ke PDF
      doc.text("Hello, Vue.js!", 10, 10);

      // Ambil elemen HTML sebagai gambar
      const element = document.getElementById("pdf-content");
      const canvas = await html2canvas(element);
      const imgData = canvas.toDataURL("image/png");

      // Tambahkan gambar ke PDF
      doc.addImage(imgData, "PNG", 10, 20, 180, 100);

      // Simpan PDF
      doc.save("document.pdf");
    },
  },
};
</script>

<style scoped>
.pdf-content {
  padding: 20px;
  border: 1px solid #ccc;
  background: #fff;
  width: 300px;
}
</style>
