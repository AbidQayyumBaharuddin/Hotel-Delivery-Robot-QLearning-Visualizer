const test = require('node:test');
const assert = require('node:assert/strict');
const html = require('node:fs').readFileSync('index.html', 'utf8');
const source = html.split('<script id="engine">')[1].split('</script>')[0];
const model = Function(
  source +
    ';return {nodes,edges,states,ids,start,transition,update,junction,solve,C,train,best,pairs,epsilon,indexOfState}',
)();
const {
  nodes,
  edges,
  states,
  ids,
  start,
  transition,
  update,
  junction,
  solve,
  C,
  train,
  best,
  pairs,
  epsilon,
  indexOfState,
} = model;
test('graph, actions and state encoding', () => {
  assert.deepEqual([nodes.length, edges.length, states.length, pairs], [24, 26, 288, 936]);
  assert.equal(ids.C3, undefined);
  for (const [a, b] of edges) {
    assert.equal(Math.abs(a.x - b.x) + Math.abs(a.y - b.y), 1);
    if (a.x !== b.x) assert.ok([1, 3].includes(a.y));
    assert.equal(b.to[(a.to.indexOf(b.id) + 2) % 4], a.id);
  }
  for (const { s, b, h, d, node, valid } of states) {
    assert.equal(s, indexOfState(node.id, b, h, d));
    assert.ok(valid.includes(7));
    for (const a of valid) assert.ok(transition(s, a).end || states[transition(s, a).next]);
  }
});
test('boundaries, safety stop and reward arithmetic', () => {
  const s = start(0),
    low = s + 8;
  assert.throws(() => transition(s, 4));
  assert.equal(transition(s, 0, 0.8, 0).next, s);
  assert.equal(transition(low, 0, 0.79, 0.25).b, 2);
  assert.equal(transition(low, 0, 0, 0).r, -21);
  assert.equal(transition(low, 6).next, s);
  assert.equal(transition(s, 7).r, -2);
  assert.equal(transition(s, 0, 0, 1, 0.25, 200).end, 'Timeout');
  assert.equal(transition(indexOfState(ids.D1, 1, 1, 0), 5).r, 8);
});
test('updated visits, masked maximum, terminal target and annealing', () => {
  const q = new Float64Array(2304),
    n = new Uint32Array(2304),
    s = start(1);
  q[s * 8 + 1] = 500;
  q[s * 8 + 6] = 2;
  const u = update(q, n, s, 0, transition(s, 0, 0.99));
  assert.equal(u.value, -1 + 0.9 * 2);
  const v = update(q, n, s, 0, transition(s, 0, 1, 1, 0.25, 200));
  assert.equal(v.future, 0);
  assert.equal(v.rate, 1 / 2 ** 0.6);
  assert.equal(v.value, u.value + v.rate * (-1 - u.value));
  assert.equal(epsilon(1), 1);
  assert.ok(Math.abs(epsilon(50000) - 0.05) < 1e-12);
});
test('Junction J, rounded half up to two decimal places', () => {
  assert.deepEqual(
    junction()
      .slice(1)
      .map((row) => row.map((x) => (Math.sign(x) * Math.round(Math.abs(x) * 100 + 1e-10)) / 100)),
    [
      [-0.5, -0.5, 3.55],
      [-0.98, 0.85, 5.33],
      [-0.61, 2.32, 6.21],
    ],
  );
});
test('Bellman residual and optimal start values', () => {
  const { v, iter, delta } = solve();
  assert.ok(iter < 1000 && delta < C.tolerance);
  assert.ok(Math.abs(v[start(0)] + 5.86908812) < 1e-6);
  assert.ok(solve(0.1).v[start(1)] > v[start(1)]);
});
test('repeatable training, nine independent checkpoints and direct greedy routes', () => {
  const { snapshots, history } = train(2123);
  const q = snapshots[C.episodes].q;
  assert.deepEqual(Object.keys(snapshots).map(Number), C.checkpoints);
  assert.deepEqual(train(2123).snapshots[C.episodes].q, q);
  assert.ok(history[3][1] < history[3][C.episodes]);
  for (const d of [0, 1]) {
    let s = start(d),
      route = [];
    while (s >= 0 && route.length < 20) {
      route.push(states[s].node.name);
      s = transition(s, best(q, s).a).next;
    }
    assert.equal(route.join(' '), d ? 'A5 A4 B4 B3 B3 B4 C4 D4 E4 E5' : 'A5 A4 B4 B3 B3 B2 C2 D2 D1');
  }
});
