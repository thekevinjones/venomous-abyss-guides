// The script, one entry per step. The narration is generated from it sentence by sentence; AUD holds the length of each
// spoken sentence in seconds, and the timings are worked out from those. A sentence written as [text, seconds] holds that
// much longer while the scene plays something out.
const SCRIPT=[
['intro',[
 "Ula'tek, Mythic: three stages and an intermission, and nearly all of it is about eggs.",
 "Stage one is on the main platform: two sets of eggs, two tentacle soaks for each, then the first damage window.",
 "Stage two splits the raid onto two side ledges.",
 "The intermission is eight tentacle soaks in a fixed order, and it breaks the platform into four.",
 "Stage three is four platforms, destroyed one after another.",
 "Every assignment here is from our own note: find your name under the steps to highlight your position."]],
['room',[
 "The main platform is an octagon over venom, with eight world markers on the rim.",
 "North: star and circle. East: skull and moon. South: diamond and triangle. West: square and cross.",
 "Ula'tek rises on the north rim. Her tail is a second target, and it does not stay beside her.",
 "One tank in front of her, one following the tail: an empty spot is raid damage.",
 "Everyone else starts loosely spread in the middle, ready for the eggs."]],
['eggs',[
 "Eight eggs drop on the pull, each inside a hardened shell that has to be broken first.",
 "Walk over a broken one and you carry it, taking heavy damage every second.",
 "Two carriers within three yards of each other: the eggs hatch into Vipers.",
 "Venom does the same, so a wave through an egg carrier is also a Viper.",
 ["The safe way out is a tentacle slam: carry the egg into the soak and it pops into a weak Rawling.",1],
 "After your egg pops you take triple egg damage for 20 seconds, so nobody carries twice in a row."]],
['pickup',[
 "At 0:30 the call is pick up egg, and eight carriers take one each.",
 "The platform is cut into four quadrants: melee at the boss, then left, right and far.",
 "Each quadrant has a centre carrier and an edge carrier.",
 ["First the melee quadrant, then the left.",1.5],
 ["Then the right quadrant, and the far one.",1.5],
 "If your quadrant has only one egg, the centre carrier finds a spare somewhere else.",
 ["Four backups step in if a carrier is dead or late.",1.5]]],
['fester',[
 ["A Blightscale Wretch hatches in the middle of the platform, and a ghost of her tail fires a beam at it: the tank on the tail steps in front and blocks it.",1],
 "We pull it to the first tentacle soak, and at 0:37 it casts Fester Burst: a bubble, ten yards around it.",
 "Everyone stands inside the bubble. Outside it is a heavy hit and a twelve second poison.",
 ["The eight carriers spread around the add in fixed spots, more than three yards apart.",1.5],
 "We kill it before it can cast again, so each Wretch only gets one bubble."]],
['soaks',[
 "Spectral Coils: her tail comes up beside two marked circles, and its tank goes with it.",
 "It slams them three seconds apart, and each slam hits less for every player standing in the circle.",
 ["Right soak number one, at 0:40: five carriers spread in with their eggs.",1.5],
 ["Five fillers get in, anywhere in the circle.",1.5],
 ["Left soak number two, at 0:43: the other three carriers spread in with theirs.",1.5],
 ["Six fillers get in with them.",1.5],
 ["Each slam pops the eggs inside it into Rawlings.",1.5],
 "Soaking one slam means you do not count for the next, which is why there are two groups.",
 "The first set can come on either side: moon then skull on the east, or cross then square on the west."]],
['waves',[
 "Between the egg sets come Caustic Waves: she pulls one wing back, and a wave crosses the platform from that side.",
 ["Run to the other side, then back: the next wave comes from the opposite wing, and on Mythic her tail adds three smaller ones. Every hit stacks a poison, and a wave through an egg carrier is a Viper.",1],
 "The Wretch is already dead, so there is no second Fester Burst at 1:07.",
 "Mother's Wrath knocks her tank back and stacks Stone Venom: the other tank taunts after each one, at about 1:01 and 1:46, and they trade places.",
 "A new Wretch comes with the second eggs."]],
['set2',[
 ["The second set of eight eggs lands at about 1:45, with a new Wretch in the middle. The ghost fires again, and this time the other tank blocks it.",1],
 "We pull it to the first soak, at triangle. At 1:48 it casts Fester Burst: spread around the add again, in the same spots.",
 "Melee carriers already hold their eggs. Ranged carriers pick up at 1:50, straight after the burst.",
 "Carry them through the waves to the south side.",
 "The second soaks are always there: number one at triangle at 2:14, number two at diamond at 2:17.",
 ["The same lists as before: egg carriers spread in, fillers get in.",1.5],
 "The Wretch dies before it can cast again, then dodge waves at 2:26.",
 "Then Rage of the Shackled: her heart takes double damage for 20 seconds. The target is 66% or lower."]],
['sides',[
 "At 2:54 she dives, and the raid splits in two.",
 ["Left side, go square.",4],
 ["Right side, go moon.",4],
 ["Take the warlock gateway at your marker across the venom to your ledge: one tank and two healers on each.",1.5],
 "The note calls Cookie at 2:55: that is your healthstone."]],
['ledge',[
 "Each ledge has a Doomscale Warden, a cauldron at the top of the stairs, and eggs in two sections.",
 "While the Warden lives the eggs are protected, and its Malice cast has to be interrupted.",
 "Break the first three egg shells by 3:12, then stack on the Warden in the egg clump.",
 "Grasping Fangs tethers six players. Breaking a tether puts Blight Vein on the whole raid, both sides.",
 ["At 3:25 the call is defensives into stack: one player breaks first, then the other five together at 3:33.",1],
 "With the Warden dead, the small eggs are picked up at 3:42.",
 ["Seven carriers on the left ledge.",2.5],
 ["Eight on the right.",2.5],
 ["Stay three yards apart, in lanes, and drop them into the cauldron together on the way to the second section.",2],
 "The Rawlings that hatch enrage after 25 seconds, so kill them first. A potion is called at 3:49."]],
['bigeggs',[
 "Each side has two big Doomscale Eggs, and they go last: picking one up starts every small egg left on that side hatching.",
 "A big egg hatches 20 seconds after pickup, so both are picked up at 4:20 and go into the cauldron together at 4:32.",
 ["On the left, one carrier runs back to the first section for the far egg at about 4:10, and another takes the close egg.",1],
 ["The right ledge does the same.",2.5],
 ["In the cauldron each one becomes a Weakened Doomscale. Outside it, a Ravenous Doomscale stuns the raid for 20 seconds.",1],
 "Mark the four adds and interrupt Anguished Cry: it stuns for six seconds.",
 ["Each add has one kicker who also marks it, and two more behind: moon and cross on the left.",2],
 ["Skull and diamond on the right.",3],
 "The casts come 15 seconds apart, and each add has three of them to cover."]],
['back',[
 ["After the first kick, at 4:41, everyone takes the gateway back to the main platform.",2],
 "The four Doomscales come too, parked two on each side of her, and their kicks carry on.",
 "This is the second damage window, and where Method's plan uses Bloodlust. The target is 44% or lower."]],
['inter',[
 "The intermission is eight tentacle slams in a fixed order, with an egg to carry into each.",
 "Three groups, each soaking in its own area. At 5:37, preposition at your marker.",
 ["Yellow, at star.",2.5],
 ["Purple, at diamond.",2.5],
 ["Blue, at square.",2.5],
 ["There are three patterns, called by a macro from the first slam. This is pattern one.",3],
 ["Star, diamond, square, skull, triangle, circle, cross, moon: yellow, purple, blue, yellow, purple, yellow, blue, purple.",7],
 "Patterns two and three use the same groups in a different order: both are on the card.",
 "After the last slam the platform shatters into four pieces."]],
['p3',[
 "Stage three: she destroys the platforms one at a time. North first, then west, south and east.",
 "The whole raid stacks in the middle of the platform she is on, and moves on before Circling Prey destroys it.",
 "Serpent's Bite hits two players, who stack on the leech spot.",
 "The assigned group stands in both venoms and leeches it off within 15 seconds. Otherwise the bitten turn to stone, and that is a wipe.",
 ["Soak one, 6:43, on the north platform: three leechers and one backup.",3],
 "A backup steps in when one of the leechers is the one bitten.",
 ["Every leecher gets Volatile Purge: five seconds later a wave fires along their arrow. Never point it through the raid.",3],
 ["Soak two, 7:47, on the west platform: three leechers and one backup.",6],
 ["The south platform has no bite: kill the Shriekers and interrupt Vicious Echoes.",2],
 ["Soak three, 9:31, on the east platform: three leechers and one backup.",7],
 "Then the last damage window: she has to die before the final platform goes."]],
['recap',[
 "Eight carriers, one egg each, never within three yards of another carrier.",
 "Inside the bubble for every Fester Burst; carriers spread around the add.",
 "Two soaks per egg set: carriers spread in, fillers get in.",
 "Left goes square, right goes moon.",
 "Defensives for the Fangs break; small eggs at 3:42, big eggs at 4:20, in the cauldron at 4:32.",
 "Kick your marked Doomscale, then gate back at 4:41.",
 "Intermission: yellow at star, purple at diamond, blue at square.",
 "Stage three: stack, leech the bite, and point your arrow away from the raid."]]
];
// Pacing: a sentence takes as long as it is spoken (at least MINS), plus HOLDK of its written hold; GAP between sentences, EDGE at each end of a step.
const MINS=1.7, HOLDK=.5, GAP=.3, EDGE=.5;
const AUD=[[5.1,6.01,2.72,4.71,3.24,4.55],[4.08,7.8,5.13,4.18,3.27],[4.16,4.11,3.59,3.73,5.1,5.01],[3.8,5.09,2.67,2.1,1.97,3.95,2.39],[7.2,6.52,4.64,3.94,3.47],[4.61,4.99,4.39,2.27,4.55,1.19,2.41,4.16,4.98],[5.84,10.24,4.03,8.48,1.8],[7.52,7.28,5.56,1.9,6.08,3.86,4.04,6.58],[3.1,1.52,1.44,4.93,3.31],[4.8,4.18,4.21,5.69,6.75,3.34,1.58,0.81,5.07,6.48],[6.17,6.64,6.27,1.34,6.21,3.88,4.85,1.55,3.68],[4.9,4.5,6.52],[4.43,4.86,1.18,1.33,1.14,4.6,11.06,4.43,3.14],[5.96,5.24,3.11,7.41,4.61,2.54,6.08,4.8,4.17,4.85,4.0],[3.95,3.6,3.34,1.9,6.46,2.85,4.0,4.56]];
const TIM=[]; let _t=0;
SCRIPT.forEach(([id,ss],si)=>{ const st={id,t0:+_t.toFixed(2),se:[]}; _t+=EDGE;
  ss.forEach((x,xi)=>{ const s=Array.isArray(x)?x[0]:x, hold=Array.isArray(x)?x[1]:0, est=Math.max(2.4,s.split(' ').length/3.1+.6), d=(typeof AUD==='undefined'?est:Math.max(AUD[si][xi],MINS))+hold*HOLDK;
    st.se.push([+_t.toFixed(2),+(_t+d).toFixed(2),s]); _t+=d+GAP; });
  _t+=EDGE; TIM.push(st); });
const DUR=+_t.toFixed(2);
