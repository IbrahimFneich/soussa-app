"""Build the sample catalogue for the Soussa Fresh Market app prototype.

Usage:  python3 -I tools/build_catalog.py <cache_dir>

- Downloads one cut-out picture per product into <cache_dir>. They are
  stand-in pictures from two free ingredient sets (TheMealDB, and
  TheCocktailDB for the names that start with "c:"); replace them with the
  market's own product photos before any real launch. Only pictures with no
  other company's packaging are used.
- Trims, squares and converts each to img/p/<id>.webp (440 px).
- Writes data.js (window.SOUSSA) next to index.html.

Prices are SAMPLE prices in USD; the app shows L.L at RATE.
No pork and no alcohol: the catalogue is for a Lebanese family market.
"""
import json
import os
import subprocess
import sys
import urllib.parse
import concurrent.futures as cf

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = sys.argv[1]
OUT_IMG = os.path.join(ROOT, "img", "p")
RATE = 89500  # L.L per 1 USD
UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")

# id, English, Arabic, product whose picture stands for the section, tint
CATS = [
    ("veg", "Vegetables", "خضار", "tomatoes", "#E9F5EA"),
    ("fruit", "Fruits", "فواكه", "orange", "#FFF1DC"),
    ("herbs", "Herbs & greens", "حشائش وورقيات", "parsley", "#E0F0D2"),
    ("meat", "Butcher", "ملحمة", "minced-beef", "#FCE9E7"),
    ("chicken", "Chicken", "دجاج", "chicken-breast", "#FFF6CF"),
    ("fish", "Fish & seafood", "سمك وثمار البحر", "salmon", "#DDF1F2"),
    ("dairy", "Dairy & eggs", "ألبان وأجبان", "milk", "#E8EFFB"),
    ("bakery", "Bakery", "مخبز", "pita", "#F5EBDD"),
    ("pantry", "Pantry", "مونة", "olive-oil", "#EEF2DA"),
    ("spices", "Spices", "بهارات", "cinnamon", "#FBE3D3"),
    ("nuts", "Nuts & dried fruit", "مكسرات ومجففات", "pistachio", "#EDE6F6"),
    ("sweets", "Sweets", "حلويات", "lokum", "#FBE6EF"),
]

# shorter section names for the narrow story rings
SHORT = {"herbs": ("Herbs", "حشائش"), "fish": ("Fish", "سمك"), "dairy": ("Dairy", "ألبان"), "nuts": ("Nuts", "مكسرات")}

G = lambda n: ["%d g" % n, "%d غ" % n]  # a pack sold by its weight

