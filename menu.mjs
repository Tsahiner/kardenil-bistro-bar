// Prices in pence. Row fields: name, price(s), ingredients or origin, photo key.
export const menu = [
 {title:'Signature Cocktails',short:'Cocktails',items:[
 ['Angel Margarita',1200,'Blanco tequila, coconut, agave syrup, Cointreau','angel'],
 ['Red Gin',1150,'Gin, pomegranate, sugar syrup, egg white','red'],
 ['Watermelon Smash',1150,'London dry gin, watermelon purée, hibiscus, mint syrup','smash'],
 ['Rhubarb',1150,'Vodka, rhubarb, fresh lemon juice, sweetener','rhubarb'],
 ['Green Muse',1150,'Tequila, sorrel, sugar syrup, sea salt, lime','muse'],
 ['Euphoria Martini',1200,'Pickle-infused vodka, passion fruit liqueur, Prosecco, orange','euphoria'],
 ['Midnight Velvet',1200,'Vodka, espresso, vanilla syrup, chocolate syrup','velvet'],
 ['Blue Mystery',1150,'Gin, blueberry purée, sugar syrup, lime, milk','blue'],
 ['Brownie Kiss – Edible Signature Cocktail',1300,'Whisky, coffee liqueur, espresso, chocolate-brownie syrup, brownie crumble','brownie'],
 ['Strawberry Blush',1150,'White rum, fresh strawberry, lime, mint, soda','blush']]},
 {title:'Mocktails',parent:'Mocktails & Smoothies',items:[
 ['Ruby Kiss',800,'Pomegranate juice, raspberry purée, sparkling water','ruby'],
 ['Golden Hour',800,'Mango purée, passion fruit, orange juice, ginger ale','hour'],
 ['Garden Breeze',750,'Green apple juice, cucumber juice, fresh mint, soda','garden'],
 ['Purple Haze',800,'Blueberry purée, blackberry syrup, hibiscus tea','purple'],
 ['Salty Orchard',750,'Red apple juice, salted caramel syrup, rosemary, sea salt','orchard']]},
 {title:'Smoothies',parent:'Mocktails & Smoothies',items:[
 ['Pumpkin Smoothie',700,'Pumpkin, cream, orange','pumpkin'],
 ['Golden Harvest',700,'Mango, yoghurt, peach, honey','harvest'],
 ['Amber Bliss',700,'Pear, oat milk, dates, cinnamon, maple syrup','amber'],
 ['Cosy Glow',700,'Raspberry, blackberry, strawberry, almond milk','cosy'],
 ['Sky Moon',700,'Pineapple, blueberry, coconut milk, blue spirulina','sky']]},
 {title:'Wine & Sparkling',short:'Wine',sizes:['Glass · 175 ml','Bottle · 750 ml'],items:[
 ['Prosecco Mionetto',[900,3400],'','prosecco'],['Falanghina',[850,3200],'Italy','falanghina'],
 ['Pinot Grigio',[850,3200],'Friuli','grigio'],['Le Paradou Rosé',[850,3200],'France','rose'],
 ['Sangiovese',[850,3200],'Le Marche','sangiovese'],['Primitivo',[900,3400],'Puglia','primitivo']]},
 {title:'Beer & Cider',items:[['Peroni',650,'','peroni'],['Pilsner',650,'','pilsner'],['London Dry-Hopped Pale Ale',700,'','paleale'],['Apple Cider',650,'','cider']]},
 {title:'Coffee, Tea & Hot Drinks',short:'Hot Drinks',items:[
 ['Espresso',[300,380],'Single / Double','espresso'],['Americano',350,'','americano'],['Mocha',420,'','mocha'],
 ['Cappuccino / Latte / Flat White',380,'','whites'],['Pistachio Latte',450,'','pistachio'],['Pumpkin Spice Latte',450,'','spice'],
 ['Selection of Tea / Herbal Tea',350,'','tea'],['Hot Chocolate',400,'','chocolate']]},
 {title:'Soft Drinks & Juices',short:'Soft Drinks',items:[
 ['Sparkling Water',300,'','water'],['Diet Coke / Coke',350,'','cola'],['Cranberry Juice',350,'','cranberry'],
 ['Crodino',450,'','crodino'],['Fresh Orange Juice',450,'','orange'],['Fresh Pressed Juice',450,'','pressed']]},
 {title:'Kardenil Small Bites',short:'Small Bites',items:[
 ['Fresh Bread',400,'','bread'],['Mixed Nuts',400,'','nuts'],['House Pickles',400,'','pickles'],['Cookie of the Day',350,'','cookie']]}
]
