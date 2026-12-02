/* =====================================================================
   EDIT ME: ALL GAME DATA LIVES IN THIS SECTION
   fx keys (cards, potions, relics): gpot (gain a random potion, if a slot is free), dmg, hits, blk, draw, nrg, str, vuln, weak, poi, heal, lose, ex(exhaust), ret(retain), inn(innate), eternal(this card can never be removed from your deck: not by shop/event deletion and not by 'forget'), nx({...} same keys, applied at the START of your next turn; nrg may be negative)
   dmg/vuln/weak/poi hit the OPPONENT, the rest affect YOU. Descriptions are auto-generated (or pass your own text).
   CREATE CARDS: add:[ids] (to hand) · addp:[ids] (shuffled into draw pile) · addt:[ids] (put on TOP of the draw pile, so you draw it first; the last id listed ends up on top) · addd:[ids] (to discard pile)
   RANDOM CARDS: rand:{n:2, from:LIST, to:'h'|'p'|'t'(top of draw pile)|'d', uniq:1}  -> creates n random cards picked from LIST (an array of card ids, e.g. L1 or ['mmissile','sleep']).
     to = where they go (h hand = default, p draw pile, d discard pile) · uniq:1 = no duplicates. Several lists on one card: rand:[{...},{...}].
     Works in cards, relics (open/turn), sly and eot. Don't put it inside nx.
   NEW KEYS: sap:N (enemy loses N Strength right away; it can go negative and fades back toward 0 like all Strength) · mark:N (your hits deal +N to the enemy for the whole fight) · ins:N (your next attack deals +N per hit) ·
     bdmg:X (deal X times your current Block as damage) · keepblk:1 (your Block is not removed at the start of your next turn) · und:1 (once per fight, survive lethal damage at 1 HP) ·
     ifhurt:{fx} (applies fx if you are at or below half HP) · ifhits:{n,fx} · aura:{fx} (a Power's effect that repeats at the start of every one of your turns for the rest of the fight) · peek:1 (see the top 5 cards of the enemy draw pile) · gold:N / debt:N · od:{fx} (when drawn) · nx:{dmg:N} works as a delayed trap
   DECK OF MANY THINGS KEYS: mhp:N (max HP +N for the rest of the match) · rew:N (if you win, N extra card-reward choices) · rare:N (create N random rare cards of your class in hand) · forget:N (after the fight N random cards leave your deck for good) ·
     nonrg:1 (you can't gain Energy from effects for the rest of the fight) · broke:1 (lose all gold) · clear:1 (remove all your buffs and all enemy debuffs) · fates:1 (on a card kept in hand: a reaction that can stop one effect, see The Fates)
   FORGE (Sovereign Blade style): forge:N permanently adds N damage to your Forged Blade for the rest of the fight (the first time you gain Forge, a Forged Blade is created in your hand). fbonus:X = every hit of THIS card deals +X per Forge. fdmg/fblk/ifforge/fspend still work too. Any class can use Forge (e.g. after picking an Artificer card in a Subclass encounter).
   MARK: mark:N makes the enemy take +N damage from EVERY hit and poison tick for 3 turns (markt:N changes the duration, markt:99 = the whole fight).
   ===================================================================== */
const CARDS={};
/* SECTIONS in this file (search for the heading): STARTER CARDS, COLORLESS CARDS, CREATED CARDS, WEAPONS, SPELLS, SONGS, FIGHTER, WARLOCK, SORCERER, ROGUE, BARBARIAN, PALADIN, RANGER, WIZARD, BARD, CURSES, RELICS (all of them), CLASSES, POTIONS, EVENTS, SETTINGS. Each class section holds its cards and its own relics. */

// card(id, name, class('any' = colorless), rarity(-1 starter/created only, 0 common, 1 uncommon, 2 rare), cost, type('a' attack,'s' skill,'p' power,'c' curse), fx, [custom text], [image path; default is Images/Cards/<id>.png])
const card=(id,n,c,r,cost,t,fx,d,img)=>{const{bg,...f}=fx;return CARDS[id]={id,n,c,r,cost,t,fx:f,d,img,bg}}; // bg:'white' inside the fx braces = background colour behind the card art
const RELICS={};
const relic=(id,n,cls,p,def)=>RELICS[id]={id,n,cls,p,...def};
const rn=id=>pic('relics',id,RELICS[id].img,'ri')+RELICS[id].n,rcol=id=>{const p=RELICS[id].p;return p===0?'gold':p<=150?'white':p<=230?'red':p<=300?'blue':p<=400?'green':'black'}, // chip colour by price: gold = starter, white 150-, red 230-, blue 300-, green 400-, black above
 rbig=id=>`<div class="rimg pchip ${rcol(id)}">${pic('relics',id,RELICS[id].img)}</div>`;

// ======================================================================
//  STARTER CARDS (every class starts with these)
// ======================================================================
card('strike','Strike','any',-1,1,'a',{dmg:6,bg:'#d40000'},undefined,'Images/Cards/colorless/Strike.png'); // bg goes INSIDE the {} braces; 'undefined' = auto-generated description; then the image path
card('defend','Defend','any',-1,1,'s',{blk:5,bg:'#4a7fc1'},undefined,'Images/Cards/colorless/Defend.png');

// ======================================================================
//  COLORLESS CARDS  (any class can get these in shops and rewards)
// ======================================================================
card('punch','Unarmed Strike','any',0,0,'a',{dmg:2,bg:'white'});
card('brace','Dodge','any',0,1,'s',{blk:9,bg:'white'});
card('focus','Spell Slots','any',0,1,'s',{draw:2,bg:'white'});
card('hdie','Hit Dice','any',0,1,'s',{heal:4,ex:1,bg:'white'});
card('smoke','Smoke Bomb','any',1,2,'s',{blk:12,weak:1,bg:'white'});
card('zerk','Roll For It','any',1,1,'p',{str:3,me:{vuln:2},bg:'white'});
card('Init','Initiative','any',1,0,'s',{nrg:2,lose:3,ex:1,bg:'white'});
card('cycle','Ready','any',0,0,'s',{draw:2,disc:1,bg:'white'});
card('srest','Short rest','any',1,0,'s',{nrg:2,me:{weak:2},ex:1,bg:'white'});
// more colorless D&D cards
card('helpact','Help Action','any',0,1,'s',{vuln:1,draw:1,bg:'white'});
card('disengage','Disengage','any',0,1,'s',{blk:8,ret:1,bg:'white'});
card('oppatk','Opportunity Attack','any',0,1,'a',{dmg:7,sly:{dmg:5},bg:'white'}); // Sly: also hits for 5 when another card makes you discard it
card('xbow','Crossbow Expert','any',0,1,'a',{dmg:4,hits:2,bg:'white'});
card('thieves',"Thieves' Tools",'any',1,0,'s',{draw:1,gold:25,ex:1,bg:'white'});
card('hkit',"Healer's Kit",'any',1,1,'s',{heal:6,blk:4,ex:1,bg:'white'});
card('net','Net','any',1,1,'s',{weak:2,vuln:1,bg:'white'});
card('heroic','Heroic Inspiration','any',1,0,'s',{ins:6,ex:1,bg:'white'});
card('disadv','Disadvantage','any',1,1,'s',{weak:2,sap:3,bg:'white'});
card('sentinel','Sentinel','any',1,1,'s',{blk:6,keepblk:1,bg:'white'});
card('lucky','Lucky','any',2,0,'s',{nrg:1,draw:2,ex:1,bg:'white'});
card('advantage','Advantage','any',2,1,'s',{draw:2,ins:4,ex:1,bg:'white'});

// ======================================================================
//  CREATED CARDS  (never sold; other cards and relics put them in your hand)
// ======================================================================
card('Dthrow','Dagger Throw','any',-1,0,'a',{dmg:4,ex:1,bg:'white'});
// The Forged Blade is created automatically the first time you gain Forge. It Retains, never exhausts, and hits for 4 + your Forge.
card('fblade','Forged Blade','any',-1,1,'a',{dmg:4,fbonus:1,ret:1,bg:'white'},'<span class=kw>Retain</span><br><span class=e>Deal {dmg} damage</span><br>(4 + your Forge)');
card('wolfbite','Wolf Bite','any',-1,0,'a',{dmg:6,ex:1,eth:1,bg:'white'});

// ======================================================================
//  WEAPONS  (shared by Fighter and Paladin; created for one fight, never sold)
// ======================================================================
// WP(id, name, fx, [image path], [custom text])  -> a free (cost 0), colorless card that Exhausts (wpn:1 marks it as a weapon for card text). Add your own weapons here and put the id in WEAPONS.
const WP=(id,n,fx,img,d)=>card(id,n,'any',-1,0,fx.dmg?'a':'s',{...fx,ex:1,wpn:1},d,img);
WP('lance','Lance',{dmg:10,vuln:2,bg:'white'});
WP('Lsword','Longsword',{dmg:9,hits:2,weak:2,bg:'white'});
WP('Shield','Shield',{bdmg:1,blk:15,bg:'white'});
WP('rapier','Rapier',{dmg:5,hits:2,draw:1,bg:'white'});
WP('warhammer','Warhammer',{dmg:12,vuln:1,bg:'white'});
WP('handaxe','Handaxe',{dmg:4,hits:3,bg:'white'});
WP('spear','Spear',{dmg:8,weak:1,bg:'white'});
WP('mace','Mace',{dmg:9,blk:5,bg:'white'});
WP('flail','Flail',{dmg:6,hits:2,vuln:1,bg:'white'});
WP('halberd','Halberd',{dmg:14,weak:1,bg:'white'});
WP('whip','Whip',{dmg:5,weak:2,bg:'white'});
WP('scimitar','Scimitar',{dmg:7,hits:2,bg:'white'});
// great weapons
WP('greatsword','Greatsword',{dmg:8,hits:3,bg:'white'});
WP('greataxe','Greataxe',{dmg:28,bg:'white'});
WP('maul','Maul',{dmg:18,vuln:2,bg:'white'});
const GREATWEAPONS=['greatsword','greataxe','maul','warhammer','halberd','shield'];
const WEAPONS=['lance','Lsword','rapier','handaxe','spear','mace','flail','whip','scimitar',...GREATWEAPONS];

