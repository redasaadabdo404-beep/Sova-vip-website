
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

/* =========================
   SOVA CAFE CONFIG
========================= */

const ADMIN_EMAIL = 'sova.2027@gmail.com';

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

/* =========================
   DEMO PRODUCTS
========================= */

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

let products = [...demoProducts];
let category = 'الكل';
let cart = [];
let adminUser = null;

const $ = id => document.getElementById(id);

const money = n =>
  Number(n || 0).toLocaleString('ar-EG') + ' ج.م';

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[char]);
}

function safeImage(url) {
  const value = String(url || '').trim();

  if (/^https:\/\/[^\s"'<>]+$/i.test(value)) {
    return escapeHTML(value);
  }

  return 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=700';
}

function isAdminEmail(user) {
  return String(user?.email || '').toLowerCase() === ADMIN_EMAIL;
}

function toast(message) {
  const el = $('toast');

  if (!el) {
    console.log('[SOVA]', message);
    return;
  }

  el.textContent = message;
  el.classList.add('show');

  setTimeout(() => {
    el.classList.remove('show');
  }, 2800);
}

function supabaseSetupMessage() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return 'إعدادات Supabase غير موجودة في config.js. راجع الملف ثم اعمل Commit changes.';
  }

  if (!supabaseConfigured) {
    return 'مفتاح Supabase غير مكتمل أو ما زال تجريبيًا. استخدم Publishable key أو anon key.';
  }

  return 'تعذر تهيئة Supabase. راجع config.js ثم حدّث الصفحة.';
}

/* =========================
   LOAD PRODUCTS
========================= */

async function loadProducts() {
  if (supabase) {
    const { data, error } = await supabase
      .from('products')
      .select('id,name,category,price,image,active')
      .eq('active', true)
      .order('name');

    if (!error && Array.isArray(data)) {
      products = data.map(product => ({
        ...product,
        image: product.image || product.image_url || ''
      }));
    } else if (error) {
      console.warn('Supabase products:', error.message);
      toast('تعذر تحميل المنيو من قاعدة البيانات');
    }
  }

  renderCategories();
  renderProducts();
}

/* =========================
   CATEGORIES
========================= */

function renderCategories() {
  const host = $('categories');
  if (!host) return;

  const categories = [
    'الكل',
    ...new Set(products.map(p => p.category).filter(Boolean))
  ];

  host.innerHTML = categories.map(cat => `
    <button
      class="cat ${cat === category ? 'active' : ''}"
      data-cat="${escapeHTML(cat)}"
    >
      ${escapeHTML(cat)}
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

/* =========================
   CUSTOMER MENU
   العميل يشاهد ويضيف للسلة فقط
   لا توجد أزرار تعديل أو إخفاء هنا
========================= */

function renderProducts() {
  const host = $('products');
  if (!host) return;

  const list = products.filter(product =>
    category === 'الكل' || product.category === category
  );

  host.innerHTML = list.map((product, index) => `
    <article class="product-card" style="--delay:${index * .07}s">

      <div class="product-image">
        <img
          src="${safeImage(product.image)}"
          alt="${escapeHTML(product.name)}"
          loading="lazy"
        >

        <span class="image-shine"></span>

        <span class="product-index">
          SOVA / ${String(index + 1).padStart(2, '0')}
        </span>
      </div>

      <div class="product-info">

        <div>
          <small>${escapeHTML(product.category || 'SOVA SPECIAL')}</small>
          <h3>${escapeHTML(product.name)}</h3>
        </div>

        <div class="product-bottom">
          <b>${money(product.price)}</b>

          <button
            class="add-btn"
            data-add="${escapeHTML(product.id)}"
            aria-label="إضافة للسلة"
          >
            ＋
          </button>
        </div>

      </div>
    </article>
  `).join('') || `
    <div class="loading">
      مفيش منتجات في القسم ده حاليًا.
    </div>
  `;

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
    cart.push({
      ...product,
      quantity: 1
    });
  }

  renderCart();
  toast(`اتضاف ${product.name} للسلة`);
}

function renderCart() {
  const count = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  if ($('cartCount')) {
    $('cartCount').textContent = count;
  }

  if ($('mobileCartCount')) {
    $('mobileCartCount').textContent = count;
  }

  if ($('cartTotal')) {
    $('cartTotal').textContent = money(total);
  }

  if ($('checkoutTotal')) {
    $('checkoutTotal').textContent = money(total);
  }

  const host = $('cartItems');
  if (!host) return;

  host.innerHTML = cart.length
    ? cart.map(item => `
      <div class="cart-line">

        <img src="${safeImage(item.image)}" alt="">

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

  if (item) {
    item.quantity += amount;
  }

  cart = cart.filter(item => item.quantity > 0);

  renderCart();
}

function drawer(open) {
  $('cartDrawer')?.classList.toggle('open', open);
  $('cartDim')?.classList.toggle('show', open);
}

/* =========================
   CART BUTTONS
========================= */

if ($('openCart')) {
  $('openCart').onclick = () => drawer(true);
}

if ($('mobileCart')) {
  $('mobileCart').onclick = () => drawer(true);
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
    if (!cart.length) {
      return toast('ضيف منتجات للسلة الأول');
    }

    drawer(false);
    $('checkoutOverlay')?.classList.add('show');
  };
}

