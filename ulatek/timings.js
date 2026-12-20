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
 "Every assignment here is from our own note: find your name under the steps to mark your token."]],
['room',[
 "The main platform is an octagon over venom, with eight world markers on the rim.",
 "North: star and circle. East: skull and moon. South: diamond and triangle. West: square and cross.",
 "Ula'tek rises on the north rim, and her tail is a second target beside her.",
 "One tank on her and one on the tail: an empty spot is raid damage.",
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
 "Melee: Disarmonia centre, Churdles edge. Left: Kagenawa centre, Lilpapslave edge.",
 "Right: Tarajas centre, Ashe edge. Far: Fancypantsz centre, Anty edge.",
 "If your quadrant has only one egg, the centre carrier finds a spare somewhere else.",
 "Vandar, Darkovia, Shadowfears and Softtcore are the backups if a carrier is dead or late."]],
['fester',[
 "A Blightscale Wretch hatches from the Toxic Womb, and is tanked between the two soak markers.",
 "At 0:37 it casts Fester Burst: a bubble, ten yards around it.",
 "Everyone stands inside the bubble. Outside it is a heavy hit and a twelve second poison.",
 ["The eight carriers spread around the add in fixed spots, more than three yards apart.",1.5],
 "Only the first and third casts need the spread: on the second, nobody is holding an egg."]],
['soaks',[
 "Spectral Coils: two tails slam two marked circles, three seconds apart.",
 "The slam hits the whole raid, and hits less for every player standing in the circle.",
 "Right soak number one, at 0:40: Disarmonia, Churdles, Tarajas, Lilpapslave and Fancypantsz spread in with their eggs.",
 "Kenkèn, Shieldchuker, Lilwoyer, Softtcore and Darkovia get in as fillers, anywhere in the circle.",
 "Left soak number two, at 0:43: Ashe, Kagenawa and Anty spread in with theirs.",
 "Vandar, Drizzsmurfin, Feyarah, Temporalton, Shadowfears and Boomshkalaka fill it.",
 ["Each slam pops the eggs inside it into Rawlings.",1.5],
 "Soaking one slam means you do not count for the next, which is why there are two groups.",
 "The first set can come on either side: moon then skull on the east, or cross then square on the west."]],
['waves',[
 "Between the egg sets come Caustic Waves: she pulls one wing back, and a wave crosses the platform from that side.",
 ["Run to the other side, then back: the next wave comes from the opposite wing, and on Mythic her tail adds three smaller ones. Every hit stacks a poison, and a wave through an egg carrier is a Viper.",1],
 "At 1:07, stack back in melee for the second Fester Burst. No eggs, so no spread.",
 "Mother's Wrath knocks her tank back and stacks Stone Venom: the tanks trade places when the stacks are high.",
 "The Wretch dies to damage over time along the way. A new one comes with the second eggs."]],
['set2',[
 "The second set of eight eggs lands at about 1:45, with a new Wretch.",
 "At 1:48, Fester Burst three: spread around the add again, in the same spots.",
 "Melee carriers already hold their eggs. Ranged carriers pick up at 1:50, straight after the burst.",
 "Carry them through the waves to the south side.",
 "The second soaks are always there: number one at triangle at 2:14, number two at diamond at 2:17.",
 ["The same lists as before: egg carriers spread in, fillers get in.",1.5],
 "Stay with the Wretch for the bubble that follows straight away, then dodge waves at 2:26.",
 "Then Rage of the Shackled: her heart takes double damage for 20 seconds. The target is 66% or lower."]],
['sides',[
 "At 2:54 she dives, and the raid splits in two.",
 "Left side, go square: Shieldchuker, Fancypantsz, Lilwoyer, Darkovia, Kagenawa, Shadowfears, Boomshkalaka, Churdles, Drizzsmurfin and Lucali.",
 "Right side, go moon: Kenkèn, Softtcore, Disarmonia, Anty, Tarajas, Feyarah, Temporalton, Ashe, Vandar and Lilpapslave.",
 ["Jump off at your marker and cross the venom to your ledge: one tank and two healers on each.",1.5],
 "The note calls Cookie at 2:55: that is your healthstone."]],
['ledge',[
 "Each ledge has a Doomscale Warden, a cauldron at the top of the stairs, and eggs in two sections.",
 "While the Warden lives the eggs are protected, and its Malice cast has to be interrupted.",
 "Break the first three egg shells by 3:12, then stack on the Warden in the egg clump.",
 "Grasping Fangs tethers six players. Breaking a tether puts Blight Vein on the whole raid, both sides.",
 ["At 3:25 the call is defensives into stack: one player breaks first, then the other five together at 3:33.",1],
 "With the Warden dead, the small eggs are picked up at 3:42.",
 "Left: Fancypantsz, Lucali, Shieldchuker, Shadowfears, Darkovia, Lilwoyer and Churdles.",
 "Right: Ashe, Softtcore, Kenkèn, Disarmonia, Lilpapslave, Tarajas, Vandar and Anty.",
 ["Stay three yards apart, in lanes, and drop them into the cauldron together on the way to the second section.",2],
 "The Rawlings that hatch enrage after 25 seconds, so kill them first. A potion is called at 3:49."]],
