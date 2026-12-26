// WhatsApp contact: number in international format (Egypt: 20 + number without the leading 0), no "+" or spaces.
export const WHATSAPP_NUMBER = '201007077036';
export const WHATSAPP_DISPLAY = '01007077036';
export const WHATSAPP_MESSAGE = 'مرحباً، عندي استفسار بخصوص منتجاتكم';
export const waLink = (extra = '') => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(extra ? `${WHATSAPP_MESSAGE} ${extra}` : WHATSAPP_MESSAGE)}`;