if ($('closeCheckout')) {
  $('closeCheckout').onclick = () => {
    $('checkoutOverlay')?.classList.remove('show');
  };
}

if ($('orderType')) {
  $('orderType').onchange = event => {
    const type = event.target.value;

    $('addressWrap')?.classList.toggle(
      'hidden',
      type !== 'دليفري'
    );

    $('tableWrap')?.classList.toggle(
      'hidden',
      type !== 'داخل الكافيه'
    );
  };
}

if ($('checkoutForm')) {
  $('checkoutForm').onsubmit = async event => {
    event.preventDefault();

    if (!cart.length) {
      return toast('السلة فاضية');
    }

    if (!supabase) {
      return toast(supabaseSetupMessage());
    }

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
      (sum, item) => sum + item.price * item.quantity,
      0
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
      $('orderType').dispatchEvent(new Event('change'));

      $('checkoutOverlay')?.classList.remove('show');

      toast(`تم إرسال طلبك بنجاح • ${order.order_number}`);

    } catch (error) {
      toast(error.message || 'حصل خطأ أثناء إرسال الطلب');
      console.error('SOVA order error:', error);

    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = 'تأكيد وإرسال الطلب';
      }
    }
  };
}

/* =========================
   QR TABLE SUPPORT
   مثال: ?table=7
========================= */

const params = new URLSearchParams(location.search);

if (
  params.get('table') &&
  $('orderType') &&
  $('tableNumber')
) {
  $('orderType').value = 'داخل الكافيه';
  $('tableNumber').value = params.get('table');

  $('orderType').dispatchEvent(new Event('change'));
}

/* =========================
   ADMIN PANEL
========================= */

const adminOverlay = $('adminOverlay');

if ($('adminOpen')) {
  $('adminOpen').onclick = () => {
    adminOverlay?.classList.add('show');
    syncAdminView();
  };
}

if ($('adminClose')) {
  $('adminClose').onclick = () => {
    adminOverlay?.classList.remove('show');
  };
}

if (adminOverlay) {
  adminOverlay.addEventListener('click', event => {
    if (event.target === adminOverlay) {
      adminOverlay.classList.remove('show');
    }
  });
}

function syncAdminView() {
  const allowed = isAdminEmail(adminUser);

  $('adminLogin')?.classList.toggle('hidden', allowed);
  $('adminPanel')?.classList.toggle('hidden', !allowed);

  if (allowed) {
    renderAdminProducts();
  }
}

/* =========================
   ADMIN LOGIN
========================= */

