/**
 * Mock transcript segments for CET-4 listening demo.
 *
 * Simulates a ~2-minute listening passage split into sentence-level segments.
 * Each segment has start/end times in seconds.
 *
 * Real usage: replace with alignment data from ASR or manual annotation.
 */
export const mockTranscriptSegments = [
  { index: 0,  text: "A team of researchers led by Priyanka Joshi examined the degree to which men and women relied on communicative abstraction.", startTime: 0.0,  endTime: 6.5 },
  { index: 1,  text: "Communicative abstraction, according to the researchers, reflects the tendency of people to use abstract speech.", startTime: 6.5,  endTime: 12.0 },
  { index: 2,  text: "It focuses on the broader picture and ultimate purpose of action rather than concrete speech.", startTime: 12.0, endTime: 17.5 },
  { index: 3,  text: "Interestingly, they found that men were far more likely to speak in the abstract than were women.", startTime: 17.5, endTime: 23.0 },
  { index: 4,  text: "To arrive at this conclusion, the researchers examined the linguistic patterns of men and women.", startTime: 23.0, endTime: 28.5 },
  { index: 5,  text: "They analyzed over 600,000 blog posts written on various websites.", startTime: 28.5, endTime: 33.0 },
  { index: 6,  text: "The researchers computed abstractness ratings for approximately 40,000 commonly used words.", startTime: 33.0, endTime: 38.5 },
  { index: 7,  text: "Words considered to be concrete could be easily visualized, such as table or chair.", startTime: 38.5, endTime: 44.0 },
  { index: 8,  text: "Words that were more difficult to visualize, for example justice or morality, were considered to be more abstract.", startTime: 44.0, endTime: 51.0 },
  { index: 9,  text: "They found that men used significantly more abstract language in their blog posts.", startTime: 51.0, endTime: 56.0 },
  { index: 10, text: "What is the source of this effect?", startTime: 56.0, endTime: 58.5 },
  { index: 11, text: "The researchers suggest that power differences between the genders might be a key determinant.", startTime: 58.5, endTime: 64.0 },
  { index: 12, text: "In a follow-up study with 300 students, the researchers manipulated power dynamics.", startTime: 64.0, endTime: 69.5 },
  { index: 13, text: "They found that participants in a high-power role were more likely to give abstract descriptions.", startTime: 69.5, endTime: 75.5 },
  { index: 14, text: "This suggests that communicating more abstractly does not reflect a fixed tendency.", startTime: 75.5, endTime: 80.5 },
  { index: 15, text: "Rather, it signals within specific contexts.", startTime: 80.5, endTime: 84.0 },
];

/**
 * Generate a longer transcript from any text by splitting into sentences
 * and assigning incremental timestamps.
 * Rate: ~3 words per second.
 */
export function generateTranscript(text, startOffset = 0) {
  const sentences = text
    .replace(/\s+/g, " ")
    .split(/[.?!]\s*/)
    .filter(Boolean);

  let current = startOffset;
  return sentences.map((s, i) => {
    const duration = Math.max(2, s.split(/\s+/).length / 3);
    const seg = {
      index: i,
      text: s.trim() + ".",
      startTime: Math.round(current * 10) / 10,
      endTime: Math.round((current + duration) * 10) / 10,
    };
    current += duration;
    return seg;
  });
}