['bigeggs',[
 "Each side has two big Doomscale Eggs, and they go last: picking one up starts every small egg left on that side hatching.",
 "A big egg hatches 20 seconds after pickup, so both are picked up at 4:20 and go into the cauldron together at 4:32.",
 "Left far egg: Drizzsmurfin, who runs back to the first section at about 4:10. Left close egg: Kagenawa.",
 "Right far egg: Temporalton. Right close egg: Anty.",
 ["In the cauldron each one becomes a Weakened Doomscale. Outside it, a Ravenous Doomscale stuns the raid for 20 seconds.",1],
 "Mark the four adds and interrupt Anguished Cry: it stuns for six seconds.",
 "Skull: Shieldchuker kicks and marks, with Kagenawa and Fancypantsz behind. Moon: Lilwoyer, then Disarmonia and Tarajas.",
 "Diamond: Kenkèn, then Anty and Darkovia. Cross: Lilpapslave, then Lucali and Ashe.",
 "The casts come 15 seconds apart, and each add has three of them to cover."]],
['back',[
 "After the first kick, at 4:41, everyone jumps back to the main platform.",
 ["Jump one is Fancypantsz. On jump three, Fancypantsz grips Shieldchuker across.",1],
 "The four Doomscales come too, parked two on each side of her, and their kicks carry on.",
 "This is the second damage window, and where Method's plan uses Bloodlust. The target is 44% or lower."]],
['inter',[
 "The intermission is eight tentacle slams in a fixed order, with an egg to carry into each.",
 "Three groups, each soaking in its own area. At 5:37, preposition at your marker.",
 "Yellow, at star: Shieldchuker, Disarmonia, Lilwoyer, Lucali, Churdles and Shadowfears.",
 "Purple, at diamond: Anty, Kagenawa, Lilpapslave, Softtcore, Vandar, Drizzsmurfin and Boomshkalaka.",
 "Blue, at square: Kenkèn, Tarajas, Darkovia, Fancypantsz, Ashe, Temporalton and Feyarah.",
 ["There are three patterns, called by a macro from the first slam. This is pattern one.",3],
 ["Star, diamond, square, skull, triangle, circle, cross, moon: yellow, purple, blue, yellow, purple, yellow, blue, purple.",7],
 "Patterns two and three use the same groups in a different order: both are on the card.",
 "After the last slam the platform shatters into four pieces."]],
['p3',[
 "Stage three: she destroys the platforms one at a time. North first, then west, south and east.",
 "The whole raid stacks in the middle of the platform she is on, and moves on before Circling Prey destroys it.",
 "Serpent's Bite hits two players, who stack on the leech spot.",
 "The assigned group stands in both venoms and leeches it off within 15 seconds. Otherwise the bitten turn to stone, and that is a wipe.",
 "Soak one, 6:43, on the north platform: Kenkèn, Tarajas, Anty and Fancypantsz. Backups: Vandar and Shadowfears.",
 "A backup steps in when one of the leechers is the one bitten.",
 ["Every leecher gets Volatile Purge: five seconds later a wave fires along their arrow. Never point it through the raid.",1.5],
 ["Soak two, 7:47, on the west platform: Kenkèn, Shieldchuker and Disarmonia. Backups: Ashe and Softtcore.",1],
 ["The south platform has no bite: kill the Shriekers and interrupt Vicious Echoes.",1],
 ["Soak three, 9:31, on the east platform: Kenkèn, Shieldchuker, Drizzsmurfin and Temporalton. Backups: Churdles and Darkovia.",1],
 "Then the last damage window: she has to die before the final platform goes."]],
['recap',[
 "Eight carriers, one egg each, never within three yards of another carrier.",
 "Inside the bubble for every Fester Burst; carriers spread around the add.",
 "Two soaks per egg set: carriers spread in, fillers get in.",
 "Left goes square, right goes moon.",
 "Defensives for the Fangs break; small eggs at 3:42, big eggs at 4:20, in the cauldron at 4:32.",
 "Kick your marked Doomscale, then jump back at 4:41.",
 "Intermission: yellow at star, purple at diamond, blue at square.",
 "Stage three: stack, leech the bite, and point your arrow away from the raid."]]
];
const AUD=[[5.1,6.01,2.72,4.71,3.24,4.19],[4.08,7.8,4.13,3.51,3.27],[4.16,4.11,3.59,3.73,5.1,5.01],[3.8,5.09,2.67,5.79,4.96,3.95,5.29],[4.41,4.43,4.64,3.94,4.93],[4.43,3.98,7.86,5.97,5.15,5.42,2.41,4.16,4.98],[5.84,10.24,5.07,5.04,4.38],[3.88,4.74,5.56,1.9,6.08,3.86,4.56,6.58],[3.1,10.96,9.66,4.43,3.31],[4.8,4.18,4.21,5.69,6.75,3.34,6.76,6.83,5.07,6.48],[6.17,6.64,6.33,3.41,6.21,3.88,7.82,6.35,3.68],[4.4,4.69,4.5,6.52],[4.43,4.86,6.51,7.61,6.79,4.6,11.06,4.43,3.14],[5.96,5.24,3.11,7.41,8.74,2.54,6.08,7.78,4.17,9.02,4.0],[3.95,3.6,3.34,1.9,6.46,2.92,4.0,4.56]];
const TIM=[]; let _t=0;
SCRIPT.forEach(([id,ss],si)=>{ const st={id,t0:+_t.toFixed(2),se:[]}; _t+=.7;
  ss.forEach((x,xi)=>{ const s=Array.isArray(x)?x[0]:x, hold=Array.isArray(x)?x[1]:0, est=Math.max(2.4,s.split(' ').length/3.1+.6), d=(typeof AUD==='undefined'?est:Math.max(AUD[si][xi],.9*est))+hold;
    st.se.push([+_t.toFixed(2),+(_t+d).toFixed(2),s]); _t+=d+.4; });
  _t+=.7; TIM.push(st); });
const DUR=+_t.toFixed(2);
