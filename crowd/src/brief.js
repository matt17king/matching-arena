// The four questions, and the play they turn into. All the words live here so Matt can edit them.
const SITE = 'https://www.bymattking.com/writing/';
export const LOVES = {
  music: 'Music', fashion: 'Fashion', creators: 'Creators', gaming: 'Gaming', film: 'Film and TV', food: 'Food',
};
export const TYPES = { club: 'A club', rights: 'A league or event', brand: 'A brand', person: 'An athlete or creator' };
export const HAVE = { people: 'The people', archive: 'The archive', place: 'A place', product: 'A product', event: 'A big day' };
const WORD = { people: 'THE PEOPLE', archive: 'THE ARCHIVE', place: 'THE PLACE', product: 'THE PRODUCT', event: 'THE BIG DAY' };

const IDEA = {
  music: {
    people: ['The walk-out track', "Find out who's on in the dressing room and get that artist to make the walk-out track with a player in the room. Put the making-of out first."],
    archive: ['Sample the crowd', 'Give a producer your old commentary, chants and crowd noise and let them build a track from it. Release it as music, never as an advert.'],
    place: ['Fifty tickets', 'Put on a tiny gig somewhere fans never get to stand: the tunnel, the changing room, the centre circle. Fifty tickets, filmed properly.'],
    product: ['Worn on stage first', "Let an artist with a loyal local following help design it, then wear it on stage before you've said a word. You want people asking where it's from."],
    event: ['A headline slot', "Treat the break in play as a headline slot. Book someone the people outside would travel for and sell it as their show, with a match attached."],
  },
  fashion: {
    people: ['The arrivals gallery', 'Shoot the arrivals like street style at fashion week. Name every piece, credit the stylists, and post it before the team news.'],
    archive: ['The one people hunt for', 'Pick the one old piece people still search for second-hand. Bring it back in a small run with a label whose founder grew up wearing it.'],
    place: ['One-day showroom', 'Turn the shop or the tunnel into a showroom for a day with a designer from your city. Their followers get the first slots.'],
    product: ['Let them change it', "Hand it to a designer who has nothing to do with sport and let them properly change it. The collaboration is the launch."],
    event: ['Everyone is the lookbook', 'Put the new piece on everybody who walks in, from the physio to the head coach, and say nothing until people start asking.'],
  },
  creators: {
    people: ['A running score', 'Pair one athlete with one creator for a weekly series with a running score between them. It lives on the creator\'s channel, not yours.'],
    archive: ['Open the vault', "Give ten creators footage they've never been allowed to touch and let them cut it their way."],
    place: ['Keys for the night', "Hand a creator the keys for a night. Full access, live, no script, with their audience deciding where they go next."],
    product: ['Finished in public', 'Send it out unfinished. Let a creator and their audience make the last decisions in public, then put their name on it.'],
    event: ['The best seat', "Give a streamer the best seat in the house and let them watch it with their own audience. Don't turn them into a presenter."],
  },
  gaming: {
    people: ['The mystery player', 'Find out what your people play. Drop one of them into a public lobby unannounced and let fans work out who it is.'],
    archive: ['The daily guess', 'Turn the back catalogue into a daily guessing game: one old shirt, goal or line-up a day, with a score people can share.'],
    place: ['Hidden in the map', 'Rebuild your ground or shop inside a game people already play, and hide something in it that exists nowhere else.'],
    product: ['In the game first', "Release it inside a game a week before anyone can buy the real one. Let players be the first to wear it."],
    event: ['The night before', "Play the fixture in a game the night before, with the crowd picking the teams. Use the result in the real build-up."],
  },
  film: {
    people: ['Follow one person', 'Follow one person instead of the whole season. Six short episodes about somebody with something to lose.'],
    archive: ['What happened next', "There's an unfinished story in there. Find the person from the old clip and show what happened to them."],
    place: ['Thirty years on the gate', "Every place has somebody who's been there thirty years. Make them the lead and let the building be the set."],
    product: ['The wardrobe department', 'Get it into the wardrobe department, not the ad break. One character, one scene, worn because it suits them.'],
    event: ['Two weeks before', 'Release the documentary two weeks before the day itself. People turn up already knowing who they want to win.'],
  },
  food: {
    people: ['The family recipe', 'Put one of your people in the kitchen they grew up in. One dish, the family recipe, and the story that comes with it.'],
    archive: ['The old price', 'Bring back the food people still talk about from the old days, at the old price, for one day only.'],
    place: ['Hand over the kiosk', 'Give the best independent in the area your kiosk for a month. Their regulars finally have a reason to come inside.'],
    product: ['Make it edible', "Make an edible version, or the counter it's served from. It should be daft enough that people film the queue."],
    event: ['The long table', 'Before it starts, lay one long table with a local chef. Mix the seats between regulars and people who have never been.'],
  },
};
const WHERE = { music: "the artist's own channels and the places their fans swap new music", fashion: 'style pages, resale apps and the group chats where fits get judged', creators: "the creator's channel, on the day they normally post", gaming: 'the game itself, and the streams of people already playing it', film: 'the platform they already watch in the evening', food: 'the queue, the local food pages and the people who film their lunch' };
const TRAP = {
  music: 'Booking the biggest name you can afford. Pick the artist whose crowd looks like the people you want.',
  fashion: "Putting a badge on a blank and calling it a collab. If nobody would wear it without the logo, don't make it.",
  creators: "Rewriting their script. If you need to micromanage them, the casting was off.",
  gaming: 'Turning up with a banner. Give players something to find, wear or argue about.',
  film: "Making a highlights reel. If nobody has anything to lose, there's no story.",
  food: 'Stopping at the novelty. A funny pie gets one post. It needs somewhere for people to go next.',
};
const PROOF = {
  music: ['Abu Dhabi sells a Grand Prix as a music festival', 'abu-dhabi-grand-prix-concerts'], fashion: ['Man City put a fashion label on the pitch', 'man-city-cp-company-kit'], creators: ['The NBA gave a streamer the best seat in the house', 'agent00-nba-cup-courtside-stream'],
  gaming: ['Central Cee hid a new song inside GTA VI', 'central-cee-gta-vi'], film: ['What Drive to Survive got right', 'drive-to-survive'], food: ['Aldi put pigs in blankets on the pick and mix', 'aldi-pigs-in-blankets-pick-and-mix'],
};
const NEXT = {
  club: 'The next match. Offer one easy yes: a first-timer ticket, sat with other first-timers, for a game within the month.',
  rights: "The next episode. Show them the person they came for, for free, and then the next time that person plays.",
  brand: 'The next drop. Everyone who came in through this gets first access to it, and hears about it from the same voice.',
  person: 'The next part. End the first one on a question and say when the answer is coming.',
};

