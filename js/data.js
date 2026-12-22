'use strict';
/* ---------- tiles ---------- */
const SKY=0,GRASS=1,PATH=2,SAND=3,SNOW=4,ASH=5,STONE=6,WATER=7,LAVA=8,WALL=9,WOOD=10,PIT=11,FOREST=12,VIO=13,CLIFF=14,ICE=15,COOL=16,PUFF=17;
const WALK=[0,1,1,1,1,1,1,0,0,0,1,0,1,1,0,1,1,1];
const TS=16;
/* ---------- powers, gear, items ---------- */
const POW=['stop','flame','frost','gale','spark','rewind'];
const PINFO={stop:['Stillness','#ffd76b',30,'Time freezes for foes, blades and gates for five seconds. Guardians only slow down. Magic refills once it ends.'],flame:['Flame','#ff7a3c',10,'A rolling fireball. Lights torches, burns brambles, melts ice.'],frost:['Frost','#7fdcff',10,'An icy ray. Freezes foes, and turns water or lava into a path for a while.'],gale:['Gale','#8ff0b0',12,'A wall of wind. Shoves foes, blocks and boulders, spins windmills. Your dash also leaps over gaps.'],spark:['Storm','#c79bff',14,'Lightning that jumps from foe to foe and wakes conduits.'],rewind:['Rewind','#ff9ad5',32,'Mends broken things, turns shots around, takes back recent damage and leaves an echo that repeats your last steps.']};
const WEAP={courier:['Courier\'s Blade',2,22,.30,'#d8dfea','Light, honest, a bit nicked.'],spear:['Icicle Spear',2,32,.36,'#9be8ff','Long reach. Chills what it hits.','frost'],saber:['Cinder Saber',3,22,.28,'#ff9a4c','Quick and hot. Sets foes alight.','flame'],anchor:['Gallows Anchor',6,25,.58,'#8f9db5','Slow and heavy. Sends foes flying.'],skysteel:['Skysteel Sword',5,25,.29,'#a9f0ff','Forged from fallen star ore.'],dawn:['Dawnhand',7,28,.29,'#ffe28a','The minute hand of the great clock.','spark']};
const CHARM={ember:['Ember Heart','Fire hits twice as hard.'],feather:['Feather Pin','Dash again sooner, and run faster.'],storm:['Storm Bead','Magic refills faster.'],magnet:['Lodestone','Coins and hearts fly to you.'],thorn:['Bramble Ring','Foes that touch you get hurt.'],lucky:['Lucky Button','Foes drop twice the coins.'],moss:['Moss Locket','Slowly heals you out of danger.'],clock:['Pocket Clock','A last-moment dodge slows time for longer.']};
const ITEM={'i.lift':['Lift-stone','It hums, and weighs less than nothing.'],'i.sail':['Cloudcotton Sail','Woven by Odette.'],'i.mast':['Whitewood Mast','The hushlings had been using it as a slide.'],'i.map':['Sky Chart','Quill\'s map of every known island.'],'i.glass':['Stormglass','Keep it on the bow and the thunder looks the other way.'],'i.locket':['Tarnished Locket','A tiny portrait of a tiny dog.'],'i.heat':['Heatstone','Warm as fresh bread.'],'i.golden':['Golden Apple','It tastes like last summer.'],'i.flag':['Vex\'s Colours','Pirates now wave at you. Mostly nicely.'],'i.logbook':['Whale Song Sheet','Low, middle, high, middle... wait, no: read it again.'],'i.letter1':['Letter for Anvil Rock','Smells of soot.'],'i.letter2':['Letter for Lastlight','Smells of lamp oil.'],'i.letter3':['Letter for the Orchard','Smells of apples.'],'i.fish':['Old Grumble','The biggest cloudfish anyone has let go of.']};
/* ---------- islands ----------
   stamps: [dx, dy, rows, details]. Rows use the same letters as the temples, plus: W house, N person, w waystone, Z temple door, Q trial door, g campfire,
   , path   % flowers   * nothing to walk through, space = leave the island as it is */