// ======================================================================
//  SPELLS  (shared by Sorcerer, Wizard, Warlock and Bard)
// ======================================================================
// Spells are their own category. Rarity -1 = never in shops/rewards/pulls; they only enter your hand through cards and relics (add / rand). All Exhaust.
// SP(id, name, cost, fx, [image path], [custom text])
const SP=(id,n,cost,fx,img,d)=>card(id,n,'spell',-1,cost,fx.dmg?'a':'s',{...fx,ex:1},d,img);
SP('mmissile','Magic Missile',1,{dmg:4,hits:3,bg:'white'});
SP('burnhands','Burning Hands',1,{dmg:11,bg:'white'});
SP('shieldsp','Shield',0,{blk:8,bg:'white'});
SP('magearmor','Mage Armor',1,{blk:13,bg:'white'});
SP('thunderwave','Thunderwave',1,{dmg:7,weak:1,bg:'white'});
SP('sleep','Sleep',1,{weak:2,vuln:2,bg:'white'});
SP('chromatic','Chromatic Orb',1,{dmg:8,poi:3,bg:'white'});
SP('healword','Healing Word',0,{heal:5,bg:'white'});
SP('witchbolt','Witch Bolt',1,{dmg:5,poi:4,bg:'white'});
SP('mistystep','Misty Step',0,{blk:6,draw:1,bg:'white'});
SP('scorchray','Scorching Ray',2,{dmg:7,hits:3,bg:'white'});
SP('holdperson','Hold Person',1,{weak:2,foe:{nrg:-1},bg:'white'});
SP('haste','Haste',0,{nrg:1,draw:1,str:1,bg:'white'});
SP('counterspell','Counterspell',1,{blk:10,foe:{nrg:-1},bg:'white'});
SP('lightning','Lightning Bolt',2,{dmg:22,vuln:1,bg:'white'});
SP('hellrebuke','Hellish Rebuke',0,{dmg:8,bg:'white'});
SP('dissonant','Dissonant Whispers',1,{dmg:8,weak:2,bg:'white'});
SP('agathys','Armor of Agathys',1,{blk:12,dmg:5,bg:'white'});
SP('hunger','Hunger of Hadar',2,{poi:8,vuln:2,weak:2,bg:'white'});
SP('vamptouch','Vampiric Touch',2,{dmg:9,heal:9,bg:'white'});
SP('fireballsp','Fireball',2,{dmg:26,vuln:1,bg:'white'});
SP('cloudkill','Cloudkill',2,{poi:10,weak:1,bg:'white'});
SP('icestorm','Ice Storm',2,{dmg:14,weak:2,bg:'white'});
SP('shatter','Shatter',1,{dmg:12,bg:'white'});
SP('web','Web',1,{weak:3,foe:{nrg:-1},bg:'white'});
SP('blur','Blur',1,{blk:10,weak:1,bg:'white'});
SP('stinkcloud','Stinking Cloud',1,{poi:7,weak:1,bg:'white'});
SP('polymorph','Polymorph',2,{weak:3,vuln:3,bg:'white'});
SP('conecold','Cone of Cold',2,{dmg:18,weak:1,bg:'white'});
SP('chainlight','Chain Lightning',2,{dmg:6,hits:4,bg:'white'});
SP('wallfire','Wall of Fire',1,{blk:10,dmg:6,bg:'white'});
SP('dispel','Dispel Magic',1,{blk:6,draw:1,foe:{nrg:-1},bg:'white'});
SP('bigby','Bigby\'s Hand',2,{dmg:12,blk:10,bg:'white'});
SP('disint','Disintegrate',2,{dmg:30,bg:'white'});
SP('fingerdeath','Finger of Death',3,{dmg:25,heal:12,bg:'white'});
SP('meteorswarm','Meteor Swarm',3,{dmg:42,bg:'white'});
SP('timestop','Time Stop',1,{nrg:3,draw:2,bg:'white'});
SP('powerword','Power Word Kill',3,{dmg:48,bg:'white'});
SP('wish','Wish',0,{str:10,weak:10,bg:'white'});
// SPELL LISTS: feed these to rand:{from:LIST}. Edit freely, or write a list straight into a card.
const L1=['mmissile','burnhands','shieldsp','magearmor','thunderwave','sleep','chromatic','healword','witchbolt'];
const ARCANE=[...L1,'mistystep','scorchray','holdperson','haste','counterspell','lightning','fireballsp','cloudkill','icestorm','shatter','web','blur','stinkcloud','polymorph','conecold','chainlight','wallfire','dispel','bigby'];
const FIRE=['burnhands','scorchray','lightning','fireballsp','wallfire','meteorswarm'];
const PACT=['hellrebuke','dissonant','agathys','witchbolt','hunger','vamptouch','holdperson','cloudkill'];
const HIGH=['disint','fingerdeath','wish','meteorswarm','powerword','timestop'];
const WILDM=[...new Set([...L1,...ARCANE,...FIRE,...HIGH])];

// ======================================================================
//  SONGS  (free cards the Bard relic creates; they exhaust and vanish if unplayed)
// ======================================================================
card('song_valor','Song of Valor','bard',-1,0,'s',{ins:5,blk:4,eth:1,ex:1,bg:'white'});
card('song_lull','Lullaby','bard',-1,0,'s',{weak:2,sap:3,eth:1,ex:1,bg:'white'});
card('song_war','War Chant','bard',-1,0,'a',{dmg:5,str:1,eth:1,ex:1,bg:'white'});
card('song_hymn','Healing Hymn','bard',-1,0,'s',{heal:5,blk:5,eth:1,ex:1,bg:'white'});
card('song_discord','Discord','bard',-1,0,'a',{dmg:4,vuln:2,eth:1,ex:1,bg:'white'});
card('song_anthem','Rousing Anthem','bard',-1,0,'s',{nrg:1,draw:1,eth:1,ex:1,bg:'white'});
const SONGS=['song_valor','song_lull','song_war','song_hymn','song_discord','song_anthem'];

// ======================================================================
//  FIGHTER  (class key: knight)
// ======================================================================
card('duel','Dueling Stance','knight',0,1,'a',{str:2,blk:6,bg:'white'});
card('tactmind','Tactical Mind','knight',0,1,'s',{vuln:3,bg:'white'});
card('wind','Second Wind','knight',1,1,'s',{heal:7,ex:1,bg:'white'});
card('cleave','Cleave','knight',0,1,'a',{dmg:7,vuln:1,bg:'white'});
card('rally','Indomitable','knight',1,1,'s',{blk:7,weak:1,bg:'white'});
card('crush','Critical Hit','knight',1,2,'a',{dmg:20,bg:'white'});
card('fort','Tactical Shift','knight',0,1,'s',{blk:8,draw:1,bg:'white'});
card('stand','Defence Stance','knight',2,2,'s',{blk:24,weak:2,bg:'white'});
card('titan','Weapons Proficiency','knight',2,3,'p',{rand:{n:3,from:WEAPONS,uniq:1},bg:'white'}); // 3 different random weapons (great weapons included)
card('surge2','Action Surge','knight',2,0,'s',{nrg:3,nx:{nrg:-1},ex:1,bg:'white'});
card('hold','Armor Proficiency','knight',0,1,'s',{blk:10,ret:1,bg:'white'});
card('combsup','Combat Superiority','knight',1,1,'p',{str:2,inn:1,bg:'white'});
card('athlete','Remarkable Athlete','knight',0,1,'s',{blk:12,disc:1,bg:'white'});
card('reckless','Extra Attacks','knight',1,2,'a',{dmg:6,hits:4,ifhits:{n:6,fx:{draw:1}},bg:'white'});
card('taunt','Taunt','knight',1,1,'s',{blk:16,foe:{str:1},bg:'white'});

// ======================================================================
//  WARLOCK  (class key: summoner)
// ======================================================================
card('blast','Eldritch Blast','summoner',0,0,'a',{dmg:2,hits:3,bg:'white'});
card('wisp','Fiendish Vigor','summoner',0,1,'s',{blk:7,draw:1,bg:'white'});
card('hexw','Hex','summoner',0,1,'s',{vuln:2,poi:2,bg:'white'});
card('link',"Dark One's Blessing",'summoner',0,1,'s',{blk:6,heal:3,bg:'white'});
card('ghoul','Eldritch Smite','summoner',0,1,'a',{dmg:8,sly:{dmg:8},bg:'white'});
card('ptome','Pact of the Tome','summoner',1,1,'p',{rand:{n:2,from:PACT,uniq:1},bg:'white'});
card('swarm','Agonizing Blast','summoner',1,2,'a',{dmg:3,hits:5,ifhits:{n:6,fx:{nrg:1}},bg:'white'});
card('vamp','Vampiric Pact','summoner',1,2,'a',{dmg:9,heal:7,bg:'white'});
card('pact','Archfey Gift','summoner',1,1,'s',{blk:6,nx:{nrg:1},bg:'white'});
card('famil','Pact of the Chain','summoner',1,1,'p',{str:2,bg:'white'});
card('dragon','Eldritch Master','summoner',2,2,'a',{vuln:2,rand:{n:3,from:PACT,uniq:1},bg:'white'});
card('arcanum','Mystic Arcanum','summoner',2,3,'s',{rand:{n:1,from:HIGH},ex:1,bg:'white'});

