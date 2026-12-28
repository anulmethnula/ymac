const productDialog = document.querySelector('#product-dialog');
const categoryDialog = document.querySelector('#category-dialog');
const productForm = document.querySelector('#product-form');
const categoryForm = document.querySelector('#category-form');
const deleteDialog = document.querySelector('#delete-dialog');
const deleteForm = document.querySelector('#delete-form');
const photoInput = productForm.elements.namedItem('photo');
const passwordDialog = document.querySelector('#password-dialog');
const passwordForm = document.querySelector('#password-form');
const passwordButton = document.querySelector('#change-password');
const preview = document.querySelector('#photo-preview');
const search = document.querySelector('#search');
const filter = document.querySelector('#category-filter');
const status = document.querySelector('#status');
let catalogue;
let pendingDelete;
let previewUrl;

async function request(path, change) {
  const response = await fetch(path, change && {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(change),
  });
  const result = await response.json();
  if (response.status === 401) window.location.reload();
  if (!response.ok) throw new Error(result.error);
  return result;
}

function renderProducts() {
  const query = search.value.trim().toLowerCase();
  const matches = catalogue.products.filter(product =>
    (!filter.value || product.category === filter.value) &&
    `${product.name} ${product.code}`.toLowerCase().includes(query),
  );
  document.querySelector('#total').textContent = matches.length === catalogue.products.length
    ? `${matches.length} products`
    : `${matches.length} of ${catalogue.products.length} products`;
  const rows = matches.map(product => {
    const row = document.createElement('tr');
    const identity = row.insertCell();
    const label = document.createElement('div');
    label.className = 'product-cell';
    const photo = document.createElement('img');
    const photoSrc = product.useCustomImage ? product.imageSmall || product.image : `/media/products/${encodeURIComponent(product.id)}-small.webp`;
    if (photoSrc) photo.src = photoSrc;
    photo.alt = '';
    photo.loading = 'lazy';
    if (photoSrc) label.append(photo);
    else {
      const placeholder = document.createElement('span');
      placeholder.className = 'inventory-photo-placeholder';
      placeholder.textContent = 'No photo';
      label.append(placeholder);
    }
    label.append(document.createTextNode(product.name));
    identity.append(label);
    for (const [label, text] of [['Code', product.code], ['Category', product.category], ['Type', product.kind]]) {
      const cell = row.insertCell();
      cell.dataset.label = label;
      cell.textContent = text;
    }
    const edit = document.createElement('button');
    edit.className = 'secondary';
    edit.textContent = 'Edit';
    edit.setAttribute('aria-label', `Edit ${product.name}, ${product.code}`);
    edit.addEventListener('click', () => openProduct(product));
    const remove = document.createElement('button');
    remove.className = 'secondary';
    remove.textContent = 'Delete';
    remove.setAttribute('aria-label', `Delete ${product.name}, ${product.code}`);
    remove.addEventListener('click', () => {
      pendingDelete = product;
      document.querySelector('#delete-message').textContent = `${product.name} (${product.code}) will be removed from the storefront.`;
      deleteForm.querySelector('.form-status').textContent = '';
      deleteDialog.showModal();
      deleteDialog.querySelector('[data-close]').focus();
    });
    const actions = document.createElement('div');
    actions.className = 'row-actions';
    actions.append(edit, remove);
    row.insertCell().append(actions);
    row.className = 'inventory-row';
    return row;
  });
  if (!rows.length) {
    const row = document.createElement('tr');
    const cell = row.insertCell();
    cell.colSpan = 5;
    cell.textContent = 'No products match your search.';
    rows.push(row);
  }
  document.querySelector('#products').replaceChildren(...rows);
}

function render() {
  const selected = filter.value;
  filter.replaceChildren(new Option('All categories', ''), ...catalogue.categories.map(name => new Option(name)));
  filter.value = selected;
  productForm.elements.namedItem('category').replaceChildren(...catalogue.categories.map(name => new Option(name)));
  document.querySelector('#category-list').replaceChildren(...catalogue.categories.map(name => {
    const item = document.createElement('li');
    item.textContent = name;
    return item;
  }));
  renderProducts();
}