const ISL=[
{id:'haven',name:'Haven',sub:'Where the wind rests',x:172,y:250,r:25,g:GRASS,mus:0,e:'slime',E:'slime',ponds:.2,st:[
 [-8,2,['.W...','.....','...N.'],{N:['gran']}],
 [7,-3,['.W...','.....','.N...'],{N:['odette'],hs:2}],
 [11,8,['..W..','.....','..N..','.....'],{N:['bram'],hs:1}],
 [-1,4,['...','.w.','...']],
 [-14,10,['######','#hhC.#','#....,','######'],{C:['c20']}],
 [-15,-8,['#####','#...#','#.Z.#','##,##'],{Z:'d0'}],
 [0,-16,['##...##','#..e..#','.e.H.e.','#..e..#','##...##'],{camp:'camp.grove',H:'i.mast',en:['slime','hush','hush','hush']}],
 [15,-10,['#####','#.C.#','#...#','##b##'],{C:['h']}],
 [17,1,['#####','#.Q.#','##b##'],{Q:'s7'}],
 [-4,-6,['.....','.%N%.','.....'],{N:['pell']}],
 [4,14,['....','.N..','....'],{N:['fitch']}]],
 sc:[['hen','hen.1',-18,3],['hen','hen.2',10,-12],['hen','hen.3',-6,15],['hen','hen.4',19,7],['cotton','cot.1',2,-9],['cotton','cot.2',12,-7],['cotton','cot.3',-11,-3],['cotton','cot.4',-9,12],['chime','ch.1',-20,-4],['chime','ch.2',7,18]]},
{id:'market',name:'Crosswind Market',sub:'If it floats, it is for sale',x:176,y:172,r:19,g:PATH,mus:1,e:'slime',E:'hush',town:1,st:[
 [0,-9,['..W..','.....','..N..'],{N:['quill'],hs:3}],
 [-9,-4,['..W..','.....','..N..'],{N:['marrow'],hs:1}],
 [9,-4,['..W..','.....','..N..'],{N:['hob'],hs:2}],
 [-10,5,['..W..','.....','..N..'],{N:['tamsin'],hs:0}],
 [9,5,['..W..','.....','..N..'],{N:['bounty'],hs:3}],
 [0,1,['.....','..w..','.....']],
 [0,11,['.....','.N.N.','.....'],{N:['dot','ferro']}],
 [14,-11,['####','#C.b','####'],{C:['ore']}]],
 sc:[['chime','ch.3',-14,-9],['chime','ch.4',15,2],['cat','cat.1',5,-12]]},
{id:'ember',name:'Cinderhold',sub:'Mind the floor',x:272,y:240,r:28,g:ASH,mus:3,e:'emberling',E:'beetle',lava:1,ponds:.34,st:[
 [-6,14,['.W..W.','......','..N...','......'],{N:['soot'],hs:4}],
 [4,14,['...','.w.','...']],
 [9,17,['.W..','....','.N..'],{N:['kiln'],hs:4}],
 [0,-14,['#######','#..Z..#','#.....#','###G###'],{Z:'d1',gate:'m.soot'}],
 [-15,2,['.....','.e.e.','..H..','.e.e.','.....'],{camp:'camp.ember',H:'ore'}],
 [16,-3,['######','#C...i','######'],{C:['w:saber']}],
 [-16,-10,['#####','#.Q.#','##b##'],{Q:'s2'}],
 [14,8,['^^^^^^','^^..^^','^^.C^^','^^^^^^'],{C:['h']}],
 [15,-13,['#####','##M##','#...#','.....'],{en:['golem'],camp:'bty.1'}]],
 sc:[['chime','ch.5',-22,6],['chime','ch.6',20,14],['heat','i.heat',-7,-6],['chime','ch.7',5,-20]]},
{id:'frost',name:'Frostholm',sub:'Bring a second coat',x:92,y:92,r:28,g:SNOW,mus:2,e:'frostling',E:'wispf',ponds:.3,st:[
 [3,15,['.W..W.','......','...N..','......'],{N:['rime'],hs:5}],
 [-6,14,['...','.w.','...']],
 [-12,15,['.N.'],{N:['sledge']}],
 [0,-15,['#######','#..Z..#','#.....#','###i###'],{Z:'d2'}],
 [15,2,['.....','.e.e.','..H..','.E.e.','.....'],{camp:'camp.frost',H:'ore'}],
 [-17,-3,['~~~~~~~','~~~~~~~','~~.Q.~~','~~...~~','~~~~~~~','~~~~~~~'],{Q:'s3'}],
 [15,-11,['#####','#.C.#','##i##'],{C:['h']}],
 [-13,-15,['.....','..M..','.....'],{en:['golem'],camp:'bty.2'}],
 [-15,6,['~~~~~','~.C.~','~~~~~'],{C:['ore']}]],
 sc:[['chime','ch.8',-22,1],['chime','ch.9',18,-17],['kid','kid.1',11,-20],['chime','ch.10',20,9]]},
{id:'gale',name:'Galewood',sub:'The trees lean in to listen',x:72,y:222,r:28,g:FOREST,mus:9,e:'thorn',E:'hush',trees:.3,ponds:.22,st:[
 [10,13,['.W..W.','......','..N...','......'],{N:['fennel'],hs:0}],
 [2,14,['...','.w.','...']],
 [-2,-15,['#######','#..Z..#','#.....#','###b###'],{Z:'d3'}],
 [15,-2,['.....','.E.E.','..H..','.e.e.','.....'],{camp:'camp.gale',H:'h'}],
 [-17,6,['.....','.%N%.','.....'],{N:['bramblewit']}],
 [-16,-8,['#######','#__Q__#','#__.__#','#_____#','#_____#','.......'],{Q:'s4'}],
 [13,-13,['####','#C.O','####'],{C:['ch:moss']}],
 [-8,16,['####','#C.O','####'],{C:['ore']}],
 [18,5,['.....','..M..','.....'],{en:['hushking'],camp:'bty.3'}]],
 sc:[['chime','ch.11',-22,-2],['chime','ch.12',8,-20],['cub','cub.1',-10,-18],['chime','ch.13',20,-9],['cub','cub.2',21,1],['cub','cub.3',-20,12]]},
{id:'storm',name:'Stormspire Rise',sub:'Count the seconds',x:280,y:92,r:27,g:VIO,mus:5,e:'sparkler',E:'knight',ponds:.15,st:[
 [-3,14,['.W..W.','......','..N...','......'],{N:['volta'],hs:3}],
 [6,14,['...','.w.','...']],
 [0,-13,['#######','#..Z..#','#.....#','###.###'],{Z:'d5'}],
 [-15,0,['.....','.e.E.','..H..','.E.e.','.....'],{camp:'camp.storm',H:'ore'}],
 [16,2,['#####','#.Q.#','##c##'],{Q:'s5'}],
 [14,-10,['#######','##C___.','#######'],{C:['h']}],
 [-14,-12,['.....','..M..','.....'],{en:['knightb'],camp:'bty.4'}],
 [13,12,['....','.Nc.','....'],{N:['bolt']}]],
 sc:[['chime','ch.14',-20,8],['chime','ch.15',19,-5],['cog','cog.1',-19,-6],['cog','cog.2',18,9],['cog','cog.3',5,-20]]},
{id:'hour',name:'The Hourglass',sub:'Sand that falls up',x:178,y:82,r:16,g:SAND,mus:8,e:'beetle',E:'knight',ponds:.05,st:[
 [0,-8,['#######','#..Z..#','#.....#','###G###'],{Z:'d4',gate:'m.hour'}],
 [0,8,['...','.w.','...']],
 [-8,2,['#####','#.C.#','##b##'],{C:['c100']}],
 [8,3,['.....','.e.e.','.....']]],sc:[['chime','ch.16',10,-6]]},
{id:'clock',name:'The Stopped Tower',sub:'It is always almost midnight',x:180,y:28,r:14,g:STONE,mus:10,e:'knight',E:'knight',st:[
 [0,-5,['#######','#..Z..#','#.....#','###.###'],{Z:'d6'}],
 [0,6,['...','.w.','...']],
 [-6,1,['...','.e.','...']],[6,1,['...','.e.','...']]],sc:[['chime','ch.17',9,-3]]},
{id:'puff',name:'Puffcap Isle',sub:'Do not lick anything',x:122,y:278,r:12,g:PUFF,mus:7,e:'slime',E:'thorn',trees:.2,st:[
 [0,5,['..W..','.....','..N..'],{N:['morel'],hs:6}],
 [-5,-4,['.....','.e.e.','.....']],
 [6,-3,['####','#C.b','####'],{C:['ch:magnet']}]],
 sc:[['cap','cap.1',-8,1],['cap','cap.2',3,-8],['cap','cap.3',8,3],['cap','cap.4',-5,-9],['cap','cap.5',-3,2],['chime','ch.18',9,-1]]},
{id:'gallows',name:'Gallows Reef',sub:'Pirates. Obviously.',x:334,y:166,r:14,g:SAND,mus:11,e:'hush',E:'archer',st:[
 [0,-5,['.W...W.','.......','...N...','.......'],{N:['vex'],hs:7}],
 [-7,4,['.....','.e.E.','..H..','.E.e.','.....'],{camp:'camp.reef',H:'w:anchor'}],
 [6,5,['.....','.CgC.','.....'],{C:['c50','tr']}],
 [0,7,['.N.'],{N:['patch']}]],sc:[['chime','ch.19',-10,-6]]},
{id:'orchard',name:'The Queen\'s Orchard',sub:'No queen. Good apples.',x:222,y:292,r:13,g:GRASS,mus:0,e:'slime',E:'thorn',trees:.12,st:[
 [0,-4,['#bbbbb#','b.....b','b..y..b','b.....b','#bbbbb#'],{y:['mend.tree']}],
 [-5,6,['..W..','.....','..N..'],{N:['pippa'],hs:2}],
 [7,3,['.....','.e.e.','.....']]],sc:[['chime','ch.20',9,-5]]},
{id:'whale',name:'Whalefall',sub:'Something big slept here',x:30,y:148,r:14,g:SAND,mus:8,e:'beetle',E:'wispf',st:[
 [0,-4,['.........','.1..2..3.','.........'],{song:'whale'}],
 [-3,6,['..N..'],{N:['jonah']}],
 [6,4,['####','#C.O','####'],{C:['i.locket']}],
 [-8,-1,['####','#C.b','####'],{C:['i.logbook']}]],sc:[['chime','ch.21',-9,4]]},
{id:'glass',name:'Glasswater',sub:'A lake that forgot to fall',x:126,y:160,r:13,g:GRASS,mus:6,e:'slime',E:'frostling',lake:1,st:[
 [0,8,['..W..','.....','.N.y.'],{N:['ilse'],y:['mend.lens'],hs:5}],
 [-9,3,['.....','.NF..'],{N:['wade']}],
 [0,-1,['~~~~~','~.C.~','~~~~~'],{C:['ch:clock']}]],sc:[['chime','ch.22',8,-7]]},
{id:'obs',name:'Old Observatory',sub:'Mostly telescopes',x:238,y:140,r:12,g:STONE,mus:8,e:'beetle',E:'sparkler',st:[
 [0,-3,['c.....c','.......','...N...','.......','...c...'],{N:['vega'],sol:'c',sf:'obs.on'}],
 [-7,4,['####','#C.b','####'],{C:['ore']}],
 [6,5,['.e.']]],sc:[['chime','ch.23',8,1]]},
{id:'dune',name:'Dune Drift',sub:'Sand gets everywhere, including up',x:322,y:300,r:15,g:SAND,mus:3,e:'beetle',E:'emberling',st:[
 [0,7,['..N..'],{N:['cara']}],
 [-8,-3,['.O.','OCO','.O.'],{C:['rel.1']}],[1,-9,['.O.','OCO','.O.'],{C:['rel.2']}],[9,0,['.O.','OCO','.O.'],{C:['rel.3']}],
 [-7,5,['#####','#.Q.#','##O##'],{Q:'s6'}],
 [2,0,['.....','.e.E.','.....']]],sc:[['chime','ch.24',11,-6]]},
{id:'lamp',name:'Lastlight',sub:'Edge of the map, turn back',x:34,y:296,r:11,g:GRASS,mus:6,e:'slime',E:'hush',st:[
 [0,-3,['t..W..t','.......','...N...','.......','...t...'],{N:['wick'],hs:8,sol:'t',sf:'lamp.on'}],
 [5,4,['####','#C.i','####'],{C:['ore']}]],sc:[['chime','ch.25',-7,3]]},
{id:'pine',name:'Pine Crumb',sub:'Population: one snowman',x:42,y:44,r:11,g:SNOW,mus:2,e:'frostling',E:'wispf',trees:.22,st:[
 [0,3,['..N..'],{N:['snowman']}],
 [-4,-4,['.....','.e.e.','..H..','.e.e.','.....'],{camp:'camp.pine',H:'h'}]],sc:[['chime','ch.26',7,-4],['carrot','carrot',5,5]]},
{id:'anvil',name:'Anvil Rock',sub:'You can hear it from here',x:230,y:202,r:11,g:ASH,mus:3,e:'emberling',E:'beetle',st:[
 [0,-3,['..W..','.....','..N..'],{N:['brann'],hs:4}],
 [6,3,['####','#C.b','####'],{C:['c80']}]],sc:[['chime','ch.27',-7,2]]},
{id:'quiet',name:'Quiet Isle',sub:'Speak softly',x:324,y:40,r:12,g:VIO,mus:8,e:'wispf',E:'knight',st:[
 [0,-3,['.x.x.x.','.......','.x.N.x.','.......'],{N:['ghost']}],
 [6,4,['.....','.e.E.','.....']],
 [-6,4,['#####','#.Q.#','##i##'],{Q:'s8'}]],sc:[['chime','ch.28',-8,-3]]},
{id:'twins',name:'The Twin Crumbs',sub:'Closer than they look',x:128,y:214,r:9,g:GRASS,mus:0,e:'slime',E:'slime',st:[
 [-3,-1,['#####','#.Q.#','##.##'],{Q:'s1'}],[4,2,['.e.']]],sc:[['chime','ch.29',5,-3]]},
{id:'cr1',x:208,y:224,r:5,g:GRASS,crumb:1,st:[[0,0,['.C.'],{C:['c40']}]],sc:[]},
{id:'cr2',x:146,y:128,r:5,g:SNOW,crumb:1,st:[],sc:[['chime','ch.30',1,-1]]},
{id:'cr3',x:300,y:200,r:5,g:SAND,crumb:1,st:[[0,0,['.C.'],{C:['tb']}]],sc:[]},
{id:'cr4',x:100,y:262,r:5,g:FOREST,crumb:1,st:[],sc:[['chime','ch.31',-1,1]]},
{id:'cr5',x:228,y:54,r:6,g:VIO,crumb:1,st:[[0,0,['###','#C#','#b#'],{C:['c100']}]],sc:[]},
{id:'cr6',x:20,y:96,r:5,g:SNOW,crumb:1,st:[[0,0,['.C.'],{C:['c60']}]],sc:[]},
{id:'cr7',x:282,y:320,r:5,g:SAND,crumb:1,st:[],sc:[['chime','ch.32',0,1]]},
{id:'cr8',x:344,y:106,r:6,g:VIO,crumb:1,st:[[0,0,['~~~~~','~.C.~','~~~~~'],{C:['ch:lucky']}]],sc:[]},
{id:'cr9',x:80,y:310,r:5,g:PUFF,crumb:1,st:[[0,0,['.C.'],{C:['tr']}]],sc:[]},
{id:'cr10',x:348,y:246,r:6,g:ASH,crumb:1,st:[[0,0,['.....','.e.e.','..H..','.....'],{camp:'camp.cr10',H:'c150'}]],e:'emberling',sc:[]},
{id:'cr11',x:92,y:38,r:6,g:SNOW,crumb:1,st:[[0,0,['#####','#.C.#','##i##'],{C:['ch:thorn']}]],sc:[]},
{id:'cr12',x:250,y:178,r:4,g:GRASS,crumb:1,st:[],sc:[['chime','ch.33',0,0]]}
];
const WW=360,WH=330,IBY={};ISL.forEach((s,i)=>{s.i=i;IBY[s.id]=s});
const SCN={hen:'Catch',cotton:'Pick cloudcotton',chime:'Listen',cat:'Pet the cat',heat:'Take',kid:'Talk',cub:'Hush, little one',cap:'Pick glowcap',cog:'Take cog',carrot:'Take carrot'};
/* ---------- shops ---------- */
const SHOP={market:[['tr','Red tonic','Heals 4 hearts',20],['tb','Blue tonic','Refills magic',25],['bag','Bigger satchel','Carry 2 more of each tonic',120,'shop.bag'],['h','Heart shard','Four make a new heart',150,'shop.h'],['ch:lucky2','Mystery box','Marrow swears it is worth it',99,'shop.box']],
 ship:[['ship.gun','Twin cannons','Two shots at a time',150,'ship.gun'],['ship.hull','Ironwood hull','The ship takes twice the beating',180,'ship.hull'],['ship.fan','Tailwind sails','The ship flies faster',220,'ship.fan']]};
