export const RESTAURANT = {
  brand: 'SEA.FIRE.SALT.',
  subtitle: 'LIVE KITCHEN & BAR',
  fullName: 'SEA.FIRE.SALT. – Live Kitchen & Bar',
  address: {
    line1: 'Oracle Business Hub, Road No. 16/Z,',
    line2: 'Wagle Estate, Thane West,',
    line3: 'Maharashtra 400604, India.',
    full: 'Oracle Business Hub, Road No. 16/Z, Wagle Estate, Thane West, Maharashtra 400604, India.',
  },
  phoneDisplay: '+91 90762 59999',
  phoneHref: 'tel:+919076259999',
  whatsappNumber: '919076259999',
  getWhatsAppUrl: (
    message = 'Hello SEA.FIRE.SALT. team, I would like to reserve a table at your Wagle Estate, Thane West restaurant.'
  ): string => `https://wa.me/919076259999?text=${encodeURIComponent(message)}`,
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Sea+Fire+Salt+Oracle+Business+Hub+Road+No+16+Z+Wagle+Estate+Thane+West+Maharashtra+400604',
  serviceNote: 'We believe in great service, not in service charge · Govt. taxes as applicable',
  menuPdfUrl: '/SEA-FIRE-SALT-Menu.pdf',
};