function openProduct(product) {
  productForm.reset();
  photoInput.required = !product;
  setPreview(product && (product.useCustomImage ? product.image : `/media/products/${encodeURIComponent(product.id)}-small.webp`));
  document.querySelector('#product-title').textContent = product ? 'Edit product' : 'Add product';
  productForm.querySelector('.form-status').textContent = '';
  if (product) {
    for (const name of ['id', 'name', 'code', 'category', 'kind', 'color', 'size', 'description']) {
      productForm.elements.namedItem(name).value = product[name] ?? '';
    }
    productForm.elements.namedItem('material').value = (product.material || '')
      .split(/\/|\r?\n/).map(part => part.trim()).filter(Boolean).join('\n');
  }
  productDialog.showModal();
  productForm.elements.namedItem('name').focus();
}

function setPreview(src) {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = src?.startsWith('blob:') ? src : undefined;
  preview.hidden = !src;
  document.querySelector('#photo-placeholder').hidden = !!src;
  if (src) preview.src = src;
  else preview.removeAttribute('src');
}

async function encodePhoto(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 20_000_000) {
    throw new Error('Choose a JPG, PNG or WebP photo under 20 MB.');
  }
  const image = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 960 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    const encoded = canvas.toDataURL('image/webp', 0.86);
    if (!encoded.startsWith('data:image/webp;base64,')) throw new Error('This browser could not optimize the photo.');
    return encoded.split(',')[1];
  } finally {
    image.close();
  }
}

photoInput.addEventListener('change', () => {
  const photo = photoInput.files[0];
  if (photo) setPreview(URL.createObjectURL(photo));
});
productDialog.addEventListener('close', () => setPreview());

async function save(form, prepareChange, onSuccess) {
  const button = form.querySelector('button');
  const feedback = form.querySelector('.form-status');
  button.disabled = true;
  feedback.textContent = 'Saving…';
  try {
    catalogue = await request('/api/catalogue', await prepareChange());
    render();
    onSuccess();
  } catch (error) {
    feedback.textContent = error.message;
  } finally {
    button.disabled = false;
  }
}

search.addEventListener('input', () => { if (catalogue) renderProducts(); });
filter.addEventListener('change', () => { if (catalogue) renderProducts(); });
document.querySelector('#add-product').addEventListener('click', () => { if (catalogue) openProduct(); });
document.querySelector('#manage-categories').addEventListener('click', () => { if (catalogue) categoryDialog.showModal(); });
document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
passwordButton.addEventListener('click', () => {
  passwordForm.reset();
  passwordForm.querySelector('.form-status').textContent = '';
  passwordDialog.showModal();
});
passwordDialog.addEventListener('close', () => passwordForm.reset());
passwordForm.addEventListener('submit', async event => {
  event.preventDefault();
  const feedback = passwordForm.querySelector('.form-status');
  const button = passwordForm.querySelector('button');
  const { currentPassword, newPassword, confirmation } = Object.fromEntries(new FormData(passwordForm));
  if (newPassword !== confirmation) {
    feedback.textContent = 'The new passwords do not match.';
    return;
  }
  button.disabled = true;
  feedback.textContent = 'Saving…';
  try {
    await request('/api/password', { currentPassword, newPassword });
    window.location.reload();
  } catch (error) {
    feedback.textContent = error.message;
    button.disabled = false;
  }
});
document.querySelector('#sign-out').addEventListener('click', async () => {
  try {
    await request('/api/logout', {});
    window.location.reload();
  } catch (error) {
    status.textContent = error.message;
  }
});
productForm.addEventListener('submit', event => {
  event.preventDefault();
  const product = Object.fromEntries(new FormData(productForm));
  const photo = product.photo;
  delete product.photo;
  void save(productForm, async () => {
    if (photo.size) product.photo = await encodePhoto(photo);
    return { action: 'product', product };
  }, () => {
    productDialog.close();
    status.textContent = product.id ? 'Product updated.' : 'Product added.';
  });
});
categoryForm.addEventListener('submit', event => {
  event.preventDefault();
  const name = new FormData(categoryForm).get('name');
  void save(categoryForm, () => ({ action: 'category', name }), () => {
    categoryForm.reset();
    categoryForm.querySelector('.form-status').textContent = '';
    categoryDialog.close();
    status.textContent = 'Category added.';
  });
});
deleteForm.addEventListener('submit', event => {
  event.preventDefault();
  const { id } = pendingDelete;
  void save(deleteForm, () => ({ action: 'delete', id }), () => {
    deleteDialog.close();
    status.textContent = 'Product deleted from the catalogue.';
  });
});

try {
  catalogue = await request('/api/catalogue');
  render();
  const account = await request('/api/account');
  passwordButton.hidden = !account.canChangePassword;
} catch (error) {
  status.textContent = error.message;
}