export function play({ name, type, who, goal, love, have }) {
  const n = name.trim() || 'You', L = LOVES[love].toLowerCase(), [title, idea] = IDEA[love][have];
  return {
    title: name.trim() ? `${n}, your side door is ${L}.` : `Your side door is ${L}.`, idea: title,
    rows: [
      ['The play', idea],
      ['Who carries it', goal === 'notice' ? `Influencers. Pick several smaller ones this crowd already trusts on ${L}. Their job is to tell people it exists, so don't expect them to sell it out on their own.` : `An idol. One person this crowd wants to be like, whose own life already touches ${L}. The right fit beats the biggest name.`],
      ['Where it starts', who === 'new' ? `Somewhere other than your own channels, because the people you want don't follow them yet. Start with ${WHERE[love]}.` : `With the fans you've got. Let them in early and ask each of them to bring one person who has never been. Then take it to ${WHERE[love]}.`],
      ['What brings them back', NEXT[type]],
      ['Test it small', goal === 'notice' ? "Make one and give it two weeks. Look at how many of the people it reached weren't following you before. If it's mostly fans you already had, you've built another front door." : 'Do a small run with its own link or code and give it two weeks. Count first-time buyers, and ignore total sales.'],
      ['The trap', TRAP[love]],
    ],
    proof: [PROOF[love][0], SITE + PROOF[love][1] + '/'],
  };
}
export const asText = (p, a) => [p.title, `(${TYPES[a.type]}. ${a.who === 'new' ? "Fans we don't have yet" : 'Fans we already have'}. Goal: ${a.goal === 'notice' ? 'get noticed' : 'get them to buy or join'}.)`, '', p.idea, ...p.rows.map(([h, t]) => `\n${h}\n${t}`), `\nSomebody who has done it\n${p.proof[0]}: ${p.proof[1]}`, '\nMade with the four questions on Matt King\'s website.'].join('\n');
export const wordFor = h => WORD[h];