# unit: kg (weighed, 500 g steps), kgm (weighed at a counter, 250 g steps),
#       bunch, piece, or a pack label pair [English, Arabic]
# id, section, picture name, English, Arabic, unit, price in USD, extra
P = [
    # ---- vegetables
    ("tomatoes", "veg", "Tomatoes", "Tomatoes", "بندورة", "kg", 1.10, {"was": 1.40, "pop": 1}),
    ("cucumber", "veg", "Cucumber", "Cucumbers", "خيار", "kg", 1.00, {"pop": 1}),
    ("potatoes", "veg", "Potatoes", "Potatoes", "بطاطا", "kg", 0.80, {}),
    ("onion", "veg", "Onion", "Onions", "بصل", "kg", 0.70, {}),
    ("garlic", "veg", "Garlic", "Garlic", "ثوم", "kg", 3.50, {}),
    ("lettuce", "veg", "Lettuce", "Lettuce", "خس", "piece", 0.90, {}),
    ("carrots", "veg", "Carrots", "Carrots", "جزر", "kg", 0.90, {}),
    ("zucchini", "veg", "Zucchini", "Zucchini", "كوسا", "kg", 1.30, {}),
    ("eggplant", "veg", "Aubergine", "Eggplant", "باذنجان", "kg", 1.20, {}),
    ("lemon", "veg", "Lemon", "Lemons", "حامض", "kg", 1.20, {"pop": 1}),
    ("green-pepper", "veg", "Green Pepper", "Green pepper", "فليفلة خضرا", "kg", 1.50, {}),
    ("red-pepper", "veg", "Red Pepper", "Red pepper", "فليفلة حمرا", "kg", 2.20, {}),
    ("yellow-pepper", "veg", "Yellow Pepper", "Yellow pepper", "فليفلة صفرا", "kg", 2.40, {}),
    ("mixed-peppers", "veg", "Mixed peppers", "Mixed peppers", "فليفلة ملوّنة", ["3 pieces", "3 حبّات"], 2.60, {}),
    ("cabbage", "veg", "Cabbage", "Cabbage", "ملفوف", "kg", 0.60, {}),
    ("red-cabbage", "veg", "Red Cabbage", "Red cabbage", "ملفوف أحمر", "kg", 0.90, {}),
    ("green-beans", "veg", "Green Beans", "Green beans", "لوبيا", "kg", 2.20, {}),
    ("fava", "veg", "Broad Beans", "Fava beans", "فول أخضر", "kg", 1.80, {}),
    ("peas", "veg", "Peas", "Green peas", "بازيلا", "kg", 2.50, {}),
    ("cherry-tomatoes", "veg", "Cherry Tomatoes", "Cherry tomatoes", "بندورة كرزية", G(500), 1.80, {}),
    ("vine-tomatoes", "veg", "Vine Tomatoes", "Vine tomatoes", "بندورة عنقودية", "kg", 1.60, {}),
    ("red-onion", "veg", "Red Onions", "Red onions", "بصل أحمر", "kg", 0.90, {}),
    ("shallots", "veg", "Shallots", "Shallots", "بصل شالوت", G(500), 1.60, {}),
    ("spring-onions", "veg", "Spring Onions", "Spring onions", "بصل أخضر", "bunch", 0.50, {}),
    ("leek", "veg", "Leek", "Leeks", "كرّاث", "bunch", 1.20, {}),
    ("celery", "veg", "Celery", "Celery", "كرفس", "bunch", 1.00, {}),
    ("broccoli", "veg", "Broccoli", "Broccoli", "بروكولي", "piece", 1.80, {}),
    ("mushrooms", "veg", "Mushrooms", "Mushrooms", "فطر", G(250), 1.90, {"was": 2.30}),
    ("beetroot", "veg", "Beetroot", "Beetroot", "شمندر", "kg", 1.00, {}),
    ("turnips", "veg", "Swede", "Turnips", "لفت", "kg", 0.80, {}),
    ("radish", "veg", "Radish", "Radishes", "فجل", "bunch", 0.50, {}),
    ("squash", "veg", "Butternut Squash", "Butternut squash", "قرع", "kg", 1.10, {}),
    ("red-potatoes", "veg", "Red Potatoes", "Red potatoes", "بطاطا حمرا", "kg", 1.00, {}),
    ("baby-potatoes", "veg", "Small Potatoes", "Baby potatoes", "بطاطا صغيرة", "kg", 1.10, {}),
    ("asparagus", "veg", "Asparagus", "Asparagus", "هليون", "bunch", 3.50, {}),
    ("fennel", "veg", "Fennel Bulb", "Fennel", "شومر", "kg", 1.80, {}),
    ("chili", "veg", "Chilli", "Red chili", "حرّ أحمر", G(250), 1.00, {}),
    ("green-chili", "veg", "Green Chilli", "Green chili", "حرّ أخضر", G(250), 0.90, {}),
    ("ginger", "veg", "Ginger", "Ginger", "زنجبيل", G(250), 1.50, {}),
    ("iceberg", "veg", "Iceberg Lettuce", "Iceberg lettuce", "خس آيسبرغ", "piece", 1.20, {}),
    ("veg-box", "veg", "Vegetables", "Mixed vegetable box", "سلّة خضرة مشكّلة", ["box", "سلّة"], 6.50, {"pop": 1}),

    # ---- fruits
    ("banana", "fruit", "Banana", "Bananas", "موز", "kg", 1.10, {"pop": 1}),
    ("apples", "fruit", "Apples", "Apples", "تفاح", "kg", 1.40, {}),
    ("local-apples", "fruit", "Bramley Apples", "Local apples", "تفاح بلدي", "kg", 1.20, {}),
    ("orange", "fruit", "Orange", "Oranges", "برتقال", "kg", 0.90, {"was": 1.20}),
    ("strawberries", "fruit", "Strawberries", "Strawberries", "فريز", ["box", "علبة"], 2.50, {"pop": 1}),
    ("watermelon", "fruit", "c:Watermelon", "Watermelon", "بطيخ", "kg", 0.50, {"was": 0.70, "pop": 1}),
    ("melon", "fruit", "c:Cantaloupe", "Melon", "شمّام", "kg", 0.90, {}),
    ("grapes", "fruit", "c:Grapes", "Grapes", "عنب", "kg", 1.80, {"pop": 1}),
    ("cherries", "fruit", "Glace Cherry", "Cherries", "كرز", "kg", 4.00, {}),
    ("apricots", "fruit", "Apricot", "Apricots", "مشمش", "kg", 2.20, {}),
    ("peaches", "fruit", "Peaches", "Peaches", "درّاق", "kg", 2.00, {}),
    ("pears", "fruit", "Pears", "Pears", "إجاص", "kg", 1.70, {}),
    ("pomegranate", "fruit", "Pomegranate", "Pomegranate", "رمّان", "kg", 1.80, {}),
    ("figs", "fruit", "Figs", "Figs", "تين", "kg", 3.00, {}),
    ("mango", "fruit", "Mango", "Mango", "مانغا", "kg", 3.20, {}),
    ("avocado", "fruit", "Avocado", "Avocado", "أفوكا", "kg", 3.50, {}),
    ("kiwi", "fruit", "Kiwi", "Kiwi", "كيوي", "kg", 2.80, {}),
    ("pineapple", "fruit", "Pineapple", "Pineapple", "أناناس", "piece", 3.50, {}),
    ("papaya", "fruit", "c:Papaya", "Papaya", "بابايا", "kg", 3.00, {}),
    ("grapefruit", "fruit", "Grapefruit", "Grapefruit", "كريفون", "kg", 1.10, {}),
    ("lime", "fruit", "Unwaxed Lime", "Limes", "ليم أخضر", "kg", 2.50, {}),
    ("blueberries", "fruit", "Blueberries", "Blueberries", "توت أزرق", G(125), 3.00, {}),
    ("raspberries", "fruit", "Raspberries", "Raspberries", "توت أحمر", G(125), 3.20, {}),
    ("blackberries", "fruit", "Blackberries", "Blackberries", "توت أسود", G(125), 3.00, {}),

    # ---- herbs and leafy greens
    ("parsley", "herbs", "Parsley", "Parsley", "بقدونس", "bunch", 0.35, {"pop": 1}),
    ("mint", "herbs", "Mint", "Mint", "نعنع", "bunch", 0.35, {}),
    ("coriander", "herbs", "Coriander", "Coriander", "كزبرة", "bunch", 0.35, {}),
    ("dill", "herbs", "Dill", "Dill", "شبت", "bunch", 0.40, {}),
    ("basil", "herbs", "Basil", "Basil", "حبق", "bunch", 0.60, {}),
    ("rocket", "herbs", "Rocket", "Rocket", "روكا", "bunch", 0.40, {}),
    ("spinach", "herbs", "Spinach", "Spinach", "سبانخ", "bunch", 0.80, {}),
    ("thyme", "herbs", "Fresh Thyme", "Fresh thyme", "زعتر أخضر", "bunch", 0.50, {}),
    ("rosemary", "herbs", "Rosemary", "Rosemary", "إكليل الجبل", "bunch", 0.60, {}),
    ("sage", "herbs", "Sage", "Sage", "مريمية", "bunch", 0.60, {}),
    ("tarragon", "herbs", "Tarragon Leaves", "Tarragon", "طرخون", "bunch", 0.70, {}),
    ("kale", "herbs", "Kale", "Kale", "كايل", "bunch", 1.20, {}),
    ("mulukhiyah", "herbs", "Mulukhiyah", "Mulukhiyah", "ملوخية", "bunch", 1.00, {}),
    ("vine-leaves", "herbs", "Vine Leaves", "Vine leaves", "ورق عنب", "kg", 4.00, {}),
    ("bay", "herbs", "Bay Leaves", "Bay leaves", "ورق غار", G(50), 0.80, {}),

    # ---- butcher
    ("minced-beef", "meat", "Minced Beef", "Minced beef", "لحمة مفرومة", "kgm", 12.00, {"cut": "mince", "pop": 1}),
    ("kafta", "meat", "Lamb Mince", "Kafta mix", "كفتة", "kgm", 13.00, {"cut": "mince", "was": 14.50}),
    ("fillet", "meat", "Fillet Of Steak", "Beef fillet", "فيليه بقر", "kgm", 22.00, {"cut": "whole"}),
    ("ribeye", "meat", "Chuck Roast", "Rib-eye steak", "ريب آي", "kgm", 24.00, {"cut": "slice"}),
    ("steak", "meat", "Sirloin steak", "Steak", "ستيك", "kgm", 18.00, {"cut": "slice"}),
    ("medallions", "meat", "Feather blade beef", "Beef medallions", "مدليون بقر", "kgm", 20.00, {}),
    ("escalope", "meat", "Veal", "Veal escalope", "اسكالوب عجل", "kgm", 17.00, {"cut": "slice"}),
    ("stew", "meat", "Goat Meat", "Stew cubes", "لحمة للطبخ", "kgm", 13.50, {}),
    ("roast", "meat", "Beef", "Beef roast", "روستو بقر", "kgm", 16.00, {"cut": "whole"}),
    ("brisket", "meat", "Beef Brisket", "Brisket", "صدر بقر", "kgm", 13.00, {"cut": "whole"}),
    ("beef-shank", "meat", "Beef Shin", "Beef shank", "موزات بقر", "kgm", 12.50, {}),
    ("lamb-chops", "meat", "Lamb Loin Chops", "Lamb chops", "كستلاتة غنم", "kgm", 19.00, {}),
    ("lamb-shanks", "meat", "Lamb Shanks", "Lamb shanks", "موزات غنم", "kgm", 15.00, {}),
    ("lamb-shoulder", "meat", "Lamb Shoulder", "Lamb shoulder", "كتف غنم", "kgm", 16.00, {}),
    ("lamb-roast", "meat", "Lamb", "Lamb roast", "روستو غنم", "kgm", 18.00, {"cut": "whole"}),
    ("mixed-grill", "meat", "Mixed Beef Cuts", "Mixed grill", "مشاوي مشكّلة", "kgm", 16.50, {"pop": 1}),
    ("kidneys", "meat", "Lamb Kidney", "Lamb kidneys", "كلاوي غنم", "kgm", 9.00, {}),
    ("shawarma", "meat", "Doner Meat", "Shawarma meat", "شاورما لحمة", "kgm", 14.00, {}),

    # ---- chicken
    ("rotisserie", "chicken", "Chicken", "Roast chicken", "فرّوج مشوي", "piece", 6.50, {"pop": 1}),
    ("chicken-breast", "chicken", "Chicken Thighs", "Chicken breast", "صدر دجاج", "kgm", 7.00, {"cut": "chicken", "was": 8.00, "pop": 1}),
    ("chicken-wings", "chicken", "Chicken Wings", "Marinated wings", "جوانح متبّلة", "kgm", 5.00, {}),
    ("chicken-liver", "chicken", "Chicken Liver", "Chicken liver", "سودة دجاج", "kgm", 4.00, {}),

    # ---- fish and seafood
    ("salmon", "fish", "Salmon", "Salmon fillet", "فيليه سلمون", "kgm", 22.00, {"was": 25.00, "pop": 1}),
    ("smoked-salmon", "fish", "Smoked Salmon", "Smoked salmon", "سلمون مدخّن", G(200), 7.50, {}),
    ("sea-bass", "fish", "barramundi", "Sea bass, whole", "لقّز كامل", "kgm", 14.00, {"cut": "fish"}),
    ("sea-bass-fillet", "fish", "Sea Bass Fillets", "Sea bass fillets", "فيليه لقّز", "kgm", 19.00, {}),
    ("red-snapper", "fish", "Red Snapper", "Red snapper", "سمك أحمر", "kgm", 16.00, {"cut": "fish"}),
    ("trout", "fish", "Rainbow Trout", "Trout", "ترويت", "kgm", 9.00, {"cut": "fish"}),
    ("mackerel", "fish", "Mackerel", "Mackerel", "اسقمري", "kgm", 6.00, {"cut": "fish"}),
    ("sardines", "fish", "Sardines", "Sardines", "سردين", "kgm", 4.50, {}),
    ("white-fish", "fish", "White Fish Fillets", "White fish fillets", "فيليه سمك أبيض", "kgm", 10.00, {}),
    ("tuna", "fish", "Tuna", "Tuna steak", "ستيك تونا", "kgm", 17.00, {}),
    ("shrimp", "fish", "Jumbo Shrimp", "Jumbo shrimp", "قريدس جامبو", "kgm", 18.00, {"pop": 1}),
    ("prawns", "fish", "Raw King Prawns", "Peeled prawns", "قريدس مقشّر", G(500), 9.50, {}),

    # ---- dairy and eggs
    ("milk", "dairy", "Milk", "Fresh milk", "حليب طازج", ["1 L", "1 ليتر"], 1.60, {"pop": 1}),
    ("eggs", "dairy", "Eggs", "Eggs", "بيض", ["tray of 30", "كرتونة 30"], 4.50, {"pop": 1}),
    ("kashkaval", "dairy", "Cheese", "Kashkaval", "قشقوان", "kgm", 11.00, {}),
    ("emmental", "dairy", "Emmentaler Cheese", "Emmental", "إيمانتال", "kgm", 13.00, {}),
    ("gruyere", "dairy", "Gruyère", "Gruyère", "غرويار", "kgm", 15.00, {}),
    ("blue-cheese", "dairy", "Stilton Cheese", "Blue cheese", "جبنة زرقاء", "kgm", 16.00, {}),
    ("mozzarella", "dairy", "Mozzarella Balls", "Mozzarella pearls", "موزاريلا", G(250), 3.20, {}),

    # ---- bakery
    ("pita", "bakery", "Pita Bread", "Arabic bread", "خبز عربي", ["bundle", "ربطة"], 0.75, {"pop": 1}),
    ("baguette", "bakery", "Baguette", "Baguette", "باغيت", "piece", 0.60, {}),
    ("loaf", "bakery", "Bread", "Sliced loaf", "خبز توست", ["loaf", "رغيف"], 1.40, {}),
    ("country-loaf", "bakery", "Crusty Bread", "Country loaf", "خبز ريفي", ["loaf", "رغيف"], 1.80, {}),
    ("ciabatta", "bakery", "Ciabatta", "Ciabatta", "تشاباتا", "piece", 0.90, {}),
    ("rolls", "bakery", "Bread Rolls", "Milk rolls", "خبز حليب", ["6 pieces", "6 قطع"], 1.20, {}),
    ("brioche", "bakery", "Bun", "Brioche buns", "بريوش", ["2 pieces", "قطعتان"], 1.00, {}),
    ("burger-buns", "bakery", "Sesame Seed Burger Buns", "Burger buns", "خبز برغر", ["4 pieces", "4 قطع"], 1.30, {}),
    ("naan", "bakery", "Naan Bread", "Naan bread", "خبز نان", ["2 pieces", "قطعتان"], 1.20, {}),
    ("tortillas", "bakery", "Tortillas", "Tortilla wraps", "خبز تورتيلا", ["8 pieces", "8 قطع"], 1.50, {}),
    ("puff-pastry", "bakery", "Puff Pastry", "Puff pastry dough", "عجينة مورّقة", G(500), 2.20, {}),

    # ---- pantry
    ("olive-oil", "pantry", "Olive Oil", "Olive oil", "زيت زيتون", ["1 L", "1 ليتر"], 9.00, {"pop": 1}),
    ("honey", "pantry", "Honey", "Honey", "عسل", G(500), 8.00, {}),
    ("spaghetti", "pantry", "Spaghetti", "Spaghetti", "سباغيتي", G(500), 1.10, {}),
    ("wheat", "pantry", "Whole Wheat", "Whole wheat", "قمح", G(500), 1.00, {}),
    ("brown-sugar", "pantry", "Dark Brown Soft Sugar", "Brown sugar", "سكر أسمر", G(500), 1.40, {}),
    ("salt", "pantry", "c:Salt", "Table salt", "ملح", ["shaker", "علبة"], 0.60, {}),
    ("capers", "pantry", "Capers", "Capers", "قبّار", G(200), 2.20, {}),
    ("sun-dried", "pantry", "Sun-Dried Tomatoes", "Sun-dried tomatoes", "بندورة مجففة", G(200), 3.00, {}),
    ("tamarind", "pantry", "Tamarind Ball", "Tamarind", "تمر هندي", G(250), 1.80, {}),

    # ---- spices
    ("cinnamon", "spices", "Cinnamon Stick", "Cinnamon sticks", "قرفة عيدان", G(100), 1.50, {}),
    ("ground-cinnamon", "spices", "c:Cinnamon", "Ground cinnamon", "قرفة مطحونة", G(100), 1.40, {}),
    ("cumin", "spices", "Cumin", "Cumin", "كمّون", G(100), 1.20, {}),
    ("paprika", "spices", "Paprika", "Paprika", "بابريكا", G(100), 1.00, {}),
    ("chili-powder", "spices", "Chili Powder", "Chili powder", "فلفل أحمر حرّ", G(100), 1.10, {}),
    ("cardamom", "spices", "Cardamom", "Cardamom", "هال", G(50), 2.50, {}),
    ("cloves", "spices", "Cloves", "Cloves", "كبش قرنفل", G(50), 1.60, {}),
    ("nutmeg", "spices", "Nutmeg", "Ground nutmeg", "جوزة الطيب", G(50), 1.80, {}),
    ("star-anise", "spices", "Star Anise", "Star anise", "يانسون نجمي", G(50), 1.50, {}),
    ("aniseed", "spices", "c:Anise", "Aniseed", "يانسون", G(100), 1.20, {}),
    ("saffron", "spices", "Saffron", "Saffron", "زعفران", ["1 g", "1 غ"], 4.00, {}),
    ("vanilla", "spices", "Vanilla", "Vanilla pods", "عيدان فانيلا", ["2 pods", "عودان"], 3.50, {}),

    # ---- nuts and dried fruit
    ("almonds", "nuts", "Almonds", "Almonds", "لوز", G(250), 3.50, {}),
    ("walnuts", "nuts", "Walnuts", "Walnuts", "جوز", G(250), 3.80, {}),
    ("pistachio", "nuts", "Pistachio", "Pistachios", "فستق حلبي", G(250), 6.50, {"pop": 1}),
    ("cashews", "nuts", "Cashews", "Cashews", "كاجو", G(250), 4.50, {}),
    ("peanuts", "nuts", "Peanuts", "Peanuts", "فستق عبيد", G(250), 1.50, {}),
    ("hazelnuts", "nuts", "Hazlenuts", "Hazelnuts", "بندق", G(250), 4.00, {}),
    ("dates", "nuts", "Medjool Dates", "Medjool dates", "تمر مجدول", G(500), 6.00, {"was": 7.00}),
    ("raisins", "nuts", "Raisins", "Raisins", "زبيب", G(250), 1.80, {}),
    ("dried-apricots", "nuts", "Dried Apricots", "Dried apricots", "مشمش مجفّف", G(250), 3.00, {}),
    ("prunes", "nuts", "Prunes", "Prunes", "خوخ مجفّف", G(250), 2.60, {}),

    # ---- sweets
    ("lokum", "sweets", "Turkish Delight", "Lokum", "راحة الحلقوم", G(250), 2.50, {}),
    ("brittle", "sweets", "Peanut Brittle", "Nut brittle", "فستقية", G(200), 2.20, {}),
    ("toffee", "sweets", "Caramel", "Toffee", "توفي", G(200), 2.00, {}),
    ("choc-chips", "sweets", "Dark Chocolate Chips", "Chocolate chips", "رقائق شوكولا", G(200), 2.40, {}),
    ("choc-ice", "sweets", "c:Chocolate ice-cream", "Chocolate ice cream", "بوظة شوكولا", ["500 ml", "500 مل"], 3.50, {}),
    # A real offer seen in the market's own reel: a Choco King box for 295,000 L.L. No picture.
    ("choco-king", "sweets", None, "Choco King box", "صندوق Choco King", ["box", "صندوق"], 295000 / RATE, {"nopic": 1, "deal": 1}),
]


