/* ============================================
   api.js – Data Service
   Fetch JSON data from dataBahanAjar.json
   ============================================ */

var DataService = {
  /**
   * Fetch all data from the JSON file
   * @returns {Promise<Object>} Parsed JSON data
   */
  fetchData: function () {
    return fetch('data/dataBahanAjar.json')
      .then(function (response) {
        if (!response.ok) {
          throw new Error('Gagal memuat data: ' + response.status);
        }
        return response.json();
      })
      .catch(function (error) {
        console.error('[DataService] Error:', error);
        // Return default empty structure on error
        return {
          upbjjList: [],
          kategoriList: [],
          pengirimanList: [],
          paket: [],
          stok: [],
          tracking: []
        };
      });
  }
};
