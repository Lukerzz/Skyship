'use strict';
/* People. look: [skin, hair colour, hair style, outfit, extra]. talk: first line whose condition is true is used.
   [condition, lines, flag to set, {give, cost, ask, shop, race, fish, after}]. "!" means not, "hen>=4" counts flags that start with hen. */
const NPC={
gran:{n:'Gran Isolde',look:['#f0c8a0','#e8e4ee','bun','#8a5fb0','glasses'],talk:[
 ['!m.wake',['Up at last! I was about to throw a turnip at you.','Did you feel the island shake? That was no storm. A piece of the north shore just... dropped. Straight down into the cloud.','{n}, listen. The great bells keep these islands floating. I have not heard one ring in eleven days.','There is an old cellar at the north-west edge, the Hollow. Something in it woke up last night. I saw a light.','Take your grandfather\'s sword. Swing it at whatever is rude to you.'],'m.wake'],
 ['m.wake !p.stop',['The Hollow is north-west of here, dear. Mind the stairs. They bite.']],
 ['p.stop !m.tick',['Well! A talking clock-hand. In my kitchen. And I have not even swept.','TICK: Hello! I am Tick. I think I am part of something bigger. I don\'t remember what. It\'s very annoying.','TICK: I remember four bells, though. Flame, Frost, Wind and Storm. Someone told them to stop.','Then someone had better tell them to start. You will need a ship, {n}.','Bram the shipwright has a hull. He needs a sail, a mast and something to make it float. That stone from the Hollow should do it.','Odette weaves sails. And those masked little pests, the hushlings, ran off north with the only good mast.'],'m.tick'],
 ['m.tick !m.ship',['Sail, mast, stone. In that order or any other. Then see Bram, on the east side.']],
 ['m.ship !m.quill',['A real skyship! Your grandfather would be sick with envy. Also with height. He hated heights.','Go north to Crosswind Market. Find Quill. She has read every book there is, twice, and will tell you so.']],
 ['m.end !g.end',['You did it, {n}. I heard all four at once. I sat right down on the floor.','I kept something for the day you came home. It was his. It is yours.'],'g.end',{give:['m','m']}],
 ['m.end',['Stay as long as you like. The soup is always on.']],
 ['bell>=3',['Three bells! I leave the windows open now so I can hear them. The chickens hate it.']],
 ['bell>=1',['I heard it, {n}. All the way out here. I dropped a whole pie.']],
 ['',['Eat something. Then save the world. In that order.']]]},
odette:{n:'Odette',look:['#8a5a3c','#2c2030','long','#d8583f',''],talk:[
 ['m.tick !q.cotton',['A sail? For a real ship? Finally! I have been making socks for six years.','I need four tufts of cloudcotton. It snags on the grass all over Haven when the wind blows. Little white puffs, you can\'t miss them.'],'q.cotton'],
 ['q.cotton cot>=4 !i.sail',['Four! Hold this end. No, that end. Now don\'t breathe...','There. One sail. It has a tiny sock pattern on it. I could not help myself.'],'i.sail'],
 ['q.cotton !i.sail',['Four tufts of cloudcotton. Look for little white puffs in the grass.']],
 ['m.ship',['I can see my sail from here! It looks like a very big sock.']],
 ['',['Socks. Socks, socks, socks. Do you know how few people order a flag?']]]},
bram:{n:'Bram the Shipwright',look:['#e6b48c','#b5532e','beard','#4c6a8c',''],talk:[
 ['i.lift i.sail i.mast m.tick !m.ship',['Stone, sail and mast. You actually did it. I had a bet on, you know.','Stand back. Further. I said back, not sideways!','...','There she is. She has no name yet, she pulls to the left, and she is the best thing I ever built.','She\'s moored off the south dock. Walk up to her and climb aboard. If you ever lose her, sound your horn and she will come to you.'],'m.ship',{after:'ship'}],
 ['m.tick !m.ship',['I\'ve got a hull and a dream. Still need: a sail, a mast, and a lift-stone.','The hushlings took the mast. Their camp is at the top of the island.']],
 ['m.ship',['How does she fly? Pulls to the left? That means it\'s working.']],
 ['',['Beautiful day to build a ship. Shame about not having any parts.']]]},
pell:{n:'Pell',look:['#f0c8a0','#e0a040','spiky','#4fa86a','kid'],talk:[
 ['!q.hen',['The hens escaped! All four! The shaking spooked them and now they are EVERYWHERE.','If you catch them I will give you my whole life savings. It\'s in this jar.'],'q.hen'],
 ['hen>=4 !q.hen2',['Beaky! Doctor Beaky! Beaky Two! And... the mean one!','Here. My life savings. And this. I found it in the coop, it was under the mean one.'],'q.hen2',{give:['c40','h']}],
 ['q.hen !q.hen2',['One is near the west edge, I think. One went east. They are not good at hiding. They\'re white.']],
 ['',['The mean one likes you. I can tell because you still have eyebrows.']]]},
fitch:{n:'Old Fitch',look:['#d8a47c','#cfcfd8','bald','#7a6a48',''],talk:[
 ['bell>=4 !m.end',['Everything is floating a bit higher today. My hat blew UP. Never seen a hat do that.']],
 ['m.ship',['Out there? Rays will nibble your sail. Pirates shoot back. And if the hull breaks, the winds carry you to the last dock you visited. Usually.']],
 ['',['I fish off this edge. Never caught a thing. There\'s no water, see. Took me nine years to spot that.']]]},
quill:{n:'Quill the Archivist',look:['#c98f63','#3a2c50','bun','#2f6f8f','glasses'],talk:[
 ['!m.quill',['Ah. Sword, bedhead, talking clock-hand. You must be {n}. I read about you.','Not by name. The book says "a courier will come, late, with grass in their hair".','Four bells hold up the sky, and one clock tells them when to ring. The clock stands in a tower in the far north. It stopped. So they stopped.','To reach the tower we need all four bells awake. The tower sits behind a wall of still air that only their sound can break.','Start with Flame, on Cinderhold, to the south-east. Fire opens a lot of doors. Mostly by removing them.','Take this chart. Every island you visit will be drawn in.'],'m.quill',{give:['i.map']}],
 ['bell.2 bell.3 !m.hour',['Flame, Frost and Wind. You are three for three.','Tick, dear, do you ever dream? You rang in your sleep last night. You said a name. Maren.','TICK: I don\'t know any Maren. ...Do I?','There is a place called the Hourglass, north of here. The first clockmakers lived there. The door has my family\'s seal on it. I am breaking it now.','Go and look, {n}. I have a feeling Storm will be easier once you can turn back a mistake.'],'m.hour'],
 ['m.memory !m.glass',['Maren was the clockmaker\'s daughter? Then Ossian... oh. Oh, that poor man.','We cannot stop to be sad yet. Stormspire Rise is wrapped in thunder. No ship gets through without a stormglass.','Ilse at Glasswater made the last one. She will need to make another. I hear her lens is in pieces. You are good with pieces now.'],'m.glass'],
 ['bell>=4 !m.tower',['All four. Listen to them! Every book in here is humming.','The still air around the Stopped Tower is cracking. You can sail straight in.','Tick... whatever is up there, you do not have to go.','TICK: I do, though. I think it\'s where I\'m from.'],'m.tower'],
 ['m.end !g.quill',['I have started a new book. Chapter one: "A courier came, late, with grass in their hair."','I gave you a very good chin.'],'g.quill',{give:['ore','c200']}],
 ['m.hour !p.rewind',['The Hourglass is straight north of the market. The seal is broken. Off you go.']],
 ['m.glass !i.glass',['Ilse lives on Glasswater, west of here. Mend her lens. Politely.']],
 ['i.glass !bell.4',['Stormspire Rise is to the north-east. With the stormglass on your bow, the lightning will ignore you. Probably.']],
 ['bell.1 !bell.2 !bell.3',['Two bells are in reach now. Frost is on Frostholm, far north-west. Wind is in Galewood, to the west. Either order. Both have doors that fire will open.']],
 ['bell.1 !bell.2',['That leaves Frost, on Frostholm in the north-west.']],['bell.1 !bell.3',['That leaves Wind, in Galewood out west.']],
 ['m.tower',['North, {n}. All the way north.']],
 ['',['Cinderhold, south-east. Follow the smoke. It is a volcano, it is hard to miss.']]]},
marrow:{n:'Marrow the Merchant',look:['#e6b48c','#5a3a28','curly','#c98a1f',''],talk:[['',['Everything here is one of a kind. I have forty of them.'],0,{shop:'market'}]]},
hob:{n:'Maestro Hob',look:['#b87a50','#d8d0e8','mohawk','#8f3f8a',''],talk:[
 ['!q.chime',['Shh. Hear that? No? Exactly!','When the big bells stopped, all the little chimes fell off the wind and hid. Thirty-three of them. They glitter if you get close.','Find them and I will pay you. I have to hear the whole scale again before I lose what is left of my mind.'],'q.chime'],
 ['ch.>=5 !hob.1',['Five chimes! That\'s a doorbell!'],'hob.1',{give:['h','c50']}],
 ['ch.>=10 !hob.2',['Ten! Now it\'s a jingle!'],'hob.2',{give:['m','c80']}],
 ['ch.>=16 !hob.3',['Sixteen! I wept into my soup!'],'hob.3',{give:['h','ore']}],
 ['ch.>=24 !hob.4',['Twenty-four! It\'s practically an opera!'],'hob.4',{give:['h','m','c200']}],
 ['ch.>=33 !hob.5',['All thirty-three. Listen... that is the sound the wind made when I was a boy.','You have given me my ears back. Take my best coat. Wear it loudly.'],'hob.5',{give:['h','coat:9']}],
 ['',['You have found {#ch.} of 33. They glitter when you walk near. Tiny islands with nothing on them always have something on them.']]]},
tamsin:{n:'Tamsin',look:['#f0c8a0','#2c2030','bun','#3f8f8a',''],talk:[
 ['!q.map',['I draw maps, but I get airsick. It is a real problem.','Visit eight islands and tell me about them. I will make it worth your while.'],'q.map'],
 ['q.map v.>=8 !map.1',['Eight! And this one has pirates? On purpose?'],'map.1',{give:['h','c60']}],
 ['map.1 v.>=20 !map.2',['Twenty islands! That is every one with a name! I can finally finish the corner with the sea monster on it.'],'map.2',{give:['m','c200','coat:7']}],
 ['map.1 !map.2',['{#v.} of 20. Keep going. I left you a lot of blank paper.']],
 ['',['{#v.} of 8 so far. Tiny crumbs don\'t count, they won\'t fit on the page.']]]},
bounty:{n:'Sergeant Oda',look:['#8a5a3c','#1e1a28','short','#a03a3a','helmet'],talk:[
 ['!q.bty',['Four big nasties, four islands, one sergeant with a bad knee. You see the issue.','An old golem on Cinderhold. Another on Frostholm. The Hushling King in Galewood. And Captain Rustplate, on Stormspire Rise.'],'q.bty'],
 ['bty>=1 !bt.1',['One down! Here is your reward. The paperwork took me all night.'],'bt.1',{give:['c80']}],
 ['bty>=2 !bt.2',['Two! I moved your poster to the friendly wall.'],'bt.2',{give:['h','c80']}],
 ['bty>=4 !bt.4',['All four. I am out of nasties and nearly out of money. Take this, and take a day off.'],'bt.4',{give:['h','m','c200']}],
 ['',['{#bty} of 4 bounties done. Check your quest list if you forget who is where. I do.']]]},
dot:{n:'Dot',look:['#c98f63','#8a3a2a','long','#e0b23a','kid'],talk:[
 ['!q.post',['You\'re a courier? A REAL one? The post has been stuck here since the bells stopped!','Three letters. One to Brann on Anvil Rock, one to Wick at Lastlight, and one for Pippa at the Orchard. Please. They\'re getting damp.'],'q.post',{give:['i.letter1','i.letter2','i.letter3']}],
 ['post>=3 !q.post2',['All three? In one trip? I am making you Employee of the Month. There\'s a hat, but I\'m wearing it.'],'q.post2',{give:['h','c100']}],
 ['q.post !q.post2',['{#post} of 3 letters delivered. No bending!']],
 ['',['Neither rain nor snow nor giant flying rays!']]]},
ferro:{n:'Ferro the Rigger',look:['#d8a47c','#3f5a8f','short','#6a7a8f',''],talk:[['m.ship',['Nice ship. Would you like it to be a *dangerous* ship?'],0,{shop:'ship'}],['',['Come back when you have a ship.']]]},
soot:{n:'Chief Soot',look:['#7a4a30','#e8583a','mohawk','#5a3a3a',''],talk:[
 ['!m.soot',['Careful where you step. The ground here has opinions.','The Bell of Flame used to keep the mountain calm. Now it burps lava at breakfast.','Something crawled into the temple and is eating the fire. We call it Cindermaw. We call it other things too.','I\'ll open the temple gate, up north. Stay on the path, and if a floor glows, it is not a floor.'],'m.soot'],
 ['bell.1',['The mountain is snoring again. Best sound in the world.']],
 ['',['The temple is at the north end. Gate\'s open. Good luck, courier.']]]},
kiln:{n:'Kiln',look:['#8a5a3c','#d8d0c8','bun','#b5532e',''],talk:[
 ['!q.heat',['My oven went out. On a VOLCANO. Do you know how embarrassing that is?','There is a heatstone somewhere west of the big path, glowing red. Fetch it and I\'ll bake for you forever. Or once. Once is more realistic.'],'q.heat'],
 ['i.heat !q.heat2',['That\'s the one! Still warm! Here, first batch. Careful, they\'re structurally sound.'],'q.heat2',{give:['h','tr','tr']}],
 ['q.heat !q.heat2',['It\'s a red glowing rock on an island of red glowing rocks. Look, I never said it would be easy.']],
 ['',['Bread. Beautiful bread.']]]},
rime:{n:'Elder Rime',look:['#e8c8b8','#dff0ff','beard','#4a7fb0',''],talk:[
 ['bell.2',['The snow is falling downward again! You do not know how unsettling it was before.']],
 ['p.flame',['You carry the Flame? Then you can open the temple. The door froze shut the night the bell went quiet.','Hoarhorn guarded that bell for a thousand winters. He was kind. Now he only charges. If he hits a wall, he forgets which way is up for a moment.']],
 ['',['The temple door is solid ice. You need real fire. Cinderhold has plenty. We have none, as you may have noticed.']]]},
sledge:{n:'Sledge',look:['#f0c8a0','#5a3a28','spiky','#d8583f','kid'],talk:[
 ['!race.1',['Bet you can\'t run from here to the temple door and back to... no wait. Just to the temple door! In 22 seconds!'],0,{race:{f:'race.1',to:[0,-10],t:22,give:['h','c50']}}],
 ['kid.1 !q.kid',['You found my sister? She was BUILDING A FORT? Without ME?'],'q.kid',{give:['c80','m']}],
 ['!q.kid',['You\'re fast! Hey, have you seen my little sister Mitt? She went off behind the temple and it\'s getting dark. And also light. And dark again.']],
 ['',['We have a fort now. No grown-ups. You can come in though.']]]},
fennel:{n:'Warden Fennel',look:['#c98f63','#4f8f4a','long','#5a7a3a',''],talk:[
 ['bell.3',['Hear that? Leaves. I had forgotten what they sound like.']],
 ['p.flame',['You can burn the brambles off the temple? Then please do. Just those ones. I know every other plant here by name.','A great moth nests around the bell. When she flies you cannot touch her. The old songs say the wind can bring her down.']],
 ['',['The wind stopped, and the brambles took the temple. My shears broke. Then my spare shears. Only fire will do it.']]]},
bramblewit:{n:'Mother Fox',look:['#e8843c','#ffffff','fox','#e8843c','fox'],talk:[
 ['cub>=3 !q.cub2',['(The three cubs tumble out of your arms. The fox looks at you for a long time.)','(She pushes something shiny toward you with her nose.)'],'q.cub2',{give:['h','m']}],
 ['!q.cub',['(The fox paces in circles. There are three small beds in the leaves. All of them are empty.)','TICK: I think she lost her cubs. They won\'t have gone far. Three little ones, somewhere in this wood.'],'q.cub'],
 ['!q.cub2',['({#cub} of 3 cubs are home. The fox watches the trees.)']],['',['(The cubs are asleep in a heap. The fox blinks slowly at you.)']]]},
volta:{n:'Professor Volta',look:['#f0c8a0','#ffffff','spiky','#5a4a9a','glasses'],talk:[
 ['bell.4',['Zero strikes today! ZERO! I nearly went outside!']],
 ['',['You sailed through THAT? Marvellous! Did it tingle?','The temple runs on conduits. Someone bolted an engine onto the bell to keep it silent. It has four pylons. Overload them all and it should pop open like a tin.']]]},
bolt:{n:'B.O.L.T.',look:['#9aa6b8','#6a7688','robot','#b8863a','robot'],talk:[
 ['cog>=3 !q.cog2',['COGS: THREE. FEELINGS: SEVERAL. INSTALLING...','OH. OH, COLOURS. I FORGOT ABOUT COLOURS. THANK YOU, SMALL COURIER.'],'q.cog2',{give:['h','ore','coat:8']}],
 ['!q.cog',['GREETINGS. I AM BOLT. I AM MISSING THREE COGS. ONE WAS FOR WALKING. ONE WAS FOR DANCING. ONE WAS FOR KNOWING WHERE COGS ARE.'],'q.cog'],
 ['!q.cog2',['COGS FOUND: {#cog}. COGS NEEDED: 3. PATIENCE: MODERATE.']],['',['I AM DANCING. IT IS VERY SMALL. LOOK CLOSELY.']]]},
morel:{n:'Morel',look:['#e6b48c','#c05a8a','curly','#d8d0b8',''],talk:[
 ['!q.cap',['Welcome! I live in a mushroom, I sleep on a mushroom, and I would like to eat a mushroom, but I sprained my ankle.','Five glowcaps, please. They light up when it gets dark. You will know them by the glow.'],'q.cap'],
 ['q.cap cap>=5 !q.cap2',['Soup time! You take the first bowl. How do you feel? Taller? You look taller.'],'q.cap2',{give:['h','m']}],
 ['q.cap !q.cap2',['{#cap} of 5 glowcaps. The brown ones are fine. The ones with faces, leave alone.']],['',['There is always more soup. That is the trouble with soup.']]]},
vex:{n:'Captain Vex',look:['#c98f63','#a02838','long','#2c2a40','hat'],talk:[
 ['!m.ship',['How did you get here without a ship?']],
 ['!vex.1',['Well, well. A courier with a brand new boat. I am Vex, terror of the west wind, the east wind and most of the breezes.','I challenge you to a duel. Ship against ship. Beat the Magpie and my crew sails under YOUR nose, politely. Lose and... honestly, I hadn\'t planned that far.'],0,{ask:['Duel Captain Vex?','To the ships!','Not today',{duel:1}]}],
 ['vex.1 !vex.2',['Ha! HA! You put a hole in my favourite hole! Nobody has beaten me since my mother.','Fly my colours. My lot will leave you alone. And take this. It fell off your ship and I was going to keep it, but I respect you now.'],'vex.2',{give:['i.flag','h','c200']}],
 ['m.end',['They say you talked the clockmaker down. Talked! With words! I must try it.']],['',['Sail well, courier. If you see my mother, you saw nothing.']]]},
patch:{n:'Patch',look:['#8a5a3c','#d8b040','short','#6a4a7a','hat'],talk:[['camp.reef',['You cleared the hushlings off the beach! They kept stealing our stolen things.']],['',['Hushlings have taken over the west beach. They have the captain\'s old anchor. She pretends not to care.']]]},
pippa:{n:'Pippa',look:['#f0c8a0','#c8562e','curly','#b03a4a',''],talk:[
 ['i.letter3 !post.3',['A letter! It\'s from my aunt. It just says "HAVE YOU EATEN". Bless her.'],'post.3'],
 ['mend.tree !q.tree2',['The Queen\'s Tree! It\'s in blossom! It has been dead since before I was born!','It dropped one apple. A gold one. It rolled right up to your side of the fence. I think that\'s that.'],'q.tree2',{give:['i.golden','heart']}],
 ['!q.tree',['The big tree in the middle, behind the brambles? It was the first apple tree in the sky. It died the day the clock stopped the first time.','If only you could turn it back. Ha. Listen to me.'],'q.tree'],
 ['!q.tree2',['The old tree is just north of here. I still water it. Silly, isn\'t it.']],['',['Take an apple. Take two. Look at them all!']]]},
jonah:{n:'Jonah',look:['#d8a47c','#8f9db5','beard','#3a5a7a',''],talk:[
 ['whale.1 !q.whale2',['She heard you. After all these years. Did you see her? Bigger than the island!','She left a wind behind your sails. You will feel it.'],'q.whale2',{give:['m','m','c100']}],
 ['i.logbook !q.whale2',['That\'s the song sheet! It says: LOW, MIDDLE, HIGH, MIDDLE. The bones up there, strike them left to right for low to high. Go on. I\'ll wait. I\'m good at it.'],'q.whale'],
 ['',['These bones belong to the first whale. Her daughter still flies up there somewhere. If you play the right song on the three ribs, she\'ll come. I lost the song sheet. It is on the west side, behind a lot of thorns.'],'q.whale']]},
ilse:{n:'Ilse the Glassblower',look:['#e8c8b8','#7ac0d8','short','#3f7fa8',''],talk:[
 ['mend.lens !i.glass',['You... un-broke it. You know that is not how anything works? I went to school for this!','One stormglass. I made it while you were blinking. Hang it on the bow, and don\'t let the lightning see you laugh.'],'i.glass'],
 ['m.glass',['A stormglass? I\'d love to. But my great lens fell and smashed, right there, and without it I can\'t melt a teaspoon.','I kept all the pieces. I don\'t know why. You can\'t un-break a thing.']],
 ['',['Mind the glass. And the other glass. And the lake, it\'s mostly glass.']]]},
wade:{n:'Wade',look:['#b87a50','#4a3a2a','hat','#5a8a5a','hat'],talk:[
 ['i.fish !q.fish2',['OLD GRUMBLE. You caught him! And you put him BACK? ...Yes. Yes, that\'s right. That\'s what I would have done. After the photo.'],'q.fish2',{give:['h','c150']}],
 ['',['Fish swim in clouds, clouds sit on lakes. It\'s basic. Try my rod, it\'s right there by the water. There\'s a big one in there called Old Grumble. He\'s bitten me twice, and I\'ve never once been in.'],'q.fish']]},
vega:{n:'Vega',look:['#5a3a2a','#e8e4ee','long','#2a2a5a','glasses'],talk:[
 ['obs.on !q.obs2',['It moves! The dome moves! Look, look, there are the chimes, all of them, like tiny stars! I will mark them on your chart.'],'q.obs2',{give:['m','c60']}],
 ['p.spark',['You have lightning in your HANDS? Three conduits, two up top and one down here. Wake them together and the great telescope will turn!'],'q.obs'],
 ['',['This telescope can see every hidden chime in the sky. It needs lightning to run. I\'ve been shuffling around in thick socks but it\'s not enough.'],'q.obs']]},
cara:{n:'Cara of the Caravan',look:['#c98f63','#2c2030','long','#c8803a','hat'],talk:[
 ['rel>=3 !q.rel2',['The sun plate, the moon cup and the... what is that? A spoon? A SACRED spoon. We\'re rich. Well, you are.'],'q.rel2',{give:['h','c250']}],
 ['',['A sandstorm dropped boulders on our whole caravan. Three relics under three piles! You would need a storm of your own to shift them.','Found so far: {#rel} of 3.'],'q.rel']]},
wick:{n:'Wick the Keeper',look:['#e6b48c','#ffffff','beard','#2f4a6a','hat'],talk:[
 ['i.letter2 !post.2',['Post! For me! It\'s a bill. It\'s a bill from nineteen years ago. I\'m so happy.'],'post.2'],
 ['lamp.on !q.lamp2',['Look at her shine! Ships will be able to find the edge now, and turn around, which is what edges are for.'],'q.lamp2',{give:['h','m']}],
 ['',['Three torches light the lamp: two beside the tower and one in front. My matches are wet. They\'ve been wet for years. It\'s a wet sort of place.'],'q.lamp']]},
snowman:{n:'A Snowman',look:['#ffffff','#ffffff','bald','#ffffff','snow'],talk:[
 ['carrot !q.snow2',['(You give the snowman his nose. He looks delighted. He looked delighted before, but now it\'s more pointed.)','(There is something frozen in his tummy. He seems to want you to have it.)'],'q.snow2',{give:['h','coat:6']}],
 ['',['(A snowman. He has two eyes, a lovely smile, and no nose.)'],'q.snow']]},
brann:{n:'Brann the Smith',look:['#7a4a30','#2c2030','beard','#4a4a58',''],talk:[
 ['i.letter1 !post.1',['From Mum. She says my hammering is lovely, but could I do it a bit later in the morning.'],'post.1'],
 ['ore.>=6 !forge.2',['Six star ores. Do you know what this is? This is the good stuff. Give me a moment. Give me a LOUD moment.','Skysteel. My great-grandmother made one of these. Now so have I. Don\'t you dare use it to open tins.'],'forge.2',{give:['w:skysteel']}],
 ['ore.>=3 !forge.1',['Three star ores! That is enough to put a proper edge on everything you own.'],'forge.1',{give:['edge']}],
 ['',['Bring me star ore. It fell with the first islands, so look in old chests and hushling camps. Three will sharpen your blades. Six and I will make you a legend.','You have found {#ore.} so far.'],'q.ore']]},
ghost:{n:'The Quiet Captain',look:['#bfe0f0','#e0f4ff','beard','#7fb0d0','ghost'],talk:[
 ['i.locket !q.ghost2',['...Biscuit. That\'s Biscuit. That\'s my dog.','I went back for him, you know. When the Long Gale hit. Everyone said leave it. You don\'t leave a dog.','Thank you. I think I can hear him barking. I\'ll go and see what he wants.'],'q.ghost2',{give:['h','ch:lucky2','heart']}],
 ['',['I had a locket. Small. Silver. I lost it when the whale took my ship down in the west. I can\'t rest without it. I have tried. I have counted so many sheep.'],'q.ghost']]}
};
/* ---------- main story and side quests ---------- step: [text, done when, place [island, dx, dy]] */
const QST=[
{id:'main',main:1,n:'The Silent Bells',when:'',st:[
 ['Talk to Gran Isolde outside the house','m.wake',['haven',-8,2]],['Find what woke up in the Hollow, north-west','p.stop',['haven',-15,-8]],['Take the lift-stone from the Hollow','i.lift',['haven',-15,-8]],['Show Tick to Gran','m.tick',['haven',-8,2]],
 ['Get a sail from Odette: she needs 4 cloudcotton','i.sail',['haven',7,-3]],['Win the mast back from the hushlings in the north','i.mast',['haven',0,-16]],['Bring all the parts to Bram','m.ship',['haven',11,8]],
 ['Sail north to Crosswind Market and find Quill','m.quill',['market',0,-9]],['Sail south-east to Cinderhold and meet Chief Soot','m.soot',['ember',-6,14]],['Wake the Bell of Flame in Cinder Temple','bell.1',['ember',0,-14]],
 ['Wake the Bell of Frost on Frostholm','bell.2',['frost',0,-15]],['Wake the Bell of Wind in Galewood','bell.3',['gale',-2,-15]],['Ask Quill about the name Tick said in their sleep','m.hour',['market',0,-9]],
 ['Search the Hourglass, north of the market','m.memory',['hour',0,-8]],['Tell Quill what you learned','m.glass',['market',0,-9]],['Get a stormglass from Ilse on Glasswater. Mend her lens with Rewind','i.glass',['glass',0,8]],
 ['Sail through the thunder and wake the Bell of Storm','bell.4',['storm',0,-13]],['Hear what Quill found','m.tower',['market',0,-9]],['Climb the Stopped Tower','m.end',['clock',0,-5]]],r:'The sky, mostly'},
{id:'hen',n:'Four Angry Hens',when:'q.hen',st:[['Catch Pell\'s hens around Haven ({#hen}/4)','hen>=4',['haven',0,0]],['Go back to Pell','q.hen2',['haven',-4,-6]]],r:'Heart shard, 40 coins'},
{id:'chime',n:'The Lost Chimes',when:'q.chime',st:[['Find hidden chimes ({#ch.}/33) and visit Hob at 5, 10, 16, 24 and 33','hob.5',['market',9,-4]]],r:'Lots, bit by bit'},
{id:'map',n:'Blank Paper',when:'q.map',st:[['Visit 8 named islands ({#v.}/8)','v.>=8',null],['Tell Tamsin','map.1',['market',-10,5]],['Visit all 20 named islands ({#v.}/20)','v.>=20',null],['Show Tamsin the full map','map.2',['market',-10,5]]],r:'Heart shard, then a new coat'},
{id:'bty',n:'Oda\'s Most Wanted',when:'q.bty',st:[['Beat the old golem on Cinderhold','bty.1',['ember',15,-13]],['Beat the old golem on Frostholm','bty.2',['frost',-13,-15]],['Beat the Hushling King in Galewood','bty.3',['gale',18,5]],['Beat Captain Rustplate on Stormspire Rise','bty.4',['storm',-14,-12]],['Collect the last reward from Oda','bt.4',['market',9,5]]],r:'Heart shards and coins'},
{id:'post',n:'Better Late',when:'q.post',st:[['Bring a letter to Brann on Anvil Rock','post.1',['anvil',0,-3]],['Bring a letter to Wick at Lastlight','post.2',['lamp',0,-3]],['Bring a letter to Pippa at the Orchard','post.3',['orchard',-5,6]],['Tell Dot at the market','q.post2',['market',0,11]]],r:'Heart shard, 100 coins'},
{id:'heat',n:'Cold Oven, Hot Island',when:'q.heat',st:[['Find the heatstone west of the path on Cinderhold','i.heat',['ember',-7,-6]],['Take it to Kiln','q.heat2',['ember',9,17]]],r:'Heart shard and warm bread'},
{id:'kid',n:'Mitt\'s Secret Fort',when:'race.1',st:[['Look for Mitt behind the temple on Frostholm','kid.1',['frost',11,-20]],['Tell Sledge she is safe','q.kid',['frost',-12,15]]],r:'Magic shard, 80 coins'},
{id:'cub',n:'Three Empty Beds',when:'q.cub',st:[['Find the fox cubs in Galewood ({#cub}/3)','cub>=3',['gale',0,0]],['Bring them home','q.cub2',['gale',-17,6]]],r:'Heart shard, magic shard'},
{id:'cog',n:'Some Assembly Required',when:'q.cog',st:[['Find BOLT\'s cogs on Stormspire Rise ({#cog}/3)','cog>=3',['storm',0,0]],['Give BOLT the cogs','q.cog2',['storm',13,12]]],r:'Heart shard, star ore, a coat'},
{id:'cap',n:'Soup Season',when:'q.cap',st:[['Pick glowcaps on Puffcap Isle ({#cap}/5)','cap>=5',['puff',0,0]],['Bring them to Morel','q.cap2',['puff',0,5]]],r:'Heart shard, magic shard'},
{id:'tree',n:'The Queen\'s Tree',when:'q.tree',st:[['Bring the dead tree back. Something that turns time would help','mend.tree',['orchard',0,-4]],['Talk to Pippa','q.tree2',['orchard',-5,6]]],r:'A whole heart'},
{id:'whale',n:'Low, Middle, High',when:'q.whale',st:[['Find the song sheet on the west side of Whalefall','i.logbook',['whale',-8,-1]],['Strike the ribs: low, middle, high, middle','whale.1',['whale',0,-4]],['Talk to Jonah','q.whale2',['whale',-3,6]]],r:'Whale wind for your ship'},
{id:'fish',n:'Old Grumble',when:'q.fish',st:[['Fish at Glasswater until Old Grumble bites','i.fish',['glass',-9,3]],['Brag to Wade','q.fish2',['glass',-9,3]]],r:'Heart shard, 150 coins'},
{id:'obs',n:'Thick Socks',when:'q.obs',st:[['Wake three conduits at the Old Observatory at once','obs.on',['obs',0,-3]],['Talk to Vega','q.obs2',['obs',0,-3]]],r:'Chimes shown on your map'},
{id:'rel',n:'Buried Caravan',when:'q.rel',st:[['Blow the boulders off three relics on Dune Drift ({#rel}/3)','rel>=3',['dune',0,0]],['Bring them to Cara','q.rel2',['dune',0,7]]],r:'Heart shard, 250 coins'},
{id:'lamp',n:'Wet Matches',when:'q.lamp',st:[['Light the three torches at Lastlight','lamp.on',['lamp',0,-3]],['Talk to Wick','q.lamp2',['lamp',0,-3]]],r:'Heart shard, magic shard'},
{id:'snow',n:'A Nose for Someone',when:'q.snow',st:[['Find a nose on Pine Crumb','carrot',['pine',5,5]],['Give it to the snowman','q.snow2',['pine',0,3]]],r:'Heart shard, a coat'},
{id:'ore',n:'Fallen Stars',when:'q.ore',st:[['Find 3 star ores in chests and camps ({#ore.}/3)','ore.>=3',null],['Take them to Brann','forge.1',['anvil',0,-3]],['Find 6 star ores ({#ore.}/6)','ore.>=6',null],['Take them to Brann','forge.2',['anvil',0,-3]]],r:'Sharper blades, then Skysteel'},
{id:'ghost',n:'Biscuit',when:'q.ghost',st:[['Find the captain\'s locket on Whalefall, in the west','i.locket',['whale',6,4]],['Bring it back to Quiet Isle','q.ghost2',['quiet',0,-3]]],r:'A whole heart'},
{id:'vex',n:'Terror of Most Breezes',when:'vex.1',st:[['Tell Captain Vex who won','vex.2',['gallows',0,-5]]],r:'Pirate peace, 200 coins'},
{id:'trial',n:'The Eight Trials',when:'orb>=1',st:[['Complete the time trials hidden on the islands ({#orb.}/8)','orb.>=8',null]],r:'A heart or more magic each time'}
];
const SCENE={
tick:['A thin gold clock-hand is stuck in the stone. It twitches.','???: Oh! Oh, thank goodness. I have been saying "hello" for eleven days.','???: I\'m Tick! I tell time. Or I did. It stopped listening.','TICK: Take my hand. Well. I\'m ALL hand. You know what I mean.'],
memory:['The echo fades. In the glass, a room appears: a tall man at a workbench, and a small girl standing on a stool.','GIRL: Papa, what if it stops?','OSSIAN: Then I will hold it still for you, Maren. For as long as you like.','The picture jumps. An island breaks in half. The girl is falling. The man reaches for the great clock and grabs its hand.','Everything stops.','TICK: ...That\'s me. That\'s my voice. {n}, I\'m not a clock-hand. I\'m the last second before she fell.','TICK: He stopped the whole sky so that second would never end.'],
rest:['There is a small bed here, neatly made. A row of wooden birds. Dust on everything but the birds.','TICK: He comes in here. Every day. He winds up the birds.','TICK: When we get up there... don\'t be too angry with him. Okay?','(You feel rested. If you fall, you will wake up here.)'],
pre:['OSSIAN: Stop there, courier. Not one more step. Not one more second.','OSSIAN: Do you hear that? Nothing. Nothing falls. Nothing breaks. I made it safe.','TICK: The islands are sinking, Papa.','OSSIAN: ...No. No, you are a trick. She is right here. She is right HERE, and nothing is allowed to move!'],
end:['The old man drops the great brass hand. It does not hit the floor. Nothing does.','OSSIAN: If I let it start again... she falls.','TICK: I know. I was there. I am there.','TICK: Papa, you have been holding one second for so long that you forgot the rest. The stool. The birds. The song about the turnip.','TICK: You\'re allowed to keep those. You just have to let this one go.','OSSIAN: ...Will it hurt?','TICK: Only the normal amount.','He takes your hand, and Tick\'s. Together you push the great clock forward.','One second.','Two.'],
end2:['Far below, four bells ring at once. Every island in the sky lifts, just a little, like someone breathing in.','And a small, bright thing goes past the window. Not falling. It has wings. It is made of clockwork, and it is laughing.','TICK: I can\'t stay a second, {n}. I AM a second. But I\'m a good one, aren\'t I?','TICK: Go on. It\'s your turn. Go and see what happens next.']};
const HINTS={'p.stop':'Beat the slimes in the second room and the way up opens.','i.lift':'In the Hollow, take the east door in the second room. Hit the lever, then use Stillness so the blades and the gate freeze, and run.','i.mast':'Beat every hushling in the camp and the chest appears. Dash through their lunge.','bell.1':'Torches open gates. Brambles and ice both burn. When Cindermaw opens its mouth wide, throw a fireball in.','bell.2':'Frost makes a path over water, but it melts! Blocks can cross ice too. Stand so Hoarhorn charges into a wall, then hit him.','bell.3':'Once you have Gale your dash leaps over gaps. Blow Velwing out of the air with it.','m.memory':'Two plates, one of you. Stand on a plate, use Rewind, then run to the other. Your echo will take the first.','bell.4':'Storm must wake all conduits before the first one goes dark. Stillness stops them going dark!','m.end':'When Ossian winds himself back, use Rewind to undo it. When the clock hands sweep, use Stillness.','i.glass':'Stand near the broken lens by Ilse\'s house and use Rewind.'};
