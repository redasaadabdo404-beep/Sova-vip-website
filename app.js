
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

/* =========================
   SOVA CAFE CONFIG
========================= */

const supabaseConfigured =
  typeof SUPABASE_URL === 'string' &&
  SUPABASE_URL.startsWith('https://') &&
  typeof SUPABASE_ANON_KEY === 'string' &&
  SUPABASE_ANON_KEY.length > 20 &&
  !SUPABASE_ANON_KEY.includes('PASTE_');

const supabase = supabaseConfigured
  ? createClient(SUPABASE_URL.trim(), SUPABASE_ANON_KEY.trim(), {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  : null;

const demoProducts = [
  {id:'1',name:'إسبريسو',category:'مشروبات ساخنة',price:55,image:'https://images.unsplash.com/photo-1510707577719-ae7c14805e76?w=700'},
  {id:'2',name:'كابتشينو',category:'مشروبات ساخنة',price:85,image:'https://images.unsplash.com/photo-1534778101976-62847782c213?w=700'},
  {id:'3',name:'لاتيه',category:'مشروبات ساخنة',price:90,image:'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700'},
  {id:'4',name:'موكا',category:'مشروبات ساخنة',price:100,image:'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=700'},
  {id:'5',name:'هوت شوكليت',category:'مشروبات ساخنة',price:85,image:'https://images.unsplash.com/photo-1542990253-0b8be4edc7f7?w=700'},
  {id:'6',name:'آيس لاتيه',category:'مشروبات باردة',price:100,image:'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=700'},
  {id:'7',name:'ميلك شيك',category:'مشروبات باردة',price:110,image:'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=700'},
  {id:'8',name:'مانجو فريش',category:'عصائر فريش',price:90,image:'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=700'},
  {id:'9',name:'فراولة فريش',category:'عصائر فريش',price:85,image:'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=700'},
  {id:'10',name:'تشيز كيك',category:'حلويات',price:120,image:'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=700'},
  {id:'11',name:'وافل',category:'حلويات',price:120,image:'https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=700'},
  {id:'12',name:'مولتن كيك',category:'حلويات',price:130,image:'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=700'},
  {id:'13',name:'شيشة فواكه',category:'شيشة',price:150,image:'https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=700'}
];

let products = [];
let category = 'الكل';
let cart = [];
let adminUser = null;
let loadingProducts = false;

const $ = id => document.getElementById(id);
const money = n => Number(n || 0).toLocaleString('ar-EG') + ' ج.م';

/* =========================
   HELPERS
========================= */

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

function toast(message) {
  const el = $('toast');

  if (!el) {
    console.log('[SOVA]', message);
    return;
  }

  el.textContent = message;
  el.classList.add('show');

  clearTimeout(window.sovaToastTimer);
  window.sovaToastTimer = setTimeout(() => {
    el.classList.remove('show');
  }, 3500);
}

function showError(message) {
  console.error('SOVA ERROR:', message);
  toast(message);
  alert(message);
}

function isAdminUser(user) {
  return user?.app_metadata?.role === 'admin';
}

function requireAdmin() {
  if (!supabase) {
    toast('راجع إعدادات Supabase في config.js');
    return false;
  }

  if (!adminUser || !isAdminUser(adminUser)) {
    toast('ليس لديك صلاحية الإدارة');
    return false;
  }

  return true;
}

function supabaseSetupMessage() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return 'إعدادات Supabase غير موجودة في config.js';
  }

  if (!supabaseConfigured) {
    return 'مفتاح Supabase غير مكتمل';
  }

  return 'تعذر الاتصال بـ Supabase';
}

/* =========================
   PRODUCTS - CUSTOMER MENU
========================= */

async function loadProducts() {
  if (loadingProducts) return;
  loadingProducts = true;

  const host = $('products');

  try {
    if (!supabase) {
      products = [...demoProducts];
      toast('المنيو يعمل بالبيانات التجريبية فقط');
    } else {
      const { data, error } = await supabase
        .from('products')
        .select('id,name,category,price,image,active')
        .eq('active', true)
        .order('name');

      if (error) throw error;

      products = (data || []).map(p => ({
        ...p,
        image: p.image || p.image_url || ''
      }));
    }

    renderCategories();
    renderProducts();

  } catch (error) {
    console.error('SOVA products:', error);

    if (host) {
      host.innerHTML =
        '<div class="loading">تعذر تحميل المنيو. حاول تحديث الصفحة.</div>';
    }

    toast('حصل خطأ أثناء تحميل المنيو: ' + error.message);

  } finally {
    loadingProducts = false;
  }
}

