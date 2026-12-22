const Restaurant = require("../models/Restaurant");
const Food = require("../models/Food");

const demo = [
  { name:"Spice Trail Kitchen", cuisine:"Biryani • South Indian", location:"Peelamedu", rating:4.5, deliveryMinutes:28, img:"biryani", menu:[
    ["Chicken Dum Biryani", "Long-grain rice, slow-cooked chicken and aromatic spices.", 219,"Biryani","biryani",false],
    ["Egg Biryani", "Spiced rice with boiled eggs and onion raita.", 159,"Biryani","egg-biryani",false],
    ["Chicken Fried Rice", "Wok-tossed rice with chicken and garden vegetables.", 179,"Rice","fried-rice",false]] },
  { name:"Morning Tiffin Co.", cuisine:"South Indian • Breakfast", location:"RS Puram", rating:4.7, deliveryMinutes:20,img:"dosa",menu:[
    ["Masala Dosa", "Crispy dosa filled with potato masala, served with chutneys.",89,"South Indian","dosa",true],
    ["Idli & Sambar", "Soft steamed idlis with fresh sambar.",69,"South Indian","idli",true],
    ["Medu Vada", "Golden lentil fritters with coconut chutney.",59,"South Indian","vada",true]] },
  { name:"The Oven House", cuisine:"Pizza • Continental", location:"Saibaba Colony",rating:4.4,deliveryMinutes:35,img:"pizza",menu:[
    ["Garden Veg Pizza", "Oven-baked base, mozzarella and colourful vegetables.",249,"Pizza","pizza",true],
    ["Personal Garden Pizza", "A smaller oven-baked vegetable and cheese pizza.",199,"Pizza","pizza",true],
    ["Warm Chocolate Brownie", "Rich chocolate brownie, baked fresh.",119,"Desserts","brownie",true]] },
  { name:"Stack & Sizzle", cuisine:"Burgers • Fast Food", location:"Gandhipuram",rating:4.3,deliveryMinutes:25,img:"burger",menu:[
    ["Classic Cheese Burger", "Juicy patty, melted cheese and crisp lettuce.",189,"Burgers","burger",false],
    ["Classic Burger Meal", "Juicy patty, cheese and a generous side of fries.",249,"Burgers","burger",false],
    ["Chocolate Brownie", "A rich chocolate treat.",99,"Desserts","brownie",true]] },
  { name:"Copper Bowl", cuisine:"North Indian • Punjabi",location:"Race Course",rating:4.6,deliveryMinutes:32,img:"paneer",menu:[
    ["Paneer Butter Masala", "Soft paneer in creamy tomato gravy with naan.",239,"North Indian","paneer",true],
    ["Paneer Tikka", "Marinated paneer grilled with vegetables.",199,"North Indian","tikka",true],
    ["Mango Lassi", "Chilled mango yogurt drink.",89,"Drinks","lassi",true]] },
  { name:"Wok on Fire", cuisine:"Chinese • Asian",location:"Saravanampatti",rating:4.2,deliveryMinutes:30,img:"fried-rice",menu:[
    ["Chicken Fried Rice", "Smoky wok-tossed rice with chicken.",189,"Rice","fried-rice",false],
    ["Chicken Fried Rice (Large)", "Large portion of wok-tossed rice with chicken and vegetables.",249,"Rice","fried-rice",false],
    ["Paneer Tikka", "Spiced grilled paneer with peppers.",189,"North Indian","tikka",true]] },
  { name:"Tikka Street", cuisine:"Grill • North Indian",location:"Avinashi Road",rating:4.5,deliveryMinutes:29,img:"tikka",menu:[
    ["Tandoori Paneer Tikka", "Char-grilled paneer with peppers and onions.",219,"North Indian","tikka",true],
    ["Egg Biryani", "Fragrant spiced rice and boiled eggs.",169,"Biryani","egg-biryani",false],
    ["Mango Lassi", "Creamy chilled mango lassi.",79,"Drinks","lassi",true]] },
  { name:"Sugar & Spoon", cuisine:"Desserts • Drinks",location:"Brookefields",rating:4.6,deliveryMinutes:22,img:"brownie",menu:[
    ["Fudge Brownie", "Decadent chocolate fudge brownie.",129,"Desserts","brownie",true],
    ["Mango Lassi", "Sweet, creamy mango and yogurt drink.",99,"Drinks","lassi",true],
    ["Chocolate Brownie Duo", "Two freshly baked chocolate brownies.",219,"Desserts","brownie",true]] }
];
const image = name => `/images/${name}.webp`;
async function seedDemo() {
    for (const r of demo) {
        const restaurant = await Restaurant.findOneAndUpdate({ name:r.name, demo:true },
            { $setOnInsert:{ name:r.name, description:r.cuisine.replace(" • ", " and ") + " favourites, prepared fresh.", location:r.location, cuisine:r.cuisine, rating:r.rating, deliveryMinutes:r.deliveryMinutes, image:image(r.img), demo:true, isActive:true } },
            { upsert:true, new:true, setDefaultsOnInsert:true, runValidators:true });
        for (const [name, description, price, category, img, vegetarian] of r.menu) {
            await Food.updateOne({ restaurant:restaurant._id, name, demo:true },
                { $setOnInsert:{ restaurant:restaurant._id, name, description, price, category, image:image(img), vegetarian, demo:true, isAvailable:true } },
                { upsert:true, setDefaultsOnInsert:true, runValidators:true });
        }
    }
    console.log("Demo catalog ready (8 fictional restaurants, 24 food items).");
}
module.exports = seedDemo;
module.exports.catalog = demo;
if (require.main === module) {
    require("dotenv").config();
    const mongoose = require("mongoose");
    (async () => {
        try { await mongoose.connect(process.env.MONGO_URI); await seedDemo(); }
        catch (err) { console.error("Demo seed failed:", err.message); process.exitCode = 1; }
        finally { await mongoose.disconnect(); }
    })();
}
