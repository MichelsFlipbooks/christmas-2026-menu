/* ==========================================================================
   MENU CONTENT — Michels Christmas & Festive Catering Menu 2026–2027
   --------------------------------------------------------------------------
   Edit the values below to update the flipbook. Full plain-English guide:
   /documentation/HOW-TO-GUIDE.md

   STATUS NOTES:
   - Contact details below are real (confirmed by Tanya, 21 July 2026).
   - Page descriptions ("alt") were rewritten after individually reviewing
     every one of the 18 supplied page images — they now describe what is
     actually printed on each page, not a guess based on a different
     Michels document.
   - Pages 2, 12 and 14 were corrected at source in Canva on 21 July 2026
     (contents page numbering/typo, dish-name typos) and re-exported —
     see CHANGELOG.md for the full list of fixes.
   - Tiny remaining nit: page 14's pairing table says "Christmas Spice
     Stuffing", one letter off from "Christmas Spiced Stuffing" used
     everywhere else. That table is a native Canva table the automated
     tools can't reach, so leaving this for Tanya's judgement — trivial
     enough to ship as-is or fix in Canva, whichever she prefers.
   - No other outstanding issues from the page-by-page read-through.
     Ready for "approved" once Tanya is happy with the above.
   ========================================================================== */

window.MENU_CONTENT = {

  meta: {
    title: "Michels Christmas & Festive Catering Menu",
    subtitle: "2026 – 2027 · North Queensland",
    shortTitle: "Michels-Christmas-Menu-2026-2027",
    status: "published",
    logo: "images/logo.png",
    brandColorPrimary: "#263049",
    brandColorPrimaryDark: "#1a2233",
    brandColorAccent: "#c79a4b"
  },

  contact: {
    phone: "0437 309 328",
    email: "info@mcenq.com.au",
    website: "https://michelscateringandevents.com.au",
    enquiryUrl: "",
    enquiryLabel: "Enquire About Christmas Catering"
  },

  pdf: "pdf/Michels-Christmas-Menu-2026-2027.pdf",

  pages: [
    { image: "images/page-01.png", alt: "Cover — Christmas Collection '26, trusted to cater more than 2,000 celebrations every year" },
    { image: "images/page-02.png", alt: "Inside — contents page listing A Message from Tanya, Christmas Mains, Hot Sides, Fresh Salads, Desserts, Chef's Curated Menus, Christmas Inspiration, Preparing Your Feast and Ordering", spreadAlone: true },
    { image: "images/page-03.png", alt: "A Message from Tanya — a personal note from Managing Director Tanya Roberts introducing the 2026 Christmas Collection" },
    { image: "images/page-04.png", alt: "Full-page photo of sliced glazed Christmas ham" },
    { image: "images/page-05.png", alt: "Christmas Mains — Pre-Sliced Locally Smoked Ham, Roasted Duck with Charred Orange Cheeks, Slow-Roasted Lamb Shoulder, Slow-Cooked Beef Shoulder, Seafood Bisque Lasagne, Rosemary and Fennel Porchetta, and Cranberry and Pistachio Stuffed Chicken, with prices" },
    { image: "images/page-06.png", alt: "Full-page photo of creamy potato and grilled leek gratin" },
    { image: "images/page-07.png", alt: "Christmas Hot Sides — Whole Baked Sweet Potatoes with Bourbon Pecans, Creamy Potato and Grilled Leek Gratin, Maple-Roasted Carrots, Three Cheese Cauliflower Bake, Christmas Spiced Stuffing, Festive Braised Cabbage and Beetroot, and Roasted Pumpkin, with prices" },
    { image: "images/page-08.png", alt: "Full-page photo of Green Goddess potato salad" },
    { image: "images/page-09.png", alt: "Christmas Festive Salads — Summer Harvest Brown Rice Salad, Hot Honey Quinoa and Kale Slaw, Green Freekeh Salad, Green Goddess Potato Salad, Crisp Green Bean Salad, and Chopped Beetroot Salad, with prices" },
    { image: "images/page-10.png", alt: "Full-page photo of passionfruit and condensed milk tart with mango" },
    { image: "images/page-11.png", alt: "Christmas Desserts — Passionfruit and Condensed Milk Tart, Traditional Plum Pudding, Christmas Summer Fruit Crumble, and Steamed Chocolate Pudding, with prices", spreadAlone: true },
    { image: "images/page-12.png", alt: "Choose From Our Chef's Curated Menus — three ready-made package options: The Classic Christmas ($360, 12 guests), The Extended Family ($540, 18 guests), and The Indulgence Feast ($680, 24 guests), each listing chef-recommended dishes and price per person" },
    { image: "images/page-13.png", alt: "Full-page photo of a shared Christmas table with the quote: Christmas isn't about cooking all day. It's about being at the table when everyone else is" },
    { image: "images/page-14.png", alt: "Pairing Recommendations — Your Christmas Cheat Sheet, a table matching each main dish to its perfect side pairings" },
    { image: "images/page-15.png", alt: "How to Style Your Christmas Table — styling advice alongside a photo of a decorated Christmas table setting" },
    { image: "images/page-16.png", alt: "Table Settings — a What's In and What's Out styling comparison table, with a closing quote about generous, relaxed Christmas tables" },
    { image: "images/page-17.png", alt: "Preparing Your Feast — step-by-step reheating instructions: preheat, uncover, cover, heat, finish, and serving temperature guidance, plus salad serving notes" },
    { image: "images/page-18.png", alt: "Ready To Order? — three simple ordering steps, the order-by date of Wednesday 16 December, enquiries phone 0437 309 328 and email info@mcenq.com.au, website address, social media links and the Michels logo" }
  ]
};
