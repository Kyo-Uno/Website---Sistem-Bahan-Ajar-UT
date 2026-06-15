/* ============================================
   do-tracking.js – <do-tracking>
   Indicator #2: v-text
   Indicator #3: v-if / v-else / v-show
   Indicator #4: v-model + computed + methods
   Indicator #5: watcher (selectedPaket → show detail)
   Indicator #6: v-for named key + index
   Indicator #7: filters (rupiah, tanggal)
   Indicator #8: props + custom element
   ============================================ */

Vue.component('do-tracking', {
  template: '#tpl-tracking',
  props: {
    trackingData: {
      type: Array,
      default: function () { return []; }
    },
    pengirimanList: {
      type: Array,
      default: function () { return []; }
    },
    paketList: {
      type: Array,
      default: function () { return []; }
    }
  },
  data: function () {
    return {
      // Search
      searchQuery: '',
      foundDO: null,
      foundDOKey: '',
      searched: false,

      // Add DO form
      showAddForm: false,
      newDO: this.createEmptyDO(),

      // Add progress
      showProgressForm: false,
      newProgressKeterangan: ''
    };
  },
  computed: {
    /**
     * Auto-generate next DO number
     * Format: DO{Year}-{SequenceNumber}
     */
    nextDONumber: function () {
      var year = new Date().getFullYear();
      var maxSeq = 0;
      this.trackingData.forEach(function (item) {
        var keys = Object.keys(item);
        keys.forEach(function (key) {
          // Extract sequence from e.g. "DO2025-0001"
          var match = key.match(/^DO(\d{4})-(\d+)$/);
          if (match) {
            var seq = parseInt(match[2], 10);
            if (seq > maxSeq) maxSeq = seq;
          }
        });
      });
      var nextSeq = String(maxSeq + 1).padStart(3, '0');
      return 'DO' + year + '-' + nextSeq;
    },

    /**
     * Get selected paket detail
     */
    selectedPaketDetail: function () {
      if (!this.newDO.paket) return null;
      var kode = this.newDO.paket;
      for (var i = 0; i < this.paketList.length; i++) {
        if (this.paketList[i].kode === kode) {
          return this.paketList[i];
        }
      }
      return null;
    },

    /**
     * Total harga from selected paket
     */
    totalHarga: function () {
      if (this.selectedPaketDetail) {
        return this.selectedPaketDetail.harga;
      }
      return 0;
    }
  },
  watch: {
    /**
     * Indicator #5: Watcher
     * When paket selection changes, auto-set total
     */
    'newDO.paket': function (newVal) {
      if (this.selectedPaketDetail) {
        this.newDO.total = this.selectedPaketDetail.harga;
      } else {
        this.newDO.total = 0;
      }
    }
  },
  methods: {
    createEmptyDO: function () {
      return {
        nim: '',
        nama: '',
        status: 'Menunggu Pengiriman',
        ekspedisi: '',
        paket: '',
        tanggalKirim: '',
        total: 0,
        perjalanan: []
      };
    },

    // ----- SEARCH -----
    searchDO: function () {
      this.searched = true;
      this.foundDO = null;
      this.foundDOKey = '';

      if (!this.searchQuery.trim()) return;

      var q = this.searchQuery.trim().toLowerCase();

      for (var i = 0; i < this.trackingData.length; i++) {
        var entry = this.trackingData[i];
        var keys = Object.keys(entry);
        for (var j = 0; j < keys.length; j++) {
          var doKey = keys[j];
          var doData = entry[doKey];
          // Search by DO number or NIM
          if (doKey.toLowerCase().indexOf(q) !== -1 ||
              (doData.nim && doData.nim.toLowerCase().indexOf(q) !== -1)) {
            this.foundDO = doData;
            this.foundDOKey = doKey;
            return;
          }
        }
      }
    },
    clearSearch: function () {
      this.searchQuery = '';
      this.foundDO = null;
      this.foundDOKey = '';
      this.searched = false;
    },

    // ----- ADD DO -----
    toggleAddForm: function () {
      this.showAddForm = !this.showAddForm;
      if (this.showAddForm) {
        this.newDO = this.createEmptyDO();
      }
    },
    addDO: function () {
      // Validation
      if (!this.newDO.nim || !this.newDO.nama || !this.newDO.ekspedisi || !this.newDO.paket) {
        alert('Semua field wajib diisi!');
        return;
      }

      var doNumber = this.nextDONumber;

      // Build tanggal kirim
      var tgl = this.newDO.tanggalKirim;
      if (!tgl) {
        tgl = new Date().toISOString().split('T')[0];
      }

      var newEntry = {};
      newEntry[doNumber] = {
        nim: this.newDO.nim,
        nama: this.newDO.nama,
        status: 'Menunggu Pengiriman',
        ekspedisi: this.getEkspedisiNama(this.newDO.ekspedisi),
        tanggalKirim: tgl,
        paket: this.newDO.paket,
        total: this.totalHarga,
        perjalanan: []
      };

      this.$emit('add-tracking', newEntry);
      this.newDO = this.createEmptyDO();
      this.showAddForm = false;
    },
    getEkspedisiNama: function (kode) {
      for (var i = 0; i < this.pengirimanList.length; i++) {
        if (this.pengirimanList[i].kode === kode) {
          return this.pengirimanList[i].nama;
        }
      }
      return kode;
    },

    // ----- ADD PROGRESS -----
    toggleProgressForm: function () {
      this.showProgressForm = !this.showProgressForm;
      this.newProgressKeterangan = '';
    },
    addProgress: function () {
      if (!this.newProgressKeterangan.trim()) {
        alert('Keterangan wajib diisi!');
        return;
      }

      var now = new Date();
      var waktu = now.getFullYear() + '-' +
        String(now.getMonth() + 1).padStart(2, '0') + '-' +
        String(now.getDate()).padStart(2, '0') + ' ' +
        String(now.getHours()).padStart(2, '0') + ':' +
        String(now.getMinutes()).padStart(2, '0') + ':' +
        String(now.getSeconds()).padStart(2, '0');

      var newProgress = {
        waktu: waktu,
        keterangan: this.newProgressKeterangan.trim()
      };

      this.$emit('add-progress', {
        doKey: this.foundDOKey,
        progress: newProgress
      });

      // Update local foundDO
      if (this.foundDO && this.foundDO.perjalanan) {
        this.foundDO.perjalanan.push(newProgress);
      }

      this.newProgressKeterangan = '';
      this.showProgressForm = false;
    }
  }
});