/* ---------- foes ---------- hp, speed, touch damage, coins, size, brain, weak to */
const FOE={slime:[6,34,1,3,6,'hop','flame'],emberling:[8,38,1,4,6,'hop','frost'],frostling:[8,34,1,4,6,'hop','flame'],thorn:[8,0,1,4,7,'plant','flame'],hush:[12,46,1,6,6,'lunge','spark'],archer:[10,36,1,6,6,'shoot','gale'],beetle:[14,30,2,6,8,'charge','frost'],wispf:[10,30,1,5,6,'float','flame'],sparkler:[12,32,2,6,6,'float','gale'],knight:[24,30,2,10,8,'guard','spark'],
 golem:[70,24,2,40,14,'slam','frost'],hushking:[80,46,2,50,12,'lunge','spark'],knightb:[95,34,3,60,12,'guard','spark'],
 ray:[10,56,1,8,9,'ray','spark'],pirate:[26,40,1,18,12,'pirate','flame'],zap:[14,22,2,10,8,'jelly','gale'],vexship:[90,54,2,0,14,'pirate','flame'],
 maw:[220,30,2,80,22,'maw',''],stag:[300,40,2,90,18,'stag','flame'],moth:[270,40,2,90,18,'moth','gale'],echo:[300,60,1,90,7,'echo',''],engine:[380,0,2,110,20,'engine','spark'],ossian:[700,44,3,0,10,'ossian','']};
const BNAME={maw:'Cindermaw, Who Eats the Hearth',stag:'Hoarhorn, the Last Winter',moth:'Velwing, Queen of Dust',echo:'Your Own Echo',engine:'The Voltaic Engine',ossian:'Ossian, Who Stopped the Clock',golem:'Old Stone Golem',hushking:'The Hushling King',knightb:'Captain Rustplate',vexship:'The Magpie, Vex\'s Ship'};
