/* The market's own facts. Change them here; nothing else needs editing.

   Every value may stay empty. The app then still works:
   - no WhatsApp number: WhatsApp asks the shopper which chat to send the order to;
   - no areas: the shopper writes her address and the market confirms the delivery fee;
   - no hours: the app does not say "open" or "closed".

   Nothing below is known yet for Soussa Fresh Market except its Instagram name. */
window.SOUSSA_CONFIG = {
  // true: the Account tab says that the products and prices are samples
  demo: true,

  // The market's WhatsApp number with the country code, digits only. Lebanon is 961: 9617XXXXXXX
  whatsapp: '',

  // Shown as "Call the market", written the way it should be read: +961 7X XXX XXX
  phone: '',

  instagram: 'soussafreshmarket',

  // The smallest basket the market delivers, in dollars. 0 = no minimum. Pick-up never has one.
  minOrderUsd: 0,

  // Delivery areas and the fee for each, in dollars. One line per area:
  //   { id: 'a1', en: 'Area name', ar: 'اسم المنطقة', feeUsd: 1.5 },
  // An id is any short word that never changes afterwards.
  areas: [],

  // Opening hours, the same every day, on a 24-hour clock: { open: 8, close: 21 }. Half past is .5
  hours: null,

  /* The live shop: where the admin panel (admin.html) saves and where every phone reads from.
     Once the market has saved its number, areas, hours and prices there, those win over the values above.
     Both values are public by design: the key only opens what the database's own rules allow.
     Leave both empty and the app runs from data.js alone, with no admin panel. */
  liveUrl: 'https://fgzxmehtknidcqjlbwzf.supabase.co',
  liveKey: 'sb_publishable_oZLu0sxXfM0_FSmJ9xInmA_m2u8_XYE'   // a publishable key, made to be shipped in a web page. gitleaks:allow
};
