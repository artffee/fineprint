// Document Core v1. No storage, network calls or provider-specific policy.
export function prepareDocument(raw, {min = 1, max = 200000, clip = false} = {}) {
  if (typeof raw !== 'string') return {error:'document_invalid'};
  const clean = raw.replace(/\r\n?/g, '\n').replace(/\u00a0/g,' ').replace(/\0/g,'').trim();
  if (clean.length < min) return {error:'document_too_short'};
  const truncated = clean.length > max;
  if (truncated && !clip) return {error:'document_too_large'};
  const text = truncated ? clean.slice(0,max).replace(/[\uD800-\uDBFF]$/, '') : clean;
  return {text, truncated};
}

const topics = [
  ['renewal', /auto(?:matic(?:ally)?)?[- ]renew(?:s|al)?|renovación automática|автоматичн[аои] (?:подновяване|продължаване|удължаване)/iu],
  ['notice', /notice period|days[’']? (?:written )?notice|preaviso|días de antelación|предизвести/iu],
  ['penalty', /\b(?:penalty|penalties|late fees?|penalización|multa|recargo)\b|неустойк|лихва за забава/iu],
  ['termination', /\b(?:termination|early cancellation|rescisión|cancelación anticipada)\b|прекратяван|разваляне на договор/iu],
  ['payment', /\b(?:payment due|due date|fecha de vencimiento|plazo de pago)\b|падеж|срок за плащане/iu]
];
export function inspectDocument(raw) {
  const {text = ''} = prepareDocument(raw,{min:0,max:200000,clip:true});
  const words = text.match(/\S+/gu)?.length || 0;
  return {
    words, chars:text.length, minutes: Math.max(1,Math.round(words/220)),
    complexity:words > 1500 ? 'HIGH' : words > 500 ? 'MEDIUM' : 'LOW',
    matches: topics.flatMap(([topic,re]) => {
      const match = re.exec(text);
      if (!match) return [];
      const start = Math.max(0,match.index-34), end = match.index+match[0].length+48;
      return [{topic, excerpt:(start ? '…' : '')+text.slice(start,end)+(end<text.length?'…':'')}];
    })
  };
}
