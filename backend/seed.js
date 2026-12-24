const { initDb } = require('./db'); const { Product, ensureShipping } = require('./models');
const u = id => `https://images.unsplash.com/${id}?w=800&q=80`;
const L = ['S', 'M', 'L', 'XL'], SHOE = ['40', '41', '42', '43', '44', '45'];
const BLK = [];
// [title, price, category, image, discount, sizes, colors, fabric, description, subcategory, stock]
const data = [
  ['حذاء كرة قدم ترتان', 1599, 'أحذية رياضية', 'photo-1542291026-7eec264c27ff', 20, SHOE, BLK, 'شبك تنفس ونعل مطاطي', 'حذاء مخصص للنجيلة الصناعي بنعل مطاطي مريح وثبات عالي.', 'ترتان', 25],
  ['حذاء كرة قدم استارز', 1799, 'أحذية رياضية', 'photo-1460353581641-37baddab0fa2', 0, SHOE, BLK, 'جلد صناعي ونعل بمسامير', 'حذاء مخصص للنجيلة الطبيعي بمسامير تثبيت للملاعب العشبية.', 'استارز', 18],
  ['تيشيرت تدريب سريع الجفاف - أسود', 399, 'جديد', 'photo-1517836357463-d25dfeac3438', 0, L, BLK, 'بوليستر سريع الجفاف', 'قماش يمتص العرق ويجف بسرعة أثناء التمرين.', null, 40, 'train-tee'],
  ['تيشيرت تدريب سريع الجفاف - أبيض', 399, 'جديد', 'photo-1571019613454-1cb2f99b2d8b', 0, L, BLK, 'بوليستر سريع الجفاف', 'قماش يمتص العرق ويجف بسرعة أثناء التمرين.', null, 35, 'train-tee'],
  ['طقم جيم نسائي (ليجنج + توب)', 749, 'حريمي', 'photo-1518611012118-696072aa579a', 15, L, BLK, 'نايلون وسبانديكس', 'قصّة مرنة تتحرك معك وتدعم الأداء.', null, 30],
  ['هودي جري رجالي', 899, 'رجالي', 'photo-1483721310020-03333e577078', 0, L, BLK, 'قطن وبوليستر', 'هودي خفيف مناسب للإحماء والجري في الطقس البارد.', null, 22],
  ['كرة قدم احترافية', 450, 'أدوات رياضية', 'photo-1575361204480-aadea25e6e68', 0, ['مقاس 5'], [], 'جلد صناعي PU', 'كرة متينة بارتداد ثابت للملاعب العشبية والصناعية.', null, 50],
  ['دمبل مطاطي', 350, 'عروض', 'photo-1534438327276-14e5300c3a48', 30, ['5 كجم', '10 كجم'], [], 'مطاط وحديد صب', 'قبضة مريحة وغلاف مطاطي يحمي الأرضية.', null, 12],
];
initDb().then(async () => {
  await ensureShipping();
  await Product.destroy({ where: {} });
  await Product.bulkCreate(data.map(([title, price, category, id, discount, sizes, colors, fabric, description, subcategory, stock, family]) => ({ family, title, price, category, discount, sizes, colors, fabric, description, subcategory, stock, images: [u(id)], image: u(id) })));
  console.log('Seeded'); process.exit();
}).catch(e => { console.error(e.message); process.exit(1); });