// ======================================================================
//  SORCERER  (class key: sorcerer)
// ======================================================================
card('ember','Sorcerous Burst','sorcerer',0,1,'a',{dmg:7,sly:{dmg:7},bg:'white'});
card('frost','Draconic Resilience','sorcerer',0,1,'s',{blk:9,weak:1,bg:'white'});
card('fireball','Draconic Flame','sorcerer',0,2,'a',{dmg:14,bg:'white'});
card('charge','Storm Surge','sorcerer',0,1,'a',{dmg:11,ret:1,bg:'white'});
card('metamagic','Twinned Spell','sorcerer',1,0,'s',{rand:{n:2,from:L1},ex:1,bg:'white'});
card('tides','Tides of Chaos','sorcerer',1,0,'s',{nrg:1,rand:{n:1,from:ARCANE},ex:1,bg:'white'});
card('surge','Font of Magic','sorcerer',1,0,'s',{nrg:2,draw:1,ex:1,bg:'white'});
card('curse','Heightened Spell','sorcerer',1,1,'s',{vuln:2,weak:2,bg:'white'});
card('bloodline','Draconic Bloodline','sorcerer',1,1,'p',{str:2,rand:{n:1,from:FIRE},bg:'white'});
card('wildsurge','Wild Magic Surge','sorcerer',2,2,'s',{rand:{n:3,from:WILDM},bg:'white'});
card('dragonbreath','Breath Weapon','sorcerer',2,2,'a',{dmg:8,hits:3,vuln:1,bg:'white'});
card('chaosbolt','Unstable Magic','sorcerer',2,2,'a',{dmg:16,rand:{n:1,from:WILDM},bg:'white'});

// ======================================================================
//  ROGUE  (class key: rogue)
// ======================================================================
card('stab','Sleight of Hand','rogue',0,1,'s',{draw:3,bg:'white'});
card('flurry','Dagger Flurry','rogue',0,1,'s',{add:['Dthrow','Dthrow'],bg:'white'});
card('dart','Poison Dart','rogue',0,1,'a',{dmg:3,poi:4,bg:'white'});
card('dodge','Uncanny Dodge','rogue',0,1,'s',{weak:2,draw:1,bg:'white'});
card('assas','Steady Aim','rogue',1,2,'a',{str:2,vuln:2,bg:'white'});
card('adren','Thief','rogue',1,0,'s',{nrg:1,foe:{nrg:-1},ex:1,bg:'white'});
card('bloss','Assassinate','rogue',2,2,'a',{dmg:4,hits:6,ifhits:{n:8,fx:{nrg:1,draw:1}},bg:'white'});
card('fan','Fan of Knives','rogue',1,1,'a',{dmg:2,hits:3,ifhits:{n:5,fx:{draw:1}},bg:'white'});
card('envenom','Poisoned Drink','rogue',2,1,'s',{poi:8,weak:1,bg:'white'});
card('ambush','Sneak Attack','rogue',2,2,'a',{dmg:36,inn:1,ex:1,bg:'white'});
card('prep','Preparation','rogue',0,1,'s',{draw:1,nx:{draw:2},bg:'white'});
card('shadow','Shadow Step','rogue',1,1,'s',{blk:8,nx:{blk:8},bg:'white'});
card('coil','Devious Strike','rogue',0,1,'a',{poi:8,disc:1,bg:'white'});
card('survivor','Parry Dagger','rogue',0,1,'s',{blk:8,disc:1,bg:'white'});
card('reflex','Reliable Talent','rogue',0,2,'s',{blk:6,sly:{draw:2},bg:'white'});
card('tactic','Tactician','rogue',1,3,'s',{nrg:2,sly:{nrg:2},bg:'white'});

// ======================================================================
//  BARBARIAN  (class key: barbarian)
// ======================================================================
card('rage','Rage','barbarian',0,2,'s',{str:5,me:{vuln:2},bg:'white'});
card('reckatk','Reckless Attack','barbarian',0,1,'a',{dmg:13,me:{vuln:2},bg:'white'});
card('b_unarmored','Unarmored Defense','barbarian',0,1,'s',{blk:11,bg:'white'});
card('b_danger','Danger Sense','barbarian',0,1,'s',{blk:8,draw:1,bg:'white'});
card('b_frenzy','Frenzy','barbarian',0,1,'a',{dmg:5,hits:3,ifhurt:{str:1},bg:'white'});
card('b_primal','Primal Strike','barbarian',0,1,'a',{dmg:12,lose:3,bg:'white'});
card('b_savage','Savage Attacker','barbarian',1,1,'a',{dmg:6,hits:2,vuln:2,bg:'white'});
card('b_intimid','Intimidating Presence','barbarian',1,1,'s',{sap:4,weak:1,bg:'white'});
card('b_bear','Bear Totem','barbarian',1,2,'s',{blk:18,weak:1,ex:1,bg:'white'});
card('b_whirl','Whirlwind','barbarian',1,2,'a',{dmg:5,hits:3,bg:'white'});
card('b_mindless','Mindless Rage','barbarian',1,1,'p',{str:3,lose:10,bg:'white'});
card('b_crit','Brutal Critical','barbarian',2,2,'a',{dmg:16,ifhurt:{draw:1,nrg:1},bg:'white'});
card('b_relent','Relentless Rage','barbarian',2,2,'p',{und:1,bg:'white'});
card('b_fury','Avatar of Battle','barbarian',2,3,'a',{dmg:30,lose:8,ex:1,bg:'white'});

// ======================================================================
//  PALADIN  (class key: paladin)
// ======================================================================
card('p_smite','Divine Smite','paladin',0,1,'a',{dmg:14,bg:'white'});
card('p_hands','Lay on Hands','paladin',0,1,'s',{heal:10,bg:'white'});
card('p_slam','Shield Slam','paladin',0,1,'a',{bdmg:1,bg:'white'});
card('p_faith','Shield of Faith','paladin',0,2,'s',{blk:14,keepblk:1,bg:'white'});
card('p_cure','Cure Wounds','paladin',0,1,'s',{heal:6,blk:6,bg:'white'});
card('p_sense','Divine Sense','paladin',0,0,'s',{peek:1,ex:1,bg:'white'});
card('p_duel','Compelled Duel','paladin',1,1,'s',{sap:5,weak:1,blk:10,bg:'white'});
card('p_vow','Vow of Enmity','paladin',1,1,'s',{vuln:3,blk:7,bg:'white'});
card('p_turn','Turn Undead','paladin',1,2,'a',{dmg:16,weak:2,bg:'white'});
card('p_aura','Aura of Protection','paladin',0,2,'p',{aura:{blk:5,heal:3},bg:'white'}); // Power: every turn for the rest of the fight
card('p_courage','Aura of Courage','paladin',1,2,'p',{aura:{str:1},blk:8,bg:'white'});
card('p_gwm','Great Weapon Master','paladin',1,2,'p',{rand:{n:2,from:GREATWEAPONS,uniq:1},bg:'white'}); // 2 different random great weapons
card('p_avenger','Holy Avenger','paladin',2,2,'p',{str:3,blk:6,bg:'white'});
card('p_gsmite','Greater Smite','paladin',2,2,'a',{dmg:22,heal:10,bg:'white'});
card('p_bulwark','Sacred Bulwark','paladin',2,3,'s',{blk:30,keepblk:1,heal:8,bg:'white'});

// ======================================================================
//  RANGER  (class key: ranger)
// ======================================================================
card('r_mark',"Hunter's Mark",'ranger',0,1,'s',{mark:2,draw:1,bg:'white'});
card('r_favored','Favored Enemy','ranger',1,1,'p',{mark:3,markt:2,bg:'white'}); // Power: Mark that lasts the whole fight
card('r_long','Longbow Shot','ranger',0,1,'a',{dmg:8,bg:'white'});
card('r_twin','Two-Weapon Fighting','ranger',0,1,'a',{dmg:4,hits:2,bg:'white'});
card('r_poison','Poisoned Arrow','ranger',0,1,'a',{dmg:3,poi:4,bg:'white'});
card('r_snare','Snare Trap','ranger',0,1,'s',{weak:1,nx:{dmg:10},bg:'white'});
card('r_camo','Camouflage','ranger',0,1,'s',{blk:10,weak:1,bg:'white'});
card('r_forage','Natural Explorer','ranger',0,0,'s',{draw:2,disc:1,bg:'white'});
card('r_multi','Multishot','ranger',1,2,'a',{dmg:3,hits:4,ifhits:{n:6,fx:{draw:1}},bg:'white'});
card('r_spike','Spike Trap','ranger',1,1,'s',{nx:{dmg:8,vuln:1},bg:'white'});
card('r_comp','Animal Companion','ranger',1,1,'s',{add:['wolfbite','wolfbite'],bg:'white'});
card('r_ensnare','Ensnaring Strike','ranger',1,1,'s',{weak:2,foe:{nrg:-1},bg:'white'});
card('r_sharp','Sharpshooter','ranger',1,2,'a',{dmg:18,mark:2,bg:'white'});
card('r_rapid','Rapid Fire','ranger',2,2,'a',{dmg:2,hits:5,bg:'white'});
card('r_beast','Beast Master','ranger',2,2,'p',{str:2,add:['wolfbite','wolfbite'],bg:'white'});

