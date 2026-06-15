/* ============================================
   order-form.js – <order-form>
   Indicator #4: v-model + computed + methods
   Indicator #5: watcher
   Indicator #8: props + custom element
   ============================================ */

Vue.component('order-form', {
  template: '#tpl-order',
  props: {
    stokList: {
      type: Array,
      default: function () { return []; }
    },
    paketList: {
      type: Array,
      default: function () { return []; }
    },
    upbjjList: {
      type: Array,
      default: function () { return []; }
    },
    pengirimanList: {
      type: Array,
      default: function () { return []; }
    }
  },
  data: function () {
    return {
      form: {
        nim: '',
        nama: '',
        upbjj: '',
        paket: '',
        pengiriman: '',
        catatan: ''
      },
      submitted: false,
      orderSuccess: false
    };
  },
  computed: {
    selectedPaketDetail: function () {
      if (!this.form.paket) return null;
      var kode = this.form.paket;
      for (var i = 0; i < this.paketList.length; i++) {
        if (this.paketList[i].kode === kode) {
          return this.paketList[i];
        }
      }
      return null;
    },
    totalHarga: function () {
      if (this.selectedPaketDetail) {
        return this.selectedPaketDetail.harga;
      }
      return 0;
    },
    isFormValid: function () {
      return this.form.nim.trim() !== '' &&
             this.form.nama.trim() !== '' &&
             this.form.upbjj !== '' &&
             this.form.paket !== '' &&
             this.form.pengiriman !== '';
    },
    selectedPengirimanNama: function () {
      if (!this.form.pengiriman) return '';
      for (var i = 0; i < this.pengirimanList.length; i++) {
        if (this.pengirimanList[i].kode === this.form.pengiriman) {
          return this.pengirimanList[i].nama;
        }
      }
      return '';
    }
  },
  watch: {
    'form.paket': function (newVal) {
      // Watcher: when paket changes, could trigger side effects
      if (newVal) {
        console.log('[OrderForm] Paket dipilih:', newVal);
      }
    }
  },
  methods: {
    submitOrder: function () {
      this.submitted = true;
      if (!this.isFormValid) {
        return;
      }
      // Emit order to parent
      this.$emit('submit-order', {
        nim: this.form.nim,
        nama: this.form.nama,
        upbjj: this.form.upbjj,
        paket: this.form.paket,
        pengiriman: this.form.pengiriman,
        catatan: this.form.catatan,
        total: this.totalHarga
      });
      this.orderSuccess = true;
    },
    resetForm: function () {
      this.form = {
        nim: '',
        nama: '',
        upbjj: '',
        paket: '',
        pengiriman: '',
        catatan: ''
      };
      this.submitted = false;
      this.orderSuccess = false;
    }
  }
});
