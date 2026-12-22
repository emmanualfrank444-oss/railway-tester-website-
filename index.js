let submissions = [];
function esc(s){ return String(s||'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

function handler(req, res) {
  const url = (req.url || '/').split('?')[0];

  if (req.method === 'GET' && url === '/') {
    res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'});
    res.end(`<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>My Survey</title><style>body{margin:0;font-family:Arial;background:linear-gradient(135deg,#6a11cb,#2575fc);padding:20px;display:flex;justify-content:center}.card{background:#fff;width:100%;max-width:520px;border-radius:16px;padding:24px}h1{text-align:center}label{display:block;margin:14px 0 6px;font-weight:bold}input,select,textarea{width:100%;padding:12px;border:1px solid #ddd;border-radius:10px;font-size:16px;box-sizing:border-box}button{width:100%;margin-top:20px;padding:14px;background:#2575fc;color:#fff;border:0;border-radius:10px;font-size:17px;font-weight:bold}.radio{display:flex;gap:8px;flex-wrap:wrap}.radio label{font-weight:normal;background:#f1f1f1;padding:9px 12px;border-radius:20px;margin:0}</style></head><body><div class="card"><h1>My Survey</h1><p style="text-align:center;color:#777">Abeg fill this small survey</p><form method="POST" action="/submit"><label>Your Name *</label><input name="name" required placeholder="Enter your name"><label>WhatsApp Number</label><input name="phone" placeholder="080..."><label>Age Range</label><select name="age"><option>Under 18</option><option>18 - 25</option><option>26 - 35</option><option>36 - 50</option><option>Above 50</option></select><label>Favorite Music</label><select name="music"><option>Gospel</option><option>Igbo Live Band</option><option>Afrobeats</option><option>Fuji</option><option>Highlife</option></select><label>Rate Us</label><div class="radio"><label><input type="radio" name="rating" value="1" required> 1 Star</label><label><input type="radio" name="rating" value="3"> 3 Star</label><label><input type="radio" name="rating" value="5"> 5 Star</label></div><label>Comment</label><textarea name="comment" rows="4" placeholder="Write here..."></textarea><button>Submit Survey</button></form><p style="text-align:center"><a href="/responses">See answers</a></p></div></body></html>`);
    return;
  }

  if (req.method === 'POST' && url === '/submit') {
    const save = (data) => {
      data.time = new Date().toLocaleString();
      submissions.push(data);
      res.writeHead(302, {'Location':'/thanks?name=' + encodeURIComponent(data.name||'')});
      res.end();
    };
    if (req.body && typeof req.body === 'object') { save(req.body); return; }
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => save(Object.fromEntries(new URLSearchParams(body))));
    return;
  }

  if (req.method === 'GET' && url === '/thanks') {
    const name = new URLSearchParams((req.url.split('?')[1]||'')).get('name') || '';
    res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'});
    res.end(`<body style="font-family:Arial;text-align:center;padding:40px"><h1>Thank you, ${esc(name)}!</h1><p>Your survey don submit well well.</p><a href="/">Fill another</a> | <a href="/responses">See answers</a></body>`);
    return;
  }

  if (req.method === 'GET' && url === '/responses') {
    const list = submissions.length ? submissions.map((s,i)=>`<div style="background:#f4f6ff;padding:14px;border-radius:10px;margin:10px 0;text-align:left"><b>${i+1}. ${esc(s.name)}</b><br>Age: ${esc(s.age)} | Music: ${esc(s.music)} | Rating: ${esc(s.rating)}<br>${esc(s.comment)}</div>`).join('') : '<p>No answer yet</p>';
    res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'});
    res.end(`<body style="font-family:Arial;padding:20px;text-align:center"><h1>Answers (${submissions.length})</h1>${list}<a href="/">Back</a></body>`);
    return;
  }

  res.writeHead(404, {'Content-Type':'text/plain'});
  res.end('404 Page No Dey');
}

module.exports = handler;