function renderCategories() {
  const host = $('categories');
  if (!host) return;

  const categories = [
    'الكل',
    ...new Set(products.map(p => p.category).filter(Boolean))
  ];

  if (!categories.includes(category)) category = 'الكل';

  host.innerHTML = categories.map(c => `
    <button class="cat ${c === category ? 'active' : ''}"
      data-cat="${escapeHTML(c)}">
      ${escapeHTML(c)}
    </button>
  `).join('');

  host.querySelectorAll('[data-cat]').forEach(button => {
    button.onclick = () => {
      category = button.dataset.cat;
      renderCategories();
      renderProducts();
    };
  });
}

function renderProducts() {
  const host = $('products');
  if (!host) return;

  const list = products.filter(p =>
    category === 'الكل' || p.category === category
  );

  host.innerHTML = list.map((p, i) => `
    <article class="product-card" style="--delay:${i * .07}s">
      <div class="product-image">
        <img
          src="${escapeHTML(p.image || 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=700')}"
          alt="${escapeHTML(p.name)}"
          loading="lazy"
        >
        <span class="image-shine"></span>
        <span class="product-index">
          SOVA / ${String(i + 1).padStart(2, '0')}
        </span>
      </div>

      <div class="product-info">
        <div>
          <small>${escapeHTML(p.category || 'SOVA SPECIAL')}</small>
          <h3>${escapeHTML(p.name)}</h3>
        </div>

        <div class="product-bottom">
          <b>${money(p.price)}</b>
          <button class="add-btn" data-add="${escapeHTML(p.id)}">＋</button>
        </div>
      </div>
    </article>
  `).join('') ||
    '<div class="loading">مفيش منتجات في القسم ده حاليًا.</div>';

  host.querySelectorAll('[data-add]').forEach(button => {
    button.onclick = () => add(button.dataset.add);
  });
}

/* =========================
   CART
========================= */