// ======================================================================
//  WIZARD  (class key: wizard)
// ======================================================================
card('w_bolt','Arcane Bolt','wizard',0,1,'a',{dmg:11,bg:'white'});
card('w_prep','Prepare Spells','wizard',0,1,'s',{rand:{n:2,from:ARCANE,uniq:1},bg:'white'});
card('w_ward','Arcane Ward','wizard',0,1,'s',{blk:14,keepblk:1,bg:'white'});
card('w_memo','Memorize Spell','wizard',0,1,'s',{draw:2,rand:{n:1,from:L1},bg:'white'});
card('w_ritual','Ritual Casting','wizard',0,0,'s',{draw:1,rand:{n:1,from:L1,to:'d'},bg:'white'});
card('w_research','Library Research','wizard',1,1,'s',{draw:3,bg:'white'});
card('w_sculpt','Sculpt Spells','wizard',1,1,'s',{blk:6,rand:{n:1,from:FIRE},bg:'white'});
card('w_recover','Arcane Recovery','wizard',1,0,'s',{nrg:2,ex:1,bg:'white'});
card('w_scribe','Scribe Scroll','wizard',1,2,'s',{rand:{n:1,from:HIGH},ex:1,bg:'white'});
card('w_evoc','Empowered Evocation','wizard',1,2,'p',{str:4,bg:'white'});
card('w_over','Overchannel','wizard',1,1,'a',{dmg:24,lose:4,ex:1,bg:'white'});
card('w_mastery','Spell Mastery','wizard',2,2,'s',{rand:{n:3,from:ARCANE,uniq:1},ex:1,bg:'white'});
card('w_sig','Signature Spell','wizard',2,1,'s',{rand:{n:1,from:HIGH,uniq:1},draw:1,ex:1,bg:'white'});

// ======================================================================
//  BARD  (class key: bard)
// ======================================================================
card('d_cutting','Cutting Words','bard',0,1,'s',{sap:5,weak:1,bg:'white'});
card('d_mock','Vicious Mockery','bard',0,1,'a',{dmg:6,weak:1,sap:2,bg:'white'});
card('d_inspire','Bardic Inspiration','bard',0,1,'s',{ins:6,blk:5,bg:'white'});
card('d_rest','Song of Rest','bard',0,1,'s',{heal:6,blk:4,bg:'white'});
card('d_flourish','Rapier Flourish','bard',0,1,'a',{dmg:5,hits:2,bg:'white'});
card('d_jack','Jack of All Trades','bard',0,1,'s',{draw:2,blk:4,bg:'white'});
card('d_counter','Countercharm','bard',1,1,'s',{blk:9,foe:{nrg:-1},bg:'white'});
card('d_charm','Charm Person','bard',1,1,'s',{weak:3,vuln:1,bg:'white'});
card('d_cres','Crescendo','bard',1,2,'a',{dmg:10,hits:2,bg:'white'});
card('d_chord','Dissonant Chord','bard',1,1,'a',{dmg:8,vuln:1,bg:'white'});
card('d_encore','Encore','bard',1,0,'s',{nrg:1,ins:4,ex:1,bg:'white'});
card('d_warding','Warding Melody','bard',1,2,'p',{blk:6,nx:{blk:6},bg:'white'});
card('d_secrets','Magical Secrets','bard',2,2,'s',{rand:{n:2,from:ARCANE,uniq:1},ex:1,bg:'white'});
card('d_finale','Grand Finale','bard',2,3,'a',{dmg:30,ex:1,bg:'white'});

// ======================================================================
//  ARTIFICER  (class key: artificer)
// ======================================================================
// FORGE works like the Sovereign Blade: forge:N permanently adds N damage to your Forged Blade (a Retain 1-cost attack, created the first time you gain Forge).
// Your total Forge never decays, and some cards (fbonus) add it to every hit. Any class can use these cards, so a Subclass encounter can give you a blade too.
// fbonus:X = each hit of the card deals +X per Forge. Cards using fbonus need custom text with the token {dmg} (the card's live damage in battle), e.g. 'Deal {dmg} damage<br>(3 + your Forge on each hit)'. fblk:X = gain X Block per Forge. ifforge:{n:4,fx:{...}} = if you have n+ Forge, also apply fx.
card('a_bolt','Arcane Shot','artificer',0,1,'a',{dmg:7,forge:2,bg:'white'});
card('a_tinker',"Tinker's Tools",'artificer',0,1,'s',{blk:6,forge:2,bg:'white'});
card('a_infuse','Infuse Item','artificer',0,1,'s',{forge:2,draw:1,bg:'white'});
card('a_hammer','Forge Hammer','artificer',0,1,'a',{dmg:6,forge:2,ifforge:{n:4,fx:{vuln:1}},bg:'white'});
card('a_flash','Flash of Genius','artificer',0,0,'s',{draw:1,forge:3,ex:1,bg:'white'});
card('a_plate','Armor Plating','artificer',0,1,'s',{blk:4,fblk:1,bg:'white'});
card('a_mend','Mending','artificer',1,1,'s',{heal:4,forge:1,bg:'white'});
card('a_elixir','Experimental Elixir','artificer',1,1,'s',{gpot:1,forge:1,ex:1,bg:'white'});
card('a_blast','Forge Blast','artificer',1,2,'a',{dmg:3,hits:2,fbonus:1,ex:1,bg:'white'},'<span class=e>Deal {dmg} damage</span><br>(3 + your Forge on each hit)');
card('a_defender','Steel Defender','artificer',1,2,'s',{blk:8,fblk:1,forge:3,bg:'white'});
card('a_turret','Arcane Turret','artificer',1,2,'p',{aura:{dmg:2,forge:1},bg:'white'});
card('a_over','Overclock','artificer',1,0,'s',{nrg:1,draw:1,forge:2,lose:3,ex:1,bg:'white'});
card('a_master','Master Artisan','artificer',2,2,'p',{aura:{forge:1,blk:2},bg:'white'});
card('a_opus','Magnum Opus','artificer',2,3,'a',{dmg:4,hits:2,fbonus:1,ex:1,bg:'white'},'<span class=e>Deal {dmg} damage</span><br>(4 + your Forge on each hit)<br><span class=kw>Exhaust</span>');
const FORGECARDS=['a_bolt','a_tinker','a_infuse','a_hammer','a_flash','a_plate','a_mend','a_elixir','a_acid','a_blast','a_defender','a_turret','a_over','a_master','a_opus'];

// ======================================================================
//  CURSES AND DECK OF MANY THINGS CARDS  (rarity -1: only from encounters or the Deck of Many Things relic)
// ======================================================================
//CURSES
card('burden','Burden','any',-1,0,'c',{unp:1,bg:'white'});
card('decay','Decay','any',-1,0,'c',{unp:1,eot:{lose:2},bg:'white'});
card('doubt','Doubt','any',-1,0,'c',{unp:1,eot:{me:{weak:1}},bg:'white'});
card('debt','Debt','any',-1,0,'c',{unp:1,eot:{debt:10},bg:'white'});
card('nat1','Natural 1','any',-1,0,'c',{unp:1,eternal:1,eot:{lose:13},bg:'white'});
card('nat20','Natural 20','any',-1,0,'c',{unp:1,eternal:1,eot:{heal:13},bg:'white'});
card('clumsy','Clumsy','any',-1,0,'c',{unp:1,eth:1,bg:'white'});
card('parasite','Parasite','any',-1,0,'c',{unp:1,od:{mhp:-3},odx:1,eternal:1,bg:'white'})
card('shame','Shame','any',-1,0,'c',{unp:1,eot:{me:{vuln:1}},bg:'white'});

//SINS
card('greed','Greed','any',-1,0,'c',{unp:1,eternal:1,bg:'white'});
card('pride','Pride','any',-1,1,'c',{eot:{addt:['pride']},inn:1,ex:1,bg:'white'});
card('sloth','Sloth','any',-1,1,'c',{eot:{nx:{nrg:-1}},ret:1,dx:1,bg:'white'});

//DECK OF MANY THINGS CARDS
card('moon','Moon','any',-1,0,'c',{unp:1,od:{add:['wish']},odx:1,bg:'white'});
card('sun','Sun','any',-1,0,'c',{unp:1,od:{heal:100,blk:100},odx:1,bg:'white'}); // when drawn: heal 20 and gain 100 Block
card('gem','Gem','any',-1,0,'c',{unp:1,od:{gold:1000},eth:1,odx:1,bg:'white'});
card('talons','Talons','any',-1,0,'c',{unp:1,ret:1,dump:1,dx:1,bg:'white'});
card('flames','Flames','any',-1,0,'c',{unp:1,ret:1,eot:{me:{vuln:2}},dx:1,bg:'white'});
card('skull','Skull','any',-1,0,'c',{unp:1,ret:1,eot:{lose:6},dx:1,bg:'white'});
card('rougec','Rouge','any',-1,0,'c',{unp:1,ret:1,eot:{me:{poi:4}},dx:1,bg:'white'});
card('vizier','Vizier','any',-1,0,'c',{peek:1,draw:1,ret:1,ex:1,bg:'white'}); // a curse-type (black) card you CAN play: see the enemy's next hand
card('void','The Void','any',-1,0,'c',{unp:1,od:{lose:10000},odx:1,bg:'#000000'}); // when drawn: you lose 10000 HP (instant loss)
card('star','Star','any',-1,0,'c',{unp:1,od:{mhp:10},odx:1,bg:'white'}); // +10 max HP for the rest of the match
card('comet','Comet','any',-1,0,'c',{unp:1,od:{rew:1},odx:1,bg:'white'}); // win this fight: choose an extra card reward
card('fates','The Fates','any',-1,0,'c',{unp:1,ret:1,fates:1,dx:1,bg:'white'}); // stays in hand; you may stop ONE effect (opponent's card, a drawn effect or an end-of-turn effect). Exhausts itself and the stopped card
card('throne','Throne','any',-1,0,'c',{unp:1,od:{blk:20,keepblk:1,foe:{weak:2},gold:100},odx:1,bg:'white'}); // persuasion (enemy Weak) + a keep (Block that stays, a little gold)
card('key','Key','any',-1,0,'c',{unp:1,od:{rare:1},odx:1,bg:'white'}); // a random rare card from your class appears in your hand
card('knightc','Knight','any',-1,0,'c',{unp:1,ret:1,eot:{dmg:7,blk:7},dx:1,bg:'white'}); // a loyal fighter: every end of turn it hits the enemy and guards you
card('idiot','Idiot','any',-1,0,'c',{unp:1,od:{forget:2},odx:1,bg:'white'}); // after the fight: 2 random cards leave your deck forever
card('donjon','Donjon','any',-1,0,'c',{unp:1,od:{nonrg:1},odx:1,bg:'white'}); // trapped in a pocket dimension: no Energy from effects for the rest of the fight
card('ruin','Ruin','any',-1,0,'c',{unp:1,od:{broke:1},odx:1,bg:'white'}); // lose all your gold
card('euryale','Euryale','any',-1,0,'c',{unp:1,od:{aura:{me:{vuln:1,weak:1}}},odx:1,bg:'white'}); // Medusa's curse: Vulnerable and Weak every turn for the rest of the fight. Only The Fates can stop it
card('balance','Balance','any',-1,0,'c',{unp:1,bg:'white'},'Your alignment changes. Nothing else happens.');
card('fool','Fool','any',-1,0,'c',{unp:1,od:{draw:1,clear:1},odx:1,bg:'white'}); // draw 1; all your buffs and all enemy debuffs are wiped
card('jester','Jester','any',-1,0,'c',{unp:1,od:{draw:2},odx:1,bg:'white'}); // draw 2

