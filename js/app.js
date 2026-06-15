/* ============================================
   app.js – Vue Root Instance
   Indicator #7: Vue.filter (rupiah, satuan, tanggal)
   ============================================ */

// ---------- Global Filters ----------

/**
 * Indicator #7: Filter – Format currency (Rp)
 * Usage: {{ harga | rupiah }}
 * Output: "Rp 65.000"
 */
Vue.filter('rupiah', function (value) {
  if (!value && value !== 0) return 'Rp 0';
  var num = Number(value);
  return 'Rp ' + num.toLocaleString('id-ID');
});

/**
 * Indicator #7: Filter – Format unit (buah)
 * Usage: {{ qty | satuan }}
 * Output: "28 buah"
 */
Vue.filter('satuan', function (value) {
  if (!value && value !== 0) return '0 buah';
  return Number(value) + ' buah';
});

/**
 * Indicator #7: Filter – Format date (tanggal)
 * Usage: {{ date | tanggal }}
 * Output: "25 Agustus 2025"
 */
Vue.filter('tanggal', function (value) {
  if (!value) return '-';
  var bulanList = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  var d;
  if (typeof value === 'string') {
    // Handle "2025-08-25" or "2025-08-25 10:12:20"
    var parts = value.split(' ')[0].split('-');
    d = new Date(parts[0], parts[1] - 1, parts[2]);
  } else {
    d = new Date(value);
  }
  if (isNaN(d.getTime())) return value;
  return d.getDate() + ' ' + bulanList[d.getMonth()] + ' ' + d.getFullYear();
});

// ---------- Vue Root Instance ----------

var app = new Vue({
  el: '#app',
  data: {
    // Tab state
    currentTab: 'stok', // 'stok' | 'tracking' | 'order'

    // Data from JSON
    stok: [],
    tracking: [],
    upbjjList: [],
    kategoriList: [],
    pengirimanList: [],
    paket: [],

    // Loading state
    isLoading: true,
    loadError: ''
  },
  created: function () {
    this.loadData();
  },
  methods: {
    /**
     * Load data from JSON via DataService
     */
    loadData: function () {
      var self = this;
      self.isLoading = true;
      DataService.fetchData()
        .then(function (data) {
          self.stok = data.stok || [];
          self.tracking = data.tracking || [];
          self.upbjjList = data.upbjjList || [];
          self.kategoriList = data.kategoriList || [];
          self.pengirimanList = data.pengirimanList || [];
          self.paket = data.paket || [];
          self.isLoading = false;
        })
        .catch(function (err) {
          self.loadError = 'Gagal memuat data: ' + err.message;
          self.isLoading = false;
        });
    },

    /**
     * Switch tab
     */
    switchTab: function (tab) {
      this.currentTab = tab;
    },

    // ----- Stock CRUD handlers -----

    handleAddItem: function (newItem) {
      this.stok.push(newItem);
    },

    handleUpdateItem: function (updatedItem) {
      for (var i = 0; i < this.stok.length; i++) {
        if (this.stok[i].kode === updatedItem.kode) {
          // Use Vue.set to ensure reactivity
          Vue.set(this.stok, i, updatedItem);
          break;
        }
      }
    },

    handleDeleteItem: function (kode) {
      this.stok = this.stok.filter(function (item) {
        return item.kode !== kode;
      });
    },

    // ----- Tracking handlers -----

    handleAddTracking: function (newEntry) {
      this.tracking.push(newEntry);
    },

    handleAddProgress: function (payload) {
      // Find the tracking entry and add progress
      for (var i = 0; i < this.tracking.length; i++) {
        var entry = this.tracking[i];
        if (entry[payload.doKey]) {
          entry[payload.doKey].perjalanan.push(payload.progress);
          // Force reactivity
          Vue.set(this.tracking, i, Object.assign({}, entry));
          break;
        }
      }
    },

    // ----- Order handler -----

    handleSubmitOrder: function (orderData) {
      console.log('[App] Order submitted:', orderData);
      alert('Pesanan berhasil dikirim!\n\nNIM: ' + orderData.nim +
            '\nNama: ' + orderData.nama +
            '\nPaket: ' + orderData.paket +
            '\nTotal: Rp ' + orderData.total.toLocaleString('id-ID'));
    }
  }
});
