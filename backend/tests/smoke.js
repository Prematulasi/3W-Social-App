// Run against a live API:  API_URL=http://localhost:5000/api npm run smoke
const API = process.env.API_URL || 'http://localhost:5000/api';
const tag = Date.now().toString(36);
let pass = 0, fail = 0;

const call = async (method, path, { token, body } = {}) => {
  const res = await fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: await res.json().catch(() => ({})) };
};
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`); };

(async () => {
  const a = { username: `ana_${tag}`, email: `ana_${tag}@test.dev`, password: 'secret123' };
  const b = { username: `ben_${tag}`, email: `ben_${tag}@test.dev`, password: 'secret123' };

  let r = await call('POST', '/auth/signup', { body: a });
  check('1. signup', r.status === 201 && r.data.token && !('password' in r.data.user));
  const ta = r.data.token, idA = r.data.user?._id;
  r = await call('POST', '/auth/signup', { body: a });
  check('2. duplicate email rejected', r.status === 409);
  const tb = (await call('POST', '/auth/signup', { body: b })).data.token;
  r = await call('POST', '/auth/login', { body: { email: a.email, password: a.password } });
  check('3. login ok', r.status === 200 && !!r.data.token);
  r = await call('POST', '/auth/login', { body: { email: a.email, password: 'wrong-pass' } });
  check('4. wrong password rejected', r.status === 401);
  r = await call('GET', '/auth/me', { token: ta });
  check('5. session restored via /auth/me', r.status === 200 && r.data.user.email === a.email);
  r = await call('POST', '/posts', { body: { text: 'hi' } });
  check('   unauthenticated post blocked', r.status === 401);
  r = await call('POST', '/posts', { token: ta, body: { text: `Hello orbit ${tag}` } });
  check('7. text-only post', r.status === 201);
  const pid = r.data.post?._id;
  r = await call('POST', '/posts', { token: ta, body: { text: '   ' } });
  check('10. empty post rejected', r.status === 400);
  r = await call('PUT', `/posts/${pid}/like`, { token: tb });
  check('12. like', r.status === 200 && r.data.post.likes.length === 1);
  r = await call('PUT', `/posts/${pid}/like`, { token: tb });
  check('13/14. unlike, no duplicate likes', r.status === 200 && r.data.post.likes.length === 0);
  await Promise.all([call('PUT', `/posts/${pid}/like`, { token: tb }), call('PUT', `/posts/${pid}/like`, { token: tb })]);
  r = await call('GET', `/posts/${pid}`);
  check('14. concurrent likes never exceed one', r.data.post.likes.length <= 1);
  r = await call('POST', `/posts/${pid}/comment`, { token: tb, body: { text: 'Nice one' } });
  check('15/16. comment + count', r.status === 201 && r.data.post.comments.length === 1);
  r = await call('GET', `/discover/users?q=${a.username}`);
  check('17. user search', r.data.users?.some((u) => u._id === idA) && !JSON.stringify(r.data).includes('email'));
  r = await call('GET', `/discover/posts?q=orbit ${tag}`);
  check('18. post search', r.data.posts?.length >= 1);
  r = await call('GET', '/community');
  check('20. community overview', r.status === 200 && r.data.stats.posts >= 1);
  r = await call('GET', '/community/most-commented');
  check('   most commented', r.data.posts?.some((p) => p._id === pid));
  r = await call('GET', `/users/${idA}`, { token: tb });
  check('22. public profile hides email', r.status === 200 && !r.data.user.email);
  r = await call('GET', `/users/${idA}`, { token: ta });
  check('21. own profile shows email', r.data.user.email === a.email);
  r = await call('DELETE', `/posts/${pid}`, { token: tb });
  check('24. cannot delete others\' post', r.status === 403);
  r = await call('DELETE', `/posts/${pid}`, { token: ta });
  check('23. delete own post', r.status === 200);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('Smoke test crashed (is the API running?):', e.message); process.exit(1); });
