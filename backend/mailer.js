const nodemailer = require('nodemailer');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const waLink = (phone, text) => {
  let p = String(phone).replace(/\D/g, '');
  if (p.startsWith('0020')) p = p.slice(2); else if (p.startsWith('0')) p = '20' + p.slice(1);
  return `https://wa.me/${p}?text=${encodeURIComponent(text)}`;
};
const waMessage = o => `مرحباً ${o.firstName}، شكراً لطلبك من متجرنا 🖤\nإجمالي الطلب: ${o.total} ج.م (الدفع عند الاستلام).\nنؤكد معك عنوان التوصيل: ${o.address}، ${o.city}، ${o.governorate}.`;
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST, port: +process.env.SMTP_PORT || 465, secure: (+process.env.SMTP_PORT || 465) === 465,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});
async function sendOrderEmail(o) {
  const td = 'padding:8px;border-bottom:1px solid #eee';
  const rows = o.items.map(i => `<tr><td style="${td}">${esc(i.title)}${i.color ? ' - ' + esc(i.color) : ''}</td><td style="${td}">${esc(i.size)}</td><td style="${td}">${i.quantity}</td><td style="${td}">${i.price * i.quantity} ج.م</td></tr>`).join('');
  const html = `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;max-width:600px;margin:auto;color:#111">
  <h2>طلب جديد #${String(o.id).slice(-6)}</h2>
  <p><b>العميل:</b> ${esc(o.firstName)} ${esc(o.lastName)}<br><b>الهاتف:</b> ${esc(o.phone)}<br><b>التواصل:</b> ${esc(o.contact)}<br>
  <b>العنوان:</b> ${esc(o.address)}، ${esc(o.city)}، ${esc(o.governorate)} ${esc(o.postalCode)}، ${esc(o.country)}</p>
  <table style="width:100%;border-collapse:collapse;text-align:right"><tr style="background:#f8f8f8"><th style="padding:8px">المنتج</th><th>المقاس</th><th>الكمية</th><th>السعر</th></tr>${rows}</table>
  <p>المجموع الفرعي: ${o.subtotal} ج.م · الشحن: ${o.shipping} ج.م</p><h3>الإجمالي: ${o.total} ج.م (الدفع عند الاستلام)</h3>
  <a href="${waLink(o.phone, waMessage(o))}" style="display:inline-block;background:#25D366;color:#fff;padding:14px 28px;border-radius:6px;text-decoration:none;font-weight:bold">تواصل مع العميل عبر واتساب</a></div>`;
  await transporter.sendMail({ from: process.env.SMTP_USER, to: process.env.OWNER_EMAIL, subject: `طلب جديد من ${o.firstName} ${o.lastName} - ${o.total} ج.م`, html });
}
async function sendCustomerEmail(o) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.contact || '')) return; // contact is a phone number, skip
  const rows = o.items.map(i => `<li>${esc(i.title)}${i.color ? ' - ' + esc(i.color) : ''} (${esc(i.size)}) × ${i.quantity} — ${i.price * i.quantity} ج.م</li>`).join('');
  const html = `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;max-width:600px;margin:auto;color:#111">
  <h2>شكراً لطلبك ${esc(o.firstName)}</h2><p>استلمنا طلبك رقم #${String(o.id).slice(-6)} وسنتواصل معك لتأكيد التوصيل.</p>
  <ul>${rows}</ul><p>المجموع الفرعي: ${o.subtotal} ج.م · الشحن: ${o.shipping} ج.م</p><h3>الإجمالي: ${o.total} ج.م (الدفع عند الاستلام)</h3>
  <p>العنوان: ${esc(o.address)}، ${esc(o.city)}، ${esc(o.governorate)}</p></div>`;
  await transporter.sendMail({ from: process.env.SMTP_USER, to: o.contact, subject: 'تأكيد استلام طلبك', html });
}
module.exports = { sendOrderEmail, sendCustomerEmail, waLink, waMessage };
