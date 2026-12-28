const { DataTypes: T } = require('sequelize');
const { sequelize } = require('./db');
const STATUSES = ['قيد المراجعة', 'تم الشحن', 'تم التوصيل'];
const GOVS = ['القاهرة','الجيزة','الإسكندرية','الدقهلية','البحر الأحمر','البحيرة','الفيوم','الغربية','الإسماعيلية','المنوفية','المنيا','القليوبية','الوادي الجديد','السويس','أسوان','أسيوط','بني سويف','بورسعيد','دمياط','الشرقية','جنوب سيناء','كفر الشيخ','مطروح','الأقصر','قنا','شمال سيناء','سوهاج'];
const DEFAULT_FEES = { 'القاهرة': 45, 'الجيزة': 45, 'الإسكندرية': 55, 'القليوبية': 50 };
const Product = sequelize.define('Product', {
  title: { type: T.STRING, allowNull: false },
  price: { type: T.INTEGER, allowNull: false },
  discount: { type: T.INTEGER, defaultValue: 0 }, // percent, 0 = no offer
  video: T.TEXT, // uploaded product video (/uploads/xxx.mp4)
  family: T.STRING, // same value = products that are colors/shapes of each other
  subcategory: T.STRING, // for shoes: ترتان | استارز
  stock: { type: T.INTEGER, allowNull: true }, // null = unlimited / not tracked
  category: { type: T.ENUM('جديد', 'رجالي', 'حريمي', 'أحذية رياضية', 'أدوات رياضية', 'عروض', 'معدات'), allowNull: false },
  sizes: { type: T.JSON, defaultValue: ['S', 'M', 'L', 'XL'] },
  colors: { type: T.JSON, defaultValue: [] }, // [{name,hex}]
  images: { type: T.JSON, defaultValue: [] }, // extra gallery URLs
  image: T.TEXT, fabric: { type: T.STRING, defaultValue: 'بوليستر سريع الجفاف' }, description: T.TEXT,
});
const Order = sequelize.define('Order', {
  contact: { type: T.STRING, allowNull: false }, subscribe: T.BOOLEAN, country: T.STRING,
  firstName: T.STRING, lastName: T.STRING, address: T.TEXT, city: T.STRING,
  governorate: T.STRING, postalCode: T.STRING, phone: { type: T.STRING, allowNull: false },
  items: { type: T.JSON, allowNull: false }, // [{productId,title,size,color,quantity,price}]
  stockDeducted: { type: T.BOOLEAN, defaultValue: false },
  subtotal: T.INTEGER, shipping: { type: T.INTEGER, defaultValue: 0 }, total: T.INTEGER,
  status: { type: T.ENUM(...STATUSES), defaultValue: STATUSES[0] },
});
const Banner = sequelize.define('Banner', { image: { type: T.TEXT, allowNull: false }, title: T.STRING, subtitle: T.STRING });
const ShippingRate = sequelize.define('ShippingRate', {
  governorate: { type: T.STRING, primaryKey: true }, fee: { type: T.INTEGER, allowNull: false, defaultValue: 0 },
}, { timestamps: false });
for (const M of [Product, Order, Banner]) M.prototype.toJSON = function () { const v = { ...this.get() }; v._id = String(v.id); return v; };
const finalPrice = p => Math.round(p.price * (100 - (p.discount || 0)) / 100);
async function ensureShipping() {
  const have = new Set((await ShippingRate.findAll()).map(r => r.governorate));
  const missing = GOVS.filter(g => !have.has(g));
  if (missing.length) await ShippingRate.bulkCreate(missing.map(g => ({ governorate: g, fee: DEFAULT_FEES[g] ?? 75 })));
}
module.exports = { Product, Order, Banner, ShippingRate, STATUSES, GOVS, finalPrice, ensureShipping };