// random curses from events skip these (only the Deck of Many Things relic gives them)
const DOMT=['moon','talons','gem','sun','flames','rougec','skull','vizier','void','star','comet','fates','throne','key','knightc','idiot','donjon','ruin','euryale','balance','fool','jester']; // the 22 cards of the Deck of Many Things
const NO_RANDOM_CURSE=[...DOMT,'pride','greed','sloth','nat1','nat20'];
const CURSES=Object.keys(CARDS).filter(k=>CARDS[k].t==='c'&&!NO_RANDOM_CURSE.includes(k));

// ======================================================================
//  RELICS  (ALL relics live here: edit, add or remove them in this one section)
// ======================================================================
// relic(id, name, class ('any' = every class), shop price (0 = never sold), {img:'path', hp:+maxHP, pots:+potion slots, open:fx at battle start, turn:fx every turn, hit:fx on every hit, hitn:{n,fx} = fx once per turn after n hits})
// RULE: every class has exactly TWO relics: its STARTER (price 0, in CLASSES below) and ONE class relic (class key + a shop price). Everything else is 'any'.
// Image files are Images/Relics/<id>.png

// ---- STARTER RELICS (price 0 = never sold; each class begins with its own) ----
relic('Larmor','Buckler','knight',0,{turn:{blk:3},bg:'white'});
relic('orb','Pact Boon','summoner',0,{open:{poi:2,vuln:1},bg:'white'}); // Hex: the enemy starts the fight with 2 Poison and 1 Vulnerable
relic('wand','Arcane Focus','sorcerer',0,{turn:{nrg:1},bg:'white'}); // +1 energy every turn
relic('picks','Daggers','rogue',0,{turn:{add:'Dthrow'},bg:'white'});
relic('famhier','Family Heirloom','barbarian',0,{open:{str:2},bg:'white'});
relic('holysym','Holy Symbol','paladin',0,{open:{blk:8},turn:{heal:1},bg:'white'}); // 8 Block at battle start, heal 1 every turn
relic('bow','Hunting Bow','ranger',0,{turn:{dmg:1},bg:'white'}); // a free 1-damage arrow every turn (counts as a hit)
relic('wizbook','Spellbook','wizard',0,{turn:{draw:2},bg:'white'}); // +2 cards every turn
relic('forgehammer','Forgemaster\'s Hammer','artificer',0,{turn:{forge:2},bg:'white'}); // +2 Forge every turn
relic('inst','Musical Instrument','bard',0,{turn:{rand:{n:1,from:SONGS}},bg:'white'}); // a free random Song in hand every turn
relic('domt','Deck of Many Things','any',0,{open:{addp:DOMT},bg:'white'}); // test subject only

relic('knightcrest','Sentinel Shield','knight',260,{open:{str:1,blk:8},bg:'white'});
relic('grimoire','Book of Shadows','summoner',260,{turn:{rand:{n:1,from:PACT}},bg:'white'});
relic('chaosdie','Wand of Wonder','sorcerer',260,{open:{rand:{n:2,from:ARCANE}},bg:'white'});
relic('envenomed','Poisoner\'s Kit','rogue',260,{hit:{poi:1},bg:'white'});
relic('sparkgaunt','Spark Gauntlets','artificer',260,{hitn:{n:3,fx:{forge:1}},bg:'white'}); // +1 Forge once per turn, after your 3rd hit
relic('berseraxe','Berserker Axe','barbarian',280,{hitn:{n:2,fx:{str:1}},bg:'white'});
relic('sunblade','Sun Blade','paladin',280,{hit:{heal:1},bg:'white'});
relic('quiver','Quiver of Ehlonna','ranger',260,{open:{mark:1,markt:99},bg:'white'});
relic('magistaff','Staff of the Magi','wizard',300,{open:{rand:{n:1,from:HIGH.filter(x=>x!=='wish'),to:'p'},blk:6},bg:'white'}); // a high spell is shuffled into your DRAW pile (not your hand); Wish is excluded because it costs 0
relic('lute','Doss Lute','bard',260,{turn:{ins:3},bg:'white'});

// ---- GENERAL RELICS (any class can find these) ----
relic('Ration','Goodberries','any',200,{turn:{heal:2},bg:'white'});
relic('anvil','Dwarven Thrower','any',220,{open:{str:2},bg:'white'});
relic('heart','Belt of Giant Strength','any',150,{hp:20,bg:'white'});
relic('lamp','Efreeti Bottle','any',450,{turn:{nrg:1},bg:'white'});
relic('tome','Tome of Understanding','any',300,{turn:{draw:1},bg:'white'});
relic('vest','Mithral Armor','any',250,{turn:{blk:4},bg:'white'});
relic('vial','Drow Poison','any',180,{open:{poi:5},bg:'white'});
relic('mask','Staff of Withering','any',200,{open:{vuln:2,weak:2},bg:'white'});
relic('bagholding','Bag of Holding','any',250,{pots:2,bg:'white'});
relic('gauntlets','Gauntlets of Ogre Power','any',220,{hit:{blk:1},bg:'white'});
relic('sash','Boots of Speed','any',260,{hitn:{n:3,fx:{draw:1}},bg:'white'});
relic('spellbook','Spell Scroll','any',300,{turn:{rand:{n:1,from:L1}},bg:'white'});
relic('wandmm','Wand of Magic Missiles','any',200,{open:{add:['mmissile','mmissile']},bg:'white'});
relic('ringprot','Ring of Protection','any',240,{open:{blk:6},turn:{blk:2},bg:'white'});
relic('ringregen','Ring of Regeneration','any',280,{turn:{heal:3},bg:'white'});
relic('amulethealth','Amulet of Health','any',300,{hp:35,bg:'white'});
relic('amuletundying','Periapt of Wound Closure','any',450,{open:{und:1},bg:'white'}); // once per fight: survive lethal damage at 1 HP
relic('alchjug','Alchemy Jug','any',150,{open:{gpot:1},bg:'white'}); // gain a random potion at the start of every fight (if you have a free slot)
relic('dragonmail','Dragon Scale Mail','any',350,{open:{blk:12},turn:{blk:2},bg:'white'});
relic('wandfear','Wand of Fear','any',220,{open:{weak:3,sap:3},bg:'white'});
relic('cubeforce','Cube of Force','any',230,{open:{blk:15,keepblk:1},bg:'white'});
relic('ringspell','Ring of Spell Storing','any',200,{open:{rand:{n:2,from:L1,to:'p'}},bg:'white'});
relic('luckstone','Stone of Good Luck','any',230,{open:{draw:2,nrg:1},bg:'white'});

// ======================================================================
//  CLASSES
// ======================================================================
// CLASSES: name, hp, col (class colour), bg (background colour behind this class's portrait, its cards' art and its relics' art; '' = default from style.css), img (portrait path, optional), starting relic id, starting deck (card ids)
// bg examples: bg:'#ffd966'  bg:'black'  bg:'transparent'  bg:'#000000aa'. EVERY card, relic, potion and event also has its own bg (currently all 'white'); an item's own bg wins, and an empty bg:'' falls back to its class bg, then to the style.css default.
const CLASSES={
 knight:{name:'Fighter',img:'Images/Classes/Fighter.png',col:'#4a7fc1',bg:'gray',hp:90,relic:'Larmor',deck:'strike strike strike strike defend defend defend defend tactmind duel'},
 summoner:{name:'Warlock',img:'Images/Classes/Warlock.png',col:'#7b4fc4',bg:'white',hp:65,relic:'orb',deck:'strike strike strike defend defend defend blast blast wisp hexw'},
 sorcerer:{name:'Sorcerer',img:'Images/Classes/Sorcerer.png',col:'#d4502e',bg:'gray',hp:65,relic:'wand',deck:'strike strike strike defend defend defend defend fireball metamagic wildsurge'},
  rogue:{name:'Rogue',img:'Images/Classes/Rogue.png',col:'#3d9970',bg:'#424242',hp:75,relic:'picks',deck:'strike strike strike defend defend defend stab flurry dart dodge'},
 barbarian:{name:'Barbarian',img:'Images/Classes/Barbarian.png',col:'#d40000',bg:'white',hp:100,relic:'famhier',deck:'strike strike strike strike defend defend defend b_unarmored rage reckatk'},
 paladin:{name:'Paladin',img:'Images/Classes/Paladin.png',col:'#d4af37',bg:'white',hp:90,relic:'holysym',deck:'strike strike strike defend defend defend defend p_smite p_faith p_aura'},
 ranger:{name:'Ranger',img:'Images/Classes/Ranger.png',col:'#2e7d32',bg:'white',hp:75,relic:'bow',deck:'strike strike strike defend defend defend defend r_mark r_long r_poison'},
 wizard:{name:'Wizard',img:'Images/Classes/Wizard.jfif',col:'#2a7fd4',bg:'white',hp:75,relic:'wizbook',deck:'strike strike strike defend defend defend defend w_bolt w_prep w_ward'},
 bard:{name:'Bard',col:'#c2185b',img:'Images/Classes/Bard.webp',bg:'white',hp:75,relic:'inst',deck:'strike strike strike defend defend defend defend d_mock d_inspire d_jack'},
 artificer:{name:'Artificer',img:'Images/Classes/Artificer.webp',col:'#b87333',bg:'white',hp:95,relic:'forgehammer',deck:'strike strike strike defend defend defend defend a_bolt a_tinker a_infuse fates'},
};

