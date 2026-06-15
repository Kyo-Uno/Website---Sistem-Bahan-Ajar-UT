/* ============================================
   stock-table.js – <ba-stock-table>
   Indicator #1: Vue Component + Template
   Indicator #2: mustaches + v-text
   Indicator #3: v-if/v-else-if/v-else + v-show
   Indicator #4: v-bind + computed + methods
   Indicator #5: watcher (dependent filter)
   Indicator #6: v-for with zero-based index
   Indicator #7: filters (rupiah, satuan)
   Indicator #8: props + custom element
   ============================================ */

Vue.component('ba-stock-table', {
  template: '#tpl-stock',
  props: {
    items: {
      type: Array,
      required: true
    },
    upbjjList: {
      type: Array,
      default: function () { return []; }
    },
    kategoriList: {
      type: Array,
      default: function () { return []; }
    }
  },
  data: function () {
    return {
      // Filter state
      selectedUpbjj: '',
      selectedKategori: '',
      showLowStock: false,
      searchQuery: '',
      sortBy: '',
      sortDir: 'asc',

      // CRUD state
      showAddForm: false,
      newItem: this.createEmptyItem(),

      // Edit state
      editingIndex: -1,
      editForm: {},

      // Delete state
      showDeleteModal: false,
      deleteIndex: -1
    };
  },
  computed: {
    /**
     * Filtered and sorted items (reactive chain)
     * Indicator #4: computed property
     */
    filteredItems: function () {
      var self = this;
      var result = this.items.slice(); // copy array

      // Filter by UPBJJ
      if (self.selectedUpbjj) {
        result = result.filter(function (item) {
          return item.upbjj === self.selectedUpbjj;
        });
      }

      // Filter by Kategori (dependent on UPBJJ)
      if (self.selectedKategori) {
        result = result.filter(function (item) {
          return item.kategori === self.selectedKategori;
        });
      }

      // Filter low stock
      if (self.showLowStock) {
        result = result.filter(function (item) {
          return item.qty < item.safety || item.qty === 0;
        });
      }

      // Search
      if (self.searchQuery) {
        var q = self.searchQuery.toLowerCase();
        result = result.filter(function (item) {
          return item.kode.toLowerCase().indexOf(q) !== -1 ||
                 item.judul.toLowerCase().indexOf(q) !== -1;
        });
      }

      // Sort
      if (self.sortBy) {
        result.sort(function (a, b) {
          var valA = a[self.sortBy];
          var valB = b[self.sortBy];
          if (typeof valA === 'string') {
            valA = valA.toLowerCase();
            valB = valB.toLowerCase();
          }
          if (valA < valB) return self.sortDir === 'asc' ? -1 : 1;
          if (valA > valB) return self.sortDir === 'asc' ? 1 : -1;
          return 0;
        });
      }

      return result;
    },
    /**
     * Available categories based on selected UPBJJ (dependent filter)
     */
    availableKategori: function () {
      if (!this.selectedUpbjj) return [];
      var upbjj = this.selectedUpbjj;
      var categories = {};
      this.items.forEach(function (item) {
        if (item.upbjj === upbjj) {
          categories[item.kategori] = true;
        }
      });
      return Object.keys(categories);
    },
    totalFiltered: function () {
      return this.filteredItems.length;
    }
  },
  watch: {
    /**
     * Indicator #5: Watcher
     * When selectedUpbjj changes, reset selectedKategori (dependent filter)
     */
    selectedUpbjj: function (newVal) {
      this.selectedKategori = '';
    }
  },
  methods: {
    createEmptyItem: function () {
      return {
        kode: '',
        judul: '',
        kategori: '',
        upbjj: '',
        lokasiRak: '',
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: ''
      };
    },

    // ----- Sort -----
    toggleSort: function (field) {
      if (this.sortBy === field) {
        this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        this.sortBy = field;
        this.sortDir = 'asc';
      }
    },
    getSortIcon: function (field) {
      if (this.sortBy !== field) return '⇅';
      return this.sortDir === 'asc' ? '↑' : '↓';
    },

    // ----- Reset Filter -----
    resetFilters: function () {
      this.selectedUpbjj = '';
      this.selectedKategori = '';
      this.showLowStock = false;
      this.searchQuery = '';
      this.sortBy = '';
      this.sortDir = 'asc';
    },

    // ----- CREATE -----
    toggleAddForm: function () {
      this.showAddForm = !this.showAddForm;
      if (this.showAddForm) {
        this.newItem = this.createEmptyItem();
      }
    },
    addStok: function () {
      // Validation
      if (!this.newItem.kode || !this.newItem.judul || !this.newItem.kategori ||
          !this.newItem.upbjj || !this.newItem.lokasiRak) {
        alert('Semua field wajib diisi!');
        return;
      }
      if (this.newItem.harga <= 0 || this.newItem.qty < 0 || this.newItem.safety < 0) {
        alert('Harga harus > 0, Qty dan Safety harus >= 0!');
        return;
      }
      // Emit to parent to add
      this.$emit('add-item', Object.assign({}, this.newItem, {
        harga: Number(this.newItem.harga),
        qty: Number(this.newItem.qty),
        safety: Number(this.newItem.safety)
      }));
      this.newItem = this.createEmptyItem();
      this.showAddForm = false;
    },

    // ----- UPDATE -----
    startEdit: function (index) {
      this.editingIndex = index;
      // Find the original item by matching from filteredItems back to items
      var item = this.filteredItems[index];
      this.editForm = Object.assign({}, item);
    },
    saveEdit: function () {
      if (!this.editForm.kode || !this.editForm.judul) {
        alert('Kode dan Judul wajib diisi!');
        return;
      }
      this.editForm.harga = Number(this.editForm.harga);
      this.editForm.qty = Number(this.editForm.qty);
      this.editForm.safety = Number(this.editForm.safety);
      this.$emit('update-item', Object.assign({}, this.editForm));
      this.editingIndex = -1;
      this.editForm = {};
    },
    cancelEdit: function () {
      this.editingIndex = -1;
      this.editForm = {};
    },

    // ----- DELETE -----
    confirmDelete: function (index) {
      this.deleteIndex = index;
      this.showDeleteModal = true;
    },
    doDelete: function () {
      var item = this.filteredItems[this.deleteIndex];
      this.$emit('delete-item', item.kode);
      this.showDeleteModal = false;
      this.deleteIndex = -1;
    },
    cancelDelete: function () {
      this.showDeleteModal = false;
      this.deleteIndex = -1;
    },
    getDeleteItemName: function () {
      if (this.deleteIndex >= 0 && this.deleteIndex < this.filteredItems.length) {
        var item = this.filteredItems[this.deleteIndex];
        return item.kode + ' – ' + item.judul;
      }
      return '';
    }
  }
});
