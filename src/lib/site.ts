export const site = {
  name: 'Leslie Glazier Group',
  url: 'https://leslieglaziergroup.com',
  tagline: 'Best Trusted Chicago Real Estate',
  description: 'Top 1% Chicago broker serving buyers and sellers across the city and the North Shore.',
  phone: '312.208.3444',
  email: 'leslie@leslieglazier.com',
  /** Where the contact form POSTs (Formspree, Basin, a serverless function...). Set PUBLIC_FORM_ENDPOINT in .env */
  formEndpoint: (import.meta.env.PUBLIC_FORM_ENDPOINT as string | undefined) || '',
  /** The original site links to a privacy policy that does not exist. Set to '/privacy-policy/' once written. */
  privacyUrl: '',
  /** Buttons that were "#" placeholders on the original go here. */
  inquiryUrl: '/contact/',
  nav: [
    ['Neighborhoods', '/neighborhoods/'], ['Featured Properties', '/featured-properties/'], ['Buy', '/buyers/'],
    ['Sell', '/sellers/'], ['Trusted Vendors', '/leslies-trusted-vendors/'], ['Blog', '/blog/'], ['About Leslie', '/about-leslie-glazier/'],
  ],
  explore: [['Buyers', '/buyers/'], ['Sellers', '/sellers/'], ['Featured Properties', '/featured-properties/'], ['Neighborhoods', '/neighborhoods/']],
  resources: [['Trusted Vendors', '/leslies-trusted-vendors/'], ['Blog', '/blog/'], ['Contact', '/contact/']],
  offices: [['Lincoln Park', '548 W. Webster Ave, Chicago, IL 60614'], ['North Shore', '30 Green Bay Rd, Winnetka, IL 60093']],
  social: {
    linkedin: 'https://www.linkedin.com/in/leslieglazierrealtor/', facebook: 'https://www.facebook.com/LeslieGlazierGroup',
    instagram: 'https://www.instagram.com/leslieglaziergroup/?hl=en', youtube: 'https://www.youtube.com/channel/UCESNgT1d_kFFJVMqLJ9ocBg',
  },
};
export const telHref = 'tel:+1' + site.phone.replace(/\D/g, '');