// ======================================================================
//  POTIONS  (used from the battle screen on your turn, free)
// ======================================================================
// POTIONS: used from the battle screen on your turn, free
// POTION TEXT: add txt:N to a potion to choose the wording shown when it is used (no txt = 1).
//   {you} = whoever used it ("You" / the opponent's name), {foe} = the other player. Edit the words freely.
//   1 = a potion you drink on yourself   2 = a potion that hits the other player   3 = shared potion (affects both; names nobody)
const POTION_TXT={1:'{you} drank',2:'{you} fed to {foe}',3:'Shared potion'};
const POTIONS={
 // price p = shop price (0 = never sold). Image files are Images/Potions/<id>.png
 heal:{n:'Potion of Healing',p:40,fx:{heal:20},bg:'white',},
 superheal:{n:'Potion of Superior Healing',p:75,fx:{heal:40},bg:'white',img:'Images/Potions/superheal.png'},
 str:{n:'Potion of Giant Strength',p:50,fx:{str:3},bg:'white'},
 fire:{n:'Alchemist\'s Fire',p:45,fx:{dmg:20},bg:'white',txt:2},
 blk:{n:'Potion of Resistance',p:35,fx:{blk:15},bg:'white'},
 nrg:{n:'Potion of Speed',p:50,fx:{nrg:2,draw:2},bg:'white'},
 invis:{n:'Potion of Invisibility',p:55,fx:{blk:8,weak:2},bg:'white'},
 heroism:{n:'Potion of Heroism',p:50,fx:{heal:5,blk:10,str:1},bg:'white'},
 poison:{n:'Potion of Poison',p:45,fx:{poi:8},bg:'white',txt:2},
 acid:{n:'Vial of Acid',p:40,fx:{dmg:10,vuln:2},bg:'white',txt:2},
 gaseous:{n:'Potion of Gaseous Form',p:45,fx:{blk:20,keepblk:1},bg:'white'},
 sharp:{n:'Oil of Sharpness',p:55,fx:{ins:5},bg:'white'},
 firebreath:{n:'Potion of Fire Breath',p:55,fx:{dmg:6,hits:3},bg:'white',txt:2},
 philter:{n:'Philter of Love',p:50,fx:{weak:2,sap:4},bg:'white',txt:2},
 vitality:{n:'Potion of Vitality',p:90,fx:{mhp:3,heal:10},bg:'white'},
 clairv:{n:'Potion of Clairvoyance',p:70,fx:{peek:1,draw:1},bg:'white'},
 wormpoison:{n:'Purple Worm Poison',p:70,fx:{dmg:6,poi:10},bg:'white',txt:2}
};

