const STORAGE_KEY = "sova_vip_products_v1";
const ORDER_KEY = "sova_vip_orders_v1";
const ADMIN_PASSWORD = "SOVA2027"; // غيّر كلمة المرور من هنا قبل النشر

const starterProducts = [
  {id:"p1",name:"إسبريسو",category:"مشروبات ساخنة",price:55,image:"https://images.unsplash.com/photo-1510707577719-ae7c14805e76?auto=format&fit=crop&w=900&q=80",active:true},
  {id:"p2",name:"كابتشينو",category:"مشروبات ساخنة",price:85,image:"https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=900&q=80",active:true},
  {id:"p3",name:"لاتيه",category:"مشروبات ساخنة",price:90,image:"https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80",active:true},
  {id:"p4",name:"موكا",category:"مشروبات ساخنة",price:100,image:"https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=900&q=80",active:true},
  {id:"p5",name:"آيس لاتيه",category:"مشروبات باردة",price:100,image:"https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=900&q=80",active:true},
  {id:"p6",name:"ميلك شيك",category:"مشروبات باردة",price:110,image:"https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=900&q=80",active:true},
  {id:"p7",name:"مانجو فريش",category:"عصائر فريش",price:90,image:"https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=900&q=80",active:true},
  {id:"p8",name:"تشيز كيك",category:"حلويات",price:120,image:"https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=80",active:true},
  {id:"p9",name:"شيشة فواكه",category:"شيشة",price:150,image:"https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=900&q=80",active:true}
];
let products = loadProducts(), cart = [], activeCategory = "الكل", isAdmin = false;