if ($('adminLoginBtn')) {
  $('adminLoginBtn').onclick = async () => {
    if (!supabase) {
      return toast(supabaseSetupMessage());
    }

    const email = $('adminEmail').value.trim().toLowerCase();
    const password = $('adminPassword').value;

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

      if (!isAdminEmail(data.user)) {
        await supabase.auth.signOut();
        adminUser = null;
        syncAdminView();

        throw new Error('هذا الحساب ليس لديه صلاحية الإدارة');
      }

      adminUser = data.user;

      syncAdminView();
      renderProducts();

      toast('تم تسجيل دخول المدير');

    } catch (error) {
      toast(error.message || 'تعذر تسجيل الدخول');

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
    if (supabase) {
      await supabase.auth.signOut();
    }

    adminUser = null;

    syncAdminView();
    renderProducts();

    toast('تم تسجيل خروج المدير');
  };
}

/* =========================
   ADMIN PRODUCT FORM
========================= */

function resetProductForm() {
  $('productForm')?.reset();

  if ($('productId')) {
    $('productId').value = '';
  }

  if ($('productSave')) {
    $('productSave').textContent = 'حفظ المنتج';
  }
}

if ($('productReset')) {
  $('productReset').onclick = resetProductForm;
}

function editProduct(id) {
  if (!isAdminEmail(adminUser)) {
    return toast('غير مسموح لك بالتعديل');
  }

  const product = products.find(
    p => String(p.id) === String(id)
  );

  if (!product) {
    return toast('المنتج غير موجود في المنيو الحالي');
  }

  if ($('productId')) $('productId').value = product.id;
  if ($('productName')) $('productName').value = product.name;
  if ($('productCategory')) $('productCategory').value = product.category;
  if ($('productPrice')) $('productPrice').value = product.price;
  if ($('productImage')) $('productImage').value = product.image || '';

  if ($('productSave')) {
    $('productSave').textContent = 'حفظ التعديل';
  }

  adminOverlay?.classList.add('show');
}

/* =========================
   HIDE PRODUCT
   من لوحة الأدمن فقط
========================= */

async function hideProduct(id) {
  if (!supabase || !isAdminEmail(adminUser)) {
    return toast('سجّل دخول المدير أولًا');
  }

  if (!confirm('إخفاء المنتج من منيو العملاء؟')) {
    return;
  }

  const { error } = await supabase
    .from('products')
    .update({ active: false })
    .eq('id', id);

  if (error) {
    return toast(error.message);
  }

  products = products.filter(
    product => String(product.id) !== String(id)
  );

  renderCategories();
  renderProducts();

  await renderAdminProducts();

  toast('تم إخفاء المنتج من المنيو');
}

/* =========================
   RESTORE PRODUCT
========================= */

async function restoreProduct(id) {
  if (!supabase || !isAdminEmail(adminUser)) {
    return toast('سجّل دخول المدير أولًا');
  }

  const { error } = await supabase
    .from('products')
    .update({ active: true })
    .eq('id', id);

  if (error) {
    return toast(error.message);
  }

  await loadProducts();
  await renderAdminProducts();

  toast('تم إظهار المنتج في المنيو');
}

/* =========================
   ADMIN PRODUCTS LIST
   التعديل والإخفاء هنا فقط
========================= */

async function renderAdminProducts() {
  if (
    !isAdminEmail(adminUser) ||
    !supabase ||
    !$('adminProducts')
  ) {
    return;
  }

  const { data, error } = await supabase
    .from('products')
    .select('id,name,category,price,image,active')
    .order('name');

  if (error) {
    $('adminProducts').textContent = error.message;
    return;
  }

  $('adminProducts').innerHTML = (data || []).map(product => `
    <div class="admin-product-row">

      <span>
        <b>${escapeHTML(product.name)}</b>
        <small>
          ${escapeHTML(product.category)}
          · ${money(product.price)}
          ${product.active === false ? '· مخفي' : ''}
        </small>
      </span>

      <button
        class="cat"
        data-admin-edit="${escapeHTML(product.id)}"
      >
        تعديل
      </button>

      ${
        product.active === false
          ? `
            <button
              class="cat"
              data-show="${escapeHTML(product.id)}"
            >
              إظهار
            </button>
          `
          : `
            <button
              class="cat danger"
              data-admin-hide="${escapeHTML(product.id)}"
            >
              إخفاء
            </button>
          `
      }

    </div>
  `).join('') || 'لا توجد منتجات.';

  $('adminProducts')
    .querySelectorAll('[data-admin-edit]')
    .forEach(button => {
      button.onclick = () => {
        editProduct(button.dataset.adminEdit);
      };
    });

  $('adminProducts')
    .querySelectorAll('[data-show]')
    .forEach(button => {
      button.onclick = () => {
        restoreProduct(button.dataset.show);
      };
    });

  $('adminProducts')
    .querySelectorAll('[data-admin-hide]')
    .forEach(button => {
      button.onclick = () => {
        hideProduct(button.dataset.adminHide);
      };
    });
}