// ======================================================================
//  EVENTS  (no-fight encounters)
// ======================================================================
// EVENTS (no-fight encounters). Add img:'path' for the picture (default Images/Events/<title-with-dashes>.png). Add once:1 to an event to make it appear at most once per match. Option = [label, effect]. Effect keys: gold, mhp (max HP; gains from encounters are capped, see CFG.evHpCap), relic, pot, card, rm (remove a card). Renamed an event? Set img:'Images/Events/old-name.png' to keep its picture.
// EVENT TOOLS: show:N = only N random options are offered each time (not always all of them). roll:[{say:'text',fx:{...}},...] on an option = one random outcome (repeat an entry to make it likelier; ROLL(n,outcome) repeats for you). next:{x:'text',o:[[label,fx],...]} on an option = opens a follow-up screen. gen:()=>({x,o}) = builds a fresh randomized encounter every time it appears (used by the puzzles). bot:{p,win,lose} = how the Bot plays a puzzle (it succeeds with chance p).
// every general relic: used by the once-only encounters that let you CHOOSE a relic
const RELIC_POOL=Object.keys(RELICS).filter(k=>RELICS[k].p&&RELICS[k].cls==='any');
const ROLL=(n,o)=>Array(n).fill(o); // ROLL(5,{say,fx}) = that outcome 5 times in a roll list (a d20 table: 1 = disaster, 20 = jackpot)
const RIDDLES=[
 {q:'I speak without a mouth and hear without ears. I have no body, but I come alive with the wind. What am I?',a:'An echo',w:['A ghost','A bard','A shadow']},
 {q:'The more of me you take, the more you leave behind. What am I?',a:'Footsteps',w:['Gold','Rope','Smoke']},
 {q:'What has to be broken before you can use it?',a:'An egg',w:['A key','A coin','A sword']},
 {q:'I have cities but no houses, mountains but no trees, and water but no fish. What am I?',a:'A map',w:['A dragon','A kingdom','A mirror']},
 {q:'What walks on four legs in the morning, two at noon and three in the evening?',a:'A person',w:['A dragon','A horse','A spider']}
];
const EVENTS=[
 {t:'Shady Merchant',img:'Images/Events/shady-merch.webp',show:3,x:'A hooded figure in the corner of the tavern whispers about a rare relic. "Not here. Over there."',o:[['Pay 100 gold for a random relic',{gold:-100,relic:1}],['Buy a "totally not cursed" ring (-50 gold, a random relic, gain Greed)',{gold:-50,relic:1,card:['greed']}],['Buy a mystery potion (-40 gold)',{gold:-40,pot:1}],['Haggle (-60 gold, roll for a deal)',{gold:-60,roll:[{say:'The merchant folds. "Fine, fine, take it!"',fx:{relic:1}},{say:'He sighs and shoves a flask at you.',fx:{pot:1}},{say:'He sighs and shoves a flask at you.',fx:{pot:1}}]}],['Walk away',{}]],bg:'white'},
 {t:'Healing Spring',x:'Clear water bubbles from the stone.',o:[['Drink (+3 max HP)',{mhp:3}],['Fill a flask (free potion)',{pot:1}]],bg:'white'},
 {t:'Cursed Anvil',img:'Images/Events/cursed-altar.png',x:'A blackened anvil hums with dark power. Coins are stacked on it, and the hammer beside it is still warm.',o:[['Take 200 gold, lose 8 max HP',{gold:200,mhp:-8}],['Hammer a card out of existence (remove one)',{rm:1}]],bg:'white'},
 {t:'Old Library',show:3,x:'Dusty shelves hide forgotten techniques. A sign reads: Do not summon anything in the reading room.',o:[['Study (free random card)',{card:1}],['Sell the books (+80 gold)',{gold:80}],['Copy a spell from a spellbook (a random level 1 spell)',{rcard:L1}],['Search the restricted section (a random spell, gain a curse)',{rcard:ARCANE,curse:1}]],bg:'white'},
 {t:'Forbidden Tome',x:'A book bound in chains whispers your name.',o:[['Read it (free relic, but gain a curse)',{relic:1,curse:1}],['Burn it (+60 gold)',{gold:60}]],bg:'white'},
 {t:'Dark Bargain',show:2,x:'A devil in a tailored suit slides a contract across the table. "Just a small price. Read the fine print if you like."',o:[['Sign it (+300 gold, gain a curse)',{gold:300,curse:1}],['Read the fine print (a free random relic, lose 4 max HP)',{relic:1,mhp:-4}],['Refuse',{}]],bg:'white'},
 {t:'Martial Weapon Training',x:'A retired sergeant offers to drill you with every blade in the armoury.',o:[['Train (a random weapon card joins your deck)',{rcard:WEAPONS}],['Refuse',{}]],bg:'white'},
 {t:'Learn to Sing',x:'A traveling minstrel offers to teach you a tune or two.',o:[['Learn (a random song joins your deck)',{rcard:SONGS}],['Refuse',{}]],bg:'white'},
 {t:'Spell Scroll',x:'You find a sealed scroll crackling with magic.',o:[['Read it (a random level 1 spell joins your deck)',{rcard:L1}],['Leave it',{}]],bg:'white'},
 {t:'Wandering Blacksmith',x:'A dwarf with a portable forge offers his services by the roadside.',o:[['Have a card reforged away (remove a card)',{rm:1}],['Buy a masterwork weapon (-120 gold, a random weapon joins your deck)',{gold:-120,rcard:WEAPONS}],['Walk on',{}]],bg:'white'},
 {t:'Haunted Crypt',show:3,x:'A crypt door creaks open. Treasure glints inside, and something rustles in the dark.',o:[['Loot it (+250 gold, gain a curse)',{gold:250,curse:1}],['Search the sarcophagi carefully (a free random potion)',{pot:1}],['Wake a skeleton and bargain with it (roll)',{roll:[{say:'The skeleton rattles and hands you a coin purse.',fx:{gold:150}},{say:'It offers you a dusty book. Pages rustle like bones.',fx:{card:1}},{say:'It pours a green vial into your hand and bows.',fx:{pot:1}}]}],['Leave',{}]],bg:'white'},
 {t:'Fey Crossing',x:'A smiling fey merchant steps out of the mist and names a price.',o:[['Trade away some vitality (-6 max HP, a free relic)',{mhp:-6,relic:1}],['Accept a small gift (a random potion)',{pot:1}],['Decline',{}]],bg:'white'},
 {t:'Mimic Chest',show:3,x:'A suspiciously well-kept chest sits in the middle of the corridor. It has teeth.',o:[['Open it (+150 gold, lose 10 max HP)',{gold:150,mhp:-10}],['Smash it from afar (+50 gold)',{gold:50}],['Poke it with a ten-foot pole (roll)',{roll:[{say:'The mimic spits out a handful of coins.',fx:{gold:120}},{say:'The mimic spits out a vial, then your pole.',fx:{pot:1}},{say:'The mimic bites the pole in half and sulks off. You pick up the coins it dropped.',fx:{gold:50}}]}],['Leave it alone',{}]],bg:'white'},
 {t:'Travelling Alchemist',x:'A cart of bubbling flasks rattles to a stop beside you.',o:[['Buy a mystery flask (-40 gold, a random potion)',{gold:-40,pot:1}],['Buy a Healing Potion (-60 gold)',{gold:-60,pot:'heal'}],['Move on',{}]],bg:'white'},
 {t:"Adventurers' Guild",img:'Images/Events/adventurers.webp',x:'Veteran guild trainers offer coaching and contracts to weary travellers.',o:[['Pay for training (-100 gold, +4 max HP)',{gold:-100,mhp:4}],['Take a guild contract (a free random card)',{card:1}],['Pass by',{}]],bg:'white'},
 {t:'Wishing Well',x:'Coins glitter at the bottom of an old stone well.',o:[['Throw in some coins (-60 gold, a random relic)',{gold:-60,relic:1}],['Drink from it (+3 max HP)',{mhp:3}],['Walk away',{}]],bg:'white'},
 {t:'Arena Challenge',show:3,x:'The crowd roars. "Are you not entertained?" A champion in the town arena offers a friendly duel for a purse of gold.',o:[['Fight (+200 gold, lose 6 max HP)',{gold:200,mhp:-6}],['Watch and learn (a free random card)',{card:1}],['Bet on the champion (-40 gold, roll)',{gold:-40,roll:[{say:'The champion wins! Your bet pays double.',fx:{gold:120}},{say:'The champion wins! Your bet pays double.',fx:{gold:120}},{say:'Upset! Your bet is lost, but a coin purse falls from the crowd.',fx:{gold:25}}]}],['Leave',{}]],bg:'white'},
 {t:'Goblin Market',x:'A noisy market of stolen goods. Three stalls catch your eye.',show:3,o:[['Buy a potion (-40 gold)',{gold:-40,pot:1}],['Buy a card (-70 gold, a random card)',{gold:-70,card:1}],['Sell a trinket (+60 gold)',{gold:60}],['Buy a charm (-150 gold, a random relic)',{gold:-150,relic:1}],['Buy a tonic (-50 gold, +2 max HP)',{gold:-50,mhp:2}]],bg:'white'},
 {t:'Lost Spellbook',x:'A water-stained spellbook lies open on a fallen log.',o:[['Read the safe pages (a random level 1 spell joins your deck)',{rcard:L1}],['Read the forbidden pages (a random spell, gain a curse)',{rcard:ARCANE,curse:1}],['Leave it',{}]],bg:'white'},
 {t:'Gnomish Workshop',x:'Gears whirr in a cluttered workshop. A gnome offers to tinker with your gear.',o:[['Overhaul your kit (-60 gold, +3 max HP)',{gold:-60,mhp:3}],['Study the blueprints (a random Artificer card joins your deck)',{rcard:FORGECARDS}],['Take a prototype potion',{pot:1}],['Leave',{}]],bg:'white'},
 {t:'Armoury Raid',x:'An abandoned armoury lies open, its racks still full.',o:[['Choose one of three weapons',{choose:WEAPONS,of:3}],['Leave',{}]],bg:'white'},
 {t:"Wizard's Tower",x:'A tower door stands ajar. Floating books drift past, offering themselves.',o:[['Choose one of three spells',{choose:L1,of:3}],['Leave',{}]],bg:'white'},
 {t:'Bardic Hall',x:'A tavern hall rings with song. The bard waves you over.',o:[['Choose one of three songs',{choose:SONGS,of:3}],['Leave',{}]],bg:'white'},
 {t:'Dragon Hoard',x:'A sleeping dragon lies on a mountain of gold. You could take the lot, or just a few coins.',o:[['Take the whole hoard (+400 gold, gain Greed)',{gold:400,card:['greed']}],['Take a few coins (+60 gold)',{gold:60}]],bg:'white'},
 {t:'Hall of Heroes',x:'A crowd chants your name and offers you a laurel crown. Surely you deserve it.',o:[['Take the title (a free relic, gain Pride)',{relic:1,card:['pride']}],['Stay humble (+2 max HP)',{mhp:2}]],bg:'white'},
 {t:'Inn of Rest',x:'A warm bed, a roaring fire and a full larder. The road can wait.',o:[['Stay a while (+6 max HP, gain Sloth)',{mhp:6,card:['sloth']}],['Keep walking',{}]],bg:'white'},
 {t:'Subclass',x:'A wandering master offers to teach you the secrets of another calling. Choose a path, then learn one of its techniques.',show:3,o:[['Fighter',{sub:'knight'}],['Warlock',{sub:'summoner'}],['Sorcerer',{sub:'sorcerer'}],['Rogue',{sub:'rogue'}],['Barbarian',{sub:'barbarian'}],['Paladin',{sub:'paladin'}],['Ranger',{sub:'ranger'}],['Wizard',{sub:'wizard'}],['Bard',{sub:'bard'}],['Artificer',{sub:'artificer'}]],bg:'white'},
 {t:'Deck of Many Things',once:1,x:'While exploring a Dungeon, you find an old chest, inside is a deck of cards.',o:[['Take (Get the relic deck of many things)',{relic:'domt'}],['Walk Away',{}]],bg:'white'},
 // ---- more once-only encounters (each appears at most once per match) ----
 {t:"Genie's Lamp",once:1,x:'You rub a dented brass lamp. A genie pours out of it, arms crossed. "One wish. Choose carefully."',o:[['Wish for riches (+350 gold)',{gold:350}],['Wish for power (a random relic)',{relic:1}],['Wish for the impossible (the Wish card joins your deck, but the genie twists it: gain a curse)',{card:['wish'],curse:1}],['Let him go',{}]],bg:'white'},
 {t:"Dragon's Vault",once:1,x:'Behind a cracked stone door lies a vault of relics. The wyrm that guarded it is long gone. You can carry only one.',o:[['Take one of three relics',{choose:RELIC_POOL,of:3}],['Fill your pockets with coins instead (+300 gold)',{gold:300}]],bg:'white'},
 {t:"Archmage's Study",once:1,x:'A dead wizard\'s study, his notes still glowing. The high-level spells are written in a dangerous hand.',o:[['Copy one of three high-level spells (gain a curse from the strain)',{choose:HIGH,of:3,curse:1}],['Copy a safe level 1 spell',{rcard:L1}],['Leave the notes',{}]],bg:'white'},
 {t:"Thieves' Guild",once:1,x:'A hooded guildmaster slides a coin across the table. "You look like someone who knows how to get things done."',o:[['Join the guild (a free relic, gain Debt)',{relic:1,card:['debt']}],['Take a job (+180 gold, gain a curse)',{gold:180,curse:1}],['Buy a lockpick set (-60 gold, a random potion)',{gold:-60,pot:1}],['Walk away',{}]],bg:'white'},
 {t:'The Great Forge',once:1,x:'A dwarven master smith works a forge that burns white-hot. He eyes your gear and grunts.',o:[['Commission a masterwork hammer (-150 gold, the Dwarven Thrower relic)',{gold:-150,relic:'anvil'}],['Melt down a card for a weapon (remove a card, a random weapon joins your deck)',{rm:1,rcard:WEAPONS}],['Learn his craft (a random Artificer card joins your deck)',{rcard:FORGECARDS}],['Leave',{}]],bg:'white'},
 {t:"Green Hag's Cottage",once:1,x:'Smoke curls from a crooked cottage. A hag stirs a cauldron and grins with too many teeth.',o:[['Make a bargain (-8 max HP, choose one of three relics)',{mhp:-8,choose:RELIC_POOL,of:3}],['Drink her brew (a free random potion)',{pot:1}],['Back away slowly',{}]],bg:'white'},
 {t:'Rust Monster',once:1,x:'A rust monster lumbers out of the dark, antennae twitching at your gear. It seems more hungry than hostile.',o:[['Feed it a card (remove one)',{rm:1}],['Bribe it with gold (-80 gold, a random relic)',{gold:-80,relic:1}],['Slip away',{}]],bg:'white'},
 {t:'The Two Sentinels',once:1,bot:{p:.8,win:{relic:1},lose:{curse:1}},x:'Two stone doors, two talking statues.',o:[],
  // Truth and lies puzzle, randomized every time. Hint: ask a sentinel what the OTHER one would say, then pick the opposite door.
  gen(){const N=['left','right'],safe=rnd([0,1]),liar=rnd([0,1]),dn=k=>`<b>${N[k].toUpperCase()}</b>`,
   points=g=>g===liar?1-safe:safe, // the door sentinel g points to when asked: "Which door is safe?"
   door=k=>[`Open the ${N[k]} door`,{next:{x:k===safe?`You open the ${N[k]} door. <b>Treasure!</b> A relic glitters on a velvet cushion.`:`You open the ${N[k]} door. <b>A pit of curses!</b> Something dark clings to you as you scramble out.`,o:[['Continue',k===safe?{relic:1}:{curse:1}]]}}],
   doors=pre=>({x:`${pre}<br><br>Now choose a door.`,o:[door(0),door(1)]}),
   q1=g=>[`Ask the ${N[g]} sentinel: "Which door is safe?"`,{next:doors(`The ${N[g]} sentinel points to the ${dn(points(g))} door.`)}],
   q2=g=>{const rep=g===liar?1-points(1-g):points(1-g);return [`Ask the ${N[g]} sentinel: "Which door would the OTHER sentinel say is safe?"`,{next:doors(`The ${N[g]} sentinel says the other one would point to the ${dn(rep)} door.`)}]};
   return{x:`Two stone doors stand side by side, each flanked by a talking statue. Behind one door is a treasure, behind the other a pit of curses. <b>One sentinel always tells the truth. The other always lies.</b> You may ask ONE sentinel ONE question.`,o:[q1(0),q1(1),q2(0),q2(1),['Ignore them and pick a door',{next:doors('You decide to trust your luck.')}]]}},bg:'white'},
 {t:"Sphinx's Riddle",once:1,bot:{p:.65,win:{relic:1},lose:{curse:1}},x:'A sphinx blocks the passage.',o:[],
  gen(){const R=rnd(RIDDLES);return{x:`A sphinx lounges across the passage, tail twitching. "Answer correctly and you may pass with a gift. Answer wrongly and... well. Ask my claws."<br><br><i>${R.q}</i>`,o:sh([R.a,...R.w]).map(a=>[a,{next:a===R.a?{x:`"Correct," purrs the sphinx. "How clever." She drops a relic at your feet.`,o:[['Continue',{relic:1}]]}:{x:`"Wrong," says the sphinx, and her claws flash. A curse follows you out.`,o:[['Continue',{curse:1}]]}}])}},bg:'white'},
 {t:'The Dungeon Master',once:1,x:'A figure peeks over a tall screen and slides a die across the table. \"Roll for it.\"',o:[['Roll a d20 (the DM is watching)',{roll:[{say:'<b>Natural 1.</b> The DM winces. \"Oh no.\"',fx:{card:['nat1']}},...ROLL(9,{say:'You roll a decent number. The DM nods and slides you some gold.',fx:{gold:100}}),...ROLL(9,{say:'A great roll! The DM grins and hands you a relic from behind the screen.',fx:{relic:1}}),{say:'<b>Natural 20!</b> The table erupts. The DM sighs and hands you everything.',fx:{relic:1,card:['nat20']}}]}],['Take the DM\'s sympathy gold (+200 gold)',{gold:200}],['Ask for a retcon (remove a card)',{rm:1}]],bg:'white'},
 {t:'Goblin Dice Game',x:'Three goblins crouch over a pile of bones and coins. One of them waves you in. \"Roll, roll!\"',o:[['Bet 50 gold on a d20',{gold:-50,roll:[{say:'<b>Natural 1.</b> The dice shatter and the goblins cackle. A curse falls on you.',fx:{card:['burden']}},...ROLL(5,{say:'Low roll. The goblins keep most of your bet.',fx:{gold:25}}),...ROLL(8,{say:'Even money. You win your bet back.',fx:{gold:50}}),...ROLL(5,{say:'High roll! The goblins grumble and pay out.',fx:{gold:150}}),{say:'<b>Natural 20!</b> The goblins gasp and hand over their lucky charm.',fx:{relic:1,gold:100}}]}],['Watch and learn (a free random card)',{card:1}],['Walk away',{}]],bg:'white'},
 {t:'Tavern',show:3,x:'You all meet in a tavern. The fire crackles, the stew is questionable and a hooded stranger sits in the corner.',o:[['Buy the house a round (-40 gold, a free random potion)',{gold:-40,pot:1}],['Take a job from the quest board (+120 gold)',{gold:120}],['Arm-wrestle the dwarf (roll)',{roll:[{say:'<b>You win!</b> The dwarf buys you a drink and slips you a trinket.',fx:{relic:1}},{say:'The dwarf slams your arm down, then feels bad and gives you a potion.',fx:{pot:1}},{say:'The dwarf slams your arm down, then feels bad and gives you a potion.',fx:{pot:1}}]}],['Sing on the table (a random song joins your deck)',{rcard:SONGS}],['Start a bar fight (roll)',{roll:[{say:'You win the brawl and loot the losers.',fx:{gold:150}},{say:'You get thrown out. Everything hurts. You find a few coins in the street.',fx:{mhp:-3,gold:60}}]}],['Talk to the hooded stranger (a free random card)',{card:1}]],bg:'white'},
 {t:'Bridge Troll',show:3,x:'A troll sits under the only bridge. \"Who goes there? Pay the toll or answer my riddle.\"',o:[['Pay the toll (-40 gold, a free random potion)',{gold:-40,pot:1}],['Answer his riddle (roll)',{roll:[{say:'\"Correct!\" the troll grumbles and hands over a trinket.',fx:{relic:1}},{say:'\"WRONG!\" he roars, and throws you off the bridge. You land on a patch of coins.',fx:{gold:40,mhp:-2}}]}],['Fight for the bridge (+200 gold, lose 6 max HP)',{gold:200,mhp:-6}],['Show him a shiny rock (a free random card)',{card:1}]],bg:'white'},
 {t:'Kobold Trap Room',show:3,x:'The corridor is littered with suspicious pressure plates. A tiny sign in Draconic reads: HELLO.',o:[['Disarm the traps (roll)',{roll:[{say:'<b>Click.</b> The traps open and spill their loot.',fx:{gold:180}},{say:'You disarm them and find a hidden compartment.',fx:{pot:1}},{say:'One dart gets you, but the loot was worth it.',fx:{gold:120,mhp:-2}}]}],['Leap across (roll)',{roll:[{say:'You clear the plates and grab the shiny thing at the end.',fx:{relic:1}},{say:'You land in a pit, but the pit has treasure in it.',fx:{gold:80}}]}],['Search for loot (a free random card)',{card:1}],['Smash the trigger plate (+60 gold)',{gold:60}]],bg:'white'},
 {t:'Wolf Cub',img:'Images/Events/wolf-cub.jpeg',x:'A baby wolf sits in the road, covered in leaves. It looks lost, and it is already trying to eat your boot.',o:[['Adopt it (two Wolf Bite cards join your deck)',{card:['wolfbite','wolfbite']}],['Feed it and leave (a free random potion)',{pot:1}]],bg:'white'},
 {t:'Cursed Ring',x:'A plain gold ring rests on a pedestal. It seems to whisper your name.',o:[['Put it on (a free relic, gain Greed)',{relic:1,card:['greed']}],['Pocket it for sale (+150 gold)',{gold:150}],['Drop it in the lava (remove a card)',{rm:1}]],bg:'white'},
 {t:'Sword in the Stone',once:1,x:'A rusted sword is buried to the hilt in a mossy boulder. A faded inscription reads: for the rightful hero.',o:[['Try to pull it free (roll)',{roll:[{say:'<b>It slides free!</b> A relic gleams in your hand.',fx:{relic:1}},{say:'It does not budge. You strain a muscle, but find coins in the moss.',fx:{mhp:-2,gold:60}},{say:'It does not budge. You strain a muscle, but find coins in the moss.',fx:{mhp:-2,gold:60}}]}],['Pry out the jewel in the hilt (+250 gold, gain a curse)',{gold:250,curse:1}],['Study the inscription (a free random card)',{card:1}]],bg:'white'},
 {t:'Doppelganger',once:1,x:'Your reflection steps out of a mirror and copies your stance perfectly. It will teach you its tricks, for a price.',o:[['Study its moves (a free random card)',{card:1}],['Take its copied gear (a free relic, gain Doubt)',{relic:1,card:['doubt']}],['Shatter the mirror',{}]],bg:'white'}
];

