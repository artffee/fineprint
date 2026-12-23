import assert from 'node:assert/strict';
import {prepareDocument as prep,inspectDocument as scan} from '../assets/js/document-core.mjs';
assert.equal(prep(' A\r\nБ\u00a0C\0 ').text,'A\nБ C');
assert.equal(prep('   ').error,'document_too_short');
assert.equal(prep({}).error,'document_invalid');
assert.equal(prep('abc',{max:2}).error,'document_too_large');
assert.deepEqual(prep('a😀b',{max:2,clip:true}),{text:'a',truncated:true});
assert.equal(scan('tenant may leave').matches.length,0);
for (const text of ['Automatic renewal, 60 days’ written notice and a late fee','Renovación automática con preaviso y multa','Автоматично подновяване, предизвестие и неустойка']) {
  assert.deepEqual(scan(text).matches.map(m=>m.topic),['renewal','notice','penalty']);
}
assert.equal(scan('Срок за плащане и прекратяване').matches.length,2);
assert.equal(prep('x'.repeat(80001),{max:80000,clip:true}).text.length,80000);
assert.equal(prep('x'.repeat(200001)).error,'document_too_large');
