// Данные компании. Источник: профиль @ip_reestr в Instagram.
// Уточнить: какой номер основной, почта, график, юридическое название.
export const company = {
  name: 'IP REESTR',
  whatsapp: '77775340520',
  phones: [
    { tel: '+77785340520', text: '8 778 534 05 20' },
    { tel: '+77075340520', text: '8 707 534 05 20' },
  ],
  email: '',
  city: 'Шымкент',
  street: 'Спортивная, 2',
  instagram: 'ip_reestr',
};

export const wa = (text) => `https://wa.me/${company.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
