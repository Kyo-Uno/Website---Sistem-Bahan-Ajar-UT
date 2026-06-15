/* ============================================
   status-badge.js – <status-badge>
   Indicator #3: v-if / v-else-if / v-else
   Indicator #4: v-bind:class
   ============================================ */

Vue.component('status-badge', {
  props: {
    qty: {
      type: Number,
      required: true
    },
    safety: {
      type: Number,
      required: true
    },
    catatan: {
      type: String,
      default: ''
    }
  },
  template: '\
    <div class="tooltip-wrap">\
      <span v-if="qty >= safety"\
            v-bind:class="[\'status-badge\', \'status-aman\']">\
        ✅ Aman\
      </span>\
      <span v-else-if="qty > 0"\
            v-bind:class="[\'status-badge\', \'status-menipis\']">\
        ⚠️ Menipis\
      </span>\
      <span v-else\
            v-bind:class="[\'status-badge\', \'status-kosong\']">\
        🚫 Kosong\
      </span>\
      <div v-if="catatan"\
           class="tooltip-content"\
           v-html="catatan"></div>\
    </div>'
});