function add(id) {
  const product = products.find(
    p => String(p.id) === String(id)
  );

  if (!product) return;

  const found = cart.find(
    item => String(item.id) === String(id)
  );

  if (found) {
    found.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  renderCart();
  toast(`اتضاف ${product.name} للسلة`);
}

function renderCart() {
  const count = cart.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  if ($('cartCount')) $('cartCount').textContent = count;
  if ($('cartTotal')) $('cartTotal').textContent = money(total);
  if ($('checkoutTotal')) $('checkoutTotal').textContent = money(total);

  const host = $('cartItems');
  if (!host) return;

  host.innerHTML = cart.length
    ? cart.map(item => `
      <div class="cart-line">
        <img src="${escapeHTML(item.image || '')}" alt="">
        <div class="cart-line-info">
          <b>${escapeHTML(item.name)}</b>
          <small>${money(item.price)}</small>

          <div class="qty">
            <button data-minus="${escapeHTML(item.id)}">−</button>
            <span>${item.quantity}</span>
            <button data-plus="${escapeHTML(item.id)}">＋</button>
          </div>
        </div>

        <strong>${money(item.price * item.quantity)}</strong>
      </div>
    `).join('')
    : '<div class="empty-cart">لسه ما اخترتش حاجة ☕</div>';

  host.querySelectorAll('[data-minus]').forEach(button => {
    button.onclick = () => qty(button.dataset.minus, -1);
  });

  host.querySelectorAll('[data-plus]').forEach(button => {
    button.onclick = () => qty(button.dataset.plus, 1);
  });
}

function qty(id, amount) {
  const item = cart.find(
    p => String(p.id) === String(id)
  );

  if (item) item.quantity += amount;

  cart = cart.filter(p => p.quantity > 0);
  renderCart();
}

function drawer(open) {
  $('cartDrawer')?.classList.toggle('open', open);
  $('cartDim')?.classList.toggle('show', open);
}

if ($('openCart')) {
  $('openCart').onclick = () => drawer(true);
}

if ($('closeCart')) {
  $('closeCart').onclick = () => drawer(false);
}

if ($('cartDim')) {
  $('cartDim').onclick = () => drawer(false);
}

/* =========================
   CHECKOUT
========================= */

if ($('goCheckout')) {
  $('goCheckout').onclick = () => {
    if (!cart.length) return toast('ضيف منتجات للسلة الأول');

    drawer(false);
    $('checkoutOverlay')?.classList.add('show');
  };
}

if ($('closeCheckout')) {
  $('closeCheckout').onclick = () =>
    $('checkoutOverlay')?.classList.remove('show');
}

function updateOrderType() {
  const type = $('orderType')?.value;

  $('addressWrap')?.classList.toggle(
    'hidden', type !== 'دليفري'
  );

  $('tableWrap')?.classList.toggle(
    'hidden', type !== 'داخل الكافيه'
  );
}

if ($('orderType')) {
  $('orderType').addEventListener('change', updateOrderType);
}

if ($('checkoutForm')) {
  $('checkoutForm').onsubmit = async event => {
    event.preventDefault();

    if (!cart.length) return toast('السلة فاضية');
    if (!supabase) return toast(supabaseSetupMessage());

    const type = $('orderType').value;
    const customer = $('customer').value.trim();
    const phone = $('phone').value.trim();
    const address = $('address').value.trim();
    const table = $('tableNumber').value.trim();

    if (type === 'دليفري' && !address) {
      return toast('اكتب عنوان التوصيل');
    }

    if (type === 'داخل الكافيه' && !table) {
      return toast('اكتب رقم الترابيزة');
    }

    const button = $('submitOrder');

    if (button) {
      button.disabled = true;
      button.textContent = 'جاري إرسال طلبك…';
    }

    const total = cart.reduce(
      (sum, item) => sum + item.price * item.quantity, 0
    );

    const order = {
      order_number: `SOVA-${Date.now()}`,
      customer,
      phone,
      address,
      order_type: type,
      method: $('method').value,
      table_number: table,
      notes: $('notes').value.trim(),
      items: cart.map(item => ({
        id: item.id,
        name: item.name,
        price: Number(item.price),
        quantity: item.quantity
      })),
      total,
      status: 'جديد'
    };

    try {
      const { error } = await supabase
        .from('orders')
        .insert([order]);

      if (error) throw error;

      cart = [];
      renderCart();

      $('checkoutForm').reset();
      updateOrderType();

      $('checkoutOverlay')?.classList.remove('show');

      toast(`تم إرسال طلبك بنجاح • ${order.order_number}`);

    } catch (error) {
      console.error('SOVA order error:', error);
      showError(error.message || 'حصل خطأ أثناء إرسال الطلب');

    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = 'تأكيد وإرسال الطلب';
      }
    }
  };
}

/* =========================
   TABLE QR
========================= */

const params = new URLSearchParams(location.search);

if (params.get('table') && $('orderType') && $('tableNumber')) {
  $('orderType').value = 'داخل الكافيه';
  $('tableNumber').value = params.get('table');
  updateOrderType();
}

/* =========================
   ADMIN PANEL
========================= */

const adminOverlay = $('adminOverlay');

function syncAdminView() {
  const allowed = isAdminUser(adminUser);

  $('adminLogin')?.classList.toggle('hidden', allowed);
  $('adminPanel')?.classList.toggle('hidden', !allowed);

  if (allowed) renderAdminProducts();
}

if ($('adminOpen')) {
  $('adminOpen').onclick = () => {
    adminOverlay?.classList.add('show');
    syncAdminView();
  };
}

if ($('adminClose')) {
  $('adminClose').onclick = () =>
    adminOverlay?.classList.remove('show');
}

if (adminOverlay) {
  adminOverlay.addEventListener('click', event => {
    if (event.target === adminOverlay) {
      adminOverlay.classList.remove('show');
    }
  });
}

/* =========================
   ADMIN LOGIN
========================= */

