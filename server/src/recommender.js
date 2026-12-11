// Content-based recommendations using TF-IDF and cosine similarity.
const STOP_WORDS = new Set(
  ('a an and are as at be can could for from have help how i in is it learn me my need of on or ' +
   'our so some teach that the this to want we will with would you your basics beginner beginners ' +
   'lesson lessons skill skills practice').split(' '),
);

export function tokenize(textValue) {
  return (textValue.toLowerCase().match(/[a-z0-9+#]+/g) || []).filter((w) => !STOP_WORDS.has(w));
}

// TF = share of the document made up by a word.
// IDF = ln((1 + N) / (1 + documents containing the word)) + 1, so rare words weigh more.
export function tfidfVectors(documents) {
  const tokenLists = documents.map(tokenize);
  const documentCount = new Map();
  for (const tokens of tokenLists) {
    for (const word of new Set(tokens)) documentCount.set(word, (documentCount.get(word) || 0) + 1);
  }
  return tokenLists.map((tokens) => {
    const vector = new Map();
    for (const word of tokens) vector.set(word, (vector.get(word) || 0) + 1);
    for (const [word, count] of vector) {
      const idf = Math.log((1 + documents.length) / (1 + documentCount.get(word))) + 1;
      vector.set(word, (count / tokens.length) * idf);
    }
    return vector;
  });
}

// Cosine similarity: 0 means no shared words, 1 means the same direction.
export function cosine(a, b) {
  let dot = 0;
  for (const [word, weight] of a) dot += weight * (b.get(word) || 0);
  const length = (v) => Math.sqrt([...v.values()].reduce((sum, w) => sum + w * w, 0));
  const lengths = length(a) * length(b);
  return lengths ? dot / lengths : 0;
}

// wants: the student's request posts. offers: other students' offer posts.
// Each offer is scored against its closest wanted skill.
export function recommend(wants, offers, limit = 5) {
  const toText = (post) => `${post.title} ${post.description}`;
  const vectors = tfidfVectors([...wants, ...offers].map(toText));
  const wantVectors = vectors.slice(0, wants.length);

  return offers
    .map((offer, i) => {
      const offerVector = vectors[wants.length + i];
      let best = { score: 0, index: -1 };
      wantVectors.forEach((wantVector, index) => {
        const score = cosine(wantVector, offerVector);
        if (score > best.score) best = { score, index };
      });
      if (best.index < 0) return null;
      const sharedWords = [...wantVectors[best.index].keys()].filter((w) => offerVector.has(w));
      return { ...offer, score: best.score, matched_want: wants[best.index].title, shared_words: sharedWords.slice(0, 6) };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}