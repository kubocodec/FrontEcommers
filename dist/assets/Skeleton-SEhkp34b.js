import{c,o as a,j as t}from"./index-CMzFPW5q.js";/**
 * @license lucide-react v0.441.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i=c("Heart",[["path",{d:"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z",key:"c3ymky"}]]);/**
 * @license lucide-react v0.441.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const o=c("Star",[["polygon",{points:"12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2",key:"8f66p6"}]]),l={getAll:(e={})=>a.get("/products",{params:e}).then(s=>s.data),getBySlug:e=>a.get(`/products/${e}`).then(s=>s.data),getReviews:(e,s=0)=>a.get(`/products/${e}/reviews`,{params:{page:s,size:10}}).then(d=>d.data),addReview:(e,s)=>a.post(`/products/${e}/reviews`,s).then(d=>d.data)},p={get:()=>a.get("/wishlist").then(e=>e.data),add:e=>a.post("/wishlist/items",{productId:e}).then(s=>s.data),remove:e=>a.delete(`/wishlist/items/${e}`).then(s=>s.data)};function r({className:e=""}){return t.jsx("div",{className:`animate-pulse rounded-lg bg-surface/80 ${e}`})}function u(){return t.jsxs("div",{className:"bg-surface border border-border rounded-xl overflow-hidden",children:[t.jsx(r,{className:"aspect-square w-full rounded-none"}),t.jsxs("div",{className:"p-4 space-y-3",children:[t.jsx(r,{className:"h-4 w-3/4"}),t.jsx(r,{className:"h-3 w-1/2"}),t.jsxs("div",{className:"flex justify-between items-center",children:[t.jsx(r,{className:"h-5 w-20"}),t.jsx(r,{className:"h-8 w-24"})]})]})]})}export{i as H,u as P,r as S,o as a,l as p,p as w};
