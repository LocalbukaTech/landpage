/**
 * Evergreen guides written by the LocalBuka team. They are published at
 * /blog/<slug> next to the posts that come from the admin.
 */
export interface FoundationalArticle {
  slug: string;
  title: string;
  category: string;
  /** ISO date */
  publishedAt: string;
  summary: string;
  html: string;
}

export const FOUNDATIONAL_ARTICLES: FoundationalArticle[] = [
  {
    slug: 'guide-lagos-buka-culture',
    title: 'A Guide to Buka Culture in Lagos and Abuja',
    category: 'Restaurant Guides',
    publishedAt: '2026-12-22',
    summary:
      'How a buka works, what to order in Lagos and Abuja, how pricing is put together, and how to judge a new spot before you sit down.',
    html: `
<p>A buka is a small, informal eatery that cooks a handful of dishes in large pots and sells them by the portion. There may be a printed menu on the wall, but most people simply walk up, look at what is ready and point. It is where traders, drivers, students and office workers eat on an ordinary weekday, and for many Nigerians it is the closest thing to home cooking outside the home.</p>
<p>If you grew up with bukas, none of this needs explaining. If you are new to a city, or new to Nigeria, a few pointers make the first visit much easier.</p>
<h2>How ordering works</h2>
<p>You order in parts. First choose your base: rice, beans, or a swallow such as eba, amala, fufu or pounded yam. Then choose the soup or stew, and finally the protein, which could be beef, goat, fish, chicken, cow skin (ponmo) or assorted meat. Each part has its own price, so two people eating the same soup can pay quite different amounts.</p>
<p>Swallow is usually sold by the wrap and rice by the spoon or portion. If you are unsure how much to ask for, start with one wrap or two spoons. You can always add more. Many places also give you a bowl of water to wash your hands, because swallow is traditionally eaten with the right hand.</p>
<h2>What to look for in Lagos</h2>
<p>Lagos draws people from every part of the country, so its bukas do too. Yoruba cooking is the most visible: amala with ewedu and gbegiri, efo riro made with leafy greens and peppers, and ofada rice with its green or red pepper sauce, often served in leaves. Ewa agoyin, very soft beans with a dark, smoky pepper sauce, is a morning favourite with fresh Agege bread.</p>
<p>Older mainland neighbourhoods such as Surulere, Yaba, Mushin and Ikeja have a long tradition of everyday bukas. On the Island you will find both simple lunch spots that serve office workers and restaurants that offer the same dishes in a more formal room at a higher price.</p>
<h2>What to look for in Abuja</h2>
<p>Abuja's food leans further north. Look for tuwo shinkafa, a soft rice swallow, served with miyan kuka (made from powdered baobab leaves) or miyan taushe (a pumpkin-based soup). Masa, a lightly fermented rice cake, is common in the morning, and suya grills start up in the evening. Because the city is home to people from all over Nigeria, it is just as easy to find egusi, ogbono or jollof rice in areas like Wuse, Garki and Utako.</p>
<h2>Understanding the price</h2>
<p>Buka prices move with the market. When the cost of tomatoes, pepper, rice or cooking gas goes up, portions shrink or prices rise soon after. The protein is normally the biggest part of the bill, so choosing egg, ponmo or a smaller piece of fish is the simplest way to spend less. Ask for the price of each part before it goes on the plate. It is a normal question and saves an awkward moment at the till.</p>
<h2>How to judge a new spot</h2>
<ul>
<li><strong>Turnover.</strong> A steady lunchtime crowd means the food is being cooked and sold the same day.</li>
<li><strong>Heat.</strong> Soups and stews should be steaming, not lukewarm.</li>
<li><strong>Covers.</strong> Pots and display trays should be covered between servings.</li>
<li><strong>Water.</strong> Look for clean running water, or at least a clean container with a tap, for washing hands and plates.</li>
<li><strong>Handling.</strong> The person taking cash should not also be touching food with the same hand.</li>
</ul>
<p>We go through these checks in more detail in <a href="/blog/hygiene-and-trust-in-local-dining">how to judge food hygiene when you eat out</a>.</p>
<h2>Go early, and go hungry</h2>
<p>The best dishes sell out. Arriving between noon and one o'clock gives you the widest choice, while late afternoon is often down to whatever is left. If you find a place you like, learn which day they cook your favourite soup, because many bukas rotate their menu through the week.</p>
<h2>Browse by cuisine</h2>
<p>If you already know what you feel like eating, start with the cooking style:</p>
<ul>
<li><strong><a href="/buka/yoruba-cuisine">Yoruba</a>.</strong> Amala with ewedu and gbegiri, efo riro, and ofada rice with pepper sauce.</li>
<li><strong><a href="/buka/igbo-cuisine">Igbo</a>.</strong> Oha and bitterleaf soups, ofe nsala, abacha and okpa.</li>
<li><strong><a href="/buka/hausa-cuisine">Hausa</a>.</strong> Tuwo shinkafa with miyan kuka or miyan taushe, masa and suya.</li>
<li><strong><a href="/buka/calabar-cuisine">Calabar</a>.</strong> Edikang ikong, afang and ekpang nkukwo, often cooked with seafood.</li>
<li><strong><a href="/buka/edo-cuisine">Edo</a>.</strong> Black soup, owo soup and other dishes from Benin and beyond.</li>
</ul>
<h2>Find a good buka near you</h2>
<p><a href="/buka">Buka Explorer</a> lists bukas and restaurants together, so you can compare a quick lunch spot with somewhere to sit down for the evening. Allow location access to see places around you, or <a href="/buka/restaurant">search by city or area</a>.</p>
<p>Open a listing to check the address, the average rating and what other diners have written. Ratings are the opinions of diners and of Google users, so read a few reviews before you decide, and call ahead if you are travelling far. If you have a question about a listing, <a href="/contact">contact us</a>.</p>
<p>If you want to understand the soups before you order, read our guide to <a href="/blog/regional-soups-nigeria">six Nigerian soups and the ingredients behind them</a>.</p>
`,
  },
  {
    slug: 'regional-soups-nigeria',
    title: 'Six Nigerian Soups and the Ingredients Behind Them',
    category: 'Culinary Heritage',
    publishedAt: '2026-12-22',
    summary:
      'Egusi, banga, afang, edikang ikong, oha and gbegiri: where each soup comes from, what gives it its taste and which swallow to eat it with.',
    html: `
<p>In Nigeria, "soup" usually means something thick enough to scoop up with a piece of swallow. Every region has its own, built from the leaves, seeds and oils that grow nearby. These six appear on menus across the country and are a good place to start.</p>
<h2>1. Egusi</h2>
<p>Egusi is made from the ground seeds of a type of melon. The seeds are rich in fat and protein, so they thicken the soup and give it a nutty taste. Some cooks fry the ground seeds in palm oil first, which produces firm, golden curds. Others mix them into a paste and drop it into the stock in lumps. Leafy greens such as ugu (fluted pumpkin) or bitterleaf go in near the end.</p>
<p>Egusi is cooked in almost every part of Nigeria, so it is a safe first order if you are new to the food. It goes well with pounded yam, eba or fufu.</p>
<h2>2. Banga</h2>
<p>Banga comes from the Niger Delta, where it is closely associated with the Urhobo and Isoko people. The base is the thick juice pressed from boiled palm fruit, which tastes fruitier and lighter than bottled palm oil. A blend of local spices, including ataiko and irugeje, gives it a distinctive aroma, and fresh catfish or dried fish is the classic addition.</p>
<p>The traditional partner is starch, a stretchy, glossy swallow made from cassava. Igbo cooks make a related dish from the same palm fruit called ofe akwu, which is normally eaten with rice.</p>
<h2>3. Afang</h2>
<p>Afang belongs to the Ibibio and Efik people of Akwa Ibom and Cross River. It uses two leaves: okazi, which is tough and slightly bitter and has to be pounded or finely ground, and waterleaf, which is soft and releases a lot of liquid. Together they make a dense, dark green soup, usually cooked with periwinkles, crayfish, dried fish and beef.</p>
<h2>4. Edikang ikong</h2>
<p>From the same region comes edikang ikong, made with generous amounts of ugu and waterleaf. The key is to add little or no extra water, because the waterleaf provides enough moisture on its own. A good plate looks like glossy, tightly packed greens rather than a broth. It takes a lot of vegetables to fill a pot, which is one reason it is often served at celebrations.</p>
<h2>5. Oha</h2>
<p>Oha soup, or ofe oha, is an Igbo dish named after the tender leaves of the oha tree. The leaves are traditionally torn by hand rather than cut with a knife, which cooks say keeps them from darkening. Boiled and pounded cocoyam thickens the soup, and uziza leaves add a peppery note. Oha leaves are at their best when young, so the soup is more common at some times of year than others.</p>
<h2>6. Gbegiri</h2>
<p>Gbegiri is a smooth, yellow Yoruba soup made from peeled beans that are boiled until soft and then blended or whisked. On its own it is mild. It is best known as one part of abula, the combination of amala, gbegiri, ewedu (a soup of jute leaves) and pepper stew that Ibadan is famous for.</p>
<h2>The seasoning underneath</h2>
<p>Many of these soups get their depth from fermented seasonings. Iru, called dawadawa in the north, is made from fermented locust beans and has a strong smell that mellows into a savoury taste during cooking. Ogiri, common in the south-east, is made from fermented oil seeds. Ground crayfish plays a similar role along the coast. If a soup tastes richer than its ingredient list suggests, one of these is probably the reason.</p>
<h2>Choosing a swallow</h2>
<ul>
<li><strong>Pounded yam:</strong> smooth and mild, good with egusi and edikang ikong.</li>
<li><strong>Eba:</strong> made from garri, slightly sour, and good with almost anything.</li>
<li><strong>Amala:</strong> made from yam flour, dark and soft, the natural match for gbegiri and ewedu.</li>
<li><strong>Fufu:</strong> fermented cassava with a stronger flavour, often served with oha or afang.</li>
<li><strong>Starch:</strong> the traditional choice for banga.</li>
</ul>
<h2>If you have allergies</h2>
<p>Crayfish, fish and seeds are used in most of these soups, even when they are not visible. Ask the kitchen before ordering if you have a seafood, seed or nut allergy.</p>
<p>Ready to try one? Search by cuisine in <a href="/buka">Buka Explorer</a>, or read about <a href="/blog/seasonal-ingredients-nigerian-kitchen">when Nigerian ingredients are in season</a>.</p>
`,
  },
  {
    slug: 'hygiene-and-trust-in-local-dining',
    title: 'How to Judge Food Hygiene When You Eat Out',
    category: 'Food Safety & Trust',
    publishedAt: '2026-12-22',
    summary:
      'Simple checks you can make before ordering at a buka or street stall, what to do if food makes you ill, and how to write a review that helps the next person.',
    html: `
<p>Most meals out are perfectly fine. When something does go wrong, the cause is usually one of a few basic problems: dirty hands or water, raw and cooked food touching, food not cooked through, or cooked food left warm for too long. You cannot inspect a kitchen as a customer, but you can see a surprising amount from where you stand.</p>
<h2>Five ideas worth knowing</h2>
<p>The World Health Organization sums up safe food in five keys: keep clean, separate raw and cooked food, cook thoroughly, keep food at safe temperatures, and use safe water and raw materials. They were written for anyone who handles food, and they translate easily into things a diner can look for.</p>
<h3>Keep clean</h3>
<p>Look at the hands, the serving spoons and the cloth used to wipe plates. A single damp cloth used for everything spreads dirt rather than removing it. Tables do not need to be new, but they should be wiped between customers.</p>
<h3>Separate raw and cooked</h3>
<p>Raw meat or fish should not share a tray, board or knife with food that is ready to eat. At a grill, check that finished suya or fish is not put back on the surface that held it raw.</p>
<h3>Cook thoroughly</h3>
<p>Chicken should have no pink near the bone, and its juices should run clear. Fish should flake easily. If something looks underdone, ask for it to go back on the fire. Any good cook will do it without fuss.</p>
<h3>Keep food at safe temperatures</h3>
<p>Bacteria grow fastest in lukewarm food. The WHO advises keeping cooked food piping hot, above 60°C, until it is served, and not leaving it at room temperature for more than two hours. You will not have a thermometer, but you can see whether the soup is steaming.</p>
<h3>Use safe water</h3>
<p>Ask for sealed bottled or sachet water if you are unsure. Ice is only as safe as the water it was made from, and so are salads and cut fruit that were rinsed in it.</p>
<h2>A one-minute check before you order</h2>
<ol>
<li>Is the food covered, and is it hot?</li>
<li>Is there somewhere to wash your hands?</li>
<li>Does one person handle money and another serve food, or do they wash in between?</li>
<li>Is waste kept away from the cooking area?</li>
<li>Are other people eating there, and is the food moving quickly?</li>
</ol>
<p>One "no" is not always a reason to leave. Several together probably are.</p>
<h2>If you feel ill afterwards</h2>
<p>Drink plenty of fluids, and use oral rehydration salts if you have diarrhoea or are vomiting. See a doctor promptly if there is blood, a high fever, signs of dehydration, or symptoms that last more than a couple of days. Young children, pregnant women, older people and anyone with a weakened immune system should get medical help sooner. This article is general information and does not replace medical advice.</p>
<h2>Writing a review that helps</h2>
<p>A useful review describes what you saw, not just how you felt about it. "The soup was hot, plates were washed under a running tap and the tables were clean at 1pm on a Tuesday" tells the next person far more than "very neat place". Include the day and time, say what you ordered, and add a photo of your food if you can.</p>
<p>Be fair as well. Small businesses depend on their reputation, so describe problems accurately, and update your review if you go back and things have improved. If you are wondering whether to trust what others have written, see our guide to <a href="/blog/how-to-tell-if-restaurant-reviews-are-fake-8-red-flags-to-watch-for">spotting fake restaurant reviews</a>.</p>
<p>Reviews on LocalBuka come from diners. They are personal opinions, not official inspections, so use them together with your own judgement. You can find places to eat and read what others think in <a href="/buka">Buka Explorer</a>.</p>
`,
  },
  {
    slug: 'street-food-traditions-west-africa',
    title: 'Suya, Masa, Akara and Bole: Nigerian Street Food Explained',
    category: 'Food Culture',
    publishedAt: '2026-12-22',
    summary:
      'What goes into four of Nigeria’s best-known street foods, when to find them, how they are eaten and what to ask for at the stall.',
    html: `
<p>Street food in Nigeria follows the clock. Akara and masa belong to the morning, bole fills the gap in the afternoon, and suya takes over once the sun goes down. Each has its own technique, and knowing a little about how it is made will help you spot a good one.</p>
<h2>Akara: the breakfast fritter</h2>
<p>Akara is made from beans, usually black-eyed or brown beans, that are soaked, peeled and ground with onion and pepper. The batter is then beaten to work in air before it is spooned into hot oil. That beating is what separates a light, fluffy akara from a heavy one.</p>
<p>You will find it early, often next to a pot of pap (ogi or akamu), a smooth fermented corn porridge. Many people tuck it into fresh bread instead. The same bean batter, wrapped or poured into containers and steamed, becomes moi moi. Akara also travelled with enslaved West Africans to Brazil, where a related fritter called acarajé is a well-known street food in Bahia.</p>
<p><strong>What to look for:</strong> akara straight from the oil, with a crisp shell and a soft middle. It loses its crunch within minutes.</p>
<h2>Masa: the northern rice cake</h2>
<p>Masa, also called waina, is a small round cake made from rice that is soaked, ground and left to ferment lightly overnight. It is cooked in a special pan with rounded hollows, a little like a deep muffin tray, and turned once so both sides brown. The result is soft inside, crisp at the edges and faintly sour.</p>
<p>It can be eaten with miyan taushe, a pumpkin and groundnut soup, or simply with yaji, honey or sugar. It is common across northern Nigeria and is a favourite at Sallah celebrations.</p>
<p><strong>What to look for:</strong> an even golden brown colour and a slight spring when you press it.</p>
<h2>Bole: roasted plantain</h2>
<p>Bole is plantain roasted over charcoal until the outside is lightly charred. In Lagos it is often a quick snack with groundnuts. In Port Harcourt it is a full meal: the plantain, and sometimes yam or sweet potato, comes with grilled fish and a palm oil sauce seasoned with pepper and onion. The city is so attached to the dish that it holds a bole festival.</p>
<p><strong>What to look for:</strong> plantain that is just ripe. Too green and it will be dry; too ripe and it burns before it cooks through.</p>
<h2>Suya: the evening grill</h2>
<p>Suya comes from the Hausa people of northern Nigeria and is now sold in every major city. Thin slices of beef, ram or chicken are threaded onto sticks, coated in yaji and grilled around an open fire. Yaji is a dry mix built on kuli-kuli (ground groundnut cake) with ginger, chilli and other spices. Every seller, or mai suya, has a personal blend.</p>
<p>It is sliced off the stick, wrapped in paper and served with raw onion, tomato, cabbage and extra yaji. Kilishi is its dried cousin: meat cut into thin sheets, sun-dried, coated with a spiced groundnut paste and briefly roasted, which lets it keep for much longer.</p>
<p><strong>What to look for:</strong> meat grilled to order, or at least reheated over the fire in front of you. If you are sensitive to heat, ask for the pepper on the side.</p>
<h2>Eating street food sensibly</h2>
<ul>
<li>Choose busy stalls, where food does not sit around.</li>
<li>Eat it hot, soon after it is cooked.</li>
<li>Be careful with raw toppings if you cannot see how they were washed.</li>
<li>If you have a groundnut allergy, avoid suya, kilishi and yaji altogether, because groundnut is a main ingredient.</li>
</ul>
<p>Our guide to <a href="/blog/hygiene-and-trust-in-local-dining">judging food hygiene</a> covers this in more depth. For places to try, read our round-up of <a href="/blog/best-suya-spots-in-lagos-9-places-locals-keep-coming-back-to">suya spots in Lagos</a> or search <a href="/buka">Buka Explorer</a> for somewhere near you.</p>
`,
  },
  {
    slug: 'supporting-independent-food-creators',
    title: 'How to Start Sharing Your Cooking Online: A Guide for Home Cooks and Small Kitchens',
    category: 'Creator Economy',
    publishedAt: '2026-12-22',
    summary:
      'Practical advice for cooks and small food businesses on choosing a focus, filming with a phone, writing recipes people can follow and building a community.',
    html: `
<p>You do not need a studio or a big following to share food online. Plenty of people want to know how your grandmother makes her ofe nsala, or how a small kitchen gets forty plates of rice out before one o'clock. What helps is a clear focus, videos people can follow and a steady routine. Here is how to begin.</p>
<h2>Pick one thing to be known for</h2>
<p>"Nigerian food" is too broad to remember. "Efik soups explained for beginners", "student meals on one burner" or "what I cook at my buka today" is not. A narrow focus makes it easier for people to decide to follow you, and it makes it easier for you to decide what to post next. You can widen it later.</p>
<h2>Film with what you have</h2>
<ul>
<li><strong>Light first.</strong> Cook near a window or outdoors in the shade. Good light matters more than a new phone.</li>
<li><strong>Steady the phone.</strong> A cheap tripod works, and so does a stack of tins.</li>
<li><strong>Show the key moments.</strong> The colour of the oil, the texture of the batter and the point when the leaves go in are what viewers actually need.</li>
<li><strong>Start with the result.</strong> Show the finished plate in the first two seconds, then explain how you got there.</li>
<li><strong>Wipe the lens.</strong> Kitchens are greasy, and a smudge ruins an otherwise good clip.</li>
</ul>
<p>For still pictures, see our <a href="/blog/food-photography-tips-how-to-take-mouthwatering-photos-with-your-phone">phone food photography tips</a>.</p>
<h2>Write recipes people can repeat</h2>
<p>Many of us learned to cook by eye, which is hard to pass on. The next time you make a dish, measure as you go. Give amounts in units your audience uses, whether that is grams, cups or a milk tin, and say how many people it feeds. Describe what each stage should look like, because stoves differ: "fry until the oil floats to the top" is more useful than "fry for ten minutes".</p>
<p>Mention substitutes for ingredients that are hard to find, and flag common allergens such as groundnuts, crayfish and fish.</p>
<h2>Give credit</h2>
<p>Food carries history. Say where a dish comes from, and who taught it to you. If your recipe is adapted from another cook, name them and link to their work. Never repost someone else's video or photo as your own; it is unfair to them, and it can cost you your account.</p>
<h2>If you run a food business</h2>
<p>For a small kitchen, regular posts answer the questions customers ask before they visit: what is on today, when you open, how much a plate costs and where exactly you are. Post the day's menu in the morning, before people decide on lunch. Reply to reviews politely, including the critical ones, because future customers read your answers as closely as the complaint.</p>
<p>Keep your details up to date everywhere you are listed. A wrong opening time loses more goodwill than a missing photo.</p>
<h2>Build a community, not just a following</h2>
<p>Followers watch. A community talks back. Ask questions, let people vote on the next recipe and share what members cook. On LocalBuka you can create a <a href="/community">food community</a> around a theme, such as a region, a diet or a neighbourhood, and post to people who chose to be there.</p>
<h2>A simple first month</h2>
<ol>
<li><strong>Week one:</strong> choose your focus and film three dishes you already cook well.</li>
<li><strong>Week two:</strong> post twice and write out both recipes in full.</li>
<li><strong>Week three:</strong> answer every comment and note which questions keep coming up.</li>
<li><strong>Week four:</strong> make a video that answers the most common one.</li>
</ol>
<p>Growth is usually slow at first. Two good posts a week that you can keep up for a year will serve you better than ten in one week and silence afterwards. If you have questions about creating on LocalBuka, <a href="/contact">contact us</a> or check the <a href="/faqs">FAQs</a>.</p>
`,
  },
  {
    slug: 'seasonal-ingredients-nigerian-kitchen',
    title: 'Seasonal Nigerian Ingredients and When to Buy Them',
    category: 'Ingredients & Nutrition',
    publishedAt: '2026-12-22',
    summary:
      'A practical look at when yam, corn, leafy greens, tomatoes and fruit are at their best in Nigeria, how to choose them and how to store them.',
    html: `
<p>Nigeria has two main seasons. The rains generally run from around March or April to October in the south, and start later and end sooner in the north. The dry season covers the rest of the year. That rhythm decides what is cheap and fresh in the market, and in turn what your favourite buka is cooking.</p>
<p>Timing shifts with the weather, the region and irrigation, so treat the months below as a rough guide. The best source is always the person selling.</p>
<h2>Yam</h2>
<p>New yam starts to arrive around the middle of the year, and many communities mark the harvest with a new yam festival, often in August. New yams are moist and cook quickly, which makes them good for boiling and for porridge. Older, stored yams are drier and starchier, and many cooks prefer them for pounding.</p>
<p><strong>Choosing:</strong> look for firm tubers with no soft patches or holes. <strong>Storing:</strong> keep them somewhere cool, dry and airy, never in a sealed bag.</p>
<h2>Fresh corn and ube</h2>
<p>Roasted and boiled corn appears on roadsides once the rains are established, roughly from May or June to August. Its classic partner is ube, the purple African pear, which softens to a buttery flesh when warmed. Coconut is the other traditional match.</p>
<p><strong>Choosing:</strong> pick cobs with green, tight husks, and cook them the same day, because the sugar turns to starch after picking.</p>
<h2>Leafy greens</h2>
<p>Ugu (fluted pumpkin), waterleaf, ewedu and green amaranth grow quickly in the rainy season, when they are plentiful and cheap. They are still sold in the dry months, mostly from irrigated plots, but cost more. This is why a vegetable-heavy soup such as edikang ikong can change in price through the year.</p>
<p><strong>Choosing:</strong> look for crisp leaves with no yellowing. <strong>Storing:</strong> wrap unwashed leaves in paper or a dry cloth in the fridge, wash them just before cooking, and use them within a few days.</p>
<h2>Tomatoes and peppers</h2>
<p>Much of Nigeria's tomato crop is grown in the north under irrigation during the dry season, so supply is usually best in the early months of the year. Prices tend to climb during the rains, when harvests fall and wet fruit spoils on the road. That is a good time to use more red bell pepper and onion in your stew base, or to use tomatoes you froze earlier.</p>
<p><strong>Storing:</strong> blend and boil tomatoes until the water has gone, let the paste cool and freeze it in small portions.</p>
<h2>Palm fruit</h2>
<p>Palm fruit is available for most of the year, with a peak in many areas during the first half. Fresh fruit makes the best <a href="/blog/regional-soups-nigeria">banga soup</a>. Choose fruit that is bright red-orange and heavy, with no mould.</p>
<h2>Fruit through the year</h2>
<ul>
<li><strong>Agbalumo (udara), the African star apple:</strong> roughly December to April.</li>
<li><strong>Mango:</strong> roughly March to June.</li>
<li><strong>Watermelon:</strong> most plentiful in the dry season.</li>
<li><strong>Oranges:</strong> best supply from around the end of the rains into the dry season.</li>
<li><strong>Pineapple, pawpaw and banana:</strong> sold all year, with better prices when the local harvest is in.</li>
</ul>
<h2>Why cooking with the season helps</h2>
<p>Food in season has usually travelled less and spent less time in storage, so it tends to taste better and cost less. It also adds variety to your meals without much planning. You do not need to change everything: swapping one vegetable or fruit a week for whatever is most plentiful is enough to notice the difference.</p>
<h2>At the buka</h2>
<p>Ask what came in fresh today. In the rainy season that might point you to a leafy soup, and in the dry season to a tomato stew. Search <a href="/buka">Buka Explorer</a> for somewhere to try, or read our <a href="/blog/guide-lagos-buka-culture">guide to buka culture in Lagos and Abuja</a> before your first visit.</p>
`,
  },
];

export function getFoundationalArticle(slug: string) {
  return FOUNDATIONAL_ARTICLES.find((article) => article.slug === slug);
}
