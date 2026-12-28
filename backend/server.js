require('dotenv').config();
const { Op } = require('sequelize');
const fs = require('fs'), path = require('path');
const express = require('express'), cors = require('cors'), crypto = require('crypto');
const { initDb } = require('./db');
const { Product, Order, Banner, ShippingRate, STATUSES, finalPrice, ensureShipping } = require('./models');
const { sendOrderEmail, sendCustomerEmail } = require('./mailer');
const app = express();
const UP = path.join(__dirname, 'uploads'); fs.mkdirSync(UP, { recursive: true });
app.use(cors(), express.json({ limit: '15mb' }));
app.use('/uploads', express.static(UP, { maxAge: '7d' }));
const tokens = new Set();
const auth = (req, res, next) => tokens.has((req.headers.authorization || '').replace('Bearer ', '')) ? next() : res.status(401).json({ error: 'غير مصرح' });
const wrap = fn => (req, res) => fn(req, res).catch(e => { console.error(e); res.status(500).json({ error: 'خطأ في الخادم' }); });

app.post('/api/admin/login', (req, res) => {
  const a = Buffer.from(String(req.body.password || '')), b = Buffer.from(process.env.ADMIN_PASSWORD || '');
  if (!b.length || a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(401).json({ error: 'كلمة المرور غير صحيحة' });
  const t = crypto.randomBytes(24).toString('hex'); tokens.add(t); res.json({ token: t });
});
app.get('/api/products', wrap(async (_, res) => res.json(await Product.findAll({ order: [['createdAt', 'DESC']] }))));
const pick = b => ({ title: b.title, price: b.price, discount: Math.min(90, Math.max(0, +b.discount || 0)), category: b.category, sizes: b.sizes, colors: b.colors || [], images: b.images || [], image: b.image || b.images?.[0], fabric: b.fabric || undefined, description: b.description, subcategory: b.category === 'أحذية رياضية' ? (b.subcategory || null) : null, stock: b.stock === '' || b.stock == null ? null : Math.max(0, parseInt(b.stock, 10) || 0), family: (b.family || '').trim() || null, video: b.video || null });
app.get('/api/products/:id', wrap(async (req, res) => {
  const p = await Product.findByPk(req.params.id); if (!p) return res.status(404).json({ error: 'غير موجود' });
  const j = p.toJSON();
  j.variants = p.family ? (await Product.findAll({ where: { family: p.family }, attributes: ['id', 'title', 'image'], order: [['id', 'ASC']] })).map(v => ({ _id: String(v.id), title: v.title, image: v.image })) : [];
  res.json(j);
}));
app.get('/api/products/:id/related', wrap(async (req, res) => {
  const p = await Product.findByPk(req.params.id); if (!p) return res.status(404).json({ error: 'غير موجود' });
  const all = await Product.findAll({ where: { id: { [Op.ne]: p.id } }, order: [['createdAt', 'DESC']] });
  const similar = all.filter(x => x.category === p.category);
  const score = {}, me = String(p.id);
  for (const o of await Order.findAll({ attributes: ['items'] })) {
    const ids = (o.items || []).map(i => String(i.productId));
    if (ids.includes(me)) ids.forEach(id => { if (id !== me) score[id] = (score[id] || 0) + 1; });
  }
  const bought = all.filter(x => score[x.id]).sort((a, b) => score[b.id] - score[a.id]);
  const alsoBought = [...bought, ...all.filter(x => !score[x.id] && x.category !== p.category)];
  res.json({ similar: similar.length ? similar : all, alsoBought });
}));
app.post('/api/products', auth, wrap(async (req, res) => res.status(201).json(await Product.create(pick(req.body)))));
app.put('/api/products/:id', auth, wrap(async (req, res) => { const p = await Product.findByPk(req.params.id); if (!p) return res.status(404).json({ error: 'غير موجود' }); await p.update(pick(req.body)); res.json(p); }));
// Video upload: streamed to disk (not held in memory), so large files are fine.
const MAX_VIDEO = 250 * 1024 * 1024;
app.post('/api/upload-video', auth, (req, res) => {
  const type = req.headers['content-type'];
  if (!['video/mp4', 'video/webm'].includes(type)) return res.status(400).json({ error: 'الفيديو لازم يكون MP4 أو WEBM' });
  const id = crypto.randomBytes(8).toString('hex'), tmp = path.join(UP, id + '.part');
  const out = fs.createWriteStream(tmp); let size = 0, head = Buffer.alloc(0), tooBig = false, done = false;
  const finish = (code, body) => { if (done) return; done = true; fs.rm(tmp, { force: true }, () => {}); res.status(code).json(body); };
  req.on('data', c => {
    if (tooBig) return; size += c.length;
    if (size > MAX_VIDEO) { tooBig = true; out.destroy(); return; }   // keep draining the request, answer at the end
    if (head.length < 12) head = Buffer.concat([head, c]).subarray(0, 12);
    if (!out.write(c)) { req.pause(); out.once('drain', () => req.resume()); }
  });
  req.on('end', () => {
    if (tooBig) return finish(413, { error: 'حجم الفيديو أكبر من 250 ميجا' });
    out.end(() => {
      const isMp4 = head.length >= 8 && head.toString('latin1', 4, 8) === 'ftyp', isWebm = head.length >= 4 && head[0] === 0x1a && head[1] === 0x45 && head[2] === 0xdf && head[3] === 0xa3;
      if (!isMp4 && !isWebm) return finish(400, { error: 'الملف ليس MP4 أو WEBM صالح' });
      const name = id + (isMp4 ? '.mp4' : '.webm');
      fs.rename(tmp, path.join(UP, name), err => { if (err) return finish(500, { error: 'تعذّر حفظ الفيديو' }); done = true; res.status(201).json({ url: `/uploads/${name}` }); });
    });
  });
  req.on('error', () => { out.destroy(); fs.rm(tmp, { force: true }, () => {}); });
  req.on('aborted', () => { out.destroy(); fs.rm(tmp, { force: true }, () => {}); });
});
app.post('/api/uploads', auth, wrap(async (req, res) => {
  const m = /^data:image\/(png|jpeg|webp);base64,(.+)$/.exec(req.body.data || '');
  if (!m) return res.status(400).json({ error: 'صيغة الصورة غير مدعومة (PNG أو JPG أو WEBP)' });
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > 8 * 1024 * 1024) return res.status(400).json({ error: 'حجم الصورة كبير (الحد 8 ميجا)' });
  const name = crypto.randomBytes(8).toString('hex') + '.' + (m[1] === 'jpeg' ? 'jpg' : m[1]);
  fs.writeFileSync(path.join(UP, name), buf);
  res.status(201).json({ url: `/uploads/${name}` });
}));
app.get('/api/banners', wrap(async (_, res) => res.json(await Banner.findAll({ order: [['id', 'ASC']] }))));
app.post('/api/banners', auth, wrap(async (req, res) => {
  const m = /^data:image\/(png|jpeg|webp);base64,(.+)$/.exec(req.body.data || '');
  if (!m) return res.status(400).json({ error: 'صيغة الصورة غير مدعومة (PNG أو JPG أو WEBP)' });
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > 8 * 1024 * 1024) return res.status(400).json({ error: 'حجم الصورة كبير (الحد 8 ميجا)' });
  const name = crypto.randomBytes(8).toString('hex') + '.' + (m[1] === 'jpeg' ? 'jpg' : m[1]);
  fs.writeFileSync(path.join(UP, name), buf);
  res.status(201).json(await Banner.create({ image: `/uploads/${name}`, title: req.body.title || '', subtitle: req.body.subtitle || '' }));
}));
app.delete('/api/banners/:id', auth, wrap(async (req, res) => {
  const b = await Banner.findByPk(req.params.id);
  if (b) { const f = path.join(UP, path.basename(b.image)); fs.rm(f, { force: true }, () => {}); await b.destroy(); }
  res.json({ ok: true });
}));
app.get('/api/shipping', wrap(async (_, res) => res.json(await ShippingRate.findAll({ order: [['governorate', 'ASC']] }))));
app.put('/api/shipping', auth, wrap(async (req, res) => { for (const r of req.body.rates || []) await ShippingRate.upsert({ governorate: r.governorate, fee: Math.max(0, +r.fee || 0) }); res.json({ ok: true }); }));
app.delete('/api/products/:id', auth, wrap(async (req, res) => { await Product.destroy({ where: { id: req.params.id } }); res.json({ ok: true }); }));

