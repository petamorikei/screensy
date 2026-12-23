/**
 * Generates a random readable room name and returns the words as a string array.
 *
 * @source https://github.com/jitsi/js-utils/blob/master/random/roomNameGenerator.js
 */
export const generateRoomName = (): string => {
  const adjectives = [
    "large",
    "small",
    "beautiful",
    "heavenly",
    "red",
    "yellow",
    "green",
    "orange",
    "purple",
    "massive",
    "tasty",
    "cheap",
    "fancy",
    "expensive",
    "crazy",
    "round",
    "triangular",
    "powered",
    "blue",
    "heavy",
    "square",
    "rectangular",
    "lit",
    "authentic",
    "broken",
    "busy",
    "original",
    "special",
    "thick",
    "thin",
    "pleasant",
    "sharp",
    "steady",
    "happy",
    "delighted",
    "stunning",
  ];

  const pluralNouns = [
    "monsters",
    "people",
    "cars",
    "buttons",
    "vegetables",
    "students",
    "computers",
    "robots",
    "lamps",
    "doors",
    "wizards",
    "books",
    "shirts",
    "pens",
    "guitars",
    "bottles",
    "microphones",
    "pants",
    "drums",
    "plants",
    "batteries",
    "barrels",
    "birds",
    "coins",
    "clothes",
    "deals",
    "crosses",
    "devices",
    "desktops",
    "diamonds",
    "fireworks",
    "funds",
    "guitars",
    "pianos",
    "harmonies",
    "levels",
    "mayors",
    "mechanics",
    "networks",
    "ponds",
    "trees",
    "proofs",
    "flowers",
    "houses",
    "speakers",
    "phones",
    "chargers",
  ];

  const verbs = [
    "break",
    "roll",
    "flip",
    "grow",
    "bake",
    "create",
    "cook",
    "smack",
    "drink",
    "close",
    "display",
    "run",
    "move",
    "flop",
    "wrap",
    "enter",
    "dig",
    "fly",
    "swim",
    "draw",
    "celebrate",
    "communicate",
    "encompass",
    "forgive",
    "negotiate",
    "pioneer",
    "photograph",
    "play",
    "scratch",
    "stabilize",
    "weigh",
    "wrap",
    "yield",
    "return",
    "update",
    "understand",
    "propose",
    "succeed",
    "stretch",
    "submit",
  ];

  const adverbs = [
    "gingerly",
    "thoroughly",
    "heavily",
    "crazily",
    "mostly",
    "fast",
    "slowly",
    "merrily",
    "quickly",
    "heavenly",
    "cheerfully",
    "honestly",
    "politely",
    "bravely",
    "vivaciously",
    "fortunately",
    "innocently",
    "kindly",
    "eagerly",
    "elegantly",
    "vividly",
    "reasonably",
    "rudely",
    "wisely",
    "thankfully",
    "wholly",
    "adorably",
    "happily",
    "firmly",
    "fast",
    "simply",
    "wickedly",
  ];

  const idxAdjective = Math.floor(Math.random() * adjectives.length);
  const idxPluralNoun = Math.floor(Math.random() * pluralNouns.length);
  const idxVerb = Math.floor(Math.random() * verbs.length);
  const idxAdverb = Math.floor(Math.random() * adverbs.length);

  const words = [adjectives[idxAdjective], pluralNouns[idxPluralNoun], verbs[idxVerb], adverbs[idxAdverb]];

  // @see https://flaviocopes.com/how-to-uppercase-first-letter-javascript/
  return words.map((word: string) => word.charAt(0).toUpperCase() + word.slice(1)).join("");
};

/**
 * The name of the room in the hash of the address, as a person reads it: the browser percent-encodes everything outside
 * of ASCII, which would make a name nine times as long for the server's limit
 */
export const roomNameFrom = (hash: string): string => {
  const name = hash.replace(/^#/, "");

  try {
    return decodeURIComponent(name);
  } catch {
    // A "%" that encodes nothing
    return name;
  }
};

/**
 * The ID of a room by its name: upper and lower case, and the different encodings of an accent, make no difference
 */
export const roomIdOf = (roomName: string): string => roomName.normalize("NFC").toLowerCase();
