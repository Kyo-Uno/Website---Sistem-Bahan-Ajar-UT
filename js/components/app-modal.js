/* ============================================
   app-modal.js – <app-modal>
   Indicator #3: v-show
   Indicator #8: Custom Element with props + slot
   ============================================ */

Vue.component('app-modal', {
  props: {
    show: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: 'Konfirmasi'
    }
  },
  template: '#tpl-modal',
  methods: {
    close: function () {
      this.$emit('close');
    },
    confirm: function () {
      this.$emit('confirm');
    }
  }
});
