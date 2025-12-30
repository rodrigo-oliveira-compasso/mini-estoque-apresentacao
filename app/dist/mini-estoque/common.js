"use strict";
(self["webpackChunkmini_estoque"] = self["webpackChunkmini_estoque"] || []).push([["common"],{

/***/ 1392:
/*!*****************************************************!*\
  !*** ./src/app/shared/services/produtos.service.ts ***!
  \*****************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ProdutosService: () => (/* binding */ ProdutosService)
/* harmony export */ });
/* harmony import */ var _environments_environment__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../../../environments/environment */ 5312);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _angular_common_http__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @angular/common/http */ 6443);



class ProdutosService {
  constructor(http) {
    this.http = http;
    this.baseUrl = `${_environments_environment__WEBPACK_IMPORTED_MODULE_0__.environment.apiBaseUrl}/produtos`;
  }
  list() {
    return this.http.get(this.baseUrl);
  }
  getById(id) {
    return this.http.get(`${this.baseUrl}/${id}`);
  }
  create(produto) {
    return this.http.post(this.baseUrl, produto);
  }
  update(id, produto) {
    return this.http.put(`${this.baseUrl}/${id}`, produto);
  }
  delete(id) {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
  toggleStatus(id) {
    return this.http.patch(`${this.baseUrl}/${id}/toggle-status`, {});
  }
  static {
    this.ɵfac = function ProdutosService_Factory(t) {
      return new (t || ProdutosService)(_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵinject"](_angular_common_http__WEBPACK_IMPORTED_MODULE_2__.HttpClient));
    };
  }
  static {
    this.ɵprov = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵdefineInjectable"]({
      token: ProdutosService,
      factory: ProdutosService.ɵfac,
      providedIn: 'root'
    });
  }
}

/***/ }),

/***/ 5312:
/*!*****************************************!*\
  !*** ./src/environments/environment.ts ***!
  \*****************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   environment: () => (/* binding */ environment)
/* harmony export */ });
const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:3000/api'
};

/***/ })

}]);
//# sourceMappingURL=common.js.map