// Populate only with approved English recordings and anonymized regional aggregates.
const audioBibleConfig = {
  // "Book:Chapter": { src, cues: [{ start, end, reference, text }], wave: [84 values from 0 to 100] }
  recordings: {},
  // [{ region, listeners }] — counts must already be aggregated and disclosure-approved.
  regions: []
};