/* =========================
   SAVE / UPDATE PRODUCT
========================= */

if ($('productForm')) {
  $('productForm').onsubmit = async event => {
    event.preventDefault();

    if (!isAdminEmail(adminUser) || !supabase) {
      return toast('سجّل دخول المدير أولًا');
    }

    const id = $('productId').value;
    const name = $('productName').value.trim();
    const categoryName = $('productCategory').value.trim();
    const price = Number($('productPrice').value);

    let imageUrl = $('productImage').value.trim();

    const file = $('productImageFile')?.files?.[0];

    if (
      !name ||
      !categoryName ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      return toast('راجع اسم المنتج والقسم والسعر');
    }

    const saveButton = $('productSave');

    if (saveButton) {
      saveButton.disabled = true;
      saveButton.textContent = 'جاري الحفظ…';
    }

    try {
      if (file) {
        if (!file.type.startsWith('image/')) {
          throw new Error('اختار ملف صورة صحيح');
        }

        const safeName = file.name.replace(
          /[^a-zA-Z0-9._-]/g,
          '_'
        );

        const fileName = `${Date.now()}-${safeName}`;

        const { error: uploadError } = await supabase
          .storage
          .from('product-images')
          .upload(fileName, file, {
            upsert: true,
            contentType: file.type
          });

        if (uploadError) {
          throw new Error(
            'فشل رفع الصورة: ' + uploadError.message
          );
        }

        imageUrl = supabase
          .storage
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

      const result = id
        ? await supabase
            .from('products')
            .update(row)
            .eq('id', id)
        : await supabase
            .from('products')
            .insert([row]);

      if (result.error) {
        throw result.error;
      }

      resetProductForm();

      await loadProducts();
      await renderAdminProducts();

      toast(id ? 'تم تعديل المنتج بنجاح' : 'تمت إضافة المنتج بنجاح');

    } catch (error) {
      toast(error.message || 'تعذر حفظ المنتج');
      console.error('SOVA product save error:', error);

    } finally {
      if (saveButton) {
        saveButton.disabled = false;
        saveButton.textContent = id
          ? 'حفظ التعديل'
          : 'حفظ المنتج';
      }
    }
  };
}

/* =========================
   RESTORE ADMIN SESSION
========================= */

if (supabase) {
  supabase.auth.getSession().then(async ({ data, error }) => {
    if (error) {
      console.warn('SOVA session:', error.message);
      return;
    }

    const user = data?.session?.user;

    if (user && isAdminEmail(user)) {
      adminUser = user;
      syncAdminView();
      renderProducts();

    } else {
      adminUser = null;
      syncAdminView();
    }
  });

} else {
  console.error(
    'SOVA Supabase is not configured. Check config.js and make sure GitHub Pages has the latest commit.'
  );
}

/* =========================
   CINEMATIC INTRO
========================= */

const intro = $('sovaIntro');

const enterIntro = () => {
  if (!intro || intro.classList.contains('leaving')) {
    return;
  }

  intro.classList.add('leaving');
  document.body.classList.remove('sova-opening');

  try {
    sessionStorage.setItem('sovaIntroSeen', '1');
  } catch (_) {}

  setTimeout(() => intro.remove(), 950);
};

if (intro) {
  let seen = false;

  try {
    seen = sessionStorage.getItem('sovaIntroSeen') === '1';
  } catch (_) {}

  if (seen) {
    intro.remove();
  } else {
    document.body.classList.add('sova-opening');

    $('sovaEnter')?.addEventListener('click', enterIntro);
  }
}

/* =========================
   START APP
========================= */

loadProducts();
renderCart();
