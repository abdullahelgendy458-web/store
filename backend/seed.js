const { initDb } = require('./db'); const { Product, ensureShipping } = require('./models');
const u = id => `https://images.unsplash.com/${id}?w=800&q=80`;
const L = ['S', 'M', 'L', 'XL'], SHOE = ['40', '41', '42', '43', '44', '45'];
const BLK = [{ name: 'أسود', hex: '#111111' }, { name: 'رمادي', hex: '#8a8a8a' }, { name: 'أبيض', hex: '#ffffff' }];
// [title, price, category, image, discount, sizes, colors, fabric, description]
const data = [
  ['حذاء جري خفيف', 1599, 'أحذية رياضية', 'photo-1542291026-7eec264c27ff', 20, SHOE, BLK, 'شبك تنفس ونعل مطاطي', 'حذاء جري بوزن خفيف وتبطين مريح للمسافات الطويلة.'],
  ['حذاء تدريب رياضي', 1299, 'أحذية رياضية', 'photo-1460353581641-37baddab0fa2', 0, SHOE, BLK, 'شبك تنفس ونعل مطاطي', 'ثبات وتماسك للتمارين اليومية والجيم.'],
  ['تيشيرت تدريب سريع الجفاف', 399, 'جديد', 'photo-1517836357463-d25dfeac3438', 0, L, BLK, 'بوليستر سريع الجفاف', 'قماش يمتص العرق ويجف بسرعة أثناء التمرين.'],
  ['طقم جيم نسائي (ليجنج + توب)', 749, 'حريمي', 'photo-1518611012118-696072aa579a', 15, L, BLK, 'نايلون وسبانديكس', 'قصّة مرنة تتحرك معك وتدعم الأداء.'],
  ['هودي جري رجالي', 899, 'رجالي', 'photo-1483721310020-03333e577078', 0, L, BLK, 'قطن وبوليستر', 'هودي خفيف مناسب للإحماء والجري في الطقس البارد.'],
  ['كرة قدم احترافية', 450, 'معدات', 'photo-1575361204480-aadea25e6e68', 0, ['مقاس 5'], [], 'جلد صناعي PU', 'كرة متينة بارتداد ثابت للملاعب العشبية والصناعية.'],
  ['دمبل مطاطي', 350, 'عروض', 'photo-1534438327276-14e5300c3a48', 30, ['5 كجم', '10 كجم'], [], 'مطاط وحديد صب', 'قبضة مريحة وغلاف مطاطي يحمي الأرضية.'],
];
initDb().then(async () => {
  await ensureShipping();
  await Product.destroy({ where: {} });
  await Product.bulkCreate(data.map(([title, price, category, id, discount, sizes, colors, fabric, description]) => ({ title, price, category, discount, sizes, colors, fabric, description, images: [u(id)], image: u(id) })));
  console.log('Seeded'); process.exit();
}).catch(e => { console.error(e.message); process.exit(1); });
