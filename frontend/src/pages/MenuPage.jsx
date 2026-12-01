// Menu management (manager).
// v1: one flat table with "Yes/No" text for availability, an inline edit form
// that replaced the row, and bulk errors listed by 8-char UUIDs.
// v2: grouped by category, search, one-tap availability switch, edit/add in a
// dialog, a sticky bulk-action bar, and bulk results reported by item name.
import { useState, useEffect, useCallback, useMemo } from 'react';
import { fetchMenu, createMenuItem, updateMenuItem, bulkUpdateMenuItems } from '../api';
import Icon from '../components/Icon';
import { Banner, Button, ConfirmDialog, EmptyState, Modal, SkeletonRows, useToast, useDocumentTitle } from '../components/ui';
import { money } from '../lib/format';

const DEFAULT_CATS = ['Starters', 'Mains', 'Sides', 'Desserts', 'Drinks'];

export default function MenuPage() {
  useDocumentTitle('Menu');
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(new Set());
  const [editing, setEditing] = useState(null);   // item or {} for new
  const [bulkPrice, setBulkPrice] = useState('');
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkReport, setBulkReport] = useState(null);
  const [toggling, setToggling] = useState('');

  const load = useCallback(async () => {
    try {
      const { items } = await fetchMenu('all');
      setItems(items);
      setError('');
    } catch (err) {
      setError(err.message || 'Could not load the menu.');
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const categories = useMemo(
    () => Array.from(new Set([...DEFAULT_CATS, ...items.map((i) => i.category || 'Mains')])),
    [items],
  );
  const filtered = items.filter((i) => i.name.toLowerCase().includes(q.trim().toLowerCase()));
  const grouped = categories
    .map((c) => ({ cat: c, list: filtered.filter((i) => (i.category || 'Mains') === c) }))
    .filter((g) => g.list.length);
  const unavailable = items.filter((i) => !i.isAvailable).length;

  const toggle = (id) => setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const nameOf = (id) => items.find((i) => i.id === id)?.name || 'Item';

  const toggleAvailable = async (item) => {
    setToggling(item.id);
    try {
      await updateMenuItem(item.id, { is_available: !item.isAvailable });
      setItems((list) => list.map((i) => (i.id === item.id ? { ...i, isAvailable: !i.isAvailable } : i)));
      toast(`${item.name} is now ${item.isAvailable ? 'hidden from waiters (sold out)' : 'available to order'}`, {
        action: { label: 'Undo', onClick: () => updateMenuItem(item.id, { is_available: item.isAvailable }).then(load) },
      });
    } catch (err) {
      toast(err.message || 'Could not update', { type: 'error' });
    } finally {
      setToggling('');
    }
  };

  const bulk = async (data, label) => {
    setBulkBusy(true);
    setBulkReport(null);
    try {
      const ids = [...selected];
      const r = await bulkUpdateMenuItems(ids, data);
      setBulkReport({ ...r, label });
      if (r.rejected.length === 0) toast(`${label}: ${r.succeeded.length} item${r.succeeded.length !== 1 ? 's' : ''} updated`);
      setSelected(new Set());
      setBulkPrice('');
      await load();
    } catch (err) {
      toast(err.message || 'Bulk update failed', { type: 'error' });
    } finally {
      setBulkBusy(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Menu</h1>
          <p className="sub">{items.length} dishes · {unavailable} sold out. Waiters only see dishes that are switched on.</p>
        </div>
        <button className="btn btn-primary btn-lg" onClick={() => setEditing({})}><Icon name="plus" /> Add dish</button>
      </div>

      {error && <Banner type="error">{error}</Banner>}
      {bulkReport && bulkReport.rejected.length > 0 && (
        <Banner type="warn" onClose={() => setBulkReport(null)}>
          <b>{bulkReport.label}:</b> {bulkReport.succeeded.length} updated, {bulkReport.rejected.length} not updated.
          <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
            {bulkReport.rejected.map((r) => <li key={r.id}><b>{nameOf(r.id)}</b>: {r.reason}</li>)}
          </ul>
        </Banner>
      )}

      <div className="card">
        <div className="row" style={{ marginBottom: 6 }}>
          <div className="input-icon" style={{ flex: '1 1 260px' }}>
            <Icon name="search" size={18} />
            <input className="input" type="search" placeholder="Search dishes" aria-label="Search dishes"
              value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          {filtered.length > 0 && (
            <label className="row" style={{ gap: 8, cursor: 'pointer' }}>
              <input type="checkbox" className="check"
                checked={filtered.length > 0 && filtered.every((i) => selected.has(i.id))}
                onChange={(e) => setSelected(e.target.checked ? new Set(filtered.map((i) => i.id)) : new Set())} />
              <span className="muted">Select all</span>
            </label>
          )}
        </div>

        {loading ? <SkeletonRows rows={6} /> : grouped.length === 0 ? (
          <EmptyState icon="book" title={q ? `No dishes match "${q}"` : 'No dishes yet'}
            action={!q && <button className="btn btn-primary" onClick={() => setEditing({})}>Add the first dish</button>} />
        ) : grouped.map((g) => (
          <div key={g.cat}>
            <div className="cat-head">{g.cat} <span className="hint">({g.list.length})</span></div>
            {g.list.map((i) => (
              <div key={i.id} className={`menu-row${i.isAvailable ? '' : ' unavailable'}`}>
                <input type="checkbox" className="check" aria-label={`Select ${i.name}`}
                  checked={selected.has(i.id)} onChange={() => toggle(i.id)} />
                <div className="mr-name" style={{ fontWeight: 600 }}>
                  {i.name}
                  {!i.isAvailable && <span className="hint" style={{ fontWeight: 500 }}> · sold out</span>}
                </div>
                <span className="mr-price num" style={{ fontWeight: 600 }}>{money(i.price)}</span>
                <label className="switch" title="Available to order">
                  <input type="checkbox" checked={i.isAvailable} disabled={toggling === i.id}
                    onChange={() => toggleAvailable(i)} aria-label={`${i.name} available`} />
                  <span className="track" />
                  <span className="sr-only">{i.isAvailable ? 'Available' : 'Sold out'}</span>
                </label>
                <button className="icon-btn mr-edit" onClick={() => setEditing(i)} aria-label={`Edit ${i.name}`}>
                  <Icon name="edit" size={18} />
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>

      {selected.size > 0 && (
        <div className="bulk-bar" role="region" aria-label="Bulk actions">
          <b>{selected.size} selected</b>
          <span className="spacer" />
          <Button className="btn-sm" loading={bulkBusy} onClick={() => bulk({ is_available: true }, 'Mark available')}>Mark available</Button>
          <Button className="btn-sm" loading={bulkBusy} onClick={() => bulk({ is_available: false }, 'Mark sold out')}>Mark sold out</Button>
          <input className="input" type="number" step="0.01" min="0" placeholder="New price" aria-label="New price for selected"
            value={bulkPrice} onChange={(e) => setBulkPrice(e.target.value)} />
          <Button className="btn-sm btn-primary" disabled={bulkPrice === ''} loading={bulkBusy}
            onClick={() => bulk({ price: parseFloat(bulkPrice) }, `Set price ${money(bulkPrice)}`)}>Set price</Button>
          <button className="btn btn-sm btn-ghost" style={{ color: '#fff' }} onClick={() => setSelected(new Set())}>Clear</button>
        </div>
      )}

      {editing && (
        <ItemDialog item={editing} categories={categories} onClose={() => setEditing(null)}
          onSaved={(msg) => { setEditing(null); toast(msg); load(); }} />
      )}
    </>
  );
}

function ItemDialog({ item, categories, onClose, onSaved }) {
  const isNew = !item.id;
  const [name, setName] = useState(item.name || '');
  const [price, setPrice] = useState(item.price != null ? String(Number(item.price)) : '');
  const [category, setCategory] = useState(item.category || 'Mains');
  const [available, setAvailable] = useState(item.isAvailable ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirmArchive, setConfirmArchive] = useState(false);

  const priceNum = parseFloat(price);
  const nameErr = !name.trim() ? 'Enter a dish name' : '';
  const priceErr = price === '' ? 'Enter a price' : Number.isNaN(priceNum) || priceNum < 0 ? 'Price must be 0 or more' : '';
  const [touched, setTouched] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setTouched(true);
    if (nameErr || priceErr) return;
    setSaving(true);
    setError('');
    try {
      const data = { name: name.trim(), price: priceNum, is_available: available, category };
      if (isNew) await createMenuItem(data);
      else await updateMenuItem(item.id, data);
      onSaved(isNew ? `${name.trim()} added to the menu` : `${name.trim()} saved`);
    } catch (err) {
      setError(err.message || 'Could not save');
      setSaving(false);
    }
  };

  const archive = async () => {
    setSaving(true);
    try {
      await updateMenuItem(item.id, { is_archived: true });
      onSaved(`${item.name} archived. Past orders keep their prices.`);
    } catch (err) {
      setError(err.message || 'Could not archive');
      setSaving(false);
    }
  };

  if (confirmArchive) {
    return (
      <ConfirmDialog danger title={`Archive ${item.name}?`} confirmLabel="Archive dish" loading={saving}
        body="It will be removed from the menu for everyone. Orders that already include it are not affected."
        onConfirm={archive} onCancel={() => setConfirmArchive(false)} />
    );
  }

  return (
    <Modal title={isNew ? 'Add a dish' : `Edit ${item.name}`} onClose={onClose}>
      <form onSubmit={save} noValidate style={{ marginTop: 12 }}>
        {error && <Banner type="error">{error}</Banner>}
        <div className="field">
          <label htmlFor="d-name">Name</label>
          <input id="d-name" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={255}
            aria-invalid={touched && !!nameErr} aria-describedby="d-name-err" />
          {touched && nameErr && <span id="d-name-err" className="field-error"><Icon name="alert" size={14} />{nameErr}</span>}
        </div>
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <div className="field" style={{ flex: 1 }}>
            <label htmlFor="d-price">Price ($)</label>
            <input id="d-price" className="input" type="number" inputMode="decimal" step="0.01" min="0" value={price}
              onChange={(e) => setPrice(e.target.value)} aria-invalid={touched && !!priceErr} aria-describedby="d-price-err" />
            {touched && priceErr && <span id="d-price-err" className="field-error"><Icon name="alert" size={14} />{priceErr}</span>}
            {!isNew && <span className="hint">Changing the price only affects new orders.</span>}
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label htmlFor="d-cat">Category</label>
            <input id="d-cat" className="input" list="cat-list" value={category} onChange={(e) => setCategory(e.target.value)} maxLength={50} />
            <datalist id="cat-list">{categories.map((c) => <option key={c} value={c} />)}</datalist>
          </div>
        </div>
        <label className="switch">
          <input type="checkbox" checked={available} onChange={(e) => setAvailable(e.target.checked)} />
          <span className="track" /> Available to order
        </label>
        <div className="dialog-actions" style={{ justifyContent: 'space-between' }}>
          {!isNew ? (
            <button type="button" className="btn btn-ghost" style={{ color: 'var(--danger)' }} onClick={() => setConfirmArchive(true)}>
              <Icon name="archive" size={16} /> Archive
            </button>
          ) : <span />}
          <div className="row">
            <button type="button" className="btn" onClick={onClose}>Cancel</button>
            <Button type="submit" className="btn-primary" loading={saving}>{isNew ? 'Add dish' : 'Save changes'}</Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