if ($('adminLoginBtn')) {
  $('adminLoginBtn').onclick = async () => {
    if (!supabase) return toast(supabaseSetupMessage());

    const email = $('adminEmail')?.value.trim();
    const password = $('adminPassword')?.value;

    if (!email || !password) {
      return toast('اكتب البريد وكلمة المرور');
    }

    const button = $('adminLoginBtn');
    button.disabled = true;
    button.textContent = 'جاري الدخول…';

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      if (!isAdminUser(data.user)) {
        await supabase.auth.signOut();
        adminUser = null;
        syncAdminView();
        return toast('هذا الحساب ليس لديه صلاحية الإدارة');
      }

      adminUser = data.user;
      syncAdminView();
      toast('أهلاً بك في إدارة SOVA');

    } catch (error) {
      console.error('SOVA login:', error);
      showError(error.message || 'تعذر تسجيل الدخول');

    } finally {
      button.disabled = false;
      button.textContent = 'دخول المدير';
    }
  };
}

/* =========================
   ADMIN LOGOUT
========================= */

if ($('adminLogout')) {
  $('adminLogout').onclick = async () => {
    if (!supabase) return;

    const { error } = await supabase.auth.signOut();

    if (error) {
      showError(error.message);
      return;
    }

    adminUser = null;
    syncAdminView();
    toast('تم تسجيل الخروج');
  };
}

/* =========================
   PRODUCT FORM
========================= */

function resetProductForm() {
  $('productForm')?.reset();

  if ($('productId')) $('productId').value = '';

  if ($('productSave')) {
    $('productSave').textContent = 'حفظ المنتج';
  }
}

if ($('productReset')) {
  $('productReset').onclick = () => {
    if (!requireAdmin()) return;
    resetProductForm();
  };
}

async function editProduct(id) {
  if (!requireAdmin()) return;

  let product = products.find(
    p => String(p.id) === String(id)
  );

  if (!product) {
    const { data, error } = await supabase
      .from('products')
      .select('id,name,category,price,image,active')
      .eq('id', id)
      .single();

    if (error) return showError(error.message);

    product = data;
  }

  $('productId').value = product.id;
  $('productName').value = product.name;
  $('productCategory').value = product.category;
  $('productPrice').value = product.price;
  $('productImage').value = product.image || '';

  $('productSave').textContent = 'حفظ التعديل';

  adminOverlay?.classList.add('show');
}

/* =========================
   HIDE / RESTORE PRODUCT
========================= */

async function hideProduct(id) {
  if (!requireAdmin()) return;

  if (!confirm('إخفاء المنتج من منيو العملاء؟')) return;

  try {
    const { error } = await supabase
      .from('products')
      .update({ active: false })
      .eq('id', id);

    if (error) throw error;

    products = products.filter(
      p => String(p.id) !== String(id)
    );

    renderCategories();
    renderProducts();
    await renderAdminProducts();

    toast('تم إخفاء المنتج من منيو العملاء');

  } catch (error) {
    showError(error.message || 'تعذر إخفاء المنتج');
  }
}

async function restoreProduct(id) {
  if (!requireAdmin()) return;

  try {
    const { error } = await supabase
      .from('products')
      .update({ active: true })
      .eq('id', id);

    if (error) throw error;

    await loadProducts();
    await renderAdminProducts();

    toast('تم إظهار المنتج في المنيو');

  } catch (error) {
    showError(error.message || 'تعذر إظهار المنتج');
  }
}

/* =========================
   ADMIN PRODUCT LIST
========================= */

async function renderAdminProducts() {
  if (!adminUser || !isAdminUser(adminUser) || !supabase) return;

  const host = $('adminProducts');
  if (!host) return;

  host.textContent = 'جاري تحميل المنتجات…';

  try {
    const { data, error } = await supabase
      .from('products')
      .select('id,name,category,price,image,active')
      .order('name');

    if (error) throw error;

    host.innerHTML = (data || []).map(product => `
      <div class="admin-product-row">
        <span>
          <b>${escapeHTML(product.name)}</b>
          <small>
            ${escapeHTML(product.category)} ·
            ${money(product.price)}
            ${product.active === false ? ' · مخفي' : ''}
          </small>
        </span>

        <button class="cat" data-admin-edit="${escapeHTML(product.id)}">
          تعديل
        </button>

        ${
          product.active === false
            ? `<button class="cat" data-show="${escapeHTML(product.id)}">إظهار</button>`
            : `<button class="cat danger" data-hide="${escapeHTML(product.id)}">إخفاء</button>`
        }
      </div>
    `).join('') || 'لا توجد منتجات.';

    host.querySelectorAll('[data-admin-edit]').forEach(button => {
      button.onclick = () => editProduct(button.dataset.adminEdit);
    });

    host.querySelectorAll('[data-show]').forEach(button => {
      button.onclick = () => restoreProduct(button.dataset.show);
    });

    host.querySelectorAll('[data-hide]').forEach(button => {
      button.onclick = () => hideProduct(button.dataset.hide);
    });

  } catch (error) {
    console.error('SOVA admin list:', error);
    host.textContent = 'تعذر تحميل المنتجات: ' + error.message;
  }
}

