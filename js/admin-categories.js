/* ==========================================================================
   js/admin-categories.js — Category Taxonomy Manager & Swatch Preview
   Full CRUD, studio accent swatch picker, live poster plate preview,
   reordering, and safe referential integrity when renaming or deleting.
   ========================================================================== */

(function () {
  var STUDIO_SWATCHES = [
    { name: 'Cobalt', hex: '#2447E5' },
    { name: 'Violet', hex: '#5B2BE0' },
    { name: 'Forest', hex: '#187846' },
    { name: 'Crimson', hex: '#A61E3B' },
    { name: 'Persimmon', hex: '#F25C24' },
    { name: 'Duke Gold', hex: '#FFCA28' },
    { name: 'Indigo', hex: '#1D1438' },
    { name: 'Teal', hex: '#0F766E' }
  ];

  var ctx = null; // { getData, markDirty, notify, onCategoriesChanged }

  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (s) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s];
    });
  }

  function slugify(str) {
    return String(str || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40);
  }

  function isLightColor(hex) {
    if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return false;
    var r = parseInt(hex.slice(1, 3), 16);
    var g = parseInt(hex.slice(3, 5), 16);
    var b = parseInt(hex.slice(5, 7), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.65;
  }

  function updatePreviewPlate() {
    var accentInput = document.getElementById('cat-accent');
    var labelInput = document.getElementById('cat-label');
    var kickerInput = document.getElementById('cat-kicker');
    var plate = document.getElementById('cat-preview-plate');
    var kickerEl = document.getElementById('cat-preview-kicker');
    var titleEl = document.getElementById('cat-preview-title');
    if (!plate) return;

    var hex = /^#[0-9a-f]{6}$/i.test((accentInput.value || '').trim())
      ? accentInput.value.trim().toUpperCase()
      : '#2447E5';

    plate.style.background = hex;
    plate.style.color = isLightColor(hex) ? '#16111F' : '#FFF4E4';

    var label = (labelInput.value || '').trim() || 'Sample Devlog';
    var kicker = (kickerInput.value || '').trim() || (label.toUpperCase() + ' // NOTES');
    if (kickerEl) kickerEl.textContent = kicker;
    if (titleEl) titleEl.textContent = label;

    document.querySelectorAll('#cat-swatch-picker .swatch-btn').forEach(function (btn) {
      btn.classList.toggle('is-selected', (btn.dataset.hex || '').toUpperCase() === hex);
    });
  }

  function renderSwatches() {
    var wrap = document.getElementById('cat-swatch-picker');
    if (!wrap) return;
    wrap.innerHTML = STUDIO_SWATCHES.map(function (sw) {
      return '<button type="button" class="swatch-btn" data-hex="' + sw.hex + '" title="' + sw.name + ' (' + sw.hex + ')" style="background:' + sw.hex + ';" aria-label="' + sw.name + '"></button>';
    }).join('');
  }

  function resetForm() {
    var orig = document.getElementById('cat-edit-original-id');
    var heading = document.getElementById('cat-form-heading');
    var cancelBtn = document.getElementById('btn-cancel-cat-edit');
    var saveBtn = document.getElementById('btn-save-category');

    if (orig) orig.value = '';
    document.getElementById('cat-label').value = '';
    document.getElementById('cat-id').value = '';
    document.getElementById('cat-singular').value = '';
    document.getElementById('cat-kicker').value = '';
    document.getElementById('cat-accent').value = '#2447E5';
    document.getElementById('cat-desc').value = '';

    if (heading) heading.textContent = 'Create Category';
    if (saveBtn) saveBtn.textContent = 'Save Category';
    if (cancelBtn) cancelBtn.hidden = true;
    updatePreviewPlate();
  }

  function loadCategoryIntoForm(cat) {
    if (!cat) return;
    document.getElementById('cat-edit-original-id').value = cat.id;
    document.getElementById('cat-label').value = cat.label || '';
    document.getElementById('cat-id').value = cat.id || '';
    document.getElementById('cat-singular').value = cat.singularLabel || cat.label || '';
    document.getElementById('cat-kicker').value = cat.kicker || '';
    document.getElementById('cat-accent').value = cat.accent || '#2447E5';
    document.getElementById('cat-desc').value = cat.description || '';

    var heading = document.getElementById('cat-form-heading');
    var saveBtn = document.getElementById('btn-save-category');
    var cancelBtn = document.getElementById('btn-cancel-cat-edit');
    if (heading) heading.textContent = 'Edit: ' + cat.label;
    if (saveBtn) saveBtn.textContent = 'Update Category';
    if (cancelBtn) cancelBtn.hidden = false;
    updatePreviewPlate();
  }

  function countArticlesForCategory(catId) {
    var data = ctx.getData();
    return (data.articles || []).filter(function (a) { return a.category === catId; }).length;
  }

  function renderCategoryList() {
    var listEl = document.getElementById('cat-manager-list');
    if (!listEl || !ctx) return;

    var cats = ctx.getData().categories || [];
    if (!cats.length) {
      listEl.innerHTML = '<div class="auth-status-box">No categories yet. Create your first category on the right.</div>';
      return;
    }

    listEl.innerHTML = cats.map(function (cat, idx) {
      var count = countArticlesForCategory(cat.id);
      return (
        '<div class="cat-item" data-cat-id="' + escapeHtml(cat.id) + '">' +
        '  <div class="cat-item-left">' +
        '    <span class="cat-swatch-big" style="background:' + escapeHtml(cat.accent || '#2447E5') + ';"></span>' +
        '    <div class="cat-item-meta">' +
        '      <h4>' + escapeHtml(cat.label) + ' <span class="sidebar-count">' + count + (count === 1 ? ' series' : ' series') + '</span></h4>' +
        '      <span>#' + escapeHtml(cat.id) + ' · ' + escapeHtml(cat.kicker || '') + '</span>' +
        '    </div>' +
        '  </div>' +
        '  <div style="display:flex; gap:5px; flex-wrap:wrap;">' +
        '    <button type="button" class="adm-btn adm-btn--sm" data-cat-act="up" data-idx="' + idx + '"' + (idx === 0 ? ' disabled' : '') + ' title="Move up">↑</button>' +
        '    <button type="button" class="adm-btn adm-btn--sm" data-cat-act="down" data-idx="' + idx + '"' + (idx === cats.length - 1 ? ' disabled' : '') + ' title="Move down">↓</button>' +
        '    <button type="button" class="adm-btn adm-btn--sm" data-cat-act="edit" data-id="' + escapeHtml(cat.id) + '">Edit</button>' +
        '    <button type="button" class="adm-btn adm-btn--danger adm-btn--sm" data-cat-act="delete" data-id="' + escapeHtml(cat.id) + '">Delete</button>' +
        '  </div>' +
        '</div>'
      );
    }).join('');
  }

  function handleSaveCategory(e) {
    e.preventDefault();
    var data = ctx.getData();
    var originalId = (document.getElementById('cat-edit-original-id').value || '').trim();
    var label = (document.getElementById('cat-label').value || '').trim();
    var id = slugify(document.getElementById('cat-id').value || label);
    var singular = (document.getElementById('cat-singular').value || '').trim() || label;
    var kicker = (document.getElementById('cat-kicker').value || '').trim() || (singular.toUpperCase() + ' // NOTES');
    var accentRaw = (document.getElementById('cat-accent').value || '').trim();
    var accent = /^#[0-9a-f]{6}$/i.test(accentRaw) ? accentRaw.toUpperCase() : '#2447E5';
    var description = (document.getElementById('cat-desc').value || '').trim();

    if (!label || !id) {
      ctx.notify('Please enter a category label and URL-safe ID.', true);
      return;
    }

    var duplicate = data.categories.find(function (c) {
      return c.id === id && c.id !== originalId;
    });
    if (duplicate) {
      ctx.notify('A category with ID "' + id + '" already exists.', true);
      return;
    }

    var updatedCat = {
      id: id,
      label: label,
      singularLabel: singular,
      accent: accent,
      kicker: kicker,
      description: description
    };

    if (originalId) {
      var idx = data.categories.findIndex(function (c) { return c.id === originalId; });
      if (idx !== -1) data.categories[idx] = updatedCat;
      // Cascade rename/label updates to every article in this category
      data.articles.forEach(function (art) {
        if (art.category === originalId) {
          art.category = id;
          art.categoryLabel = singular;
        }
      });
      ctx.notify('Updated category "' + label + '". Remember to click Publish Live.');
    } else {
      data.categories.push(updatedCat);
      ctx.notify('Created category "' + label + '". Remember to click Publish Live.');
    }

    ctx.markDirty();
    resetForm();
    renderCategoryList();
    ctx.onCategoriesChanged();
  }

  function handleListClick(e) {
    var btn = e.target.closest('[data-cat-act]');
    if (!btn) return;
    var action = btn.dataset.catAct;
    var data = ctx.getData();

    if (action === 'up' || action === 'down') {
      var idx = parseInt(btn.dataset.idx, 10);
      var swap = action === 'up' ? idx - 1 : idx + 1;
      if (swap < 0 || swap >= data.categories.length) return;
      var tmp = data.categories[idx];
      data.categories[idx] = data.categories[swap];
      data.categories[swap] = tmp;
      ctx.markDirty();
      renderCategoryList();
      ctx.onCategoriesChanged();
      return;
    }

    var id = btn.dataset.id;
    var target = data.categories.find(function (c) { return c.id === id; });
    if (!target) return;

    if (action === 'edit') {
      loadCategoryIntoForm(target);
      return;
    }

    if (action === 'delete') {
      if (data.categories.length <= 1) {
        ctx.notify('You must keep at least one category in the journal.', true);
        return;
      }
      var count = countArticlesForCategory(id);
      var fallback = data.categories.find(function (c) { return c.id !== id; });
      var msg = count > 0
        ? 'Delete "' + target.label + '"? Its ' + count + ' article(s) will be safely moved to "' + fallback.label + '".'
        : 'Delete category "' + target.label + '"?';
      if (!window.confirm(msg)) return;

      data.categories = data.categories.filter(function (c) { return c.id !== id; });
      if (count > 0 && fallback) {
        data.articles.forEach(function (art) {
          if (art.category === id) {
            art.category = fallback.id;
            art.categoryLabel = fallback.singularLabel || fallback.label;
          }
        });
      }
      if (document.getElementById('cat-edit-original-id').value === id) resetForm();
      ctx.markDirty();
      renderCategoryList();
      ctx.onCategoriesChanged();
      ctx.notify('Deleted "' + target.label + '"' + (count ? ' and moved ' + count + ' series to "' + fallback.label + '".' : '.'));
    }
  }

  function init(context) {
    ctx = context;
    renderSwatches();

    var labelInput = document.getElementById('cat-label');
    var idInput = document.getElementById('cat-id');
    var kickerInput = document.getElementById('cat-kicker');
    var accentInput = document.getElementById('cat-accent');
    var swatchWrap = document.getElementById('cat-swatch-picker');
    var form = document.getElementById('cat-editor-form');
    var listEl = document.getElementById('cat-manager-list');
    var cancelBtn = document.getElementById('btn-cancel-cat-edit');
    var newBtn = document.getElementById('btn-reset-cat-form');

    if (labelInput) {
      labelInput.addEventListener('input', function () {
        if (!document.getElementById('cat-edit-original-id').value) {
          idInput.value = slugify(labelInput.value);
        }
        updatePreviewPlate();
      });
    }
    if (kickerInput) kickerInput.addEventListener('input', updatePreviewPlate);
    if (accentInput) accentInput.addEventListener('input', updatePreviewPlate);

    if (swatchWrap) {
      swatchWrap.addEventListener('click', function (e) {
        var btn = e.target.closest('.swatch-btn');
        if (!btn) return;
        accentInput.value = btn.dataset.hex;
        updatePreviewPlate();
      });
    }

    if (form) form.addEventListener('submit', handleSaveCategory);
    if (listEl) listEl.addEventListener('click', handleListClick);
    if (cancelBtn) cancelBtn.addEventListener('click', resetForm);
    if (newBtn) newBtn.addEventListener('click', function () {
      resetForm();
      labelInput && labelInput.focus();
    });

    resetForm();
  }

  function buildCategoryOptionsHtml(selectedId) {
    if (!ctx) return '';
    return (ctx.getData().categories || []).map(function (c) {
      var sel = c.id === selectedId ? ' selected' : '';
      return '<option value="' + escapeHtml(c.id) + '"' + sel + '>' + escapeHtml(c.label) + '</option>';
    }).join('');
  }

  function renderFilterChips(containerEl, activeCategoryId) {
    if (!containerEl || !ctx) return;
    var data = ctx.getData();
    var cats = data.categories || [];
    var articles = data.articles || [];

    var html =
      '<button type="button" class="adm-chip' + (activeCategoryId === 'all' ? ' is-active' : '') + '" data-filter-cat="all">' +
      'All (' + articles.length + ')</button>';

    cats.forEach(function (c) {
      var count = articles.filter(function (a) { return a.category === c.id; }).length;
      html +=
        '<button type="button" class="adm-chip' + (activeCategoryId === c.id ? ' is-active' : '') + '" data-filter-cat="' + escapeHtml(c.id) + '">' +
        '<span class="cat-dot" style="background:' + escapeHtml(c.accent || '#2447E5') + ';"></span>' +
        escapeHtml(c.label) + ' (' + count + ')' +
        '</button>';
    });

    containerEl.innerHTML = html;
  }

  function reassignArticleCategory(slug, newCategoryId) {
    if (!ctx) return false;
    var data = ctx.getData();
    var art = (data.articles || []).find(function (a) { return a.slug === slug; });
    var cat = (data.categories || []).find(function (c) { return c.id === newCategoryId; });
    if (!art || !cat) return false;

    art.category = cat.id;
    art.categoryLabel = cat.singularLabel || cat.label;
    ctx.markDirty();
    renderCategoryList();
    ctx.notify('Moved "' + art.title + '" to ' + cat.label + '.');
    return true;
  }

  window.AdminCategories = {
    init: init,
    render: renderCategoryList,
    resetForm: resetForm,
    slugify: slugify,
    buildCategoryOptionsHtml: buildCategoryOptionsHtml,
    renderFilterChips: renderFilterChips,
    reassignArticleCategory: reassignArticleCategory
  };
})();