# Pictures that come with a white box behind the product instead of a clear background.
WHITE_BOX = {"Dark Chocolate Chips"}


def cached(name):
    return os.path.join(CACHE, name.replace(":", "_").replace(" ", "_") + ".png")


def fetch(name):
    dest = cached(name)
    if os.path.exists(dest) and os.path.getsize(dest) > 5000:
        return name, "cached"
    if name.startswith("c:"):
        url = "https://www.thecocktaildb.com/images/ingredients/" + urllib.parse.quote(name[2:]) + ".png"
    else:
        url = "https://www.themealdb.com/images/ingredients/" + urllib.parse.quote(name) + ".png"
    res = subprocess.run(["curl", "-s", "-m", "60", "-A", UA, "-o", dest, "-w", "%{http_code}", url],
                         capture_output=True, text=True)
    return name, res.stdout


def convert(pid, name):
    image = Image.open(cached(name)).convert("RGBA")
    if name in WHITE_BOX:
        clear = [(r, g, b, 0 if min(r, g, b) > 214 else a) for r, g, b, a in image.getdata()]
        image.putdata(clear)
    box = image.getchannel("A").point(lambda v: 255 if v > 12 else 0).getbbox()
    image = image.crop(box)
    side = int(max(image.size) * 1.06)
    square = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    square.paste(image, ((side - image.width) // 2, (side - image.height) // 2), image)
    square = square.resize((440, 440), Image.LANCZOS)
    tmp = os.path.join(CACHE, "_" + pid + ".png")
    square.save(tmp)
    dest = os.path.join(OUT_IMG, pid + ".webp")
    subprocess.run(["cwebp", "-quiet", "-q", "80", "-alpha_q", "85", "-m", "6", tmp, "-o", dest], check=True)
    os.remove(tmp)
    return os.path.getsize(dest)


def check():
    ids = [row[0] for row in P]
    assert len(ids) == len(set(ids)), "duplicate product id"
    sections = {c[0] for c in CATS}
    for row in P:
        assert row[1] in sections, "unknown section for " + row[0]
        assert row[6] > 0, "price for " + row[0]
        if "was" in row[7]:
            assert row[7]["was"] > row[6], "offer price is not lower for " + row[0]
    for c in CATS:
        assert c[3] in ids, "section picture is not a product: " + c[0]
        assert any(row[1] == c[0] for row in P), "empty section " + c[0]


def main():
    check()
    os.makedirs(CACHE, exist_ok=True)
    os.makedirs(OUT_IMG, exist_ok=True)
    with cf.ThreadPoolExecutor(6) as pool:
        results = list(pool.map(fetch, [row[2] for row in P if row[2]]))
    failed = [r for r in results if r[1] not in ("200", "cached")]
    if failed:
        raise SystemExit("download failed: %s" % failed)
    wanted = {row[0] + ".webp" for row in P if row[2]}
    for old in os.listdir(OUT_IMG):
        if old.endswith(".webp") and old not in wanted:
            print("picture no longer used:", old)
    total = 0
    for row in P:
        if row[2]:
            total += convert(row[0], row[2])
    products = []
    for pid, cat, _name, en, ar, unit, usd, extra in P:
        item = {"id": pid, "cat": cat, "en": en, "ar": ar, "unit": unit, "usd": round(usd, 4)}
        item.update(extra)
        products.append(item)
    cats = [{"id": c[0], "en": c[1], "ar": c[2], "img": c[3], "tint": c[4],
             "sen": SHORT.get(c[0], (c[1], c[2]))[0], "sar": SHORT.get(c[0], (c[1], c[2]))[1]} for c in CATS]
    data = {"rate": RATE, "cats": cats, "products": products}
    with open(os.path.join(ROOT, "data.js"), "w", encoding="utf-8") as out:
        out.write("// Generated by tools/build_catalog.py. Sample products and SAMPLE prices.\n")
        out.write("window.SOUSSA = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n")
    print("sections", len(cats), "products", len(products), "pictures kB", total // 1024)


main()