// ======================================================================
//  SETTINGS  (prices, rarity weights, rules, image folders)
// ======================================================================
// Prices, rarity weights [common, uncommon, rare], and rules. evHpCap = the most max HP a player can gain from encounters over a whole match (stops HP snowballing; losses never count)
const CFG={strDecay:1,shopSize:7,shopClassMin:2,strPct:0.1,evHpCap:12,gold:1000,win:3,cardPrice:[50,90,160],pot:60,event:80,remove:75,pull:100,shopW:[60,32,8],pullW:[30,40,30],rewW:[55,35,10],rewGold:400,winBonus:300};
// IMAGES: nothing to configure. Drop PNG files into these folders, named after the id (white box if the file is missing).
// A card/relic/class/potion/event can override its path with img:'Images/whatever.png' (cards: 9th argument of card()).
// Status icons (Images/Status/<key>.png): str blk vuln weak poi nrg draw heal hp lose gold hit dmg disc nx create rand sly eot peek dump sap mark ins und forge
// Events use Images/Events/<title in lowercase with dashes>.png, e.g. 'Healing Spring' -> healing-spring.png
const IMGDIR={cards:'Images/Cards/',relics:'Images/Relics/',classes:'Images/Classes/',potions:'Images/Potions/',status:'Images/Status/',events:'Images/Events/'},IMGEXT='.png';
/* ============================ END OF EDIT SECTION ============================ */