app.post('/api/orders', wrap(async (req, res) => {
  const b = req.body;
  if (!b.contact || !b.phone || !b.firstName || !b.address || !b.city || !b.governorate || !b.items?.length) return res.status(400).json({ error: 'بيانات الطلب غير مكتملة' });
  const items = [], need = {};
  for (const i of b.items) {
    const p = await Product.findByPk(i.productId);
    if (!p) return res.status(400).json({ error: 'أحد المنتجات لم يعد متاحًا' });
    const q = Math.max(1, +i.quantity || 1); need[p.id] = (need[p.id] || 0) + q;
    if (p.stock !== null && need[p.id] > p.stock) return res.status(400).json({ error: p.stock === 0 ? `المنتج "${p.title}" نفد من المخزون` : `المتاح من "${p.title}" ${p.stock} قطع فقط` });
    items.push({ productId: String(p.id), title: p.title, size: i.size, color: i.color || '', quantity: q, price: finalPrice(p) });
  }
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping = (await ShippingRate.findByPk(b.governorate))?.fee ?? 0;
  const total = subtotal + shipping;
  const { contact, subscribe, country, firstName, lastName, address, city, governorate, postalCode, phone } = b;
  const order = await Order.create({ contact, subscribe, country, firstName, lastName, address, city, governorate, postalCode, phone, items, subtotal, shipping, total });
  sendOrderEmail(order).catch(e => console.error('Owner email failed:', e.message));
  sendCustomerEmail(order).catch(e => console.error('Customer email failed:', e.message));
  res.status(201).json({ id: String(order.id), total });
}));
app.get('/api/orders', auth, wrap(async (_, res) => res.json(await Order.findAll({ order: [['createdAt', 'DESC']] }))));
app.patch('/api/orders/:id', auth, wrap(async (req, res) => {
  if (!STATUSES.includes(req.body.status)) return res.status(400).json({ error: 'حالة غير صحيحة' });
  const o = await Order.findByPk(req.params.id); if (!o) return res.status(404).json({ error: 'غير موجود' });
  // Stock is deducted when the order leaves "قيد المراجعة" (shipped/delivered) and restored if it goes back.
  const shipped = req.body.status !== STATUSES[0];
  if (shipped !== !!o.stockDeducted) {
    for (const i of o.items) {
      const p = await Product.findByPk(i.productId);
      if (p && p.stock !== null) await p.update({ stock: Math.max(0, p.stock + (shipped ? -i.quantity : i.quantity)) });
    }
  }
  await o.update({ status: req.body.status, stockDeducted: shipped });
  res.json(o);
}));
app.delete('/api/orders/:id', auth, wrap(async (req, res) => { await Order.destroy({ where: { id: req.params.id } }); res.json({ ok: true }); }));
initDb().then(ensureShipping).then(() => Product.update({ category: 'أدوات رياضية' }, { where: { category: 'معدات' } })).then(() => { const srv = app.listen(process.env.PORT || 5000, () => console.log('API running')); srv.requestTimeout = 0; }).catch(e => { console.error('DB error:', e.message); process.exit(1); });