function loadProducts(){try{const v=JSON.parse(localStorage.getItem(STORAGE_KEY));return Array.isArray(v)?v:starterProducts.slice()}catch{return starterProducts.slice()}}
function saveProducts(){localStorage.setItem(STORAGE_KEY,JSON.stringify(products))}
function money(n){return `${Number(n).toLocaleString("en-US")} ج.م`}
function safe(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
const categories=["الكل","مشروبات ساخنة","مشروبات باردة","عصائر فريش","حلويات","شيشة"];
function renderCategories(){document.getElementById("categories").innerHTML=categories.map(c=>`<button class="category-btn ${activeCategory===c?"active":""}" data-category="${c}">${c}</button>`).join("")}
function renderProducts(){
 const list=products.filter(p=>p.active && (activeCategory==="الكل"||p.category===activeCategory));
 document.getElementById("productGrid").innerHTML=list.length?list.map(p=>`<article class="product-card"><div class="product-image" style="background-image:url('${safe(p.image||"")}')"></div><div class="product-info"><div><h3>${safe(p.name)}</h3><small>${safe(p.category)}</small><div class="price">${money(p.price)}</div></div><button class="add-btn" data-add="${safe(p.id)}" aria-label="أضف للسلة">+</button></div></article>`).join(""):`<p class="empty">لا توجد منتجات في هذا القسم حالياً.</p>`;
}
function renderCart(){
 document.getElementById("cartCount").textContent=cart.reduce((s,x)=>s+x.qty,0);
 document.getElementById("cartItems").innerHTML=cart.length?cart.map(x=>`<div class="cart-row"><div><b>${safe(x.name)}</b><small>${money(x.price)} × ${x.qty}</small></div><div class="qty"><button data-qty="${safe(x.id)}" data-delta="-1">−</button><b>${x.qty}</b><button data-qty="${safe(x.id)}" data-delta="1">+</button></div></div>`).join(""):`<div class="empty">لسه مفيش منتجات في السلة</div>`;
 document.getElementById("cartTotal").textContent=money(cart.reduce((s,x)=>s+x.price*x.qty,0));
}
function addToCart(id){const p=products.find(x=>x.id===id&&x.active);if(!p)return;const found=cart.find(x=>x.id===id);found?found.qty++:cart.push({...p,qty:1});renderCart()}
function openCart(){document.getElementById("cartDrawer").classList.add("open");document.getElementById("cartBackdrop").classList.add("show")}
function closeCart(){document.getElementById("cartDrawer").classList.remove("open");document.getElementById("cartBackdrop").classList.remove("show")}
function renderAdmin(){
 const list=document.getElementById("adminProducts");document.getElementById("adminProductCount").textContent=`${products.length} منتج`;
 list.innerHTML=products.map(p=>`<div class="admin-product"><div><b>${safe(p.name)} ${p.active?"":"(مخفي)"}</b><small>${safe(p.category)} · ${money(p.price)}</small></div><div class="admin-product-actions"><button data-edit="${safe(p.id)}">تعديل</button><button data-toggle="${safe(p.id)}">${p.active?"إخفاء":"إظهار"}</button><button class="danger" data-delete="${safe(p.id)}">حذف</button></div></div>`).join("");
}
function showAdmin(){document.getElementById("adminBackdrop").classList.add("show")}
function hideAdmin(){document.getElementById("adminBackdrop").classList.remove("show")}
function resetProductForm(){document.getElementById("productForm").reset();document.getElementById("editId").value="";document.getElementById("saveProduct").textContent="حفظ المنتج"}
document.getElementById("categories").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;activeCategory=b.dataset.category;renderCategories();renderProducts()});
document.getElementById("productGrid").addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(b){addToCart(b.dataset.add);b.textContent="✓";setTimeout(()=>b.textContent="+",650)}});
document.getElementById("cartItems").addEventListener("click",e=>{const b=e.target.closest("[data-qty]");if(!b)return;const item=cart.find(x=>x.id===b.dataset.qty);if(!item)return;item.qty+=Number(b.dataset.delta);if(item.qty<=0)cart=cart.filter(x=>x.id!==item.id);renderCart()});
document.getElementById("cartOpen").onclick=openCart;document.getElementById("cartClose").onclick=closeCart;document.getElementById("cartBackdrop").onclick=closeCart;
document.getElementById("checkoutForm").addEventListener("submit",e=>{
 e.preventDefault();const msg=document.getElementById("checkoutMessage");
 if(!cart.length){msg.textContent="أضف منتجات للسلة أولاً.";return}
 const order={number:"SOVA-"+Date.now(),createdAt:new Date().toISOString(),type:document.getElementById("orderType").value,name:document.getElementById("customerName").value.trim(),phone:document.getElementById("customerPhone").value.trim(),address:document.getElementById("customerAddress").value.trim(),notes:document.getElementById("customerNotes").value.trim(),items:cart.map(({id,name,price,qty})=>({id,name,price,qty})),total:cart.reduce((s,x)=>s+x.price*x.qty,0),status:"جديد"};
 const orders=JSON.parse(localStorage.getItem(ORDER_KEY)||"[]");orders.unshift(order);localStorage.setItem(ORDER_KEY,JSON.stringify(orders));
 msg.textContent=`تم تسجيل طلبك بنجاح — رقم ${order.number}`;cart=[];renderCart();e.target.reset();
});
document.getElementById("adminOpen").onclick=()=>{showAdmin();document.getElementById("adminLoginView").hidden=false;document.getElementById("adminPanel").hidden=true};
document.getElementById("adminClose").onclick=hideAdmin;document.getElementById("adminBackdrop").addEventListener("click",e=>{if(e.target.id==="adminBackdrop")hideAdmin()});
document.getElementById("loginForm").addEventListener("submit",e=>{e.preventDefault();const pass=document.getElementById("adminPassword").value;if(pass!==ADMIN_PASSWORD){document.getElementById("loginMessage").textContent="كلمة المرور غير صحيحة.";return}isAdmin=true;document.getElementById("adminLoginView").hidden=true;document.getElementById("adminPanel").hidden=false;renderAdmin()});
document.getElementById("adminLogout").onclick=()=>{isAdmin=false;hideAdmin()};
document.getElementById("productForm").addEventListener("submit",e=>{
 e.preventDefault();if(!isAdmin)return;const id=document.getElementById("editId").value;
 const item={id:id||"p"+Date.now(),name:document.getElementById("pName").value.trim(),category:document.getElementById("pCategory").value,price:Number(document.getElementById("pPrice").value),image:document.getElementById("pImage").value.trim()||"https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80",active:true};
 if(id){const i=products.findIndex(p=>p.id===id);if(i>=0)products[i]={...products[i],...item}}else products.unshift(item);
 saveProducts();renderAdmin();renderProducts();resetProductForm();document.getElementById("productMessage").textContent="تم حفظ المنتج على هذا الجهاز.";
});
document.getElementById("cancelEdit").onclick=resetProductForm;
document.getElementById("adminProducts").addEventListener("click",e=>{
 if(!isAdmin)return;const edit=e.target.closest("[data-edit]"),toggle=e.target.closest("[data-toggle]"),del=e.target.closest("[data-delete]");
 if(edit){const p=products.find(x=>x.id===edit.dataset.edit);if(!p)return;document.getElementById("editId").value=p.id;document.getElementById("pName").value=p.name;document.getElementById("pCategory").value=p.category;document.getElementById("pPrice").value=p.price;document.getElementById("pImage").value=p.image;document.getElementById("saveProduct").textContent="حفظ التعديل";document.getElementById("productForm").scrollIntoView({behavior:"smooth"})}
 if(toggle){const p=products.find(x=>x.id===toggle.dataset.toggle);if(p)p.active=!p.active;saveProducts();renderAdmin();renderProducts()}
 if(del){if(confirm("متأكد إنك عايز تحذف المنتج؟")){products=products.filter(x=>x.id!==del.dataset.delete);saveProducts();renderAdmin();renderProducts()}}
});
renderCategories();renderProducts();renderCart();