/* =========================
   ADD / UPDATE PRODUCT
========================= */

if ($('productForm')) {
  $('productForm').addEventListener('submit', async event => {
    event.preventDefault();

    if (!requireAdmin()) return;

    const id = $('productId')?.value || '';
    const name = $('productName')?.value.trim() || '';
    const categoryName = $('productCategory')?.value.trim() || '';
    const price = Number($('productPrice')?.value);
    let imageUrl = $('productImage')?.value.trim() || '';
    const file = $('productImageFile')?.files?.[0];
    const saveButton = $('productSave');
    const editing = Boolean(id);

    if (!name || !categoryName || !Number.isFinite(price) || price <= 0) {
      return showError('راجع اسم المنتج والقسم والسعر');
    }

    if (saveButton) {
      saveButton.disabled = true;
      saveButton.textContent = 'جاري الحفظ…';
    }

    try {
      // رفع الصورة عند اختيار ملف
      if (file) {
        if (!file.type.startsWith('image/')) {
          throw new Error('الملف المختار ليس صورة');
        }

        if (file.size > 5 * 1024 * 1024) {
          throw new Error('حجم الصورة يجب ألا يتجاوز 5 ميجابايت');
        }

        const safeName = file.name.replace(
          /[^a-zA-Z0-9._-]/g, '_'
        );

        const fileName = `${Date.now()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(fileName, file, {
            upsert: true,
            contentType: file.type
          });

        if (uploadError) {
          throw new Error('فشل رفع الصورة: ' + uploadError.message);
        }

        imageUrl = supabase.storage
          .from('product-images')
          .getPublicUrl(fileName)
          .data.publicUrl;
      }

      const row = {
        name,
        category: categoryName,
        price,
        image: imageUrl,
        active: true
      };

      // تنفيذ الإضافة أو التعديل
      let result;

      if (editing) {
        result = await supabase
          .from('products')
          .update(row)
          .eq('id', id)
          .select('id,name')
          .single();
      } else {
        result = await supabase
          .from('products')
          .insert([row])
          .select('id,name')
          .single();
      }

      if (result.error) {
        throw result.error;
      }

      if (!result.data) {
        throw new Error(
          'لم ترجع قاعدة البيانات تأكيد الحفظ. راجع صلاحيات القراءة والإضافة.'
        );
      }

      // تحديث المنيو والقائمة الإدارية
      resetProductForm();

      await loadProducts();
      await renderAdminProducts();

      const successMessage = editing
        ? 'تم تعديل المنتج بنجاح'
        : `تمت إضافة ${result.data.name} بنجاح`;

      toast(successMessage);
      alert(successMessage);

    } catch (error) {
      console.error('SOVA PRODUCT SAVE ERROR:', error);

      showError(
        'فشل حفظ المنتج:\n' +
        (error.message || 'حدث خطأ غير معروف')
      );

    } finally {
      if (saveButton) {
        saveButton.disabled = false;
        saveButton.textContent = 'حفظ المنتج';
      }
    }
  });
}

/* =========================
   AUTH SESSION
========================= */

async function initializeAuth() {
  if (!supabase) {
    console.error('SOVA Supabase is not configured.');
    toast(supabaseSetupMessage());
    return;
  }

  const { data, error } = await supabase.auth.getSession();

  if (error) {
    console.error('SOVA session:', error.message);
    return;
  }

  const user = data?.session?.user;

  adminUser = isAdminUser(user) ? user : null;

  syncAdminView();
}

if (supabase) {
  supabase.auth.onAuthStateChange((event, session) => {
    adminUser = isAdminUser(session?.user)
      ? session.user
      : null;

    syncAdminView();
  });
}

/* =========================
   START SOVA
========================= */

renderCart();
updateOrderType();

loadProducts();
initializeAuth();
