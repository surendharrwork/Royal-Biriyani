export const INTRO_MODE: 'webgl' | 'video' = 'video'
export const brand = {
  name: 'DUM & EMBER', subtitle: 'Royal Biryani House', city: 'Hyderabad, India',
  hours: 'Daily, 12 pm to 11 pm', orderUrl: '', reservationUrl: '',
  address: 'Hyderabad, Telangana', mapUrl: '',
  socials: { Instagram: '', Facebook: '' }
}
export const asset = (name: string) => import.meta.env.BASE_URL + 'assets/' + name
export const media = {
  intro: asset('intro.mp4'), poster: asset('intro-poster.jpg'),
  introMobile: asset('intro-mobile.mp4'), posterMobile: asset('intro-mobile-poster.jpg'),
  hero: asset('hero-still.webp'),
  sealed: asset('sealed-handi.webp'), story: asset('story-lid.mp4'), kitchen: asset('kitchen-fire.webp')
}
export const dishes = [
  {name:'Chicken Dum', price:349, heat:2, veg:false, image:'chicken-dum.webp', detail:'Bone-in chicken, long-grain basmati and saffron.'},
  {name:'Mutton Dum', price:499, heat:3, veg:false, image:'mutton-dum.webp', detail:'Slow-marinated mutton with whole spices and golden onions.'},
  {name:'Vegetable Dum', price:299, heat:1, veg:true, image:'vegetable-dum.webp', detail:'Seasonal vegetables, fresh mint and fragrant basmati.'},
  {name:'Egg Biryani', price:319, heat:2, veg:false, image:'egg-biryani.webp', detail:'Spiced eggs nestled in layers of aromatic rice.'},
  {name:'Paneer Dum', price:369, heat:2, veg:true, image:'paneer-dum.webp', detail:'Charred paneer, cardamom and crisp fried onions.'},
  {name:'Royal Combo', price:699, heat:2, veg:false, image:'royal-combo.webp', detail:'A biryani feast with raita, salan and house sides.'},
]
